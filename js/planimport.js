// Importar o plano alimentar do nutricionista (PDF ou texto colado).
// Lê refeições, opções e quantidades; liga cada linha a um alimento da tabela.
// Tudo acontece no aparelho: o PDF não sai do celular.

const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const MEAL_RE = /(caf[eé]\s+da\s+manh[ãa]|desjejum|caf[eé]|cola[çc][ãa]o|lanche(\s+da\s+(manh[ãa]|tarde|noite))?(\s*\d)?|almo[çc]o|jantar|janta|ceia|pr[eé][\s-]?treino|p[oó]s[\s-]?treino|refei[çc][ãa]o\s*\d+|merenda)/i;
const TIME_RE = /\b([01]?\d|2[0-3])\s*(?:[:h]\s*([0-5]\d)?)\s*(?:h|hs|horas)?\b/i;
const OPTION_RE = /^\s*(?:op[çc][ãa]o|opc|alternativa|card[aá]pio)\s*(\d+|[a-e])?\b\s*[:.\-–)]?\s*(.*)$/i;
const OR_RE = /^\s*(ou|-+\s*ou\s*-+|ou então|ou entao)\s*[:.]?\s*$/i;
const SKIP_RE = /^(observa[çc]|obs\b|orienta[çc]|dica|total|kcal totais|substitui[çc][õo]es?\s*$|nutricionista|crn|paciente|data|p[áa]gina|plano alimentar|prescri[çc][ãa]o)/i;

// Medidas caseiras em gramas (quando o alimento da tabela não tem uma igual).
const UNITS = [
  [/colher(es)?\s+de\s+sopa(\s+cheia)?|col\.?\s*sopa|cs\b/, 15],
  [/colher(es)?\s+de\s+(ch[áa]|cha)|col\.?\s*ch[áa]|cc\b/, 5],
  [/colher(es)?\s+de\s+sobremesa/, 10],
  [/colher(es)?\s+de\s+servir|escumadeira/, 45],
  [/x[íi]cara(s)?/, 120],
  [/copo(s)?(\s+americano)?/, 200],
  [/concha(s)?/, 100],
  [/fatia(s)?/, 25],
  [/unidade(s)?|unid\.?|un\b|und\b/, 0],
  [/pote(s)?/, 170],
  [/scoop(s)?|medida(s)?|dosador/, 30],
  [/pegador(es)?/, 30],
  [/pedaço(s)?|peda[çc]o(s)?/, 80],
  [/fil[eé](s)?|bife(s)?/, 100],
  [/punhado(s)?/, 25],
  [/por[çc][ãa]o|por[çc][õo]es/, 0],
  [/ramo(s)?|folha(s)?/, 10],
  [/colher(es)?\s+(de\s+)?caf[eé]/, 2],
  [/sach[eê](s)?/, 3],
  [/c[áa]psula(s)?/, 1],
  [/lata(s)?/, 120],
  [/prato(s)?/, 0],
];

const FRACTIONS = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3 };
function parseNumber(s) {
  s = String(s).trim();
  for (const [k, v] of Object.entries(FRACTIONS)) if (s.includes(k)) return (parseFloat(s.replace(k, '')) || 0) + v;
  const fr = s.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (fr) return Number(fr[1]) / Number(fr[2]);
  const mixed = s.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
  return parseFloat(s.replace(',', '.'));
}
const WORD_NUM = { meia: 0.5, meio: 0.5, uma: 1, um: 1, duas: 2, dois: 2, tres: 3, três: 3, quatro: 4, cinco: 5 };
const NUM = '(\\d+\\s+\\d+\\s*/\\s*\\d+|\\d+\\s*/\\s*\\d+|\\d+(?:[.,]\\d+)?\\s*[½¼¾⅓⅔]?|[½¼¾⅓⅔]|meia|meio|uma|um|duas|dois|tr[eê]s|quatro|cinco)';

/** Lê a quantidade de uma linha: gramas explícitos e/ou medida caseira. */
export function parseQuantity(line) {
  const l = norm(line);
  let grams = null, count = null, unitG = null, unitName = null;
  const gms = [...l.matchAll(/(\d+(?:[.,]\d+)?)\s*(g|gr|grs|gramas?|ml|mililitros?)\b/g)];
  if (gms.length) grams = parseFloat(gms[gms.length - 1][1].replace(',', '.'));
  for (const [re, g] of UNITS) {
    const m = l.match(new RegExp(NUM + '\\s*(?:\\(?\\s*)?(' + re.source + ')'));
    if (m) {
      const n = WORD_NUM[norm(m[1]).trim()] ?? parseNumber(m[1]);
      if (Number.isFinite(n) && n > 0) { count = n; unitG = g; unitName = m[2]; break; }
    }
  }
  return { grams, count, unitG, unitName };
}

