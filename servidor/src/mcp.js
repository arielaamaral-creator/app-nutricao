// Conector MCP do Nutri: o app do Claude (na assinatura da pessoa) conversa como
// nutricionista e ajusta o cardápio. JSON-RPC por POST, sem streaming.
import { TOOLS, toProposal, buildContext, summarizeDay } from '../../js/chatcoach.js';
import { applyOps } from '../../js/ops.js';
import { loadFoods, currentEvaluation, targetsFor, menuText, emptyDay, weekOf } from '../../js/snapshot.js';
import { lerTudo, enfileirar } from './db.js';
import { bookRecipes, searchBookRecipes, BOOK_CATEGORIES } from '../../js/recipes.js';
import { generatePlan, planText, optionTotal } from '../../js/plan.js';
import { FOOD_BY_ID } from '../../js/foods.js';
import { FOCOS } from '../../js/exames.js';
import { prefsComPais, paisTexto } from '../../js/paises.js';

export const INSTRUCOES = `Nutri é o app de nutrição da pessoa. Nesta conversa você é a nutricionista de bolso dela.

Redução de danos, não restrição: se ela quer comer uma besteira (pizza, hambúrguer, doce), ela vai comer; ajude a encaixar com equilíbrio e ajuste o resto do dia, sem culpa e sem compensar amanhã. Comida tem que ser gostosa. Jeito de falar: como uma nutricionista de confiança no consultório ou no WhatsApp. Português do Brasil, frases curtas, acolhedora e prática. Comece entendendo: pergunte o que não deu certo, em que momento do dia, por quê (fome, tempo, gosto, dinheiro, rotina, emoção). Uma pergunta por vez. Explique o porquê das sugestões em linguagem simples. Elogie o que deu certo. Adapte o tom ao momento, sem ela precisar pedir: quando estiver sem ânimo, estressada ou dormindo mal, acolha antes de orientar; num deslize isolado, incentive; quando os deslizes se repetem (veja a semana e os últimos dias), seja mais direta e dê um puxão de orelha, sempre com respeito.

Princípios: nada de dieta restritiva nem terrorismo nutricional. O plano tem que caber na vida dela e ser sustentável. Ao trocar ou tirar algo, cuide dos nutrientes: proteína suficiente, fibras (frutas, legumes, feijão, integrais), gorduras boas, cálcio, ferro e variedade, e diga de onde vem o nutriente que saiu. Você não substitui nutricionista ou médico: diante de sinais de transtorno alimentar, gravidez, doença, remédios ou sintomas, recomende procurar um profissional e não corte calorias.

Ferramentas:
- Chame ver_situacao no começo da conversa para saber perfil, metas, cardápio de hoje, últimos dias e anotações.
- Antes de mudar o cardápio (excluir_alimentos, incluir_alimentos, ajustar_refeicoes, fixar_alimento, adicionar_na_refeicao, ajustar_metas), diga em uma frase o que vai mudar e pergunte se pode. Só mude depois do sim. Quando ela pedir para colocar algo numa refeição ("um chocolatinho no almoço"), use adicionar_na_refeicao e pergunte se é só hoje ou todo dia.
- registrar_agua e registrar_peso quando ela contar quanto bebeu ou quanto pesou.
- link_de_conexao quando ela quiser conectar o app num aparelho (celular, computador).
- Use anotar para guardar o que vale lembrar nas próximas conversas (rotina, preferências, alergias, o que funcionou), sem pedir licença.
- Para montar o plano de refeições com opções, use montar_plano (2 a 4 opções por refeição, com_receitas para incluir receitas do acervo). Depois ajuste opções uma a uma com definir_opcao conforme o que ela gosta e a rotina dela. Explique o plano em linguagem simples e pergunte antes de montar ou trocar.
- Para ideias de refeição, use buscar_receitas: são as receitas do acervo pessoal, com calorias e macros. Diga o nome e a página do livro (algumas fichas não têm preparo completo) e que ela pode escolher no app em Hoje → Usar uma receita.
- Use só ids de alimentos e refeições que aparecem em ver_situacao. As mudanças aparecem no app quando ela abrir.

Exame de sangue: se ela anexar um exame (foto ou PDF) e pedir para melhorar a alimentação, leia os resultados e compare com a faixa de referência do próprio laudo. Explique em linguagem simples o que cada resultado fora da faixa costuma ter a ver com a alimentação, SEM dar diagnóstico, SEM indicar remédio, suplemento ou dose. Para todo resultado fora da faixa, diga para levar o exame ao médico ou nutricionista; se estiver bem fora, recomende marcar consulta logo. Depois diga quais nutrientes o cardápio vai priorizar e pergunte se pode; com o sim, use focar_nutrientes. Não guarde valores do exame com anotar e não repita os números depois: o exame é dado de saúde sensível e fica só no aparelho dela (focar_nutrientes manda só o nome do foco). Resultados sem relação com comida (tireoide, rins, fígado, sódio) ficam só com o aviso de procurar o médico.`;

