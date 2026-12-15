// Mapa do corpo: compara duas avaliações região por região (medidas e dobras)
// e desenha uma silhueta com as diferenças.
import { SKINFOLDS, CIRCUMFERENCES } from './calc.js';

// Ponto de cada região na silhueta (viewBox 360 x 430) e lado do rótulo.
const POINTS = {
  circ: {
    pescoco: [180, 70, 'R'], torax: [180, 116, 'L'], braco: [117, 150, 'L'], bracoContraido: [243, 150, 'R'],
    cintura: [180, 178, 'R'], abdomen: [180, 198, 'L'], quadril: [180, 226, 'R'], coxa: [158, 282, 'L'], panturrilha: [162, 362, 'L'],
  },
  dobras: {
    peitoral: [160, 112, 'L'], axilar: [212, 128, 'R'], triceps: [243, 160, 'R'], subescapular: [204, 104, 'R'],
    abdominal: [168, 192, 'L'], suprailiaca: [212, 206, 'R'], coxa: [158, 282, 'L'],
  },
};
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
export function bodySvg(regions, mode) {
  const src = mode === 'dobras' ? 'dobras' : 'circ';
  const items = regions.map((r) => ({ ...r, p: POINTS[src][r.key] }));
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
  return `<svg class="bodymap" viewBox="0 0 360 430" role="img" aria-label="Mapa do corpo com ${src === 'dobras' ? 'dobras cutâneas' : 'medidas'}">
    <g class="bm-body">
      <circle cx="180" cy="38" r="22"/>
      <path d="M171 58 h18 v16 h-18z"/>
      <path d="M130 90 Q116 94 112 112 L102 192 Q98 222 102 238 Q108 246 113 237 L120 198 L132 142 Z"/>
      <path d="M 230 90 Q 244 94 248 112 L 258 192 Q 262 222 258 238 Q 252 246 247 237 L 240 198 L 228 142 Z"/>
      <path d="M134 242 L178 242 L176 304 L172 402 Q166 414 158 406 L152 332 Q132 292 134 242 Z"/>
      <path d="M 226 242 L 182 242 L 184 304 L 188 402 Q 194 414 202 406 L 208 332 Q 228 292 226 242 Z"/>
      <path d="M146 78 Q180 70 214 78 Q228 82 230 98 L222 150 Q214 178 218 200 Q228 222 226 242 L134 242 Q132 222 142 200 Q146 178 138 150 L130 98 Q132 82 146 78 Z"/>
    </g>
    ${items.map(label).join('')}
  </svg>`;
}

/** Resumo de composição entre duas avaliações já calculadas (evaluate). */
export function compositionDelta(evRef, evCur) {
  const d = (k) => (evRef?.[k] != null && evCur?.[k] != null ? evCur[k] - evRef[k] : null);
  return { peso: d('peso'), percGordura: d('percGordura'), massaGorda: d('massaGorda'), massaMagra: d('massaMagra'), somaDobras: d('somaDobras') };
}