/** Tira da linha quantidades, marcadores e parênteses, sobrando o nome do alimento. */
export function cleanName(line) {
  let s = String(line)
    .replace(/^\s*[-•*·–>▪◦●○]+\s*/, '')
    .replace(/\(([^)]*)\)/g, (m, inner) => (/\d/.test(inner) ? ' ' : m))
    .replace(new RegExp(NUM + '\\s*(g|gr|grs|gramas?|ml|mililitros?)\\b', 'gi'), ' ');
  for (const [re] of UNITS) s = s.replace(new RegExp(NUM + '\\s*(' + re.source + ')(\\s+(de|do|da|dos|das))?(?![a-zà-ÿ])', 'gi'), ' ');
  s = s.replace(/·/g, ' ').replace(/\s+\d+(\s+(meio|meia))?(\s+scoops?)?\s*$/i, '').replace(/(\s+(m[ée]di[oa]s?|grandes?|pequen[oa]s?|rasas?|cheias?|picad[oa]s?|B|P|M|G|meio|meia))+\s*$/i, '');
  s = s.replace(/^\s*\d+(?:[.,]\d+)?\s*(x\s*)?/, ' ')
    .replace(/\b(de|do|da)\s*$/i, '')
    .replace(/^\s*(de|do|da|dos|das)\s+/i, '')
    .replace(/[:;–\-]+\s*$/, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return s;
}

const STOP = new Set(['de', 'do', 'da', 'dos', 'das', 'com', 'sem', 'e', 'ou', 'a', 'o', 'em', 'tipo', 'light', 'cozido', 'cozida', 'natural', 'integral', 'fresco', 'fresca', 'grelhado', 'grelhada']);
const tokens = (s) => norm(s).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w));
const KEEP = new Set(['light', 'integral', 'cozido', 'cozida', 'grelhado', 'grelhada', 'natural']);
const allTokens = (s) => norm(s).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 1 && (!STOP.has(w) || KEEP.has(w)));

function stem(w) { return w.replace(/(oes|aes|ns|s)$/, '').replace(/(inho|inha)$/, ''); }

// Nomes comuns em planos que a tabela do app chama de outro jeito.
const ALIASES = [
  [/\brap ?10\b|\bwrap\b|\brap\b|p[aã]o (tipo )?folha/, 'wrap'],
  [/frango/, 'peito de frango'],
  [/\bac[eé]m\b|alcatra|cox[aã]o|maminha|fraldinha|contra ?fil[eé]/, 'alcatra'],
  [/su[ií]no|lombo|mignon su/, 'lombo su'],
  [/yopro|iogurte proteico|iogurte protein/, 'iogurte proteico'],
  [/whey/, 'whey'],
  [/\batum\b/, 'atum'],
  [/multivit/, 'multivit'],
  [/\bcacau\b/, 'cacau'],
  [/vegetais a\b|folhosos|salada de folhas/, 'alface'],
  [/vegetais b\b|hortali[çc]as/, 'salada crua'],
];

/** Melhor alimento da tabela para um nome (ou null). */
export function matchFood(name, foods) {
  const nn = norm(name);
  for (const [re, target] of ALIASES) {
    if (re.test(nn)) { const f = foods.find((x) => !x.receita && norm(x.nome).includes(target)); if (f) return f; }
  }
  const t = tokens(name).map(stem);
  if (!t.length) return null;
  const all = allTokens(name).map(stem);
  let best = null, bestScore = 0;
  for (const f of foods) {
    if (f.receita) continue;
    const ft = tokens(f.nome).map(stem);
    if (!ft.length) continue;
    const hit = t.filter((w) => ft.some((x) => x === w || (w.length > 3 && x.startsWith(w)) || (x.length > 3 && w.startsWith(x)))).length;
    if (!hit) continue;
    const fAll = allTokens(f.nome).map(stem);
    const bonus = all.filter((w) => KEEP.has(w) && fAll.includes(w)).length * 0.1;
    const first = ft[0] === t[0] ? 0.15 : 0;
    const score = hit / t.length * 0.6 + hit / ft.length * 0.4 + bonus + first;
    if (score > bestScore) { bestScore = score; best = f; }
  }
  return bestScore >= 0.6 ? best : null;
}