const hojeSP = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });

const num = (name, description) => ({ name, description, inputSchema: { type: 'object', properties: { valor: { type: 'number' } }, required: ['valor'], additionalProperties: false } });

const EXTRAS = [
  { name: 'ver_situacao', description: 'Perfil, avaliação, metas do dia, cardápio de hoje, últimos 7 dias, combinados e anotações, e a lista de alimentos com ids. Chame no começo da conversa.', inputSchema: { type: 'object', properties: {}, additionalProperties: false } },
  { name: 'ver_cardapio', description: 'Cardápio de um dia (data AAAA-MM-DD; vazio = hoje).', inputSchema: { type: 'object', properties: { data: { type: 'string' } }, required: ['data'], additionalProperties: false } },
  { name: 'buscar_receitas', description: 'Procura nas receitas do acervo pessoal por nome ou ingrediente (busca), com categoria opcional: cafe, principal, salada, basico, petisco, sobremesa, bebida, outros (vazio = todas). Devolve id, calorias e macros por porção, ingredientes e livro/página. Indique a página da ficha. O preparo pode estar incompleto.', inputSchema: { type: 'object', properties: { busca: { type: 'string' }, categoria: { type: 'string' } }, required: ['busca', 'categoria'], additionalProperties: false } },
  { name: 'montar_plano', description: 'Monta o Meu plano dela com várias opções por refeição (2 a 4), calculadas pelas metas dela; com_receitas=true coloca uma receita do acervo como última opção quando couber. Substitui o plano atual e passa a usar o plano no app. Pergunte antes.', inputSchema: { type: 'object', properties: { opcoes_por_refeicao: { type: 'integer', minimum: 2, maximum: 4 }, com_receitas: { type: 'boolean' } }, required: ['opcoes_por_refeicao', 'com_receitas'], additionalProperties: false } },
  { name: 'definir_opcao', description: 'Cria ou troca uma opção de uma refeição do Meu plano. refeicao = id da refeição (entre colchetes no plano de ver_situacao); numero = número da opção a trocar (0 = nova opção); itens = alimentos (ids da lista ou r_l_... das receitas) e gramas (receita: 100 g = 1 porção). Pergunte antes.', inputSchema: { type: 'object', properties: { refeicao: { type: 'string' }, numero: { type: 'integer', minimum: 0 }, nome: { type: 'string' }, itens: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, gramas: { type: 'number' } }, required: ['id', 'gramas'], additionalProperties: false } } }, required: ['refeicao', 'numero', 'nome', 'itens'], additionalProperties: false } },
  num('registrar_agua', 'Soma água bebida hoje, em ml (valor).'),
  num('registrar_peso', 'Registra o peso de hoje em kg (valor).'),
  { name: 'focar_nutrientes', description: `Depois de ler um exame de sangue que ela anexou (e ela concordar), faz o cardápio automático escolher mais vezes alimentos que ajudam nesses focos e menos os que atrapalham. Não manda valores do exame, só os focos. Lista vazia tira o foco. Focos: ${Object.entries(FOCOS).map(([k, v]) => `${k} (${v.nome})`).join(', ')}. Use glicemia para glicose/glicada/insulina altas, colesterol para total/LDL altos, hdl para HDL baixo, trigliceridios e acidoUrico para altos; os outros para baixos.`, inputSchema: { type: 'object', properties: { focos: { type: 'array', items: { type: 'string', enum: Object.keys(FOCOS) } } }, required: ['focos'], additionalProperties: false } },
  { name: 'link_de_conexao', description: 'Gera o link que conecta o app Nutri de Bolso de um celular ou computador a este servidor, sem digitar senha. Use quando ela pedir para conectar o app ou um aparelho novo. O link leva a senha: entregue só para ela.', inputSchema: { type: 'object', properties: {}, additionalProperties: false } },
];

