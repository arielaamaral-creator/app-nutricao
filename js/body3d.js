// Boneco 3D perolado (feminino ou masculino) com as medidas reais das avaliações.
// Malhas em models/*.bin; desenho em WebGL2 com o mesmo material no canvas 2D quando não houver GPU.
// A forma é ilustrativa: o boneco engorda ou afina nas regiões conforme a variação das medidas.

const FILES = { F: 'models/feminino.bin', M: 'models/masculino.bin' };
const cache = {};

// Regiões que deformam a malha (índice usado no cálculo) e onde ficam os marcadores.
// y = altura no modelo (0 a ~176), x/z = posição no corpo de frente.
const SPOTS = {
  braco: { n: 0, y: 122, x: (m) => (m ? -21 : -20), z: 0 },
  bracoContraido: { n: 0, y: 122, x: (m) => (m ? 21 : 20), z: 0 },
  torax: { n: 1, y: 130, x: () => 7, z: 8 },
  cintura: { n: 2, y: 115, x: () => 8, z: 4 },
  abdomen: { n: 2, y: 104, x: () => -6, z: 9 },
  quadril: { n: 3, y: 93, x: () => -12, z: 4 },
  coxa: { n: 4, y: 71, x: () => 9, z: 4 },
  pescoco: { n: -1, y: 150, x: () => 0, z: 5 },
  panturrilha: { n: -1, y: 38, x: () => -8, z: 3 },
};
const CENTER = [122, 130, 111, 93, 71];
const SPREAD = [10, 8, 8, 9, 10];

async function loadModel(sexo) {
  const k = sexo === 'M' ? 'M' : 'F';
  if (!cache[k]) {
    cache[k] = fetch(FILES[k]).then((r) => {
      if (!r.ok) throw new Error('modelo');
      return r.arrayBuffer();
    }).then(decode);
    cache[k].catch(() => { delete cache[k]; });
  }
  return cache[k];
}

function decode(buf) {
  const n = new Uint32Array(buf, 0, 1)[0];
  return {
    T: new Uint8Array(buf, buf.byteLength - n * 3), v: new Int16Array(buf, 4, n * 6),
    Q: new Uint32Array(buf, 4 + n * 12, (buf.byteLength - 4 - 15 * n) / 4),
    P: new Float32Array(n * 6), R: new Float32Array(n * 6), dirty: true,
  };
}

const fmt = (x, d = 1) => Number(x).toLocaleString('pt-BR', { maximumFractionDigits: d });
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sign = (d) => (d > 0 ? '+' : d < 0 ? '−' : '±');

let active = null; // instância visível (só uma por vez)

/**
 * Monta o boneco dentro de `root`.
 * regions: [{ key, nome, antes, agora, delta, tom }] (antes pode ser null quando não há avaliação anterior).
 */
