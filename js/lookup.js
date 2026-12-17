// Busca de alimentos: tabela do app, Open Food Facts e leitor de código de barras.
import { FOODS } from './foods.js';

export function norm(s) {
  return String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

export function searchLocal(q, limit = 30) {
  const words = norm(q).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return FOODS
    .filter((f) => { const n = norm(f.nome + ' ' + (f.marca || '')); return words.every((w) => n.includes(w)); })
    .sort((a, b) => norm(a.nome).indexOf(words[0]) - norm(b.nome).indexOf(words[0]) || a.nome.length - b.nome.length)
    .slice(0, limit);
}

export function findByBarcode(code) {
  return FOODS.find((f) => f.codigo && f.codigo === code) || null;
}

const OFF_FIELDS = 'code,product_name,product_name_pt,brands,nutriments,serving_size,serving_quantity,quantity';

/** Converte um produto do Open Food Facts no formato de alimento do app (por 100 g). */
export function offToFood(p) {
  const n = p?.nutriments || {};
  let kcal = n['energy-kcal_100g'];
  if (kcal == null && n.energy_100g != null) kcal = n.energy_100g / 4.184;
  const nome = (p.product_name_pt || p.product_name || '').trim();
  if (!nome || kcal == null) return null;
  const serving = Number(p.serving_quantity);
  const liquido = /\d\s*(ml|l)\b/i.test(String(p.quantity || '') + ' ' + String(p.serving_size || ''));
  return {
    nome: nome.length > 60 ? nome.slice(0, 57) + '…' : nome,
    marca: (p.brands || '').split(',')[0].trim(),
    codigo: p.code || '',
    grupo: 'outros',
    kcal: Math.round(kcal),
    p: round1(n.proteins_100g),
    c: round1(n.carbohydrates_100g),
    f: round1(n.fat_100g),
    unidade: serving > 0 ? { nome: 'porção da embalagem', g: serving } : { nome: 'porção', g: 100 },
    liquido,
    fonte: 'Open Food Facts',
  };
}

const round1 = (v) => Math.round((Number(v) || 0) * 10) / 10;

async function getJson(url, ms = 10000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
  } finally {
    clearTimeout(t);
  }
}

export async function searchOFF(q, pais = 'brazil') {
  const term = encodeURIComponent(q);
  const base = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${term}&search_simple=1&action=process&json=1&page_size=25&sort_by=unique_scans_n&fields=${OFF_FIELDS}`;
  try {
    // Primeiro os produtos vendidos no país onde a pessoa mora (Brasil por padrão); se vierem poucos, completa com os do mundo.
    const br = await getJson(`${base}&tagtype_0=countries&tag_contains_0=contains&tag_0=${encodeURIComponent(pais || 'brazil')}&lc=pt`);
    let list = (br.products || []).map(offToFood).filter(Boolean);
    if (list.length < 8) {
      const world = await getJson(base).catch(() => ({ products: [] }));
      const have = new Set(list.map((f) => f.codigo));
      list = list.concat((world.products || []).map(offToFood).filter((f) => f && !have.has(f.codigo)));
    }
    return list;
  } catch {
    // Servidor de busca alternativo do Open Food Facts.
    const data = await getJson(`https://search.openfoodfacts.org/search?q=${term}&page_size=25&fields=${OFF_FIELDS}`);
    return (data.hits || []).map((h) => offToFood({ ...h, brands: Array.isArray(h.brands) ? h.brands.map((b) => b.replace(/^\w\w:/, '')).join(',') : h.brands })).filter(Boolean);
  }
}

export async function productOFF(code) {
  const data = await getJson(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${OFF_FIELDS}`);
  if (data.status !== 1 && data.status !== 'success') return null;
  return offToFood({ ...data.product, code });
}

// ---------- Leitor de código de barras ----------
let zxingLoading = null;
function loadZXing() {
  if (window.ZXing) return Promise.resolve(window.ZXing);
  zxingLoading ||= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'vendor/zxing/zxing.min.js';
    s.onload = () => resolve(window.ZXing);
    s.onerror = () => reject(new Error('Não deu para carregar o leitor.'));
    document.head.appendChild(s);
  });
  return zxingLoading;
}

/**
 * Liga a câmera traseira e chama onCode(código) uma vez. Devolve uma função para parar.
 * Usa o leitor nativo do navegador quando existe (Android/Chrome) e o ZXing nos outros.
 */
export async function startScanner(video, onCode, { qr = false } = {}) {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('Este navegador não libera a câmera. Abra o app pelo link https.');
  const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
  video.srcObject = stream;
  video.setAttribute('playsinline', '');
  await video.play();
  let stopped = false;
  const stop = () => { stopped = true; stream.getTracks().forEach((t) => t.stop()); video.srcObject = null; };
  const done = (code) => { if (stopped) return; stop(); onCode(code); };

  if ('BarcodeDetector' in window) {
    try {
      const det = new window.BarcodeDetector({ formats: qr ? ['qr_code'] : ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128'] });
      const tick = async () => {
        if (stopped) return;
        try {
          const codes = await det.detect(video);
          if (codes.length) return done(codes[0].rawValue);
        } catch { /* quadro ainda não pronto */ }
        setTimeout(tick, 200);
      };
      tick();
      return stop;
    } catch { /* cai para o ZXing */ }
  }

  const ZXing = await loadZXing();
  const hints = new Map();
  hints.set(ZXing.DecodeHintType.POSSIBLE_FORMATS, qr ? [ZXing.BarcodeFormat.QR_CODE] : [ZXing.BarcodeFormat.EAN_13, ZXing.BarcodeFormat.EAN_8, ZXing.BarcodeFormat.UPC_A, ZXing.BarcodeFormat.UPC_E, ZXing.BarcodeFormat.CODE_128]);
  const reader = new ZXing.MultiFormatReader();
  reader.setHints(hints);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const tick = () => {
    if (stopped) return;
    if (video.videoWidth) {
      canvas.width = video.videoWidth; canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0);
      try {
        const lum = new ZXing.HTMLCanvasElementLuminanceSource(canvas);
        const res = reader.decode(new ZXing.BinaryBitmap(new ZXing.HybridBinarizer(lum)));
        if (res) return done(res.getText());
      } catch { /* nada encontrado neste quadro */ }
    }
    setTimeout(tick, 250);
  };
  tick();
  return stop;
}

// ---------- QR code (conectar outro aparelho) ----------
let qrLoading = null;
export function loadQR() {
  if (window.qrcode) return Promise.resolve(window.qrcode);
  qrLoading ||= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'vendor/qrcode/qrcode.js';
    s.onload = () => resolve(window.qrcode);
    s.onerror = () => reject(new Error('Não deu para gerar o QR code.'));
    document.head.appendChild(s);
  });
  return qrLoading;
}
