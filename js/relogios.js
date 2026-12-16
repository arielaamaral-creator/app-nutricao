// Relógios e pulseiras: passo a passo por marca e importação de arquivo de treino (.gpx, .tcx, .fit).
// Android: o app da marca grava no Health Connect e o app Android do Nutri lê de lá.
// iPhone: o app da marca grava no Saúde (Apple Health) e o Health Webhook manda para o servidor.
import { mapExercise } from './health.js';

export const APK_URL = 'https://github.com/arielaamaral-creator/app-nutricao/releases/tag/android';

// android / iphone: onde ligar, dentro do app da marca. null = a marca não manda para lá.
export const RELOGIOS = [
  { id: 'amazfit', nome: 'Amazfit', app: 'Zepp',
    android: 'No Zepp: Perfil → Adicionar contas → Health Connect. Ative treinos, passos e calorias.',
    iphone: 'No Zepp: Perfil → Adicionar contas → Apple Saúde. Ative treinos, passos e calorias.' },
  { id: 'apple', nome: 'Apple Watch', app: 'Saúde (já vem no iPhone)',
    android: null,
    iphone: 'O Apple Watch já grava tudo no app Saúde do iPhone. Não precisa ligar nada na marca.' },
  { id: 'samsung', nome: 'Samsung Galaxy Watch', app: 'Samsung Health',
    android: 'No Samsung Health: ☰ ou ⋮ → Configurações → Health Connect (ou "Apps conectados") e permita exercícios, passos e calorias.',
    iphone: null },
  { id: 'garmin', nome: 'Garmin', app: 'Garmin Connect',
    android: 'No Garmin Connect: Mais → Configurações → Apps conectados → Health Connect e permita atividades e passos.',
    iphone: 'No Garmin Connect: Mais → Configurações → Apps conectados → Apple Saúde e permita atividades e passos.' },
  { id: 'fitbit', nome: 'Fitbit / Pixel Watch', app: 'Fitbit (ou Google Health)',
    android: 'No app Fitbit: Você (foto) → Configurações → Health Connect e ative a sincronização.',
    iphone: null },
  { id: 'xiaomi', nome: 'Xiaomi / Redmi', app: 'Mi Fitness (ou Zepp Life nas Mi Band antigas)',
    android: 'No Mi Fitness: Perfil → Apps de terceiros (ou "Adicionar contas") → Health Connect.',
    iphone: 'No Mi Fitness: Perfil → Apps de terceiros → Apple Saúde.' },
  { id: 'huawei', nome: 'Huawei / Honor', app: 'Huawei Saúde',
    android: 'O Huawei Saúde não manda para o Health Connect em todos os celulares. Se não achar a opção em Eu → Configurações → Compartilhamento de dados, use o app Health Sync (Play Store) ou importe o arquivo do treino.',
    iphone: 'No Huawei Saúde: Eu → Configurações → Compartilhamento de dados → Apple Saúde.' },
  { id: 'polar', nome: 'Polar', app: 'Polar Flow',
    android: 'No Polar Flow: Configurações → Serviços parceiros → Health Connect.',
    iphone: 'No Polar Flow: Configurações → Serviços parceiros → Apple Saúde.' },
  { id: 'esporte', nome: 'Suunto, COROS ou Wahoo', app: 'app da marca',
    android: 'No app da marca, procure por "Conexões", "Parceiros" ou "Apps conectados" e ligue o Health Connect. Se não tiver, use o Strava ou importe o arquivo do treino.',
    iphone: 'No app da marca, procure por "Conexões", "Parceiros" ou "Apps conectados" e ligue o Apple Saúde.' },
  { id: 'outro', nome: 'Outro relógio ou pulseira', app: 'app do relógio',
    android: 'Veja se o app do relógio tem "Health Connect" nas configurações (às vezes aparece como "Google Fit" ou "Apps conectados").',
    iphone: 'Veja se o app do relógio tem "Apple Saúde" nas configurações.' },
];

export const relogio = (id) => RELOGIOS.find((r) => r.id === id) || null;