export function mountBody3D(root, { sexo = 'F', regions = [], refLabel = '', curLabel = '' }) {
  if (active) active.stop();
  const male = sexo === 'M';
  const list = regions.filter((r) => r.agora != null && SPOTS[r.key]);
  const hasRef = list.some((r) => r.antes != null);
  let sel = Math.max(0, list.findIndex((r) => r.key === 'cintura'));
  let angle = 0, spin = false, drag = null, last = 0, w = 1, obj = null, gpu = null, alive = true;

  root.innerHTML = `
    <div class="b3-stage">
      <canvas aria-label="Boneco 3D com suas medidas. Arraste para girar."></canvas>
      <span class="b3-tag"></span>
      <span class="b3-load">Carregando o boneco…</span>
      <div class="b3-tools">Arraste para girar · 360° <label><input type="checkbox" class="b3-marks" checked> Marcadores</label></div>
      <div class="b3-views"><button type="button">Frente</button><button type="button">Perfil</button><button type="button">Costas</button><button type="button" class="b3-spin">▶ Girar</button></div>
    </div>
    ${hasRef ? `<div class="b3-mix"><span>${esc(refLabel || 'Antes')}</span><input type="range" min="0" max="100" value="100" aria-label="Transição entre as avaliações"><span>${esc(curLabel || 'Agora')}</span></div>` : ''}
    <div class="b3-table" role="table">
      <div class="b3-row b3-head" role="row"><span>Medida</span><span>${hasRef ? esc(refLabel || 'Antes') : ''}</span><span>${esc(curLabel || 'Atual')}</span><span>${hasRef ? 'Variação' : ''}</span></div>
      ${list.map((r, i) => `<button type="button" class="b3-row" role="row" data-i="${i}"><span>${esc(r.nome)}</span><span>${r.antes != null ? fmt(r.antes) : (hasRef ? '–' : '')}</span><span><strong>${fmt(r.agora)}</strong></span><span class="b3-d ${r.tom || ''}">${r.delta != null ? `${sign(r.delta)}${fmt(Math.abs(r.delta))} cm` : ''}</span></button>`).join('')}
    </div>`;

  const c = root.querySelector('canvas');
  const g = c.getContext('2d');
  const tag = root.querySelector('.b3-tag');
  const marks = root.querySelector('.b3-marks');
  const spinBtn = root.querySelector('.b3-spin');
  const css = getComputedStyle(root);
  const color = (v, fb) => (css.getPropertyValue(v) || '').trim() || fb;
  const COL = { bom: color('--brand', '#3a8f75'), atencao: color('--warn', '#c98a2b'), neutro: '#d8d2e0', mark: color('--brand', '#cf4975') };

  // Tamanho de referência da malha (cm) em braço, tórax, cintura, quadril e coxa.
  // O boneco engorda ou afina em cada região na proporção da sua medida real.
  const REF = male ? [34, 100, 87, 99, 56] : [29, 91, 78, 100, 55];
  const PICK = [['braco', 'bracoContraido'], ['torax'], ['cintura', 'abdomen'], ['quadril'], ['coxa']];
  function factors() {
    return PICK.map((keys, n) => {
      const r = keys.map((k) => list.find((x) => x.key === k)).find(Boolean);
      if (!r) return 1;
      const val = r.antes != null ? r.antes + (r.agora - r.antes) * w : r.agora;
      return val > 0 ? Math.max(0.72, Math.min(1.32, val / REF[n])) : 1;
    });
  }

  function build() {
    if (!obj) return;
    const f = factors(); const m = male ? 1 : 0;
    const { v, P } = obj; obj.dirty = true;
    for (let i = 0; i < v.length; i += 6) {
      const x = v[i] / 100, y = v[i + 1] / 100, z = v[i + 2] / 100, s = Math.sign(x), a = Math.abs(x);
      const arm = y > 70 && a > 16 + m + (126 - y) * 0.15;
      const j = arm ? 0 : y > 119 ? 1 : y > 101 ? 2 : y > 82 ? 3 : 4;
      let gain = 0;
      for (let n = arm ? 0 : 1; n <= (arm ? 0 : 4); n++) { const u = (y - CENTER[n]) / SPREAD[n]; if (Math.abs(u) < 3) gain += (f[n] - 1) * Math.exp(-u * u); }
      if (y > 138 || y < 49) gain = 0;
      const dx = j === 0 ? s * ((m ? 21.2 : 20) + (122 - y) * 0.17) : s * 9 * Math.max(0, Math.min(1, (90 - y) / 16));
      P[i] = x + (x - dx) * gain; P[i + 1] = y; P[i + 2] = z * (1 + gain);
    }
    updateTag();
    draw();
  }

  function updateTag() {
    const r = list[sel];
    root.querySelectorAll('.b3-row[data-i]').forEach((b) => b.classList.toggle('on', Number(b.dataset.i) === sel));
    if (!r) { tag.innerHTML = ''; return; }
    const val = r.antes != null ? r.antes + (r.agora - r.antes) * w : r.agora;
    tag.innerHTML = `${esc(r.nome)}<br><strong>${fmt(val)} cm</strong>${r.delta != null ? `<br>${sign(r.delta)}${fmt(Math.abs(r.delta))} cm` : ''}`;
  }

  function initRenderer() {
    const layer = document.createElement('canvas'), gl = layer.getContext('webgl2', { alpha: true, antialias: true, preserveDrawingBuffer: true });
    if (!gl || !gl.createProgram) return null;
    const program = gl.createProgram();
    function compile(type, src) {
      const shader = gl.createShader(type); gl.shaderSource(shader, src); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    compile(gl.VERTEX_SHADER, `#version 300 es
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 norm;
 layout(location=2) in vec3 tones;
 uniform vec4 cam;
 out float value;
 void main(){
 float a=cam.x,s=cam.y;
 vec3 p=vec3(pos.x*a+pos.z*s,pos.y-88.,pos.z*a-pos.x*s);
 gl_Position=vec4(p.xy*cam.zw,-p.z/60.,1.);
 vec3 v=norm/10000.;
 float nx=v.x*a+v.z*s,nz=v.z*a-v.x*s;
 float sid=s*s,fr=a<0.?tones.z:tones.x;
 float light=146.+36.*v.y+48.*nz-15.*nx+105.*pow(max(0.,1.-abs(nz)),3.);
 float spec=105.*pow(max(0.,-.78*nx+.30*v.y+.546*nz),40.)+84.*pow(max(0.,.87*nx+.48*nz),22.);
 value=mix(mix(fr,tones.y,sid),light+spec,.02+.67*4.*sid*(1.-sid));
 }`);
    compile(gl.FRAGMENT_SHADER, `#version 300 es
 precision highp float;
 in float value;
 out vec4 col;
 void main(){col=vec4(vec3(value,value+1.,value+13.)/255.,1.);}`);
    gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    gl.useProgram(program); gl.enable(gl.DEPTH_TEST);
    const cam = gl.getUniformLocation(program, 'cam'); let loaded = null;
    const buffers = [0, 1, 2, 3].map(() => gl.createBuffer());
    function attr(i, data, type, stride, offset) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers[i]); gl.bufferData(gl.ARRAY_BUFFER, data, i ? gl.STATIC_DRAW : gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, type, false, stride, offset);
    }
    return function (W, H, K, A, S, o) {
      if (gl.isContextLost()) throw Error();
      if (layer.width !== W || layer.height !== H) { layer.width = W; layer.height = H; gl.viewport(0, 0, W, H); }
      if (loaded !== o) {
        const { Q, v, T } = o, idx = new Uint32Array(Q.length * 1.5);
        for (let i = 0, j = 0; i < Q.length; i += 4) { idx[j++] = Q[i]; idx[j++] = Q[i + 1]; idx[j++] = Q[i + 2]; idx[j++] = Q[i]; idx[j++] = Q[i + 2]; idx[j++] = Q[i + 3]; }
        attr(1, v, gl.SHORT, 12, 6); attr(2, T, gl.UNSIGNED_BYTE, 3, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers[3]); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); loaded = o; o.dirty = true;
      }
      if (o.dirty) { attr(0, o.P, gl.FLOAT, 24, 0); o.dirty = false; }
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform4f(cam, A, S, 2 * K / W, 2 * K / H);
      gl.drawElements(gl.TRIANGLES, o.Q.length * 1.5, gl.UNSIGNED_INT, 0);
      if (gl.getError() !== gl.NO_ERROR) throw Error();
      g.clearRect(0, 0, W, H); g.drawImage(layer, 0, 0);
    };
  }

  function draw() {
    if (!obj) return;
    const W = c.width, H = c.height, K = Math.min(H / 187, W / 83), A = Math.cos(angle), S = Math.sin(angle);
    if (gpu) { try { gpu(W, H, K, A, S, obj); mark(W, H, K, A, S); return; } catch { gpu = null; } }
    const { v, Q, P, R, T } = obj, im = g.createImageData(W, H), out = im.data, depth = new Float32Array(W * H).fill(-100);
    for (let i = 0; i < P.length; i += 6) {
      R[i] = W / 2 + (P[i] * A + P[i + 2] * S) * K; R[i + 1] = H / 2 + (88 - P[i + 1]) * K; R[i + 2] = P[i + 2] * A - P[i] * S;
      const nx = (v[i + 3] * A + v[i + 5] * S) / 10000, ny = v[i + 4] / 10000, nz = (v[i + 5] * A - v[i + 3] * S) / 10000;
      const b = i / 2, sid = S * S, front = T[b + (A < 0 ? 2 : 0)], side = T[b + 1];
      const light = 146 + 36 * ny + 48 * nz - 15 * nx + 105 * (1 - Math.abs(nz)) ** 3;
      const spec = 105 * Math.max(0, -0.78 * nx + 0.30 * ny + 0.546 * nz) ** 40 + 84 * Math.max(0, 0.87 * nx + 0.48 * nz) ** 22;
      const blend = 4 * sid * (1 - sid), mat = front * (1 - sid) + side * sid;
      R[i + 3] = mat * (0.98 - 0.67 * blend) + (light + spec) * (0.02 + 0.67 * blend);
      R[i + 4] = nz;
    }
    function tri(a, b, d) {
      const X = R[a], Y = R[a + 1], u = R[b] - X, t = R[b + 1] - Y, h = R[d] - X, l = R[d + 1] - Y, D = u * l - t * h;
      if (Math.abs(D) < 0.0001) return;
      const left = Math.ceil(X + Math.min(0, u, h)), right = X + Math.max(0, u, h), bottom = Y + Math.max(0, t, l);
      for (let y = Math.ceil(Y + Math.min(0, t, l)); y <= bottom; y++) for (let x = left; x <= right; x++) {
        const B = ((x - X) * l - (y - Y) * h) / D, C = ((y - Y) * u - (x - X) * t) / D, L = 1 - B - C;
        if (B < -0.0001 || C < -0.0001 || L < -0.0001 || x < 0 || x >= W || y < 0 || y >= H) continue;
        const p = y * W + x, z = R[a + 2] * L + R[b + 2] * B + R[d + 2] * C;
        if (depth[p] >= z) continue;
        depth[p] = z;
        const lt = R[a + 3] * L + R[b + 3] * B + R[d + 3] * C;
        out[p * 4] = lt; out[p * 4 + 1] = lt + 1; out[p * 4 + 2] = lt + 13; out[p * 4 + 3] = 255;
      }
    }
    for (let i = 0; i < Q.length; i += 4) { const a = Q[i] * 6, b = Q[i + 1] * 6, d = Q[i + 2] * 6, e = Q[i + 3] * 6; tri(a, b, d); tri(a, d, e); }
    g.putImageData(im, 0, 0);
    mark(W, H, K, A, S);
  }

  // Marcadores: um ponto por medida, com a variação ao lado; o selecionado fica maior.
  function mark(W, H, K, A, S) {
    if (!marks.checked) return;
    const m = male ? 1 : 0;
    const r0 = (W / c.clientWidth) * 4.2;
    list.forEach((r, i) => {
      const s = SPOTS[r.key];
      const X = s.x(m), Z = s.z;
      const x = W / 2 + K * (X * A + Z * S), y = H / 2 + (88 - s.y) * K;
      const front = Z * A - X * S > -3;
      const isSel = i === sel;
      if (!front && !isSel) return;
      g.save();
      g.globalAlpha = front ? 1 : 0.45;
      const rad = isSel ? r0 : r0 * 0.62;
      g.beginPath(); g.arc(x, y, rad, 0, 7);
      g.fillStyle = isSel ? COL.mark : (COL[r.tom] || COL.neutro);
      g.shadowColor = g.fillStyle; g.shadowBlur = isSel ? 14 : 6; g.fill();
      g.shadowBlur = 0; g.strokeStyle = 'white'; g.lineWidth = rad * 0.36; g.stroke();
      if (r.delta != null || isSel) {
        const txt = r.delta != null ? `${sign(r.delta)}${fmt(Math.abs(r.delta))}` : fmt(r.agora);
        const fs = Math.round(r0 * 2.6);
        g.font = `600 ${fs}px system-ui, sans-serif`;
        const right = x < W / 2 ? -1 : 1;
        const tw = g.measureText(txt).width, px = x + right * (rad + r0 * 1.2) - (right < 0 ? tw + fs * 0.6 : 0), py = y - fs * 0.7;
        g.fillStyle = 'rgba(20,18,26,.62)';
        if (g.roundRect) { g.beginPath(); g.roundRect(px, py, tw + fs * 0.6, fs * 1.4, fs * 0.4); g.fill(); } else g.fillRect(px, py, tw + fs * 0.6, fs * 1.4);
        g.fillStyle = r.tom === 'bom' ? '#bff0dc' : r.tom === 'atencao' ? '#ffd9a8' : '#f1ecf6';
        g.fillText(txt, px + fs * 0.3, py + fs * 1.05);
      }
      g.restore();
    });
  }

  function resize() {
    if (!c.isConnected) return stop();
    const cw = c.clientWidth, ch = c.clientHeight;
    if (!cw || !ch) return;
    c.width = Math.round(cw * 2); c.height = Math.round(ch * 2); draw();
  }
  function toggle(on) {
    spin = on; spinBtn.textContent = spin ? 'Ⅱ Pausar' : '▶ Girar'; cancelAnimationFrame(last);
    if (on) {
      const start = performance.now(), base = angle;
      const tick = (t) => { if (!c.isConnected) return stop(); angle = base + (t - start) * 0.00075; draw(); last = requestAnimationFrame(tick); };
      last = requestAnimationFrame(tick);
    }
  }
  function stop() { alive = false; cancelAnimationFrame(last); window.removeEventListener('resize', resize); if (active === api) active = null; }

  c.onpointerdown = (e) => { toggle(false); drag = e.clientX; c.setPointerCapture(e.pointerId); };
  c.onpointermove = (e) => { if (drag !== null) { angle += (e.clientX - drag) * 5 / c.clientWidth; drag = e.clientX; draw(); } };
  c.onlostpointercapture = () => { drag = null; };
  [...root.querySelectorAll('.b3-views button')].forEach((b, i) => { b.onclick = () => { if (i === 3) return toggle(!spin); toggle(false); angle = i * Math.PI / 2; draw(); }; });
  root.querySelectorAll('.b3-row[data-i]').forEach((b) => { b.onclick = () => { sel = Number(b.dataset.i); marks.checked = true; updateTag(); draw(); }; });
  marks.onchange = draw;
  const mix = root.querySelector('.b3-mix input');
  if (mix) mix.oninput = () => { w = mix.value / 100; build(); };
  window.addEventListener('resize', resize);

  const api = {
    stop,
    /** Imagem estática (PNG) do boneco de frente, para o relatório em PDF. */
    snapshot() {
      if (!obj) return null;
      const keep = angle; angle = 0; draw();
      const url = c.toDataURL('image/png');
      angle = keep; draw();
      return url;
    },
    ready: null,
  };
  active = api;

  api.ready = loadModel(sexo).then((o) => {
    if (!alive) return;
    obj = o;
    try { gpu = initRenderer(); } catch { gpu = null; }
    root.querySelector('.b3-load').remove();
    build(); resize();
  }).catch(() => {
    const l = root.querySelector('.b3-load');
    if (l) l.textContent = 'Não foi possível carregar o boneco. Verifique a internet e abra de novo.';
  });
  return api;
}

export const activeBody3D = () => active;
