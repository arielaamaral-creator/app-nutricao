// Chat dentro do app usando a chave da Anthropic da própria pessoa (opcional).
import { MODEL, SYSTEM, TOOLS, toProposal } from './chatcoach.js';
const MAX_ROUNDS = 4;

async function client(apiKey) {
  const { default: Anthropic } = await import('../vendor/anthropic/anthropic.js');
  return new Anthropic({ apiKey, dangerouslyAllowBrowser: true, maxRetries: 2 });
}

/**
 * Envia a conversa e resolve as chamadas de ferramenta.
 * chat.messages é a conversa completa (com os blocos que a API devolve, sem editar).
 * Devolve { propostas, notas, texto } e acrescenta tudo em chat.messages.
 */
export async function sendChat({ apiKey, chat, state }) {
  const api = await client(apiKey);
  const propostas = [], notas = [];
  let texto = '';
  for (let round = 0; round < MAX_ROUNDS; round++) {
    const res = await api.beta.messages.create({
      model: MODEL,
      max_tokens: 4000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      thinking: { type: 'adaptive' },
      output_config: { effort: 'medium' },
      cache_control: { type: 'ephemeral' },
      system: SYSTEM,
      tools: TOOLS,
      messages: chat.messages,
    });
    if (res.stop_reason === 'refusal') {
      return { propostas, notas, texto: texto || 'Não consegui responder a isso. Pode me contar de outro jeito?' };
    }
    chat.messages.push({ role: 'assistant', content: res.content });
    texto += res.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n');
    if (res.stop_reason !== 'tool_use') break;
    const results = [];
    for (const b of res.content.filter((x) => x.type === 'tool_use')) {
      if (b.name === 'anotar') {
        const t = String(b.input?.texto || '').trim().slice(0, 300);
        if (t) notas.push(t);
        results.push({ type: 'tool_result', tool_use_id: b.id, content: t ? 'Anotado.' : 'Texto vazio.' });
        continue;
      }
      const p = toProposal(b.name, b.input || {}, state);
      if (p.erro) results.push({ type: 'tool_result', tool_use_id: b.id, content: p.erro, is_error: true });
      else {
        propostas.push(p);
        results.push({ type: 'tool_result', tool_use_id: b.id, content: `Proposta mostrada com o botão Aplicar: ${p.texto}. Ela decide.` });
      }
    }
    chat.messages.push({ role: 'user', content: results });
    if (texto) texto += '\n';
  }
  return { propostas, notas, texto: texto.trim() };
}

/** Mensagem amigável para erros da API. */
export function errorText(err) {
  const s = err?.status;
  if (s === 401) return 'A chave não funcionou. Confira em Perfil → Nutri de bolso.';
  if (s === 400 && /credit|billing|balance/i.test(err?.message || '')) return 'Sua conta da Anthropic está sem créditos. Adicione créditos no console da Anthropic.';
  if (s === 429) return 'Muitas mensagens seguidas. Espere um minutinho e tente de novo.';
  if (s >= 500) return 'O serviço da IA está instável agora. Tente de novo daqui a pouco.';
  if (!navigator.onLine) return 'Você está sem internet.';
  return 'Não consegui falar com a IA agora. ' + (err?.message ? `(${err.message})` : '');
}