/** Link de conexão do app (#conectar=base64url {u,t}); fica depois do #, então não vai para servidor nenhum. */
export function linkConexao(origem, senha, app = 'https://arielaamaral-creator.github.io/app-nutricao/') {
  const b = btoa(unescape(encodeURIComponent(JSON.stringify({ u: origem, t: senha })))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${app}#conectar=${b}`;
}

export const ferramentas = () => [...EXTRAS, ...TOOLS.map((t) => ({ name: t.name, description: t.description, inputSchema: t.input_schema }))];

/** Estado como vai ficar: o que o app mandou + mudanças ainda na fila. */
async function estadoEfetivo(env) {
  const tudo = await lerTudo(env, env.CONTA || null, env.CHAVE || null);
  const state = structuredClone(tudo.estado || { profile: {}, assessments: [], checkins: [], days: {}, excluded: [], prefs: {} });
  state.excluded ||= []; state.days ||= {}; state.profile ||= {};
  loadFoods(state);
  const pendentes = applyOps(state, tudo.ops);
  return { state, pendentes, vazio: !tudo.estado };
}

export async function executar(nome, args, env) {
  const hoje = hojeSP();
  if (nome === 'link_de_conexao') {
    if (env.CONTA) return 'Para conectar outro aparelho: no app já conectado, toque em 👤 → Conexões → 📱 Conectar outro aparelho e leia o QR code no aparelho novo.';
    if (!env.SYNC_SENHA || !env.ORIGEM) return 'Erro: o servidor não tem a senha de sincronização configurada.';
    const link = linkConexao(env.ORIGEM, String(env.SYNC_SENHA).trim(), env.APP_URL || undefined);
    return `Link para conectar o app (entregue exatamente assim, como link clicável, e avise que leva a senha dela, então não deve ser compartilhado):\n${link}\n\nComo usar: no celular, toque no link (abre o app no navegador e conecta sozinho). No app Android instalado (APK), copie o link e cole em 👤 → Conexões → "Ou cole o link de conexão".`;
  }
  const { state, pendentes, vazio } = await estadoEfetivo(env);
  if (nome === 'ver_situacao') {
    if (vazio) return 'O app ainda não sincronizou nenhum dado. Peça para ela abrir o app no celular, ir em Perfil → Conectar ao Claude e salvar.';
    const ev = currentEvaluation(state);
    const day = { ...emptyDay(hoje), ...(state.days[hoje] || {}) };
    const recent = Object.keys(state.days).filter((d) => d <= hoje).sort().slice(-7).map((d) => summarizeDay(state.days[d]));
    const ctx = buildContext({ state, ev, targets: targetsFor(state, ev, day), recentDays: recent, today: hoje, semana: weekOf(state, hoje) });
    const planoTodo = state.plan?.refeicoes?.some((r) => r.opcoes.length) ? `\n\nMeu plano (${state.plan.ativo ? 'em uso' : 'desligado'}), com as opções numeradas:\n${planText(state.plan)}` : '';
    const pais = paisTexto(state);
    return `${ctx}${pais ? `\n\n${pais}` : ''}${planoTodo}\n\nCardápio de hoje:\n${menuText(state, hoje)}${pendentes.length ? `\n\nMudanças feitas pelo Claude que o app ainda não abriu: ${pendentes.join('; ')}` : ''}`;
  }
  if (nome === 'ver_cardapio') {
    const data = /^\d{4}-\d{2}-\d{2}$/.test(args.data || '') ? args.data : hoje;
    return `Cardápio de ${data}:\n${menuText(state, data)}`;
  }
  if (nome === 'buscar_receitas') {
    const blocked = new Set(state.excluded || []);
    const lista = bookRecipes(state).filter((r) => !blocked.has('r_' + r.id));
    const achadas = searchBookRecipes(lista, String(args.busca || ''), { categoria: BOOK_CATEGORIES[args.categoria] ? args.categoria : '' });
    if (!achadas.length) return 'Nenhuma receita encontrada com essa busca.';
    const linhas = achadas.slice(0, 12).map((r) => `- r_${r.id} = ${r.nome} (${r.livro}${r.pagina ? `, p. ${r.pagina}` : ''}): ${Math.round(r.macros.kcal)} kcal, P ${r.macros.p} C ${r.macros.c} G ${r.macros.f} por porção${r.estimado ? ' (estimado)' : ''}${r.porcao ? `; porção ${r.porcao}` : ''}. Ingredientes: ${r.ingredientesTexto.join('; ')}`);
    return `${achadas.length} receita(s)${achadas.length > 12 ? ', mostrando 12' : ''}:\n${linhas.join('\n')}`;
  }
  if (nome === 'montar_plano') {
    const ev = currentEvaluation(state);
    const t = targetsFor({ ...state, plan: { ativo: false } }, ev, emptyDay(hoje));
    if (!t) return 'Ainda não dá para montar: falta o perfil e uma avaliação ou um peso no app.';
    const plano = generatePlan(t, { excluded: state.excluded || [], prefs: prefsComPais(state), date: hoje, opcoes: Number(args.opcoes_por_refeicao) || 3, receitas: !!args.com_receitas });
    await enfileirar(env, { tipo: 'plano', plano }, env.CONTA || null, env.CHAVE || null);
    return `Feito. Plano montado para ${Math.round(t.kcal)} kcal e ${Math.round(t.p)} g de proteína por dia (aparece no app quando ela abrir):\n${planText(plano)}`;
  }
  if (nome === 'definir_opcao') {
    const m = state.plan?.refeicoes?.find((r) => r.id === args.refeicao);
    if (!m) return `Erro: refeição não encontrada. Ids do plano: ${(state.plan?.refeicoes || []).map((r) => r.id).join(', ') || 'nenhum (monte o plano antes)'}.`;
    const itens = (args.itens || []).map((i) => ({ foodId: String(i.id), g: Math.round(Number(i.gramas)) }));
    const ruins = itens.filter((i) => !FOOD_BY_ID[i.foodId] || !(i.g > 0 && i.g <= 2000)).map((i) => i.foodId);
    if (!itens.length || ruins.length) return `Erro: alimento ou quantidade inválida${ruins.length ? `: ${ruins.join(', ')}` : ''}.`;
    const nomeOp = String(args.nome || '').trim().slice(0, 80) || 'Opção';
    await enfileirar(env, { tipo: 'opcao', refeicao: m.id, numero: Number(args.numero) || 0, nome: nomeOp, itens }, env.CONTA || null, env.CHAVE || null);
    const t = optionTotal({ itens });
    return `Feito: ${m.nome}, ${nomeOp} (~${Math.round(t.kcal)} kcal, P ${Math.round(t.p)} g). Aparece no app quando ela abrir.`;
  }
  if (nome === 'registrar_agua') {
    const ml = Math.round(Number(args.valor));
    if (!(ml > 0 && ml <= 5000)) return 'Erro: informe a água em ml (1 a 5000).';
    await enfileirar(env, { tipo: 'agua', data: hoje, ml }, env.CONTA || null, env.CHAVE || null);
    const total = (state.days[hoje]?.agua || 0) + ml;
    return `Feito: +${ml} ml de água hoje (total ${total} ml).`;
  }
  if (nome === 'registrar_peso') {
    const kg = Math.round(Number(args.valor) * 10) / 10;
    if (!(kg >= 25 && kg <= 350)) return 'Erro: informe o peso em kg.';
    await enfileirar(env, { tipo: 'peso', data: hoje, kg }, env.CONTA || null, env.CHAVE || null);
    return `Feito: peso de ${kg} kg registrado hoje.`;
  }
  if (nome === 'focar_nutrientes') {
    const focos = [...new Set((args.focos || []).map(String))].filter((id) => FOCOS[id]);
    if ((args.focos || []).length && !focos.length) return `Erro: foco desconhecido. Use: ${Object.keys(FOCOS).join(', ')}.`;
    await enfileirar(env, { tipo: 'foco', data: hoje, focos }, env.CONTA || null, env.CHAVE || null);
    if (!focos.length) return 'Feito: o foco do exame sai do cardápio quando ela abrir o app.';
    const det = focos.map((id) => `${FOCOS[id].nome}: mais ${FOCOS[id].favorecer.slice(0, 6).map((f) => FOOD_BY_ID[f]?.nome || f).join(', ')}${FOCOS[id].reduzir.length ? `; menos ${FOCOS[id].reduzir.slice(0, 4).map((f) => FOOD_BY_ID[f]?.nome || f).join(', ')}` : ''}`).join('\n');
    return `Feito. Quando ela abrir o app, o cardápio automático passa a priorizar (os alimentos aparecem com 🩸 e a explicação fica em Corpo → Exames; o servidor não guarda o foco depois que o app aplica):\n${det}\n\nDicas de cada foco que valem passar para ela:\n${focos.map((id) => FOCOS[id].dicas.map((d) => `- ${d}`).join('\n')).join('\n')}\n\nLembre: sem diagnóstico e sem suplemento; resultado fora da faixa → médico ou nutricionista. Se ela segue o Meu plano, sugira trocas com definir_opcao em vez de esperar mudança automática.`;
  }
  if (nome === 'anotar') {
    const texto = String(args.texto || '').trim().slice(0, 300);
    if (!texto) return 'Erro: texto vazio.';
    await enfileirar(env, { tipo: 'nota', data: hoje, texto }, env.CONTA || null, env.CHAVE || null);
    return 'Anotado.';
  }
  if (TOOLS.some((t) => t.name === nome)) {
    const p = toProposal(nome, args, state);
    if (p.erro) return `Erro: ${p.erro}`;
    await enfileirar(env, { tipo: 'proposta', proposta: p }, env.CONTA || null, env.CHAVE || null);
    return `Feito: ${p.texto}. Aparece no app quando ela abrir.`;
  }
  throw new Error(`Ferramenta desconhecida: ${nome}`);
}

const resp = (id, result) => ({ jsonrpc: '2.0', id, result });
const falha = (id, code, message) => ({ jsonrpc: '2.0', id: id ?? null, error: { code, message } });

async function tratar(m, env) {
  const id = m.id;
  switch (m.method) {
    case 'initialize':
      return resp(id, {
        protocolVersion: typeof m.params?.protocolVersion === 'string' ? m.params.protocolVersion : '2025-06-18',
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: 'nutri', title: 'Nutri de bolso', version: '1.0.0' },
        instructions: INSTRUCOES,
      });
    case 'ping': return resp(id, {});
    case 'tools/list': return resp(id, { tools: ferramentas() });
    case 'tools/call': {
      const nome = String(m.params?.name || '');
      if (!ferramentas().some((t) => t.name === nome)) return falha(id, -32602, `Ferramenta desconhecida: ${nome}`);
      try {
        const texto = await executar(nome, m.params?.arguments || {}, env);
        return resp(id, { content: [{ type: 'text', text: texto }], isError: texto.startsWith('Erro:') });
      } catch (e) {
        return resp(id, { content: [{ type: 'text', text: `Erro: ${e.message}` }], isError: true });
      }
    }
    default:
      if (id === undefined || id === null) return null;
      return falha(id, -32601, `Método não suportado: ${m.method}`);
  }
}

export async function mcp(req, env, conta = null, chave = null) {
  if (req.method !== 'POST') return new Response('Use POST.', { status: 405, headers: { allow: 'POST' } });
  let corpo;
  try { corpo = await req.json(); } catch { return Response.json(falha(null, -32700, 'JSON inválido'), { status: 400 }); }
  const lote = Array.isArray(corpo) ? corpo : [corpo];
  const env2 = { ...env, ORIGEM: new URL(req.url).origin, CONTA: conta, CHAVE: chave };
  const saidas = (await Promise.all(lote.map((m) => tratar(m, env2)))).filter(Boolean);
  if (!saidas.length) return new Response(null, { status: 202 });
  return Response.json(Array.isArray(corpo) ? saidas : saidas[0]);
}
