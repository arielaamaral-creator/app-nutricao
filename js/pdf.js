// Gera PDFs de verdade (jsPDF) e entrega o arquivo: baixa no navegador; no app Android, abre o
// "Compartilhar" do celular (salvar em Arquivos/Drive, mandar no WhatsApp etc.).

let jsPDFPromise = null;
/** Carrega o jsPDF só quando precisa (o arquivo é grande). */
export function loadJsPDF() {
  if (globalThis.jspdf?.jsPDF) return Promise.resolve(globalThis.jspdf.jsPDF);
  jsPDFPromise ||= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = new URL('../vendor/jspdf/jspdf.umd.min.js', import.meta.url).href;
    s.onload = () => (globalThis.jspdf?.jsPDF ? resolve(globalThis.jspdf.jsPDF) : reject(new Error('jsPDF não carregou')));
    s.onerror = () => { jsPDFPromise = null; reject(new Error('Sem internet para gerar o PDF')); };
    document.head.append(s);
  });
  return jsPDFPromise;
}

/** As fontes padrão do PDF só têm o alfabeto latino: troca símbolos e tira emojis. */
export function pdfText(s) {
  return String(s ?? '')
    .replace(/−/g, '-').replace(/[–—]/g, '-').replace(/→/g, '->').replace(/≈/g, '~')
    .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/…/g, '...')
    .replace(/[^\x20-\x7E -ÿ\n•]/gu, '')
    .replace(/ {2,}/g, ' ').trim();
}

const COR = { titulo: [66, 10, 51], texto: [30, 30, 30], suave: [110, 110, 110], linha: [215, 215, 215] };

/**
 * Escritor simples de PDF em A4 (mm), com quebra de página automática.
 * Uso: const w = await pdfWriter(); w.h1('...'); w.list([...]); const blob = w.blob();
 */
export async function pdfWriter() {
  const JsPDF = await loadJsPDF();
  const doc = new JsPDF({ unit: 'mm', format: 'a4' });
  const M = 15, W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight();
  const largura = W - 2 * M;
  let y = M;
  const page = (h) => { if (y + h > H - M) { doc.addPage(); y = M; } };
  const font = (size, style = 'normal', cor = COR.texto) => { doc.setFont('helvetica', style); doc.setFontSize(size); doc.setTextColor(...cor); };
  const lh = (size) => size * 0.42;
  const write = (txt, size, style, cor, x = M, w = largura) => {
    font(size, style, cor);
    for (const line of doc.splitTextToSize(pdfText(txt), w)) { page(lh(size)); doc.text(line, x, y + lh(size) * 0.8); y += lh(size); }
  };
  return {
    doc, largura, M,
    get y() { return y; }, set y(v) { y = v; },
    space(mm = 2) { y += mm; },
    h1(t) { write(t, 18, 'bold', COR.titulo); y += 1; },
    h2(t, extra) {
      page(26); y += 3;
      write(t, 13, 'bold', COR.titulo);
      if (extra) write(extra, 9, 'normal', COR.suave);
      doc.setDrawColor(...COR.linha); doc.line(M, y + 0.8, W - M, y + 0.8); y += 2.5;
    },
    h3(t, extra) { page(18); y += 1.5; write(t + (extra ? `  ·  ${extra}` : ''), 10.5, 'bold'); },
    p(t, { size = 10, cor = COR.texto } = {}) { write(t, size, 'normal', cor); },
    foot(t) { y += 4; write(t, 8, 'normal', COR.suave); },
    newPage() { if (y > M + 1) { doc.addPage(); y = M; } },
    /** Lista numerada (passo a passo). */
    ol(items) {
      items.forEach((t, i) => {
        font(10);
        const linhas = doc.splitTextToSize(pdfText(t), largura - 7);
        page(lh(10) * Math.min(linhas.length, 3));
        doc.setFont('helvetica', 'bold'); doc.text(`${i + 1}.`, M + 1, y + lh(10) * 0.8); doc.setFont('helvetica', 'normal');
        linhas.forEach((l) => { page(lh(10)); doc.text(l, M + 7, y + lh(10) * 0.8); y += lh(10); });
        y += 0.8;
      });
    },
    /** Lista com marcador: itens podem ser texto ou [nome, detalhe, linha extra em cinza]. */
    list(items) {
      for (const it of items) {
        const [nome, det, extra] = Array.isArray(it) ? it : [it, ''];
        if (det === null) { y += 1; write(nome, 10, 'bold', COR.titulo); continue; } // subtítulo dentro da lista
        font(10);
        const linhas = doc.splitTextToSize(pdfText(nome + (det ? ` · ${det}` : '')), largura - 5);
        page(lh(10) * linhas.length);
        doc.text('•', M + 1, y + lh(10) * 0.8);
        linhas.forEach((l) => { doc.text(l, M + 5, y + lh(10) * 0.8); y += lh(10); });
        if (extra) write(extra, 8.5, 'normal', COR.suave, M + 5, largura - 5);
        y += 0.6;
      }
    },
    /** Tabela simples: primeira coluna à esquerda, demais à direita. */
    table(head, rows, { x = M, w = largura } = {}) {
      const n = head.length, first = w * (n > 2 ? 0.34 : 0.6), rest = (w - first) / Math.max(1, n - 1);
      const colX = (i) => (i === 0 ? x : x + first + rest * i);
      const row = (cells, bold) => {
        page(6); font(9, bold ? 'bold' : 'normal', bold ? COR.suave : COR.texto);
        cells.forEach((c, i) => doc.text(pdfText(c), i === 0 ? x : colX(i), y + 4, { align: i === 0 ? 'left' : 'right' }));
        y += 5.6; doc.setDrawColor(...COR.linha); doc.line(x, y, x + w, y);
      };
      page(14); row(head, true);
      rows.forEach((r) => row(r));
      y += 2;
    },
    image(dataUrl, wMm, hMm, x = M) {
      page(hMm);
      const fmtImg = /^data:image\/jpe?g/.test(dataUrl) ? 'JPEG' : 'PNG';
      doc.addImage(dataUrl, fmtImg, x, y, wMm, hMm);
      y += hMm + 2;
    },
    /** Rodapé com número da página em todas as páginas. */
    paginar(txt) {
      const n = doc.getNumberOfPages();
      for (let i = 1; i <= n; i++) {
        doc.setPage(i); font(7.5, 'normal', COR.suave);
        doc.text(pdfText(`${txt} · página ${i} de ${n}`), W / 2, H - 7, { align: 'center' });
      }
    },
    blob() { return doc.output('blob'); },
  };
}

const nativo = () => globalThis.Capacitor?.isNativePlatform?.();

function base64(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1]);
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
}

/**
 * Entrega um arquivo para a pessoa. Devolve 'baixado', 'compartilhado', 'cancelado'
 * ou 'sem-suporte' (app Android antigo, sem os plugins de arquivo).
 */
export async function saveFile(blob, nome) {
  if (nativo()) {
    const { Filesystem, Share } = globalThis.Capacitor.Plugins || {};
    if (!Filesystem?.writeFile || !Share?.share) return 'sem-suporte';
    const { uri } = await Filesystem.writeFile({ path: nome, data: await base64(blob), directory: 'CACHE' });
    try { await Share.share({ title: nome, files: [uri], dialogTitle: 'Salvar ou enviar o PDF' }); return 'compartilhado'; }
    catch (e) { if (/cancel/i.test(e?.message || '')) return 'cancelado'; throw e; }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = nome; a.rel = 'noopener';
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return 'baixado';
}
