import { iniciarAtualizacoes } from './atualizacao.js';
import { pessoal, instalarPreparos, removerPreparos } from './preparos.js';
import receitasSerie from './receitas-serie.js';
import { ageFrom, evaluate, dailyTargets, pisoKcal, pesoReferencia, OBJETIVOS, OBJ_PESO, objetivoDe, escolhasDe, previsaoMeta, PROTOCOLS, SKINFOLDS, CIRCUMFERENCES, ACTIVITY, GOALS } from './calc.js';
import { planDay, portionLabel, estimateOut, sumMacros, macrosOf, MEALS, recipeSuggestions, dayNumber, mealKind } from './menu.js';
import { planDayCustom, planAverage, optionTotal, itemMacros, chosenOption, generatePlan, recipeOption, refeicaoDoPlano } from './plan.js';
import { DRINKS, GUIDE, waterGoal, ML_POR_KG } from './extras.js';
import { shoppingList } from './shopping.js';
import { planoPreparo, diasDoPreparo, dur, loteDaSemana, semanaDoPreparo } from './preparo.js';
import { isoWeek, weekStreak, achievements, monthReport, weekSummary, adherenceScore, ajusteRitmo, notasSemana, nota10 } from './progress.js';
import { FOODS, FOOD_BY_ID, GROUP_NAMES } from './foods.js';
import { load, save, exportJson, importJson, reset, todayStr, isDemo, enterDemo, exitDemo } from './store.js';
import { buildDemo } from './demo.js';
import { loadFoods } from './snapshot.js';
import { ACERVO, bookRecipes, importedRecipes, numeroFicha, allRecipes, recipeTotals, normalizeRecipe, recipeFoods, parseBookFile, searchBookRecipes, BOOK_CATEGORIES } from './recipes.js';
import { coachMessages } from './coach.js';
import { PAISES, PAIS_BY_ID, cardapioDoPais, rarosPadrao, nomeNoPais, prefsComPais } from './paises.js';
import { searchOFF, productOFF, findByBarcode, startScanner, loadQR } from './lookup.js';
import { loadBase, baseReady, baseFoods, rankSearch } from './basebr.js';
import { medidasDe, medidaPadrao, rotuloMedida, ehLiquido, ehCaseira, alimentoDoRotulo, rotuloEstranho } from './medidas.js';
import { lineChart } from './chart.js';
import { mountBody3D, activeBody3D } from './body3d.js';
import { howtoHtml } from './howto.js';
import { parsePlanText, pdfToText, regram } from './planimport.js';
import { pdfWriter, saveFile } from './pdf.js';
import { ALERGIAS, RESTRICOES, PERGUNTAS, emptyQuestionario, applyQuestionario } from './questionario.js';
import { compareRegions, compositionDelta } from './bodymap.js';
import { buildContext, summarizeDay, applyProposal, bridgePrompt, parseBridge } from './chatcoach.js';
import { sendChat, errorText } from './chatapi.js';
import { DIAS, describe as descLembrete, checkinDue, syncReminders, askPermission, permissionState, tick as tickLembrete } from './lembretes.js';
import { hcAvailable, hcConnect, hcPull } from './healthconnect.js';
import { RELOGIOS, relogio, plataforma, parseWorkoutFile, APK_URL } from './relogios.js';
import { IAS, ia, comConector } from './ias.js';
import { termosOk, termosAceitos, aceitarTermos, TERMOS_HTML, TERMOS_VERSAO } from './termos.js';
import { applyOp } from './ops.js';
import { NIVEIS, COMPRAS, DOBRAS_O_QUE, CIRC_O_QUE, DICAS_MEDIR } from './avalguia.js';
import { REMEDIOS, SINTOMAS_CANETA, adaptacaoCaneta, metasCaneta, diasDaDose, sintomasDoRemedio } from './caneta.js';
import { SUPLEMENTOS, suplementosPorRefeicao, sugerirSuplementos } from './suplementos.js';
import { MARCADORES, MARCADOR_BY_ID, FOCOS, analisarExame, ultimoExame, focoDoCardapio, lerLaudo, faixaDe, focoTexto } from './exames.js';
import { VONTADES, vontadeMacros, dicasDanos, vontadesSemana, tomVontade, TROCAS } from './vontades.js';
import { PROTOCOLOS, protocolo, FASES as FASES_JEJUM, estadoJejum, relogio as relogioJejum, duracao as duracaoJejum, encerrar as encerrarJejum, jejumFeito, resumoJejum, cuidadosJejum, icsDoJejum, agendarAviso as agendarAvisoJejum, avisarSeBateu as avisarJejum } from './jejum.js';
import { faseDoCiclo, adaptacaoCiclo, FASES, SINTOMAS } from './ciclo.js';
import { equivalentes, buscarEquivalente, tabelaConsulta } from './substituicao.js';
import { APRENDER, CATALOGO, TEMAS, MATERIAIS, ITENS, procurar } from './aprender.js';
import { syncConfig, setSyncConfig, syncNow, pushState, apagarMinhaConta } from './sync.js';
import { naoComeDaCasa, pratosDoDia, registrarReceitasDaCasa, casaDoDia, diasFaltando, datasDaCasa, minhasPorcoes, porcoesDosOutros, itensDosOutros, linkDaCasa, lerLinkDaCasa, criarCasa, entrarNaCasa, lerCasa, atualizarEu, gravarDias, trocarPrato, sairDaCasa } from './casa.js';
import { initConta, renderConta, abrirLinkRedefinir } from './conta-ui.js';
import { SERVIDOR_PADRAO } from './conta.js';
import { ACTIVITY_TYPES, INTENSITY, estimateKcal, activityBonus, stravaAuthUrl, stravaExchange, stravaSync, redirectUri, EAT_BACK, nivelEfetivo, desafioComeco } from './activity.js';

let state = load();
refreshFoods();
let viewDate = todayStr();
const ui = { openSubs: null, outFor: null, editing: null, draft: null, extraOpen: null, guideOpen: null, month: null, recipeFor: null, add: null, recipeOpen: null, recipeDraft: null };

const $ = (sel) => document.querySelector(sel);
const fmt = (n, d = 0) => (n == null || Number.isNaN(n) ? '–' : Number(n).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Data digitada (dd/mm/aaaa): põe as barras sozinha e converte para o formato guardado (aaaa-mm-dd).
const mascaraData = (v) => { const d = String(v).replace(/\D/g, '').slice(0, 8); return d.length > 4 ? `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}` : d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; };
const isoParaBR = (s) => (/^\d{4}-\d{2}-\d{2}$/.test(s || '') ? `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}` : '');
function brParaISO(v) {
  const m = String(v || '').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/);
  if (!m) return null;
  let [, d, mo, a] = m.map(Number);
  if (String(m[3]).length === 2) a += a > Number(todayStr().slice(2, 4)) ? 1900 : 2000;
  const iso = `${a}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const dt = new Date(iso + 'T12:00:00');
  if (isNaN(dt) || dt.getDate() !== d || dt.getMonth() + 1 !== mo || iso > todayStr() || a < 1900) return null;
  return iso;
}
const dateBR = (s) => s ? new Date(s + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' }) : '';

function persist() { save(state); render(); agendarCasa(); }

// Registra alimentos próprios e receitas na tabela (receitas dependem dos alimentos).
function refreshFoods() {
  loadFoods(state);
  // Receitas dos pratos da casa que só existem no aparelho de outra pessoa.
  try { registrarReceitasDaCasa(JSON.parse(localStorage.getItem('nutri:casa-dados'))); } catch { /* sem casa */ }
}

function sortedAssessments() { return [...state.assessments].sort((a, b) => a.data.localeCompare(b.data)); }

// Nível de atividade: o do perfil, ou mais alto se os treinos registrados mostrarem (automático).
function nivelAtual() { return nivelEfetivo(state.profile.atividade, state.days, todayStr()); }
function perfilEfetivo() {
  if (state.profile.atividadeAuto === false) return state.profile;
  const n = nivelAtual();
  return n.subiu ? { ...state.profile, atividade: n.nivel } : state.profile;
}

// Avaliação vigente: a última avaliação completa, com o peso do check-in mais recente se for mais novo.
function currentEvaluation() {
  const list = sortedAssessments();
  const lastW = weightPoints().pop();
  if (!list.length && !lastW) return null;
  let a = list.length ? list[list.length - 1] : { data: lastW.x, peso: lastW.y, protocolo: 'nenhum', dobras: {}, circ: {} };
  const lastCheckin = [...state.checkins].sort((x, y) => x.data.localeCompare(y.data)).pop();
  if (lastCheckin && lastCheckin.data > a.data && lastCheckin.peso) a = { ...a, peso: lastCheckin.peso, data: lastCheckin.data };
  const ev = evaluate(perfilEfetivo(), a);
  return ev.get ? ev : null;
}

function weightPoints() {
  return [...state.assessments.map((a) => ({ x: a.data, y: Number(a.peso) })), ...state.checkins.filter((c) => c.peso).map((c) => ({ x: c.data, y: Number(c.peso) }))]
    .filter((p) => p.y > 0).sort((a, b) => a.x.localeCompare(b.x));
}

function getDay(date) {
  if (!state.days[date]) state.days[date] = { date, tipo: 'normal', meals: {}, overrides: {}, extras: [], planChoice: {} };
  const d = state.days[date];
  d.date ||= date; d.extras ||= []; d.planChoice ||= {}; d.overrides ||= {}; d.meals ||= {};
  return d;
}

// ---------- Hoje ----------
function usingOwnPlan() { return state.plan?.ativo && state.plan.refeicoes.some((r) => r.opcoes.length); }

function currentWeight() {
  const pts = weightPoints();
  return pts.length ? pts[pts.length - 1].y : null;
}

// Cardápio do dia (meu plano ou automático), usado no Início e no Plano.
function dayPlan(day) {
  const own = usingOwnPlan();
  if (own) return { own, plan: planDayCustom(state.plan, day, state.prefs), targets: planAverage(state.plan) };
  const ev = currentEvaluation();
  if (!ev) return { own, plan: null, targets: null };
  const targets = withBonus(targetsFor(ev, day.tipo), day);
  return { own, plan: planDay(targets, day, state.excluded, prefsDoDia(day)), targets };
}

function ringSvg(p, cls, size = 64, sw = 7) {
  const r = (size - sw) / 2, L = 2 * Math.PI * r;
  return `<svg class="ring ${cls}" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${sw}" class="ring-bg"/>${p > 0.5 ? `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${sw}" class="ring-fg" stroke-dasharray="${(L * Math.min(100, p) / 100).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>` : ''}</svg>`;
}

function saudacao() {
  const h = new Date().getHours();
  return h < 5 ? 'Boa noite' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
}
const firstName = () => (isDemo() ? '' : (state.profile.nome || '').trim().split(/\s+/)[0]);
const dataLonga = (d) => new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });

// ---------- Início ----------
// Nome curto do dia visto: "Hoje", "Ontem" ou o dia da semana.
function nomeDoDia(d) {
  const t = todayStr();
  if (d === t) return 'Hoje';
  if (d === shiftDate(t, -1)) return 'Ontem';
  const w = new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long' });
  return w.charAt(0).toUpperCase() + w.slice(1);
}

// Barra para voltar a dias anteriores e registrar o que esqueceu (água, refeições, sono...).
function diaNav() {
  const t = todayStr();
  const isToday = viewDate >= t;
  return `<div class="in-dia">
    <button class="icon" data-act="day-prev" aria-label="Dia anterior">‹</button>
    <label class="in-dia-txt"><span>📅 <b>${isToday ? 'Ver dias anteriores' : 'Escolher outro dia'}</b></span><small>${isToday ? 'Esqueceu de registrar água ou refeição? Volte um dia.' : `Vendo ${dateBR(viewDate)}`}</small>
      <input type="date" data-act="dia-escolher" max="${t}" value="${viewDate}" aria-label="Escolher o dia"></label>
    <button class="icon" data-act="day-next" aria-label="Próximo dia" ${isToday ? 'disabled' : ''}>›</button>
  </div>
  ${isToday ? '' : `<section class="card in-passado"><span>📝 Você está registrando em <b>${nomeDoDia(viewDate).toLowerCase()}, ${dateBR(viewDate)}</b>. Água, sono e refeições ficam nesse dia.</span><button class="primary small" data-act="dia-hoje">Voltar para hoje</button></section>`}`;
}

function renderInicio() {
  if (viewDate > todayStr()) viewDate = todayStr();
  const today = viewDate;
  const isToday = today === todayStr();
  const day = getDay(today);
  const { plan } = dayPlan(day);
  const nome = firstName();
  const goal = waterGoalFor(today);
  const ml = day.agua || 0;

  const L = state.lembretes?.checkin;
  const perm = permissionState();
  let aviso = '';
  if (!isDemo() && isToday) {
    if (checkinDue(L, state.checkins)) aviso = `<section class="card callout"><strong>Hoje é dia de check-in 📏</strong><p class="hint">Leva 1 minuto: peso, energia, fome e sono. Ajuda o nutri de bolso a ajustar a semana.</p><a class="button primary" href="#evolucao">Fazer check-in</a></section>`;
    else if (!L && !state.lembretes?.adiado && state.assessments.length) aviso = lembreteCard(true);
    else if (L && L.ativo !== false && perm === 'default' && !state.lembretes?.avisoAdiado) aviso = `<section class="card in-avisos"><span class="in-av-ico">🔔</span><div class="grow"><strong>Ative seus avisos</strong><small class="block">Para o lembrete do check-in (${esc(descLembrete(L))}) chegar no celular.</small></div><button class="primary small" data-act="lembrete-perm">Ativar</button><button class="link" data-act="aviso-depois" aria-label="Agora não">✕</button></section>`;
  }

  const meals = plan ? plan.meals.filter((m) => m.status !== 'pulada') : [];
  const done = meals.filter((m) => m.status === 'feita' || m.status === 'fora').length;
  const nutri = meals.length ? Math.round((done / meals.length) * 100) : 0;
  const wk = currentWeek(today);
  const last4 = Array.from({ length: 4 }, (_, i) => isoWeek(shiftDate(today, -7 * i)));
  const ckWeeks = new Set(state.checkins.map((c) => isoWeek(c.data)));
  const ck = Math.round((last4.filter((w) => ckWeeks.has(w)).length / 4) * 100);
  const ringBox = (p, cls, big, label, href) => `<a class="in-ring" href="${href}"><span class="in-ring-svg">${ringSvg(p, cls, 74, 8)}<b>${big}</b></span><small>${label}</small></a>`;

  const atalhos = [
    ['🍫', 'Bateu vontade', '#vontade'], ['🍕', 'Comer fora', '#guia/fora'], ['📊', 'Relatório', '#evolucao'], ['🏅', 'Medalhas', '#evolucao'],
  ];

  return `
    <div class="in-pills">
      <span class="pill in-hi">${saudacao()}${nome ? `, ${esc(nome)}` : ''}!</span>
      <button class="pill in-water ${ui.waterOpen ? 'on' : ''}" data-act="water-open">💧 ${fmt(ml / 1000, 1)} / ${fmt(goal / 1000, 1)} L <b>Registrar</b></button>
    </div>
    ${diaNav()}
    ${ui.waterOpen || !isToday ? renderWater(day) : ''}
    ${aviso}
    ${isToday ? preparoAviso() : ''}
    ${isToday ? jejumMini() : ''}
    <section class="card in-rings">
      ${ringBox(nutri, 'nd-k', `${nutri}%`, 'Nutrição', '#hoje')}
      ${ringBox(Math.min(100, (wk.exercicio / 4) * 100), 'nd-p', `${wk.exercicio}`, wk.exercicio === 1 ? 'Treino na semana' : 'Treinos na semana', '#treino')}
      ${ringBox(ck, 'nd-c', `${ck}%`, 'Check-in', '#evolucao')}
    </section>
    ${plan ? '' : `<section class="card empty">
      <h2>Monte seu cardápio</h2>
      <p>Para o cardápio automático, preencha o <a href="#perfil">Perfil</a> e faça uma <a href="#avaliacao">Avaliação</a> (ou só um check-in de peso). Se preferir seguir um plano seu, monte em <a href="#plano">Meu plano</a>.</p>
      <button class="primary demo-btn" data-act="demo-on">👀 Ver o app com dados de exemplo</button>
    </section>`}
    ${cicloCard(day)}
    ${canetaCard(day)}
    ${suplHoje(day)}
    ${isToday ? movimentoCard() : ''}
    ${isToday ? avaliacaoMesCard() : ''}
    ${isToday ? renderCoach(day) : ''}
    <div class="in-atalhos">${atalhos.map(([i, l, h]) => `<a href="${h}"><span>${i}</span><small>${l}</small></a>`).join('')}</div>
    ${renderWellbeing(day)}
    ${treinoHint(day)}`;
}

// Avaliação corporal é mensal. Sem medidas, o plano segue pelo peso dos check-ins.
function avaliacaoMesCard() {
  if (isDemo() || !state.profile.altura) return '';
  const last = sortedAssessments().pop();
  const mes = todayStr().slice(0, 7);
  if (state.lembretes?.avalAdiado === mes) return '';
  if (last && shiftDate(last.data, 30) > todayStr()) return '';
  return `<section class="card callout">
    <strong>${last ? 'Hora da avaliação do mês 📏' : 'Faça sua primeira avaliação 📏'}</strong>
    <p class="hint">Uma vez por mês: medidas, dobras e fotos (frente, lado e costas) mostram se o que sai é gordura e se a massa magra está sendo preservada (é ela que deixa o corpo firme e ajuda a emagrecer).</p>
    <p class="hint">Não tem como medir agora? Tudo bem: o plano continua se ajustando pelo peso e pelas respostas dos check-ins, com proteína alta para proteger a massa magra.</p>
    <div class="row"><a class="button primary" href="#avaliacao">Fazer avaliação</a><button data-act="aval-depois">Este mês não</button></div>
  </section>`;
}

// ---------- Jejum intermitente (contador) ----------
function jejumState() { return (state.jejum ||= { protocolo: '16:8', metaH: 16, inicio: null, historico: [] }); }
const horaBR = (ms) => new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
function quandoBR(ms) {
  const d = todayStr(new Date(ms));
  const t = todayStr();
  return `${d === t ? 'hoje' : d === shiftDate(t, -1) ? 'ontem' : d === shiftDate(t, 1) ? 'amanhã' : dateBR(d)} às ${horaBR(ms)}`;
}
function jejumTextos(e) {
  return {
    decorrido: relogioJejum(e.decorrido),
    restante: e.batida ? `Meta batida! +${duracaoJejum(e.decorrido - e.metaH * 3600e3)}` : `Faltam ${relogioJejum(e.restante)}`,
    pct: `${Math.floor(e.pct)}%`,
  };
}
function jejumMini() {
  const e = estadoJejum(state.jejum);
  if (!e) return '';
  const t = jejumTextos(e);
  return `<a class="card jj-mini ${e.batida ? 'ok' : ''}" href="#jejum"><span class="jj-mini-ring">${ringSvg(e.pct, 'nd-c', 48, 6)}<b>⏱️</b></span><span class="grow"><strong>Jejum ${e.metaH} h · <span data-jj="decorrido">${t.decorrido}</span></strong><small class="block" data-jj="restante">${t.restante}</small></span><span class="chev">›</span></a>`;
}
function jejumHoraForm(acao, rotulo) {
  return `<form class="inline jj-hora" data-form="jejum-hora" data-acao="${acao}">
    <p class="hint">${rotulo}</p>
    <div class="row">
      <label class="chip"><input type="radio" name="dia" value="hoje" checked> Hoje</label>
      <label class="chip"><input type="radio" name="dia" value="ontem"> Ontem</label>
      <input name="hora" type="text" inputmode="numeric" data-mask="hora" maxlength="5" placeholder="hh:mm" required aria-label="Hora da última refeição" class="jj-hh">
      <button class="primary small">OK</button>
    </div>
  </form>`;
}
function jejumFeitoForm() {
  const J = jejumState();
  const hoje = todayStr();
  const campo = (nome, rotulo, data) => `<fieldset class="jj-ponta"><legend>${rotulo}</legend><div class="row">
      <input name="${nome}Data" type="text" inputmode="numeric" data-mask="data" maxlength="10" placeholder="dd/mm/aaaa" value="${isoParaBR(data)}" required aria-label="Data em que ${nome === 'ini' ? 'começou' : 'terminou'}" class="jj-dd">
      <span>às</span>
      <input name="${nome}Hora" type="text" inputmode="numeric" data-mask="hora" maxlength="5" placeholder="hh:mm" required aria-label="Hora em que ${nome === 'ini' ? 'começou' : 'terminou'}" class="jj-hh">
    </div></fieldset>`;
  return `<form class="inline jj-hora jj-feito" data-form="jejum-feito">
    <p class="hint">Para um jejum que você já fez e já terminou. Ele vai direto para o histórico, sem ligar o contador.</p>
    ${campo('ini', 'Começou (última refeição)', shiftDate(hoje, -1))}
    ${campo('fim', 'Terminou (primeira refeição)', hoje)}
    <label>Meta desse jejum <select name="meta">${PROTOCOLOS.map((x) => `<option value="${x.horas}" ${J.protocolo === x.id ? 'selected' : ''}>${x.nome} (${x.horas} h)</option>`).join('')}</select></label>
    <div class="row actions"><button class="primary">Salvar jejum</button><button type="button" data-act="jejum-feito">Cancelar</button></div>
  </form>`;
}
function renderJejum() {
  const J = jejumState();
  const e = estadoJejum(J);
  const nativo = !!globalThis.Capacitor?.Plugins?.LocalNotifications;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const r = resumoJejum(J.historico);
  const p = state.profile;
  const cuid = cuidadosJejum({ caneta: !!state.caneta?.usa, objetivo: (p.objetivos || []).join(' ') + ' ' + (p.objetivo || ''), idade: p.nascimento ? ageFrom(p.nascimento) : null });
  const prot = protocolo(J.protocolo);
  let topo;
  if (e) {
    const t = jejumTextos(e);
    topo = `<section class="card jj-card ${e.batida ? 'ok' : ''}">
      <div class="jj-ring">${ringSvg(e.pct, 'nd-c', 220, 14)}<div class="jj-centro"><small>Em jejum há</small><b data-jj="decorrido">${t.decorrido}</b><small data-jj="restante">${t.restante}</small></div></div>
      <div class="jj-horas"><span><small>Começou</small><b>${quandoBR(e.inicio)}</b></span><span><small>Meta de ${e.metaH} h</small><b>${quandoBR(e.fim)}</b></span></div>
      <p class="jj-fase"><span>${e.fase.emoji}</span><span><strong>${e.fase.nome}</strong><small class="block">${e.fase.texto}</small></span></p>
      <div class="row actions"><button class="primary" data-act="jejum-fim">${e.batida ? '🍽️ Encerrar e comer' : 'Encerrar jejum'}</button><button data-act="jejum-ajustar">${ui.jjAjustar ? 'Fechar' : 'Ajustar início'}</button></div>
      ${ui.jjAjustar ? jejumHoraForm('ajustar', 'Que horas foi sua última refeição?') : ''}
      ${e.batida ? '' : `<button class="link" data-act="jejum-ics">📅 Pôr alarme no calendário do celular</button>`}
    </section>`;
  } else {
    topo = `<section class="card jj-card">
      <h2>Jejum intermitente ⏱️</h2>
      <p class="hint">Escolha quantas horas quer ficar sem comer. O contador segue sozinho, mesmo com o app fechado, e avisa quando terminar.</p>
      <fieldset class="chips-field jj-prots"><legend>Protocolo (horas de jejum : horas para comer)</legend>${PROTOCOLOS.map((x) => `<label class="chip"><input type="radio" name="jj-prot" data-act="jejum-prot" value="${x.id}" ${J.protocolo === x.id ? 'checked' : ''}> ${x.nome}</label>`).join('')}</fieldset>
      ${prot ? `<p class="hint">${esc(prot.desc)}</p>` : ''}
      <div class="row actions"><button class="primary" data-act="jejum-iniciar">▶️ Começar agora</button><button data-act="jejum-antes">${ui.jjAntes ? 'Fechar' : 'Comecei antes'}</button></div>
      ${ui.jjAntes ? jejumHoraForm('iniciar', 'Que horas foi sua última refeição? O contador segue daí. Se o jejum já terminou, use <b>➕ Registrar jejum já feito</b> logo abaixo.') : ''}
    </section>`;
  }
  const aviso = nativo
    ? '<p class="hint">🔔 No app, o aviso chega na hora mesmo com o app fechado. Se não chegar, confira se as notificações do Nutri de Bolso estão ligadas nos ajustes do celular.</p>'
    : `<p class="hint">🔔 ${ios ? 'No iPhone' : 'No navegador'}, o aviso só aparece se o app estiver aberto (ou quando você voltar para ele). Para tocar um alarme com o app fechado, use <b>📅 Pôr alarme no calendário</b>: o celular guarda um lembrete com alarme na hora do fim.${ios ? '' : ' No Android, o app instalado (APK) avisa sozinho.'}</p>`;
  const hist = [...J.historico].sort((a, b) => b.fim.localeCompare(a.fim)).slice(0, 10);
  const feito = `<section class="card jj-feito-card">
      ${ui.jjFeito ? `<h3>Registrar jejum já feito</h3>${jejumFeitoForm()}` : `<button class="wide" data-act="jejum-feito">➕ Registrar jejum já feito</button><p class="hint">Fez um jejum e esqueceu de marcar? Coloque a hora em que começou e a hora em que terminou.</p>`}
    </section>`;
  return `${topo}
    ${feito}
    <section class="card">${aviso}</section>
    ${hist.length ? `<section class="card">
      <h3>Seus jejuns</h3>
      <div class="jj-resumo"><span><b>${r.semana}</b><small>nos últimos 7 dias</small></span><span><b>${r.semana ? duracaoJejum(r.media * 3600e3) : '–'}</b><small>média</small></span><span><b>${r.seq}</b><small>${r.seq === 1 ? 'meta seguida' : 'metas seguidas'}</small></span></div>
      <ul class="items done">${hist.map((x) => `<li><span class="grow">${x.batida ? '✅' : '⏸️'} ${duracaoJejum(x.horas * 3600e3)} <small class="block">${quandoBR(new Date(x.inicio).getTime())} → ${quandoBR(new Date(x.fim).getTime())} · meta ${x.metaH} h</small></span><button class="link danger" data-act="jejum-del" data-id="${esc(x.inicio)}" aria-label="Apagar">✕</button></li>`).join('')}</ul>
    </section>` : ''}
    <section class="card">
      <h3>O que acontece no corpo</h3>
      <ul class="jj-fases">${FASES_JEJUM.map((f) => `<li class="${e && e.fase === f ? 'on' : ''}"><span>${f.emoji}</span><span><strong>${f.de} h · ${f.nome}</strong><small class="block">${f.texto}</small></span></li>`).join('')}</ul>
      <p class="hint">São tempos aproximados: mudam de pessoa para pessoa e com o que você comeu antes.</p>
    </section>
    <section class="card callout">
      <h3>Jejum é opcional 💛</h3>
      ${cuid.map((c) => `<p class="hint"><b>⚠️ ${esc(c)}</b></p>`).join('')}
      <ul class="ciclo-dicas">
        <li>Ele não é obrigatório para emagrecer: o que conta é o total do dia. Use se combinar com sua rotina.</li>
        <li>Durante o jejum vale água, chá e café sem açúcar.</li>
        <li>Na janela de comer, faça as refeições do plano, com a proteína do dia. Não precisa compensar nem comer tudo de uma vez.</li>
        <li>Sentiu tontura, fraqueza ou fome que não deixa pensar? Encerre e coma. Isso não é falhar.</li>
        <li>Não é indicado na gravidez ou amamentação, com diabetes que usa remédio ou insulina, nem para quem tem ou teve transtorno alimentar. Na dúvida, fale com seu médico ou nutricionista.</li>
      </ul>
    </section>`;
}
function jejumIniciar(inicioMs) {
  const J = jejumState();
  const prot = protocolo(J.protocolo) || protocolo('16:8');
  J.metaH = prot.horas;
  J.inicio = new Date(inicioMs).toISOString();
  ui.jjAntes = false; ui.jjAjustar = false;
  localStorage.removeItem('nutri:jejum-avisado');
  persist();
  const e = estadoJejum(J);
  agendarAvisoJejum(e).then((r) => { if (r === 'navegador') askPermission().catch(() => {}); });
  toast(e.batida ? 'Jejum registrado: a meta já foi batida!' : `Jejum começou. Termina ${quandoBR(e.fim)}.`, 2600);
}
function jejumEncerrar() {
  const J = jejumState();
  const reg = encerrarJejum(J);
  if (!reg) return;
  J.historico = [...(J.historico || []), reg].slice(-120);
  J.inicio = null;
  agendarAvisoJejum(null);
  persist();
  toast(reg.batida ? `Parabéns! ${duracaoJejum(reg.horas * 3600e3)} de jejum 🎉` : `Jejum de ${duracaoJejum(reg.horas * 3600e3)} registrado. Tudo bem parar antes 💛`, 2800);
}
async function jejumIcs() {
  const e = estadoJejum(state.jejum);
  if (!e) return;
  const blob = new Blob([icsDoJejum(e)], { type: 'text/calendar' });
  const nome = 'fim-do-jejum.ics';
  try {
    const f = new File([blob], nome, { type: 'text/calendar' });
    if (!globalThis.Capacitor && navigator.canShare?.({ files: [f] }) && /iPhone|iPad|iPod/.test(navigator.userAgent)) { await navigator.share({ files: [f], title: 'Fim do jejum' }); return; }
    const r = await saveFile(blob, nome);
    if (r === 'baixado') toast('Abra o arquivo baixado e toque em Adicionar ao calendário.', 3500);
  } catch (err) { if (!/abort|cancel/i.test(err?.message || '')) toast('Não deu para criar o alarme no calendário.'); }
}
function jejumTick() {
  if (isDemo()) return;
  const e = estadoJejum(state.jejum);
  if (!e) return;
  const t = jejumTextos(e);
  document.querySelectorAll('[data-jj]').forEach((el) => { const v = t[el.dataset.jj]; if (v != null && el.textContent !== v) el.textContent = v; });
  if (e.batida && !ui.jjBateuVisto) {
    ui.jjBateuVisto = true;
    avisarJejum(state.jejum).then((novo) => { if (novo) toast(`⏱️ Jejum de ${e.metaH} h concluído!`, 4000); });
    if (['jejum', 'inicio'].includes(route())) render();
  } else if (!e.batida) ui.jjBateuVisto = false;
  if (route() === 'jejum' && Math.floor(Date.now() / 1000) % 30 === 0) {
    const ring = document.querySelector('.jj-ring');
    if (ring) ring.firstElementChild.outerHTML = ringSvg(e.pct, 'nd-c', 220, 14);
  }
}

// ---------- Bateu vontade (redução de danos) ----------
const semAc = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function renderVontade() {
  const V = ui.vont || (ui.vont = { id: '', qtd: 1, ref: 'extra', feito: null });
  const day = getDay(viewDate);
  const { plan } = dayPlan(day);
  const v = VONTADES.find((x) => x.id === V.id);
  const pend = plan ? plan.meals.filter((m) => m.status === 'pendente') : [];
  if (V.feito) {
    const { targets } = dayPlan(day);
    const rest = plan ? Math.max(0, targets.kcal - plan.consumed.kcal) : null;
    return `<a class="back" href="#hoje">‹ Voltar</a>
    <section class="card callout"><h2>Registrado, sem culpa 💛</h2>
      <p>${esc(V.feito.nome)}: ${fmt(V.feito.kcal)} kcal.${rest != null ? ` O resto do dia já foi ajustado: faltam <strong>${fmt(rest)} kcal</strong>, com a proteína mantida nas próximas refeições.` : ''}</p>
      <ul class="ciclo-dicas">${V.feito.dicas.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>
      <div class="row"><a class="button primary" href="#hoje">Ver o plano do dia</a><button data-act="vont-novo">Registrar outra coisa</button></div></section>`;
  }
  const nSem = vontadesSemana(state.days, viewDate);
  const tom = tomVontade(nSem);
  const trocas = v && tom.nivel !== 'livre' ? (TROCAS[v.id] || []).length ? FOODS.filter((f) => f.livro && !state.excluded.includes(f.id) && TROCAS[v.id].some((w) => semAc(f.nome).includes(semAc(w)))).filter((f, i, a) => a.findIndex((x) => x.nome === f.nome) === i).slice(0, 4) : [] : [];
  return `<a class="back" href="#hoje">‹ Voltar</a>
    <section class="card vont-tom ${tom.nivel}"><strong>${tom.nivel === 'livre' ? '💛' : tom.nivel === 'atencao' ? '👀' : '✋'} ${nSem} ${nSem === 1 ? 'vontade' : 'vontades'} nos últimos 7 dias (2 livres por semana)</strong><p class="hint">${esc(tom.texto)}</p></section>
    <section class="card"><h2>Bateu vontade? 🍫</h2>
      <p class="hint">Se a vontade veio, coma o que quer, com equilíbrio. Registre aqui que o app ajusta o resto do dia para reduzir os danos, sem pular refeição e sem compensar amanhã.</p>
      <div class="vont-grid">${VONTADES.map((x) => `<button class="vont ${x.id === V.id ? 'on' : ''}" data-act="vont-pick" data-v="${x.id}"><span>${x.emoji}</span><small>${esc(x.nome)}</small></button>`).join('')}</div>
    </section>
    ${v ? `<section class="card">
      <h3>${v.emoji} ${esc(v.nome)}</h3>
      <div class="vont-qtd"><button class="icon" data-act="vont-qtd" data-v="-1" aria-label="Menos">−</button><strong>${fmt(V.qtd, V.qtd % 1 ? 1 : 0)} ${esc(v.un)}${V.qtd > 1 && !v.un.includes('(') ? 's' : ''}</strong><button class="icon" data-act="vont-qtd" data-v="1" aria-label="Mais">+</button></div>
      <p class="goal">≈ ${fmt(v.kcal * V.qtd)} kcal · P ${fmt(v.p * V.qtd)} · C ${fmt(v.c * V.qtd)} · G ${fmt(v.f * V.qtd)} g</p>
      <label>Quando?
        <select data-act="vont-ref">
          <option value="extra" ${V.ref === 'extra' ? 'selected' : ''}>Além das refeições (o app tira das próximas)</option>
          ${pend.map((m) => `<option value="${m.meal.id}" ${V.ref === m.meal.id ? 'selected' : ''}>No lugar do ${esc(m.meal.nome.toLowerCase())}</option>`).join('')}
        </select></label>
      <ul class="ciclo-dicas">${dicasDanos(v, V.qtd).slice(0, 3).map((d) => `<li>${esc(d)}</li>`).join('')}</ul>
      ${trocas.length ? `<p class="ciclo-lab">Troca gostosa do seu acervo:</p><div class="vont-trocas">${trocas.map((f) => `<button class="small" data-act="vont-receita" data-v="${esc(f.nome)}">${esc(f.nome)}</button>`).join('')}</div>` : ''}
      <button class="${tom.nivel === 'firme' ? '' : 'primary'}" data-act="vont-save">${tom.nivel === 'livre' ? 'Vou comer e registrar' : 'Vou comer mesmo assim e registrar'}</button>
    </section>` : ''}`;
}

// Quem está sedentária: desafio de começo. Quando os treinos viram rotina, o plano sobe sozinho.
function movimentoCard(compacto = false) {
  if (isDemo() || state.profile.atividadeAuto === false) return '';
  const n = nivelAtual();
  if (n.subiu) {
    const visto = state.nivelVisto === n.nivel;
    if (visto && !compacto) return '';
    if (!visto && !compacto) return `<section class="card callout"><strong>🎉 Seus treinos mudaram seu plano</strong>
      <p class="hint">Você está treinando ${fmt(n.ritmo.porSemana, 1)} dias por semana. Seu nível de atividade subiu para <strong>${esc(ACTIVITY[n.nivel].nome.split(' (')[0].toLowerCase())}</strong> e as calorias do plano foram recalculadas. Continue assim!</p>
      <button class="small" data-act="nivel-ok">Oba!</button></section>`;
    return `<p class="hint">⚡ Nível de atividade pelos seus treinos: <strong>${esc(ACTIVITY[n.nivel].nome.split(' (')[0])}</strong> (${fmt(n.ritmo.porSemana, 1)} dias por semana). O gasto dos treinos já está no plano.</p>`;
  }
  if (state.profile.atividade !== 'sedentario') return '';
  const d = desafioComeco(state.days, todayStr());
  const pct = Math.min(100, (d.ativos / d.dias) * 100);
  return `<section class="card mov">
    <div class="row-between"><h3>🚶‍♀️ Bora se mexer? · ${esc(d.titulo)}</h3><small>${d.ativos}/${d.dias} dias</small></div>
    <p class="hint">${esc(d.texto)}</p>
    <div class="track"><div class="fill" style="width:${pct}%"></div></div>
    <p class="hint">Movimento ajuda a preservar a massa magra, melhora o sono e o humor. Quando os treinos virarem rotina (2 semanas registrando), o app aumenta suas calorias sozinho.</p>
    ${compacto ? '' : '<a class="button primary small" href="#treino">Registrar um treino</a>'}
  </section>`;
}

// ---------- Plano do dia ----------
function weekStrip() {
  const today = todayStr();
  const end = viewDate > today ? viewDate : today;
  const days = Array.from({ length: 7 }, (_, i) => shiftDate(end, i - 6));
  const wd = (d) => new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
  return `<div class="wk-strip">
    <button class="icon" data-act="day-prev" aria-label="Dia anterior">‹</button>
    ${days.map((d) => {
      const has = Object.values(state.days[d]?.meals || {}).length;
      return `<button class="wk-day ${d === viewDate ? 'on' : ''} ${has ? 'has' : ''}" data-act="day-set" data-v="${d}"><small>${d === today ? 'Hoje' : wd(d)}</small><b>${Number(d.slice(8))}</b></button>`;
    }).join('')}
    <button class="icon" data-act="day-next" aria-label="Próximo dia">›</button>
  </div>`;
}

function renderToday() {
  const day = getDay(viewDate);
  const isToday = viewDate === todayStr();
  const { own, plan, targets } = dayPlan(day);
  const mealsHtml = plan ? plan.meals.map(renderMeal).join('') : '';
  const nome = firstName();
  const mes = new Date(viewDate + 'T12:00:00').toLocaleDateString('pt-BR', { month: 'long' }).toUpperCase();

  const head = `<section class="plan-hero">
      <div><small>${state.profile.sexo === 'M' ? 'Bem-vindo' : 'Bem-vinda'} de volta</small>
      <small class="ph-sub">${mes}${nome ? ` · ${esc(nome)}` : ''}</small>
      <h2>Plano alimentar</h2></div>
      ${plan ? '<button class="ph-pdf" data-act="plan-pdf">📄 PDF do plano</button>' : ''}
    </section>
    ${weekStrip()}
    ${plan ? preparoAtalho() : ''}`;

  const summary = plan ? `
    ${own ? '' : `<div class="seg" role="group" aria-label="Tipo de dia">
      ${[['normal', 'Dia normal'], ['treino', 'Dia de treino'], ['descanso', 'Descanso']].map(([k, l]) =>
        `<button class="${day.tipo === k ? 'on' : ''}" data-act="daytype" data-v="${k}">${l}</button>`).join('')}
    </div>`}
    ${nutriPanel(plan, targets, own)}
      ${targets.bonus ? `<p class="hint">Inclui +${fmt(targets.bonus)} kcal pela atividade de hoje.</p>` : ''}
      ${targets.ajuste ? `<p class="hint">⚖️ ${esc(targets.ajuste)}</p>` : ''}
      ${targets.ciclo ? `<p class="hint">${FASES[cicloInfo(day.date)?.fase]?.emoji || '🌙'} Inclui +${fmt(targets.ciclo)} kcal de folga pela fase do ciclo e sintomas de hoje.</p>` : ''}
    </section>
    ${exameAviso(day, own)}
    <h3 class="sec-title">Refeições ${isToday ? 'de hoje' : 'do dia'}</h3>
    <p class="hint sec-hint">${own ? 'Toque na refeição para ver as opções. O círculo marca como feita.' : 'Toque na refeição para ver os alimentos. O círculo marca como feita; o app redistribui o que falta.'}</p>` : `
    <section class="card empty">
      <h2>Monte seu cardápio</h2>
      <p>Para o cardápio automático, preencha o <a href="#perfil">Perfil</a> e faça uma <a href="#avaliacao">Avaliação</a> (ou só um check-in de peso em <a href="#evolucao">Evolução</a>). Se preferir seguir um plano seu, monte em <a href="#plano">Meu plano</a>.</p>
      <button class="primary demo-btn" data-act="demo-on">👀 Ver o app com dados de exemplo</button>
    </section>`;

  return head + summary + mealsHtml + (plan ? '<a class="card hint-card" href="#vontade"><span>🍫</span><span>Bateu vontade de uma besteira? Registre e o dia se ajusta</span><span class="chev">›</span></a>' : '') + renderExtras(day);
}

// PDF do plano, completo como o de uma nutricionista: metas, refeições (com as opções do Meu plano),
// trocas de cada alimento, receitas usadas (ingredientes e preparo), tabela de substituição e lista de compras.
async function printPlan() {
  const day = getDay(viewDate);
  const { own, plan, targets } = dayPlan(day);
  if (!plan) return;
  const excluded = state.excluded || [];
  const tot = (t) => t ? `${fmt(t.kcal)} kcal · P ${fmt(t.p)} g · C ${fmt(t.c)} g · G ${fmt(t.f)} g` : '';
  const refeicoes = own
    ? state.plan.refeicoes.filter((m) => m.opcoes.length).map((m) => ({ nome: m.nome, hora: m.hora, kind: mealKind(m),
      opcoes: m.opcoes.map((o, i) => ({ nome: o.nome || 'Opção ' + (i + 1), total: optionTotal(o), items: o.itens.map(itemMacros).filter(Boolean) })) }))
    : plan.meals.map((r) => ({ nome: r.meal.nome, hora: r.meal.hora, kind: mealKind(r.meal), opcoes: [{ nome: '', total: r.plan?.total, items: r.plan?.items || [] }] }));
  const receitas = new Map();
  const linha = (it, kind) => {
    if (it.food.receita) {
      if (!receitas.has(it.food.id)) receitas.set(it.food.id, { food: it.food, usos: [] });
      receitas.get(it.food.id).usos.push(it);
      return [it.food.nome, `${portionLabel(it.food, it.g)} · ${fmt(it.kcal)} kcal`, 'Receita: ingredientes e preparo na parte "Receitas do plano".'];
    }
    const trocas = it.suplemento || it.adicao ? [] : equivalentes(it.food, it.g, { kind, excluded }).itens.slice(0, 3);
    return [it.food.nome, `${portionLabel(it.food, it.g)} · ${fmt(it.kcal ?? macrosOf(it.food, it.g).kcal)} kcal`,
      trocas.length ? 'ou ' + trocas.map((x) => `${x.food.nome}: ${portionLabel(x.food, x.g)}`).join('; ') : ''];
  };
  const per = state.preparo ? diasDoPreparo(state.preparo, todayStr()) : null;
  const iniCompras = per ? per.inicio : todayStr();
  const nDias = per ? per.dias.length : 7;

  await gerarPdf(`plano-alimentar-${viewDate}.pdf`, (w) => {
    w.h1('Plano alimentar');
    w.p(`${state.profile.nome ? state.profile.nome + ' · ' : ''}${own ? 'Meu plano, com as opções de cada refeição' : 'Cardápio de ' + dateBR(viewDate)}`, { size: 9.5 });

    w.h2('Suas metas do dia');
    w.table(['', 'Por dia'], [
      ['Calorias', `${fmt(targets.kcal)} kcal`], ['Proteínas', `${fmt(targets.p)} g`], ['Carboidratos', `${fmt(targets.c)} g`],
      ['Gorduras', `${fmt(targets.f)} g`], ['Água', `${fmt(waterGoal(currentWeight()) / 1000, 1)} L`],
    ]);
    w.p(own ? 'Escolha uma opção em cada refeição. Embaixo de cada alimento estão trocas que valem o mesmo; a tabela completa está no fim.'
      : 'Embaixo de cada alimento estão trocas que valem o mesmo. A tabela completa de substituição está no fim.', { size: 9, cor: [110, 110, 110] });

    for (const m of refeicoes) {
      const uma = m.opcoes.length === 1;
      w.h2(`${m.hora || ''} ${m.nome}`.trim(), uma ? tot(m.opcoes[0].total) : `${m.opcoes.length} opções`);
      for (const o of m.opcoes) {
        if (!uma) w.h3(o.nome, tot(o.total));
        w.list(o.items.map((it) => linha(it, m.kind)));
      }
    }

    if (receitas.size) {
      w.newPage();
      w.h1('Receitas do plano');
      for (const { food, usos } of receitas.values()) {
        const id = food.id.slice(2);
        const minha = allRecipes(state.receitas || []).find((r) => r.id === id);
        const livro = minha ? null : [...bookRecipes(state), ...receitasSerie].find((r) => r.id === id);
        w.h2(food.nome, `No plano: ${[...new Set(usos.map((u) => portionLabel(u.food, u.g)))].join(' ou ')} · ${tot(usos[0])}`);
        if (minha) {
          const n = minha.rendimento || 1;
          w.p(`Ingredientes (receita inteira, rende ${n} porç${n > 1 ? 'ões' : 'ão'}):`, { size: 9.5 });
          w.list(minha.ingredientes.map((i) => { const f = FOOD_BY_ID[i.foodId]; return [f?.nome || '?', f ? portionLabel(f, i.g) : i.g + ' g']; }));
          if (minha.preparo) { w.p('Modo de preparo:', { size: 9.5 }); w.ol(String(minha.preparo).split(/\n+/).map((x) => x.replace(/^\s*\d+[.)-]\s*/, '').trim()).filter(Boolean)); }
        } else if (livro) {
          const porcao = livro.porcao && norm(livro.porcao) !== 'porcao' ? livro.porcao : '';
          const dados = [livro.rendimento && 'Rende ' + livro.rendimento, porcao && 'porção da ficha: ' + porcao].filter(Boolean).join(' · ');
          if (dados) w.p(dados, { size: 9, cor: [110, 110, 110] });
          if (livro.ingredientesTexto?.length) {
            w.p('Ingredientes:', { size: 9.5 });
            w.list(livro.ingredientesTexto.map((x) => (x.endsWith(':') ? [x, null] : x)));
          }
          const passosR = Array.isArray(livro.preparo) ? livro.preparo : livro.preparo ? String(livro.preparo).split(/\n+/) : [];
          if (passosR.length) { w.p(livro.preparoSugerido ? 'Preparo sugerido:' : 'Modo de preparo:', { size: 9.5 }); w.ol(passosR.map((x) => String(x).replace(/^\s*\d+[.)-]\s*/, '').trim()).filter(Boolean)); }
          else if (livro.link) w.p(`Passo a passo: ${livro.link}`, { size: 9 });
          else if (livro.pagina) w.p(`Passo a passo no livro, página ${livro.pagina}.`, { size: 9 });
          w.p('Quantidades da ficha original; a porção do plano está no topo.', { size: 8.5, cor: [110, 110, 110] });
        }
      }
    }

    w.newPage();
    w.h1('Tabela de substituição');
    w.p('Sem um alimento em casa? Troque por outro do mesmo grupo, na quantidade da tabela. Cada linha vale o mesmo que a porção base do grupo.', { size: 9.5 });
    let tipo = '';
    for (const g of tabelaConsulta((f, gr) => portionLabel(f, gr))) {
      if (!g.linhas.length) continue;
      if (g.tipo !== tipo) { tipo = g.tipo; w.h2(tipo); }
      w.h3(g.nome);
      w.p(`Base: ${g.ref}`, { size: 9, cor: [110, 110, 110] });
      w.table(['Pode trocar por', 'Quantidade'], g.linhas);
    }

    const compras = shoppingList(weekItems(iniCompras, nDias));
    if (compras.length) {
      w.newPage();
      w.h1('Lista de compras');
      w.p(`${per ? 'Para o preparo da semana' : 'Para os próximos 7 dias'} (${dateBR(iniCompras)} a ${dateBR(shiftDate(iniCompras, nDias - 1))}), somando o cardápio.`, { size: 9.5 });
      for (const gk of Object.keys(GROUP_NAMES).filter((k) => compras.some((x) => x.grupo === k))) {
        w.h3(GROUP_NAMES[gk]);
        w.list(compras.filter((x) => x.grupo === gk).map((x) => [x.nome, x.qtd]));
      }
    }
    w.foot(`Gerado pelo app Nutri de Bolso em ${dateBR(todayStr())}. Não substitui o acompanhamento com nutricionista.`);
    w.paginar(`Plano alimentar${state.profile.nome ? ' · ' + state.profile.nome : ''}`);
  });
}

// Monta o PDF e entrega (baixa no navegador; no app Android abre o Compartilhar).
async function gerarPdf(nome, montar) {
  toast('Gerando o PDF…');
  try {
    const w = await pdfWriter();
    await montar(w);
    const r = await saveFile(w.blob(), nome);
    if (r === 'baixado') toast('PDF baixado: veja em Downloads');
    else if (r === 'sem-suporte') toast('Atualize o app Android (baixe o APK de novo) para salvar o PDF. No site, o botão já baixa.', 6000);
  } catch (e) {
    console.error(e);
    const semNet = /internet|carregou/i.test(e?.message || '');
    toast(semNet ? 'Não consegui carregar o gerador de PDF. Confira a internet e tente de novo.' : `Deu um erro ao montar o PDF (${String(e?.message || e).slice(0, 80)}). Me mande um print desta mensagem.`, 7000);
  }
}

// No Hoje, só um lembrete curto do treino (o registro fica na aba Treino).
function treinoHint(day) {
  const acts = day.atividades || [];
  const kcal = acts.reduce((s, a) => s + (a.kcal || 0), 0);
  return `<a class="card hint-card" href="#treino"><span>🏃</span><span>${acts.length ? `Treino de hoje: ${acts.map((a) => esc(a.nome)).join(', ')} · ${fmt(kcal)} kcal` : 'Treinou hoje? Registre na aba Treino'}</span><span class="chev">›</span></a>`;
}

// Painel do dia: calorias restantes com anel, macros restantes e detalhes em bolinhas (g ou %).
function nutriPanel(plan, targets, own) {
  const c = plan.consumed;
  const meals = plan.meals.filter((m) => m.status !== 'pulada');
  const done = meals.filter((m) => m.status === 'feita' || m.status === 'fora').length;
  const restK = Math.max(0, targets.kcal - c.kcal);
  const pct = (v, t) => (t > 0 ? Math.min(100, (v / t) * 100) : 0);
  const ring = ringSvg;
const M = [['f', 'Gordura', 'nd-f'], ['c', 'Carbo', 'nd-c'], ['p', 'Proteína', 'nd-p']];
  const mode = ui.ndMode || 'g';
  // Enche de baixo para cima: a última fileira primeiro, da esquerda para a direita.
  const dots = (p) => { const n = Math.round(p); return Array.from({ length: 100 }, (_, i) => `<i class="${(9 - Math.floor(i / 10)) * 10 + (i % 10) < n ? 'on' : ''}"></i>`).join(''); };
  return `<section class="card nd-kcal">
      <div><small>Calorias</small><div class="nd-big"><b>${fmt(restK)}</b> kcal restantes</div>
      <small>${fmt(c.kcal)} de ${fmt(targets.kcal)} kcal · ${done} de ${meals.length} refeições</small></div>
      <div class="nd-ring">${ring(pct(c.kcal, targets.kcal), 'nd-k', 78, 8)}<span>${fmt(pct(c.kcal, targets.kcal))}%</span></div>
    </section>
    <div class="nd-macros">${[['p', 'Proteína', 'nd-p'], ['c', 'Carbo', 'nd-c'], ['f', 'Gordura', 'nd-f']].map(([k, l, cls]) => `<div class="card nd-mac">
      <div class="row-between"><strong>${l}</strong>${ring(pct(c[k], targets[k]), cls, 22, 3)}</div>
      <small>${fmt(Math.max(0, targets[k] - c[k]))} g restantes</small></div>`).join('')}</div>
    <section class="card nd-details">
      <div class="row-between"><h3>Detalhes nutricionais</h3>
        <div class="nd-toggle" role="group"><button class="${mode === 'g' ? 'on' : ''}" data-act="nd-mode" data-v="g">g</button><button class="${mode === '%' ? 'on' : ''}" data-act="nd-mode" data-v="%">%</button></div></div>
      <div class="nd-grid">${M.map(([k, l, cls]) => `<div class="nd-col ${cls}">
        <div class="nd-dots">${dots(pct(c[k], targets[k]))}</div>
        <div class="nd-val">${mode === 'g' ? `${fmt(c[k])} g` : `${fmt(pct(c[k], targets[k]))}%`}</div>
        <div class="nd-lab"><span>${l}</span>${mode === 'g' ? ` / ${fmt(targets[k])} g` : ''}</div></div>`).join('')}</div>
      <p class="hint">Previsto no dia${own ? ' (meu plano)' : ''}: ${fmt(plan.projected.kcal)} de ${fmt(targets.kcal)} kcal · P ${fmt(plan.projected.p)} · C ${fmt(plan.projected.c)} · G ${fmt(plan.projected.f)} g</p>`;
}

function renderCoach(day) {
  const msgs = coachMessages({
    days: state.days, checkins: state.checkins, weights: weightPoints(), objetivo: state.profile.objetivo,
    waterGoalMl: waterGoal(currentWeight()), today: todayStr(), semAnimo: day.semAnimo,
    streak: weekStreak(state.checkins, todayStr()),
  });
  const nV = vontadesSemana(state.days, todayStr());
  if (nV > 2) msgs.unshift({ tipo: 'puxao', texto: `${nV} vontades nos últimos 7 dias. Vamos voltar para 2 por semana? Se a fome está grande, me conta: pode ser que as refeições precisem de ajuste.` });
  const icon = { parabens: '👏', puxao: '👀', consolo: '🤗', dica: '💡' };
  const shown = msgs.slice(0, ui.coachAll ? 10 : 2);
  return `<section class="card coach">
    <header class="row-between"><h3>Seu nutri de bolso</h3>${msgs.length > 2 ? `<button class="link" data-act="coach-all">${ui.coachAll ? 'Menos' : `Ver todas (${msgs.length})`}</button>` : ''}</header>
    ${shown.map((m) => `<p class="coach-msg ${m.tipo}"><span>${icon[m.tipo]}</span>${esc(m.texto)}</p>`).join('')}
    <div class="row-between">
      <a class="button primary small" href="${syncConfig() ? 'https://claude.ai/projects" data-act="abrir-claude" target="_blank" rel="noopener' : '#conversar'}">💬 Conversar com o nutri</a>
      <button class="link" data-act="mood">${day.semAnimo ? 'Já estou melhor' : 'Estou sem ânimo hoje'}</button>
    </div>
  </section>`;
}

function weightOn(date) {
  const pts = weightPoints();
  const before = pts.filter((p) => p.x <= date);
  return (before.length ? before[before.length - 1] : pts[0])?.y || null;
}
const waterGoalFor = (date) => waterGoal(weightOn(date));

function mealsPerDay() {
  if (usingOwnPlan()) return state.plan.refeicoes.filter((r) => r.opcoes.length).length;
  return MEALS.filter((m) => !(state.prefs?.off || []).includes(m.id)).length;
}

function currentWeek(date = todayStr()) {
  return weekSummary({ days: state.days, date, today: todayStr(), mealsPerDay: mealsPerDay(), waterGoalFor });
}

function renderWater(day) {
  const goal = waterGoalFor(day.date);
  const w = weightOn(day.date);
  const ml = day.agua || 0;
  const pct = Math.min(100, (ml / goal) * 100);
  return `<section class="card water">
    <div class="macro-head"><strong>💧 Água</strong><span>${fmt(ml / 1000, 2)} / ${fmt(goal / 1000, 2)} L</span></div>
    <small class="block">${w ? `Meta: ${ML_POR_KG} ml × ${fmt(w, 1)} kg (seu peso mais recente)` : 'Registre seu peso para a meta acompanhar você'}</small>
    <div class="track"><div class="fill water-fill" style="width:${pct}%"></div></div>
    <div class="row actions">
      <button data-act="water" data-v="250">+ 1 copo (250 ml)</button>
      <button data-act="water" data-v="500">+ 500 ml</button>
      <button data-act="water" data-v="-250" aria-label="Tirar 250 ml">−</button>
    </div>
    <form class="add-item water-form" data-form="water">
      <input name="ml" type="number" min="-3000" max="3000" step="10" inputmode="numeric" placeholder="Outra quantidade (ml)" required aria-label="Quantidade de água em ml">
      <button>+</button>
    </form>
  </section>`;
}

function renderActivity(day) {
  const list = day.atividades || [];
  const st = state.strava;
  const connected = st?.refreshToken;
  const open = ui.actOpen;
  const total = list.reduce((a, x) => a + (x.kcal || 0), 0);
  return `<section class="card">
    <header class="row-between"><h3>🏃‍♀️ Atividade</h3>${total ? `<small>${fmt(total)} kcal gastas</small>` : ''}</header>
    ${list.length ? `<ul class="items done">${list.map((x) => `<li>${x.foto ? `<button class="act-thumb" data-act="photo-view" data-src="${x.id}" aria-label="Ver foto do treino"><img src="${x.foto}" alt=""></button>` : ''}<span class="grow">${ACTIVITY_TYPES[x.tipo]?.emoji || '⚡'} ${esc(x.nome)}<small class="block">${fmt(x.minutos)} min${x.distanciaKm ? ` · ${fmt(x.distanciaKm, 1)} km` : ''}${x.fonte === 'strava' ? ' · Strava' : x.fonte === 'relogio' ? ' · Relógio' : ''}</small></span><span class="nowrap">${fmt(x.kcal)} kcal <label class="link file-btn" title="${x.foto ? 'Trocar foto' : 'Pôr foto'}" aria-label="Foto do treino">📷<input type="file" accept="image/*" data-act="photo-act" data-id="${x.id}" hidden></label> <button class="link danger" data-act="del-act" data-id="${x.id}" aria-label="Remover">✕</button></span></li>`).join('')}</ul>` : `<p class="muted">Registre seus treinos: ${Math.round(EAT_BACK * 100)}% das calorias gastas voltam para a meta do dia.</p>`}
    <label class="inline-label">Passos <input type="number" min="0" max="100000" step="100" inputmode="numeric" data-act="steps" value="${day.passos ?? ''}" placeholder="ex.: 8000"></label>
    <div class="row actions">
      <button data-act="act-open" class="${open ? 'on' : 'primary'}">${open ? 'Fechar' : '+ Registrar treino'}</button>
      ${hcAvailable() ? `<button data-act="hc-sync" ${ui.hcBusy ? 'disabled' : ''}>${ui.hcBusy ? 'Puxando…' : '⌚ Puxar do relógio'}</button>` : ''}
      ${connected ? `<button data-act="strava-sync" ${ui.syncing ? 'disabled' : ''}>${ui.syncing ? 'Sincronizando…' : '🔄 Puxar do Strava'}</button>` : ''}
      <label class="button file-btn" title="Arquivo .fit, .gpx ou .tcx exportado do relógio">📂 Importar arquivo<input type="file" accept=".fit,.gpx,.tcx,application/gpx+xml,application/vnd.garmin.tcx+xml,application/octet-stream" data-act="importar-treino" hidden></label>
    </div>
    ${hcAvailable() ? `<p class="hint">${state.hc?.ligado ? `Treinos e passos do relógio entram sozinhos pelo Health Connect${state.hc.ultima ? ` (última vez ${new Date(state.hc.ultima).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })})` : ''}.` : 'Toque em "Puxar do relógio" e permita passos, calorias e exercícios: os treinos do seu relógio (Amazfit, Samsung, Garmin, Fitbit, Xiaomi…) entram sozinhos daqui em diante. Como ligar cada marca: <a href="#perfil/conexoes">Perfil → Conexões</a>.'}</p>` : connected ? '' : '<p class="hint">Registre aqui o que treinou, se quiser com as calorias que o relógio mostrou, ou importe o arquivo do treino. Para os treinos entrarem sozinhos, escolha a marca do seu relógio em <a href="#perfil/conexoes">Perfil → Conexões</a>.</p>'}
    ${ui.syncMsg ? `<p class="hint">${esc(ui.syncMsg)}</p>` : ''}
    ${open ? `<form class="inline" data-form="activity">
      <div class="grid2">
        <label>Tipo <select name="tipo" data-act="act-tipo">${Object.entries(ACTIVITY_TYPES).map(([k, v]) => `<option value="${k}">${v.emoji} ${v.nome}</option>`).join('')}</select></label>
        <label>Minutos <input name="minutos" type="number" min="1" max="600" inputmode="numeric" required></label>
      </div>
      <label><span class="act-nome-lab">O que fez (opcional)</span> <input name="nome" maxlength="60" placeholder="ex.: treino de perna, aula de jump"></label>
      <fieldset class="chips-field"><legend>Intensidade</legend>${Object.entries(INTENSITY).map(([k, v]) => `<label class="chip"><input type="radio" name="intensidade" value="${k}" ${k === 'moderada' ? 'checked' : ''}> ${v.nome}</label>`).join('')}</fieldset>
      <div class="grid2">
        <label>Calorias (do relógio, se tiver) <input name="kcal" type="number" min="0" max="5000" inputmode="numeric" placeholder="Em branco: o app estima"></label>
        <label>Distância em km (opcional) <input name="km" type="number" min="0" max="300" step="0.1" inputmode="decimal"></label>
      </div>
      <label>Foto do treino (opcional) <input name="foto" type="file" accept="image/*"></label>
      <button class="primary">Salvar treino</button>
    </form>` : ''}
  </section>`;
}

function renderWellbeing(day) {
  const scale = (key, label, faces) => `<div class="well">
    <span>${label}</span>
    <div class="faces">${faces.map((f, i) => `<button class="${day[key] === i + 1 ? 'on' : ''}" data-act="well" data-k="${key}" data-v="${i + 1}" aria-label="${label} ${i + 1} de 5">${f}</button>`).join('')}</div>
  </div>`;
  return `<section class="card">
    <h3>Como você está</h3>
    ${scale('sono', 'Sono', ['😫', '😕', '😐', '🙂', '😴'])}
    ${scale('estresse', 'Estresse', ['😌', '🙂', '😐', '😟', '🤯'])}
    <label class="inline-label">Horas de sono <input type="number" min="0" max="16" step="0.5" inputmode="decimal" data-act="sleep-hours" value="${day.horasSono ?? ''}" placeholder="ex.: 7,5"></label>
  </section>`;
}

function foodDatalist(base = false) {
  const list = [...FOODS].filter((f) => !base || !f.receita).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  return `<datalist id="${base ? 'foodlist-base' : 'foodlist'}">${list.map((f) => `<option value="${esc(f.nome)}"></option>`).join('')}</datalist>`;
}

function foodByName(name) {
  const n = norm(name.trim());
  return FOODS.find((f) => norm(f.nome) === n) || null;
}

function mealNameOf(id) {
  if (!id || id === 'extra') return 'Extra';
  const m = (usingOwnPlan() ? state.plan.refeicoes : MEALS).find((x) => x.id === id);
  return m ? m.nome : 'Extra';
}

function renderExtras(day) {
  const list = day.extras || [];
  const open = ui.extraOpen;
  return `<section class="card">
    <header class="row-between"><h3>Diário</h3>${list.length ? `<small>${fmt(sumMacros(list).kcal)} kcal registradas</small>` : ''}</header>
    ${list.length ? `<ul class="items done">${list.map((x) => `<li><span>${esc(x.nome)}<small class="block">${esc(mealNameOf(x.refeicao))}</small></span><span>${fmt(x.kcal)} kcal <button class="link danger" data-act="del-extra" data-id="${x.id}" aria-label="Remover">✕</button></span></li>`).join('')}</ul>` : '<p class="muted">Registre o que comeu ou bebeu além do cardápio, buscando pelo nome ou pelo código de barras. O app desconta das próximas refeições.</p>'}
    <div class="row actions">
      <a class="button primary" href="#adicionar/extra">+ Alimento</a>
      <button data-act="extra-open" data-v="bebida" class="${open === 'bebida' ? 'on' : ''}">+ Bebida</button>
      <button data-act="extra-open" data-v="kcal" class="${open === 'kcal' ? 'on' : ''}">+ Só calorias</button>
    </div>
    ${open === 'bebida' ? `<div class="subs drinks">${DRINKS.map((d) => `<button data-act="add-drink" data-id="${d.id}">${esc(d.nome)} <small>${d.kcal} kcal</small></button>`).join('')}</div>` : ''}
    ${open === 'kcal' ? `<form class="inline" data-form="extra-kcal">
        <label>O que foi <input name="nome" required maxlength="60" placeholder="ex.: fatia de bolo"></label>
        <label>Calorias, mais ou menos <input name="kcal" type="number" min="0" max="5000" step="10" inputmode="numeric" required></label>
        <div class="row"><button class="primary">Lançar</button></div>
      </form>` : ''}
  </section>`;
}

function renderOutForm(mealId, label = 'Quantas calorias, mais ou menos?') {
  return `<form class="inline" data-form="out" data-meal="${mealId}">
    <label>${label} <input name="kcal" type="number" inputmode="numeric" min="0" step="10" required placeholder="ex.: 700"></label>
    <div class="row"><button class="primary">Salvar</button><button type="button" data-act="out-cancel">Cancelar</button></div>
    <small>Sem ideia? Prato feito com arroz, feijão e carne: ~700 kcal. Lanche de padaria: ~400 kcal. Pizza (2 fatias): ~600 kcal.</small>
  </form>`;
}

function diaryMealBody(mealId, r) {
  const items = (getDay(viewDate).extras || []).filter((x) => x.refeicao === mealId);
  if (getDay(viewDate).meals[mealId]?.diario) {
    return items.length
      ? `<ul class="items done">${items.map((x) => `<li><span>${esc(x.nome)}</span><span>${fmt(x.kcal)} kcal</span></li>`).join('')}</ul><div class="meal-total">${fmt(sumMacros(items).kcal)} kcal registradas</div>`
      : '<p class="muted">Nada registrado ainda.</p>';
  }
  return `<p class="muted">Comeu outra coisa: cerca de ${fmt(r.eaten.kcal)} kcal.</p>`;
}

// Receitas dos livros que cabem nesta refeição, com as porções já calculadas.
function recipeSugs(meal, total, mode, current) {
  const sugs = recipeSuggestions(meal, total, dayNumber(viewDate), exclSugestao(), 3, current ? [current] : [], { conforto: !!cicloDe(viewDate)?.conforto });
  if (!sugs.length) return '';
  const porc = (n) => `${String(n).replace('.', ',')} ${n > 1 ? 'porções' : 'porção'}`;
  return `<div class="recipe-sugs"><small>📚 Receitas para montar esta refeição</small><div class="sug-list">${sugs.map((x) => `<button data-act="${mode === 'plan' ? 'plan-recipe' : 'recipe-pick'}" data-meal="${meal.id}" data-food="${x.food.id}" data-g="${x.g}"><b>${esc(x.food.nome)}</b><small>${porc(x.porcoes)}${x.resumo ? ' ' + esc(x.resumo) : ''}</small><small>${fmt(x.kcal)} kcal · P ${fmt(x.p)} g no prato todo</small></button>`).join('')}</div></div>`;
}

function day_optName(meal, r) {
  const st = getDay(viewDate).meals[meal.id];
  if (st?.opcao === 'receita') return st.nome || 'Receita';
  const o = meal.opcoes.find((x) => x.id === st?.opcao);
  return o ? (o.nome || 'Opção ' + (meal.opcoes.indexOf(o) + 1)) : 'Feita';
}

// ---------- Refeições (cartão compacto + janela de detalhes, no estilo do site de referência) ----------
const MEAL_ICON = { cafe: '☕', principal: '🍽️', lanche: '🍎' };

function mealIcon(meal) {
  if (/ceia/i.test(meal.nome || '')) return '🌙';
  return MEAL_ICON[mealKind(meal)] || '🍽️';
}

// Dados de uma refeição do dia (cardápio automático ou plano próprio), no mesmo formato.
function mealView(r) {
  const own = usingOwnPlan();
  const day = getDay(viewDate);
  const st = day.meals[r.meal.id];
  const diary = (day.extras || []).filter((x) => x.refeicao === r.meal.id);
  const items = own ? r.items : (r.plan?.items || []);
  const planned = own ? r.total : r.plan?.total;
  let shown = planned, count = items.length;
  if (r.status !== 'pendente') {
    if (st?.diario) { shown = sumMacros(diary); count = diary.length; }
    else if (r.status === 'feita') shown = st?.eaten || planned;
    else shown = r.eaten || st?.eaten;
  }
  return { r, meal: r.meal, own, status: r.status, items, planned: planned || { kcal: 0, p: 0, c: 0, f: 0 }, shown: shown || { kcal: 0, p: 0, c: 0, f: 0 }, count, diary, diario: !!st?.diario };
}

function macroLine(m) {
  return `<div class="m2-mac"><b>${fmt(m.kcal)} kcal</b><span class="mp">P ${fmt(m.p)}g</span><span class="mc">C ${fmt(m.c)}g</span><span class="mg">G ${fmt(m.f)}g</span></div>`;
}

function mealCard(v) {
  const { meal, status } = v;
  const sub = {
    pendente: `${esc(meal.hora || '')} · ${v.count} ${v.count === 1 ? 'alimento' : 'alimentos'}${v.r.casa ? ' · 🏠 da casa' : casaPessoal(meal.id) ? ' · só você' : ''}`,
    feita: `${esc(meal.hora || '')} · Feita`,
    pulada: `${esc(meal.hora || '')} · Pulada`,
    fora: `${esc(meal.hora || '')} · ${v.diario ? `Registrada · ${v.count} ${v.count === 1 ? 'item' : 'itens'}` : 'Comeu outra coisa'}`,
  }[status];
  const doneAct = status === 'pendente' ? (v.own ? 'plan-done' : 'meal-done') : 'meal-undo';
  return `<section class="card meal2 ${status}">
    <div class="m2-top">
      <button class="m2-main" data-act="meal-open" data-meal="${meal.id}">
        <span class="m2-ico" aria-hidden="true">${mealIcon(meal)}</span>
        <span class="m2-info"><span class="m2-name">${esc(meal.nome)}</span><small>${sub}</small>${status === 'pulada' ? '' : macroLine(v.shown)}</span>
      </button>
      <button class="m2-check ${status !== 'pendente' ? 'on' : ''}" data-act="${doneAct}" data-meal="${meal.id}" aria-label="${status === 'pendente' ? 'Marcar como feita' : 'Desfazer'}">${status === 'pulada' ? '–' : '✓'}</button>
    </div>
    ${status === 'pendente' ? `<button class="m2-swap" data-act="ed-open" data-mode="swap" data-meal="${meal.id}">⇆ Comi outra coisa no lugar</button>` : ''}
  </section>`;
}

function renderMeal(r) { return mealCard(mealView(r)); }
function renderPlanMeal(r) { return mealCard(mealView(r)); }

// Item da refeição: tocar abre a tabela de substituição (sem o alimento em casa, troca por outro que vale o mesmo).
function renderItem(meal, it, r) {
  const own = !!r?.option;
  const from = own ? (it.trocadoDe || it.food.id) : it.slot;
  const key = `${meal.id}|${from}`;
  const fixo = it.suplemento || it.adicao || it.food.receita;
  const open = ui.troca === key;
  const day = getDay(viewDate);
  const orig = own ? (it.trocadoDe ? FOOD_BY_ID[it.trocadoDe] : null) : FOOD_BY_ID[day.trocadoDe?.[`${meal.id}.${it.slot}`]] || null;
  const swapped = own ? !!it.trocadoDe : !!day.overrides?.[`${meal.id}.${it.slot}`];
  const info = `<span><b>${it.suplemento ? '💊 ' : it.adicao ? '✨ ' : ''}${esc(it.food.nome)}</b><small>${esc(portionLabel(it.food, it.g))} · ${fmt(it.kcal)} kcal${it.adicao ? ' · combinado com o nutri' : ''}${it.foco ? ' · <span class="foco-tag">🩸 pelo exame</span>' : ''}${(() => { const n = nomeNoPais(paisAtual(), it.food.id); return n ? `<span class="nome-local">🛒 no mercado: ${esc(n)}</span>` : ''; })()}</small>${it.food.receita ? `<small class="it-mac">P ${fmt(it.p)} g · C ${fmt(it.c)} g · G ${fmt(it.f)} g</small>` : ''}${swapped ? `<small class="troca-de">⇆ ${orig ? `no lugar de ${esc(orig.nome)}` : 'trocado hoje'}</small>` : ''}</span>`;
  if (fixo) return `<li><div class="ms-item">${info}${it.adicao ? `<button class="link" data-act="adicao-del" data-meal="${meal.id}" data-food="${it.food.id}">Tirar</button>` : ''}</div></li>`;
  return `<li class="${open ? 'troca-on' : ''}">
    <button class="ms-item ms-tap" data-act="troca-open" data-key="${esc(key)}" aria-expanded="${open}">${info}<span class="troca-pill">${open ? 'Fechar' : '⇆ Trocar'}</span></button>
    ${open ? trocaPanel(meal, it, r, key, swapped) : ''}
  </li>`;
}


function trocaBtn(s, it, key) {
  const d = Math.round(s.kcal - it.kcal);
  const dif = Math.abs(d) < 15 ? 'mesmas calorias' : `${d > 0 ? '+' : '−'}${Math.abs(d)} kcal`;
  return `<button class="troca-op" data-act="troca-pick" data-key="${esc(key)}" data-food="${s.food.id}" data-g="${Math.round(s.g * 10) / 10}"><span><b>${esc(s.food.nome)}</b><small>${esc(portionLabel(s.food, s.g))}</small></span><small class="troca-kcal">${fmt(s.kcal)} kcal<br><i>${dif}</i></small></button>`;
}

const KEY_NOME = { c: 'o mesmo carboidrato', p: 'a mesma proteína', f: 'a mesma gordura', kcal: 'as mesmas calorias', g: 'a mesma quantidade' };
function trocaPanel(meal, it, r, key, swapped) {
  const kind = mealKind(meal);
  const { grupo, itens } = equivalentes(it.food, it.g, { kind, excluded: state.excluded });
  const lista = itens.slice(0, 12);
  const q = ui.trocaQ || '';
  return `<div class="troca">
    <p class="troca-tit">Não tem <b>${esc(it.food.nome.toLowerCase())}</b> em casa? Use um destes no lugar. A quantidade já vem calculada para dar ${KEY_NOME[grupo?.key] || 'as mesmas calorias'} que a porção do plano.</p>
    ${grupo ? `<p class="troca-grupo">${esc(grupo.nome)}</p>` : ''}
    <div class="troca-lista">${lista.length ? lista.map((s) => trocaBtn(s, it, key)).join('') : '<p class="muted">Nenhum substituto parecido na tabela. Procure abaixo.</p>'}</div>
    <div class="search-pill troca-busca"><span aria-hidden="true">🔍</span><input type="search" data-act="troca-q" data-key="${esc(key)}" value="${esc(q)}" placeholder="Procurar outro alimento (ex.: cuscuz)" autocomplete="off" aria-label="Procurar outro alimento"></div>
    <div id="troca-res">${trocaBusca(meal, it, r, key, q)}</div>
    ${swapped ? `<button class="link troca-volta" data-act="troca-undo" data-key="${esc(key)}">↺ Voltar ao que estava no plano</button>` : ''}
  </div>`;
}

function trocaBusca(meal, it, r, key, q) {
  if ((q || '').trim().length < 2) return '';
  const res = buscarEquivalente(it.food, it.g, q, { kind: mealKind(meal), excluded: state.excluded });
  return res.length ? res.map((s) => trocaBtn(s, it, key)).join('') : '<p class="muted">Nada encontrado com esse nome. Cadastre em Plano → Alimentos.</p>';
}

// Acha o item aberto na tabela de troca a partir da chave "refeição|alimento ou lugar".
function trocaAlvo(key) {
  const [mealId, from] = key.split('|');
  const r = mealRowById(mealId);
  if (!r) return null;
  const v = mealView(r);
  const own = !!r.option;
  const it = v.items.find((x) => own ? (x.trocadoDe || x.food.id) === from : x.slot === from);
  return it ? { r, meal: v.meal, it, own, from, mealId } : null;
}

// Linha do dia para uma refeição (recalcula como o Hoje).
function mealRowById(id) {
  const day = getDay(viewDate);
  if (usingOwnPlan()) return planDayCustom(state.plan, day, state.prefs).meals.find((m) => m.meal.id === id);
  const ev = currentEvaluation();
  if (!ev) return null;
  return planDay(withBonus(targetsFor(ev, day.tipo), day), day, state.excluded, prefsDoDia(day)).meals.find((m) => m.meal.id === id);
}

function mealSheet(id) {
  const r = mealRowById(id);
  if (!r) return '';
  const v = mealView(r);
  const { meal, status } = v;
  const head = `<div class="sheet-head"><h3>${esc(meal.hora ? meal.hora + ' · ' : '')}${esc(meal.nome)}</h3><button class="icon-x" data-act="sheet-close" aria-label="Fechar">✕</button></div>`;
  if (status !== 'pendente') {
    let body = '';
    if (v.diario) {
      body = v.diary.length ? `<ul class="ms-items">${v.diary.map((x) => `<li><div class="ms-item"><span><b>${esc(x.nome)}</b><small>${fmt(x.kcal)} kcal</small></span></div></li>`).join('')}</ul>` : '<p class="muted">Nada registrado.</p>';
    } else if (status === 'feita') {
      body = `<ul class="ms-items">${v.items.map((it) => `<li><div class="ms-item"><span><b>${esc(it.food.nome)}</b><small>${esc(portionLabel(it.food, it.g))}</small></span></div></li>`).join('')}</ul>`;
    } else if (status === 'fora') {
      body = `<p class="muted">Comeu outra coisa: cerca de ${fmt(v.shown.kcal)} kcal.</p>`;
    } else body = '<p class="muted">Refeição pulada.</p>';
    return `${head}<p class="ms-status">${{ feita: '✓ Feita', pulada: 'Pulada', fora: '⇆ Comeu outra coisa' }[status]}</p>${body}
      ${status === 'pulada' ? '' : macroLine(v.shown)}
      <div class="row ms-foot">${v.diario ? `<button data-act="ed-open" data-mode="edit" data-meal="${meal.id}">✎ Editar o que comi</button>` : ''}<button data-act="meal-undo" data-meal="${meal.id}">Desfazer</button></div>`;
  }
  let opts = '';
  if (v.own) {
    const viaRecipe = r.option?.id === 'receita';
    if (meal.opcoes.length > 1 || viaRecipe) opts = `<div class="options">${meal.opcoes.map((o, i) => `<button class="${o.id === r.option?.id ? 'on' : ''}" data-act="plan-choose" data-meal="${meal.id}" data-opt="${o.id}">${esc(o.nome || 'Opção ' + (i + 1))}<small>${fmt(optionTotal(o).kcal)} kcal</small></button>`).join('')}${viaRecipe ? `<button class="on">📚 ${esc(r.option.nome)}<small>${fmt(r.total.kcal)} kcal</small></button>` : ''}</div>`;
  }
  const list = v.items.length
    ? `<p class="troca-dica">Faltou algum alimento em casa? Toque nele para ver o que usar no lugar.</p><ul class="ms-items">${v.items.map((it) => renderItem(meal, it, v.own ? r : null)).join('')}</ul>`
    : `<p class="muted">Opção sem alimentos. Edite em <a href="#plano">Meu plano</a>.</p>`;
  const fichas = v.items.filter((it) => it.food?.receita).map((it) => mealRecipeDetails(it.food)).join('');
  const rec = v.items.find((it) => it.food?.receita);
  const guia = rec && v.items.length > 1
    ? `<p class="rec-guia">📚 A receita é o guia do prato: ${esc(portionLabel(rec.food, rec.g))} de ${esc(rec.food.nome)}, na medida da sua meta, junto com o resto acima para fechar uma refeição completa.</p>`
    : rec ? `<p class="rec-guia">📚 Porção de ${esc(rec.food.nome)} ajustada à sua meta.</p>` : '';
  let sugs = '';
  if (v.own) {
    const planOpt = chosenOption(meal, { ...getDay(viewDate), receitas: {} });
    sugs = recipeSugs(meal, optionTotal(planOpt), 'plan', r.option?.id === 'receita' ? r.option.itens[0].foodId : null);
  } else {
    if (ui.recipeFor !== meal.id && !r.casa) sugs = recipeSugs(meal, { kcal: r.target.p * 4 + r.target.c * 4 + r.target.f * 9, p: r.target.p, c: r.target.c, f: r.target.f }, 'auto', r.plan.receita ? r.plan.items[0].food.id : null);
    if (casaAtiva() && (r.casa || casaPessoal(meal.id))) sugs += casaNaRefeicao(meal, r);
    else sugs += `<div class="row more">${r.plan.receita ? `<button class="link" data-act="recipe-for" data-meal="${meal.id}">${ui.recipeFor === meal.id ? 'Fechar receitas' : 'Trocar receita'}</button><button class="link" data-act="recipe-clear" data-meal="${meal.id}">Sem receita</button>` : `<button class="link" data-act="recipe-for" data-meal="${meal.id}">${ui.recipeFor === meal.id ? 'Fechar receitas' : '📚 Usar uma receita'}</button>`}</div>
      ${ui.recipeFor === meal.id ? recipePicker(meal.id) : ''}`;
  }
  return `${head}${opts}${list}${rec ? '<p class="tot-lbl">Total da refeição (receita + acompanhamentos)</p>' : ''}${macroLine(v.planned)}${guia}${fichas}
    <button class="ms-link" data-act="ed-open" data-mode="alter" data-meal="${meal.id}">✎ Comi com alterações (trocar, tirar ou mudar quantidade)</button>
    <button class="ms-link" data-act="ed-open" data-mode="add" data-meal="${meal.id}">+ Adicionar mais um alimento</button>
    ${sugs}
    <div class="ms-how"><p>Como foi esta refeição?</p><div class="ms-how-btns">
      <button data-act="${v.own ? 'plan-done' : 'meal-done'}" data-meal="${meal.id}" data-close="1">Comi</button>
      <button data-act="ed-open" data-mode="swap" data-meal="${meal.id}">Troquei</button>
      <button data-act="meal-skip" data-meal="${meal.id}" data-close="1">Pulei</button>
    </div></div>`;
}

// ---------- "O que você comeu?": trocar, ajustar ou completar uma refeição ----------
function openEditor(mealId, mode) {
  const r = mealRowById(mealId);
  const v = r ? mealView(r) : null;
  let items = [];
  if (mode === 'alter' || mode === 'add') items = (v?.items || []).map((it) => ({ foodId: it.food.id, g: it.g }));
  if (mode === 'edit') items = (v?.diary || []).map((x) => x.foodId && FOOD_BY_ID[x.foodId] ? { foodId: x.foodId, g: x.g } : { free: true, nome: x.nome, kcal: x.kcal, p: x.p, c: x.c, f: x.f, tipo: x.tipo });
  ui.ed = { meal: mealId, mode, items, q: '', online: null, loading: false, form: '' };
  ui.sheet = { type: 'edit', id: mealId };
  syncSheet();
  if (mode !== 'alter') setTimeout(() => $('#sheet [data-act=ed-q]')?.focus(), 50);
}

function edItemMacros(it) {
  if (it.free) return { kcal: it.kcal || 0, p: it.p || 0, c: it.c || 0, f: it.f || 0 };
  return macrosOf(FOOD_BY_ID[it.foodId], it.g);
}

function editorSheet() {
  const E = ui.ed;
  const meal = mealChoices().find((m) => m.id === E.meal);
  const nome = (meal?.nome || 'refeição').toLowerCase();
  const title = { swap: `O que você comeu no ${nome}?`, alter: 'Ajuste o que você comeu', add: `Adicionar ao ${nome}`, edit: `O que você comeu no ${nome}?` }[E.mode];
  const tot = sumMacros(E.items.map(edItemMacros));
  return `<div class="sheet-head"><h3>${esc(title)}</h3><button class="icon-x" data-act="sheet-close" aria-label="Fechar">✕</button></div>
    ${E.items.length ? `<ul class="ed-items">${E.items.map((it, i) => {
      if (it.free) return `<li><span><b>${esc(it.nome)}</b><small>${fmt(it.kcal)} kcal${it.tipo === 'bebida' ? '' : ' (do seu jeito)'}</small></span><span></span><button class="icon-x" data-act="ed-del" data-i="${i}" aria-label="Tirar">✕</button></li>`;
      const f = FOOD_BY_ID[it.foodId];
      return `<li><button class="ed-edit" data-act="ed-edit" data-i="${i}" aria-label="Mudar quantidade de ${esc(f.nome)}"><b>${esc(f.nome)}</b><small>${esc(it.rotulo || portionLabel(f, it.g))} · ${fmt(macrosOf(f, it.g).kcal)} kcal ✎</small></button>
        <label class="ed-g"><input type="number" min="1" max="3000" inputmode="decimal" value="${Math.round(it.g)}" data-act="ed-g" data-i="${i}" aria-label="Gramas">g</label>
        <button class="icon-x" data-act="ed-del" data-i="${i}" aria-label="Tirar">✕</button></li>`;
    }).join('')}</ul>${macroLine(tot)}` : ''}
    <div class="search-pill"><span aria-hidden="true">🔍</span><input type="search" data-act="ed-q" value="${esc(E.q)}" placeholder="Buscar alimento (ex.: pão de queijo, coca zero)" autocomplete="off" aria-label="Buscar alimento"></div>
    <div id="ed-results">${editorResults()}</div>
    ${E.form === 'novo' ? `<form class="ed-form" data-form="ed-novo">
        <p class="hint">Cadastre com a tabela da embalagem. Depois você escolhe quanto comeu: em gramas, em porções ou na medida.</p>
        ${rotuloFields()}
        <div class="row"><button class="primary">Cadastrar e escolher quantidade</button><button type="button" data-act="ed-form" data-v="">Cancelar</button></div>
      </form>` : `<button class="chip-btn" data-act="ed-form" data-v="novo">+ Adicionar alimento novo</button>`}
    ${E.form === 'livre' ? `<form class="ed-form" data-form="ed-livre">
        <label>O que você comeu <input name="nome" required maxlength="80" placeholder="ex.: prato feito com arroz, feijão e frango"></label>
        <label>Calorias, mais ou menos <input name="kcal" type="number" min="0" max="5000" step="10" inputmode="numeric" required placeholder="ex.: 700"></label>
        <small class="muted">Sem ideia? Prato feito: ~700 kcal. Lanche de padaria: ~400 kcal. Pizza (2 fatias): ~600 kcal.</small>
        <div class="row"><button class="primary">Adicionar</button><button type="button" data-act="ed-form" data-v="">Cancelar</button></div>
      </form>` : `<button class="link ed-free" data-act="ed-form" data-v="livre">Não sabe os valores? Escreva do seu jeito</button>`}
    <button class="primary wide ed-save" data-act="ed-save" ${E.items.length ? '' : 'disabled'}>Salvar o que comi</button>`;
}

function editorResults() {
  const E = ui.ed;
  if (E.sel && E.editIdx != null) return pkPanel(E, 'ed', { botao: 'Salvar quantidade' });
  if (E.sel) return pkPanel(E, 'ed', { botao: `Adicionar ao ${(mealChoices().find((m) => m.id === E.meal)?.nome || 'prato').toLowerCase()}` });
  return pkResultsHtml(E, 'ed', { comReceitas: true, vazio: '' });
}

function saveEditor() {
  const E = ui.ed;
  const day = getDay(viewDate);
  day.extras = (day.extras || []).filter((x) => x.refeicao !== E.meal);
  for (const it of E.items) {
    if (it.free) day.extras.push({ id: uid(), nome: it.nome, tipo: it.tipo || 'comida', refeicao: E.meal, kcal: it.kcal, p: it.p, c: it.c, f: it.f });
    else logFood(FOOD_BY_ID[it.foodId], it.g, E.meal, it.rotulo);
  }
  if (E.meal !== 'extra') day.meals[E.meal] = { status: 'fora', diario: true, eaten: { kcal: 0, p: 0, c: 0, f: 0 } };
  ui.ed = null;
  ui.sheet = null;
  persist();
  toast('Refeição registrada');
}

// ---------- Buscar alimento, no estilo do MyFitnessPal ----------
// Uma busca só: seus recentes, seus alimentos, a tabela do app, a base brasileira (TACO + IBGE,
// sem marca) e, sozinhos depois de um instante, os produtos com marca do Open Food Facts.
// Ao escolher, a pessoa diz quanto comeu (gramas, ml ou medida caseira) e vê calorias e macros na hora.
// Contextos: 'add' (tela Adicionar), 'ed' (janela "O que você comeu"), 'fd' (aba Alimentos), 'pick' (janela de porção).
function pkState(ctx) { return ctx === 'add' ? ui.add : ctx === 'ed' ? ui.ed : ctx === 'fd' ? ui.fd : ui.pick; }

function pkResultsList(P, { comReceitas = false } = {}) {
  const q = (P.q || '').trim();
  if (q.length < 2) return [];
  if (!baseReady()) loadBase().then(() => pkRefreshAll()).catch(() => {});
  const recentes = recentFoodIds(30).map((id) => FOOD_BY_ID[id]).filter(Boolean);
  const meus = FOODS.filter((f) => f.custom && !f.receita);
  const app = FOODS.filter((f) => !f.custom && !f.receita);
  const fontes = [{ itens: recentes, bonus: 4, tipo: 'recente' }, { itens: meus, bonus: 3, tipo: 'meu' }, { itens: app, bonus: 2, tipo: 'app' }];
  if (comReceitas) fontes.push({ itens: FOODS.filter((f) => f.receita), bonus: -1, tipo: 'receita' });
  if (baseReady()) fontes.push({ itens: baseFoods(), bonus: 0, tipo: 'base' });
  const vistos = new Set(meus.filter((f) => f.baseId).map((f) => f.baseId));
  let receitas = 0;
  return rankSearch(q, fontes, 40).filter((r) => !(r.tipo === 'base' && vistos.has(r.food.baseId)))
    .filter((r) => r.tipo !== 'receita' || ++receitas <= 4).slice(0, 30);
}

const PK_TAG = { recente: '🕘 ', meu: '' , app: '', receita: '📚 ', base: '', online: '' };
function pkRow(r, i, ctx) {
  const f = r.food;
  const m = medidaPadrao(f);
  const g = ehCaseira(m) ? m.g : 100;
  const medida = ehCaseira(m) ? `1 ${m.nome}` : (ehLiquido(f) ? '100 ml' : '100 g');
  const origem = r.tipo === 'online' ? (f.marca || 'marca') : r.tipo === 'base' ? (f.fonte || '').replace('Tabela ', '').replace(' (Unicamp)', '') : r.tipo === 'meu' ? 'meu alimento' : r.tipo === 'recente' ? 'recente' : '';
  return `<li><button class="result pk-row" data-act="pk-sel" data-pk="${ctx}" data-i="${i}">
    <span class="pk-name">${PK_TAG[r.tipo] || ''}${esc(f.nome)}<small>${esc(medida)}${origem ? ' · ' + esc(origem) : ''}</small></span>
    <span class="pk-kcal">${fmt(f.kcal * g / 100)}<small>kcal</small></span></button></li>`;
}

function pkResultsHtml(P, ctx, opts = {}) {
  const q = (P.q || '').trim();
  if (q.length < 2) return opts.vazio ?? '<p class="hint center">Digite o que você comeu: arroz, pão de queijo, coca zero, marca…</p>';
  const list = pkResultsList(P, opts);
  const online = (P.online || []).map((food) => ({ food, tipo: 'online' }));
  P.list = [...list, ...online];
  const rows = list.map((r, i) => pkRow(r, i, ctx)).join('');
  const onl = online.map((r, i) => pkRow(r, list.length + i, ctx)).join('');
  let status = '';
  if (P.loading) status = '<p class="muted pk-status">Buscando produtos com marca…</p>';
  else if (P.onlineErr) status = `<p class="muted pk-status">Sem internet para buscar marcas agora. <button class="link" data-act="pk-online" data-pk="${ctx}">Tentar de novo</button></p>`;
  else if (!P.online && q.length >= 2) status = `<button class="link pk-status" data-act="pk-online" data-pk="${ctx}">🔎 Buscar produtos com marca</button>`;
  else if (P.online && !online.length) status = '<p class="muted pk-status">Nenhum produto com marca encontrado.</p>';
  return `${rows ? `<ul class="results pk-list">${rows}</ul>` : (baseReady() ? '<p class="muted">Nada na tabela com esse nome.</p>' : '<p class="muted">Carregando a tabela de alimentos…</p>')}
    ${onl ? `<h4 class="pk-h">Produtos com marca · Open Food Facts</h4><ul class="results pk-list">${onl}</ul>` : ''}
    ${status}`;
}

function pkSelect(P, food) {
  const m = medidaPadrao(food);
  P.sel = food;
  P.med = m.id;
  P.qtd = ehCaseira(m) ? 1 : 100;
}

function pkGrams(P) {
  const m = medidasDe(P.sel).find((x) => x.id === P.med) || { id: 'g', g: 1 };
  return { g: Math.max(0, (Number(P.qtd) || 0) * m.g), m };
}

function pkTotHtml(P) {
  const { g } = pkGrams(P);
  const m = macrosOf(P.sel, g);
  const fib = (P.sel.fib || 0) * g / 100;
  const kc = Math.max(1, m.p * 4 + m.c * 4 + m.f * 9);
  const pct = (v, k) => Math.round(v * k / kc * 100);
  return `<div class="pk-kc"><strong>${fmt(m.kcal)}</strong><small>kcal</small></div>
    <div class="pk-macs">
      <span class="c"><b>${fmt(m.c, 1)} g</b><small>Carbo · ${pct(m.c, 4)}%</small></span>
      <span class="p"><b>${fmt(m.p, 1)} g</b><small>Proteína · ${pct(m.p, 4)}%</small></span>
      <span class="g"><b>${fmt(m.f, 1)} g</b><small>Gordura · ${pct(m.f, 9)}%</small></span>
      ${P.sel.fib != null ? `<span class="fb"><b>${fmt(fib, 1)} g</b><small>Fibra</small></span>` : ''}
    </div>`;
}

function pkPanel(P, ctx, { botao = 'Adicionar', extra = '' } = {}) {
  const f = P.sel;
  const ms = medidasDe(f);
  const { m } = pkGrams(P);
  const caseira = ehCaseira(m);
  const rapidos = caseira ? [0.5, 1, 1.5, 2, 3] : (m.id === 'ml' ? [100, 200, 300, 500] : [50, 100, 150, 200]);
  const fonte = f.fonte || (f.custom ? 'Meus alimentos' : 'Tabela do app (TACO/USDA)');
  return `<div class="pk-sel">
    <div class="row-between"><h3>${esc(f.nome)}</h3>${ctx === 'pick' ? '' : `<button class="link" data-act="pk-unsel" data-pk="${ctx}">Trocar</button>`}</div>
    <small class="muted">${f.marca ? esc(f.marca) + ' · ' : ''}${esc(fonte)}</small>
    <div class="pk-qty">
      <label>Quantidade <input type="number" min="0" max="5000" step="any" inputmode="decimal" value="${String(P.qtd).replace(',', '.')}" data-act="pk-qtd" data-pk="${ctx}"></label>
      <label>Medida <select data-act="pk-med" data-pk="${ctx}">${ms.map((x) => `<option value="${x.id}" ${x.id === P.med ? 'selected' : ''}>${esc(x.nome)}${ehCaseira(x) ? ` (${fmt(x.g)} ${/ml\)/.test(x.nome) ? 'ml' : 'g'})` : ''}</option>`).join('')}</select></label>
    </div>
    <div class="pk-quick">${rapidos.map((v) => `<button type="button" class="${Number(P.qtd) === v ? 'on' : ''}" data-act="pk-qset" data-pk="${ctx}" data-v="${v}">${String(v).replace('.', ',').replace('0,5', '½').replace('1,5', '1½')}${caseira ? '' : ' ' + (m.id === 'ml' ? 'ml' : 'g')}</button>`).join('')}</div>
    <div class="pk-tot" id="pk-tot-${ctx}">${pkTotHtml(P)}</div>
    ${extra}
    <button class="primary wide" data-act="pk-add" data-pk="${ctx}">${esc(botao)}</button>
  </div>`;
}

function pkRefresh(ctx) {
  if (ctx === 'add' && ui.add) { const el = $('#add-results'); if (el) el.innerHTML = addBody(); }
  if (ctx === 'ed' && ui.ed) { const el = $('#ed-results'); if (el) el.innerHTML = editorResults(); }
  if (ctx === 'fd' && ui.fd) { const el = $('#fd-more'); if (el) el.innerHTML = foodsMore(); }
  if (ctx === 'pick' && ui.pick) syncSheet();
}
function pkRefreshAll() { ['add', 'ed', 'fd'].forEach(pkRefresh); }

let pkTimer = null;
function pkQuery(ctx, value) {
  const P = pkState(ctx);
  if (!P) return;
  P.q = value; P.sel = null; P.online = null; P.onlineErr = false; P.loading = false;
  pkRefresh(ctx);
  clearTimeout(pkTimer);
  if (value.trim().length >= 3) pkTimer = setTimeout(() => pkOnline(ctx), 900);
}

function pkOnline(ctx) {
  const P = pkState(ctx);
  const q = (P?.q || '').trim();
  if (!P || q.length < 2 || P.sel) return;
  P.loading = true; P.onlineErr = false; pkRefresh(ctx);
  searchOFF(q, paisAtual()?.off).then((list) => { if (P.q.trim() === q) P.online = list; })
    .catch(() => { if (P.q.trim() === q) P.onlineErr = true; })
    .finally(() => { P.loading = false; if (pkState(ctx) === P && !P.sel) pkRefresh(ctx); });
}

// Guarda o alimento escolhido (da base ou da internet) para aparecer nos recentes e no diário.
function pkFood(food) {
  if (food.id && FOOD_BY_ID[food.id]) return FOOD_BY_ID[food.id];
  return saveFoundFood(food);
}

function pkAdd(ctx) {
  const P = pkState(ctx);
  if (!P?.sel) return;
  const { g, m } = pkGrams(P);
  if (!(g > 0)) { toast('Diga quanto você comeu'); return; }
  const rotulo = rotuloMedida(P.qtd, m);
  const food = pkFood(P.sel);
  if (ctx === 'ed') {
    const item = { foodId: food.id, g, rotulo, qtd: P.qtd, med: P.med };
    if (ui.ed.editIdx != null && ui.ed.items[ui.ed.editIdx]) ui.ed.items[ui.ed.editIdx] = item;
    else ui.ed.items.push(item);
    ui.ed.q = ''; ui.ed.online = null; ui.ed.sel = null; ui.ed.editIdx = null;
    save(state);
    syncSheet();
    setTimeout(() => $('#sheet [data-act=ed-q]')?.focus(), 50);
    return;
  }
  const meal = ctx === 'add' ? (routeParam() || 'extra') : (P.meal || 'extra');
  logFood(food, g, meal, rotulo);
  if (ctx === 'add') { ui.add = null; save(state); toast('Adicionado ao diário'); location.hash = '#hoje'; return; }
  ui.pick = null; ui.sheet = null;
  persist();
  toast('Adicionado ao diário');
}

function pkOpenSheet(food) {
  ui.pick = { meal: 'extra' };
  pkSelect(ui.pick, food);
  ui.sheet = { type: 'pick' };
  syncSheet();
}

function pickSheet() {
  const P = ui.pick;
  if (!P?.sel) return '';
  const meals = `<label>Em qual refeição <select data-act="pk-meal">${mealChoices().map((m) => `<option value="${m.id}" ${m.id === P.meal ? 'selected' : ''}>${esc(m.nome)}</option>`).join('')}</select></label>`;
  return `<div class="sheet-head"><h3>Registrar no diário</h3><button class="icon-x" data-act="sheet-close" aria-label="Fechar">✕</button></div>
    ${pkPanel(P, 'pick', { botao: 'Adicionar ao diário', extra: meals })}`;
}

// Aba Alimentos: além da sua lista, a base brasileira e os produtos com marca.
function foodsMore() {
  const P = ui.fd;
  if (!P || (P.q || '').trim().length < 2) return '';
  return `<h3>Mais alimentos</h3><p class="hint">Tabela brasileira (TACO e IBGE) e produtos com marca. Toque para registrar com a medida que você comeu.</p>${pkResultsHtml(P, 'fd', { vazio: '' })}`;
}

// Janela única (detalhes de alimento, refeição ou o "o que você comeu").
function sheetHtml() {
  const s = ui.sheet;
  if (s.type === 'food') return foodSheet(s.id);
  if (s.type === 'meal') return mealSheet(s.id);
  if (s.type === 'edit' && ui.ed) return editorSheet();
  if (s.type === 'pick') return pickSheet();
  return '';
}

function syncSheet() {
  let d = $('#sheet');
  if (!ui.sheet) { if (d?.open) d.close(); return; }
  if (!d) {
    d = document.createElement('dialog');
    d.id = 'sheet';
    d.className = 'sheet';
    d.addEventListener('click', (ev) => { if (ev.target === d) { ui.sheet = null; d.close(); } });
    d.addEventListener('close', () => { ui.sheet = null; ui.ed = null; ui.pick = null; });
    document.body.appendChild(d);
  }
  const html = sheetHtml();
  if (!html) { ui.sheet = null; if (d.open) d.close(); return; }
  const scroll = d.scrollTop;
  d.innerHTML = html;
  if (!d.open) d.showModal(); else d.scrollTop = scroll;
}

// ---------- Avaliação ----------
function renderAssessment() {
  const p = state.profile;
  if (!p.sexo || !p.nascimento || !p.altura) {
    return `<section class="card empty"><h2>Antes da avaliação</h2><p>Preencha sexo, data de nascimento e altura no <a href="#perfil">Perfil</a>.</p></section>`;
  }
  const list = sortedAssessments();
  const editing = ui.editing ? state.assessments.find((a) => a.id === ui.editing) : null;
  const last = list[list.length - 1];
  const base = ui.draft || editing || { data: todayStr(), peso: last?.peso || '', altura: p.altura, protocolo: last?.protocolo || 'jp3', dobras: {}, circ: {} };
  const proto = base.protocolo;
  const sites = PROTOCOLS[proto]?.dobras[p.sexo] || [];

  const latest = last ? evaluate(p, last) : null;
  return `
    ${avalGuia(!list.length, sites)}
    ${latest ? renderResults(latest, last) : ''}
    <section class="card">
      <h2>${editing ? 'Editar avaliação' : 'Nova avaliação'}</h2>
      <form data-form="assessment">
        <div class="grid2">
          <label>Data <input name="data" type="date" value="${esc(base.data)}" required></label>
          <label>Peso (kg) <input name="peso" type="number" step="0.1" min="20" max="300" inputmode="decimal" value="${esc(base.peso)}" required></label>
          <label>Altura (cm) <input name="altura" type="number" step="0.5" min="100" max="230" inputmode="decimal" value="${esc(base.altura)}" required></label>
          <label>Protocolo de dobras
            <select name="protocolo" data-act="proto">
              <option value="jp3" ${proto === 'jp3' ? 'selected' : ''}>Jackson-Pollock 3 dobras</option>
              <option value="jp7" ${proto === 'jp7' ? 'selected' : ''}>Jackson-Pollock 7 dobras</option>
              <option value="nenhum" ${proto === 'nenhum' ? 'selected' : ''}>Sem dobras (usar circunferências)</option>
            </select>
          </label>
        </div>
        ${sites.length ? `<fieldset><legend>Dobras cutâneas (mm) <button type="button" class="help" data-act="howto" data-key="dobras" aria-label="Como medir">?</button></legend><div class="grid2">
          ${sites.map((s) => `<label><span class="lab-help">${SKINFOLDS[s]} <button type="button" class="help" data-act="howto" data-key="d_${s}" aria-label="Como medir">?</button></span><input name="dobra_${s}" type="number" step="0.5" min="1" max="80" inputmode="decimal" value="${esc(base.dobras?.[s] ?? '')}" required></label>`).join('')}
        </div></fieldset>` : '<p class="hint">Sem dobras, o % de gordura é estimado pelo pescoço, cintura e quadril.</p>'}
        <fieldset><legend>Circunferências (cm) <button type="button" class="help" data-act="howto" data-key="circ" aria-label="Como medir">?</button></legend><div class="grid2">
          ${Object.entries(CIRCUMFERENCES).map(([k, l]) => `<label><span class="lab-help">${l} <button type="button" class="help" data-act="howto" data-key="${k}" aria-label="Como medir">?</button></span><input name="circ_${k}" type="number" step="0.5" min="10" max="250" inputmode="decimal" value="${esc(base.circ?.[k] ?? '')}"></label>`).join('')}
        </div></fieldset>
        <div class="row"><button class="primary">${editing ? 'Salvar alterações' : 'Salvar avaliação'}</button>${editing ? '<button type="button" data-act="edit-cancel">Cancelar</button>' : ''}</div>
      </form>
    </section>
    ${renderFotosEvolucao()}
    ${list.length ? `<section class="card"><h2>Histórico</h2><ul class="history">
      ${[...list].reverse().map((a) => {
        const r = evaluate(p, a);
        return `<li><span>${dateBR(a.data)}</span><span>${fmt(a.peso, 1)} kg</span><span>${r.percGordura != null ? fmt(r.percGordura, 1) + '% gord.' : '–'}</span>
          <span class="row"><button class="link" data-act="edit" data-id="${a.id}">Editar</button><button class="link danger" data-act="del-assess" data-id="${a.id}">Apagar</button></span></li>`;
      }).join('')}
    </ul></section>` : ''}`;
}

// Guia da avaliação: para que serve, o que comprar e por que mais dados = plano mais seu.
function avalGuia(aberto, sites) {
  return `<details class="card aval-guia" ${aberto ? 'open' : ''}>
    <summary><strong>📘 Entenda a avaliação</strong><small>O que é cada medida, o que comprar e por que vale a pena</small></summary>
    <p>Quanto mais informações o app tem, mais personalizado fica o seu plano. Mas comece com o que tiver: dá para usar só a balança.</p>
    <h3>O que cada nível destrava</h3>
    <ol class="ag-niveis">${NIVEIS.map((n) => `<li><b>${n.emoji} ${esc(n.nome)}</b><span>${esc(n.destrava)}</span></li>`).join('')}</ol>
    <h3>O que comprar</h3>
    <ul class="ag-compras">${COMPRAS.map((c) => `<li><b>${c.emoji} ${esc(c.nome)}</b> <small>${esc(c.preco)}</small><span>${esc(c.dica)}</span></li>`).join('')}</ul>
    <h3>O que são as dobras</h3>
    <p class="hint">${esc(DOBRAS_O_QUE.intro)}</p>
    <ul class="ag-lista">${Object.entries(DOBRAS_O_QUE.itens).map(([k, t]) => `<li><b>${SKINFOLDS[k]}</b> ${esc(t)}${sites.includes(k) ? ' <small class="ag-tag">nesta avaliação</small>' : ''}</li>`).join('')}</ul>
    <p class="hint">O protocolo de 3 dobras é mais rápido; o de 7 é um pouco mais preciso. Toque no <b>?</b> ao lado de cada medida para ver onde e como medir.</p>
    <h3>E as circunferências?</h3>
    <ul class="ag-lista">${Object.entries(CIRC_O_QUE).map(([k, t]) => `<li><b>${CIRCUMFERENCES[k]}</b> ${esc(t)}</li>`).join('')}</ul>
    <h3>Para medir certo</h3>
    <ul class="ag-lista">${DICAS_MEDIR.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>
  </details>`;
}

// Janela "como medir" (dobras e circunferências), com desenho do ponto.
function openHowto(key) {
  let d = $('#howto-dlg');
  if (!d) {
    d = document.createElement('dialog');
    d.id = 'howto-dlg';
    d.className = 'howto-dlg';
    d.addEventListener('click', (ev) => { if (ev.target === d) d.close(); });
    document.body.appendChild(d);
  }
  d.innerHTML = `<div class="howto-body">${howtoHtml(key, esc)}</div><button class="primary" data-act="howto-close">Entendi</button>`;
  if (!d.open) d.showModal();
  const host = d.querySelector('.ht-3d');
  if (host) mountBody3D(host, { sexo: state.profile.sexo || 'F', guide: key });
}

// Peso-meta: quanto falta e em quanto tempo no ritmo do plano de hoje.
function metaResumo(p = state.profile) {
  if (!(p.pesoMeta > 0)) return '';
  const ev = currentEvaluation();
  const peso = currentWeight() || ev?.peso;
  if (!ev || !peso) return `<p class="hint meta-peso">🎯 Meta: ${fmt(p.pesoMeta, 1)} kg. Faça a avaliação para ver em quanto tempo chega.</p>`;
  const r = previsaoMeta({ peso, meta: Number(p.pesoMeta), altura: ev.altura, kcalDia: targetsFor(ev, 'normal').kcal, gasto: ev.get });
  if (!r) return '';
  const kg = fmt(Math.abs(r.falta), 1);
  let txt = r.chegou ? `🎯 Você chegou na meta de ${fmt(p.pesoMeta, 1)} kg! Que tal marcar "Manter o peso"?`
    : `🎯 Meta: ${fmt(p.pesoMeta, 1)} kg. ${r.falta < 0 ? 'Faltam perder' : 'Faltam ganhar'} ${kg} kg.`;
  if (r.semanas) txt += ` No ritmo do plano (cerca de ${fmt(Math.abs(r.kgSemana), 1)} kg por semana), umas ${r.semanas} semanas${r.semanas > 8 ? ` (≈ ${Math.round(r.semanas / 4.3)} meses)` : ''}. O ritmo real varia e o app ajusta pelo seu peso.`;
  // Emagrecer + ganhar massa vai mais devagar: mostra a diferença para ela decidir.
  if (r.semanas && p.objetivo === 'recompor') {
    const r2 = previsaoMeta({ peso, meta: Number(p.pesoMeta), altura: ev.altura, kcalDia: dailyTargets(ev, 'perder').kcal, gasto: ev.get });
    if (r2?.semanas) txt += ` Com o foco em ganhar massa o déficit é menor, para não perder músculo. Só com "Emagrecer", seriam umas ${r2.semanas} semanas.`;
  }
  return `<p class="hint meta-peso">${txt}</p>${r.avisos.map((x) => `<p class="hint aviso">⚠️ ${esc(x)}</p>`).join('')}`;
}

function renderResults(r, a) {
  const goal = GOALS[state.profile.objetivo] || GOALS.manter;
  const t = dailyTargets(r, state.profile.objetivo);
  const tile = (label, value, sub = '') => `<div class="tile"><small>${label}</small><strong>${value}</strong>${sub ? `<small>${sub}</small>` : ''}</div>`;
  return `<section class="card">
    <h2>Resultado de ${dateBR(a.data)}</h2>
    <div class="tiles">
      ${tile('% de gordura', r.percGordura != null ? fmt(r.percGordura, 1) + '%' : '–', r.metodoGordura || 'Informe dobras ou pescoço e cintura')}
      ${tile('Massa magra', r.massaMagra ? fmt(r.massaMagra, 1) + ' kg' : '–')}
      ${tile('Massa gorda', r.massaGorda ? fmt(r.massaGorda, 1) + ' kg' : '–')}
      ${tile('IMC', fmt(r.imc, 1), r.imcClasse)}
      ${tile('Metabolismo basal', fmt(r.tmb) + ' kcal', r.metodoTmb)}
      ${tile('Gasto total do dia', fmt(r.get) + ' kcal', `fator de atividade ${fmt(r.fatorAtividade, 3)}`)}
      ${r.rcq ? tile('Cintura/quadril', fmt(r.rcq, 2)) : ''}
      ${r.rce ? tile('Cintura/altura', fmt(r.rce, 2), r.rce < 0.5 ? 'abaixo de 0,5' : 'acima de 0,5') : ''}
    </div>
    <p class="goal">Meta (${goal.nome.toLowerCase()}): <strong>${fmt(t.kcal)} kcal</strong> · proteína ${fmt(t.p)} g · carboidrato ${fmt(t.c)} g · gordura ${fmt(t.f)} g</p>
    ${metaResumo()}
  </section>`;
}

// ---------- Evolução ----------
function renderConstancy(weights, fats) {
  const today = todayStr();
  const year = today.slice(0, 4);
  const weeks = new Set(state.checkins.map((c) => isoWeek(c.data)));
  const streak = weekStreak(state.checkins, today);
  const nowW = Number(isoWeek(today).split('-W')[1]);
  const dots = Array.from({ length: 52 }, (_, i) => {
    const k = `${year}-W${String(i + 1).padStart(2, '0')}`;
    return `<span class="dot ${weeks.has(k) ? 'on' : ''} ${i + 1 === nowW ? 'now' : ''}" title="Semana ${i + 1}"></span>`;
  }).join('');
  const yearCount = [...weeks].filter((k) => k.startsWith(year)).length;
  const goal = waterGoal(currentWeight());
  const ach = achievements({ checkins: state.checkins, weights, days: state.days, waterGoalMl: goal, today });

  const months = [...new Set([today.slice(0, 7), ...Object.keys(state.days).map((d) => d.slice(0, 7)), ...state.checkins.map((c) => c.data.slice(0, 7))])].sort().reverse();
  const month = ui.month && months.includes(ui.month) ? ui.month : months[0];
  const r = monthReport({ month, checkins: state.checkins, days: state.days, weights, fats, waterGoalMl: goal });
  const monthName = (m) => { const t = new Date(m + '-15T12:00:00').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }); return t[0].toUpperCase() + t.slice(1); };
  const signed = (v, d, u) => v == null ? '–' : `${v > 0 ? '+' : v < 0 ? '−' : ''}${fmt(Math.abs(v), d)} ${u}`;
  const tile = (label, value, sub = '') => `<div class="tile"><small>${label}</small><strong>${value}</strong>${sub ? `<small>${sub}</small>` : ''}</div>`;

  return `<section class="card">
      <h2>Sua constância</h2>
      <p class="hint">Cada ponto é uma semana de ${year} com check-in. ${streak ? `<strong>${streak} semana${streak > 1 ? 's' : ''} seguida${streak > 1 ? 's' : ''}</strong>.` : 'Faça o check-in desta semana para começar a sequência.'} ${yearCount} de 52 no ano.</p>
      <div class="weeks">${dots}</div>
      <h3 class="mt">Conquistas</h3>
      <ul class="ach">${ach.map((a) => `<li class="${a.ok ? 'ok' : ''}"><span>${a.emoji}</span>${esc(a.nome)}</li>`).join('')}</ul>
    </section>
    <section class="card">
      <div class="rep-head"><h2>Relatório do mês</h2>
        <select data-act="month" aria-label="Mês">${months.map((m) => `<option value="${m}" ${m === month ? 'selected' : ''}>${monthName(m)}</option>`).join('')}</select></div>
      <div class="tiles">
        ${tile('Check-ins', fmt(r.checkins), r.adesao != null ? `nota média do plano ${fmt(r.adesao, 1)} de 10` : '')}
        ${tile('Peso no mês', signed(r.pesoVar, 1, 'kg'), r.pesoAtual ? `atual ${fmt(r.pesoAtual, 1)} kg` : '')}
        ${tile('% de gordura', signed(r.gorduraVar, 1, 'p.p.'))}
        ${tile('Refeições feitas', fmt(r.refeicoesFeitas), `${r.diasRegistrados} dias com registro`)}
        ${tile('Água', r.agua ? fmt(r.agua / 1000, 1) + ' L/dia' : '–', `${r.diasAgua} dias na meta`)}
        ${tile('Sono / estresse', `${r.sono ? fmt(r.sono, 1) : '–'} / ${r.estresse ? fmt(r.estresse, 1) : '–'}`, 'média de 1 a 5')}
        ${tile('Fora do plano', fmt(r.extras), 'lançamentos')}
      </div>
    </section>`;
}


function renderWeek(wk) {
  const tile = (label, big, small) => `<div class="tile"><small>${label}</small><strong>${big}</strong><small>${small}</small></div>`;
  return `<p class="hint">Sua semana até agora (${dateBR(wk.inicio)} a ${dateBR(wk.fim)}), calculada pelo que você marcou no app:</p>
    <div class="tiles week-tiles">
      ${tile('🍽️ Plano', wk.pct != null ? `${wk.pct}%` : '–', `${wk.seguidas} de ${wk.previstas} refeições`)}
      ${tile('💧 Água', `${wk.aguaOk}/${wk.dias}`, 'dias na meta')}
      ${tile('🏃 Exercício', `${wk.exercicio}`, wk.exercicio === 1 ? 'dia' : 'dias')}
    </div>`;
}

function bodyMapPair() {
  const list = sortedAssessments();
  if (!list.length) return {};
  const cur = list.find((a) => a.id === ui.mapCur) || list[list.length - 1];
  const before = list.filter((a) => a.data < cur.data || (a.data === cur.data && list.indexOf(a) < list.indexOf(cur)));
  const refMode = ui.mapRef || 'anterior';
  let ref = null;
  if (before.length) ref = refMode === 'primeira' ? before[0] : before.find((a) => a.id === refMode) || before[before.length - 1];
  return { list, cur, ref, before };
}

function renderBodyMap() {
  const { list, cur, ref, before } = bodyMapPair();
  if (!cur) return '';
  const mode = ui.mapMode || 'circ';
  const regions = compareRegions(ref, cur, mode);
  const comp = ref ? compositionDelta(evaluate(state.profile, ref), evaluate(state.profile, cur)) : null;
  const evCur = evaluate(state.profile, cur);
  const tile = (label, val, d, unit, dec = 1, goodDown = true) => {
    const cls = d == null || Math.abs(d) < 0.05 ? '' : (d < 0) === goodDown ? 'good' : 'bad';
    return `<div class="tile"><small>${label}</small><strong>${val == null ? '–' : `${fmt(val, dec)} ${unit}`}</strong>${d != null ? `<small class="delta ${cls}">${d > 0 ? '+' : d < 0 ? '−' : '±'}${fmt(Math.abs(d), dec)} ${unit}</small>` : ''}</div>`;
  };
  const to3d = (rs, pre = '') => rs.map((r) => ({ key: pre + r.key, nome: r.nome, agora: r.valor, antes: r.delta != null ? Math.round((r.valor - r.delta) * 10) / 10 : null, delta: r.delta, tom: r.tom }));
  ui.body3d = regions.length ? {
    sexo: state.profile.sexo === 'M' ? 'M' : 'F',
    regions: to3d(regions, mode === 'dobras' ? 'd_' : ''),
    shape: mode === 'dobras' ? to3d(compareRegions(ref, cur, 'circ')) : null,
    unit: mode === 'dobras' ? 'mm' : 'cm',
    refLabel: ref ? dateBR(ref.data) : '', curLabel: dateBR(cur.data),
  } : null;
  const refSel = ui.mapRef && ui.mapRef !== 'anterior' && ui.mapRef !== 'primeira' ? ui.mapRef : (ref?.id || '');
  return `<section class="card bodymap-card">
    <h2>Mapa do corpo</h2>
    ${list.length > 1 ? `<div class="grid2 map-pick">
      <label>Avaliação atual<select data-act="map-cur">${[...list].reverse().map((a) => `<option value="${a.id}" ${a.id === cur.id ? 'selected' : ''}>${dateBR(a.data)}</option>`).join('')}</select></label>
      <label>Comparar com<select data-act="map-ref">${before.length ? [...before].reverse().map((a) => `<option value="${a.id}" ${a.id === refSel ? 'selected' : ''}>${dateBR(a.data)}</option>`).join('') : '<option>sem avaliação anterior</option>'}</select></label>
    </div>` : ''}
    <p class="hint">${ref ? `Avaliação de ${dateBR(cur.data)} comparada com ${dateBR(ref.data)}.` : `Avaliação de ${dateBR(cur.data)}. ${list.length > 1 ? '' : 'Na próxima avaliação aparecem as diferenças.'}`}</p>

    <div class="seg two" role="group" aria-label="O que mostrar">
      <button class="${mode === 'circ' ? 'on' : ''}" data-act="map-mode" data-v="circ">Medidas (cm)</button>
      <button class="${mode === 'dobras' ? 'on' : ''}" data-act="map-mode" data-v="dobras">Dobras (mm)</button>
    </div>
    ${!regions.length ? `<p class="muted">Esta avaliação não tem ${mode === 'dobras' ? 'dobras' : 'medidas'} registradas.</p>` : '<div id="body3d" class="body3d"></div>'}
    ${regions.length && ref ? `<p class="hint legend"><span class="bm-key bom"></span> melhorou <span class="bm-key atencao"></span> piorou <span class="bm-key neutro"></span> pode ser músculo <span class="bm-key igual"></span> igual</p>` : ''}
    ${regions.length ? `<p class="hint">${mode === 'dobras' ? 'Os pontos mostram onde cada dobra é medida; gire o boneco para ver as das costas. ' : ''}O boneco muda de forma conforme as suas medidas. É uma ilustração: não mostra ganho de músculo nem composição corporal.</p>` : ''}
    ${mode === 'dobras' && comp?.somaDobras != null ? `<p class="hint">Soma das dobras: ${fmt(evCur.somaDobras, 1)} mm (${comp.somaDobras > 0 ? '+' : '−'}${fmt(Math.abs(comp.somaDobras), 1)} mm).</p>` : ''}
  </section>`;
}

// Relatório em PDF, com a imagem do boneco de frente.
async function bodyMapPdf() {
  const { cur, ref } = bodyMapPair();
  if (!cur) return;
  let img = null;
  const live = activeBody3D();
  if (live) { try { await live.ready; img = live.snapshot(); } catch { img = null; } }
  const evCur = evaluate(state.profile, cur);
  const evRef = ref ? evaluate(state.profile, ref) : null;
  const circ = compareRegions(ref, cur, 'circ');
  const dob = compareRegions(ref, cur, 'dobras');
  const row = (label, a, b, unit, dec = 1) => [label, ...(ref ? [a == null ? '-' : fmt(a, dec)] : []), b == null ? '-' : fmt(b, dec),
    ...(ref ? [a != null && b != null ? `${b - a > 0 ? '+' : b - a < 0 ? '-' : '±'}${fmt(Math.abs(b - a), dec)} ${unit}` : ''] : [])];
  const head = ['', ...(ref ? [dateBR(ref.data)] : []), dateBR(cur.data), ...(ref ? ['Variação'] : [])];
  const regRows = (rs) => rs.map((r) => row(r.nome, r.delta != null ? r.valor - r.delta : null, r.valor, r.unidade));
  await gerarPdf(`relatorio-antropometria-${cur.data}.pdf`, async (w) => {
    w.h1('Relatório de antropometria');
    w.p(`${state.profile.nome ? state.profile.nome + ' · ' : ''}${ref ? `${dateBR(ref.data)} a ${dateBR(cur.data)}` : dateBR(cur.data)}`, { size: 9.5 });
    w.space(3);
    const top = w.y;
    let col = { x: w.M, w: w.largura };
    if (img) {
      const iw = w.largura * 0.36;
      const dims = await new Promise((res) => { const im = new Image(); im.onload = () => res([im.width, im.height]); im.onerror = () => res([3, 4]); im.src = img; });
      const ih = iw * dims[1] / dims[0];
      w.doc.setFillColor(36, 32, 44); w.doc.roundedRect(w.M, top, iw, ih, 3, 3, 'F');
      w.doc.addImage(img, 'PNG', w.M, top, iw, ih);
      col = { x: w.M + iw + 6, w: w.largura - iw - 6 };
      w.imgBottom = top + ih;
    }
    const sec = (t) => { w.doc.setFont('helvetica', 'bold'); w.doc.setFontSize(12); w.doc.setTextColor(66, 10, 51); w.doc.text(t, col.x, w.y + 4); w.y += 7; };
    sec('Composição');
    w.table(head, [row('Peso', evRef?.peso, evCur.peso, 'kg'), row('% gordura', evRef?.percGordura, evCur.percGordura, '%'),
      row('Massa gorda', evRef?.massaGorda, evCur.massaGorda, 'kg'), row('Massa magra', evRef?.massaMagra, evCur.massaMagra, 'kg')], col);
    if (circ.length) { sec('Medidas (cm)'); w.table(head, regRows(circ), col); }
    if (dob.length) { sec('Dobras (mm)'); w.table(head, regRows(dob), col); }
    if (w.imgBottom && w.y < w.imgBottom) w.y = w.imgBottom;
    w.foot(`Gerado pelo app Nutri de Bolso em ${dateBR(todayStr())}. A figura é ilustrativa.`);
  });
}

function lembreteCard(compact = false) {
  const L = state.lembretes?.checkin || {};
  const perm = permissionState();
  const set = L.dia !== undefined && L.dia !== '';
  if (compact) {
    return `<section class="card callout"><strong>Quando você quer fazer o check-in?</strong>
      <p class="hint">Escolha o dia e a hora da semana, e o app te lembra. Leva 1 minuto: peso, energia, fome e sono.</p>
      <div class="row"><a class="button primary" href="#evolucao">Escolher dia e hora</a><button data-act="lembrete-depois">Agora não</button></div></section>`;
  }
  return `<section class="card">
    <h3>⏰ Dia do check-in</h3>
    <form data-form="lembrete" class="grid2">
      <label>Dia da semana <select name="dia" required>
        <option value="" ${!set ? 'selected' : ''} disabled>Escolha</option>
        ${DIAS.map((d, i) => `<option value="${i}" ${set && Number(L.dia) === i ? 'selected' : ''}>${d}</option>`).join('')}
      </select></label>
      <label>Hora <input name="hora" type="time" value="${esc(L.hora || '08:00')}" required></label>
      <label class="switch-row span2"><span>Me mandar lembrete</span><input type="checkbox" class="switch" name="ativo" ${L.ativo !== false ? 'checked' : ''}></label>
      <button class="primary span2">${set ? 'Salvar' : 'Combinar'}</button>
    </form>
    ${set ? `<p class="hint">Combinado: <strong>${descLembrete(L)}</strong>${L.ativo === false ? ' (sem lembrete)' : ''}.</p>` : ''}
    ${set && L.ativo !== false ? ({
      denied: '<p class="hint">As notificações estão bloqueadas para o app. Libere nas configurações do celular (Notificações) para receber o lembrete.</p>',
      'sem-suporte': '<p class="hint">Este navegador não mostra notificações. O lembrete aparece aqui dentro do app, na tela Hoje.</p>',
      default: '<p class="hint">Falta permitir as notificações. <button class="link" data-act="lembrete-perm">Permitir agora</button></p>',
      granted: '<p class="hint">No navegador o aviso chega quando o Chrome acorda o app (pode atrasar um pouco). No app Android ele chega na hora certa. Também aparece um aviso na tela Hoje.</p>',
      app: '<p class="hint">Lembrete agendado no celular. 👍</p>',
    }[perm] || '') : ''}
  </section>`;
}

function renderProgress() {
  const p = state.profile;
  const assess = sortedAssessments().map((a) => ({ a, r: evaluate(p, a) }));
  const checks = [...state.checkins].sort((x, y) => x.data.localeCompare(y.data));
  const weight = [...assess.map(({ a }) => ({ x: a.data, y: Number(a.peso) })), ...checks.filter((c) => c.peso).map((c) => ({ x: c.data, y: Number(c.peso) }))]
    .sort((a, b) => a.x.localeCompare(b.x));
  const fat = assess.filter(({ r }) => r.percGordura != null).map(({ a, r }) => ({ x: a.data, y: r.percGordura }));
  const lean = assess.filter(({ r }) => r.massaMagra).map(({ a, r }) => ({ x: a.data, y: r.massaMagra }));
  const waist = assess.filter(({ a }) => a.circ?.cintura).map(({ a }) => ({ x: a.data, y: Number(a.circ.cintura) }));
  const chart = (title, pts, unit, d) => `<section class="card"><h3>${title}</h3>${pts.length >= 2 ? lineChart(pts, unit, d) : `<p class="muted">${pts.length ? `Último: ${fmt(pts[0].y, d)} ${unit}. ` : ''}O gráfico aparece a partir de 2 registros.</p>`}</section>`;
  const wk = currentWeek();
  const notas = notasSemana({ days: state.days, wk });
  const scale = (name, label, dica, um, dez) => {
    const auto = notas[name];
    return `<div class="nota"><div class="nota-top"><label for="ck-${name}">${label}</label><button type="button" class="nota-q" data-act="nota-q" aria-label="O que significa a nota de ${label}" aria-expanded="false">?</button></div>
      <select id="ck-${name}" name="${name}">${Array.from({ length: 10 }, (_, i) => i + 1).map((n) => `<option ${n === (auto ?? 5) ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <p class="nota-info" hidden><b>1</b> ${um}<br><b>10</b> ${dez}<br><small>${auto != null ? `Calculada: ${auto}. ${dica}` : 'Sem registros na semana: escolha você.'}</small></p></div>`;
  };

  return `
    ${lembreteCard()}
    <section class="card">
      <h2>Check-in semanal</h2>
      ${renderWeek(wk)}
      <form data-form="checkin">
        <div class="grid2">
          <label>Data <input name="data" type="date" value="${todayStr()}" required></label>
          <label>Peso (kg) <input name="peso" type="number" step="0.1" min="20" max="300" inputmode="decimal" required></label>
        </div>
        ${cicloDe(todayStr())?.pesoOscila ? '<p class="hint">🌙 Nesta fase do ciclo o corpo retém líquido: o peso pode subir 1 a 2 kg e voltar depois. Não é gordura.</p>' : ''}
        <p class="hint">Notas de 1 a 10, já calculadas pelo que você registrou no app nesta semana. <b>Em todas, 1 é a semana mais difícil e 10 a melhor.</b> Se achar que não combina, mude. Toque no <b>?</b> para ver o que cada nota quer dizer.</p>
        <div class="grid2 notas">
          ${scale('adesao', 'Segui o plano', 'Pelas refeições marcadas.', 'quase nada do plano', 'segui tudo')}
          ${scale('agua', 'Água', 'Pelos dias na meta.', 'bebi bem pouco', 'bati a meta todo dia')}
          ${scale('exercicio', 'Exercício', 'Pelos treinos e passos.', 'nenhum treino', 'treinei 4 dias ou mais')}
          ${scale('sono', 'Sono', 'Pelo sono registrado.', 'dormi muito mal', 'dormi bem, 7 h ou mais')}
          ${scale('estresse', 'Calma', 'Pelo estresse registrado.', 'muito estresse', 'semana tranquila')}
          ${scale('energia', 'Energia', 'Pelo sono, estresse e treinos.', 'sem energia', 'cheia de disposição')}
          ${scale('fome', 'Controle da fome', 'Pelos deslizes e vontades.', 'fome o tempo todo, muitos beliscos', 'fome tranquila, sem exageros')}
        </div>
        <label>Observações <textarea name="obs" rows="2" placeholder="Como foi a semana?"></textarea></label>
        <button class="primary">Salvar check-in</button>
      </form>
    </section>
    ${renderConstancy(weight, fat)}
    ${chart('Cintura', waist, 'cm', 1)}
    ${checks.length ? `<section class="card"><h2>Check-ins</h2><ul class="history">
      ${[...checks].reverse().map((c) => `<li><span>${dateBR(c.data)}</span><span>${fmt(c.peso, 1)} kg</span><span>${c.adesao != null ? `plano ${nota10(c, 'adesao')} · energia ${nota10(c, 'energia') ?? '–'} · fome ${nota10(c, 'fome') ?? '–'} · sono ${nota10(c, 'sono') ?? '–'}${c.escala === 10 ? ` · água ${c.agua} · exercício ${c.exercicio} · calma ${c.estresse}` : ''} <small>(de 10)</small>` : 'só peso'}${c.semana ? `<br><small>refeições ${c.semana.seguidas}/${c.semana.previstas}${c.semana.pct != null ? ` (${c.semana.pct}%)` : ''} · água ${c.semana.aguaOk}/${c.semana.dias} dias · exercício ${c.semana.exercicio} ${c.semana.exercicio === 1 ? 'dia' : 'dias'}</small>` : ''}</span>
        <span><button class="link danger" data-act="del-check" data-id="${c.id}">Apagar</button></span>${c.obs ? `<p class="obs">${esc(c.obs)}</p>` : ''}</li>`).join('')}
    </ul></section>` : ''}`;
}


// ---------- Fotos de evolução (frente, lado, costas) ----------
const POSES = [['frente', 'Frente'], ['lado', 'Lado'], ['costas', 'Costas']];
function fotosCorpo(pose) { return (state.fotosCorpo || []).filter((f) => f.pose === pose).sort((a, b) => a.data.localeCompare(b.data) || a.id.localeCompare(b.id)); }
function renderFotosEvolucao() {
  const total = (state.fotosCorpo || []).length;
  const pose = ui.fotoPose || 'frente';
  const fs = fotosCorpo(pose);
  const first = fs[0], last = fs[fs.length - 1];
  const dias = first && last && first !== last ? Math.round((new Date(last.data) - new Date(first.data)) / 864e5) : 0;
  const thumb = (f, label) => f ? `<figure><button class="fe-img" data-act="fe-view" data-id="${f.id}" aria-label="Ver foto"><img src="${f.img}" alt="${label}"></button><figcaption>${label} · ${dateBR(f.data)}</figcaption></figure>` : `<figure class="fe-vazio"><span>📷</span><figcaption>${label}</figcaption></figure>`;
  return `<section class="card fotos-ev">
    <div class="row-between"><h2>📸 Fotos de evolução</h2>${total ? `<small>${total} foto${total > 1 ? 's' : ''}</small>` : ''}</div>
    <p class="hint">Uma vez por mês, junto com as medidas: fotos de frente, de lado e de costas. O app guarda as primeiras e compara com a mais recente. Às vezes a balança empaca, mas a foto mostra a mudança.</p>
    <div class="subnav fe-poses" role="tablist">${POSES.map(([k, l]) => `<a role="tab" href="javascript:void 0" data-act="fe-pose" data-v="${k}" class="${k === pose ? 'on' : ''}">${l}${fotosCorpo(k).length ? ` (${fotosCorpo(k).length})` : ''}</a>`).join('')}</div>
    ${fs.length ? `<div class="fe-comp">${thumb(first, 'Primeira')}${fs.length > 1 ? thumb(last, 'Última') : thumb(null, 'Próxima')}</div>
      ${dias ? `<p class="hint center">${dias} dias de diferença entre as fotos.</p>` : `<p class="hint center">Na próxima foto de ${POSES.find((p) => p[0] === pose)[1].toLowerCase()}, as duas aparecem lado a lado.</p>`}` : ''}
    <div class="row">${POSES.map(([k, l]) => `<label class="button ${k === pose ? 'primary' : ''} file-btn">📷 ${l}<input type="file" accept="image/*" data-act="fe-add" data-pose="${k}" hidden></label>`).join('')}</div>
    <p class="hint">Dica: mesma luz, mesmo lugar, mesma roupa (biquíni, top ou roupa justa) e o celular na mesma altura. As fotos ficam só no seu aparelho (e no backup).</p>
    ${fs.length > 2 ? `<details class="ciclo-hist"><summary>Todas as fotos de ${POSES.find((p) => p[0] === pose)[1].toLowerCase()} (${fs.length})</summary><div class="fe-todas">${fs.map((f) => `<button class="fe-img" data-act="fe-view" data-id="${f.id}"><img src="${f.img}" alt=""><small>${dateBR(f.data).slice(0, 5)}</small></button>`).join('')}</div></details>` : ''}
  </section>`;
}
function verFotoCorpo(id) {
  const f = (state.fotosCorpo || []).find((x) => x.id === id);
  if (!f) return;
  const fs = fotosCorpo(f.pose);
  const first = fs[0];
  document.getElementById('photo-view')?.remove();
  const el = document.createElement('div');
  el.id = 'photo-view';
  el.innerHTML = `<div class="pv-box">${first && first.id !== f.id ? `<div class="fe-comp grande"><figure><img src="${first.img}" alt="Primeira"><figcaption>Primeira · ${dateBR(first.data)}</figcaption></figure><figure><img src="${f.img}" alt="Esta"><figcaption>${dateBR(f.data)}</figcaption></figure></div>` : `<img src="${f.img}" alt="Foto de evolução"><p>${POSES.find((p) => p[0] === f.pose)[1]} · ${dateBR(f.data)}</p>`}
    <div class="row"><button data-act="photo-close" class="primary">Fechar</button><button data-act="fe-del" data-id="${f.id}" class="danger">Apagar foto</button></div></div>`;
  el.addEventListener('click', (e) => { if (e.target === el) el.remove(); });
  document.body.appendChild(el);
}

// ---------- Corpo: resumo completo da avaliação (no estilo do site de referência) ----------
const ARROW = (d, goodDown, neutral = false, dec = 1, unit = '') => {
  if (d == null) return '';
  if (Math.abs(d) < 0.05) return '<span class="dl igual">igual</span>';
  const cls = neutral ? 'neutro' : (d < 0) === goodDown ? 'bom' : 'atencao';
  return `<span class="dl ${cls}">${d > 0 ? '▲' : '▼'} ${d > 0 ? '+' : '−'}${fmt(Math.abs(d), dec)}${unit ? ' ' + unit : ''}</span>`;
};

function seusNumeros(cur, ref) {
  const a = evaluate(state.profile, cur), b = ref ? evaluate(state.profile, ref) : null;
  const rows = [
    ['⚖️', 'Peso', a.peso, b?.peso, 'kg', true],
    ['💪', 'Massa magra', a.massaMagra, b?.massaMagra, 'kg', false],
    ['🔥', '% de gordura', a.percGordura, b?.percGordura, '%', true],
    ['📏', 'Cintura', num(cur.circ?.cintura), num(ref?.circ?.cintura), 'cm', true],
  ].filter((r) => r[2] != null);
  return `<section class="card nums">
    <div class="row-between"><div><h2>Seus números</h2><small class="muted">${ref ? `comparado com ${dateBR(ref.data)}` : `avaliação de ${dateBR(cur.data)}`}</small></div></div>
    <div class="nums-head"><span></span><span>${ref ? 'ANTES' : ''}</span><span>AGORA</span></div>
    ${rows.map(([ico, l, now, before, u, down]) => `<div class="nums-row">
      <span class="nums-l"><span class="nums-ico">${ico}</span>${l}</span>
      <span class="nums-b">${before != null ? `${fmt(before, 1)}<small>${u}</small>` : ''}</span>
      <span class="nums-a"><b>${fmt(now, 1)}</b><small>${u}</small>${before != null ? ARROW(now - before, down) : ''}</span>
    </div>`).join('')}
  </section>`;
}

function radarDobras(cur, ref) {
  const keys = Object.keys(SKINFOLDS).filter((k) => num(cur.dobras?.[k]));
  if (keys.length < 3) return '';
  const vals = keys.map((k) => num(cur.dobras[k]));
  const prev = keys.map((k) => num(ref?.dobras?.[k]));
  const max = Math.max(...vals, ...prev.filter(Boolean)) * 1.15;
  const C = 160, R = 105, n = keys.length;
  const pt = (i, v) => { const t = -Math.PI / 2 + (i / n) * Math.PI * 2; return [C + Math.cos(t) * R * v / max, C + Math.sin(t) * R * v / max]; };
  const poly = (arr) => arr.map((v, i) => pt(i, v || 0).map((x) => x.toFixed(1)).join(',')).join(' ');
  const rings = [0.25, 0.5, 0.75, 1].map((f) => `<polygon class="rd-ring" points="${keys.map((_, i) => pt(i, max * f).join(',')).join(' ')}"/>`).join('');
  const spokes = keys.map((_, i) => { const [x, y] = pt(i, max); return `<line class="rd-ring" x1="${C}" y1="${C}" x2="${x}" y2="${y}"/>`; }).join('');
  const labels = keys.map((k, i) => {
    const [x, y] = pt(i, max * 1.32);
    const d = prev[i] ? vals[i] - prev[i] : null;
    const cls = d == null || Math.abs(d) < 0.05 ? '' : d < 0 ? 'bom' : 'atencao';
    return `<text x="${x}" y="${y - 4}" text-anchor="middle" class="rd-name">${SKINFOLDS[k]}</text><text x="${x}" y="${y + 11}" text-anchor="middle" class="rd-val">${fmt(vals[i], 1)}${d != null && Math.abs(d) >= 0.05 ? ` <tspan class="rd-d ${cls}">${d > 0 ? '+' : '−'}${fmt(Math.abs(d), 1)}</tspan>` : ''}</text>`;
  }).join('');
  const soma = vals.reduce((s, v) => s + v, 0);
  const somaAnt = prev.every(Boolean) ? prev.reduce((s, v) => s + v, 0) : null;
  return `<section class="card">
    <div class="row-between"><h2>Dobras cutâneas</h2><span class="muted">Soma <b>${fmt(soma, 1)} mm</b> ${somaAnt != null ? ARROW(soma - somaAnt, true, false, 1, 'mm') : ''}</span></div>
    <svg class="radar" viewBox="-40 -10 400 340" role="img" aria-label="Dobras cutâneas">
      ${rings}${spokes}
      ${prev.every(Boolean) ? `<polygon class="rd-prev" points="${poly(prev)}"/>` : ''}
      <polygon class="rd-now" points="${poly(vals)}"/>
      ${vals.map((v, i) => { const [x, y] = pt(i, v); return `<circle class="rd-dot" cx="${x}" cy="${y}" r="4"/>`; }).join('')}
      ${labels}
    </svg>
    <p class="legend center"><span class="lg now"></span> Agora ${prev.every(Boolean) ? '<span class="lg prev"></span> Anterior' : ''}</p>
  </section>`;
}

function barrasCirc(cur, ref) {
  const regs = compareRegions(ref, cur, 'circ');
  if (!regs.length) return '';
  const maxD = Math.max(1, ...regs.map((r) => Math.abs(r.delta || 0)));
  return `<section class="card">
    <div class="row-between"><h2>Circunferências</h2>${ref ? '<span class="legend"><span class="lg prev"></span> Anterior <span class="lg dotnow"></span> Agora</span>' : ''}</div>
    ${regs.map((r) => {
      const d = r.delta || 0;
      const w = Math.abs(d) / maxD * 48;
      const left = d < 0 ? 50 - w : 50;
      return `<div class="cb-row ${r.tom}">
        <div class="row-between"><span>${r.nome}</span><span><b>${fmt(r.valor, 1)} cm</b> ${r.delta != null ? ARROW(r.delta, true, r.tom === 'neutro') : ''}</span></div>
        ${ref && r.delta != null ? `<div class="cb-track"><span class="cb-mid"></span><span class="cb-bar" style="left:${left}%;width:${w}%"></span><span class="cb-dot" style="left:${d < 0 ? left : left + w}%"></span></div>` : ''}
      </div>`;
    }).join('')}
  </section>`;
}

function faixa(v, cortes) { for (const [lim, nome, cls] of cortes) if (v < lim) return [nome, cls]; const l = cortes[cortes.length - 1]; return [l[3], l[4]]; }

function indicadoresSaude(cur, ref) {
  const a = evaluate(state.profile, cur), b = ref ? evaluate(state.profile, ref) : null;
  const F = state.profile.sexo !== 'M';
  const cmb = (x) => (num(x.circ?.braco) && num(x.dobras?.triceps) ? num(x.circ.braco) - Math.PI * num(x.dobras.triceps) / 10 : null);
  const imcCls = (v) => (v < 18.5 ? 'atencao' : v < 25 ? 'bom' : v < 30 ? 'igual' : 'atencao');
  const rows = [];
  rows.push(['IMC', `${fmt(a.imc, 1)} kg/m²`, b ? a.imc - b.imc : null, a.imcClasse, imcCls(a.imc), true]);
  if (a.rce) { const [n, c] = a.rce < 0.5 ? ['Adequada', 'bom'] : a.rce < 0.6 ? ['Risco aumentado', 'igual'] : ['Risco alto', 'atencao']; rows.push(['Cintura / altura', fmt(a.rce, 2), b?.rce ? a.rce - b.rce : null, n, c, true, 2]); }
  if (a.rcq) { const [l1, l2] = F ? [0.8, 0.85] : [0.9, 1]; const [n, c] = a.rcq < l1 ? ['Adequada', 'bom'] : a.rcq < l2 ? ['Risco moderado', 'igual'] : ['Risco alto', 'atencao']; rows.push(['Cintura / quadril', fmt(a.rcq, 2), b?.rcq ? a.rcq - b.rcq : null, n, c, true, 2]); }
  const c1 = cmb(cur), c0 = ref ? cmb(ref) : null;
  if (c1) rows.push(['Circunferência muscular do braço', `${fmt(c1, 1)} cm`, c0 ? c1 - c0 : null, 'quanto maior, mais músculo no braço', '', false]);
  if (a.somaDobras) rows.push(['Soma de todas as dobras', `${fmt(a.somaDobras, 1)} mm`, b?.somaDobras ? a.somaDobras - b.somaDobras : null, '', '', true]);
  if (a.percGordura != null) { const [l1, l2, l3] = F ? [21, 25, 32] : [14, 18, 25]; const [n, c] = a.percGordura < l1 ? ['Atleta / muito baixa', 'bom'] : a.percGordura < l2 ? ['Boa', 'bom'] : a.percGordura < l3 ? ['Média', 'igual'] : ['Acima do ideal', 'atencao']; rows.push(['% de gordura', `${fmt(a.percGordura, 1)}%`, b?.percGordura != null ? a.percGordura - b.percGordura : null, n, c, true]); }
  return `<section class="card">
    <h2>Indicadores de saúde</h2>
    ${rows.map(([l, v, d, faixaNome, cls, down, dec]) => `<div class="ind-row"><div><span>${l}</span>${faixaNome ? `<small class="fx ${cls}">${faixaNome}</small>` : ''}</div><div class="ind-v"><b>${v}</b> ${ARROW(d, down, false, dec || 1)}</div></div>`).join('')}
    <p class="hint">Referências gerais (OMS e diretrizes brasileiras). Servem de orientação, não de diagnóstico.</p>
  </section>`;
}

// ---------- Exames de sangue (js/exames.js) ----------
// Fica só neste aparelho. O app não diagnostica nem indica suplemento: só ajusta os alimentos.
const EX_COMUNS = ['hemoglobina', 'ferritina', 'b12', 'vitD', 'glicose', 'hba1c', 'colTotal', 'ldl', 'hdl', 'trig'];
const nomeCurto = (id) => (FOOD_BY_ID[id]?.nome || id).replace(/\s*\(.*?\)/, '').replace(/ (cozid[oa]|grelhad[oa]|natural|desnatad[oa]|em flocos|integral cozido)$/i, '').toLowerCase();
const numBR = (v) => (v == null || v === '' ? '' : String(v).replace('.', ','));
function exState() { state.exames ||= { lista: [], ativo: true }; state.exames.lista ||= []; return state.exames; }

function exameAviso(day, own) {
  const foco = focoDoCardapio(state, day.date);
  if (!foco) return '';
  return `<a class="card hint-card exame-aviso" href="#exames"><span>🩸</span><span>${own
    ? `Pelo seu exame, priorize alimentos com ${esc(focoTexto(foco))}. Você segue o Meu plano, então as opções não mudam sozinhas.`
    : `Cardápio ajustado pelo seu exame: ${esc(focoTexto(foco))}. Os alimentos marcados com 🩸 entram por isso.`}</span><span class="chev">›</span></a>`;
}

function exameForm(D) {
  const sexo = state.profile.sexo;
  const abertos = new Set(D.resultados.map((r) => r.marcador));
  if (!abertos.size) EX_COMUNS.forEach((id) => abertos.add(id));
  const val = (id) => D.resultados.find((r) => r.marcador === id) || {};
  const row = (m) => {
    const r = val(m.id), pad = m.ref[sexo === 'M' ? 'M' : 'F'];
    const ph = (x) => (x == null || x === 0 || x >= 999 ? '' : numBR(x));
    return `<div class="ex-row">
      <label class="ex-nome">${esc(m.nome)}<small>${esc(r.unidade || m.un)}</small></label>
      <input name="v_${m.id}" inputmode="decimal" value="${esc(numBR(r.valor))}" placeholder="resultado" aria-label="${esc(m.nome)}: resultado">
      <span class="ex-faixa"><input name="min_${m.id}" inputmode="decimal" value="${esc(numBR(r.min))}" placeholder="${ph(pad[0]) || 'mín.'}" aria-label="Mínimo da referência"><span>a</span><input name="max_${m.id}" inputmode="decimal" value="${esc(numBR(r.max))}" placeholder="${ph(pad[1]) || 'máx.'}" aria-label="Máximo da referência"></span>
      <input type="hidden" name="u_${m.id}" value="${esc(r.unidade || m.un)}">
    </div>`;
  };
  const prim = MARCADORES.filter((m) => abertos.has(m.id)), resto = MARCADORES.filter((m) => !abertos.has(m.id));
  return `<section class="card">
    <h3>${D.origem === 'pdf' ? '📄 Confira o que o app leu' : '✏️ Digite os resultados'}</h3>
    <p class="hint">${D.origem === 'pdf'
      ? `Achei ${D.resultados.length} resultado${D.resultados.length === 1 ? '' : 's'} no PDF. Confira com o laudo: cada laboratório escreve de um jeito. Corrija o que estiver errado e apague o que não for.`
      : 'Preencha só os que você tem. Não precisa de todos.'} A faixa é o "valor de referência" do laudo; se deixar em branco, o app usa a faixa comum para adultos (em cinza).</p>
    <form data-form="exame" class="stack">
      <label>Data da coleta <input name="data" type="text" inputmode="numeric" data-mask="data" maxlength="10" placeholder="dd/mm/aaaa" value="${esc(D.data ? isoParaBR(D.data) : '')}" required></label>
      <div class="ex-head"><span>Exame</span><span>Resultado</span><span>Referência</span></div>
      ${prim.map(row).join('')}
      ${resto.length ? `<details class="ex-mais"><summary>Mais exames (${resto.length})</summary>${resto.map(row).join('')}</details>` : ''}
      <div class="row"><button class="primary">Salvar exame</button><button type="button" data-act="exame-cancelar">Cancelar</button></div>
    </form>
  </section>`;
}

function exameAnalise(ex) {
  const A = analisarExame(ex, state.profile.sexo);
  const E = exState();
  const own = usingOwnPlan();
  const chip = (i) => i.status === 'ok' ? '<span class="ex-chip ok">✓ na faixa</span>' : `<span class="ex-chip ${i.bemFora ? 'forte' : 'fora'}">${i.status === 'baixo' ? '↓ abaixo' : '↑ acima'}</span>`;
  const faixaTxt = (i) => i.min != null && i.min > 0 && i.max != null && i.max < 999 ? `${numBR(i.min)} a ${numBR(i.max)}` : i.max != null && i.max < 999 ? `até ${numBR(i.max)}` : i.min != null ? `acima de ${numBR(i.min)}` : '';
  return `
    ${A.fora.length ? `<section class="card callout ex-medico">
      <strong>⚕️ ${A.fora.length === 1 ? '1 resultado fora' : `${A.fora.length} resultados fora`} da faixa de referência</strong>
      <p>${A.bemFora ? '<b>Algum resultado está bem fora da faixa: vale marcar consulta logo.</b> ' : ''}Converse com seu médico ou nutricionista sobre ${A.fora.length === 1 ? 'ele' : 'eles'}: só um profissional pode dizer o que significa para você e se precisa de algum tratamento ou suplemento. Enquanto isso, o app ajusta os alimentos do seu cardápio.</p>
    </section>` : A.itens.length ? `<section class="card callout"><strong>✓ Tudo na faixa de referência</strong><p class="hint">Seu cardápio segue normal. Continue levando seus exames ao médico ou nutricionista.</p></section>` : ''}
    <section class="card">
      <div class="row-between"><h3>Exame de ${dateBR(ex.data)}</h3><small>${ex.origem === 'pdf' ? '📄 PDF' : '✏️ digitado'}</small></div>
      <ul class="ex-lista">${A.itens.map((i) => `<li class="${i.status}">
        <div class="row-between"><b>${esc(i.m.nome)}</b>${chip(i)}</div>
        <div class="row-between"><span class="ex-val">${esc(numBR(i.valor))} <small>${esc(i.unidade || i.m.un)}</small></span><small class="muted">ref. ${esc(faixaTxt(i))}${i.doLab ? '' : ' (comum)'}</small></div>
        <small class="muted">${esc(i.m.oque)}</small>
      </li>`).join('')}</ul>
      <div class="row"><button data-act="exame-editar" data-id="${ex.id}">Corrigir</button><button class="danger" data-act="exame-del" data-id="${ex.id}">Apagar</button></div>
    </section>
    ${A.focos.length ? `<section class="card ex-focos">
      <h3>🍽️ Como seu cardápio muda</h3>
      <label class="check"><input type="checkbox" data-act="exame-ativo" ${E.ativo !== false ? 'checked' : ''}> Ajustar meu cardápio pelo exame</label>
      ${own ? '<p class="hint">Você segue o Meu plano, então o app não troca suas opções sozinho. Use a lista abaixo para escolher as opções e trocas que mais ajudam.</p>' : '<p class="hint">Nada de dieta nova: as mesmas refeições, escolhendo mais vezes os alimentos que ajudam. No Plano, eles aparecem com 🩸.</p>'}
      ${A.focos.map((f) => `<div class="ex-foco">
        <h4>${f.emoji} ${esc(f.nome)} <small class="muted">por: ${esc([...new Set(f.por)].join(', '))}</small></h4>
        <p><b>Mais vezes:</b> ${esc(f.favorecer.slice(0, 9).map(nomeCurto).join(', '))}.</p>
        ${f.reduzir.length ? `<p><b>Menos vezes:</b> ${esc(f.reduzir.map(nomeCurto).join(', '))}.</p>` : ''}
        <ul>${f.dicas.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>
      </div>`).join('')}
    </section>` : ''}`;
}

function renderExames() {
  const E = exState();
  const D = ui.exDraft;
  const lista = [...E.lista].sort((a, b) => b.data.localeCompare(a.data));
  const ver = lista.find((x) => x.id === ui.exVer) || lista[0];
  const intro = `<section class="card">
    <h2>🩸 Exames de sangue</h2>
    <p>Mande o PDF do laudo ou digite os resultados. O app compara com a faixa de referência e ajusta os <b>alimentos</b> do seu cardápio para ajudar no que está baixo ou alto.</p>
    <p class="hint">🔒 O exame fica <b>só neste aparelho</b>: não vai para o servidor nem para a sincronização. O app não dá diagnóstico e não indica remédio nem suplemento. Resultado fora da faixa: converse com seu médico ou nutricionista.</p>
    ${D ? '' : `<div class="row">
      <label class="button primary file-btn">${ui.exLendo ? 'Lendo o PDF…' : '📄 Enviar PDF do exame'}<input type="file" accept="application/pdf,.pdf" data-act="exame-pdf" hidden ${ui.exLendo ? 'disabled' : ''}></label>
      <button data-act="exame-digitar">✏️ Digitar resultados</button>
    </div>
    <p class="hint">Só tem foto do exame? Digite os números aqui, ou mande a foto para o nutri na IA (veja abaixo).</p>`}
  </section>`;
  const ia = E.ia?.focos?.length ? `<p>Combinado com o nutri em ${dateBR(E.ia.data)}: <b>${esc(E.ia.focos.map((id) => FOCOS[id]?.nome).filter(Boolean).join(', '))}</b>. <button class="link danger" data-act="exame-ia-del">Tirar</button></p>` : '';
  const viaIa = `<section class="card">
    <h3>🤖 Pelo nutri na IA</h3>
    <p class="hint">Na conversa com o nutri (Claude, ChatGPT ou outra IA conectada em 👤 → Conexões), anexe a foto ou o PDF do exame e peça para ajustar a alimentação. A IA lê o exame na conversa e manda para o app só o foco (por exemplo, "ferro" ou "vitamina D"), nunca os valores. O exame fica na conversa da IA, sob as regras de privacidade dela.</p>
    ${ia}
  </section>`;
  const hist = lista.length > 1 ? `<section class="card"><h3>Exames anteriores</h3><ul class="plain">${lista.map((x) => { const n = analisarExame(x, state.profile.sexo).fora.length; return `<li class="row-between"><button class="link" data-act="exame-ver" data-id="${x.id}">${x === ver ? '▸ ' : ''}${dateBR(x.data)}</button><small class="muted">${x.resultados.length} resultados · ${n ? `${n} fora da faixa` : 'tudo na faixa'}</small></li>`; }).join('')}</ul></section>` : '';
  return intro + (D ? exameForm(D) : ver ? exameAnalise(ver) : '') + viaIa + hist;
}

async function lerExamePdf(file) {
  if (!file) return;
  ui.exLendo = true; render();
  try {
    const texto = await pdfToText(file);
    const r = lerLaudo(texto, state.profile.sexo);
    if (!r.resultados.length) toast('Não achei resultados nesse PDF (pode ser uma imagem escaneada). Digite os números.');
    ui.exDraft = { origem: r.resultados.length ? 'pdf' : 'manual', data: r.data && r.data <= todayStr() ? r.data : '', resultados: r.resultados };
  } catch {
    toast('Não consegui abrir esse PDF. Digite os resultados.');
    ui.exDraft = { origem: 'manual', data: '', resultados: [] };
  } finally { ui.exLendo = false; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
}

function salvarExame(form) {
  const fd = new FormData(form);
  const data = brParaISO(fd.get('data'));
  if (!data) { const i = form.querySelector('[name=data]'); i.setCustomValidity('Digite a data no formato dd/mm/aaaa.'); i.reportValidity(); return; }
  const n = (v) => { const t = String(v ?? '').trim().replace(/\s/g, ''); if (!t) return null; const x = parseFloat(t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t); return Number.isFinite(x) ? x : null; };
  const resultados = MARCADORES.map((m) => ({ marcador: m.id, valor: n(fd.get('v_' + m.id)), unidade: String(fd.get('u_' + m.id) || m.un), min: n(fd.get('min_' + m.id)), max: n(fd.get('max_' + m.id)) }))
    .filter((r) => r.valor != null && r.valor >= 0);
  if (!resultados.length) return toast('Preencha pelo menos um resultado.');
  const E = exState();
  const D = ui.exDraft;
  const ex = { id: D.id || Date.now().toString(36), data, origem: D.origem, resultados };
  E.lista = [...E.lista.filter((x) => x.id !== ex.id), ex];
  ui.exDraft = null; ui.exVer = ex.id;
  const A = analisarExame(ex, state.profile.sexo);
  toast(A.focos.length ? 'Exame salvo. Seu cardápio foi ajustado.' : 'Exame salvo.');
  persist(); window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderCorpo() {
  const { cur, ref } = bodyMapPair();
  if (!cur) {
    return `<section class="card empty"><h2>Seu corpo</h2><p>Faça sua primeira avaliação para ver o boneco com suas medidas, os indicadores e a evolução.</p><a class="button primary" href="#avaliacao">Fazer avaliação</a></section>`;
  }
  const p = state.profile;
  const assess = sortedAssessments().map((a) => ({ a, r: evaluate(p, a) }));
  const checks = [...state.checkins].sort((x, y) => x.data.localeCompare(y.data));
  const weight = [...assess.map(({ a }) => ({ x: a.data, y: Number(a.peso) })), ...checks.filter((c) => c.peso).map((c) => ({ x: c.data, y: Number(c.peso) }))].sort((a, b) => a.x.localeCompare(b.x));
  const fat = assess.filter(({ r }) => r.percGordura != null).map(({ a, r }) => ({ x: a.data, y: r.percGordura }));
  const lean = assess.filter(({ r }) => r.massaMagra).map(({ a, r }) => ({ x: a.data, y: r.massaMagra }));
  const chart = (title, pts, unit, down) => {
    if (pts.length < 2) return '';
    const d = pts[pts.length - 1].y - pts[0].y;
    return `<section class="card evo"><div class="row-between"><span class="muted">${title}</span>${ARROW(d, down, false, 1, unit)}</div><div class="evo-big"><b>${fmt(pts[pts.length - 1].y, 1)}</b> ${unit}</div>${lineChart(pts, unit, 1)}</section>`;
  };
  const age = p.nascimento ? Math.floor((Date.now() - new Date(p.nascimento + 'T12:00:00')) / 31557600000) : null;
  return `
    <p class="corpo-sub muted center">Perfil antropométrico · ${dateBR(cur.data)}${p.altura ? ` · ${fmt(p.altura)} cm` : ''}${age ? ` · ${age} anos` : ''}</p>
    ${renderBodyMap()}
    ${seusNumeros(cur, ref)}
    ${weight.length >= 2 || lean.length >= 2 ? '<h3 class="sec-title">Evolução</h3>' : ''}
    ${chart('Peso', weight, 'kg', true)}
    ${chart('Massa magra', lean, 'kg', false)}
    ${chart('% de gordura', fat, '%', true)}
    ${radarDobras(cur, ref)}
    ${barrasCirc(cur, ref)}
    ${indicadoresSaude(cur, ref)}
    <div class="row center"><a class="button primary" href="#avaliacao">+ Nova avaliação</a><button data-act="map-pdf">Baixar PDF</button></div>`;
}

// ---------- Treino ----------
function renderTreino() {
  const isToday = viewDate === todayStr();
  const days = Object.keys(state.days).sort().reverse().filter((d) => (state.days[d].atividades || []).length).slice(0, 14);
  const week = Array.from({ length: 7 }, (_, i) => state.days[shiftDate(todayStr(), -i)]).filter(Boolean);
  const wAct = week.flatMap((d) => d.atividades || []);
  const wDias = week.filter((d) => (d.atividades || []).length).length;
  return `
    <div class="daynav">
      <button class="icon" data-act="day-prev" aria-label="Dia anterior">‹</button>
      <div><strong>${isToday ? 'Hoje' : new Date(viewDate + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long' })}</strong><small>${dateBR(viewDate)}</small></div>
      <button class="icon" data-act="day-next" aria-label="Próximo dia">›</button>
    </div>
    ${cicloCard(getDay(viewDate), true)}
    ${movimentoCard(true)}
    <section class="card"><h3>Últimos 7 dias</h3><div class="tiles three">
      <div class="tile"><small>Dias treinados</small><strong>${wDias}</strong></div>
      <div class="tile"><small>Minutos</small><strong>${fmt(wAct.reduce((s, a) => s + (a.minutos || 0), 0))}</strong></div>
      <div class="tile"><small>kcal gastas</small><strong>${fmt(wAct.reduce((s, a) => s + (a.kcal || 0), 0))}</strong></div>
    </div></section>
    ${renderActivity(getDay(viewDate))}
    ${days.length ? `<section class="card"><h2>Últimos treinos</h2><ul class="history">${days.flatMap((d) => state.days[d].atividades.map((a) => `<li><span>${dateBR(d)}</span><span>${a.foto ? `<button class="act-thumb sm" data-act="photo-view" data-src="${a.id}" aria-label="Ver foto"><img src="${a.foto}" alt=""></button>` : ''}${esc(a.nome)}</span><span>${fmt(a.minutos || 0)} min · ${fmt(a.kcal || 0)} kcal</span></li>`)).join('')}</ul></section>` : ''}`;
}

// ---------- Alimentos ----------
// Alimentos em abas, no estilo do MyFitnessPal: busca no topo, abas e lista limpa.
// As receitas ficam só na aba Receitas (não entram aqui).
const FOOD_TABS = [['todos', 'Todos'], ['recentes', 'Recentes'], ['meus', 'Meus'], ['fora', 'Não como']];

function recentFoodIds(limit = 40) {
  const seen = new Set(), out = [];
  for (const date of Object.keys(state.days).sort().reverse()) {
    const d = state.days[date];
    const ids = [...(d.extras || []).map((x) => x.foodId), ...Object.values(d.meals || {}).flatMap((m) => (m.plan?.items || []).map((it) => it.food?.id))];
    for (const id of [...ids].reverse()) {
      if (id && !seen.has(id) && FOOD_BY_ID[id] && !FOOD_BY_ID[id].receita) { seen.add(id); out.push(id); }
      if (out.length >= limit) return out;
    }
  }
  return out;
}

function foodTabList(tab) {
  const plain = FOODS.filter((f) => !f.receita);
  if (tab === 'recentes') return recentFoodIds().map((id) => FOOD_BY_ID[id]);
  const byName = (a, b) => a.nome.localeCompare(b.nome, 'pt-BR');
  if (tab === 'meus') return plain.filter((f) => f.custom && !f.base).sort(byName);
  if (tab === 'fora') return plain.filter((f) => state.excluded.includes(f.id)).sort(byName);
  return plain.sort(byName);
}

function foodRow(f) {
  const off = state.excluded.includes(f.id);
  const u = f.unidade;
  return `<li data-name="${esc(norm(f.nome + ' ' + (f.marca || '')))}" data-group="${f.grupo}">
    <button class="food-row${off ? ' off' : ''}" data-act="food-open" data-id="${f.id}">
      <span class="fr-name">${esc(f.nome)}${f.custom ? '<span class="tag">meu</span>' : ''}${off ? '<span class="tag off">fora</span>' : ''}
        <small>${f.marca ? esc(f.marca) + ' · ' : ''}1 ${esc(u.nome.replace(' (ml)', ''))} (${fmt(u.g)} ${u.nome.includes('(ml)') ? 'ml' : 'g'}) · ${GROUP_NAMES[f.grupo] || ''}</small></span>
      <span class="fr-kcal">${fmt(f.kcal * u.g / 100)}<small>kcal</small></span>
    </button>
  </li>`;
}

function renderFoods() {
  ui.fd ||= { q: ui.foodQ || '' };
  const tab = ui.foodTab || 'todos';
  const list = foodTabList(tab);
  const excludedCount = state.excluded.filter((id) => FOOD_BY_ID[id] && !FOOD_BY_ID[id].receita).length;
  const groups = Object.entries(GROUP_NAMES).filter(([k]) => k !== 'receita' && FOODS.some((f) => f.grupo === k && !f.receita));
  const g = ui.foodGroup || '';
  const empty = {
    recentes: 'Os alimentos que você registrar no diário aparecem aqui, para lançar de novo com um toque.',
    meus: 'Nenhum alimento cadastrado por você ainda. Produtos achados pelo código de barras também ficam aqui.',
    fora: 'Nenhum alimento fora do cardápio. Toque em um alimento e desligue "Usar no cardápio" para o app não sugerir mais.',
  }[tab];
  return `
    <div class="food-head">
      <div class="search-pill"><span aria-hidden="true">🔍</span><input type="search" placeholder="Buscar alimento" data-act="food-search" value="${esc(ui.foodQ || '')}" aria-label="Buscar alimento"></div>
      <div class="tabs" role="tablist">${FOOD_TABS.map(([k, l]) => `<button role="tab" class="${tab === k ? 'on' : ''}" data-act="food-tab" data-v="${k}">${l}${k === 'fora' && excludedCount ? ` <span class="pill">${excludedCount}</span>` : ''}</button>`).join('')}</div>
    </div>
    ${tab === 'todos' ? `<div class="fchips">${[['', 'Todos'], ...groups].map(([k, l]) => `<button class="${g === k ? 'on' : ''}" data-act="food-group" data-v="${k}">${l}</button>`).join('')}</div>` : ''}
    <div class="row food-actions"><button class="primary" data-act="food-new">+ Cadastrar alimento</button><a class="button" href="#adicionar/extra">📷 Ler código de barras</a></div>
    ${ui.foodNew ? renderFoodForm() : ''}
    <section class="card flush">
      ${list.length ? `<ul class="food-list">${list.map(foodRow).join('')}</ul><p class="muted center none" hidden>Nada encontrado na sua lista.</p>` : `<p class="muted pad">${empty}</p>`}
    </section>
    <section class="card fd-more" id="fd-more">${foodsMore()}</section>
    <p class="hint center">Toque em um alimento para ver os detalhes. Valores da tabela por 100 g; ao lado, as calorias da medida caseira.</p>`;
}

// Formulário de alimento no estilo do MyFitnessPal: porção do rótulo (ex.: 1 fatia = 25 g),
// valores por porção ou por 100 g, e medidas extras. Usado em Alimentos, no "O que você comeu" e no código de barras.
function rotuloFields({ grupo = false, nome = '' } = {}) {
  const groupOpts = Object.entries(GROUP_NAMES).filter(([k]) => k !== 'receita').map(([k, v]) => `<option value="${k}" ${k === 'outros' ? 'selected' : ''}>${v}</option>`).join('');
  const n = (name, label, req = true, step = '0.1') => `<label>${label} <input name="${name}" type="number" step="${step}" min="0" max="5000" inputmode="decimal" ${req ? 'required' : ''}></label>`;
  return `<label>Nome <input name="nome" required maxlength="60" value="${esc(nome)}" placeholder="ex.: Pão de queijo da padaria"></label>
    <div class="grid2">
      <label>Marca (opcional) <input name="marca" maxlength="40"></label>
      ${grupo ? `<label>Grupo <select name="grupo">${groupOpts}</select></label>` : ''}
    </div>
    <fieldset class="rot-box"><legend>Porção (como está no rótulo)</legend>
      <div class="rot-porcao">
        <label>Tamanho <input name="porcaoG" type="number" step="any" min="0.1" max="5000" inputmode="decimal" placeholder="30" required></label>
        <label>Em <select name="porcaoUnid"><option value="g">g</option><option value="ml">ml</option></select></label>
        <label>Nome da porção <input name="porcaoNome" maxlength="30" placeholder="1 fatia, 1 pote, 2 biscoitos…"></label>
      </div>
      <div class="rot-base" role="radiogroup" aria-label="Os valores são">
        <span>Os valores abaixo são</span>
        <label class="chip"><input type="radio" name="base" value="porcao" checked> por porção</label>
        <label class="chip"><input type="radio" name="base" value="100"> por 100 g/ml</label>
      </div>
    </fieldset>
    <div class="grid2">
      ${n('kcal', 'Calorias (kcal)', true, '1')}${n('p', 'Proteína (g)')}${n('c', 'Carboidrato (g)')}${n('f', 'Gordura (g)')}${n('fib', 'Fibra (g, opcional)', false)}
    </div>
    <details class="rot-extra"><summary>+ Outras medidas (opcional)</summary>
      <p class="hint">Ex.: 1 unidade = 40 g, 1 colher de sopa = 15 g. Elas aparecem para escolher na hora de registrar.</p>
      ${[1, 2, 3].map((i) => `<div class="rot-porcao rot-med"><label>Medida <input name="mnome${i}" maxlength="30" placeholder="${['unidade', 'colher de sopa', 'xícara'][i - 1]}"></label><label>Peso (g) <input name="mg${i}" type="number" step="any" min="0.1" max="5000" inputmode="decimal"></label></div>`).join('')}
    </details>`;
}

function rotuloFood(form, extra = {}) {
  const fd = new FormData(form);
  const v = (k) => fd.get(k) ?? '';
  const food = alimentoDoRotulo({
    nome: v('nome'), marca: v('marca'), grupo: v('grupo') || 'outros',
    porcaoG: num(v('porcaoG')), porcaoUnid: v('porcaoUnid'), porcaoNome: v('porcaoNome'), base: v('base'),
    kcal: num(v('kcal')), p: num(v('p')), c: num(v('c')), f: num(v('f')), fib: v('fib') === '' ? '' : num(v('fib')),
    medidas: [1, 2, 3].map((i) => ({ nome: v('mnome' + i), g: num(v('mg' + i)) })),
  });
  if (rotuloEstranho(food)) { toast('Os valores ficaram altos demais para 100 g. Confira o tamanho da porção e se são por porção ou por 100 g.'); return null; }
  return { ...food, ...extra, id: 'c_' + uid() };
}

function guardaAlimento(food) {
  state.customFoods = [...(state.customFoods || []), food];
  refreshFoods();
  save(state);
  return FOOD_BY_ID[food.id] || food;
}

function renderFoodForm() {
  return `<section class="card">
      <h2>Cadastrar alimento</h2>
      <p class="hint">Copie da tabela nutricional da embalagem, do jeito que ela está: por porção ou por 100 g. O app faz a conta.</p>
      <form data-form="food">
        ${rotuloFields({ grupo: true })}
        <div class="row"><button class="primary">Salvar alimento</button><button type="button" data-act="food-new">Cancelar</button></div>
      </form>
    </section>`;
}

function foodSheet(id) {
  const f = FOOD_BY_ID[id];
  if (!f) return '';
  const u = f.unidade;
  const m = macrosOf(f, u.g);
  const on = !state.excluded.includes(f.id);
  const col = (v, l, cls) => `<div class="fs-mac ${cls}"><strong>${fmt(v, 1)} g</strong><small>${l}</small></div>`;
  return `<div class="sheet-head"><h3>${esc(f.nome)}</h3><button class="icon-x" data-act="sheet-close" aria-label="Fechar">✕</button></div>
    <p class="muted">${f.marca ? esc(f.marca) + ' · ' : ''}${GROUP_NAMES[f.grupo] || ''}</p>
    <div class="fs-kcal"><strong>${fmt(m.kcal)}</strong> kcal em 1 ${esc(u.nome.replace(' (ml)', ''))} (${fmt(u.g)} g)</div>
    <div class="fs-macs">${col(m.p, 'Proteína', 'p')}${col(m.c, 'Carboidrato', 'c')}${col(m.f, 'Gordura', 'g')}</div>
    <p class="muted small">Por 100 g: ${fmt(f.kcal)} kcal · P ${fmt(f.p, 1)} g · C ${fmt(f.c, 1)} g · G ${fmt(f.f, 1)} g</p>
    <div class="switch-row"><span><b>Usar no cardápio</b><small>Desligado, o app troca por outro do mesmo grupo.</small></span>
      <input type="checkbox" class="switch" data-act="food-toggle" data-id="${f.id}" ${on ? 'checked' : ''} aria-label="Usar no cardápio"></div>
    <div class="row">
      <button class="primary" data-act="pk-food" data-id="${f.id}">Registrar no diário</button>
      ${f.custom ? `<button class="danger" data-act="del-food" data-id="${f.id}">Apagar</button>` : ''}
    </div>`;
}

function norm(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }

function filterFoods() {
  ui.fd ||= { q: '' };
  if ((ui.fd.q || '') !== (ui.foodQ || '')) pkQuery('fd', ui.foodQ || '');
  const q = norm(ui.foodQ || '');
  const g = (ui.foodTab || 'todos') === 'todos' ? (ui.foodGroup || '') : '';
  let shown = 0;
  document.querySelectorAll('.food-list li').forEach((li) => {
    li.hidden = (q && !li.dataset.name.includes(q)) || (g && li.dataset.group !== g);
    if (!li.hidden) shown++;
  });
  const none = $('.food-list + .none');
  if (none) none.hidden = shown > 0;
}

// ---------- Cozinha ----------
const materialList = () => ITENS.filter(([id])=>['pendente','comprado'].includes(state.utensilios?.[id]));
const guideLink = g => `<a class="cz-link" href="#guia/${g.id}"><span><strong>${esc(g.nome)}</strong><small>${esc(g.resumo)}</small></span><span aria-hidden="true">›</span></a>`;
function kitchenShopping() {
  const list=materialList();
  const done=list.filter(([id])=>state.utensilios[id]==='comprado').length;
  return `<section class="card cz"><div class="cz-top"><h3>Utensílios de cozinha</h3><a href="#guia/materiais">${list.length?'Editar':'Escolher itens'} ›</a></div>
    ${list.length ? `<small id="cz-progress">${done} de ${list.length} comprados</small>
    ${list.map(([id,nome])=>`<label class="cz-item"><input type="checkbox" data-act="cz-done" data-id="${id}" ${state.utensilios[id]==='comprado'?'checked':''}><span>${esc(nome)}</span></label>`).join('')}
    <button data-act="cz-copy">Copiar itens pendentes</button>` : '<small>Adicione potes, utensílios e equipamentos dos guias. Essa lista fica salva entre as semanas.</small>'}
    </section>`;
}
function kitchenCatalog() {
  return `<section class="card cz cz-detail"><div class="cz-label">Guia de compras</div><h2>Utensílios para comprar</h2>
    <p>Marque o que faz falta na sua cozinha. Desmarque para tirar da lista. Em Compras, você pode dar baixa no que já comprou.</p>
    <a class="cz-cart" href="#compras">Ver em Compras <span class="cz-num">${materialList().length}</span> ›</a></section>
    ${MATERIAIS.map(([cat,items])=>`<section class="card cz"><h3>${cat}</h3>${items.map(([id,nome,desc])=>`<label class="cz-item"><input type="checkbox" data-act="cz-add" data-id="${id}" ${materialList().some(([k])=>k===id)?'checked':''}>
      <span><strong>${esc(nome)}</strong><small>${esc(desc)}</small><em>${state.utensilios?.[id]==='comprado'?'Comprado':''}</em></span></label>`).join('')}</section>`).join('')}
    <div class="cz"><a class="cz-cart" href="#compras">Ver em Compras <span class="cz-num">${materialList().length}</span> ›</a></div>`;
}
function kitchenArticle(g) {
  return `<article class="card cz cz-detail"><div class="cz-label">${g.grupo}</div><h2>${g.nome}</h2>
    ${g.blocos.map(b=>`<h3>${esc(b.t)}</h3>${b.tabela ? `<table aria-label="${esc(b.t)}"><tbody>${b.tabela.map(([a,v])=>`<tr><th scope="row">${esc(a)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table>`
    : b.passos ? `<ol>${b.passos.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>` : `<ul>${b.dicas.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`}`).join('')}
    ${g.fontes.length ? `<details><summary>Fontes de consulta</summary>${g.fontes.map(([name,url])=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)} ↗</a>`).join('')}</details>`:''}
    </article><section class="card cz"><h3>Veja também</h3>${g.ver.map(id=>guideLink([CATALOGO,...APRENDER].find(x=>x.id===id))).join('')}</section>`;
}
function kitchenResults() {
  const guides = procurar(ui.czQ||'',ui.czGroup);
  return guides.length ? TEMAS.map(group=>{
    const list=guides.filter(g=>g.grupo===group);
    return list.length ? `<section class="card cz cz-list"><h3>${group}</h3>${list.map(guideLink).join('')}</section>`:'';
  }).join('') : '<section class="card cz"><p>Nenhum guia encontrado. Tente outra palavra ou outro tema.</p><button data-act="cz-reset">Limpar busca e filtros</button></section>';
}
function comerForaHtml() {
  return `    <section class="card">
      <h2>Vou comer fora</h2>
      <p class="hint">Sem culpa: dá para fazer boas escolhas em qualquer lugar. Toque na situação. Depois, lance o que comeu em "Fora do plano" ou marque a refeição como trocada.</p>
    </section>
    ${GUIDE.map((g) => `<section class="card guide ${ui.guideOpen === g.id ? 'open' : ''}">
      <button class="guide-head" data-act="guide" data-id="${g.id}"><span>${g.emoji}</span><strong>${g.nome}</strong><span class="chev">${ui.guideOpen === g.id ? '▾' : '▸'}</span></button>
      ${ui.guideOpen === g.id ? `<ul class="tips">${g.dicas.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}
    </section>`).join('')}`;
}

function renderGuide() {
  const id=location.hash.split('/')[1];
  const g=[CATALOGO,...APRENDER].find(x=>x.id===id);
  if(g) return '<a class="cz-back" href="#guia">‹ Todos os guias</a>' + (g===CATALOGO ? kitchenCatalog() : kitchenArticle(g));
  if(id==='fora') return comerForaHtml() + '<p class="hint center">Valores e dicas são orientações gerais. <a href="#guia">Ver todos os guias</a></p>';
  return `<section class="card cz cz-home">
    <div class="cz-top"><div><div class="cz-label">Aprender</div><h2>Guia de cozinha</h2></div>
    <svg viewBox="0 0 100 72" width="88" height="66" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
    <path fill="var(--card)" d="M48 41V22l-3-6Q42 11 49 11H78Q84 11 81 16L78 22V54Q78 61 71 61H57Z"/>
    <path d="M48 20H78M63 29V50M54 34L72 45M54 45L72 34M60 31L63 34L66 31M60 48L63 45L66 48M29 39Q16 27 25 19Q34 27 29 39ZM33 40Q30 26 42 25Q43 37 33 40Z"/>
    <path fill="var(--card)" d="M7 40H55L51 59Q50 64 45 64H16Q11 64 10 59ZM5 39Q5 36 8 36H54Q57 36 57 39V43H5Z"/>
    <path d="M19 51H42M19 56H32M90 19v9M86 23h8M6 24v6M3 27h6"/></svg></div>
    <input type="search" aria-label="Buscar nos guias" data-act="cz-q" placeholder="Buscar alimento, técnica ou utensílio" value="${esc(ui.czQ)}">
    <div class="cz-filters" role="group" aria-label="Filtrar temas">${['',...TEMAS].map(t=>`<button data-act="cz-filter" data-group="${t}" aria-pressed="${(ui.czGroup||'')===t}">${t||'Todos'}</button>`).join('')}</div>
    <a class="cz-cart" href="#guia/materiais">Utensílios para comprar <span class="cz-num">${materialList().length}</span> ›</a>
    </section>
    <div id="cz-results" aria-live="polite">${kitchenResults()}</div>
    <div id="cz-out" ${ui.czQ||ui.czGroup?'hidden':''}>
    ${comerForaHtml()}
    <p class="hint center">Valores e dicas são orientações gerais.</p></div>`;
}

// ---------- Lista de compras ----------
function weekItems(startDate, days = 7) {
  const dates = Array.from({ length: days }, (_, i) => shiftDate(startDate, i));
  return weekMeals(dates).flatMap((d) => d.meals.flatMap((m) => m.items.map((it) => ({ foodId: it.food.id, g: it.g }))));
}

function renderShopping() {
  // Com o preparo da semana configurado, a lista cobre os dias desse preparo.
  const per = state.preparo ? diasDoPreparo(state.preparo, todayStr()) : null;
  const start = per ? per.inicio : todayStr();
  const ndias = per ? per.dias.length : 7;
  const key = start;
  if (state.compras?.chave !== key) state.compras = { chave: key, marcados: [] };
  const somaCasa = casaSoma();
  const list = shoppingList([...weekItems(start, ndias), ...(somaCasa ? itensDosOutros(casaDados, Array.from({ length: ndias }, (_, i) => shiftDate(start, i))) : [])]);
  const groups = Object.keys(GROUP_NAMES).filter((g) => list.some((x) => x.grupo === g));
  const done = state.compras.marcados.length;
  return `
    <a class="back" href="#hoje">‹ Voltar</a>
    <section class="card">
      <h2>Lista de compras</h2>
      <p class="hint">${per ? `Para o preparo de ${DIAS[per.diaSemana].toLowerCase()} (${dateBR(start)} a ${dateBR(shiftDate(start, ndias - 1))})` : `Próximos 7 dias (${dateBR(start)} a ${dateBR(shiftDate(start, 6))})`}, somando o cardápio. Arroz, feijão, massas e carnes aparecem em peso cru. ${list.length ? `${done} de ${list.length} itens marcados.` : ''}</p>
      ${list.length ? '' : '<p class="muted">Ainda não há cardápio para calcular. Faça uma avaliação ou monte Meu plano.</p>'}
      ${casaInfoLinha()}
    </section>
    ${kitchenShopping()}
    ${groups.map((g) => `<section class="card"><h3>${GROUP_NAMES[g]}</h3><ul class="foods shop">
      ${list.filter((x) => x.grupo === g).map((x) => `<li><input type="checkbox" data-act="shop-toggle" data-id="${x.id}" ${state.compras.marcados.includes(x.id) ? 'checked' : ''} aria-label="${esc(x.nome)}"><span class="name">${esc(x.nome)}</span><span class="portion">${esc(x.qtd)}</span></li>`).join('')}
    </ul></section>`).join('')}
    ${list.length ? `<div class="row"><button data-act="shop-copy">Copiar lista</button><button data-act="shop-clear">Desmarcar tudo</button></div>` : ''}`;
}

// ---------- Preparo da semana ----------
// Refeições de vários dias no mesmo formato (cardápio automático ou Meu plano), com receitas já montadas.
function weekMeals(dates) {
  const own = usingOwnPlan();
  const ev = currentEvaluation();
  return dates.map((date) => {
    const day = state.days[date] || { date, tipo: 'normal', meals: {}, overrides: {}, extras: [], planChoice: {} };
    if (own) {
      const p = planDayCustom(state.plan, { ...day, meals: {}, extras: [] }, state.prefs);
      return { date, meals: p.meals.map((m) => ({ id: m.meal.id, nome: m.meal.nome, kind: mealKind(m.meal), items: m.items, meal: m.meal, target: chosenOption(m.meal, day) ? optionTotal(chosenOption(m.meal, day)) : m.total })) };
    }
    if (!ev) return { date, meals: [] };
    const p = planDay(withBonus(targetsFor(ev, day.tipo), day), { ...day, meals: {}, extras: [] }, state.excluded, prefsDoDia(day));
    return { date, meals: p.meals.map((m) => ({ id: m.meal.id, nome: m.meal.nome, kind: m.meal.lanche ? 'lanche' : mealKind(m.meal), items: m.plan?.items || [], meal: m.meal, casa: !!m.casa, target: m.target ? { kcal: m.target.p * 4 + m.target.c * 4 + m.target.f * 9, ...m.target } : null })) };
  });
}

// Escolha do que preparar: quais refeições entram e, em cada uma, a opção do plano ou uma receita para a semana toda.
function preparoEscolhas(refs, incluir, escolhas) {
  const own = usingOwnPlan();
  const linha = (m) => {
    const on = incluir.includes(m.id);
    const atual = escolhas[m.id] || '';
    let opts = `<option value="">${own ? 'Como está no plano (cada dia uma opção)' : 'Como o app montou (varia por dia)'}</option>`;
    if (own) {
      const pm = state.plan.refeicoes.find((r) => r.id === m.id);
      if (pm?.opcoes.length > 1) opts += `<optgroup label="Opção do plano a semana toda">${pm.opcoes.map((o, i) => `<option value="opt:${esc(o.id)}" ${atual === 'opt:' + o.id ? 'selected' : ''}>${esc(o.nome || 'Opção ' + (i + 1))}</option>`).join('')}</optgroup>`;
    }
    const sugs = m.target ? recipeSuggestions(m.meal, m.target, dayNumber(todayStr()), exclSugestao(), 6, [], {}) : [];
    const cur = atual.startsWith('rec:') ? FOOD_BY_ID[atual.slice(4)] : null;
    const lista = cur && !sugs.some((x) => x.food.id === cur.id) ? [{ food: cur, resumo: '' }, ...sugs] : sugs;
    if (lista.length) opts += `<optgroup label="Receita para a semana toda">${lista.map((x) => `<option value="rec:${esc(x.food.id)}" ${atual === 'rec:' + x.food.id ? 'selected' : ''}>${esc(x.food.nome)}${x.resumo ? ' ' + esc(x.resumo) : ''}</option>`).join('')}</optgroup>`;
    return `<div class="pp-esc ${on ? 'on' : ''}">
      <label class="pp-esc-top"><input type="checkbox" data-act="pp-ref" data-meal="${esc(m.id)}" ${on ? 'checked' : ''}><b>${esc(m.nome)}</b></label>
      ${on ? `<select data-act="pp-escolha" data-meal="${esc(m.id)}" aria-label="O que preparar no ${esc(m.nome)}">${opts}</select>` : ''}
    </div>`;
  };
  return `<h3 class="pp-sub">O que você quer preparar?</h3>
    <p class="hint">Marque as refeições que vão para o preparo. Em cada uma, deixe como está no plano, escolha uma opção ou uma receita para repetir nos dias do preparo. O plano do dia muda junto.</p>
    <div class="pp-escolhas">${refs.map(linha).join('')}</div>`;
}

// Lembrete no Início: na véspera e no dia do preparo.
function preparoAviso() {
  if (!state.preparo) return '';
  const dow = new Date(todayStr() + 'T12:00:00').getDay();
  const dias = state.preparo.dias.map(Number);
  if (dias.includes(dow)) return `<section class="card in-avisos"><span class="in-av-ico">🍱</span><div class="grow"><strong>Hoje é dia de preparo</strong><small class="block">Às ${esc(state.preparo.hora || '09:00')}. Veja quanto preparar de cada coisa.</small></div><a class="button primary small" href="#preparo">Abrir</a></section>`;
  if (dias.includes((dow + 1) % 7)) return `<section class="card in-avisos"><span class="in-av-ico">🛒</span><div class="grow"><strong>Amanhã é dia de preparo</strong><small class="block">Confira as compras e o que precisa ficar de molho.</small></div><a class="button small" href="#preparo">Ver</a></section>`;
  return '';
}

const PREPARO_PADRAO = { dias: [0], hora: '09:00', feitos: {}, simplificar: false };
// Só lê; a configuração é salva quando a pessoa mexe em algo (preparoSet).
// Atalho no Plano do dia: mostra que existe o preparo da semana e quando ele está marcado.
function preparoAtalho() {
  const cfg = preparoCfg();
  const per = diasDoPreparo(cfg, todayStr());
  const quando = state.preparo ? (per.inicio === todayStr() ? `Hoje, às ${esc(cfg.hora || '09:00')}` : `${DIAS[per.diaSemana]}, às ${esc(cfg.hora || '09:00')}`) : 'Escolha um dia para deixar tudo pronto';
  return `<a class="card hint-card pp-atalho" href="#preparo"><span>🍱</span><span><b>Preparo da semana</b><small class="block">Quanto cozinhar, em que ordem e as marmitas · ${quando}</small></span><span class="chev">›</span></a>`;
}

function preparoCfg() { return state.preparo || PREPARO_PADRAO; }
function preparoSet() { return state.preparo || (state.preparo = structuredClone(PREPARO_PADRAO)); }

function renderPreparo() {
  const cfg = preparoCfg();
  const per = diasDoPreparo(cfg, todayStr());
  const semana = weekMeals(per.dias);
  const refs = semana[0]?.meals || [];
  const incluir = cfg.refeicoes || refs.filter((m) => m.kind === 'principal').map((m) => m.id);
  const outros = casaSoma() ? porcoesDosOutros(casaDados, per.dias) : null;
  const P = planoPreparo(outros ? semana.map((d, i) => ({ ...d, meals: [...d.meals, ...(outros[i]?.meals || [])] })) : semana, { geladeiraDias: Math.min(3, per.dias.length), incluir });
  const escolhas = cfg.escolhas?.[per.inicio] || {};
  const chave = per.inicio;
  const feitos = cfg.feitos?.[chave] || [];
  const quando = per.inicio === todayStr() ? 'Hoje' : `${DIAS[per.diaSemana]}, ${dateBR(per.inicio)}`;
  const doisDias = (cfg.dias || []).length > 1;
  const check = (id, html, extra = '') => `<li class="pp-task ${feitos.includes(id) ? 'done' : ''}"><label><input type="checkbox" data-act="pp-toggle" data-id="${esc(id)}" ${feitos.includes(id) ? 'checked' : ''}><span>${html}</span></label>${extra}</li>`;
  const vazio = !P.tarefas.length && !P.receitas.length;
  return `
    <section class="card pp-head">
      <div class="cz-label">Organize a semana</div>
      <h2>Preparo da semana</h2>
      <p class="hint">Reserve um tempo para deixar as refeições prontas. O app soma o que você vai comer de ${dateBR(per.dias[0])} a ${dateBR(per.dias[per.dias.length - 1])} e diz quanto preparar de cada coisa. Muda sozinho quando o seu plano muda.</p>
      <div class="pp-cfg">
        <label>Dia do preparo <select data-act="pp-dia">${DIAS.map((d, i) => `<option value="${i}" ${Number(cfg.dias[0]) === i ? 'selected' : ''}>${d}</option>`).join('')}</select></label>
        <label>Horário <input type="time" value="${esc(cfg.hora || '09:00')}" data-act="pp-hora"></label>
        <label class="switch"><input type="checkbox" data-act="pp-dois" ${doisDias ? 'checked' : ''}> Dividir em 2 preparos (${DIAS[cfg.dias[0]]} e ${DIAS[(Number(cfg.dias[0]) + 3) % 7]}), sem precisar de freezer</label>
      </div>
      ${casaInfoLinha()}
      ${refs.length ? preparoEscolhas(refs, incluir, escolhas) : ''}
      ${vazio ? '<p class="muted">Ainda não há cardápio para calcular. Faça uma avaliação ou monte Meu plano.</p>' : `
      <div class="pp-resumo">
        <div><b>${quando}</b><small>às ${esc(cfg.hora || '09:00')}</small></div>
        <div><b>≈ ${dur(P.tempo.total)}</b><small>de cozinha</small></div>
        <div><b>${P.marmitas.total}</b><small>marmitas</small></div>
      </div>
      <p class="hint">${P.marmitas.geladeira} ${P.marmitas.geladeira === 1 ? 'fica' : 'ficam'} na geladeira (até 3 dias)${P.marmitas.freezer ? ` e ${P.marmitas.freezer} ${P.marmitas.freezer === 1 ? 'vai' : 'vão'} para o freezer. Na noite anterior, passe a marmita do dia seguinte do freezer para a geladeira` : ''}.</p>
      <div class="row"><a class="button" href="#compras">🛒 Lista de compras</a><a class="button" href="#guia/marmitas">Como montar e guardar</a></div>`}
    </section>
    ${vazio ? '' : `
    ${cfg.simplificar ? (() => { const l = prefsDoDia({ date: per.inicio }).lote || {}; const nm = (ids) => (ids || []).map((id) => esc(FOOD_BY_ID[id]?.nome.replace(/\s*\(.*?\)/, '').replace(/ (cozid[oa]|grelhad[oa]|refogad[oa])$/i, '').toLowerCase() || id)).join(' e ');
      return `<section class="card pp-lote"><strong>✨ Semana simplificada</strong><p class="hint">Almoço e jantar usam poucas bases, cozidas de uma vez: ${nm(l.prot)}; ${nm(l.carb)}; ${nm(l.leg)}. Na semana seguinte elas mudam. Quer peixe ou outra coisa num dia? É só trocar na refeição.</p><button class="link" data-act="pp-simples" data-v="0">Voltar ao cardápio variado</button></section>`; })()
      : P.tarefas.length > 8 && !casaAtiva() ? `<section class="card callout"><strong>${P.tarefas.length} preparos diferentes é muita coisa</strong><p class="hint">O cardápio varia todo dia. Para caber numa manhã, o app pode deixar almoço e jantar da semana com 2 carnes, 2 acompanhamentos e 1 feijão, com as mesmas calorias e proteína.</p><button class="primary" data-act="pp-simples" data-v="1">Simplificar a semana</button></section>` : ''}
    ${P.vespera.length ? `<section class="card callout"><strong>Na véspera</strong>${P.vespera.map((v) => `<p class="hint">${esc(v)}</p>`).join('')}</section>` : ''}
    <section class="card">
      <h3>O que preparar, na ordem</h3>
      <p class="hint">Comece pelo que demora mais: enquanto a pressão e o forno trabalham, você adianta o resto.</p>
      <details class="pp-ordem"><summary>Antes de começar</summary><ul class="tips">
        <li>Ponha água para ferver primeiro: ela serve para branquear os legumes e para os grãos.</li>
        <li>Primeiro o que suja (descascar, lavar, picar, limpar carne), depois o que é limpo (cozinhar, montar). A tábua é lavada uma vez só.</li>
        <li>Legumes antes das carnes, ou em tábuas diferentes.</li>
        <li>Só acenda o fogo com tudo cortado. Um pano úmido embaixo da tábua impede que ela escorregue.</li>
        <li>Espere o vapor sumir antes de tampar os potes e deixe espaço no pote para o que vai ao freezer.</li>
      </ul></details>
      <ul class="pp-list">
        ${P.tarefas.map((t) => check(t.id, `<b>${esc(t.acao)} ${esc(t.nome.toLowerCase())}</b><small>${esc(t.quanto)} · ${t.porcoes} ${t.porcoes === 1 ? 'porção' : 'porções'}${t.porcao && !t.divisao ? ` de ~${t.porcao} g` : ''}</small>${t.divisao ? `<small class="pp-casa">🏠 ${t.divisao.map((x) => `${esc(x.nome)}: ${esc(x.quanto)}`).join(' · ')}</small>` : ''}<small class="pp-meta">${esc(t.onde)}${t.min ? ` · ${dur(t.min)}` : ''}${t.dica ? ` · ${esc(t.dica)}` : ''}</small>`, t.passos.length ? `<details class="pp-como"><summary>Como fazer</summary><ol>${t.passos.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></details>` : '')).join('')}
        ${P.receitas.map((r) => {
          const qt = `${String(r.porcoes).replace('.', ',')} ${r.porcoes > 1 ? 'porções' : 'porção'} para ${r.refeicoes} ${r.refeicoes === 1 ? 'refeição' : 'refeições'}${r.food.livro && r.food.pagina ? ` · ficha p. ${r.food.pagina}` : ''}`;
          if (r.modo !== 'montar') return check('rec_' + r.food.id, `<b>Fazer ${esc(r.food.nome)}</b><small>${qt}</small><small class="pp-meta">Aguenta bem pronto: divida nos potes (geladeira até 3 dias, o resto no freezer).</small>`);
          return check('rec_' + r.food.id, `<b>Deixar encaminhado: ${esc(r.food.nome)}</b><small>${qt}</small>${r.adiantar.length ? `<small class="pp-meta">Agora: ${esc(r.adiantar.join('; '))}.</small>` : ''}<small class="pp-meta">Na hora${r.naHora.length ? `: ${esc(r.naHora.join('; '))}` : ''}. Montar leva uns 5 a 10 minutos.</small>`);
        }).join('')}
        ${check('montar', `<b>Montar e etiquetar as marmitas</b><small>${P.marmitas.total} potes · ${dur(P.tempo.montar)} · escreva o dia e a refeição na tampa</small>`, `<details class="pp-como"><summary>Como fazer</summary><ol><li>Deixe tudo esfriar até parar de sair vapor (espalhado em travessas é mais rápido).</li><li>Abra a "Montagem das marmitas", aqui embaixo, e separe os potes de cada dia.</li><li>Pese ou use as medidas de cada item. Ponha o carboidrato e a proteína juntos e os legumes num canto; salada e molho vão em potes à parte.</li><li>Tampe, escreva o dia, a refeição e a data na tampa.</li><li>Os primeiros dias vão para a geladeira; o resto, para o freezer. Na noite anterior, passe a marmita do dia seguinte do freezer para a geladeira.</li></ol></details>`)}
      </ul>
      ${P.frescos.length ? `<h4>Melhor na hora (ou congelado do jeito certo)</h4>${P.frescos.map((f) => `<p class="hint">• ${esc(f)}</p>`).join('')}` : ''}
    </section>
    <section class="card cz cz-list"><h3>Para ir além</h3>${['metodo', 'temperos', 'graos', 'molhos', 'carneLegumes', 'finalizar', 'rendimento'].map((id) => guideLink(APRENDER.find((x) => x.id === id))).join('')}</section>
    ${P.receitas.length ? `<section class="card"><h3>Receitas da semana</h3>${P.receitas.map((r) => mealRecipeDetails(r.food).replace('<details class="bk-meal" open>', '<details class="bk-meal">')).join('')}</section>` : ''}
    <section class="card">
      <h3>Montagem das marmitas</h3>
      <p class="hint">Quanto vai em cada pote, refeição por refeição.</p>
      ${P.porDia.filter((d) => d.refeicoes.length).map((d) => `<details class="pp-dia"><summary>${DIAS[new Date(d.date + 'T12:00:00').getDay()]}, ${dateBR(d.date)}${d.refeicoes.some((r) => r.freezer) ? ' · ❄️ freezer' : ' · geladeira'}</summary>
        ${d.refeicoes.map((r) => `<div class="pp-ref"><b>${esc(r.nome)}${r.montar ? ' · montar na hora' : ''}</b><ul>${r.items.map((it) => `<li><span>${esc(it.food.nome.replace(/\s*\(.*?\)/, ''))}</span> <span class="pp-g">${esc(portionLabel(it.food, it.g))}</span></li>`).join('')}</ul></div>`).join('')}
      </details>`).join('')}
    </section>`}`;
}

// ---------- Minha casa (cardápio dividido com quem mora junto) ----------
// Endereço e senha da casa ficam só neste aparelho (não vão no backup nem para o nutri).
const CASA_CFG = 'nutri:casa', CASA_DADOS = 'nutri:casa-dados';
function casaCfg() { try { return JSON.parse(localStorage.getItem(CASA_CFG)) || null; } catch { return null; } }
function setCasaCfg(c) { if (c) localStorage.setItem(CASA_CFG, JSON.stringify(c)); else { localStorage.removeItem(CASA_CFG); localStorage.removeItem(CASA_DADOS); casaDados = null; } }
let casaDados = (() => { try { return JSON.parse(localStorage.getItem(CASA_DADOS)) || null; } catch { return null; } })();
if (casaDados) registrarReceitasDaCasa(casaDados);
function guardarCasa(d) { casaDados = d; registrarReceitasDaCasa(d); localStorage.setItem(CASA_DADOS, JSON.stringify(d)); }
function naCasa() { return !!casaCfg() && !isDemo(); }
function casaAtiva() { return naCasa() && !!casaDados && !usingOwnPlan(); }
function outrosDaCasa() { return (casaDados?.membros || []).filter((m) => m.id !== casaDados.eu); }
// Compras e preparo somam as porções da casa toda (quem cozinha vê o total).
function casaSoma() { return casaAtiva() && casaCfg()?.somar !== false && outrosDaCasa().length > 0; }
// Ela escolheu outro prato só para ela numa refeição que a casa divide.
function casaPessoal(mealId, date = viewDate) { return casaAtiva() && !!casaDoDia(casaDados, date)?.[mealId] && state.days[date]?.receitas?.[mealId] !== undefined; }
const primeiroNome = () => (state.profile.nome || '').trim().split(/\s+/)[0] || '';
const nomesJuntos = (l) => (l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1] : l[0] || '');

function nomePrato(p) {
  if (!p) return '';
  if (p.receita) return FOOD_BY_ID[p.receita]?.nome || p.rx?.nome || 'Receita';
  const nm = (id) => FOOD_BY_ID[id]?.nome.replace(/\s*\(.*?\)/, '').replace(/ (cozid[oa]s?|grelhad[oa]|assad[oa]|refogad[oa]|natural|desnatad[oa])$/i, '').toLowerCase();
  const l = ['prot', 'carb', 'leg', 'fruta'].map((k) => p.slots?.[k] && nm(p.slots[k])).filter(Boolean);
  const t = nomesJuntos(l);
  return t ? t[0].toUpperCase() + t.slice(1) : '';
}

function casaInfoLinha() {
  if (!casaAtiva()) return '';
  const o = outrosDaCasa();
  if (!o.length) return `<p class="casa-linha">🏠 Você está na casa "${esc(casaDados.casa.nome)}". Quando mais alguém entrar, as quantidades da casa toda aparecem aqui. <a href="#casa">Convidar</a></p>`;
  return `<p class="casa-linha">🏠 ${casaSoma() ? `Somando as porções de ${esc(nomesJuntos(o.map((m) => m.nome)))} nas refeições da casa.` : 'Só as suas porções.'} <button class="link" data-act="casa-somar">${casaSoma() ? 'Ver só as minhas' : 'Somar a casa toda'}</button></p>`;
}

// Dentro da refeição: prato da casa ou "só você", com as escolhas.
function casaNaRefeicao(meal, r) {
  const date = viewDate;
  const pc = casaDoDia(casaDados, date)?.[meal.id];
  const o = outrosDaCasa();
  const quem = o.length ? nomesJuntos(o.map((m) => m.nome)) : 'a casa';
  const pick = ui.recipeFor === meal.id ? recipePicker(meal.id) : '';
  if (r.casa) {
    return `<div class="casa-ref">
      <p><b>🏠 Prato da casa</b>${pc?.trocado ? ` · escolhido por ${esc(pc.trocado)}` : ''}</p>
      <p class="hint">Você e ${esc(quem)} comem o mesmo prato, cada um na porção da própria meta. As quantidades acima são as suas.</p>
      <div class="row more">
        <button class="link" data-act="recipe-for" data-meal="${meal.id}" data-casa="">${ui.recipeFor === meal.id && !ui.recipeCasa ? 'Fechar receitas' : '🍽️ Comer outra coisa só eu'}</button>
        <button class="link" data-act="recipe-for" data-meal="${meal.id}" data-casa="1">${ui.recipeFor === meal.id && ui.recipeCasa ? 'Fechar receitas' : '🏠 Mudar o prato da casa'}</button>
        ${pc?.receita ? `<button class="link" data-act="casa-sem" data-meal="${meal.id}">Casa sem receita</button>` : ''}
      </div>
      ${ui.recipeFor === meal.id ? `<p class="hint">${ui.recipeCasa ? `Escolha a receita para todo mundo. Muda para ${esc(quem)} também.` : 'Escolha o que você vai comer. O prato da casa continua igual para os outros.'}</p>${pick}` : ''}
    </div>`;
  }
  const escolhida = state.days[date]?.receitas?.[meal.id];
  return `<div class="casa-ref pessoal">
    <p><b>🍽️ Só você</b> · a casa vai de ${esc(nomePrato(pc) || 'outro prato')}</p>
    <div class="row more">
      <button class="link" data-act="casa-voltar" data-meal="${meal.id}">🏠 Voltar ao prato da casa</button>
      <button class="link" data-act="recipe-for" data-meal="${meal.id}" data-casa="">${ui.recipeFor === meal.id ? 'Fechar receitas' : escolhida ? 'Trocar receita' : '📚 Usar uma receita'}</button>
    </div>
    ${pick}
  </div>`;
}

let casaRodando = null, casaEnviado = '', casaT = null;
function agendarCasa() { if (!naCasa()) return; clearTimeout(casaT); casaT = setTimeout(() => casaSync(), 4000); }
/** Puxa a casa, monta os dias que faltam e manda as porções dela. */
function casaSync(avisar = false) {
  const cfg = casaCfg();
  if (!cfg || isDemo()) return Promise.resolve();
  if (casaRodando) return casaRodando;
  casaRodando = (async () => {
    try {
      let d = await lerCasa(cfg);
      guardarCasa(d);
      const naoCome = [...(state.excluded || [])].sort();
      const eu = d.membros.find((m) => m.id === d.eu);
      // O que ela não come vai antes: o servidor remonta os próximos dias para o prato servir a todos.
      if (JSON.stringify([...(eu?.naoCome || [])].sort()) !== JSON.stringify(naoCome)) { d = await atualizarEu(cfg, { naoCome }); guardarCasa(d); }
      if (!usingOwnPlan()) {
        const falta = diasFaltando(d, todayStr(), naoComeDaCasa(d, state.excluded), { receitasPorDia: state.prefs?.receitasPorDia ?? 1, loteDe: (date) => loteDoDia(date, naoComeDaCasa(d, state.excluded)) });
        if (Object.keys(falta).length) { d = await gravarDias(cfg, falta); guardarCasa(d); }
      }
      const porcoes = usingOwnPlan() ? {} : minhasPorcoes(weekMeals(datasDaCasa(todayStr())));
      const envio = JSON.stringify(porcoes);
      if (envio !== casaEnviado || JSON.stringify(eu?.porcoes || {}) !== envio) { d = await atualizarEu(cfg, { porcoes }); guardarCasa(d); casaEnviado = envio; }
      if (avisar) toast('Casa atualizada');
      if (!ui.sheet) render();
    } catch (e) {
      if (e.status === 401) { setCasaCfg(null); toast('Você não está mais na casa.'); render(); }
      else if (avisar) toast(e.message || 'Sem internet agora. Tento de novo depois.');
    } finally { casaRodando = null; }
  })();
  return casaRodando;
}

async function casaTrocar(date, mealId, recipeId) {
  const cfg = casaCfg();
  if (!cfg) return;
  const prato = recipeId === null ? null : pratosDoDia(date, naoComeDaCasa(casaDados, state.excluded), { escolhidos: { [mealId]: recipeId } })[mealId];
  try {
    guardarCasa(await trocarPrato(cfg, date, mealId, prato));
    // Ela volta a seguir a casa nessa refeição.
    const dd = state.days[date];
    if (dd?.receitas && mealId in dd.receitas) { const { [mealId]: _x, ...resto } = dd.receitas; dd.receitas = resto; }
    toast(recipeId === null ? 'A casa volta ao prato do app' : 'Prato da casa trocado para todo mundo');
    persist();
  } catch (e) { toast(e.message); }
}

function renderCasa() {
  const cfg = casaCfg();
  const conv = ui.casaConvite;
  const nomeEu = esc(primeiroNome());
  const explica = `<ul class="tips">
      <li>Almoço, jantar, café e lanches saem com os <b>mesmos pratos</b> para todo mundo da casa.</li>
      <li>Cada pessoa come a <b>porção do próprio objetivo</b>: quem quer emagrecer come menos arroz e mandioca, quem quer ganhar peso come mais.</li>
      <li>Deu vontade de outra coisa? Na refeição, toque em <b>Comer outra coisa só eu</b>. O prato dos outros não muda.</li>
      <li>Quem cozinha vê nas <b>Compras</b> e no <b>Preparo</b> a quantidade da casa toda e quanto vai para cada um.</li>
    </ul>`;
  const privac = `<details class="casa-priv"><summary>O que a casa vê de mim?</summary><p class="hint">Só o seu nome, os alimentos que você não come (para o prato servir a todos) e as suas porções nas refeições da casa nas próximas 2 semanas. Peso, medidas, metas, ciclo, fotos e registros ficam só no seu aparelho. A casa some do servidor se ninguém abrir o app por 90 dias.</p></details>`;
  if (isDemo()) return `<section class="card"><h2>🏠 Minha casa</h2><p class="muted">Saia do modo demonstração para criar ou entrar numa casa.</p></section>`;
  if (!cfg) {
    return `<section class="card casa-head">
      <div class="cz-label">Cozinhar uma vez para todos</div>
      <h2>🏠 Minha casa</h2>
      <p class="hint">Mora com alguém que também usa o Nutri de Bolso? Juntem os planos: a casa come a mesma comida e cada um segue o próprio plano.</p>
      ${explica}
    </section>
    ${conv ? `<section class="card callout"><h3>Convite para a casa "${esc(conv.nome)}"</h3>
      <form data-form="casa-entrar" class="stack"><label>Seu nome na casa <input name="eu" value="${nomeEu}" maxlength="30" required></label>
      <button class="primary">Entrar na casa</button></form>${privac}</section>` : ''}
    <section class="card"><h3>Criar a casa</h3>
      <form data-form="casa-criar" class="stack">
        <label>Nome da casa <input name="nome" placeholder="Ex.: Casa da Ariela e do Pedro" maxlength="30"></label>
        <label>Seu nome na casa <input name="eu" value="${nomeEu}" maxlength="30" required></label>
        <button class="primary">Criar e pegar o link</button>
      </form>
      ${privac}
    </section>
    <section class="card"><h3>Recebi um link</h3>
      <p class="hint">Abra o link no celular, ou cole aqui.</p>
      <form data-form="casa-link" class="row"><input name="link" placeholder="Cole o link da casa" class="grow"><button>Abrir</button></form>
    </section>`;
  }
  const d = casaDados;
  const link = linkDaCasa(cfg, location.origin + location.pathname);
  const dias = datasDaCasa(todayStr()).slice(0, 7);
  const refs = MEALS.filter((m) => dias.some((dt) => d?.cardapio?.[dt]?.[m.id]));
  return `<section class="card casa-head">
      <div class="cz-label">Cozinhar uma vez para todos</div>
      <h2>🏠 ${esc(d?.casa?.nome || cfg.nome || 'Minha casa')}</h2>
      ${usingOwnPlan() ? '<p class="callout hint">Você está usando <b>Meu plano</b> (o plano do nutricionista). O cardápio da casa vale para o cardápio automático: desligue Meu plano para comer os pratos da casa.</p>' : ''}
      <ul class="casa-pessoas">${(d?.membros || []).map((m) => `<li><span class="casa-av">${esc((m.nome || '?')[0].toUpperCase())}</span><b>${esc(m.nome)}${m.id === d.eu ? ' (você)' : ''}</b></li>`).join('')}</ul>
      ${(d?.membros || []).length < 2 ? '<p class="hint">Mande o link para quem mora com você. A pessoa instala o app, abre o link e entra.</p>' : ''}
      <div class="row"><button class="primary" data-act="casa-compartilhar">📤 Mandar o link da casa</button><button data-act="casa-copiar">Copiar link</button></div>
      <input class="casa-link" readonly value="${esc(link)}" aria-label="Link da casa">
      <div class="row"><a class="button" href="#compras">🛒 Compras da casa</a><a class="button" href="#preparo">🍱 Preparo da casa</a></div>
    </section>
    <section class="card"><h3>Cardápio da casa</h3>
      <p class="hint">Os pratos que todo mundo come. As quantidades de cada um estão no plano de cada pessoa.</p>
      ${d ? dias.map((dt) => `<details class="casa-dia" ${dt === todayStr() ? 'open' : ''}><summary>${DIAS[new Date(dt + 'T12:00:00').getDay()]}, ${dateBR(dt).slice(0, 5)}</summary><ul class="plain">${refs.map((m) => {
        const p = d.cardapio?.[dt]?.[m.id];
        const so = state.days[dt]?.receitas?.[m.id] !== undefined;
        return p ? `<li><b>${esc(m.nome)}:</b> ${esc(nomePrato(p))}${p.trocado ? ` <small>(${esc(p.trocado)})</small>` : ''}${so ? ' <small>· você come outra coisa</small>' : ''}</li>` : '';
      }).join('')}</ul></details>`).join('') : '<p class="muted">Carregando…</p>'}
      <div class="row"><button data-act="casa-atualizar">↻ Atualizar</button></div>
    </section>
    <section class="card"><h3>Como funciona</h3>${explica}${privac}
      <button class="link danger" data-act="casa-sair">Sair da casa</button>
    </section>`;
}

// ---------- Meu plano ----------
function renderPlanEditor() {
  const plan = state.plan;
  const avg = planAverage(plan);
  return `
    <a class="back" href="#hoje">‹ Voltar</a>
    <section class="card">
      <h2>Meu plano</h2>
      <p class="hint">Monte suas refeições com quantas opções quiser (por exemplo, o plano da sua nutricionista). No dia, você escolhe a opção de cada refeição.</p>
      <label class="switch"><input type="checkbox" data-act="plan-active" ${plan.ativo ? 'checked' : ''}> Usar meu plano no lugar do cardápio automático</label>
      <div class="row"><a class="button primary" href="#importar">📄 Importar plano do nutricionista</a>
      <button data-act="plan-generate">✨ Montar plano com 3 opções por refeição</button></div>
      ${plan.refeicoes.length ? `<p class="goal">Média do plano: <strong>${fmt(avg.kcal)} kcal</strong> · P ${fmt(avg.p)} g · C ${fmt(avg.c)} g · G ${fmt(avg.f)} g</p>` : `<button data-act="plan-starter">Começar com café, almoço, lanche e jantar</button>`}
    </section>
    <a class="cz-quick" href="#guia">Guia de cozinha e utensílios ›</a>
    ${plan.refeicoes.map((m) => `<section class="card plan-meal">
      <div class="grid-meal">
        <input value="${esc(m.nome)}" data-act="pm-name" data-meal="${m.id}" aria-label="Nome da refeição">
        <input type="time" value="${esc(m.hora || '')}" data-act="pm-time" data-meal="${m.id}" aria-label="Horário">
        <button class="link danger" data-act="pm-del" data-meal="${m.id}">Apagar</button>
      </div>
      ${m.opcoes.map((o, i) => {
        const t = optionTotal(o);
        return `<div class="option-box">
          <div class="row-between"><input class="opt-name" value="${esc(o.nome || 'Opção ' + (i + 1))}" data-act="po-name" data-meal="${m.id}" data-opt="${o.id}" aria-label="Nome da opção"><button class="link danger" data-act="po-del" data-meal="${m.id}" data-opt="${o.id}">Apagar opção</button></div>
          <ul class="items">${o.itens.map((it, k) => {
            const f = FOODS.find((x) => x.id === it.foodId);
            return `<li><div class="item-line"><span>${esc(f?.nome || 'Alimento removido')}</span><span class="portion">${f ? esc(portionLabel(f, it.g)) : ''} <button class="link danger" data-act="pi-del" data-meal="${m.id}" data-opt="${o.id}" data-i="${k}" aria-label="Remover">✕</button></span></div></li>`;
          }).join('')}</ul>
          <form class="add-item" data-form="plan-item" data-meal="${m.id}" data-opt="${o.id}">
            <input name="food" list="foodlist" placeholder="Adicionar alimento" required autocomplete="off" aria-label="Alimento">
            <input name="g" type="number" min="1" max="2000" inputmode="decimal" placeholder="g" required aria-label="Gramas">
            <button>+</button>
          </form>
          <div class="meal-total">${fmt(t.kcal)} kcal · P ${fmt(t.p)} g · C ${fmt(t.c)} g · G ${fmt(t.f)} g</div>
        </div>`;
      }).join('')}
      ${combinadosHtml(m.id, state.days[todayStr()])}
      <button data-act="po-add" data-meal="${m.id}">+ Opção</button>
    </section>`).join('')}
    <section class="card">
      <form data-form="plan-meal" class="add-item">
        <input name="nome" placeholder="Nova refeição (ex.: Ceia)" required maxlength="40" aria-label="Nome da refeição">
        <input name="hora" type="time" aria-label="Horário">
        <button>+</button>
      </form>
      <p class="hint">Não achou um alimento? Cadastre em <a href="#alimentos">Alimentos</a>.</p>
    </section>
    ${foodDatalist()}`;
}

/** Alimentos combinados com o nutri para uma refeição (todo dia + só hoje), com a chave original de cada um. */
function combinadosDe(mealId, day) {
  const out = [];
  const bate = (k) => k === mealId || (usingOwnPlan() && refeicaoDoPlano(state.plan, k)?.id === mealId);
  for (const [k, l] of Object.entries(state.prefs?.adicoes || {})) if (bate(k)) l.forEach((x) => out.push({ ...x, key: k, sempre: true }));
  for (const [k, l] of Object.entries(day?.adicoes || {})) if (bate(k)) l.forEach((x) => out.push({ ...x, key: k, sempre: false }));
  return out.filter((x) => FOOD_BY_ID[x.foodId] && x.g > 0);
}
function combinadosHtml(mealId, day) {
  const c = combinadosDe(mealId, day);
  return c.length ? `<div class="plan-combo">${c.map((x) => `<p>✨ <b>${esc(FOOD_BY_ID[x.foodId].nome)}</b> ${esc(portionLabel(FOOD_BY_ID[x.foodId], x.g))} · ${x.sempre ? 'todo dia' : 'só hoje'}, combinado com o nutri <button class="link danger" data-act="adicao-del" data-meal="${esc(x.key)}" data-food="${x.foodId}" data-sempre="${x.sempre ? 1 : ''}">Tirar</button></p>`).join('')}</div>` : '';
}

function findPlanMeal(id) { return state.plan.refeicoes.find((m) => m.id === id); }

// ---------- Importar plano do nutricionista ----------
function renderImport() {
  ui.imp ||= { plano: null, erro: '', loading: false };
  const I = ui.imp;
  const head = `<a class="back" href="#plano">‹ Voltar</a>`;
  if (!I.plano) {
    return `${head}
    <section class="card">
      <h2>Importar plano do nutricionista</h2>
      <p class="hint">Escolha o PDF do seu plano alimentar. O app lê as refeições, as opções e as quantidades, e mostra tudo para você conferir antes de salvar. O arquivo é lido aqui no seu aparelho e não é enviado para lugar nenhum.</p>
      <label class="button primary wide">${I.loading ? 'Lendo o PDF…' : '📄 Escolher o PDF do plano'}<input type="file" accept="application/pdf,.pdf" data-act="imp-file" hidden ${I.loading ? 'disabled' : ''}></label>
      ${I.erro ? `<p class="error">${esc(I.erro)}</p>` : ''}
      <details class="mt"><summary>Não tem PDF? Cole o texto do plano</summary>
        <form data-form="imp-text"><textarea name="texto" rows="8" placeholder="Café da manhã&#10;Opção 1&#10;Pão integral 2 fatias (50 g)&#10;Ovo 2 unidades"></textarea><button class="primary">Ler texto</button></form>
      </details>
    </section>`;
  }
  const P = I.plano;
  const nItens = P.refeicoes.flatMap((m) => m.opcoes.flatMap((o) => o.itens));
  const faltam = nItens.filter((it) => !it.foodId && !it.ignorar).length;
  return `${head}
    <section class="card">
      <h2>Confira o plano</h2>
      <p class="hint">Achei ${P.refeicoes.length} refeições e ${nItens.length} alimentos. Confira cada linha: à esquerda, o que está no PDF; embaixo, o alimento do app e a quantidade. ${faltam ? `<b>${faltam} ${faltam === 1 ? 'linha precisa' : 'linhas precisam'} que você escolha o alimento</b> (ou marque "ignorar").` : 'Tudo reconhecido!'} As listas de substituição ("ou…") e os modos de preparo ficaram de fora.</p>
      <div class="row"><button class="primary" data-act="imp-save" ${faltam ? 'disabled' : ''}>Salvar como meu plano</button><button data-act="imp-reset">Escolher outro arquivo</button></div>
    </section>
    ${P.refeicoes.map((m, mi) => `<section class="card imp-meal">
      <div class="grid-meal">
        <input value="${esc(m.nome)}" data-act="imp-mname" data-m="${mi}" aria-label="Nome da refeição">
        <input type="time" value="${esc(m.hora || '')}" data-act="imp-mhora" data-m="${mi}" aria-label="Horário">
        <button class="link danger" data-act="imp-mdel" data-m="${mi}">Tirar</button>
      </div>
      ${m.opcoes.map((o, oi) => {
        const t = sumMacros(o.itens.filter((it) => it.foodId && !it.ignorar).map((it) => macrosOf(FOOD_BY_ID[it.foodId], it.g)));
        return `<div class="option-box">
          <div class="row-between"><strong>${esc(o.nome)}</strong><small>${fmt(t.kcal)} kcal · P ${fmt(t.p)} g</small></div>
          <ul class="imp-items">${o.itens.map((it, ii) => {
            const f = it.foodId ? FOOD_BY_ID[it.foodId] : null;
            const k = `${mi}.${oi}.${ii}`;
            return `<li class="${!f && !it.ignorar ? 'need' : ''}${it.ignorar ? ' ign' : ''}">
              <small class="imp-src">${esc(it.texto)}</small>
              <div class="imp-row">
                <input list="foodlist-base" value="${f ? esc(f.nome) : ''}" placeholder="Escolha o alimento" data-act="imp-food" data-k="${k}" aria-label="Alimento" ${it.ignorar ? 'disabled' : ''}>
                <label class="ed-g"><input type="number" min="1" max="3000" inputmode="decimal" value="${Math.round(it.g)}" data-act="imp-g" data-k="${k}" aria-label="Gramas" ${it.ignorar ? 'disabled' : ''}>g</label>
                <label class="imp-ign"><input type="checkbox" data-act="imp-ign" data-k="${k}" ${it.ignorar ? 'checked' : ''}> ignorar</label>
              </div>
              ${!f && !it.ignorar ? (ui.impNew === k ? `<form class="ed-form" data-form="imp-novo" data-k="${k}">
                <label>Nome <input name="nome" required maxlength="60" value="${esc(it.nome)}"></label>
                <p class="hint">Valores por 100 g, da embalagem (se ela mostrar por porção, converta para 100 g).</p>
                <div class="grid2">
                  <label>Calorias (kcal) <input name="kcal" type="number" min="0" max="900" step="1" inputmode="decimal" required></label>
                  <label>Proteína (g) <input name="p" type="number" min="0" max="100" step="0.1" inputmode="decimal" required></label>
                  <label>Carboidrato (g) <input name="c" type="number" min="0" max="100" step="0.1" inputmode="decimal" required></label>
                  <label>Gordura (g) <input name="f" type="number" min="0" max="100" step="0.1" inputmode="decimal" required></label>
                </div>
                <div class="row"><button class="primary">Cadastrar e usar</button><button type="button" data-act="imp-new" data-k="">Cancelar</button></div>
              </form>` : `<div class="imp-more">
                <button class="link" data-act="imp-online" data-k="${k}">${ui.impOn?.k === k && ui.impOn.loading ? 'Buscando…' : '🔎 Buscar na internet (Open Food Facts)'}</button>
                <button class="link" data-act="imp-new" data-k="${k}">+ Cadastrar à mão</button>
              </div>
              ${ui.impOn?.k === k && ui.impOn.list ? (ui.impOn.list.length ? `<div class="subs">${ui.impOn.list.map((o, j) => `<button data-act="imp-pick" data-k="${k}" data-j="${j}">${esc(o.nome)}${o.marca ? ` <small>· ${esc(o.marca)}</small>` : ''} <small>${fmt(o.kcal)} kcal/100 g</small></button>`).join('')}</div>` : '<p class="muted">Nada encontrado na internet. Tente cadastrar à mão.</p>') : ''}`) : ''}
            </li>`;
          }).join('')}</ul>
        </div>`;
      }).join('')}
    </section>`).join('')}
    <section class="card"><div class="row"><button class="primary" data-act="imp-save" ${faltam ? 'disabled' : ''}>Salvar como meu plano</button></div>
      <p class="hint">Não achou um alimento na lista? Cadastre em <a href="#alimentos">Alimentos</a> e volte aqui: o que você já conferiu fica guardado.</p></section>
    ${foodDatalist(true)}`;
}

function impItem(k) {
  const [mi, oi, ii] = k.split('.').map(Number);
  return ui.imp.plano.refeicoes[mi].opcoes[oi].itens[ii];
}

async function importPlanFile(file) {
  ui.imp.loading = true; ui.imp.erro = ''; render();
  try {
    const text = await pdfToText(file);
    readPlanText(text);
  } catch (err) {
    console.error(err);
    ui.imp.erro = 'Não consegui ler este PDF. Se ele for uma foto escaneada, cole o texto do plano no campo abaixo.';
  }
  ui.imp.loading = false;
  render();
}

function readPlanText(text) {
  const plano = parsePlanText(text, FOODS);
  if (!plano.refeicoes.length) { ui.imp.erro = 'Não encontrei refeições nesse texto. Confira se ele tem os nomes das refeições (café da manhã, almoço…) e as quantidades.'; return; }
  ui.imp.plano = plano;
}

function saveImportedPlan() {
  const P = ui.imp.plano;
  if (state.plan.refeicoes.some((r) => r.opcoes.some((o) => o.itens.length)) && !confirm('Trocar o seu plano atual pelo plano importado?')) return;
  state.plan = {
    ativo: true,
    origem: 'nutricionista',
    refeicoes: P.refeicoes.map((m) => ({
      id: uid(), nome: m.nome, hora: m.hora,
      opcoes: m.opcoes.map((o) => ({ id: uid(), nome: o.nome, itens: o.itens.filter((it) => it.foodId && !it.ignorar).map((it) => ({ foodId: it.foodId, g: Math.round(it.g) })) })).filter((o) => o.itens.length),
    })).filter((m) => m.opcoes.length),
  };
  ui.imp = null;
  persist();
  location.hash = '#hoje';
  toast('Plano do nutricionista salvo e ativado');
}

// ---------- Adicionar alimento (diário) ----------
function routeParam() { return decodeURIComponent((location.hash.slice(1).split('/')[1]) || ''); }

function mealChoices() {
  const meals = usingOwnPlan() ? state.plan.refeicoes : MEALS;
  return [...meals.map((m) => ({ id: m.id, nome: m.nome })), { id: 'extra', nome: 'Extra / fora de hora' }];
}

function renderAdd() {
  ui.add ||= { q: '', online: null, loading: false, error: '', sel: null, scanning: false, notFound: '' };
  const A = ui.add;
  const meal = routeParam() || 'extra';
  return `
    <a class="back" href="#hoje">‹ Voltar</a>
    <section class="card">
      <h2>Adicionar alimento</h2>
      <label>Refeição <select data-act="add-meal">${mealChoices().map((m) => `<option value="${m.id}" ${m.id === meal ? 'selected' : ''}>${esc(m.nome)}</option>`).join('')}</select></label>
      <div class="search-row">
        <input type="search" data-act="add-q" value="${esc(A.q)}" placeholder="Buscar: arroz, pão de queijo, marca…" aria-label="Buscar alimento" autocomplete="off">
        <button data-act="scan" aria-label="Ler código de barras">📷</button>
      </div>
      ${A.scanning ? `<div class="scanner"><video id="scan-video" muted playsinline></video><div class="scan-line"></div><button data-act="scan-stop">Cancelar</button><small>Aponte para o código de barras da embalagem.</small></div>` : ''}
      ${A.error ? `<p class="error">${esc(A.error)}</p>` : ''}
    </section>
    ${A.notFound ? renderNotFound(A.notFound) : ''}
    <div id="add-results">${addBody()}</div>`;
}

function addBody() {
  const A = ui.add;
  if (A.notFound) return '';
  if (A.sel) return `<section class="card">${pkPanel(A, 'add', { botao: 'Adicionar ao diário' })}</section>`;
  return `<section class="card pk-card">${pkResultsHtml(A, 'add')}</section>`;
}

function renderNotFound(code) {
  return `<section class="card">
    <h3>Código ${esc(code)} não encontrado</h3>
    <p class="hint">Cadastre com a tabela nutricional da embalagem, do jeito que ela está (por porção ou por 100 g). Da próxima vez, o app reconhece o código.</p>
    <form data-form="barcode-food">
      ${rotuloFields()}
      <div class="row"><button class="primary">Cadastrar</button><button type="button" data-act="add-unsel">Cancelar</button></div>
    </form>
  </section>`;
}

function saveFoundFood(f) {
  // Guarda produtos da internet em Meus alimentos, para aparecerem na busca local depois.
  const exist = state.customFoods.find((x) => (f.codigo && x.codigo === f.codigo) || (f.baseId && x.baseId === f.baseId) || (x.nome === f.nome && (x.marca || '') === (f.marca || '')));
  if (exist) return FOODS.find((x) => x.id === exist.id) || exist;
  const { _n, ...limpo } = f;
  const food = { ...limpo, id: 'c_' + uid() };
  if (f.baseId) food.base = true;
  state.customFoods.push(food);
  refreshFoods();
  return FOODS.find((x) => x.id === food.id);
}

function logFood(food, g, refeicao, rotulo) {
  const day = getDay(viewDate);
  day.extras.push({ id: uid(), nome: `${food.nome} (${rotulo || portionLabel(food, g)})`, tipo: 'comida', refeicao, foodId: food.id, g, ...macrosOf(food, g) });
  if (refeicao && refeicao !== 'extra' && !day.meals[refeicao]) day.meals[refeicao] = { status: 'fora', diario: true, eaten: { kcal: 0, p: 0, c: 0, f: 0 } };
}

let stopScan = null;
async function beginScan() {
  ui.add.scanning = true; ui.add.error = ''; ui.add.notFound = ''; ui.add.sel = null;
  render();
  try {
    stopScan = await startScanner($('#scan-video'), async (code) => {
      stopScan = null;
      ui.add.scanning = false;
      if (navigator.vibrate) navigator.vibrate(80);
      const local = findByBarcode(code);
      if (local) { pkSelect(ui.add, local); return render(); }
      ui.add.loading = true; render();
      try {
        const f = await productOFF(code);
        ui.add.loading = false;
        if (f) pkSelect(ui.add, f); else ui.add.notFound = code;
      } catch {
        ui.add.loading = false; ui.add.notFound = code;
        ui.add.error = 'Sem internet para consultar o código. Você pode cadastrar à mão.';
      }
      render();
    });
  } catch (err) {
    ui.add.scanning = false;
    ui.add.error = err.name === 'NotAllowedError' ? 'A câmera foi bloqueada. Libere o acesso à câmera para este site nas configurações do navegador.' : (err.message || 'Não deu para abrir a câmera.');
    render();
  }
}
function endScan() { if (stopScan) { stopScan(); stopScan = null; } if (ui.add) ui.add.scanning = false; }

// ---------- Receitas ----------
// Escolher uma receita para a refeição: as do app e as suas, e as dos livros pela busca.
function recipePicker(mealId) {
  return `<div class="recipe-picker">
    <input type="search" placeholder="Buscar receita (nome ou ingrediente)" data-act="rp-q" data-meal="${mealId}" value="${esc(ui.rpQ || '')}">
    <div class="subs" id="rp-results">${recipePickerResults(mealId)}</div>
  </div>`;
}

function recipePickerResults(mealId) {
  const q = ui.rpQ || '';
  const pick = (f, extra = '') => `<button data-act="recipe-pick" data-meal="${mealId}" data-food="${esc(f.id)}">${esc(f.nome)} <small>${extra}${fmt(f.kcal * f.unidade.g / 100)} kcal/porção</small></button>`;
  const own = FOODS.filter((f) => f.receita && !f.livro && (!q || norm(f.nome).includes(norm(q))));
  const blocked = new Set(state.excluded);
  const books = searchBookRecipes(bookRecipes(state), q).filter((r) => !blocked.has('r_' + r.id)).slice(0, q ? 40 : 15);
  const ofBook = books.map((r) => FOOD_BY_ID['r_' + r.id]).filter(Boolean);
  const out = own.map((f) => pick(f)).join('') + ofBook.map((f) => pick(f, '📚 ')).join('');
  return out || '<p class="muted">Nenhuma receita encontrada.</p>';
}

// As oito categorias vêm do mesmo dicionário usado na importação.
const TIPOS = [['', 'Todas'], ...Object.entries(BOOK_CATEGORIES)];

function favoriteButton(r) {
  const marked = (state.receitasFavoritas || []).includes(r.id);
  return `<button class="bk-star" data-act="bk-star" data-id="${esc(r.id)}" aria-pressed="${marked}" aria-label="${marked ? 'Remover dos favoritos' : 'Favoritar'} · ${esc(r.nome)}">${marked ? '★' : '☆'}</button>`;
}

function ownRecipeCard(r) {
  const t = recipeTotals(r);
  const n = r.rendimento || 1;
  const open = ui.recipeOpen === r.id;
  const own = !r.id.startsWith('b_');
  return `<section class="card recipe">
    ${favoriteButton(r)}
    <button class="guide-head" data-act="recipe-open" aria-expanded="${open}" data-id="${esc(r.id)}"><span class="rname"><strong>${esc(r.nome)}</strong><small>${fmt(t.kcal / n)} kcal por porção · P ${fmt(t.p / n)} C ${fmt(t.c / n)} G ${fmt(t.f / n)}</small></span><span class="chev">${open ? '▾' : '▸'}</span></button>
    ${open ? `<div class="recipe-body">
      <p class="muted">Rende ${n} porç${n > 1 ? 'ões' : 'ão'}${r.tempo ? ` · ⏱ ${esc(r.tempo)}` : ''}</p>
      <h4>Ingredientes (receita inteira)</h4>
      <ul>${r.ingredientes.map((i) => { const f = FOODS.find((x) => x.id === i.foodId); return `<li>${esc(f?.nome || '?')}: ${f ? esc(portionLabel(f, i.g)) : i.g + ' g'}</li>`; }).join('')}</ul>
      ${r.preparo ? `<h4>Modo de preparo</h4><p>${esc(r.preparo).replace(/\n/g, '<br>')}</p>` : ''}
      ${own ? `<div class="row"><button data-act="recipe-edit" data-id="${r.id}">Editar</button><button class="danger" data-act="recipe-del" data-id="${r.id}">Apagar</button></div>` : `<button data-act="recipe-copy" data-id="${r.id}">Copiar para editar</button>`}
    </div>` : ''}
  </section>`;
}

// Receita escolhida numa refeição: ingredientes e, quando a receita tem, o passo a passo.
function mealRecipeDetails(food) {
  const id = food.id.slice(2);
  const own = allRecipes(state.receitas || []).find((r) => r.id === id);
  if (own) {
    const n = own.rendimento || 1;
    return `<details class="bk-meal" open><summary>Receita · ${esc(own.nome)}</summary>
      <h4>Ingredientes (receita inteira, rende ${n} porç${n > 1 ? 'ões' : 'ão'})</h4>
      <ul>${own.ingredientes.map((i) => { const f = FOODS.find((x) => x.id === i.foodId); return `<li>${esc(f?.nome || '?')}: ${f ? esc(portionLabel(f, i.g)) : i.g + ' g'}</li>`; }).join('')}</ul>
      ${own.preparo ? `<h4>Passo a passo</h4><ol class="passos">${passos(own.preparo)}</ol>` : '<p class="hint">Esta receita ainda não tem passo a passo. Você pode escrever em Plano → Receitas → Editar.</p>'}
    </details>`;
  }
  const rec = bookRecipes(state).find((r) => r.id === id) || ACERVO.find((r) => r.id === id);
  if (!rec) return '';
  return `<details class="bk-meal" open><summary>Receita · ${esc(rec.nome)}</summary>
    <h4>Ingredientes</h4>
    <ul>${(rec.ingredientesTexto || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <p class="hint">Quantidades da ficha original. A porção do cardápio pode variar.</p>
    ${rec.preparo ? renderSteps(rec)
      : rec.link ? `<p><a href="${esc(rec.link)}" target="_blank" rel="noopener">Abrir o passo a passo</a></p>`
      : numeroFicha(rec.id) ? '<p class="hint">Carregue os preparos em Plano → Receitas.</p>' : ''}
  </details>`;
}
const passos = (t) => (Array.isArray(t) ? t : String(t).split(/\n+/)).map((x) => String(x).replace(/^\s*\d+[.)-]\s*/, '').trim()).filter(Boolean).map((x) => `<li>${esc(x)}</li>`).join('');

function renderSteps(r) {
  return `<div class="prep-body"><h4>${r.preparoSugerido?'Preparo sugerido':'Passo a passo'}</h4>
    ${r.notaPreparo?`<p class="prep-note">${esc(r.notaPreparo)}</p>`:''}
    <ol class="passos">${Array.isArray(r.preparo) ? r.preparo.map(x=>`<li>${esc(x)}</li>`).join('') : passos(r.preparo)}</ol>
    <details class="prep-safety"><summary>Conservação e segurança</summary>
    <p>Os tempos das receitas são aproximados. Confira o ponto de cozimento e use recipientes compatíveis com o aparelho. Os prazos de conservação variam conforme os ingredientes e a temperatura.</p>
    <p>Em Plano → Guias, consulte os prazos, o resfriamento rápido e o descongelamento antes de guardar a comida.</p></details></div>`;
}
function prepControl() {
  const count=ACERVO.filter(r=>r.preparo?.length).length;
  const suggestions=ACERVO.filter(r=>r.preparoSugerido).length;
  if(count) return `<details class="prep-control"><summary>${fmt(count)} preparos · ${suggestions} sugeridos</summary>
    <p>Os preparos sugeridos estão identificados nas fichas de molhos. A numeração do livro foi preservada.</p>
    <button data-act="prep-suggest">Ver molhos com preparo sugerido</button>
    ${pessoal?'<p>Preparos incluídos nesta edição de uso pessoal.</p>':'<p>Preparos salvos neste navegador, separados do backup. Mantenha o JSON em local privado.</p><button data-act="prep-remove">Remover preparos locais</button>'}
    </details>`;
  return `<div class="prep-control"><label class="button">Importar preparos<input type="file" accept=".json,application/json" data-act="prep-load" hidden></label>
    <small>Selecione Preparos-pessoais.json uma vez neste navegador. O arquivo fica fora do backup e da sincronização do perfil.</small></div>`;
}

// O livro dela: fichas do acervo + receitas da série, numeradas em sequência.
const MEU_LIVRO = [...ACERVO, ...receitasSerie];
const SERIE_NUM = new Map(receitasSerie.map((r, i) => [r.id, ACERVO.length + i + 1]));
const numeroSerie = (id) => SERIE_NUM.get(id);

function bookCard(r, colecao = '') {
  const m = r.macros;
  const open = ui.bookOpen === r.id;
  const numero = numeroFicha(r.id) || numeroSerie(r.id);
  const porcao = r.porcao && norm(r.porcao) !== 'porcao' ? r.porcao : '';
  const dados = [r.rendimento && 'Rende ' + r.rendimento, porcao && 'Porção de referência · ' + porcao].filter(Boolean);
  return `<section class="card recipe">
    ${favoriteButton(r)}
    <button class="guide-head" data-act="book-open" data-id="${esc(r.id)}" aria-expanded="${open}">
      <span class="rname">
        <small class="bk-kicker">${esc(BOOK_CATEGORIES[r.categoria])} · ${numero ? 'Ficha ' + String(numero).padStart(4,'0') : esc(colecao || r.livro)}</small>
        <strong>${esc(r.nome)}</strong>
        ${m ? `<small>${fmt(m.kcal)} kcal por porção${r.estimado ? ' · estimativa' : ''}</small>` : ''}
      </span><span class="chev">${open ? '▾' : '▸'}</span>
    </button>
    ${open ? `<div class="recipe-body">
      ${m ? `<div class="bk-macros">${[['p','Proteínas'],['c','Carboidratos'],['f','Gorduras']].map(([k,l]) => `<div><strong>${fmt(m[k],1)} g</strong><small>${l}</small></div>`).join('')}</div>` : ''}
      ${dados.length ? `<p class="muted">${esc(dados.join(' · '))}</p>` : ''}
      ${state.excluded.includes('r_' + r.id) ? '<p class="hint">Fora das sugestões pelas suas preferências. Confira os ingredientes.</p>' : ''}
      ${r.ingredientesTexto.length ? `<h4>Ingredientes</h4>
      <ul>${r.ingredientesTexto.map((i) => i.endsWith(':') && colecao ? `<li><strong>${esc(i)}</strong></li>` : `<li>${esc(i)}</li>`).join('')}</ul>` : ''}
      ${r.nutricaoTexto?.length ? `<h4>Informações nutricionais</h4>
      <ul>${r.nutricaoTexto.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : ''}
      ${r.preparo ? renderSteps(r) : ''}
      ${r.notas?.map((nota) => `<p>${esc(nota)}</p>`).join('') || ''}
      ${r.preparo ? '' : numeroFicha(r.id) ? '<p class="hint">Use “Importar preparos” no topo de Receitas.</p>'
        : r.link ? `<p><a href="${esc(r.link)}" target="_blank" rel="noopener">Abrir o preparo</a></p>` : r.pagina ? `<p class="hint">${esc(r.livro)} · página ${r.pagina}</p>` : ''}
    </div>` : ''}
  </section>`;
}

function bookResults() {
  const q = ui.bkQ || '', cat = ui.bkCat || '', src = ui.bkSource || 'all';
  const stars = new Set(state.receitasFavoritas || []);
  const ok = (r) => src !== 'stars' || stars.has(r.id);
  const own = cat || src === 'book' || src === 'import' ? [] : allRecipes(state.receitas || []).filter((r) => {
    if (!ok(r) || (src === 'mine' && r.id.startsWith('b_'))) return false;
    const text = norm([r.nome, ...r.ingredientes.map((it) => FOOD_BY_ID[it.foodId]?.nome)].join(' '));
    return norm(q).split(/\s+/).every((term) => text.includes(term));
  });
  const catalog = bookRecipes(state);
  const listBySource = {
    book: MEU_LIVRO, import: importedRecipes(state), mine: [],
  };
  const list = listBySource[src] || [...catalog, ...receitasSerie];
  const books = searchBookRecipes(src === 'stars' ? list.filter(ok) : list, q, { categoria: cat }).filter(r=>!ui.onlySuggested || r.preparoSugerido);
  const total = own.length + books.length;
  const lim = ui.bkLimit || 30;
  if (!total) {
    const empty = src === 'stars' && !stars.size ? 'Toque na estrela de uma receita para guardá-la aqui.'
      : src === 'mine' && !state.receitas?.length ? 'Use “Nova receita” para criar a primeira.' : 'Nenhuma receita encontrada. Tente outro termo ou categoria.';
    return `<p class="muted">${empty}</p>`;
  }
  const ownShown = own.slice(0, lim);
  const bookShown = books.slice(0, Math.max(0, lim - ownShown.length));
  return `<p class="muted bk-total" role="status">${fmt(total)} receita${total > 1 ? 's' : ''}</p>` + ownShown.map(ownRecipeCard).join('') + bookShown.map((r) => bookCard(r, r.id.startsWith('serie_') ? 'Meu livro' : '')).join('')
    + (total > lim ? `<button data-act="book-more">Mostrar mais (${fmt(total - lim)} restantes)</button>` : '');
}

function renderBooks() {
  const hasImport = !!state.receitasLivros?.length;
  return `<details class="bk-settings">
    <summary>Cardápio e importações</summary>
    <label>Receitas no cardápio automático
      <select data-act="bk-pordia">${[[0, 'Apenas sugestões'], [1, '1 refeição por dia com receita'], [2, '2 refeições por dia com receita'], [3, '3 refeições por dia com receita']].map(([v, t]) => `<option value="${v}" ${Number(state.prefs?.receitasPorDia ?? 0) === v ? 'selected' : ''}>${t}</option>`).join('')}</select>
    </label>
    <p class="hint">Confira os ingredientes e as porções antes de usar. Os valores nutricionais são os do cadastro original.</p>
    <div class="row"><label class="button">Importar outro livro<input type="file" accept="application/json,.json" data-act="book-import" hidden></label>${hasImport ? '<button class="danger" data-act="book-clear">Remover importações</button>' : ''}</div>
  </details>`;
}

function resetBookView(source) {
  Object.assign(ui, { onlySuggested:false, bkSource: source, bkQ: '', bkCat: '', bkLimit: 30, bookOpen: null, recipeOpen: null });
}

function importBooks(text) {
  const r = parseBookFile(text);
  if (r.erro) { toast(r.erro); return; }
  const incoming = importedRecipes({ receitasLivros: r.receitas });
  if (!incoming.length) { toast('Essas fichas já estão no livro do app.'); return; }
  state.receitasLivros = importedRecipes({ receitasLivros: [...(state.receitasLivros || []), ...incoming] });
  resetBookView('import');
  refreshFoods(); persist();
  toast(`${fmt(incoming.length)} ficha(s) importada(s) ou atualizada(s)`);
}

function renderRecipes() {
  const D = ui.recipeDraft;
  const source = ui.bkSource || 'all';
  const filters = [['all','Todas'], ['book','Meu livro'], ['mine','Minhas'], ['stars','Favoritas']];
  if (importedRecipes(state).length) filters.push(['import','Importadas']);
  else if (source === 'import') resetBookView('all');
  return `
    <a class="back" href="#hoje">‹ Voltar</a>
    <section class="card bk-search">
      <div class="bk-title"><h2>Receitas</h2>${D ? '' : '<button class="link" data-act="recipe-new">+ Nova receita</button>'}</div>
      <div class="bk-book">
        <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 6q7-3 13 1 6-4 13-1v20q-7-3-13 1-6-4-13-1ZM16 7v20M7 11l5 1m-5 4 5 1m8-5 5-1m-5 6 5-1"/></svg>
        <div><strong>Meu livro de receitas</strong><small>${fmt(MEU_LIVRO.length)} fichas · ${Object.keys(BOOK_CATEGORIES).length} categorias</small></div>
      </div>
      ${prepControl()}
      <a class="cz-quick" href="#guia">Congelamento, conservação e utensílios ›</a>
      <input type="search" placeholder="Buscar por nome ou ingrediente" aria-label="Buscar por nome ou ingrediente" data-act="bk-q" value="${esc(ui.bkQ || '')}">
      <div class="bk-filters" role="group" aria-label="Origem das receitas">${filters.map(([k,l]) => `<button data-act="bk-source" data-v="${k}" aria-pressed="${(ui.bkSource || 'all') === k}">${l}</button>`).join('')}</div>
      ${source === 'mine' ? '' : `<select aria-label="Categoria do livro" data-act="bk-cat">${TIPOS.map(([k,l]) => `<option value="${k}" ${(ui.bkCat || '') === k ? 'selected' : ''}>${k ? l : 'Todas as categorias'}</option>`).join('')}</select>`}
      ${ui.onlySuggested ? '<button class="link" data-act="bk-source" data-v="book">× Limpar filtro de preparos sugeridos</button>' : ''}
      ${renderBooks()}
    </section>
    ${D ? renderRecipeForm(D) : ''}
    <div id="bk-results">${bookResults()}</div>
    ${D ? foodDatalist(true) : ''}`;
}

function renderRecipeForm(D) {
  const t = recipeTotals(normalizeRecipe(D));
  const n = Number(D.rendimento) || 1;
  return `<section class="card">
    <h2>${D.id ? 'Editar receita' : 'Nova receita'}</h2>
    <form data-form="recipe">
      <label>Nome <input name="nome" value="${esc(D.nome)}" required maxlength="60" data-act="rd-field"></label>
      <div class="grid2">
        <label>Rende (porções) <input name="rendimento" type="number" min="1" max="50" value="${esc(D.rendimento)}" required data-act="rd-field"></label>
        <label>Tempo <input name="tempo" value="${esc(D.tempo || '')}" placeholder="ex.: 20 min" data-act="rd-field"></label>
      </div>
      <h4>Ingredientes</h4>
      <ul class="items">${D.ingredientes.map((i, k) => { const f = FOODS.find((x) => x.id === i.foodId); return `<li><div class="item-line"><span>${esc(f?.nome || '?')}</span><span class="portion">${fmt(i.g)} g <button type="button" class="link danger" data-act="rd-del" data-i="${k}" aria-label="Remover">✕</button></span></div></li>`; }).join('')}</ul>
      <div class="add-item">
        <input id="rd-food" list="foodlist-base" placeholder="Ingrediente" autocomplete="off" aria-label="Ingrediente">
        <input id="rd-g" type="number" min="1" max="5000" inputmode="decimal" placeholder="g" aria-label="Gramas">
        <button type="button" data-act="rd-add">+</button>
      </div>
      <p class="goal">Total: ${fmt(t.kcal)} kcal · por porção: <strong>${fmt(t.kcal / n)} kcal</strong> · P ${fmt(t.p / n)} g · C ${fmt(t.c / n)} g · G ${fmt(t.f / n)} g</p>
      <label>Modo de preparo <textarea name="preparo" rows="4" data-act="rd-field">${esc(D.preparo || '')}</textarea></label>
      <div class="row"><button class="primary">Salvar receita</button><button type="button" data-act="recipe-cancel">Cancelar</button></div>
    </form>
  </section>`;
}

function renderStravaSettings() {
  const st = state.strava || {};
  if (st.refreshToken) {
    return `<section class="card">
      <h2>Relógio (Strava)</h2>
      <p class="hint">Conectado${st.atleta ? ` como ${esc(st.atleta)}` : ''}. Os treinos chegam pelo app do relógio → Strava e entram no Hoje.${st.ultimaSync ? ` Última sincronização: ${new Date(st.ultimaSync).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}.` : ''}</p>
      <div class="row"><button data-act="strava-sync">Sincronizar agora</button><button class="danger" data-act="strava-off">Desconectar</button></div>
    </section>`;
  }
  return `<section class="card">
    <h2>Relógio (Strava)</h2>
    <p class="hint">Quase todo relógio (Garmin, Amazfit, Polar, Suunto, COROS, Apple Watch…) manda para o Strava. Para trazer de lá, uma vez só:</p>
    <ol class="steps">
      <li>No app do relógio (no Zepp: Perfil → Adicionar contas), ligue o <strong>Strava</strong> e autorize. Seus treinos passam a ir para o Strava sozinhos.</li>
      <li>No computador, entre em <a href="https://www.strava.com/settings/api" target="_blank" rel="noopener">strava.com/settings/api</a> e crie um aplicativo: nome "Nutri", categoria "Other", site <code>${esc(redirectUri())}</code> e <strong>Authorization Callback Domain</strong> <code>${esc(location.hostname)}</code>.</li>
      <li>Copie o <strong>Client ID</strong> e o <strong>Client Secret</strong> para cá e toque em Conectar.</li>
    </ol>
    <form data-form="strava">
      <div class="grid2">
        <label>Client ID <input name="clientId" value="${esc(st.clientId || '')}" inputmode="numeric" required autocomplete="off"></label>
        <label>Client Secret <input name="clientSecret" type="password" required autocomplete="off"></label>
      </div>
      <button class="primary">Conectar ao Strava</button>
    </form>
    <p class="hint">O segredo fica só neste aparelho e não vai no backup.</p>
    ${ui.stravaError ? `<p class="error">${esc(ui.stravaError)}</p>` : ''}
  </section>`;
}

async function syncStrava(silent = false) {
  if (!state.strava?.refreshToken || ui.syncing) return;
  ui.syncing = true; ui.syncMsg = ''; if (!silent) render();
  try {
    const known = new Set(Object.values(state.days).flatMap((d) => (d.atividades || []).map((a) => a.stravaId)).filter(Boolean));
    const { cfg, activities } = await stravaSync(state.strava, { knownIds: known, pesoKg: currentWeight() });
    state.strava = { ...cfg, ultimaSync: Date.now() };
    for (const a of activities) {
      const day = getDay(a.data);
      day.atividades ||= [];
      if (!day.atividades.some((x) => x.stravaId === a.stravaId)) day.atividades.push(a);
    }
    ui.syncMsg = activities.length ? `${activities.length} treino(s) novo(s) do Strava.` : (silent ? '' : 'Nenhum treino novo no Strava.');
  } catch (err) {
    ui.syncMsg = err.message;
  }
  ui.syncing = false;
  persist();
}

// Volta da autorização do Strava (?code=...).
async function handleStravaReturn() {
  const q = new URLSearchParams(location.search);
  if (!q.has('code') && !q.has('error')) return false;
  history.replaceState(null, '', location.pathname + '#perfil/conexoes');
  if (q.get('error') || !(q.get('scope') || '').includes('activity:read')) {
    ui.stravaError = 'A autorização no Strava não foi concluída. Marque a permissão de ver suas atividades e tente de novo.';
    return true;
  }
  try {
    state.strava = await stravaExchange(state.strava, q.get('code'));
    ui.stravaError = '';
    save(state);
    toast('Strava conectado');
    await syncStrava(true);
  } catch (err) {
    ui.stravaError = err.message;
  }
  return true;
}

// ---------- Perfil ----------
const PERFIL_TABS = [['dados', 'Meus dados'], ['gostos', 'Gostos e restrições'], ['aparencia', 'Aparência'], ['conexoes', 'Conexões'], ['app', 'Backup e app']];

function renderProfile() {
  const p = state.profile;
  const tab = PERFIL_TABS.some(([k]) => k === routeParam()) ? routeParam() : 'dados';
  const nav = `<div class="subnav" role="tablist" aria-label="Seções do perfil">${PERFIL_TABS.map(([k, l]) => `<a href="#perfil/${k}" class="${k === tab ? 'on' : ''}">${l}</a>`).join('')}</div>`;
  const pend = !state.questionario?.respondido && tab === 'dados'
    ? '<section class="card callout"><strong>Conte seus gostos</strong><p class="hint">Alergias, restrições, se prefere doce ou salgado, lanche à noite… O cardápio fica com a sua cara.</p><a class="button primary" href="#perfil/gostos">Responder o questionário</a></section>' : '';
  const body = {
    dados: () => `
    <section class="card avatar-card">
      <div class="avatar big">${p.foto ? `<img src="${p.foto}" alt="Sua foto">` : '👤'}</div>
      <div><h3>Foto de perfil</h3>
        <div class="row"><label class="button primary file-btn">${p.foto ? 'Trocar foto' : 'Escolher foto'}<input type="file" accept="image/*" data-act="photo-profile" hidden></label>
        ${p.foto ? `<button data-act="photo-adjust">✂️ Ajustar foto</button><button data-act="photo-profile-del">Remover</button>` : ''}</div>
        <p class="hint">Aparece no botão do perfil, lá no topo. Fica só neste aparelho (e na sincronização, se estiver ligada).</p></div>
    </section>
    <section class="card">
      <h2>Seus dados</h2>
      <form data-form="profile">
        <div class="grid2">
          <label>Nome <input name="nome" value="${esc(p.nome)}" autocomplete="given-name"></label>
          <label>Sexo biológico <select name="sexo" required>
            <option value="" ${!p.sexo ? 'selected' : ''} disabled>Escolha</option>
            <option value="F" ${p.sexo === 'F' ? 'selected' : ''}>Feminino</option>
            <option value="M" ${p.sexo === 'M' ? 'selected' : ''}>Masculino</option>
          </select></label>
          <label>Data de nascimento <input name="nascimento" type="text" inputmode="numeric" data-mask="data" maxlength="10" placeholder="dd/mm/aaaa" autocomplete="bday" value="${esc(isoParaBR(p.nascimento))}" required></label>
          <label>Altura (cm) <input name="altura" type="number" step="0.5" min="100" max="230" inputmode="decimal" value="${esc(p.altura)}" required></label>
        </div>
        <label>País onde mora <select name="pais">
          ${PAISES.map((x) => `<option value="${x.id}" ${(p.pais || 'BR') === x.id ? 'selected' : ''}>${x.bandeira} ${esc(x.nome)}</option>`).join('')}
        </select><small class="hint">O cardápio passa a usar alimentos fáceis de achar no mercado de lá.</small></label>
        <label>Nível de atividade <select name="atividade">
          ${Object.entries(ACTIVITY).map(([k, v]) => `<option value="${k}" ${p.atividade === k ? 'selected' : ''}>${v.nome}</option>`).join('')}
        </select></label>
        <label class="switch-row"><span>Ajustar sozinho pelos treinos que eu registrar${(() => { const n = nivelAtual(); return n.subiu && p.atividadeAuto !== false ? `<small class="block">Agora: ${esc(ACTIVITY[n.nivel].nome.split(' (')[0])}, pelos seus treinos.</small>` : ''; })()}</span><input type="checkbox" class="switch" name="atividadeAuto" ${p.atividadeAuto !== false ? 'checked' : ''}></label>
        <fieldset class="chips-field obj-field"><legend>Objetivo <small>(pode marcar mais de um)</small></legend>
          ${(() => { const sel = p.objetivos || escolhasDe(p.objetivo); return Object.entries(OBJETIVOS).map(([k, v]) => `<label class="chip"><input type="checkbox" name="objetivos" value="${k}" ${sel.includes(k) ? 'checked' : ''}> ${esc(v)}</label>`).join(''); })()}
        </fieldset>
        <label>Peso que quero alcançar (kg, opcional) <input name="pesoMeta" type="number" step="0.1" min="30" max="300" inputmode="decimal" placeholder="Ex.: 68" value="${esc(p.pesoMeta || '')}"></label>
        ${metaResumo(p)}

        <button class="primary">Salvar</button>
      </form>
    </section>
    ${paisConfig()}
    ${suplConfig()}
    ${canetaConfig()}
`,
    gostos: () => renderQuestionario() + `
    <section class="card">
      <h2>Cardápio</h2>
      <p class="hint">${usingOwnPlan() ? 'Você está usando o seu plano.' : 'Você está usando o cardápio automático, montado a partir da avaliação.'}</p>
      <a class="button" href="#plano">📝 Meu plano</a>
    </section>
`,
    aparencia: () => renderThemes(),
    conexoes: () => `<p class="hint pad">Tudo aqui é opcional. O app funciona sem nenhuma conexão.</p>${renderSyncSettings()}${renderConectorIA()}${renderMeusDados()}${renderConvites()}${renderRelogios()}${renderStravaSettings()}${renderChatSettings()}`,
    app: () => `
    <section class="card">
      <h2>Termos de uso e privacidade</h2>
      <p class="hint">${termosAceitos() ? `Você concordou em ${new Date(termosAceitos().aceitoEm).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}.` : ''} O app não substitui médico nem nutricionista, e seus dados ficam no seu celular (com login, também numa cópia trancada que só você abre).</p>
      <button class="small" data-act="termos-ver">Ler os termos</button>
    </section>
    ${renderConta()}
    <section class="card">
      <h2>Modo exemplo</h2>
      <p class="hint">${isDemo() ? 'Você está vendo dados fictícios. Ao sair, seus dados voltam como estavam.' : 'Encha o app com dados fictícios (3 avaliações, 11 check-ins, 2 semanas de registros e um plano) para conhecer tudo. Seus dados não são apagados.'}</p>
      <button class="${isDemo() ? '' : 'primary'}" data-act="${isDemo() ? 'demo-off' : 'demo-on'}">${isDemo() ? 'Sair do exemplo' : '👀 Ver com dados de exemplo'}</button>
    </section>
    <section class="card">
      <h2>Backup</h2>
      <p class="hint">Além do login, dá para baixar um arquivo com tudo. Ele funciona mesmo sem internet e sem senha: guarde em lugar seguro.</p>
      <div class="row">
        <button data-act="export">Baixar backup</button>
        <button data-act="import-pick">Restaurar backup</button><input type="file" id="import-file" accept="application/json,.json" data-act="import" hidden>
        <button class="danger" data-act="reset">Apagar tudo</button>
      </div>
    </section>
    <section class="card about">
      <h2>Sobre os cálculos</h2>
      <p>% de gordura: Jackson-Pollock (3 ou 7 dobras) com a equação de Siri; sem dobras, método da Marinha dos EUA. Metabolismo basal: Katch-McArdle quando há massa magra e o IMC é menor que 30; senão Mifflin-St Jeor. Gasto total = metabolismo basal × fator de atividade. Para perder gordura: gasto total menos 500 kcal (no máximo 25%), nunca abaixo de 1200 kcal (mulher) ou 1500 kcal (homem). Proteína 1,6 g por kg do peso de referência (peso ajustado quando o IMC passa de 25) ou 1,8 g por kg de massa magra, o que for maior. Alimentos: valores aproximados da Tabela TACO.</p>
      <p>São estimativas para acompanhar sua evolução. Não substituem a avaliação de uma nutricionista, principalmente se você tiver alguma condição de saúde.</p>
    </section>`,
  }[tab]();
  return nav + pend + body;
}

// ---------- Questionário de gostos e restrições ----------
function renderQuestionario() {
  const q = { ...emptyQuestionario(), ...(state.questionario || {}) };
  const r = q.respostas || {};
  const check = (name, k, v, on) => `<label class="chip"><input type="checkbox" name="${name}" value="${k}" ${on ? 'checked' : ''}> ${esc(v.nome)}</label>`;
  return `<section class="card">
    <h2>Gostos e restrições</h2>
    <p class="hint">Suas respostas mudam o cardápio automático, as trocas e o que o nutri sugere. Dá para mudar quando quiser.${q.respondido ? ` Última atualização: ${dateBR(q.respondido)}.` : ''}</p>
    <form data-form="questionario">
      <fieldset class="chips-field"><legend>Tem alguma alergia ou intolerância?</legend>
        ${Object.entries(ALERGIAS).map(([k, v]) => check('alergias', k, v, q.alergias.includes(k))).join('')}</fieldset>
      <fieldset class="chips-field"><legend>Segue alguma restrição?</legend>
        ${Object.entries(RESTRICOES).map(([k, v]) => check('restricoes', k, v, q.restricoes.includes(k))).join('')}</fieldset>
      <label>Outra alergia ou restrição <input name="outras" maxlength="200" value="${esc(q.outras)}" placeholder="ex.: kiwi, corante, FODMAP"></label>
      <div class="ng-list">
        <p class="ng-title">Alimentos que você não gosta <small class="muted" id="ng-count">${(q.naoGostaIds || []).length ? `${q.naoGostaIds.length} marcado${q.naoGostaIds.length > 1 ? 's' : ''}` : 'toque para marcar'}</small></p>
        <input type="search" data-act="ng-q" placeholder="Buscar na lista (ex.: quiabo)" aria-label="Buscar alimento na lista" autocomplete="off">
        <div class="ng-box">
        ${Object.entries(GROUP_NAMES).map(([g, gn]) => { const fs = FOODS.filter((f) => f.grupo === g && !f.receita).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')); return fs.length ? `<fieldset class="chips-field"><legend>${esc(gn)}</legend>${fs.map((f) => `<label class="chip" data-ng="${esc(norm(f.nome))}"><input type="checkbox" name="naoGostaIds" value="${f.id}" ${(q.naoGostaIds || []).includes(f.id) ? 'checked' : ''}> ${esc(f.nome)}</label>`).join('')}</fieldset>` : ''; }).join('')}
              </div>
        <label class="ng-outro">Não achou na lista? Escreva aqui <input name="naoGosta" maxlength="200" value="${esc(q.naoGosta)}" placeholder="ex.: fígado, jiló"></label>
      </div>
      <p class="hint">O que você marcar ou escrever aqui sai do cardápio, das trocas e das receitas sugeridas.</p>
      ${PERGUNTAS.map((pg) => `<fieldset class="chips-field"><legend>${esc(pg.titulo)}</legend>
        ${Object.entries(pg.op).map(([k, l]) => `<label class="chip"><input type="radio" name="q_${pg.id}" value="${k}" ${String(r[pg.id]) === k ? 'checked' : ''}> ${esc(l)}</label>`).join('')}</fieldset>`).join('')}
      <button class="primary">Salvar respostas</button>
    </form>
  </section>`;
}

// ---------- Aparência ----------
const THEMES = [
  { id: '', nome: 'Clássico', cor: '#2f6f5e', fundo: '#f4f6f3' },
  { id: 'matcha', nome: 'Matcha', cor: '#42592b', fundo: '#faf7ec' },
  { id: 'amora', nome: 'Amora', cor: '#823558', fundo: '#faf7f2' },
  { id: 'pitaya', nome: 'Pitaya', cor: '#ab1248', fundo: '#ffe8ee' },
  { id: 'mare', nome: 'Maré', cor: '#004bd7', fundo: '#eaf2ff' },
];
const currentTheme = () => localStorage.getItem('nutri:tema') || '';

function applyTheme(id) {
  const t = THEMES.find((x) => x.id === id) || THEMES[0];
  if (t.id) localStorage.setItem('nutri:tema', t.id); else localStorage.removeItem('nutri:tema');
  $('#tema-css').href = t.id ? `themes/${t.id}.css` : 'styles.css';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', t.cor);
}

const MODOS = [
  { id: '', nome: '📱 Automático' },
  { id: 'claro', nome: '☀️ Claro' },
  { id: 'escuro', nome: '🌙 Escuro' },
];
// Chave própria: 'nutri:modo' é do modo exemplo (store.js). Lê o valor antigo uma vez.
const currentModo = () => { const v = localStorage.getItem('nutri:claro-escuro'); if (v !== null) return v; const velho = localStorage.getItem('nutri:modo'); return velho === 'claro' || velho === 'escuro' ? velho : ''; };

function applyModo(id) {
  const m = MODOS.some((x) => x.id === id) ? id : '';
  localStorage.setItem('nutri:claro-escuro', m);
  if (['claro', 'escuro'].includes(localStorage.getItem('nutri:modo'))) localStorage.removeItem('nutri:modo');
  window.nutriModo?.(m);
}

function renderThemes() {
  const cur = currentTheme();
  const modo = currentModo();
  return `<section class="card">
    <h2>Aparência</h2>
    <div class="theme-picker" role="radiogroup" aria-label="Tema do app">
      ${THEMES.map((t) => `<button class="theme-opt ${t.id === cur ? 'on' : ''}" role="radio" aria-checked="${t.id === cur}" data-act="theme" data-id="${t.id}">
        <span class="swatch" style="background:linear-gradient(135deg, ${t.fundo} 50%, ${t.cor} 50%)"></span>${t.nome}</button>`).join('')}
    </div>
    <h3 style="margin-top:1rem">Claro ou escuro</h3>
    <div class="seg modo-picker" role="radiogroup" aria-label="Modo claro ou escuro">
      ${MODOS.map((m) => `<button class="${m.id === modo ? 'on' : ''}" role="radio" aria-checked="${m.id === modo}" data-act="modo" data-id="${m.id}">${m.nome}</button>`).join('')}
    </div>
    <p class="hint">${modo ? 'Fica assim mesmo que o celular mude.' : 'Acompanha o celular: claro de dia, escuro quando o celular estiver no modo escuro.'}</p>
  </section>`;
}

// ---------- Conectar ao Claude (servidor próprio) ----------
function renderSyncSettings() {
  const cfg = syncConfig();
  const st = ui.syncStatus;
  return `<section class="card">
    <h2>Conectar ao Claude ou outra IA</h2>
    ${cfg ? `<p class="hint">Conectado, você conversa com o nutri no Claude, no ChatGPT ou no Le Chat, e ele vê seu cardápio e ajusta tudo aqui sozinho.</p>${st?.startsWith('Não') ? `<p class="error">${esc(st)}</p>` : ''}
      <form data-form="claude-proj" class="stack claude-proj" style="margin-top:1.1rem">
        <label>Link do seu projeto "Nutri de bolso" no Claude <input name="link" type="url" value="${esc(state.prefs?.claudeProjeto || '')}" placeholder="https://claude.ai/..." autocomplete="off"></label>
        <p class="hint">Abra o projeto no claude.ai, copie o endereço da barra e cole aqui. Aí o botão "Abrir o Claude" vai direto para a conversa com o seu Nutri.</p>
        <button class="small">Salvar link</button>
      </form>
      <div class="row"><button class="small" data-act="sync-now">Sincronizar agora</button><button class="small" data-act="sync-qr">📱 Conectar outro aparelho</button><button class="link danger" data-act="sync-off">Desconectar</button></div>
      ${ui.syncQr ? `<div class="sync-qr">
        <p><b>No outro aparelho</b>, abra o app, toque em 👤 → Conexões → <b>📷 Ler QR code</b> e aponte para este código.</p>
        <div class="sync-qr-img">${ui.syncQr}</div>
        <div class="row"><button class="small" data-act="sync-link">Copiar link de conexão</button><button class="link" data-act="sync-qr-fechar">Fechar</button></div>
        <p class="hint">O código leva a sua senha. Mostre só para os seus aparelhos e não mande para ninguém.</p>
      </div>` : ''}`
    : `${renderNovaConexao()}
      <details class="ja-tenho"><summary>Já tenho conexão (outro aparelho ou meu próprio servidor)</summary>
      <div class="sync-easy">
        <p><b>Já conectou em outro aparelho?</b> Lá, toque em 📱 Conectar outro aparelho e leia o código aqui.</p>
        <button class="small" data-act="sync-scan">📷 Ler QR code</button>
        ${ui.syncScan ? `<video id="sync-video" class="scan-video" muted playsinline></video><button class="link" data-act="sync-scan-fim">Cancelar</button>` : ''}
        <form data-form="sync-link" class="add-item"><input name="link" placeholder="Ou cole o link de conexão" required autocomplete="off" aria-label="Link de conexão"><button>Conectar</button></form>
        <p class="hint"><b>Dona do servidor que reinstalou o app?</b> No Claude, peça ao seu nutri: "me dá o link para conectar o app". Toque no link aqui no celular, ou cole acima.</p>
      </div>
      <p class="hint" style="margin-top:.8rem">Ou use o endereço e a senha de sincronização do seu servidor na Cloudflare (passo a passo em <a href="https://github.com/arielaamaral-creator/app-nutricao/blob/main/servidor/README.md" target="_blank" rel="noopener">servidor/README.md</a>).</p>
      <form data-form="sync" class="stack">
        <label>Endereço do servidor <input name="url" type="url" placeholder="https://nutri.seu-nome.workers.dev" required></label>
        <label>Senha de sincronização <input name="token" type="password" autocomplete="off" required></label>
        <button>Conectar</button>      </form></details>`}
  </section>`;
}

const b64url = (obj) => btoa(unescape(encodeURIComponent(JSON.stringify(obj)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

// ---------- Conexão para qualquer pessoa (servidor do app) ----------
async function apiDona(method = 'GET', query = '', body) {
  const cfg = syncConfig();
  const res = await fetch(`${cfg.url}/api/convites${query}`, { method, headers: { authorization: `Bearer ${cfg.token}`, ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
  if (res.status === 404) throw new Error('Seu servidor ainda não tem essa função. Ele precisa ser atualizado.');
  if (!res.ok) throw new Error(`Servidor respondeu ${res.status}.`);
  return res.json();
}
function carregarPessoas(method, query, body) {
  ui.convBusy = true; ui.convErro = '';
  apiDona(method, query, body).then((j) => { ui.conv = j; }).catch((e) => { ui.convErro = e.message; }).finally(() => { ui.convBusy = false; render(); });
}

function renderNovaConexao() {
  return `<div class="nova-conexao">
    <p><b>Conecte o seu nutri à IA:</b> é grátis e leva um toque. Depois você conversa com ele no Claude, no ChatGPT ou no Le Chat, e ele ajusta o cardápio aqui sozinho.</p>
    <details class="convite-dados"><summary><b>O que vai para o servidor</b></summary>
      <p class="hint">Para o nutri te ajudar, um resumo fica guardado no servidor do Nutri de Bolso, separado por pessoa. Quem cuida do servidor consegue, tecnicamente, ver esse resumo.</p>
      <p><b>Vai:</b> nome, sexo, nascimento, altura, objetivo, peso e % de gordura (sem as medidas), notas do check-in das últimas 8 semanas, cardápio e o que você comeu e treinou nos últimos 14 dias, alimentos que não come e alergias.</p>
      <p><b>Não vai:</b> fotos, dobras e medidas do corpo, ciclo menstrual, sintomas, remédios e canetas, receitas dos livros. Isso fica só no seu celular.</p>
      <p class="hint">Você pode apagar tudo do servidor quando quiser, aqui em Conexões. Contas sem uso por 90 dias são apagadas sozinhas.</p>
    </details>
    <form data-form="nova-conexao" class="stack">
      <label>Seu nome <input name="nome" maxlength="40" required autocomplete="given-name" placeholder="Como o nutri te chama" value="${esc(firstName() || '')}"></label>
      <label class="check"><input type="checkbox" name="aceite" required> Li e concordo com o que vai para o servidor</label>
      <button class="primary" ${ui.convBusy ? 'disabled' : ''}>${ui.convBusy ? 'Conectando…' : '🤖 Conectar meu nutri à IA'}</button>
    </form>
  </div>`;
}

async function criarConexao(nome) {
  ui.convBusy = true; render();
  try {
    const res = await fetch(`${SERVIDOR_PADRAO}/api/entrar`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ nome, aceite: true }) });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(j.erro || `Servidor respondeu ${res.status}.`);
    setSyncConfig({ url: j.url.replace(/\/+$/, ''), token: j.token, mcp: j.mcp, papel: 'convidada' });
    if (!state.profile?.nome && nome) { state.profile ||= {}; state.profile.nome = nome; }
    await runSync(true);
    toast('Pronto! Agora coloque o nutri na sua IA (logo abaixo).', 5000);
  } catch (e) { toast(/fetch|network/i.test(e.message) ? 'Sem internet ou servidor fora do ar. Tente de novo.' : e.message, 6000); }
  ui.convBusy = false; persist();
}

function renderConvites() {
  const cfg = syncConfig();
  if (!cfg || cfg.papel !== 'dona') return '';
  if (!ui.conv && !ui.convBusy && !ui.convErro) setTimeout(() => carregarPessoas('GET'), 0);
  const c = ui.conv;
  return `<section class="card">
    <h2>👥 Pessoas usando o nutri</h2>
    <p class="hint">Qualquer pessoa que instalar o app pode conectar o nutri à IA pelo seu servidor, em 👤 → Conexões. Cada uma tem a própria conexão, com os dados separados dos seus.</p>
    ${ui.convErro ? `<p class="error">${esc(ui.convErro)}</p><button class="small" data-act="conv-recarregar">Tentar de novo</button>` : !c ? '<p class="hint">Carregando…</p>' : `
      <label class="check"><input type="checkbox" data-act="conv-aberto" ${c.aberto ? 'checked' : ''}> Aceitar pessoas novas</label>
      <h3 style="margin-top:1rem">Conectadas (${c.contas.length})</h3>
      ${c.contas.length ? `<ul class="convidados">${c.contas.map((p) => `<li><span>${esc(p.nome)} <small class="muted">desde ${new Date(p.criada_em).toLocaleDateString('pt-BR')}${p.visto_em ? ` · usou em ${new Date(p.visto_em).toLocaleDateString('pt-BR')}` : ''}</small></span><button class="link danger" data-act="conv-tirar" data-id="${esc(p.id)}" data-nome="${esc(p.nome)}">Tirar</button></li>`).join('')}</ul>` : '<p class="hint">Ninguém ainda.</p>'}
      <p class="hint">🔒 De cada pessoa, o servidor guarda só um resumo (perfil básico, peso, cardápio e os últimos 14 dias), sem fotos, medidas, ciclo nem remédios. Cada uma pode apagar os próprios dados, e contas sem uso por 90 dias somem sozinhas.</p>
      <p class="hint">Para o plano grátis da Cloudflare não estourar: até ${c.limites?.contasPorIp ?? 3} conexões novas por internet por dia, ${c.limites?.contasPorDia ?? 100} por dia no total e ${c.limites?.contasMax ?? 1000} no máximo.</p>`}
  </section>`;
}

// ---------- Pessoa convidada: o que fica no servidor ----------
function renderMeusDados() {
  const cfg = syncConfig();
  if (!cfg || cfg.papel !== 'convidada') return '';
  const saude = !!state.prefs?.compartilharSaude;
  return `<section class="card">
    <h2>🔒 Seus dados no servidor</h2>
    <p class="hint">Só um resumo vai para o servidor do Nutri de Bolso: perfil básico, peso e % de gordura, notas do check-in (8 semanas), cardápio e o que comeu e treinou nos últimos 14 dias. Fotos, medidas, ciclo e remédios ficam só aqui no celular.</p>
    <label class="check"><input type="checkbox" data-act="compartilhar-saude" ${saude ? 'checked' : ''}> Mandar também ciclo menstrual, sintomas e caneta/remédio, para o nutri adaptar o plano</label>
    <button class="danger small" data-act="apagar-minha-conta">Apagar meus dados do servidor</button>
    <p class="hint">Apaga a sua conta e tudo o que está no servidor. O app continua funcionando no celular, sem o nutri na IA.</p>
  </section>`;
}

// ---------- Conector nas IAs (Claude, ChatGPT, Le Chat) ----------
function renderConectorIA() {
  const cfg = syncConfig();
  if (!cfg) return '';
  const sel = ia(ui.iaConector || 'claude');
  const outras = IAS.filter((x) => !x.conector).map((x) => x.nome).join(', ');
  return `<section class="card">
    <h2>🤖 Seu nutri na IA</h2>
    <p class="hint">Adicione o conector do Nutri na IA que você usa. É uma vez só.</p>
    ${cfg.mcp ? `<p><b>Endereço do seu conector</b></p>
      <div class="conector-url"><code>${esc(cfg.mcp)}</code><button class="small" data-act="copiar-conector">Copiar</button></div>
      <p class="hint">Esse endereço é só seu: não mande para ninguém.</p>`
    : '<p class="hint">Use o endereço do conector do seu servidor (o que termina em /mcp/…, que você anotou ao criar o servidor).</p>'}
    <div class="pick" role="group" aria-label="Escolha a IA">${comConector().map((x) => `<button data-act="ia-conector" data-id="${x.id}" aria-pressed="${x.id === sel.id}">${esc(x.nome)}</button>`).join('')}</div>
    <ol class="relogio-passos">${sel.conector.map((p) => `<li>${esc(p)}</li>`).join('')}</ol>
    ${sel.nota ? `<p class="hint">${esc(sel.nota)}</p>` : ''}
    <p class="hint">${esc(outras)} ainda não aceitam conector: com elas, use o copiar e colar na aba Nutri.</p>
  </section>`;
}

// ---------- Relógios ----------
function renderRelogios() {
  const r = relogio(ui.relogio || state.prefs?.relogio);
  const p = plataforma();
  const cfg = syncConfig();
  const hook = () => {
    const url = cfg ? cfg.url.replace(/\/+$/, '') + '/api/saude' : '';
    return `<li>Instale o app gratuito <strong>Health Webhook</strong> (App Store ou Play Store) e permita <em>Exercício, Passos, Calorias ativas e Frequência cardíaca</em>.</li>
      ${cfg ? `<li>No Health Webhook, adicione um webhook com este endereço:<div class="conector-url"><code>${esc(url)}</code><button class="small" data-act="copiar-texto" data-t="${esc(url)}">Copiar</button></div></li>
      <li>Adicione o cabeçalho <code>Authorization</code> com o valor abaixo (é a sua senha, não mande para ninguém):<div class="conector-url"><code>Bearer ••••••••</code><button class="small" data-act="copiar-senha-hook">Copiar</button></div></li>
      <li>Escolha sincronizar a cada 15 ou 30 minutos e toque em <strong>Testar</strong>. Os treinos entram no Hoje com a etiqueta "Relógio".</li>`
      : '<li>Para isso, este app precisa estar conectado (por um convite ou pelo seu servidor, em "Conectar ao Claude ou outra IA", acima). Sem conexão, importe o arquivo do treino logo abaixo.</li>'}`;
  };
  let passos = '';
  if (r) {
    if (p === 'apk') passos = r.android
      ? `<li>${esc(r.android)}</li><li>Na aba <strong>Treino</strong>, toque em <strong>⌚ Puxar do relógio</strong> e permita passos, calorias e exercícios. Depois entra sozinho a cada 15 minutos.</li>`
      : '<li>Esse relógio não manda dados para celular Android. Use o Strava (abaixo) ou importe o arquivo do treino.</li>';
    else if (p === 'android') passos = r.android
      ? `<li>${esc(r.android)}</li><li>Instale o <a href="${APK_URL}" target="_blank" rel="noopener"><strong>app Android do Nutri de Bolso</strong></a>: pelo navegador o app não consegue ler o Health Connect.</li><li>No app, aba <strong>Treino</strong> → <strong>⌚ Puxar do relógio</strong>.</li>`
      : '<li>Esse relógio não manda dados para celular Android. Use o Strava (abaixo) ou importe o arquivo do treino.</li>';
    else if (p === 'iphone') passos = r.iphone
      ? `<li>${esc(r.iphone)}</li>${hook()}`
      : '<li>Esse relógio não manda dados para o iPhone. Use o Strava (abaixo) ou importe o arquivo do treino.</li>';
    else passos = `${r.android ? `<li><b>Celular Android:</b> ${esc(r.android)} Depois use o <a href="${APK_URL}" target="_blank" rel="noopener">app Android do Nutri</a> → Treino → ⌚ Puxar do relógio.</li>` : ''}${r.iphone ? `<li><b>iPhone:</b> ${esc(r.iphone)} Depois abra esta tela no iPhone para ligar o envio automático.</li>` : ''}`;
  }
  return `<section class="card">
    <h2>⌚ Relógio ou pulseira</h2>
    <p class="hint">Escolha a marca para ver como os treinos e passos entram sozinhos.</p>
    <div class="pick" role="group" aria-label="Marca do relógio">${RELOGIOS.map((x) => `<button data-act="relogio" data-id="${x.id}" aria-pressed="${x.id === r?.id}">${esc(x.nome)}</button>`).join('')}</div>
    ${r ? `<p class="hint">App da marca: <b>${esc(r.app)}</b></p><ol class="relogio-passos">${passos}</ol>` : ''}
    <h3 style="margin-top:1rem">Importar um treino</h3>
    <p class="hint">Funciona com qualquer relógio: no app da marca, abra o treino e exporte como arquivo <b>.fit</b>, <b>.gpx</b> ou <b>.tcx</b>. Depois escolha o arquivo aqui.</p>
    <label class="button small file-btn">📂 Escolher arquivo de treino<input type="file" accept=".fit,.gpx,.tcx,application/gpx+xml,application/vnd.garmin.tcx+xml,application/octet-stream" data-act="importar-treino" hidden></label>
  </section>`;
}

async function importarTreino(file) {
  if (!file) return;
  try {
    const dados = /\.fit$/i.test(file.name) ? await file.arrayBuffer() : await file.text();
    const op = parseWorkoutFile(file.name, dados);
    const msg = applyOp(state, op);
    toast(`${msg.replace('Treino do relógio', 'Treino importado')} em ${new Date(op.inicio).toLocaleDateString('pt-BR')}`, 5000);
    persist();
  } catch (e) { toast(e.message, 6000); }
}

/** Link que leva endereço e senha para outro aparelho (fica depois do #, não vai para servidor nenhum). */
function linkConexao(cfg) {
  return `${location.origin}${location.pathname}#conectar=${b64url({ u: cfg.url, t: cfg.token, ...(cfg.mcp ? { m: cfg.mcp } : {}) })}`;
}
function lerConexao(texto) {
  const m = String(texto || '').match(/conectar=([A-Za-z0-9_-]+)/);
  if (!m) return null;
  try {
    const j = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')))));
    return /^https:\/\//.test(j.u) && j.t ? { url: j.u.replace(/\/+$/, ''), token: String(j.t).trim(), ...(/^https:\/\//.test(j.m || '') ? { mcp: j.m } : {}) } : null;
  } catch { return null; }
}
function conectarCom(cfg) {
  setSyncConfig(cfg); ui.syncScan = false;
  runSync(false).then(() => {
    if (ui.syncStatus?.startsWith('Não')) { setSyncConfig(null); toast('Não conectou. Confira se o código é do seu app.'); } else toast('Conectado ao Claude ✓');
    render();
  });
}
let stopSyncScan = null;
async function scanConexao() {
  ui.syncScan = true; render();
  try {
    stopSyncScan = await startScanner($('#sync-video'), (txt) => {
      stopSyncScan = null;
      const cfg = lerConexao(txt);
      if (navigator.vibrate) navigator.vibrate(80);
      if (cfg) conectarCom(cfg); else { ui.syncScan = false; toast('Esse QR code não é de conexão do Nutri.'); render(); }
    }, { qr: true });
  } catch (e) { ui.syncScan = false; toast(e.message || 'Não deu para abrir a câmera.'); render(); }
}
function fimScanConexao() { if (stopSyncScan) { stopSyncScan(); stopSyncScan = null; } ui.syncScan = false; }

/** Abre o app do Claude no celular (Android: pelo pacote; sem o app, cai no site). */
function abrirClaude() {
  const proj = state.prefs?.claudeProjeto || '';
  const web = proj || 'https://claude.ai/new';
  if (proj && /Android/i.test(navigator.userAgent) && !window.Capacitor?.isNativePlatform?.()) {
    location.href = `intent://${proj.replace(/^https:\/\//, '')}#Intent;scheme=https;package=com.anthropic.claude;S.browser_fallback_url=${encodeURIComponent(proj)};end`;
    return;
  }
  if (window.Capacitor?.isNativePlatform?.()) { location.href = web; return; } // o Android abre no app do Claude, se ele cuidar dos links do claude.ai
  if (/Android/i.test(navigator.userAgent)) {
    location.href = `intent://#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;package=com.anthropic.claude;S.browser_fallback_url=${encodeURIComponent(web)};end`;
    return;
  }
  window.open(web, '_blank', 'noopener');
}

let pushTimer = null;
let syncing = false;
async function runSync(quiet = true) {
  const cfg = syncConfig();
  if (!cfg || isDemo() || syncing) return;
  syncing = true;
  try {
    const r = await syncNow(cfg, state);
    state = r.state;
    if (r.papel && r.papel !== cfg.papel) setSyncConfig({ ...cfg, papel: r.papel });
    localStorage.setItem('nutri:v1', JSON.stringify(state));
    if (r.trocou || r.aplicadas.length) { refreshFoods(); render(); }
    if (r.aplicadas.length) toast(`O nutri ajustou: ${r.aplicadas.join(' · ')}`, 6000);
    else if (!quiet) toast('Sincronizado');
    ui.syncStatus = `Última sincronização: ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
  } catch (err) {
    ui.syncStatus = `Não sincronizou: ${err.message}`;
    if (!quiet) toast(ui.syncStatus);
  } finally { syncing = false; }
}

window.addEventListener('nutri:salvo', () => {
  const cfg = syncConfig();
  if (!cfg || isDemo()) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(async () => {
    if (syncing) return;
    try { await pushState(cfg, state); } catch { runSync(); }
  }, 2000);
});
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') runSync(); });

// ---------- Conversar com o nutri ----------
const KEY_STORE = 'nutri:anthropicKey';
const apiKey = () => localStorage.getItem(KEY_STORE) || '';

function chatState() {
  state.chat ||= { messages: [], view: [], ctx: '' };
  return state.chat;
}

function richText(t) {
  return esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
}

function renderChat() {
  const chat = chatState();
  const key = apiKey();
  const bubbles = chat.view.map((m, i) => {
    if (m.role === 'user') return `<p class="bubble me">${richText(m.text)}</p>`;
    const props = (m.propostas || []).map((p, j) => `
      <div class="proposal ${p.status || ''}">
        <span>${esc(p.texto)}</span>
        ${p.status === 'aplicada' ? '<small>✓ Aplicado</small>' : p.status === 'ignorada' ? '<small>Ignorado</small>'
          : `<div class="row"><button class="primary small" data-act="prop-apply" data-i="${i}" data-j="${j}">Aplicar</button><button class="small" data-act="prop-skip" data-i="${i}" data-j="${j}">Agora não</button></div>`}
      </div>`).join('');
    return `<div class="bubble ai ${m.erro ? 'err' : ''}">${richText(m.text || '')}${props}${(m.notas || []).map((n) => `<small class="note">📝 Anotei: ${esc(n)}</small>`).join('')}</div>`;
  }).join('');
  const alvo = ia(state.prefs?.ia);
  const bridge = `<section class="card bridge">
      <h3>Conversar com uma IA <small>(sem custo extra)</small></h3>
      <p class="hint">Escolha a IA que você usa:</p>
      <div class="pick" role="group" aria-label="Escolha a IA">${IAS.map((x) => `<button data-act="ia-escolher" data-id="${x.id}" aria-pressed="${x.id === alvo.id}">${esc(x.nome)}</button>`).join('')}</div>
      <ol class="steps-list">
        <li>Toque no botão: seus dados são copiados e o ${esc(alvo.nome)} abre. Cole numa conversa nova.
          <div class="row"><button class="primary small" data-act="bridge-abrir">📋 Copiar e abrir o ${esc(alvo.nome)}</button></div></li>
        <li>Converse à vontade: conte o que não deu certo. Quando combinarem mudanças, a IA te dá um <strong>código de ajuste</strong>.</li>
        <li>Cole o código aqui e toque em Aplicar no que fizer sentido.
          <form data-form="bridge"><textarea name="code" rows="3" placeholder="Cole aqui o código de ajuste" required></textarea><button class="small">Ler código</button></form></li>
      </ol>
      ${syncConfig() ? '' : '<p class="hint">Quer que o nutri veja e ajuste o app sozinho, sem copiar e colar? Conecte em 👤 → Conexões → "Conectar meu nutri à IA".</p>'}
    </section>`;
  const live = key ? `
    <form data-form="chat" class="chat-form">
      <textarea name="msg" rows="2" placeholder="Ex.: não consigo comer no café da manhã, só sinto fome às 10h" required></textarea>
      <button class="primary" ${ui.chatBusy ? 'disabled' : ''}>Enviar</button>
    </form>` : '<p class="hint">Prefere conversar aqui dentro do app? Dá para colocar uma chave da Anthropic em <a href="#perfil/conexoes">Perfil → Conexões</a>, mas aí cada mensagem tem um custinho.</p>';
  return `<div class="row-between page-head"><h2>Nutri de bolso</h2>${chat.view.length ? '<button class="link" data-act="chat-new">Limpar conversa</button>' : ''}</div>
    ${syncConfig() ? `<section class="card"><h3>Seu nutri está no Claude</h3><p>${state.prefs?.claudeProjeto ? '' : '<small class="hint">Dica: salve o link do seu projeto em 👤 → Conexões para este botão abrir direto nele.</small><br>'}Abra o projeto <strong>Nutri de bolso</strong> no app do Claude (ou a IA onde você colocou o conector) e converse à vontade. Ele vê seu cardápio e seus últimos dias, e o que vocês combinarem aparece aqui sozinho.</p><a class="button primary small" href="https://claude.ai/projects" data-act="abrir-claude" target="_blank" rel="noopener">Abrir o Claude</a></section>` : key ? '' : bridge}
    ${chat.view.length || key ? `<section class="chat ${key ? 'live' : ''}">${key ? '<p class="bubble ai">Oi! Me conta o que não está funcionando: um alimento que você não curte, um horário que não dá, fome em algum momento, a rotina que mudou... Eu ajusto o cardápio com você, sem dieta maluca e cuidando dos nutrientes.</p>' : ''}${bubbles}${ui.chatBusy ? '<p class="bubble ai typing">Pensando…</p>' : ''}</section>` : ''}
    ${chat.view.length > 40 ? '<p class="hint">A conversa está longa. Começar uma nova deixa as respostas mais rápidas e baratas; o que eu anotei continua valendo.</p>' : ''}
    ${key && !syncConfig() ? `<details class="card"><summary>Ou converse em outra IA, sem custo</summary>${bridge}</details>` : ''}
    ${live}`;
}

function appContext() {
  const ev = currentEvaluation();
  const day = getDay(todayStr());
  const targets = usingOwnPlan() ? planAverage(state.plan) : ev ? withBonus(targetsFor(ev, day.tipo), day) : null;
  return buildContext({ state, ev, targets, recentDays: recentDaySummaries(), today: todayStr(), semana: currentWeek() });
}

async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch {
    const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy'); ta.remove(); return ok;
  }
}

function renderChatSettings() {
  const key = apiKey();
  const notas = state.nutriNotas || [];
  const prefs = state.prefs || {};
  const off = (prefs.off || []).map((id) => MEALS.find((m) => m.id === id)?.nome).filter(Boolean);
  const fixos = Object.entries(prefs.fixos || {}).map(([k, id]) => `${MEALS.find((m) => m.id === k.split('.')[0])?.nome}: ${FOODS.find((f) => f.id === id)?.nome || id}`);
  return `<section class="card">
    <h2>Nutri de bolso (conversa)</h2>
    <p class="hint">Sem custo: em <a href="#conversar">Conversar</a>, copie seus dados para o app do Claude e cole de volta o código de ajuste.</p>
    <h3>Chat dentro do app (opcional, pago)</h3>
    <p class="hint">Com uma chave da Anthropic, dá para conversar aqui dentro. Cada mensagem custa poucos centavos na sua conta da Anthropic. A chave fica só neste aparelho e não vai no backup.</p>
    ${key ? `<p>Chave salva (termina em …${esc(key.slice(-4))}). <button class="link" data-act="chat-key-del">Remover chave</button></p>`
      : `<form data-form="chat-key" class="row"><input name="key" type="password" autocomplete="off" placeholder="sk-ant-..." required><button class="primary">Salvar chave</button></form>
         <p class="hint">Crie a chave em <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener">console.anthropic.com</a>.</p>`}
    ${off.length || fixos.length || prefs.proteinaGkg ? `<h3>Combinados com o nutri</h3><ul class="plain">
      ${off.length ? `<li>Refeições desligadas: ${esc(off.join(', '))}</li>` : ''}
      ${fixos.map((f) => `<li>${esc(f)}</li>`).join('')}
      ${prefs.proteinaGkg ? `<li>Proteína: ${fmt(prefs.proteinaGkg, 1)} g por kg</li>` : ''}
    </ul><button class="small" data-act="prefs-reset">Desfazer combinados</button>` : ''}
    ${notas.length ? `<h3>O que o nutri anotou</h3><ul class="plain">${notas.map((n, i) => `<li>${esc(n.texto)} <button class="link" data-act="nota-del" data-i="${i}" aria-label="Apagar anotação">✕</button></li>`).join('')}</ul>` : ''}
    <a class="button" href="#conversar">💬 Conversar</a>
  </section>`;
}

function recentDaySummaries() {
  return Object.keys(state.days).filter((d) => d <= todayStr()).sort().slice(-7)
    .map((d) => summarizeDay(state.days[d]));
}

async function sendChatMessage(text) {
  const chat = chatState();
  const ctx = appContext();
  const content = [];
  if (ctx !== chat.ctx) content.push({ type: 'text', text: `<dados_do_app>\n${ctx}\n</dados_do_app>` });
  content.push({ type: 'text', text });
  const before = chat.messages.length;
  chat.messages.push({ role: 'user', content });
  chat.view.push({ role: 'user', text });
  ui.chatBusy = true;
  save(state); render(); scrollChat();
  try {
    const r = await sendChat({ apiKey: apiKey(), chat, state });
    chat.ctx = ctx;
    if (r.notas.length) state.nutriNotas = [...(state.nutriNotas || []), ...r.notas.map((t) => ({ data: todayStr(), texto: t }))];
    chat.view.push({ role: 'ai', text: r.texto, propostas: r.propostas, notas: r.notas });
  } catch (err) {
    chat.messages.length = before; // desfaz a tentativa para a conversa continuar íntegra
    chat.view.pop();
    chat.view.push({ role: 'ai', text: errorText(err), erro: true });
    ui.chatDraft = text;
  }
  ui.chatBusy = false;
  persist(); scrollChat();
  if (ui.chatDraft) { const ta = $('form[data-form=chat] textarea'); if (ta) ta.value = ui.chatDraft; ui.chatDraft = null; }
}

function scrollChat() { if (route() === 'conversar') window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); }

// ---------- Render e eventos ----------
const ROUTES = { exames: renderExames, casa: renderCasa, inicio: renderInicio, vontade: renderVontade, jejum: renderJejum, hoje: renderToday, avaliacao: renderAssessment, alimentos: renderFoods, evolucao: renderProgress, perfil: renderProfile, guia: renderGuide, compras: renderShopping, preparo: renderPreparo, plano: renderPlanEditor, adicionar: renderAdd, receitas: renderRecipes, conversar: renderChat, importar: renderImport, corpo: renderCorpo, treino: renderTreino };
const NAV_OF = { exames: 'corpo', casa: 'hoje', hoje: 'hoje', vontade: 'hoje', guia: 'hoje', compras: 'hoje', preparo: 'hoje', plano: 'hoje', receitas: 'hoje', alimentos: 'hoje', importar: 'hoje', adicionar: 'hoje', avaliacao: 'corpo', evolucao: 'corpo', corpo: 'corpo', treino: 'treino', conversar: 'conversar' };
const SUBNAV = {
  hoje: [['hoje', 'Do dia'], ['plano', 'Meu plano'], ['receitas', 'Receitas'], ['alimentos', 'Alimentos'], ['compras', 'Compras'], ['preparo', 'Preparo'], ['casa', 'Casa'], ['guia', 'Guias']],
  corpo: [['corpo', 'Resumo'], ['avaliacao', 'Nova avaliação'], ['evolucao', 'Check-in'], ['exames', 'Exames']],
};
function subnav(r) {
  const g = SUBNAV[NAV_OF[r]];
  if (!g || !g.some(([k]) => k === r)) return '';
  return `<div class="subnav" role="tablist">${g.map(([k, l]) => `<a role="tab" href="#${k}" class="${k === r ? 'on' : ''}">${l}</a>`).join('')}</div>`;
}

function route() { return (location.hash.slice(1) || 'inicio').split('/')[0]; }

function render() {
  const r = ROUTES[route()] ? route() : 'inicio';
  const sub = subnav(r);
  let html = ROUTES[r]();
  if (sub) html = sub + html.replace(/<a class="back" href="#(hoje|plano)">‹ Voltar<\/a>/, '');
  $('#view').innerHTML = html;
  const tabs = $('.subnav');
  if (tabs && (r==='guia' || r==='compras' || r==='preparo' || r==='casa' || r==='exames')) tabs.scrollLeft=tabs.scrollWidth;
  const sp = $('#splash');
  if (sp && !sp.dataset.out) { sp.dataset.out = '1'; setTimeout(() => { sp.classList.add('out'); setTimeout(() => sp.remove(), 450); }, 700); }
  document.querySelectorAll('nav a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + (NAV_OF[r] || r)));
  const name = r === 'inicio' ? `${nomeDoDia(viewDate)}, ${dataLonga(viewDate)}` : state.profile.nome && !isDemo() ? `Olá, ${esc(firstName())}` : 'Nutri de Bolso';
  $('#hello').innerHTML = name;
  const tp = document.querySelector('.top-prof');
  if (tp) { tp.innerHTML = state.profile.foto && !isDemo() ? `<img src="${state.profile.foto}" alt="">` : '👤'; tp.classList.toggle('has-photo', !!(state.profile.foto && !isDemo())); }
  $('#demo-bar').hidden = !isDemo();
  const b3 = document.getElementById('body3d');
  if (b3 && ui.body3d) mountBody3D(b3, ui.body3d);
  if (r === 'alimentos') filterFoods();
  syncSheet();
  syncTermos();
}

// ---------- Termos de uso (primeira abertura) ----------
function syncTermos() {
  let el = document.getElementById('termos');
  if (termosOk() && !ui.verTermos) { el?.remove(); document.body.classList.remove('termos-aberto'); return; }
  if (el) return;
  const lido = termosOk();
  el = document.createElement('div');
  el.id = 'termos'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'termos-tit');
  el.innerHTML = `<div class="termos-box">
    <img src="logo.png" alt="" class="termos-logo">
    <h2 id="termos-tit">Termos de uso e privacidade</h2>
    <p class="hint">Versão de ${TERMOS_VERSAO.slice(0, 10).split('-').reverse().join('/')}. Leia antes de começar.</p>
    <div class="termos-texto">${TERMOS_HTML}</div>
    ${lido ? `<p class="hint">Você concordou em ${new Date(termosAceitos().aceitoEm).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}.</p><button class="primary" data-act="termos-fechar">Fechar</button>`
    : `<form data-form="termos" class="stack">
      <label class="check"><input type="checkbox" name="ok" required> Tenho 18 anos ou mais, li e concordo com os termos</label>
      <button class="primary">Concordo</button>
    </form>`}
  </div>`;
  document.body.appendChild(el);
  document.body.classList.add('termos-aberto');
}

// Fotos: reduz no aparelho antes de guardar (o espaço do navegador é pequeno).
function shrinkPhoto(file, max, square = false) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let sx = 0, sy = 0, sw = img.width, sh = img.height;
      if (square) { const m = Math.min(sw, sh); sx = (sw - m) / 2; sy = (sh - m) / 2; sw = sh = m; }
      const k = Math.min(1, max / Math.max(sw, sh));
      const c = document.createElement('canvas');
      c.width = Math.round(sw * k); c.height = Math.round(sh * k);
      c.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
      resolve(c.toDataURL('image/jpeg', square ? 0.82 : 0.7));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('foto')); };
    img.src = url;
  });
}
// Ajuste da foto de perfil: arrastar para posicionar e zoom, dentro do círculo.
function openCropper(src, adj = { x: 0, y: 0, z: 1 }) {
  document.getElementById('cropper')?.remove();
  const V = 260; // tamanho do círculo na tela
  const el = document.createElement('div');
  el.id = 'cropper';
  el.innerHTML = `<div class="cr-box"><h3>Ajustar foto</h3><p class="hint">Arraste a foto com o dedo ou o mouse para centralizar. Para o zoom, use a barra, a pinça com dois dedos ou a rodinha do mouse.</p>
    <div class="cr-view" style="width:${V}px;height:${V}px"><img alt="" draggable="false"></div>
    <label class="cr-zoom">Zoom <input type="range" min="1" max="4" step="0.01" value="${adj.z || 1}"></label>
    <div class="row"><button class="primary" data-cr="ok">Salvar</button><button data-cr="cancel">Cancelar</button></div></div>`;
  document.body.appendChild(el);
  const img = el.querySelector('img'), view = el.querySelector('.cr-view'), range = el.querySelector('input');
  const st = { x: adj.x || 0, y: adj.y || 0, z: adj.z || 1, w: 1, h: 1 };
  const base = () => Math.max(V / st.w, V / st.h); // escala que cobre o círculo
  const clamp = () => {
    // Deixa passar um pouco da borda: assim dá para centralizar até uma foto quadrada sem zoom.
    const k = base() * st.z, mx = Math.max(0, (st.w * k - V) / 2) + V * 0.3, my = Math.max(0, (st.h * k - V) / 2) + V * 0.3;
    st.x = Math.min(mx, Math.max(-mx, st.x)); st.y = Math.min(my, Math.max(-my, st.y));
  };
  const draw = () => { clamp(); const k = base() * st.z; img.style.width = st.w * k + 'px'; img.style.height = st.h * k + 'px'; img.style.transform = `translate(calc(-50% + ${st.x}px), calc(-50% + ${st.y}px))`; };
  img.onload = () => { st.w = img.naturalWidth; st.h = img.naturalHeight; draw(); };
  img.src = src;
  let drag = null;
  // Arrastar com o dedo ou o mouse; com dois dedos, pinça para dar zoom; roda do mouse também dá zoom.
  const pts = new Map();
  let pinch = null;
  const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  view.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    view.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2) { pinch = { d: dist(), z: st.z }; drag = null; }
    else drag = { px: e.clientX, py: e.clientY, x: st.x, y: st.y };
    view.classList.add('arrastando');
  });
  view.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pts.size === 2) { st.z = Math.min(4, Math.max(1, pinch.z * dist() / pinch.d)); range.value = st.z; draw(); return; }
    if (!drag) return;
    st.x = drag.x + e.clientX - drag.px; st.y = drag.y + e.clientY - drag.py; draw();
  });
  const solta = (e) => {
    pts.delete(e.pointerId);
    if (pts.size < 2) pinch = null;
    if (pts.size === 1) { const [q] = pts.values(); drag = { px: q.x, py: q.y, x: st.x, y: st.y }; } else drag = null;
    if (!pts.size) view.classList.remove('arrastando');
  };
  view.addEventListener('pointerup', solta);
  view.addEventListener('pointercancel', solta);
  view.addEventListener('wheel', (e) => { e.preventDefault(); st.z = Math.min(4, Math.max(1, st.z * (e.deltaY < 0 ? 1.08 : 0.93))); range.value = st.z; draw(); }, { passive: false });
  range.addEventListener('input', () => { st.z = Number(range.value); draw(); });
  el.addEventListener('click', (e) => {
    const a = e.target.dataset?.cr;
    if (a === 'cancel') el.remove();
    if (a === 'ok') {
      const out = 320, c = document.createElement('canvas'); c.width = c.height = out;
      const k = base() * st.z, f = out / V;
      const w = st.w * k * f, h = st.h * k * f;
      const cx = c.getContext('2d'); cx.fillStyle = '#ffffff'; cx.fillRect(0, 0, c.width, c.height);
      cx.drawImage(img, out / 2 - w / 2 + st.x * f, out / 2 - h / 2 + st.y * f, w, h);
      state.profile.foto = c.toDataURL('image/jpeg', 0.85);
      state.profile.fotoOriginal = src;
      state.profile.fotoAjuste = { x: Math.round(st.x), y: Math.round(st.y), z: st.z };
      el.remove(); persist(); toast('Foto salva');
    }
  });
}
function findActivity(id) {
  for (const d of Object.values(state.days)) { const a = (d.atividades || []).find((x) => x.id === id); if (a) return a; }
  return null;
}
function showPhoto(a) {
  document.getElementById('photo-view')?.remove();
  const el = document.createElement('div');
  el.id = 'photo-view';
  el.innerHTML = `<div class="pv-box"><img src="${a.foto}" alt="Foto do treino"><p>${esc(a.nome)} · ${fmt(a.minutos || 0)} min</p><div class="row"><button data-act="photo-close" class="primary">Fechar</button><button data-act="photo-del" data-id="${a.id}" class="danger">Apagar foto</button></div></div>`;
  el.addEventListener('click', (e) => { if (e.target === el) el.remove(); });
  document.body.appendChild(el);
}

// ---------- Health Connect (só no app Android) ----------
async function syncHealthConnect(manual = false) {
  if (!hcAvailable() || ui.hcBusy || isDemo()) return;
  if (!manual && (!state.hc?.ligado || Date.now() - (state.hc.ultima || 0) < 15 * 60e3)) return;
  ui.hcBusy = true; if (manual) render();
  try {
    if (!state.hc?.ligado) { await hcConnect(); state.hc = { ligado: true }; }
    const ops = await hcPull(state.hc.ultima ? 7 : 30);
    const msgs = ops.map((op) => applyOp(state, op)).filter(Boolean);
    state.hc.ultima = Date.now();
    ui.syncMsg = manual ? (ops.length ? `Relógio sincronizado: ${ops.filter((o) => o.tipo === 'treino').length} treino(s) e passos atualizados.` : 'Nada novo no Health Connect.') : ui.syncMsg;
    save(state);
  } catch (e) {
    ui.syncMsg = e.message === 'sem-health-connect'
      ? 'O Health Connect não está instalado ou ativo neste celular. Instale pela Play Store e ligue o app do seu relógio a ele (veja Perfil → Conexões).'
      : 'Não consegui ler o Health Connect. Confira se você permitiu passos, calorias e exercícios.';
  } finally { ui.hcBusy = false; render(); }
}

function num(v) { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) ? n : undefined; }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

function shiftDate(d, n) { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return todayStr(x); }

function currentTargets() {
  const ev = currentEvaluation();
  if (usingOwnPlan() || !ev) return planAverage(state.plan);
  const day = getDay(viewDate);
  return withBonus(targetsFor(ev, day.tipo), day);
}

// Metas do dia com o que foi combinado com o nutri de bolso (proteína por kg).
function targetsFor(ev, tipo) {
  let t = dailyTargets(ev, state.profile.objetivo, tipo);
  // Ajuste pelo ritmo do peso: mexe só no carboidrato, proteína e gordura ficam (cuida da massa magra).
  const aj = ajusteRitmo({ weights: weightPoints(), objetivo: state.profile.objetivo, today: todayStr() });
  if (aj.fator !== 1) {
    const kcal = Math.max(pisoKcal(state.profile.sexo), t.kcal * aj.fator);
    t = { ...t, kcal, c: Math.max(50, t.c + (kcal - t.kcal) / 4), ajuste: aj.motivo };
  }
  const g = state.prefs?.proteinaGkg;
  if (!g) return t;
  const p = g * (ev.pesoRef || ev.peso);
  return { ...t, p, c: Math.max(50, (t.kcal - p * 4 - t.f * 9) / 4) };
}

// Parte das calorias do exercício registrado volta para a meta (como carboidrato).
function withBonus(t, day) {
  // Quando o nível subiu pelos treinos, o gasto já está no nível: não soma o treino de novo.
  const b = state.profile.atividadeAuto !== false && nivelAtual().subiu ? 0 : activityBonus(day);
  if (b) t = { ...t, kcal: t.kcal + b, c: t.c + b / 4, bonus: b };
  const ad = cicloDe(day.date);
  if (ad?.kcal) t = { ...t, kcal: t.kcal + ad.kcal, c: t.c + ad.kcal / 4, ciclo: ad.kcal };
  const cn = canetaDe(day);
  if (cn) { const ev = currentEvaluation(); t = metasCaneta(t, cn, ev?.pesoRef || pesoReferencia(ev?.peso || currentWeight() || 70, ev?.altura || state.profile.altura), state.profile.sexo); }
  return t;
}
function canetaDe(day) { return state.caneta?.usa ? adaptacaoCaneta(state.caneta, day.date, day.sintomasCaneta || []) : null; }

function canetaCard(day) {
  const cn = canetaDe(day);
  if (!cn) return '';
  const sint = new Set(day.sintomasCaneta || []);
  const d = cn.dose;
  const ver = ui.canetaTodas;
  return `<section class="card ciclo caneta">
    <div class="row-between"><h3>💉 Caneta</h3><small>${d === null ? esc(state.caneta.remedio || '') : d === 0 ? 'hoje é dia da aplicação' : d === 1 ? '1 dia após a aplicação' : `${d} dias após a aplicação`}</small></div>
    <p class="ciclo-lab">Como você está hoje?</p>
    ${(() => {
      const { comuns, resto } = sintomasDoRemedio(state.caneta.remedio);
      const chip = (k) => { const v = SINTOMAS_CANETA[k]; return `<button class="chip ${sint.has(k) ? 'on' : ''}" data-act="sint-caneta" data-v="${k}" aria-pressed="${sint.has(k)}">${v.emoji} ${esc(v.nome)}</button>`; };
      const nome = (state.caneta.remedio || '').split(' (')[0];
      const outrosAbertos = ui.canetaOutros || resto.some((k) => sint.has(k)) || !comuns.length;
      return (comuns.length ? `<p class="hint">Mais comuns com ${esc(nome)}:</p><div class="ciclo-sint">${comuns.map(chip).join('')}</div>` : '')
        + (outrosAbertos ? `${comuns.length ? '<p class="hint">Outros:</p>' : ''}<div class="ciclo-sint">${resto.map(chip).join('')}</div>` : `<button class="link" data-act="caneta-outros">+ Outros sintomas</button>`);
    })()}
    <ul class="ciclo-dicas">${(ver ? cn.dicas : cn.dicas.slice(0, 3)).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    ${cn.dicas.length > 3 ? `<button class="link" data-act="caneta-todas">${ver ? 'Ver menos' : `Ver todas as dicas (${cn.dicas.length})`}</button>` : ''}
    <p class="hint">O plano já está ajustado: proteína alta, almoço e jantar com menos volume${cn.fatorGordura < 1 ? ', menos gordura hoje' : ''} e calorias sem cair abaixo do mínimo seguro. Siga sempre a orientação do seu médico.</p>
  </section>`;
}

function sugestoesSupl() {
  const wk = currentWeek();
  const q = state.questionario || {};
  return sugerirSuplementos({
    objetivo: state.profile.objetivo, treinosSemana: Math.max(wk.exercicio || 0, ['moderado', 'intenso', 'muitoIntenso'].includes(state.profile.atividade) ? 3 : 0),
    caneta: !!state.caneta?.usa, alergias: q.alergias, restricoes: q.restricoes,
    naoComePeixe: (state.excluded || []).filter((id) => ['tilapia', 'salmao', 'merluza', 'atum', 'sardinha'].includes(id)).length >= 3,
    ja: new Set((state.suplementos || []).map((x) => x.tipo)),
  });
}

function paisConfig() {
  const id = state.profile.pais;
  const pais = paisAtual();
  if (!pais) return '';
  const acho = new Set(state.paisAjuste?.acho || []);
  const lista = rarosPadrao(id).filter((x) => FOOD_BY_ID[x]);
  const comuns = pais.comuns.filter((x) => FOOD_BY_ID[x]).slice(0, 14);
  return `<section class="card pais-card">
    <h2>${pais.bandeira} Cardápio para ${esc(pais.nome)}</h2>
    <p class="hint">Estes alimentos costumam ser difíceis ou caros por aí, então o app evita colocar no cardápio. Marque o que você encontra fácil onde mora e ele volta.</p>
    <div class="chips-field">${lista.map((x) => `<label class="chip"><input type="checkbox" data-act="pais-acho" data-id="${x}" ${acho.has(x) ? 'checked' : ''}> ${esc(FOOD_BY_ID[x].nome)}</label>`).join('')}</div>
    ${comuns.length ? `<p class="hint">Aparecem mais vezes, porque são fáceis de achar aí: ${esc(comuns.map((x) => FOOD_BY_ID[x].nome).join(', '))}.</p>` : ''}
    <p class="hint">A busca de alimentos na internet também mostra primeiro os produtos vendidos em ${esc(pais.nome)}. Se você escolher um alimento numa troca ou em "sempre usar", vale a sua escolha.</p>
  </section>`;
}

function suplConfig() {
  const L = state.suplementos || [];
  const refs = MEALS.map((m) => [m.id, m.nome]);
  const usados = new Set(L.map((x) => x.tipo));
  return `<section class="card supl">
    <h3>💊 Meus suplementos</h3>
    <p class="hint">Diga o que você toma e em qual refeição. O app coloca no cardápio do dia, desconta as calorias e a proteína do resto da refeição e te lembra no Início.</p>
    ${L.length ? `<ul class="supl-lista">${L.map((x, i) => { const f = FOOD_BY_ID[x.foodId]; return `<li>
      <div class="row-between"><strong>${esc(f?.nome || x.tipo)}</strong><button class="link danger" data-act="supl-del" data-i="${i}">Remover</button></div>
      <div class="grid2">
        <label>Quanto (${esc(f?.unidade?.nome || 'g')}) <input type="number" min="0.5" max="10" step="0.5" inputmode="decimal" data-act="supl-qtd" data-i="${i}" value="${fmt(x.g / (f?.unidade?.g || 1), 1).replace(',', '.')}"></label>
        <label>Quando <select data-act="supl-ref" data-i="${i}">${refs.map(([k, l]) => `<option value="${k}" ${x.refeicao === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
      </div>
      <small class="hint">${esc(SUPLEMENTOS[x.tipo]?.dica || '')}${f && f.kcal ? ` · ${fmt(macrosOf(f, x.g).kcal)} kcal, P ${fmt(macrosOf(f, x.g).p)} g` : ''}</small>
    </li>`; }).join('')}</ul>` : ''}
    ${(() => { const sg = sugestoesSupl(); return sg.length ? `<div class="supl-sug"><p class="ciclo-lab">💡 O nutri sugere</p><ul class="ciclo-dicas">${sg.map((x) => `<li>${x.tipo ? `<b>${esc(FOOD_BY_ID[SUPLEMENTOS[x.tipo].foodId].nome)}:</b> ` : ''}${esc(x.porque)}${x.tipo ? ` <button class="link" data-act="supl-sug" data-v="${x.tipo}">Adicionar</button>` : ''}</li>`).join('')}</ul></div>` : ''; })()}
    <label>Adicionar <select data-act="supl-add"><option value="">Escolha um suplemento</option>${Object.entries(SUPLEMENTOS).filter(([k]) => !usados.has(k)).map(([k, v]) => `<option value="${k}">${esc(FOOD_BY_ID[v.foodId]?.nome || k)}</option>`).join('')}<option value="__manual">✏️ Outro (escrever o meu)</option></select></label>
    ${ui.suplManual ? `<form data-form="supl-manual" class="grid2 supl-manual">
      <p class="ciclo-lab span2">✏️ Cadastrar o que eu tomo</p>
      <label class="span2">Nome <input name="nome" required maxlength="60" placeholder="Ex.: Vitamina B12, Probiótico, Glutamina" autocomplete="off"></label>
      <label>Quantidade por vez <input name="qtd" type="number" min="0.5" max="20" step="0.5" inputmode="decimal" value="1" required></label>
      <label>Unidade <input name="unidade" maxlength="20" value="cápsula" list="supl-unidades"></label>
      <datalist id="supl-unidades"><option value="cápsula"><option value="comprimido"><option value="gota"><option value="scoop"><option value="sachê"><option value="colher"><option value="ml"></datalist>
      <label class="span2">Quando <select name="refeicao">${refs.map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('')}</select></label>
      <details class="span2"><summary>Tem calorias? (opcional, veja no rótulo)</summary>
        <div class="grid2"><label>kcal por unidade <input name="kcal" type="number" min="0" max="1000" step="0.1" inputmode="decimal"></label>
        <label>Proteína (g) por unidade <input name="p" type="number" min="0" max="100" step="0.1" inputmode="decimal"></label>
        <label>Carboidrato (g) <input name="c" type="number" min="0" max="100" step="0.1" inputmode="decimal"></label>
        <label>Gordura (g) <input name="f" type="number" min="0" max="100" step="0.1" inputmode="decimal"></label></div></details>
      <button class="primary">Adicionar</button><button type="button" data-act="supl-manual-cancel">Cancelar</button>
    </form>` : ''}
    <p class="hint">Suplemento não substitui comida de verdade. Ferro, vitamina D e doses altas: só com orientação de um profissional.</p>
  </section>`;
}

function suplHoje(day) {
  const L = (state.suplementos || []).filter((x) => x.ativo !== false);
  if (!L.length) return '';
  const ok = day.suplOk || {};
  return `<section class="card supl-hoje"><div class="row-between"><h3>💊 Suplementos de hoje</h3><small>${L.filter((x) => ok[x.tipo]).length}/${L.length}</small></div>
    <div class="ciclo-sint">${L.map((x) => `<button class="chip ${ok[x.tipo] ? 'on' : ''}" data-act="supl-ok" data-v="${x.tipo}" aria-pressed="${!!ok[x.tipo]}">${ok[x.tipo] ? '✓' : '○'} ${esc(FOOD_BY_ID[x.foodId]?.nome.replace(/ \(.*\)/, '') || x.tipo)} <small>· ${esc(mealNameOf(x.refeicao))}</small></button>`).join('')}</div></section>`;
}

function canetaConfig() {
  const c = state.caneta || {};
  return `<section class="card">
    <h3>💉 Canetas emagrecedoras</h3>
    <p class="hint">Se você usa Ozempic, Wegovy, Mounjaro, Saxenda ou parecido, o plano se adapta: proteína mais alta para não perder músculo, almoço e jantar com menos volume (nas refeições que você escolheu), menos gordura nos dias de mais enjoo e calorias sem cair demais.</p>
    <form data-form="caneta" class="grid2">
      <label class="switch-row span2"><span>Uso caneta emagrecedora</span><input type="checkbox" class="switch" name="usa" ${c.usa ? 'checked' : ''}></label>
      <label>Remédio <select name="remedio">${REMEDIOS.map((r) => `<option ${c.remedio === r ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select></label>
      <label>Dia da aplicação <select name="diaDose"><option value="">Aplicação diária</option>${DIAS.map((d, i) => `<option value="${i}" ${c.diaDose !== undefined && c.diaDose !== '' && Number(c.diaDose) === i ? 'selected' : ''}>${d}</option>`).join('')}</select></label>
      <button class="primary span2">Salvar</button>
    </form>
    <p class="hint">O app não substitui o acompanhamento médico. Dose, efeitos e quando parar são com o seu médico.</p>
  </section>`;
}

// Ciclo menstrual (só para quem marcou sexo feminino no perfil).
const cicloOn = () => state.profile.sexo === 'F';
function cicloInfo(date) { return cicloOn() ? faseDoCiclo(state.ciclo?.registros || [], date) : null; }
// Dias de conforto do ciclo: café e lanches mais doces, docinho no lanche e jantar mais aconchegante.
function prefsDoDia(day) {
  const ad = cicloDe(day.date);
  let pr = ad?.conforto ? { ...state.prefs, sabor: 'doce', conforto: true } : state.prefs;
  if (state.caneta?.usa) pr = { ...pr, caneta: true };
  const pais = paisAtual();
  if (pais) pr = { ...pr, pais };
  if ((state.suplementos || []).length) pr = { ...pr, suplementos: suplementosPorRefeicao(state.suplementos) };
  const foco = focoDoCardapio(state, day.date || todayStr());
  if (foco) pr = { ...pr, foco };
  if (state.preparo?.simplificar) pr = { ...pr, lote: loteDoDia(day.date, state.excluded) };
  // Minha casa: os pratos são os da casa (a porção continua sendo a da meta dela).
  if (casaAtiva()) { const c = casaDoDia(casaDados, day.date); if (c) pr = { ...pr, casa: c }; }
  return pr;
}
// País onde mora (👤 → Meus dados): o cardápio usa o que é fácil de achar lá (js/paises.js).
function paisAtual() { return cardapioDoPais(state.profile?.pais, state.paisAjuste || {}); }
// Sugestões de receita também evitam o que é difícil de achar no país dela.
function exclSugestao() { const p = paisAtual(); return p ? [...new Set([...state.excluded, ...p.raros])] : state.excluded; }
function loteDoDia(date, excluded) {
  return state.preparo?.simplificar ? loteDaSemana(semanaDoPreparo(dayNumber(date), Number(state.preparo.dias[0]) || 0), excluded, FOOD_BY_ID) : null;
}
function cicloDe(date) { const i = cicloInfo(date); return i ? adaptacaoCiclo(i, state.days[date]?.sintomas || []) : null; }

function cicloCard(day, compacto = false) {
  if (!cicloOn()) return '';
  const info = cicloInfo(day.date);
  const ad = info ? adaptacaoCiclo(info, day.sintomas || []) : null;
  const regs = state.ciclo?.registros || [];
  const aberto = info?.menstruando && !info.registro.fim;
  const sint = new Set(day.sintomas || []);
  if (compacto) return ad?.treino ? `<section class="card ciclo"><strong>${FASES[info.fase].emoji} ${FASES[info.fase].nome}</strong><p class="hint">${esc(ad.treino)}</p></section>` : '';
  return `<section class="card ciclo">
    <div class="row-between"><h3>${info ? `${FASES[info.fase].emoji} ${FASES[info.fase].nome}` : '🩸 Ciclo menstrual'}</h3>${info ? `<small>dia ${info.dia} · próxima ~${dateBR(info.proxima).slice(0, 5)}</small>` : ''}</div>
    ${info ? '' : `<p class="hint">Registre quando a menstruação descer. O plano e o treino se adaptam a cada fase e aos seus sintomas.</p>`}
    <div class="row">
      ${aberto ? `<button data-act="ciclo-fim">Menstruação terminou ${day.date === todayStr() ? 'hoje' : 'neste dia'}</button>` : `<button class="primary" data-act="ciclo-inicio">🩸 Menstruei ${day.date === todayStr() ? 'hoje' : 'neste dia'}</button>`}
    </div>
    <label class="inline-label ciclo-outra">Desceu em outro dia? <input type="date" data-act="ciclo-data" max="${todayStr()}"></label>
    <p class="ciclo-lab">Como você está hoje?</p>
    <div class="ciclo-sint">${Object.entries(SINTOMAS).map(([k, v]) => `<button class="chip ${sint.has(k) ? 'on' : ''}" data-act="sintoma" data-v="${k}" aria-pressed="${sint.has(k)}">${v.emoji} ${v.nome}</button>`).join('')}</div>
    ${ad && (ad.dicas.length || ad.treino) ? `<ul class="ciclo-dicas">${ad.dicas.map((d) => `<li>${esc(d)}</li>`).join('')}${ad.treino ? `<li>🏋️ ${esc(ad.treino)}</li>` : ''}</ul>` : ''}
    ${regs.length ? `<details class="ciclo-hist"><summary>Ciclos registrados (${regs.length})</summary><ul class="plain">${[...regs].sort((a, b) => b.inicio.localeCompare(a.inicio)).slice(0, 6).map((r) => `<li>${dateBR(r.inicio)}${r.fim ? ` a ${dateBR(r.fim)}` : ''} <button class="link danger" data-act="ciclo-del" data-v="${r.inicio}">Apagar</button></li>`).join('')}</ul></details>` : ''}
  </section>`;
}

function cicloInicio(date) {
  state.ciclo ||= { registros: [] };
  const regs = state.ciclo.registros.filter((r) => Math.abs(new Date(r.inicio) - new Date(date)) > 10 * 864e5);
  regs.push({ inicio: date });
  state.ciclo.registros = regs.sort((a, b) => a.inicio.localeCompare(b.inicio));
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.tagName === 'SELECT' || el.tagName === 'INPUT') return;
  const act = el.dataset.act;
  const day = getDay(viewDate);
  if (el.dataset.close) ui.sheet = null;
  switch (act) {
    case 'sheet-close': ui.sheet = null; return syncSheet();
    case 'exame-digitar': ui.exDraft = { origem: 'manual', data: '', resultados: [] }; return render();
    case 'exame-cancelar': ui.exDraft = null; return render();
    case 'exame-ver': ui.exVer = el.dataset.id; ui.exDraft = null; return render();
    case 'exame-editar': { const x = exState().lista.find((y) => y.id === el.dataset.id); if (x) ui.exDraft = structuredClone(x); render(); return window.scrollTo({ top: 0, behavior: 'smooth' }); }
    case 'exame-del':
      if (confirm('Apagar este exame do aparelho?')) { const E = exState(); E.lista = E.lista.filter((x) => x.id !== el.dataset.id); ui.exVer = null; persist(); }
      return;
    case 'exame-ia-del': delete exState().ia; toast('Foco combinado com o nutri tirado.'); return persist();
    case 'abrir-claude': e.preventDefault(); return abrirClaude();
    case 'imp-save': return saveImportedPlan();
    case 'imp-reset': ui.imp = null; return render();
    case 'imp-online': {
      const it = impItem(el.dataset.k);
      ui.impOn = { k: el.dataset.k, loading: true, list: null }; render();
      searchOFF(it.nome, paisAtual()?.off).then((list) => { ui.impOn.list = list.slice(0, 8); }).catch(() => { toast('Não deu para buscar na internet agora.'); })
        .finally(() => { if (ui.impOn) ui.impOn.loading = false; render(); });
      return;
    }
    case 'imp-pick': {
      const it = impItem(el.dataset.k);
      const f = saveFoundFood(ui.impOn.list[Number(el.dataset.j)]);
      it.foodId = f.id; it.g = regram(it, f);
      ui.impOn = null; save(state); toast('Alimento ligado');
      return render();
    }
    case 'imp-new': ui.impNew = el.dataset.k || null; render(); $('form[data-form=imp-novo] [name=kcal]')?.focus(); return;
    case 'imp-mdel': ui.imp.plano.refeicoes.splice(Number(el.dataset.m), 1); return render();
    case 'food-open': ui.sheet = { type: 'food', id: el.dataset.id }; return syncSheet();
    case 'food-tab': ui.foodTab = el.dataset.v; ui.foodNew = false; return render();
    case 'food-group': ui.foodGroup = el.dataset.v; return render();
    case 'food-new': ui.foodNew = !ui.foodNew; return render();
    case 'meal-open': ui.sheet = { type: 'meal', id: el.dataset.meal }; ui.openSubs = null; ui.troca = null; ui.trocaQ = ''; return syncSheet();
    case 'ed-open': return openEditor(el.dataset.meal, el.dataset.mode);
    case 'ed-del': ui.ed.items.splice(Number(el.dataset.i), 1); ui.ed.sel = null; ui.ed.editIdx = null; return syncSheet();
    case 'ed-edit': {
      const E = ui.ed, it = E.items[Number(el.dataset.i)], f = it && FOOD_BY_ID[it.foodId];
      if (!f) return;
      E.sel = f; E.editIdx = Number(el.dataset.i);
      const ms = medidasDe(f);
      if (it.med && ms.some((m) => m.id === it.med)) { E.med = it.med; E.qtd = it.qtd; } else { E.med = 'g'; E.qtd = Math.round(it.g); }
      syncSheet();
      setTimeout(() => $('#sheet [data-act=pk-qtd]')?.focus(), 50);
      return;
    }
    case 'ed-form': ui.ed.form = el.dataset.v; syncSheet(); $('#sheet .ed-form input')?.focus(); return;
    case 'pk-sel': {
      const P = pkState(el.dataset.pk);
      const r = P?.list?.[Number(el.dataset.i)];
      if (!r) return;
      pkSelect(P, r.food);
      if (el.dataset.pk === 'fd') { pkOpenSheet(r.food); P.sel = null; return; }
      pkRefresh(el.dataset.pk);
      if (el.dataset.pk === 'add') window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    case 'pk-unsel': { const P = pkState(el.dataset.pk); if (P) { P.sel = null; P.notFound = ''; P.editIdx = null; } return el.dataset.pk === 'add' ? render() : pkRefresh(el.dataset.pk); }
    case 'pk-online': return pkOnline(el.dataset.pk);
    case 'pk-qset': { const P = pkState(el.dataset.pk); if (P) P.qtd = Number(el.dataset.v); return pkRefresh(el.dataset.pk); }
    case 'pk-add': return pkAdd(el.dataset.pk);
    case 'pk-food': { const f = FOOD_BY_ID[el.dataset.id]; if (f) pkOpenSheet(f); return; }
    case 'ed-save': return saveEditor();
    case 'howto': e.preventDefault(); return openHowto(el.dataset.key);
    case 'howto-close': return $('#howto-dlg')?.close();
    case 'watch-help': ui.watchHelp = !ui.watchHelp; return render();
    case 'act-open': ui.actOpen = !ui.actOpen; return render();
    case 'lembrete-depois': state.lembretes = { ...(state.lembretes || {}), adiado: true }; return persist();
    case 'lembrete-perm': return askPermission().then(() => { syncReminders(state.lembretes?.checkin, state.checkins); render(); });
    case 'photo-profile-del': delete state.profile.foto; delete state.profile.fotoOriginal; return persist();
    case 'photo-adjust': { const src = state.profile.fotoOriginal || state.profile.foto; if (src) openCropper(src, state.profile.fotoOriginal ? state.profile.fotoAjuste : undefined); return; }
    case 'photo-view': { const a = findActivity(el.dataset.src); if (a?.foto) showPhoto(a); return; }
    case 'photo-close': document.getElementById('photo-view')?.remove(); return;
    case 'photo-del': { const a = findActivity(el.dataset.id); if (a) { delete a.foto; document.getElementById('photo-view')?.remove(); persist(); } return; }
    case 'del-act': day.atividades = (day.atividades || []).filter((x) => x.id !== el.dataset.id); return persist();
    case 'strava-sync': return syncStrava();
    case 'hc-sync': return syncHealthConnect(true);
    case 'strava-off':
      if (confirm('Desconectar do Strava? Os treinos já importados continuam no app.')) { state.strava = { clientId: state.strava.clientId }; persist(); }
      return;
    case 'prop-apply': {
      const p = chatState().view[el.dataset.i]?.propostas?.[el.dataset.j];
      if (p && !p.status) { applyProposal(state, p); p.status = 'aplicada'; toast('Cardápio ajustado'); }
      return persist();
    }
    case 'prop-skip': {
      const p = chatState().view[el.dataset.i]?.propostas?.[el.dataset.j];
      if (p && !p.status) p.status = 'ignorada';
      return persist();
    }
    case 'chat-new':
      if (confirm('Limpar a conversa? O que o nutri anotou e os ajustes aplicados continuam valendo.')) { state.chat = { messages: [], view: [], ctx: '' }; persist(); }
      return;
    case 'map-mode': ui.mapMode = el.dataset.v; return render();
    case 'map-pdf': bodyMapPdf(); return;
    case 'theme': applyTheme(el.dataset.id); return render();
    case 'modo': applyModo(el.dataset.id); return render();
    case 'sync-now': runSync(false).then(render); return;
    case 'sync-qr': loadQR().then((qrcode) => { const q = qrcode(0, 'L'); q.addData(linkConexao(syncConfig())); q.make(); ui.syncQr = q.createSvgTag({ cellSize: 6, margin: 4, scalable: true }); render(); }).catch((e) => toast(e.message)); return;
    case 'sync-qr-fechar': ui.syncQr = null; return render();
    case 'sync-link': navigator.clipboard?.writeText(linkConexao(syncConfig())).then(() => toast('Link copiado. Abra no outro aparelho.'), () => toast('Não deu para copiar.')); return;
    case 'sync-scan': return scanConexao();
    case 'sync-scan-fim': fimScanConexao(); return render();
    case 'sync-off':
      if (confirm('Desconectar deste servidor? Seus dados continuam neste aparelho.')) { setSyncConfig(null); ui.syncStatus = ''; render(); }
      return;
    case 'termos-ver': ui.verTermos = true; return syncTermos();
    case 'termos-fechar': ui.verTermos = false; return syncTermos();
    case 'apagar-minha-conta':
      if (!confirm('Apagar a sua conta e todos os seus dados do servidor? O app continua no celular, sem o nutri na IA.')) return;
      apagarMinhaConta(syncConfig()).then(() => { setSyncConfig(null); ui.syncStatus = ''; toast('Seus dados foram apagados do servidor.'); render(); }).catch((e) => toast(e.message));
      return;
    case 'conv-recarregar': ui.convErro = ''; return carregarPessoas('GET');
    case 'conv-tirar': if (confirm(`Tirar ${el.dataset.nome}? A conexão dela para de funcionar e os dados dela no servidor são apagados (no celular dela continuam).`)) carregarPessoas('DELETE', `?conta=${encodeURIComponent(el.dataset.id)}`); return;
    case 'copiar-conector': copyText(syncConfig().mcp).then((ok) => toast(ok ? 'Endereço do conector copiado' : 'Não consegui copiar.')); return;
    case 'copiar-texto': copyText(el.dataset.t).then((ok) => toast(ok ? 'Copiado' : 'Não consegui copiar.')); return;
    case 'copiar-senha-hook': copyText(`Bearer ${syncConfig().token}`).then((ok) => toast(ok ? 'Copiado. Cole no valor do cabeçalho.' : 'Não consegui copiar.')); return;
    case 'ia-conector': ui.iaConector = el.dataset.id; return render();
    case 'relogio': ui.relogio = el.dataset.id; state.prefs ||= {}; state.prefs.relogio = el.dataset.id; return persist();
    case 'ia-escolher': state.prefs ||= {}; state.prefs.ia = el.dataset.id; return persist();
    case 'bridge-abrir': {
      const alvo = ia(state.prefs?.ia);
      copyText(bridgePrompt(appContext())).then((ok) => { toast(ok ? `Copiado! Cole na conversa do ${alvo.nome}.` : 'Não consegui copiar.'); window.open(alvo.url, '_blank', 'noopener'); });
      return;
    }
    case 'bridge-copy':
      copyText(bridgePrompt(appContext())).then((ok) => toast(ok ? 'Copiado! Agora cole no Claude.' : 'Não consegui copiar.'));
      return;
    case 'chat-key-del': localStorage.removeItem(KEY_STORE); return render();
    case 'nota-q': { const info = el.closest('.nota').querySelector('.nota-info'); info.hidden = !info.hidden; el.setAttribute('aria-expanded', String(!info.hidden)); return; }
    case 'nota-del': state.nutriNotas.splice(Number(el.dataset.i), 1); return persist();
    case 'prefs-reset':
      if (confirm('Desfazer refeições desligadas, alimentos fixos e ajuste de proteína?')) { state.prefs = {}; persist(); }
      return;
    case 'coach-all': ui.coachAll = !ui.coachAll; return render();
    case 'mood': day.semAnimo = !day.semAnimo; return persist();
    case 'recipe-for': {
      const casaModo = el.dataset.casa === '1';
      ui.recipeFor = ui.recipeFor === el.dataset.meal && !!ui.recipeCasa === casaModo ? null : el.dataset.meal; ui.recipeCasa = casaModo; ui.rpQ = ''; return render();
    }
    case 'recipe-pick':
      if (ui.recipeCasa && casaAtiva()) { ui.recipeFor = null; ui.recipeCasa = false; return casaTrocar(viewDate, el.dataset.meal, el.dataset.food); }
      day.receitas = { ...(day.receitas || {}), [el.dataset.meal]: el.dataset.food }; ui.recipeFor = null; return persist();
    case 'casa-sem': return casaTrocar(viewDate, el.dataset.meal, '');
    case 'casa-voltar': { const { [el.dataset.meal]: _x, ...resto } = day.receitas || {}; day.receitas = resto; ui.recipeFor = null; return persist(); }
    case 'casa-somar': { const c = casaCfg(); if (c) { setCasaCfg({ ...c, somar: !casaSoma() }); render(); } return; }
    case 'casa-atualizar': return casaSync(true);
    case 'casa-copiar': { const c = casaCfg(); if (c) copyText(linkDaCasa(c, location.origin + location.pathname)).then((ok) => toast(ok ? 'Link copiado' : 'Copie o link no campo abaixo')); return; }
    case 'casa-compartilhar': {
      const c = casaCfg(); if (!c) return;
      const url = linkDaCasa(c, location.origin + location.pathname);
      const text = `Entra na nossa casa no Nutri de Bolso: a gente come a mesma comida e cada um segue o próprio plano.`;
      if (navigator.share) { navigator.share({ title: 'Nutri de Bolso: nossa casa', text, url }).catch(() => {}); return; }
      copyText(`${text}\n${url}`).then(() => toast('Link copiado. Cole no WhatsApp.'));
      return;
    }
    case 'casa-sair': {
      if (!confirm('Sair da casa? Seu cardápio volta a ser só seu. Para voltar, peça o link de novo.')) return;
      const c = casaCfg();
      sairDaCasa(c).catch(() => {}).finally(() => { setCasaCfg(null); toast('Você saiu da casa'); render(); });
      return;
    }
    case 'nd-mode': ui.ndMode = el.dataset.v; return render();
    case 'recipe-clear': day.receitas = { ...(day.receitas || {}), [el.dataset.meal]: '' }; return persist();
    case 'scan': return beginScan();
    case 'scan-stop': endScan(); return render();
    case 'add-unsel': ui.add.sel = null; ui.add.notFound = ''; return render();
    case 'bk-source':
      ui.onlySuggested = false; ui.bkSource = el.dataset.v; ui.bkLimit = 30; ui.bkCat = ''; return render();
    case 'bk-star': {
      const fav = new Set(state.receitasFavoritas || []);
      if (fav.has(el.dataset.id)) fav.delete(el.dataset.id); else fav.add(el.dataset.id);
      state.receitasFavoritas = [...fav]; save(state);
      $('#bk-results').innerHTML = bookResults(); return;
    }
    case 'book-open': ui.bookOpen = ui.bookOpen === el.dataset.id ? null : el.dataset.id; $('#bk-results').innerHTML = bookResults(); return;
    case 'book-more': ui.bkLimit = (ui.bkLimit || 30) + 30; $('#bk-results').innerHTML = bookResults(); return;
    case 'book-clear':
      if (confirm('Remover apenas os arquivos importados? O livro incluído no app e suas receitas pessoais serão mantidos.')) { state.receitasLivros = []; resetBookView('all'); refreshFoods(); persist(); }
      return;
    case 'prep-suggest': resetBookView('book'); ui.onlySuggested=true; return render();
    case 'prep-remove':
      if(confirm('Remover os preparos importados deste navegador? Seu perfil, plano e favoritos serão mantidos.')) {
        removerPreparos(); location.reload();
      }
      return;
    case 'recipe-new': ui.recipeDraft = { nome: '', rendimento: 1, tempo: '', preparo: '', ingredientes: [] }; return render();
    case 'recipe-cancel': ui.recipeDraft = null; return render();
    case 'recipe-open': ui.recipeOpen = ui.recipeOpen === el.dataset.id ? null : el.dataset.id; return render();
    case 'recipe-edit': {
      const r = state.receitas.find((x) => x.id === el.dataset.id);
      ui.recipeDraft = JSON.parse(JSON.stringify(normalizeRecipe(r))); render(); return window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    case 'recipe-copy': {
      const r = allRecipes().find((x) => x.id === el.dataset.id);
      ui.recipeDraft = { ...JSON.parse(JSON.stringify(r)), id: undefined, nome: r.nome + ' (minha)' }; render(); return window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    case 'recipe-del':
      if (confirm('Apagar esta receita?')) { state.receitas = state.receitas.filter((x) => x.id !== el.dataset.id); state.receitasFavoritas = (state.receitasFavoritas || []).filter((id) => id !== el.dataset.id); refreshFoods(); persist(); }
      return;
    case 'rd-add': {
      const f = foodByName($('#rd-food').value);
      const g = num($('#rd-g').value);
      if (!f || f.receita) { toast('Escolha um ingrediente da lista'); return; }
      if (!g) { toast('Informe os gramas'); return; }
      ui.recipeDraft.ingredientes.push({ foodId: f.id, g });
      render(); $('#rd-food')?.focus();
      return;
    }
    case 'rd-del': ui.recipeDraft.ingredientes.splice(Number(el.dataset.i), 1); return render();
    case 'pp-simples': preparoSet().simplificar = el.dataset.v === '1'; return persist();
    case 'demo-on':
      enterDemo(buildDemo(todayStr()));
      state = load(); refreshFoods(); viewDate = todayStr();
      location.hash = '#hoje'; render(); toast('Dados de exemplo carregados');
      return;
    case 'demo-off':
      exitDemo();
      state = load(); refreshFoods(); viewDate = todayStr();
      render(); toast('Seus dados de volta');
      return;
    case 'jejum-iniciar': return jejumIniciar(Date.now());
    case 'jejum-antes': ui.jjAntes = !ui.jjAntes; return render();
    case 'jejum-feito': ui.jjFeito = !ui.jjFeito; ui.jjAntes = false; return render();
    case 'jejum-ajustar': ui.jjAjustar = !ui.jjAjustar; return render();
    case 'jejum-fim': return jejumEncerrar();
    case 'jejum-ics': return jejumIcs();
    case 'jejum-del': { const J = jejumState(); J.historico = J.historico.filter((x) => x.inicio !== el.dataset.id); return persist(); }
    case 'water': day.agua = Math.max(0, (day.agua || 0) + Number(el.dataset.v)); return persist();
    case 'well': day[el.dataset.k] = day[el.dataset.k] === +el.dataset.v ? undefined : +el.dataset.v; return persist();
    case 'extra-open': ui.extraOpen = ui.extraOpen === el.dataset.v ? null : el.dataset.v; render(); $('form[data-form^=extra] input')?.focus(); return;
    case 'del-extra': day.extras = day.extras.filter((x) => x.id !== el.dataset.id); return persist();
    case 'add-drink': {
      const d = DRINKS.find((x) => x.id === el.dataset.id);
      day.extras.push({ id: uid(), nome: d.nome, tipo: 'bebida', kcal: d.kcal, p: d.p, c: d.c, f: d.f });
      toast('Bebida lançada');
      return persist();
    }
    case 'plan-choose': day.planChoice[el.dataset.meal] = el.dataset.opt; if (day.receitas) delete day.receitas[el.dataset.meal]; return persist();
    case 'plan-recipe': day.receitas = { ...(day.receitas || {}), [el.dataset.meal]: `${el.dataset.food}|${el.dataset.g}` }; return persist();
    case 'plan-done': {
      const r = planDayCustom(state.plan, day, state.prefs).meals.find((m) => m.meal.id === el.dataset.meal);
      day.meals[el.dataset.meal] = { status: 'feita', eaten: r.total, opcao: r.option?.id, nome: r.option?.id === 'receita' ? r.option.nome : undefined };
      return persist();
    }
    case 'cz-filter':
    case 'cz-reset': {
      ui.czGroup = el.dataset.group || '';
      if(act==='cz-reset') ui.czQ = $('[data-act=cz-q]').value = '';
      document.querySelectorAll('[data-act=cz-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.group === ui.czGroup)));
      $('#cz-results').innerHTML=kitchenResults();
      $('#cz-out').hidden=Boolean(ui.czGroup || ui.czQ);
      return;
    }
    case 'cz-copy': {
      const text=materialList().filter(([id])=>state.utensilios[id]==='pendente').map(([,n])=>'- '+n).join('\n');
      if(!text) return toast('Todos os itens já foram comprados.');
      if(!navigator.clipboard?.writeText) return window.prompt('Copie a lista de utensílios',text);
      navigator.clipboard.writeText(text).then(()=>toast('Lista de utensílios copiada'),()=>window.prompt('Copie a lista de utensílios',text));
      return;
    }
    case 'guide': ui.guideOpen = ui.guideOpen === el.dataset.id ? null : el.dataset.id; return render();
    case 'shop-clear': state.compras.marcados = []; return persist();
    case 'shop-copy': {
      const per = state.preparo ? diasDoPreparo(state.preparo, todayStr()) : null;
      const ini = per ? per.inicio : todayStr(), nd = per ? per.dias.length : 7;
      const text = shoppingList([...weekItems(ini, nd), ...(casaSoma() ? itensDosOutros(casaDados, Array.from({ length: nd }, (_, i) => shiftDate(ini, i))) : [])]).map((x) => `- ${x.nome}: ${x.qtd}`).join('\n');
      navigator.clipboard?.writeText(text).then(() => toast('Lista copiada'), () => toast('Não deu para copiar'));
      return;
    }
    case 'plan-generate': {
      const ev = currentEvaluation();
      if (!ev) { toast('Preencha o perfil e uma avaliação ou um peso para o app calcular suas metas.'); return; }
      if (state.plan.refeicoes.some((r) => r.opcoes.some((o) => o.itens.length)) && !confirm('Trocar o seu plano atual por um novo com 3 opções por refeição?')) return;
      state.plan = generatePlan(targetsFor(ev, 'normal'), { excluded: state.excluded, prefs: prefsComPais(state), date: todayStr(), opcoes: 3 });
      toast('Plano montado. Você pode trocar qualquer opção.');
      return persist();
    }
    case 'plan-starter':
      state.plan.refeicoes = [['Café da manhã', '07:00'], ['Almoço', '12:00'], ['Lanche', '16:00'], ['Jantar', '19:30']]
        .map(([nome, hora]) => ({ id: uid(), nome, hora, opcoes: [{ id: uid(), nome: 'Opção 1', itens: [] }] }));
      return persist();
    case 'pm-del':
      if (confirm('Apagar esta refeição e todas as opções dela?')) { state.plan.refeicoes = state.plan.refeicoes.filter((m) => m.id !== el.dataset.meal); persist(); }
      return;
    case 'po-add': {
      const m = findPlanMeal(el.dataset.meal);
      m.opcoes.push({ id: uid(), nome: 'Opção ' + (m.opcoes.length + 1), itens: [] });
      return persist();
    }
    case 'po-del': {
      const m = findPlanMeal(el.dataset.meal);
      if (confirm('Apagar esta opção?')) { m.opcoes = m.opcoes.filter((o) => o.id !== el.dataset.opt); persist(); }
      return;
    }
    case 'pi-del': {
      const o = findPlanMeal(el.dataset.meal).opcoes.find((x) => x.id === el.dataset.opt);
      o.itens.splice(Number(el.dataset.i), 1);
      return persist();
    }
    case 'day-set': viewDate = el.dataset.v; ui.openSubs = ui.outFor = ui.extraOpen = null; return render();
    case 'aval-depois': state.lembretes = { ...(state.lembretes || {}), avalAdiado: todayStr().slice(0, 7) }; return persist();
    case 'ciclo-inicio': cicloInicio(viewDate); toast('Registrado. O plano se adapta a esta fase.'); return persist();
    case 'ciclo-fim': { const r = cicloInfo(viewDate)?.registro; if (r) r.fim = viewDate; return persist(); }
    case 'ciclo-del': state.ciclo.registros = state.ciclo.registros.filter((r) => r.inicio !== el.dataset.v); return persist();
    case 'sintoma': { const d = getDay(ui.sintDia || viewDate); const set = new Set(d.sintomas || []); set.has(el.dataset.v) ? set.delete(el.dataset.v) : set.add(el.dataset.v); d.sintomas = [...set]; return persist(); }
    case 'vont-pick': ui.vont = { ...(ui.vont || {}), id: el.dataset.v, qtd: 1, feito: null }; return render();
    case 'vont-qtd': { const v = VONTADES.find((x) => x.id === ui.vont.id); ui.vont.qtd = Math.min(v.max, Math.max(0.5, ui.vont.qtd + Number(el.dataset.v) * (ui.vont.qtd < 1 || (ui.vont.qtd === 1 && el.dataset.v === '-1') ? 0.5 : 1))); return render(); }
    case 'vont-receita': ui.bkQ = el.dataset.v; ui.bkSource = 'all'; ui.bkCat = ''; location.hash = '#receitas'; return;
    case 'vont-novo': ui.vont = null; return render();
    case 'vont-save': {
      const V = ui.vont, v = VONTADES.find((x) => x.id === V.id);
      const nome = `${v.nome} (${fmt(V.qtd, V.qtd % 1 ? 1 : 0)} ${v.un})`;
      const m = vontadeMacros(v, V.qtd);
      day.extras.push({ id: uid(), nome, tipo: 'comida', refeicao: V.ref, vontade: v.id, ...m });
      if (V.ref !== 'extra' && !day.meals[V.ref]) day.meals[V.ref] = { status: 'fora', diario: true, eaten: { kcal: 0, p: 0, c: 0, f: 0 } };
      ui.vont = { ...V, feito: { nome, kcal: m.kcal, dicas: dicasDanos(v, V.qtd) } };
      return persist();
    }
    case 'fe-pose': ui.fotoPose = el.dataset.v; return render();
    case 'fe-view': return verFotoCorpo(el.dataset.id);
    case 'fe-del': state.fotosCorpo = (state.fotosCorpo || []).filter((f) => f.id !== el.dataset.id); document.getElementById('photo-view')?.remove(); return persist();
    case 'nivel-ok': state.nivelVisto = nivelAtual().nivel; return persist();
    case 'caneta-outros': ui.canetaOutros = true; return render();
    case 'sint-caneta': { const d = day; const set = new Set(d.sintomasCaneta || []); set.has(el.dataset.v) ? set.delete(el.dataset.v) : set.add(el.dataset.v); d.sintomasCaneta = [...set]; return persist(); }
    case 'caneta-todas': ui.canetaTodas = !ui.canetaTodas; return render();
    case 'adicao-del': {
      const d = getDay(viewDate);
      for (const x of combinadosDe(el.dataset.meal, d).concat([{ key: el.dataset.meal }])) applyProposal(state, { tipo: 'adicionar_na_refeicao', refeicao: x.key, alimento: el.dataset.food, g: 0, sempre: false, data: viewDate });
      toast('Tirado da refeição'); return persist();
    }
    case 'supl-sug': { const k = el.dataset.v, S = SUPLEMENTOS[k]; state.suplementos ||= []; state.suplementos.push({ tipo: k, foodId: S.foodId, g: S.g, refeicao: S.ref, ativo: true }); toast('Adicionado ao plano'); return persist(); }
    case 'supl-del': state.suplementos.splice(Number(el.dataset.i), 1); refreshFoods(); return persist();
    case 'supl-manual-cancel': ui.suplManual = false; return render();
    case 'supl-ok': { const d = day; d.suplOk = { ...(d.suplOk || {}), [el.dataset.v]: !d.suplOk?.[el.dataset.v] }; return persist(); }
    case 'import-pick': return document.getElementById('import-file')?.click();
    case 'water-open': ui.waterOpen = !ui.waterOpen; return render();
    case 'plan-pdf': return printPlan();
    case 'aviso-depois': state.lembretes = { ...(state.lembretes || {}), avisoAdiado: true }; save(state); return render();
    case 'day-prev': viewDate = shiftDate(viewDate, -1); ui.openSubs = ui.outFor = ui.extraOpen = null; return render();
    case 'dia-hoje': viewDate = todayStr(); ui.openSubs = ui.outFor = ui.extraOpen = null; render(); return window.scrollTo({ top: 0, behavior: 'smooth' });
    case 'day-next': if (route() === 'inicio' && viewDate >= todayStr()) return; viewDate = shiftDate(viewDate, 1); ui.openSubs = ui.outFor = ui.extraOpen = null; return render();
    case 'daytype': day.tipo = el.dataset.v; return persist();
    case 'troca-open': ui.troca = ui.troca === el.dataset.key ? null : el.dataset.key; ui.trocaQ = ''; return syncSheet();
    case 'troca-pick': case 'troca-undo': {
      const a = trocaAlvo(el.dataset.key);
      if (!a) return;
      const desfaz = el.dataset.act === 'troca-undo';
      if (a.own) {
        const opt = a.r.option.id;
        const t = ((day.trocas ||= {})[a.mealId] ||= {})[opt] ||= {};
        if (desfaz) delete t[a.from]; else t[a.from] = { foodId: el.dataset.food, g: Number(el.dataset.g) };
      } else {
        const k = `${a.mealId}.${a.from}`;
        day.overrides ||= {}; day.trocadoDe ||= {}; day.overridesG ||= {};
        const limpa = () => { delete day.overrides[k]; delete day.trocadoDe[k]; delete day.overridesG[k]; };
        if (desfaz) limpa(); else {
          if (!day.overrides[k]) day.trocadoDe[k] = a.it.food.id;
          day.overrides[k] = el.dataset.food;
          day.overridesG[k] = Number(el.dataset.g);
          if (day.trocadoDe[k] === el.dataset.food) limpa();
        }
      }
      ui.troca = null; ui.trocaQ = '';
      if (!desfaz) toast(`Trocado por ${FOOD_BY_ID[el.dataset.food]?.nome || 'outro alimento'} só hoje.`);
      return persist();
    }
    case 'meal-done': {
      const plan = planDay(currentTargets(), day, state.excluded, prefsDoDia(day)).meals.find((m) => m.meal.id === el.dataset.meal);
      day.meals[el.dataset.meal] = { status: 'feita', eaten: plan.plan.total, plan: plan.plan };
      return persist();
    }
    case 'meal-skip': day.meals[el.dataset.meal] = { status: 'pulada', eaten: { kcal: 0, p: 0, c: 0, f: 0 } }; return persist();
    case 'meal-out': ui.outFor = el.dataset.meal; return render();
    case 'out-cancel': ui.outFor = null; return render();
    case 'meal-undo':
      if (day.meals[el.dataset.meal]?.diario) day.extras = day.extras.filter((x) => x.refeicao !== el.dataset.meal);
      delete day.meals[el.dataset.meal];
      return persist();
    case 'edit': ui.editing = el.dataset.id; ui.draft = null; render(); return window.scrollTo({ top: 0, behavior: 'smooth' });
    case 'edit-cancel': ui.editing = null; ui.draft = null; return render();
    case 'del-assess':
      if (confirm('Apagar esta avaliação?')) { state.assessments = state.assessments.filter((a) => a.id !== el.dataset.id); persist(); }
      return;
    case 'del-check':
      if (confirm('Apagar este check-in?')) { state.checkins = state.checkins.filter((c) => c.id !== el.dataset.id); persist(); }
      return;
    case 'del-food':
      if (confirm('Apagar este alimento?')) {
        ui.sheet = null;
        state.customFoods = state.customFoods.filter((f) => f.id !== el.dataset.id);
        state.excluded = state.excluded.filter((x) => x !== el.dataset.id);
        refreshFoods();
        persist();
      }
      return;
    case 'export': {
      const blob = new Blob([exportJson(state)], { type: 'application/json' });
      saveFile(blob, `nutri-backup-${todayStr()}.json`).then((r) => {
        if (r === 'sem-suporte') toast('Atualize o app Android (baixe o APK de novo) para salvar o backup. No site, o botão já baixa.', 6000);
      }).catch(() => toast('Não consegui salvar o backup.'));
      return;
    }
    case 'reset':
      if (confirm('Apagar todos os dados deste aparelho? Baixe um backup antes, se quiser guardar.')) { if(!isDemo()) removerPreparos(); state = reset(); refreshFoods(); persist(); if(!pessoal && ACERVO[0].preparo) location.reload(); }
      return;
  }
});

document.addEventListener('change', (e) => {
  // Objetivo: emagrecer, manter e ganhar peso são uma escolha só; "ganhar massa" soma com qualquer uma.
  if (e.target.name === 'objetivos' && e.target.checked && OBJ_PESO.includes(e.target.value)) {
    e.target.form.querySelectorAll('input[name="objetivos"]').forEach((i) => { if (i !== e.target && OBJ_PESO.includes(i.value)) i.checked = false; });
  }
  const el = e.target;
  if (el.dataset.act === 'jejum-prot') { jejumState().protocolo = el.value; return persist(); }
  if (el.dataset.act === 'conv-aberto') { carregarPessoas('POST', '', { aberto: el.checked }); return; }
  if (el.dataset.act === 'compartilhar-saude') { state.prefs ||= {}; state.prefs.compartilharSaude = el.checked; toast(el.checked ? 'Ciclo, sintomas e caneta vão para o nutri.' : 'Ciclo, sintomas e caneta ficam só no celular.'); persist(); return; }
  if (el.dataset.act === 'exame-pdf') { const f = el.files?.[0]; el.value = ''; lerExamePdf(f); return; }
  if (el.dataset.act === 'pais-acho') {
    state.paisAjuste ||= { acho: [] };
    const set = new Set(state.paisAjuste.acho || []);
    if (el.checked) set.add(el.dataset.id); else set.delete(el.dataset.id);
    state.paisAjuste.acho = [...set];
    toast(el.checked ? 'Volta para o cardápio.' : 'Sai do cardápio automático.'); persist(); return;
  }
  if (el.dataset.act === 'exame-ativo') { exState().ativo = el.checked; toast(el.checked ? 'Cardápio ajustado pelo exame.' : 'Cardápio sem o ajuste do exame.'); persist(); return; }
  if (el.dataset.act === 'importar-treino') { const f = el.files?.[0]; el.value = ''; importarTreino(f); return; }
  if (el.dataset.act === 'pk-med') {
    const P = pkState(el.dataset.pk);
    if (!P?.sel) return;
    const { g } = pkGrams(P);
    P.med = el.value;
    const m = medidasDe(P.sel).find((x) => x.id === P.med);
    P.qtd = ehCaseira(m) ? Math.max(0.5, Math.round((g / m.g) * 2) / 2) : Math.round(g) || 100;
    return pkRefresh(el.dataset.pk);
  }
  if (el.dataset.act === 'pk-meal' && ui.pick) { ui.pick.meal = el.value; return; }
  if (el.dataset.act === 'photo-profile' && el.files?.[0]) {
    // Guarda uma cópia maior para poder reenquadrar depois e abre o ajuste.
    shrinkPhoto(el.files[0], 1024).then((src) => openCropper(src)).catch(() => toast('Não consegui ler a foto'));
    el.value = '';
    return;
  }
  if (el.dataset.act === 'fe-add' && el.files?.[0]) {
    const pose = el.dataset.pose;
    shrinkPhoto(el.files[0], 720).then((img) => {
      state.fotosCorpo ||= [];
      state.fotosCorpo.push({ id: uid(), data: todayStr(), pose, img });
      ui.fotoPose = pose;
      try { save(state); } catch { state.fotosCorpo.pop(); toast('Sem espaço no aparelho para mais fotos. Apague algumas antigas.'); return render(); }
      render(); toast('Foto salva');
    }).catch(() => toast('Não consegui ler a foto'));
    el.value = '';
    return;
  }
  if (el.dataset.act === 'photo-act' && el.files?.[0]) {
    const a = findActivity(el.dataset.id);
    if (a) shrinkPhoto(el.files[0], 900).then((src) => { a.foto = src; persist(); toast('Foto do treino salva'); }).catch(() => toast('Não consegui ler a foto'));
    return;
  }
  if (el.dataset.act === 'proto') {
    // Re-renderiza o formulário mantendo o que já foi digitado.
    ui.draft = formToAssessment(el.form, true);
    render();
    return;
  }
  if (el.dataset.act === 'food-toggle') {
    const id = el.dataset.id;
    state.excluded = el.checked ? state.excluded.filter((x) => x !== id) : [...new Set([...state.excluded, id])];
    save(state);
    return render();
  }
  if (el.dataset.act === 'ed-g' && ui.ed) return syncSheet();
  if (el.dataset.act === 'imp-file' && el.files?.[0]) return importPlanFile(el.files[0]);
  if (el.dataset.act === 'imp-food') {
    const it = impItem(el.dataset.k); const f = foodByName(el.value);
    if (f) { it.foodId = f.id; it.g = regram(it, f); } else if (!el.value.trim()) it.foodId = null; else { toast('Escolha um alimento da lista'); }
    return render();
  }
  if (el.dataset.act === 'imp-g') { impItem(el.dataset.k).g = num(el.value) || impItem(el.dataset.k).g; return render(); }
  if (el.dataset.act === 'imp-ign') { impItem(el.dataset.k).ignorar = el.checked; return render(); }
  if (el.dataset.act === 'imp-mname') { ui.imp.plano.refeicoes[Number(el.dataset.m)].nome = el.value; return; }
  if (el.dataset.act === 'imp-mhora') { ui.imp.plano.refeicoes[Number(el.dataset.m)].hora = el.value; return; }
  if (el.dataset.act === 'food-group') return filterFoods();
  const act = el.dataset.act;
  if (el.name === 'naoGostaIds') { const n = document.querySelectorAll('input[name="naoGostaIds"]:checked').length; const c = $('#ng-count'); if (c) c.textContent = n ? `${n} marcado${n > 1 ? 's' : ''}` : 'toque para marcar'; }
  if (act === 'supl-add' && el.value === '__manual') { ui.suplManual = true; render(); document.querySelector('.supl-manual input[name="nome"]')?.focus(); return; }
  if (act === 'supl-add') { const k = el.value; const S = SUPLEMENTOS[k]; if (S) { state.suplementos ||= []; state.suplementos.push({ tipo: k, foodId: S.foodId, g: S.g, refeicao: S.ref, ativo: true }); persist(); toast('Suplemento adicionado ao plano'); } return; }
  if (act === 'supl-ref') { state.suplementos[Number(el.dataset.i)].refeicao = el.value; return persist(); }
  if (act === 'supl-qtd') { const x = state.suplementos[Number(el.dataset.i)]; const f = FOOD_BY_ID[x.foodId]; const q = num(el.value); if (q > 0) { x.g = q * (f?.unidade?.g || 1); persist(); } return; }
  if (act === 'vont-ref') { ui.vont.ref = el.value; return; }
  if (act === 'dia-escolher') { if (el.value) { viewDate = el.value > todayStr() ? todayStr() : el.value; render(); } return; }
  if (act === 'ciclo-data') { if (el.value) { cicloInicio(el.value); persist(); toast('Registrado.'); } return; }
  if (act === 'act-tipo') {
    const f = el.form, outro = el.value === 'outro';
    f.querySelector('.act-nome-lab').textContent = outro ? 'Nome do exercício' : 'O que fez (opcional)';
    f.nome.required = outro; f.nome.placeholder = outro ? 'ex.: beach tennis, stand up paddle' : 'ex.: treino de perna, aula de jump';
    if (outro) f.nome.focus();
    return;
  }
  if (act === 'steps') { getDay(viewDate).passos = num(el.value); save(state); return; }
  if (act === 'sleep-hours') { getDay(viewDate).horasSono = num(el.value); save(state); return; }
  if (act === 'plan-active') { state.plan.ativo = el.checked; save(state); toast(el.checked ? 'Usando meu plano' : 'Usando o cardápio automático'); return; }
  if (act === 'pm-name' || act === 'pm-time') {
    const m = findPlanMeal(el.dataset.meal);
    if (act === 'pm-name') m.nome = el.value.trim() || m.nome; else m.hora = el.value;
    save(state); return;
  }
  if (act === 'po-name') {
    const o = findPlanMeal(el.dataset.meal).opcoes.find((x) => x.id === el.dataset.opt);
    o.nome = el.value.trim(); save(state); return;
  }
  if (act === 'cz-add' || act === 'cz-done') {
    const id=el.dataset.id;
    if(!ITENS.some(([k])=>k===id)) return;
    state.utensilios ||= {};
    if(act==='cz-add') {
      if(el.checked) state.utensilios[id]='pendente';
      else delete state.utensilios[id];
      el.closest('label').querySelector('em').textContent='';
      document.querySelectorAll('.cz-num').forEach(n=>n.textContent=materialList().length);
      toast(el.checked?'Adicionado em Compras':'Removido de Compras');
    } else {
      state.utensilios[id]=el.checked?'comprado':'pendente';
      const items=materialList();
      $('#cz-progress').textContent=items.filter(([k])=>state.utensilios[k]==='comprado').length+' de '+items.length+' comprados';
    }
    save(state); return;
  }
  if (act === 'pp-toggle') {
    const cfg = preparoSet(); const k = diasDoPreparo(cfg, todayStr()).inicio;
    const l = cfg.feitos?.[k] || [];
    cfg.feitos = { [k]: el.checked ? [...new Set([...l, el.dataset.id])] : l.filter((x) => x !== el.dataset.id) };
    el.closest('.pp-task')?.classList.toggle('done', el.checked);
    save(state); return;
  }
  if (act === 'pp-dois') { const cfg = preparoSet(); const d0 = Number(cfg.dias[0]) || 0; cfg.dias = el.checked ? [d0, (d0 + 3) % 7] : [d0]; return persist(); }
  if (act === 'pp-dia') { const cfg = preparoSet(); const d0 = Number(el.value) || 0; cfg.dias = cfg.dias.length > 1 ? [d0, (d0 + 3) % 7] : [d0]; return persist(); }
  if (act === 'pp-ref') {
    const cfg = preparoSet(); const per = diasDoPreparo(cfg, todayStr());
    const refs = weekMeals([per.inicio])[0]?.meals || [];
    const cur = cfg.refeicoes || refs.filter((m) => m.kind === 'principal').map((m) => m.id);
    cfg.refeicoes = el.checked ? [...new Set([...cur, el.dataset.meal])] : cur.filter((x) => x !== el.dataset.meal);
    return persist();
  }
  if (act === 'pp-escolha') {
    const cfg = preparoSet(); const per = diasDoPreparo(cfg, todayStr());
    const meal = el.dataset.meal; const v = el.value;
    cfg.escolhas = { [per.inicio]: { ...(cfg.escolhas?.[per.inicio] || {}), [meal]: v } };
    if (!v) delete cfg.escolhas[per.inicio][meal];
    const own = usingOwnPlan();
    for (const date of per.dias) {
      const d = getDay(date);
      if (d.meals[meal] && d.meals[meal].status !== 'pendente') continue; // não mexe no que já foi comido
      if (d.receitas) delete d.receitas[meal];
      delete d.planChoice[meal];
      if (v.startsWith('opt:')) d.planChoice[meal] = v.slice(4);
      if (v.startsWith('rec:')) d.receitas = { ...(d.receitas || {}), [meal]: own ? `${v.slice(4)}|100` : v.slice(4) };
    }
    toast(v ? 'Escolha aplicada nos dias do preparo' : 'Voltou a seguir o plano');
    return persist();
  }
  if (act === 'pp-hora') { preparoSet().hora = el.value || '09:00'; return persist(); }
  if (act === 'shop-toggle') {
    const id = el.dataset.id;
    state.compras.marcados = el.checked ? [...new Set([...state.compras.marcados, id])] : state.compras.marcados.filter((x) => x !== id);
    save(state); return;
  }
  if (act === 'month') { ui.month = el.value; return render(); }
  if (act === 'map-ref') { ui.mapRef = el.value; return render(); }
  if (act === 'map-cur') { ui.mapCur = el.value; ui.mapRef = 'anterior'; return render(); }
  if (act === 'add-meal') { history.replaceState(null, '', '#adicionar/' + el.value); return; }
  if (act === 'bk-pordia') { state.prefs = { ...(state.prefs || {}), receitasPorDia: Number(el.value) }; save(state); toast(Number(el.value) ? 'Receitas no cardápio' : 'Receitas apenas como sugestões'); return; }
  if (act === 'bk-cat') { ui.bkCat = el.value; ui.bkLimit = 30; $('#bk-results').innerHTML = bookResults(); return; }
  if (act === 'prep-load' && el.files?.[0]) {
    const file=el.files[0]; el.value='';
    if(file.size>2500000) return toast('Arquivo grande demais. Use Preparos-pessoais.json.');
    return file.text().then(texto=>{
      instalarPreparos(ACERVO,texto);
      location.reload();
    }).catch(err=>toast(err.message||'Falha ao abrir o arquivo.',5000));
  }
  if (act === 'book-import' && el.files?.[0]) { const file = el.files[0]; el.value = ''; file.text().then(importBooks).catch(() => toast('Não foi possível abrir esse arquivo.')); return; }
  if (el.dataset.act === 'import' && el.files?.[0]) {
    el.files[0].text().then((t) => {
      try { const d = JSON.parse(t); if (!d.profile && (d.tipo === 'receitas' || Array.isArray(d.receitas))) { importBooks(d); return; } } catch { /* segue para a mensagem do backup */ }
      try { state = importJson(t); refreshFoods(); persist(); alert('Backup restaurado.'); } catch (err) { alert(err.message); }
    });
  }
});

function formToAssessment(form, partial = false) {
  const fd = new FormData(form);
  const dobras = {}; const circ = {};
  for (const [k, v] of fd.entries()) {
    if (k.startsWith('dobra_') && num(v)) dobras[k.slice(6)] = num(v);
    if (k.startsWith('circ_') && num(v)) circ[k.slice(5)] = num(v);
  }
  return { data: fd.get('data'), peso: num(fd.get('peso')) ?? (partial ? '' : undefined), altura: num(fd.get('altura')), protocolo: fd.get('protocolo'), dobras, circ };
}

document.addEventListener('click', (e) => {
  const i = e.target.closest?.('input[data-act=dia-escolher]');
  if (i && i.showPicker) { try { i.showPicker(); } catch { /* navegador sem showPicker */ } }
});

document.addEventListener('input', (e) => {
  const el = e.target;
  if (el.dataset.mask === 'data') { el.value = mascaraData(el.value); el.setCustomValidity(''); }
  if (el.dataset.mask === 'hora') { const d = el.value.replace(/\D/g, '').slice(0, 4); el.value = d.length > 2 ? `${d.slice(0, 2)}:${d.slice(2)}` : d; }
  if (el.dataset.act === 'food-search') { ui.foodQ = el.value; filterFoods(); }
  if (el.dataset.act === 'troca-q') { ui.trocaQ = el.value; const a = trocaAlvo(el.dataset.key); const box = $('#troca-res'); if (a && box) box.innerHTML = trocaBusca(a.meal, a.it, a.own ? a.r : null, el.dataset.key, el.value); return; }
  if (el.dataset.act === 'ed-q' && ui.ed) pkQuery('ed', el.value);
  if (el.dataset.act === 'ed-g' && ui.ed) { const it = ui.ed.items[Number(el.dataset.i)]; if (it) { it.g = num(el.value) || it.g; delete it.rotulo; delete it.qtd; delete it.med; } }
  if (el.dataset.act === 'pk-qtd') {
    const P = pkState(el.dataset.pk);
    if (P?.sel) { P.qtd = num(el.value) || 0; const t = $('#pk-tot-' + el.dataset.pk); if (t) t.innerHTML = pkTotHtml(P); }
  }
  if (el.dataset.act === 'cz-q') {
    ui.czQ=el.value;
    $('#cz-results').innerHTML=kitchenResults();
    $('#cz-out').hidden=Boolean(ui.czGroup || ui.czQ);
  }
  if (el.dataset.act === 'ng-q') {
    const t = norm(el.value.trim());
    document.querySelectorAll('.ng-box label.chip').forEach((l) => { l.hidden = !!t && !l.dataset.ng.includes(t); });
    document.querySelectorAll('.ng-box fieldset').forEach((f) => { f.hidden = ![...f.querySelectorAll('label.chip')].some((l) => !l.hidden); });
  }
  if (el.dataset.act === 'bk-q') { ui.bkQ = el.value; ui.bkLimit = 30; $('#bk-results').innerHTML = bookResults(); }
  if (el.dataset.act === 'rp-q') { ui.rpQ = el.value; $('#rp-results').innerHTML = recipePickerResults(el.dataset.meal); }
  if (el.dataset.act === 'add-q') pkQuery('add', el.value);
  if (el.dataset.act === 'rd-field' && ui.recipeDraft) {
    ui.recipeDraft[el.name] = el.name === 'rendimento' ? (num(el.value) || 1) : el.value;
  }
});

document.addEventListener('submit', (e) => {
  const form = e.target;
  e.preventDefault();
  const kind = form.dataset.form;
  if (kind === 'casa-criar' || kind === 'casa-entrar') {
    const fd = new FormData(form);
    const eu = String(fd.get('eu') || '').trim();
    const btn = form.querySelector('button'); if (btn) { btn.disabled = true; btn.textContent = 'Um instante…'; }
    const conv = ui.casaConvite;
    const url = kind === 'casa-entrar' ? conv.url : SERVIDOR_PADRAO;
    const pedido = kind === 'casa-entrar' ? entrarNaCasa(url, conv.casa, conv.chave, eu) : criarCasa(url, String(fd.get('nome') || '').trim(), eu);
    pedido.then((r) => {
      setCasaCfg({ url, casa: r.casa.id, chave: kind === 'casa-entrar' ? conv.chave : r.chave, nome: r.casa.nome, membro: r.membro, token: r.token });
      guardarCasa(r);
      ui.casaConvite = null;
      toast(kind === 'casa-entrar' ? `Você entrou na casa "${r.casa.nome}"` : 'Casa criada. Agora mande o link.');
      render();
      casaSync();
    }).catch((err) => { toast(err.message || 'Sem internet agora.'); render(); });
    return;
  }
  if (kind === 'casa-link') {
    const c = lerLinkDaCasa(new FormData(form).get('link'));
    if (!c) return toast('Esse não parece um link de casa do Nutri de Bolso.');
    ui.casaConvite = c; return render();
  }
  if (kind === 'jejum-feito') {
    const fd = new FormData(form);
    const quando = (pre) => {
      const iso = brParaISO(fd.get(pre + 'Data'));
      const m = String(fd.get(pre + 'Hora') || '').match(/^(\d{1,2}):?(\d{2})$/);
      if (!iso || !m || Number(m[1]) > 23 || Number(m[2]) > 59) return NaN;
      return new Date(`${iso}T${m[1].padStart(2, '0')}:${m[2]}:00`).getTime();
    };
    const ini = quando('ini'), fim = quando('fim');
    if (Number.isNaN(ini)) return toast('Confira o começo: data dd/mm/aaaa e hora 20:30');
    if (Number.isNaN(fim)) return toast('Confira o fim: data dd/mm/aaaa e hora 12:30');
    const J = jejumState();
    const r = jejumFeito(ini, fim, Number(fd.get('meta')), J.historico || []);
    if (r.erro) return toast(r.erro, 3200);
    J.historico = [...(J.historico || []), r.reg].slice(-120);
    ui.jjFeito = false;
    persist();
    return toast(`Jejum de ${duracaoJejum(r.reg.horas * 3600e3)} registrado ${r.reg.batida ? '🎉' : '💛'}`, 2600);
  }
  if (kind === 'jejum-hora') {
    const fd = new FormData(form);
    const m = String(fd.get('hora') || '').match(/^(\d{1,2}):?(\d{2})$/);
    if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) return toast('Digite a hora assim: 20:30');
    const d = new Date(); if (fd.get('dia') === 'ontem') d.setDate(d.getDate() - 1);
    d.setHours(Number(m[1]), Number(m[2]), 0, 0);
    if (d.getTime() > Date.now()) return toast('Esse horário ainda não chegou. Era ontem?');
    if (form.dataset.acao === 'ajustar') { state.jejum.inicio = d.toISOString(); localStorage.removeItem('nutri:jejum-avisado'); ui.jjAjustar = false; persist(); agendarAvisoJejum(estadoJejum(state.jejum)); return toast('Início ajustado'); }
    return jejumIniciar(d.getTime());
  }
  if (kind === 'chat-key') {
    const k = new FormData(form).get('key').trim();
    if (!k.startsWith('sk-ant-')) return toast('Essa não parece uma chave da Anthropic (começa com sk-ant-).');
    localStorage.setItem(KEY_STORE, k);
    toast('Chave salva neste aparelho');
    return render();
  }
  if (kind === 'exame') return salvarExame(form);
  if (kind === 'claude-proj') {
    const v = String(new FormData(form).get('link') || '').trim();
    const m = v.match(/^https:\/\/claude\.ai\/(code\/)?project\/[A-Za-z0-9_-]+/);
    if (v && !m) { toast('Cole o endereço do projeto, que começa com https://claude.ai/'); return; }
    state.prefs ||= {}; state.prefs.claudeProjeto = m ? m[0] : '';
    toast(m ? 'Pronto: o botão abre o seu Nutri' : 'Link apagado'); persist(); return;
  }
  if (kind === 'termos') {
    const r = aceitarTermos();
    if (!isDemo()) { state.termos = r; save(state); }
    ui.verTermos = false; syncTermos(); toast('Tudo certo. Bem-vinda ao Nutri de Bolso!'); return;
  }
  if (kind === 'nova-conexao') { criarConexao(String(new FormData(form).get('nome') || '').trim()); return; }
  if (kind === 'sync-link') {
    const cfg = lerConexao(new FormData(form).get('link'));
    if (!cfg) { toast('Esse link não é de conexão do Nutri.'); return; }
    conectarCom(cfg); return;
  }
  if (kind === 'sync') {
    const fd = new FormData(form);
    setSyncConfig({ url: fd.get('url').trim().replace(/\/+$/, ''), token: fd.get('token').trim() });
    runSync(false).then(() => { if (ui.syncStatus?.startsWith('Não')) setSyncConfig(null); render(); });
    return;
  }
  if (kind === 'bridge') {
    const r = parseBridge(new FormData(form).get('code'), state);
    if (r.notas.length) state.nutriNotas = [...(state.nutriNotas || []), ...r.notas.map((t) => ({ data: todayStr(), texto: t }))];
    if (r.propostas.length || r.notas.length) chatState().view.push({ role: 'ai', text: 'Ajustes combinados na conversa:', propostas: r.propostas, notas: r.notas });
    if (r.erros.length) toast(r.erros[0]);
    return persist();
  }
  if (kind === 'chat') {
    const text = new FormData(form).get('msg').trim();
    if (text && !ui.chatBusy && apiKey()) sendChatMessage(text);
    return;
  }
  if (kind === 'questionario') {
    const fd = new FormData(form);
    const q = { ...emptyQuestionario(), alergias: fd.getAll('alergias'), restricoes: fd.getAll('restricoes'), outras: String(fd.get('outras') || '').trim(), naoGosta: String(fd.get('naoGosta') || '').trim(), naoGostaIds: fd.getAll('naoGostaIds'), respostas: {} };
    for (const pg of PERGUNTAS) { const v = fd.get('q_' + pg.id); if (v) q.respostas[pg.id] = v; }
    applyQuestionario(state, q);
    persist();
    toast('Respostas salvas. O cardápio já foi ajustado.');
    return;
  }
  if (kind === 'lembrete') {
    const fd = new FormData(form);
    state.lembretes = { ...(state.lembretes || {}), checkin: { dia: Number(fd.get('dia')), hora: fd.get('hora') || '08:00', ativo: fd.get('ativo') === 'on' } };
    persist();
    const c = state.lembretes.checkin;
    if (c.ativo) askPermission().finally(() => { syncReminders(c, state.checkins); render(); });
    else syncReminders(c, state.checkins);
    toast(`Check-in combinado: ${descLembrete(c)}`);
    return;
  }
  if (kind === 'supl-manual') {
    const fd = new FormData(form);
    const nome = String(fd.get('nome') || '').trim();
    if (!nome) return;
    const id = 'c_sp' + Date.now().toString(36);
    const v = (k) => Math.max(0, num(fd.get(k)) || 0);
    state.suplementos ||= [];
    state.suplementos.push({ tipo: id, foodId: id, manual: { nome, unidade: String(fd.get('unidade') || 'dose').trim() || 'dose', kcal: v('kcal'), p: v('p'), c: v('c'), f: v('f') },
      g: num(fd.get('qtd')) || 1, refeicao: fd.get('refeicao'), ativo: true });
    ui.suplManual = false;
    refreshFoods(); persist();
    toast('Suplemento adicionado ao plano');
    return;
  }
  if (kind === 'caneta') {
    const fd = new FormData(form);
    state.caneta = { usa: fd.get('usa') === 'on', remedio: fd.get('remedio'), diaDose: fd.get('diaDose') };
    persist();
    toast(state.caneta.usa ? 'Plano ajustado para a caneta' : 'Salvo');
    return;
  }
  if (kind === 'profile') {
    const fd = new FormData(form);
    const nasc = brParaISO(fd.get('nascimento'));
    if (!nasc) { const i = form.nascimento; i.setCustomValidity('Digite a data assim: 25/03/1990'); i.reportValidity(); return; }
    state.profile = { ...(state.profile.foto ? { foto: state.profile.foto, fotoOriginal: state.profile.fotoOriginal, fotoAjuste: state.profile.fotoAjuste } : {}), nome: fd.get('nome').trim(), sexo: fd.get('sexo'), nascimento: nasc, altura: num(fd.get('altura')), atividade: fd.get('atividade'), atividadeAuto: fd.get('atividadeAuto') === 'on', objetivos: fd.getAll('objetivos'), objetivo: objetivoDe(fd.getAll('objetivos')), pesoMeta: num(fd.get('pesoMeta')) || '', pais: PAIS_BY_ID[fd.get('pais')] ? fd.get('pais') : 'BR' };
    persist();
    toast('Perfil salvo');
  } else if (kind === 'assessment') {
    const a = formToAssessment(form);
    ui.draft = null;
    if (ui.editing) {
      Object.assign(state.assessments.find((x) => x.id === ui.editing), a);
      ui.editing = null;
    } else {
      state.assessments.push({ id: uid(), ...a });
    }
    if (a.altura) state.profile.altura = a.altura;
    persist();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    toast('Avaliação salva');
  } else if (kind === 'checkin') {
    const fd = new FormData(form);
    const wkC = currentWeek(fd.get('data'));
    const auto = notasSemana({ days: state.days, wk: wkC });
    const n = (k) => +fd.get(k);
    state.checkins.push({ id: uid(), data: fd.get('data'), peso: num(fd.get('peso')), escala: 10, adesao: n('adesao'), agua: n('agua'), exercicio: n('exercicio'), sono: n('sono'), estresse: n('estresse'), energia: n('energia'), fome: n('fome'), auto, obs: fd.get('obs').trim(), semana: wkC });
    persist();
    syncReminders(state.lembretes?.checkin, state.checkins);
    toast('Check-in salvo');
  } else if (kind === 'extra-food') {
    const fd = new FormData(form);
    const food = foodByName(fd.get('food'));
    if (!food) { toast('Escolha um alimento da lista'); return; }
    const g = num(fd.get('g')) || 0;
    getDay(viewDate).extras.push({ id: uid(), nome: `${food.nome} (${fmt(g)} g)`, tipo: 'comida', ...macrosOf(food, g) });
    ui.extraOpen = null;
    persist();
  } else if (kind === 'activity') {
    const fd = new FormData(form);
    const tipo = fd.get('tipo');
    const minutos = num(fd.get('minutos')) || 0;
    const intensidade = fd.get('intensidade') || 'moderada';
    const kcal = num(fd.get('kcal')) || estimateKcal(tipo, minutos, currentWeight(), intensidade);
    const day = getDay(viewDate);
    day.atividades ||= [];
    const nome = String(fd.get('nome') || '').trim() || ACTIVITY_TYPES[tipo].nome;
    const act = { id: uid(), fonte: 'manual', tipo, nome, minutos, kcal, intensidade, distanciaKm: num(fd.get('km')) || undefined };
    day.atividades.push(act);
    ui.actOpen = false;
    const file = fd.get('foto');
    if (file && file.size) shrinkPhoto(file, 900).then((src) => { act.foto = src; persist(); }).catch(() => toast('Não consegui ler a foto'));
    persist();
  } else if (kind === 'strava') {
    const fd = new FormData(form);
    state.strava = { clientId: fd.get('clientId').trim(), clientSecret: fd.get('clientSecret').trim() };
    save(state);
    location.href = stravaAuthUrl(state.strava.clientId);
  } else if (kind === 'water') {
    const ml = num(new FormData(form).get('ml')) || 0;
    const day = getDay(viewDate);
    day.agua = Math.max(0, (day.agua || 0) + ml);
    persist();
  } else if (kind === 'barcode-food') {
    const novo = rotuloFood(form, { codigo: ui.add.notFound });
    if (!novo) return;
    const food = guardaAlimento(novo);
    ui.add.notFound = ''; pkSelect(ui.add, food); ui.add.error = '';
    toast('Alimento cadastrado');
    render();
  } else if (kind === 'recipe') {
    const D = ui.recipeDraft;
    const fd = new FormData(form);
    if (!D.ingredientes.length) { toast('Adicione pelo menos um ingrediente'); return; }
    const rec = { id: D.id || 'u' + uid(), nome: fd.get('nome').trim(), rendimento: num(fd.get('rendimento')) || 1, tempo: fd.get('tempo').trim(), preparo: fd.get('preparo').trim(), ingredientes: D.ingredientes };
    state.receitas = state.receitas || [];
    const i = state.receitas.findIndex((x) => x.id === rec.id);
    if (i >= 0) state.receitas[i] = rec; else state.receitas.push(rec);
    resetBookView('mine'); ui.recipeDraft = null; ui.recipeOpen = rec.id;
    refreshFoods();
    persist();
    toast('Receita salva');
  } else if (kind === 'extra-kcal') {
    const fd = new FormData(form);
    const kcal = num(fd.get('kcal')) || 0;
    getDay(viewDate).extras.push({ id: uid(), nome: fd.get('nome').trim(), tipo: 'kcal', ...estimateOut(kcal, currentTargets()) });
    ui.extraOpen = null;
    persist();
  } else if (kind === 'plan-item') {
    const fd = new FormData(form);
    const food = foodByName(fd.get('food'));
    if (!food) { toast('Escolha um alimento da lista'); return; }
    const o = findPlanMeal(form.dataset.meal).opcoes.find((x) => x.id === form.dataset.opt);
    o.itens.push({ foodId: food.id, g: num(fd.get('g')) || 0 });
    persist();
    $(`form[data-form=plan-item][data-opt="${form.dataset.opt}"] input`)?.focus();
  } else if (kind === 'plan-meal') {
    const fd = new FormData(form);
    state.plan.refeicoes.push({ id: uid(), nome: fd.get('nome').trim(), hora: fd.get('hora'), opcoes: [{ id: uid(), nome: 'Opção 1', itens: [] }] });
    persist();
  } else if (kind === 'food') {
    const novo = rotuloFood(form);
    if (!novo) return;
    guardaAlimento(novo);
    ui.foodNew = false;
    persist();
    toast('Alimento cadastrado');
  } else if (kind === 'ed-novo') {
    const novo = rotuloFood(form);
    if (!novo) return;
    const food = guardaAlimento(novo);
    ui.ed.form = '';
    ui.ed.q = food.nome;
    pkSelect(ui.ed, food);
    syncSheet();
  } else if (kind === 'imp-novo') {
    const fd = new FormData(form);
    const it = impItem(form.dataset.k);
    const food = { id: 'c_' + uid(), nome: fd.get('nome').trim(), grupo: 'outros', kcal: num(fd.get('kcal')) || 0, p: num(fd.get('p')) || 0, c: num(fd.get('c')) || 0, f: num(fd.get('f')) || 0, unidade: { nome: 'porção', g: Math.round(it.g) || 100 } };
    state.customFoods = [...(state.customFoods || []), food];
    refreshFoods();
    save(state);
    it.foodId = food.id;
    ui.impNew = null;
    toast('Alimento cadastrado');
    render();
  } else if (kind === 'imp-text') {
    readPlanText(new FormData(form).get('texto') || '');
    render();
  } else if (kind === 'ed-livre') {
    const fd = new FormData(form);
    const kcal = num(fd.get('kcal')) || 0;
    ui.ed.items.push({ free: true, nome: fd.get('nome').trim(), ...estimateOut(kcal, currentTargets()) });
    ui.ed.form = '';
    syncSheet();
  } else if (kind === 'out') {
    const kcal = num(new FormData(form).get('kcal')) || 0;
    getDay(viewDate).meals[form.dataset.meal] = { status: 'fora', outKcal: kcal, eaten: estimateOut(kcal, currentTargets()) };
    ui.outFor = null;
    persist();
  }
});

function toast(msg, ms = 1800) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove('show'), ms);
}

runSync();

handleStravaReturn().then((handled) => {
  if (handled) render();
  else if (state.strava?.refreshToken && Date.now() - (state.strava.ultimaSync || 0) > 3600000) syncStrava(true);
});

// Aberto por um link de conexão: conecta e limpa o endereço (a senha não fica na barra).
if (location.hash.startsWith('#conectar=')) {
  const cfg = lerConexao(location.hash);
  history.replaceState(null, '', location.pathname + '#perfil/conexoes');
  if (cfg) conectarCom(cfg);
}
initConta({
  getState: () => state,
  setState: (novo) => { state = importJson(JSON.stringify(novo)); refreshFoods(); persist(); },
  render: () => render(), toast, isDemo, esc,
});
// Aberto pelo link do e-mail de "esqueci a senha".
if (location.hash.startsWith('#redefinir=')) {
  const h = location.hash;
  history.replaceState(null, '', location.pathname + '#perfil/app');
  abrirLinkRedefinir(h);
}
// Link da casa: abre a tela "Minha casa" com o convite.
if (location.hash.startsWith('#casa=')) {
  ui.casaConvite = lerLinkDaCasa(location.hash);
  history.replaceState(null, '', location.pathname + '#casa');
  if (ui.casaConvite && casaCfg()?.casa === ui.casaConvite.casa) ui.casaConvite = null;
}
// Casa: puxa ao abrir, ao voltar para o app e a cada 5 minutos (sem casa, não faz nada).
setTimeout(() => casaSync(), 1500);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') casaSync(); });
setInterval(() => { if (document.visibilityState === 'visible') casaSync(); }, 5 * 60e3);
// Link antigo de convite: só leva para Conexões, onde qualquer pessoa conecta.
if (location.hash.startsWith('#convite=')) history.replaceState(null, '', location.pathname + '#perfil/conexoes');
window.addEventListener('hashchange', () => { if (ui.sheet) { ui.sheet = null; syncSheet(); } endScan(); fimScanConexao(); if (route() !== 'adicionar') ui.add = null; ui.recipeFor = null; ui.editing = null; ui.draft = null; ui.openSubs = null; ui.extraOpen = null; ui.outFor = null; render(); window.scrollTo(0, 0); });
render();

document.querySelector('meta[name=theme-color]')?.setAttribute('content', (THEMES.find((t) => t.id === currentTheme()) || THEMES[0]).cor);

// Versão nova do app: aviso com o botão "Atualizar agora" (js/atualizacao.js).
iniciarAtualizacoes();


// Lembrete do check-in: confere ao abrir, ao voltar para o app e a cada 5 minutos.
const lembreteTick = () => { if (!isDemo()) tickLembrete(state.lembretes?.checkin, state.checkins); };
setTimeout(() => { if (!isDemo() && state.lembretes?.checkin) syncReminders(state.lembretes.checkin, state.checkins); lembreteTick(); }, 2000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') lembreteTick(); });
setInterval(lembreteTick, 5 * 60e3);

// Jejum: atualiza o contador a cada segundo e avisa quando a meta é batida.
setInterval(jejumTick, 1000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') jejumTick(); });

// App Android: puxa o relógio ao abrir/voltar e abre a tela certa ao tocar no lembrete.
if (hcAvailable()) {
  setTimeout(() => syncHealthConnect(), 2500);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') syncHealthConnect(); });
}
globalThis.Capacitor?.Plugins?.LocalNotifications?.addListener?.('localNotificationActionPerformed', (e) => {
  const rota = e?.notification?.extra?.rota; if (rota) location.hash = '#' + rota;
});