function gramsFor(q, food) {
  if (q.grams) return q.grams;
  if (q.count) {
    const u = food?.unidade;
    const sameUnit = u && q.unitName && norm(u.nome).split(' ')[0].replace(/s$/, '') === norm(q.unitName).split(' ')[0].replace(/s$/, '');
    if (sameUnit || !q.unitG) return Math.round(q.count * (u?.g || 100));
    return Math.round(q.count * q.unitG);
  }
  return food?.unidade?.g || 100;
}

function mealName(line) {
  const m = line.match(MEAL_RE);
  if (!m) return null;
  const raw = m[0].trim();
  const n = norm(raw);
  if (n === 'cafe') return 'Café da manhã';
  return raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
}

function isMealHeader(line) {
  const l = line.trim();
  if (!MEAL_RE.test(l) || l.length > 60) return false;
  const q = parseQuantity(l);
  if (q.grams || q.count) return false;
  const rest = norm(l).replace(MEAL_RE, '').replace(TIME_RE, '').replace(/[^a-z]/g, '');
  return rest.length <= 14;
}

const HEAD_TIME_RE = /^\s*([01]?\d|2[0-3])\s*[:h]\s*([0-5]\d)\s*[-–·]?\s*(.+)$/i;
const OPT_NUM_RE = /^\s*(?:op[çc][ãa]o|alternativa)\s*(\d+|[a-e])\b\s*[:.\-–)]?\s*(.*)$/i;
const NOTE_RE = /^\s*(op[çc][ãa]o\s*[-–:]|preparo|modo de preparo|receita|como fazer|observa[çc][õo]es?|obs\b|orienta[çc][õo]es?|dicas?\b)/i;
const KCAL_LINE_RE = /^\s*\d+(?:[.,]\d+)?\s*kcal\b/i;
const FOOTER_RE = /\b\d+\s+de\s+\d+\s*$|\bp[áa]gina\s+\d+/i;
const hasQty = (l) => { const q = parseQuantity(l); return !!(q.grams || q.count); };
const startsUpper = (l) => /^[A-ZÀ-Ý]/.test(l.trim());
// Linha de item "principal": começa com nome (maiúscula) e não é uma lista "a · b · c".
function looksMain(l) {
  if (!startsUpper(l) || !hasQty(l)) return false;
  const bullets = (l.match(/ · /g) || []).length;
  if (!bullets) return true;
  return bullets === 1 && /·\s*\d+(?:[.,]\d+)?\s*(g|ml)\s*$/i.test(l);
}

/**
 * Texto do plano → { refeicoes: [{ nome, hora, opcoes: [{ nome, itens: [{ texto, nome, g, foodId }] }] }] }
 * foodId fica null quando nenhum alimento da tabela combina (a pessoa escolhe na conferência).
 * Linhas "ou ..." (listas de substituição), modos de preparo e rodapés são ignorados.
 */