/** 'apk' (app Android do Nutri), 'android' (navegador do Android), 'iphone' ou 'pc'. */
export function plataforma(ua = globalThis.navigator?.userAgent || '', nativo = !!globalThis.Capacitor?.isNativePlatform?.()) {
  if (nativo) return 'apk';
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && globalThis.navigator?.maxTouchPoints > 1)) return 'iphone';
  if (/Android/i.test(ua)) return 'android';
  return 'pc';
}

// ---------- Importar arquivo de treino ----------

const R = 6371000;
function distancia(pts) {
  let d = 0;
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]];
    const rad = Math.PI / 180;
    const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
    d += 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  return d;
}

const km = (m) => (m > 0 ? Math.round(m / 100) / 10 : null);

function treino({ inicio, segundos, metros, kcal, tipo, fc }) {
  const minutos = Math.round(segundos / 60);
  if (!inicio || !Number.isFinite(Date.parse(inicio)) || !(minutos > 0)) throw new Error('Não achei duração e horário do treino nesse arquivo.');
  return {
    tipo: 'treino', id: `arq_${Date.parse(inicio)}`, inicio, atividade: mapExercise(tipo), minutos,
    kcal: kcal > 0 ? Math.round(kcal) : null, distanciaKm: km(metros), fcMedia: fc || null,
  };
}

function parseGpx(txt) {
  const tipo = (txt.match(/<type>([^<]+)<\/type>/i) || [])[1] || (txt.match(/<name>([^<]+)<\/name>/i) || [])[1] || '';
  const pts = [...txt.matchAll(/<trkpt\b([^>]*)>([\s\S]*?)<\/trkpt>/gi)].map((m) => ({
    lat: Number((m[1].match(/lat="([-\d.]+)"/) || [])[1]),
    lon: Number((m[1].match(/lon="([-\d.]+)"/) || [])[1]),
    t: Date.parse((m[2].match(/<time>([^<]+)<\/time>/i) || [])[1]),
  })).filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lon));
  const tempos = pts.map((p) => p.t).filter(Number.isFinite);
  if (tempos.length < 2) throw new Error('Esse GPX não tem horários. Exporte o treino de novo pelo app do relógio.');
  const t0 = Math.min(...tempos), t1 = Math.max(...tempos);
  return treino({ inicio: new Date(t0).toISOString(), segundos: (t1 - t0) / 1000, metros: distancia(pts), tipo });
}

function parseTcx(txt) {
  const act = txt.match(/<Activity\b[^>]*Sport="([^"]*)"/i);
  const laps = [...txt.matchAll(/<Lap\b[^>]*StartTime="([^"]+)"[^>]*>([\s\S]*?)<\/Lap>/gi)];
  if (!laps.length) throw new Error('Esse TCX não tem voltas (Lap) com o treino.');
  let seg = 0, m = 0, k = 0, fcSoma = 0, fcN = 0;
  for (const [, , corpo] of laps) {
    const sem = corpo.replace(/<Track>[\s\S]*?<\/Track>/gi, '');
    const n = (tag) => Number((sem.match(new RegExp(`<${tag}>\\s*([\\d.]+)`, 'i')) || [])[1]) || 0;
    const s = n('TotalTimeSeconds');
    seg += s; m += n('DistanceMeters'); k += n('Calories');
    const fc = Number((sem.match(/<AverageHeartRateBpm>\s*<Value>(\d+)/i) || [])[1]);
    if (fc) { fcSoma += fc * (s || 1); fcN += s || 1; }
  }
  return treino({ inicio: new Date(laps[0][1]).toISOString(), segundos: seg, metros: m, kcal: k, tipo: act?.[1] || '', fc: fcN ? Math.round(fcSoma / fcN) : null });
}

// FIT (Garmin, COROS, Suunto, Polar, Wahoo, Zepp): lê só a mensagem "session" (resumo do treino).
const FIT_SPORT = { 1: 'running', 2: 'cycling', 4: 'elliptical', 5: 'swimming', 6: 'basketball', 7: 'soccer', 8: 'tennis', 10: 'training', 11: 'walking', 15: 'rowing', 17: 'hiking', 21: 'e_biking', 47: 'boxing', 48: 'flexibility' };
const FIT_SUB = { 20: 'strength', 26: 'cardio', 43: 'yoga', 44: 'pilates', 62: 'hiit', 13: 'treadmill', 45: 'spin', 6: 'spin' };
const FIT_EPOCH = Date.UTC(1989, 11, 31);

