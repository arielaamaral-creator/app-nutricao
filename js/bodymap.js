// Mapa do corpo: compara duas avaliações região por região (medidas e dobras)
// e desenha uma silhueta com as diferenças.
import { SKINFOLDS, CIRCUMFERENCES } from './calc.js';

// Medidas do boneco (viewBox 360 x 440). Muda um pouco entre feminino e masculino.
function geometry(sexo) {
  const m = sexo === 'M';
  return { sh: m ? 46 : 40, waist: m ? 34 : 27, hip: m ? 38 : 44, chest: m ? 44 : 37 };
}

// Ponto de cada região na silhueta e lado do rótulo.
function points(sexo) {
  const { sh, waist, hip } = geometry(sexo);
  return {
    circ: {
      pescoco: [180, 70, 'R'], torax: [180, 120, 'L'], braco: [180 - sh - 9, 128, 'L'], bracoContraido: [180 + sh + 9, 128, 'R'],
      cintura: [180, 180, 'R'], abdomen: [180, 200, 'L'], quadril: [180, 236, 'R'], coxa: [180 - hip * 0.48, 290, 'L'], panturrilha: [180 - hip * 0.41, 372, 'L'],
    },
    dobras: {
      peitoral: [180 - sh * 0.5, 114, 'L'], axilar: [180 + sh - 6, 132, 'R'], triceps: [180 + sh + 10, 138, 'R'], subescapular: [180 + sh * 0.6, 100, 'R'],
      abdominal: [168, 198, 'L'], suprailiaca: [180 + waist, 212, 'R'], coxa: [180 - hip * 0.48, 290, 'L'],
    },
  };
}
const POINTS = points('F');

const NAMES = { circ: CIRCUMFERENCES, dobras: SKINFOLDS };
const UNIT = { circ: 'cm', dobras: 'mm' };
// Nessas regiões, crescer costuma ser músculo: a cor fica neutra.
const NEUTRAL = new Set(['bracoContraido', 'panturrilha', 'torax']);

/** Diferenças por região entre a avaliação de referência (ref) e a atual (cur). */
export function compareRegions(ref, cur, mode) {
  const src = mode === 'dobras' ? 'dobras' : 'circ';
  const out = [];
  for (const key of Object.keys(POINTS[src])) {
    const now = Number(cur?.[src]?.[key]);
    if (!(now > 0)) continue;
    const before = Number(ref?.[src]?.[key]);
    const delta = before > 0 ? Math.round((now - before) * 10) / 10 : null;
    let tom = 'igual';
    if (delta != null && Math.abs(delta) >= 0.1) tom = NEUTRAL.has(key) && src === 'circ' ? 'neutro' : delta < 0 ? 'bom' : 'atencao';
    out.push({ key, nome: NAMES[src][key], valor: now, delta, tom, unidade: UNIT[src] });
  }
  return out;
}

const n1 = (v) => Number(v).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
const signed = (v) => (v > 0 ? '+' : v < 0 ? '−' : '±') + n1(Math.abs(v));

/** SVG da silhueta com os rótulos. Usa as cores do tema (variáveis CSS). */
export function bodySvg(regions, mode, sexo = 'F') {
  const src = mode === 'dobras' ? 'dobras' : 'circ';
  const pts = points(sexo);
  const items = regions.map((r) => ({ ...r, p: pts[src][r.key] }));
  // Distribui os rótulos de cada lado sem sobrepor.
  for (const side of ['L', 'R']) {
    const list = items.filter((r) => r.p[2] === side).sort((a, b) => a.p[1] - b.p[1]);
    let y = 20;
    for (const r of list) { r.ly = Math.max(r.p[1], y); y = r.ly + 40; }
  }
  const label = (r) => {
    const left = r.p[2] === 'L';
    const x = left ? 8 : 352;
    const anchor = left ? 'start' : 'end';
    const lineX = left ? 96 : 264;
    const back = src === 'dobras' && ['subescapular', 'triceps'].includes(r.key) ? ' (costas)' : '';
    return `<g class="bm-reg bm-${r.tom}">
      <polyline points="${r.p[0]},${r.p[1]} ${lineX},${r.ly} ${left ? lineX - 8 : lineX + 8},${r.ly}" class="bm-line"/>
      <circle cx="${r.p[0]}" cy="${r.p[1]}" r="4.5" class="bm-dot"/>
      <text x="${x}" y="${r.ly - 6}" text-anchor="${anchor}" class="bm-name">${r.nome}${back}</text>
      <text x="${x}" y="${r.ly + 11}" text-anchor="${anchor}" class="bm-val">${n1(r.valor)} ${r.unidade}${r.delta != null ? ` <tspan class="bm-delta">${signed(r.delta)}</tspan>` : ''}</text>
    </g>`;
  };
  return `<svg class="bodymap" viewBox="0 0 360 440" role="img" aria-label="Mapa do corpo com ${src === 'dobras' ? 'dobras cutâneas' : 'medidas'}">
    ${mannequin(sexo)}
    ${items.map(label).join('')}
  </svg>`;
}

