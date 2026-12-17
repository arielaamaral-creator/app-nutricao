// Cofre das pessoas convidadas: o resumo do app (e a fila de ajustes do nutri) fica gravado
// trancado no banco. A chave de cada pessoa só abre com a senha do app dela ou com o endereço
// do conector dela, e o servidor não guarda nenhum dos dois (só o "hash"). Assim, quem cuida do
// servidor (painel da Cloudflare, cópia do banco) vê só o nome; o resto é ilegível.
// O servidor abre o cofre só durante um pedido feito com a senha ou o conector da própria pessoa.

const enc = new TextEncoder();
const dec = new TextDecoder();
const b64 = (u8) => btoa(String.fromCharCode(...u8));
const deB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const PREFIXO = 'c1:';

async function chaveDe(segredo) {
  const base = await crypto.subtle.importKey('raw', enc.encode(String(segredo || '').trim()), 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode('nutri-cofre-v1'), info: enc.encode('embrulho') },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

async function selar(chave, bytes) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, chave, bytes));
  return `${b64(iv)}.${b64(ct)}`;
}
async function abrir(chave, texto) {
  const [iv, ct] = String(texto).split('.');
  return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deB64(iv) }, chave, deB64(ct)));
}

/** Chave nova da pessoa, já embrulhada para cada segredo dado (senha do app, conector). */
export async function novaChave(...segredos) {
  const bruta = crypto.getRandomValues(new Uint8Array(32));
  const embrulhos = [];
  for (const s of segredos) embrulhos.push(await selar(await chaveDe(s), bruta));
  return { chave: await crypto.subtle.importKey('raw', bruta, 'AES-GCM', false, ['encrypt', 'decrypt']), embrulhos };
}

/** Abre a chave da pessoa com o segredo dela; null se o segredo não serve. */
export async function abrirChave(embrulho, segredo) {
  if (!embrulho) return null;
  try {
    const bruta = await abrir(await chaveDe(segredo), embrulho);
    return crypto.subtle.importKey('raw', bruta, 'AES-GCM', false, ['encrypt', 'decrypt']);
  } catch { return null; }
}

/** Texto para gravar no banco: trancado quando há chave. */
export async function trancar(chave, obj) {
  const json = JSON.stringify(obj);
  return chave ? PREFIXO + await selar(chave, enc.encode(json)) : json;
}

/** Lê do banco: abre o que está trancado; o que foi gravado antes do cofre vem como estava. */
export async function destrancar(chave, texto) {
  if (texto == null) return null;
  if (!String(texto).startsWith(PREFIXO)) return JSON.parse(texto);
  if (!chave) throw new Error('cofre fechado');
  return JSON.parse(dec.decode(await abrir(chave, String(texto).slice(PREFIXO.length))));
}

export const trancado = (texto) => String(texto || '').startsWith(PREFIXO);