function parseFit(buf) {
  const v = new DataView(buf);
  if (v.byteLength < 14) throw new Error('Arquivo FIT vazio.');
  const hl = v.getUint8(0);
  if (String.fromCharCode(v.getUint8(8), v.getUint8(9), v.getUint8(10), v.getUint8(11)) !== '.FIT') throw new Error('Esse arquivo não parece ser um .fit de treino.');
  const fim = Math.min(v.byteLength, hl + v.getUint32(4, true));
  const defs = {};
  const sessoes = [];
  let p = hl;
  const ler = (pos, size, little, base) => {
    const b = base & 0x1f;
    if (size === 1) { const x = v.getUint8(pos); return x === 0xff ? null : x; }
    if (size === 2 && (b === 0x04 || b === 0x03)) { const x = v.getUint16(pos, little); return x === 0xffff ? null : x; }
    if (size === 4 && (b === 0x06 || b === 0x05 || b === 0x0c)) { const x = v.getUint32(pos, little); return x === 0xffffffff ? null : x; }
    return null;
  };
  while (p < fim) {
    const h = v.getUint8(p++);
    if (h & 0x80) { // cabeçalho de tempo comprimido: sempre mensagem de dados
      const d = defs[(h >> 5) & 0x03];
      if (!d) throw new Error('Arquivo FIT corrompido.');
      p += d.tamanho; continue;
    }
    const local = h & 0x0f;
    if (h & 0x40) { // definição
      const little = v.getUint8(p + 1) === 0;
      const global = v.getUint16(p + 2, little);
      const n = v.getUint8(p + 4);
      p += 5;
      const campos = [];
      let tamanho = 0;
      for (let i = 0; i < n; i++) { campos.push({ num: v.getUint8(p), size: v.getUint8(p + 1), base: v.getUint8(p + 2), off: tamanho }); tamanho += v.getUint8(p + 1); p += 3; }
      if (h & 0x20) { const nd = v.getUint8(p++); for (let i = 0; i < nd; i++) { tamanho += v.getUint8(p + 1); p += 3; } }
      defs[local] = { global, little, campos, tamanho };
      continue;
    }
    const d = defs[local];
    if (!d) throw new Error('Arquivo FIT corrompido.');
    if (d.global === 18) {
      const s = {};
      for (const c of d.campos) s[c.num] = ler(p + c.off, c.size, d.little, c.base);
      sessoes.push(s);
    }
    p += d.tamanho;
  }
  if (!sessoes.length) throw new Error('Não achei o resumo do treino nesse .fit.');
  const s0 = sessoes[0];
  const soma = (k) => sessoes.reduce((a, s) => a + (s[k] || 0), 0);
  const tipo = FIT_SUB[s0[6]] || FIT_SPORT[s0[5]] || '';
  return treino({
    inicio: new Date(FIT_EPOCH + (s0[2] ?? s0[253] ?? 0) * 1000).toISOString(),
    segundos: (soma(8) || soma(7)) / 1000, metros: soma(9) / 100, kcal: soma(11), tipo, fc: s0[16] || null,
  });
}

/** Lê um arquivo de treino exportado do relógio. Devolve a operação { tipo: 'treino', ... }. */
export function parseWorkoutFile(nome, dados) {
  const ext = String(nome || '').toLowerCase().split('.').pop();
  if (ext === 'fit') return parseFit(dados instanceof ArrayBuffer ? dados : dados.buffer);
  const txt = typeof dados === 'string' ? dados : new TextDecoder().decode(dados);
  if (ext === 'gpx' || /<gpx\b/i.test(txt)) return parseGpx(txt);
  if (ext === 'tcx' || /<TrainingCenterDatabase\b/i.test(txt)) return parseTcx(txt);
  throw new Error('Formato não reconhecido. Use um arquivo .fit, .gpx ou .tcx exportado do app do relógio.');
}