// Cápsula afinada entre dois pontos (segmento de braço ou perna).
function capsule(x1, y1, x2, y2, r1, r2) {
  const a = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2;
  const c = Math.cos(a), s = Math.sin(a);
  const f = (v) => v.toFixed(1);
  return `M${f(x1 + c * r1)} ${f(y1 + s * r1)} L${f(x2 + c * r2)} ${f(y2 + s * r2)} A${r2} ${r2} 0 0 1 ${f(x2 - c * r2)} ${f(y2 - s * r2)} L${f(x1 - c * r1)} ${f(y1 - s * r1)} A${r1} ${r1} 0 0 1 ${f(x1 + c * r1)} ${f(y1 + s * r1)} Z`;
}

/** Boneco com volume: degradês dão a sensação de 3D e seguem as cores do tema. */
function mannequin(sexo) {
  const { sh, waist, hip, chest } = geometry(sexo);
  const L = (x) => 180 - x, R = (x) => 180 + x;
  const torso = `M${L(sh - 6)} 82 C${L(sh - 14)} 76 ${R(sh - 14)} 76 ${R(sh - 6)} 82
    C${R(sh + 2)} 88 ${R(chest + 2)} 104 ${R(chest)} 124 C${R(chest - 2)} 146 ${R(waist + 2)} 164 ${R(waist)} 182
    C${R(waist - 1)} 200 ${R(hip)} 214 ${R(hip)} 236 C${R(hip)} 250 ${R(hip - 8)} 256 180 258
    C${L(hip - 8)} 256 ${L(hip)} 250 ${L(hip)} 236 C${L(hip)} 214 ${L(waist - 1)} 200 ${L(waist)} 182
    C${L(waist + 2)} 164 ${L(chest - 2)} 146 ${L(chest)} 124 C${L(chest + 2)} 104 ${L(sh + 2)} 88 ${L(sh - 6)} 82 Z`;
  const limbs = [];
  const joints = [];
  for (const side of [-1, 1]) {
    const X = (d) => 180 + side * d;
    limbs.push(capsule(X(sh + 6), 96, X(sh + 12), 162, 10.5, 8));
    limbs.push(capsule(X(sh + 12), 166, X(sh + 18), 226, 7.5, 5.5));
    limbs.push(capsule(X(hip * 0.5), 250, X(hip * 0.44), 330, hip * 0.46, 11));
    limbs.push(capsule(X(hip * 0.43), 338, X(hip * 0.4), 406, 10, 6.5));
    joints.push([X(sh + 4), 92, 11], [X(sh + 12), 164, 7.5], [X(hip * 0.435), 334, 10]);
    joints.push([X(sh + 19), 240, 6.5, 10], [X(hip * 0.4 + 4), 414, 10, 5]);
  }
  return `<defs>
      <linearGradient id="bmSkin" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" style="stop-color:color-mix(in srgb, var(--brand) 70%, var(--card))"/>
        <stop offset=".42" style="stop-color:color-mix(in srgb, var(--brand-soft) 55%, white)"/>
        <stop offset=".62" style="stop-color:color-mix(in srgb, var(--brand-soft) 80%, var(--brand))"/>
        <stop offset="1" style="stop-color:color-mix(in srgb, var(--brand) 85%, black)"/>
      </linearGradient>
      <radialGradient id="bmBall" cx=".38" cy=".32" r=".75">
        <stop offset="0" style="stop-color:color-mix(in srgb, var(--brand-soft) 40%, white)"/>
        <stop offset=".55" style="stop-color:color-mix(in srgb, var(--brand) 45%, var(--brand-soft))"/>
        <stop offset="1" style="stop-color:color-mix(in srgb, var(--brand) 85%, black)"/>
      </radialGradient>
      <radialGradient id="bmShine" cx=".4" cy=".25" r=".6">
        <stop offset="0" stop-color="white" stop-opacity=".45"/>
        <stop offset="1" stop-color="white" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="bmFloor"><stop offset="0" stop-color="black" stop-opacity=".22"/><stop offset="1" stop-color="black" stop-opacity="0"/></radialGradient>
    </defs>
    <ellipse cx="180" cy="424" rx="78" ry="9" fill="url(#bmFloor)"/>
    <g class="bm-body3d">
      ${limbs.map((d) => `<path d="${d}" fill="url(#bmSkin)"/>`).join('')}
      <path d="M171 58 C172 70 169 76 163 82 L197 82 C191 76 188 70 189 58 Z" fill="url(#bmSkin)"/>
      <path d="${torso}" fill="url(#bmSkin)"/>
      <path d="${torso}" fill="url(#bmShine)"/>
      ${joints.map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry || rx}" fill="url(#bmBall)"/>`).join('')}
      <ellipse cx="180" cy="38" rx="20" ry="24" fill="url(#bmBall)"/>
    </g>`;
}

/** Resumo de composição entre duas avaliações já calculadas (evaluate). */
export function compositionDelta(evRef, evCur) {
  const d = (k) => (evRef?.[k] != null && evCur?.[k] != null ? evCur[k] - evRef[k] : null);
  return { peso: d('peso'), percGordura: d('percGordura'), massaGorda: d('massaGorda'), massaMagra: d('massaMagra'), somaDobras: d('somaDobras') };
}
