// Gráfico de linha simples em SVG. pts: [{ x: 'AAAA-MM-DD', y: number }]
export function lineChart(pts, unit, decimals = 1) {
  const W = 320, H = 150, L = 36, R = 10, T = 12, B = 24;
  const xs = pts.map((p) => new Date(p.x + 'T12:00:00').getTime());
  const ys = pts.map((p) => p.y);
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  let y0 = Math.min(...ys), y1 = Math.max(...ys);
  const pad = Math.max((y1 - y0) * 0.15, 0.5);
  y0 -= pad; y1 += pad;
  const sx = (x) => L + (x1 === x0 ? (W - L - R) / 2 : ((x - x0) / (x1 - x0)) * (W - L - R));
  const sy = (y) => T + (1 - (y - y0) / (y1 - y0)) * (H - T - B);
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${sx(xs[i]).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ');
  const f = (n) => n.toLocaleString('pt-BR', { maximumFractionDigits: decimals, minimumFractionDigits: decimals });
  const d = (t) => new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  const ticks = [y0 + pad, (y0 + y1) / 2, y1 - pad];
  const first = ys[0], last = ys[ys.length - 1], diff = last - first;
  return `<div class="chart">
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de ${unit}">
      ${ticks.map((t) => `<line x1="${L}" x2="${W - R}" y1="${sy(t)}" y2="${sy(t)}" class="grid"/><text x="${L - 4}" y="${sy(t) + 3}" text-anchor="end">${f(t)}</text>`).join('')}
      <path d="${path}" class="line"/>
      ${pts.map((p, i) => `<circle cx="${sx(xs[i])}" cy="${sy(p.y)}" r="3" class="dot"><title>${d(xs[i])}: ${f(p.y)} ${unit}</title></circle>`).join('')}
      <text x="${L}" y="${H - 6}">${d(x0)}</text>
      <text x="${W - R}" y="${H - 6}" text-anchor="end">${d(x1)}</text>
    </svg>
    <p class="delta">Atual: <strong>${f(last)} ${unit}</strong> · ${diff === 0 ? 'sem mudança' : `${diff > 0 ? '+' : '−'}${f(Math.abs(diff))} ${unit} desde o início`}</p>
  </div>`;
}