export function parsePlanText(text, foods) {
  const lines = String(text).split(/\r?\n/).map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const refeicoes = [];
  let meal = null, opt = null, mode = '', pending = '', prev = '';
  const newOption = (nome) => { opt = { nome: nome || `Opção ${meal.opcoes.length + 1}`, itens: [] }; meal.opcoes.push(opt); };
  const ensure = () => {
    if (!meal) { meal = { nome: 'Refeição', hora: '', opcoes: [] }; refeicoes.push(meal); }
    if (!opt) newOption();
  };
  function addItem(part) {
    const q = parseQuantity(part);
    const nome = cleanName(part);
    if (!nome || nome.length < 3 || /^[\d\s.,]+$/.test(nome)) return;
    if (!q.grams && !q.count && nome.split(' ').length > 8) return; // frase de orientação
    ensure();
    const food = matchFood(nome, foods);
    const g = gramsFor(q, food);
    opt.itens.push({ texto: part, nome, g, foodId: food?.id || null, ignorar: false });
  }
  for (const line of lines) {
    const n = norm(line);
    const prevLine = prev; prev = line;
    if (FOOTER_RE.test(line) || KCAL_LINE_RE.test(line) || /\bkcal\b.*\bprote[ií]na\b/i.test(line)) continue;
    // Cabeçalho de refeição: "07:00 Café da manhã 3 opções" ou "Almoço"
    const ht = line.match(HEAD_TIME_RE);
    if ((ht && MEAL_RE.test(ht[3]) && !looksMain(ht[3])) || isMealHeader(line)) {
      const hora = ht ? `${ht[1].padStart(2, '0')}:${ht[2]}` : (line.match(TIME_RE) ? `${line.match(TIME_RE)[1].padStart(2, '0')}:${line.match(TIME_RE)[2] || '00'}` : '');
      const rest = (ht ? ht[3] : line).replace(/\b\d+\s+op[çc][õo]es\b/i, '').trim();
      const nome = mealName(rest);
      const extra = rest.replace(MEAL_RE, '').replace(/^\s*\d*\s*[-–:·]\s*/, '').trim();
      const base = (x) => norm(x).replace(/\s*\d+\s*$/, '');
      const same = refeicoes.find((m) => base(m.nome) === base(nome) && (!hora || m.hora === hora));
      mode = ''; pending = '';
      if (same && extra) { meal = same; newOption(extra.charAt(0).toUpperCase() + extra.slice(1)); continue; }
      meal = { nome, hora, opcoes: [] };
      refeicoes.push(meal);
      opt = null;
      if (extra && extra.length > 2) newOption(extra.charAt(0).toUpperCase() + extra.slice(1));
      continue;
    }
    const om = line.match(OPT_NUM_RE);
    if (om && meal) {
      mode = ''; pending = '';
      const label = `Opção ${om[1].toUpperCase()}`;
      if (!opt || opt.itens.length) newOption(label); else opt.nome = label;
      if (om[2] && !KCAL_LINE_RE.test(om[2]) && hasQty(om[2])) addItem(om[2]);
      continue;
    }
    if (OR_RE.test(line)) { if (meal && opt?.itens.length) newOption(); mode = ''; continue; }
    if (NOTE_RE.test(line)) { mode = 'nota'; pending = ''; continue; }
    if (/^ou\s/i.test(line)) { mode = 'ou'; pending = ''; continue; }
    if (mode === 'ou' && /·\s*$/.test(prevLine)) continue;
    if (mode === 'ou') { if (looksMain(line) || (startsUpper(line) && !hasQty(line) && !line.includes(' · '))) mode = ''; else continue; }
    if (mode === 'nota') { if (looksMain(line)) mode = ''; else continue; }
    if (SKIP_RE.test(n) || /:\s*$/.test(line)) { pending = ''; continue; }
    if (!hasQty(line)) {
      // Nome de alimento quebrado em várias linhas (sem quantidade ainda)
      if (line.length < 70 && line.split(' ').length <= 8) pending = pending ? `${pending} ${line}` : line;
      else pending = '';
      continue;
    }
    const full = pending && !startsUpper(line) ? `${pending} ${line}` : line;
    pending = '';
    for (const part of full.split(/\s+\+\s+/)) addItem(part);
  }
  for (const m of refeicoes) m.opcoes = m.opcoes.filter((o) => o.itens.length);
  return { refeicoes: refeicoes.filter((m) => m.opcoes.length) };
}

/** Recalcula os gramas quando a pessoa troca o alimento ligado a uma linha. */
export function regram(item, food) {
  return gramsFor(parseQuantity(item.texto), food);
}

/** Extrai o texto de um PDF (com pdf.js, carregado só quando precisa), uma linha por linha visual. */
export async function pdfToText(file) {
  const pdfjs = await import('../vendor/pdfjs/pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('../vendor/pdfjs/pdf.worker.min.mjs', import.meta.url).href;
  const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const out = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const content = await page.getTextContent();
    const rows = [];
    for (const it of content.items) {
      if (!it.str?.trim()) continue;
      const y = Math.round(it.transform[5]);
      const x = it.transform[4];
      let row = rows.find((r) => Math.abs(r.y - y) <= 3);
      if (!row) { row = { y, parts: [] }; rows.push(row); }
      row.parts.push({ x, s: it.str });
    }
    rows.sort((a, b) => b.y - a.y);
    for (const r of rows) out.push(r.parts.sort((a, b) => a.x - b.x).map((x) => x.s).join(' ').replace(/\s+/g, ' ').trim());
  }
  return out.join('\n');
}
