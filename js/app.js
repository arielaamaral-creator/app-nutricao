import { evaluate, dailyTargets, PROTOCOLS, SKINFOLDS, CIRCUMFERENCES, ACTIVITY, GOALS } from './calc.js';
import { planDay, substitutes, portionLabel, estimateOut } from './menu.js';
import { FOODS, GROUP_NAMES, setCustomFoods } from './foods.js';
import { load, save, exportJson, importJson, reset, todayStr } from './store.js';
import { lineChart } from './chart.js';

let state = load();
setCustomFoods(state.customFoods);
let viewDate = todayStr();
const ui = { openSubs: null, outFor: null, editing: null, draft: null };

const $ = (sel) => document.querySelector(sel);
const fmt = (n, d = 0) => (n == null || Number.isNaN(n) ? '–' : Number(n).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dateBR = (s) => s ? new Date(s + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' }) : '';

function persist() { save(state); render(); }

function sortedAssessments() { return [...state.assessments].sort((a, b) => a.data.localeCompare(b.data)); }

// Avaliação vigente: a última avaliação completa, com o peso do check-in mais recente se for mais novo.
function currentEvaluation() {
  const list = sortedAssessments();
  if (!list.length) return null;
  let a = list[list.length - 1];
  const lastCheckin = [...state.checkins].sort((x, y) => x.data.localeCompare(y.data)).pop();
  if (lastCheckin && lastCheckin.data > a.data && lastCheckin.peso) a = { ...a, peso: lastCheckin.peso, data: lastCheckin.data };
  const ev = evaluate(state.profile, a);
  return ev.get ? ev : null;
}

function getDay(date) {
  if (!state.days[date]) state.days[date] = { date, tipo: 'normal', meals: {}, overrides: {} };
  return state.days[date];
}

// ---------- Hoje ----------
function renderToday() {
  const ev = currentEvaluation();
  if (!ev) {
    return `<section class="card empty">
      <h2>Vamos começar</h2>
      <p>Para montar seu cardápio, preencha seus dados no <a href="#perfil">Perfil</a> e faça a primeira <a href="#avaliacao">Avaliação</a>.</p>
    </section>`;
  }
  const day = getDay(viewDate);
  const targets = dailyTargets(ev, state.profile.objetivo, day.tipo);
  const plan = planDay(targets, day, state.excluded);
  const isToday = viewDate === todayStr();

  const bar = (label, val, target, unit) => {
    const pct = Math.min(130, (val / target) * 100 || 0);
    return `<div class="macro">
      <div class="macro-head"><span>${label}</span><span>${fmt(val)} / ${fmt(target)} ${unit}</span></div>
      <div class="track"><div class="fill ${pct > 110 ? 'over' : ''}" style="width:${Math.min(100, pct)}%"></div></div>
    </div>`;
  };

  const meals = plan.meals.map((r) => renderMeal(r, targets)).join('');
  return `
    <div class="daynav">
      <button class="icon" data-act="day-prev" aria-label="Dia anterior">‹</button>
      <div><strong>${isToday ? 'Hoje' : new Date(viewDate + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long' })}</strong><small>${dateBR(viewDate)}</small></div>
      <button class="icon" data-act="day-next" aria-label="Próximo dia">›</button>
    </div>
    <div class="seg" role="group" aria-label="Tipo de dia">
      ${[['normal', 'Dia normal'], ['treino', 'Dia de treino'], ['descanso', 'Descanso']].map(([k, l]) =>
        `<button class="${day.tipo === k ? 'on' : ''}" data-act="daytype" data-v="${k}">${l}</button>`).join('')}
    </div>
    <section class="card summary">
      <div class="kcal-big"><span>${fmt(plan.projected.kcal)}</span><small>de ${fmt(targets.kcal)} kcal previstas no dia</small></div>
      ${bar('Proteína', plan.projected.p, targets.p, 'g')}
      ${bar('Carboidrato', plan.projected.c, targets.c, 'g')}
      ${bar('Gordura', plan.projected.f, targets.f, 'g')}
      <p class="hint">Marque cada refeição como feita, pulada ou feita fora. O app redistribui o que falta entre as próximas.</p>
    </section>
    ${meals}`;
}

function renderMeal(r, targets) {
  const { meal, status } = r;
  const badge = { pendente: '', feita: '<span class="badge ok">Feita</span>', pulada: '<span class="badge">Pulada</span>', fora: '<span class="badge warn">Fora de casa</span>' }[status];
  let body = '';
  if (status === 'pendente') {
    body = `<ul class="items">${r.plan.items.map((it) => renderItem(meal, it)).join('')}</ul>
      <div class="meal-total">${fmt(r.plan.total.kcal)} kcal · P ${fmt(r.plan.total.p)} g · C ${fmt(r.plan.total.c)} g · G ${fmt(r.plan.total.f)} g</div>`;
    if (ui.outFor === meal.id) {
      body += `<form class="inline" data-form="out" data-meal="${meal.id}">
        <label>Quantas calorias, mais ou menos? <input name="kcal" type="number" inputmode="numeric" min="0" step="10" required placeholder="ex.: 700"></label>
        <div class="row"><button class="primary">Salvar</button><button type="button" data-act="out-cancel">Cancelar</button></div>
        <small>Sem ideia? Prato feito com arroz, feijão e carne: ~700 kcal. Lanche de padaria: ~400 kcal. Pizza (2 fatias): ~600 kcal.</small>
      </form>`;
    } else {
      body += `<div class="row actions">
        <button class="primary" data-act="meal-done" data-meal="${meal.id}">Comi</button>
        <button data-act="meal-out" data-meal="${meal.id}">Comi fora</button>
        <button data-act="meal-skip" data-meal="${meal.id}">Pular</button>
      </div>`;
    }
  } else {
    if (status === 'feita' && r.plan) body = `<ul class="items done">${r.plan.items.map((it) => `<li><span>${esc(it.food.nome)}</span><span>${esc(portionLabel(it.food, it.g))}</span></li>`).join('')}</ul>`;
    if (status === 'fora') body = `<p class="muted">Cerca de ${fmt(r.eaten.kcal)} kcal fora de casa.</p>`;
    body += `<div class="row actions"><button data-act="meal-undo" data-meal="${meal.id}">Desfazer</button></div>`;
  }
  return `<section class="card meal ${status}">
    <header><div><h3>${meal.nome}</h3><small>${meal.hora}</small></div>${badge}</header>
    ${body}
  </section>`;
}

function renderItem(meal, it) {
  const key = `${meal.id}.${it.slot}`;
  const subs = substitutes(it, state.excluded);
  const open = ui.openSubs === key;
  return `<li>
    <div class="item-line">
      <span>${esc(it.food.nome)}</span>
      <span class="portion">${esc(portionLabel(it.food, it.g))}</span>
    </div>
    ${subs.length ? `<button class="link" data-act="subs" data-key="${key}">${open ? 'Fechar trocas' : 'Trocar'}</button>` : ''}
    ${open ? `<div class="subs">${subs.map((s) => `<button data-act="pick" data-key="${key}" data-food="${s.food.id}">${esc(s.food.nome)} <small>${esc(portionLabel(s.food, s.g))}</small></button>`).join('')}</div>` : ''}
  </li>`;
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
        ${sites.length ? `<fieldset><legend>Dobras cutâneas (mm)</legend><div class="grid2">
          ${sites.map((s) => `<label>${SKINFOLDS[s]} <input name="dobra_${s}" type="number" step="0.5" min="1" max="80" inputmode="decimal" value="${esc(base.dobras?.[s] ?? '')}" required></label>`).join('')}
        </div></fieldset>` : '<p class="hint">Sem dobras, o % de gordura é estimado pelo pescoço, cintura e quadril.</p>'}
        <fieldset><legend>Circunferências (cm)</legend><div class="grid2">
          ${Object.entries(CIRCUMFERENCES).map(([k, l]) => `<label>${l} <input name="circ_${k}" type="number" step="0.5" min="10" max="250" inputmode="decimal" value="${esc(base.circ?.[k] ?? '')}"></label>`).join('')}
        </div></fieldset>
        <div class="row"><button class="primary">${editing ? 'Salvar alterações' : 'Salvar avaliação'}</button>${editing ? '<button type="button" data-act="edit-cancel">Cancelar</button>' : ''}</div>
      </form>
    </section>
    ${list.length ? `<section class="card"><h2>Histórico</h2><ul class="history">
      ${[...list].reverse().map((a) => {
        const r = evaluate(p, a);
        return `<li><span>${dateBR(a.data)}</span><span>${fmt(a.peso, 1)} kg</span><span>${r.percGordura != null ? fmt(r.percGordura, 1) + '% gord.' : '–'}</span>
          <span class="row"><button class="link" data-act="edit" data-id="${a.id}">Editar</button><button class="link danger" data-act="del-assess" data-id="${a.id}">Apagar</button></span></li>`;
      }).join('')}
    </ul></section>` : ''}`;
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
  </section>`;
}

// ---------- Evolução ----------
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
  const scale = (name, label) => `<label>${label}<select name="${name}">${[1, 2, 3, 4, 5].map((n) => `<option ${n === 3 ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`;

  return `
    <section class="card">
      <h2>Check-in semanal</h2>
      <form data-form="checkin">
        <div class="grid2">
          <label>Data <input name="data" type="date" value="${todayStr()}" required></label>
          <label>Peso (kg) <input name="peso" type="number" step="0.1" min="20" max="300" inputmode="decimal" required></label>
          ${scale('adesao', 'Segui o cardápio (1 a 5)')}
          ${scale('energia', 'Energia (1 a 5)')}
          ${scale('fome', 'Fome (1 a 5)')}
          ${scale('sono', 'Sono (1 a 5)')}
        </div>
        <label>Observações <textarea name="obs" rows="2" placeholder="Como foi a semana?"></textarea></label>
        <button class="primary">Salvar check-in</button>
      </form>
    </section>
    ${chart('Peso', weight, 'kg', 1)}
    ${chart('% de gordura', fat, '%', 1)}
    ${chart('Massa magra', lean, 'kg', 1)}
    ${chart('Cintura', waist, 'cm', 1)}
    ${checks.length ? `<section class="card"><h2>Check-ins</h2><ul class="history">
      ${[...checks].reverse().map((c) => `<li><span>${dateBR(c.data)}</span><span>${fmt(c.peso, 1)} kg</span><span>adesão ${c.adesao} · energia ${c.energia} · fome ${c.fome} · sono ${c.sono ?? '–'}</span>
        <span><button class="link danger" data-act="del-check" data-id="${c.id}">Apagar</button></span>${c.obs ? `<p class="obs">${esc(c.obs)}</p>` : ''}</li>`).join('')}
    </ul></section>` : ''}`;
}


// ---------- Alimentos ----------
function renderFoods() {
  const groupOpts = Object.entries(GROUP_NAMES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
  const sorted = [...FOODS].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  const off = state.excluded.length;
  return `
    <div class="search">
      <input type="search" placeholder="Buscar alimento" data-act="food-search" aria-label="Buscar alimento">
      <select data-act="food-group" aria-label="Grupo"><option value="">Todos</option>${groupOpts}</select>
    </div>
    <section class="card">
      <p class="count">${FOODS.length} alimentos<span id="offcount">${off ? ` · ${off} fora do cardápio` : ''}</span>. Desmarque o que você não come: o app troca por outro do mesmo grupo. Valores por 100 g.</p>
      <ul class="foods">
        ${sorted.map((f) => `<li data-name="${esc(norm(f.nome))}" data-group="${f.grupo}">
          <input type="checkbox" data-act="food-toggle" data-id="${f.id}" ${state.excluded.includes(f.id) ? '' : 'checked'} aria-label="Usar ${esc(f.nome)} no cardápio">
          <span class="name">${esc(f.nome)}${f.custom ? '<span class="tag">meu</span>' : ''}
            <small>${GROUP_NAMES[f.grupo]} · ${fmt(f.kcal)} kcal · P ${fmt(f.p, 1)} · C ${fmt(f.c, 1)} · G ${fmt(f.f, 1)} · ${esc(f.unidade.nome)} = ${fmt(f.unidade.g)} g</small></span>
          ${f.custom ? `<button class="link danger" data-act="del-food" data-id="${f.id}">Apagar</button>` : '<span></span>'}
        </li>`).join('')}
      </ul>
    </section>
    <section class="card">
      <h2>Cadastrar alimento</h2>
      <p class="hint">Use a tabela nutricional da embalagem. Se ela mostrar valores por porção, converta para 100 g.</p>
      <form data-form="food">
        <label>Nome <input name="nome" required maxlength="60" placeholder="ex.: Pão de queijo da padaria"></label>
        <div class="grid2">
          <label>Grupo <select name="grupo" required>${groupOpts}</select></label>
          <label>Calorias (kcal/100 g) <input name="kcal" type="number" step="1" min="0" max="900" inputmode="decimal" required></label>
          <label>Proteína (g/100 g) <input name="p" type="number" step="0.1" min="0" max="100" inputmode="decimal" required></label>
          <label>Carboidrato (g/100 g) <input name="c" type="number" step="0.1" min="0" max="100" inputmode="decimal" required></label>
          <label>Gordura (g/100 g) <input name="f" type="number" step="0.1" min="0" max="100" inputmode="decimal" required></label>
          <label>Medida caseira <input name="unome" placeholder="ex.: unidade" maxlength="30"></label>
          <label>Peso da medida (g) <input name="ug" type="number" step="1" min="1" max="1000" inputmode="decimal" placeholder="ex.: 40"></label>
        </div>
        <button class="primary">Cadastrar</button>
      </form>
    </section>`;
}

function norm(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }

function filterFoods() {
  const q = norm($('[data-act=food-search]')?.value || '');
  const g = $('[data-act=food-group]')?.value || '';
  document.querySelectorAll('.foods li').forEach((li) => {
    li.hidden = (q && !li.dataset.name.includes(q)) || (g && li.dataset.group !== g);
  });
}

// ---------- Perfil ----------
function renderProfile() {
  const p = state.profile;
  return `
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
          <label>Data de nascimento <input name="nascimento" type="date" value="${esc(p.nascimento)}" required></label>
          <label>Altura (cm) <input name="altura" type="number" step="0.5" min="100" max="230" inputmode="decimal" value="${esc(p.altura)}" required></label>
        </div>
        <label>Nível de atividade <select name="atividade">
          ${Object.entries(ACTIVITY).map(([k, v]) => `<option value="${k}" ${p.atividade === k ? 'selected' : ''}>${v.nome}</option>`).join('')}
        </select></label>
        <label>Objetivo <select name="objetivo">
          ${Object.entries(GOALS).map(([k, v]) => `<option value="${k}" ${p.objetivo === k ? 'selected' : ''}>${v.nome}</option>`).join('')}
        </select></label>
        <button class="primary">Salvar</button>
      </form>
    </section>
    <section class="card">
      <h2>Backup</h2>
      <p class="hint">Seus dados ficam só neste aparelho. Baixe um backup de vez em quando, e use-o para passar os dados para outro celular.</p>
      <div class="row">
        <button data-act="export">Baixar backup</button>
        <label class="button">Restaurar backup<input type="file" accept="application/json,.json" data-act="import" hidden></label>
        <button class="danger" data-act="reset">Apagar tudo</button>
      </div>
    </section>
    <section class="card about">
      <h2>Sobre os cálculos</h2>
      <p>% de gordura: Jackson-Pollock (3 ou 7 dobras) com a equação de Siri; sem dobras, método da Marinha dos EUA. Metabolismo basal: Katch-McArdle quando há massa magra, senão Mifflin-St Jeor. Gasto total = metabolismo basal × fator de atividade. Alimentos: valores aproximados da Tabela TACO.</p>
      <p>São estimativas para acompanhar sua evolução. Não substituem a avaliação de uma nutricionista, principalmente se você tiver alguma condição de saúde.</p>
    </section>`;
}

// ---------- Render e eventos ----------
const ROUTES = { hoje: renderToday, avaliacao: renderAssessment, alimentos: renderFoods, evolucao: renderProgress, perfil: renderProfile };

function route() { return (location.hash.slice(1) || 'hoje').split('/')[0]; }

function render() {
  const r = ROUTES[route()] ? route() : 'hoje';
  $('#view').innerHTML = ROUTES[r]();
  document.querySelectorAll('nav a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + r));
  const name = state.profile.nome ? `Olá, ${esc(state.profile.nome)}` : 'Nutri';
  $('#hello').innerHTML = name;
}

function num(v) { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) ? n : undefined; }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

function shiftDate(d, n) { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return todayStr(x); }

function currentTargets() {
  const ev = currentEvaluation();
  const day = getDay(viewDate);
  return dailyTargets(ev, state.profile.objetivo, day.tipo);
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.tagName === 'SELECT' || el.tagName === 'INPUT') return;
  const act = el.dataset.act;
  const day = getDay(viewDate);
  switch (act) {
    case 'day-prev': viewDate = shiftDate(viewDate, -1); ui.openSubs = ui.outFor = null; return render();
    case 'day-next': viewDate = shiftDate(viewDate, 1); ui.openSubs = ui.outFor = null; return render();
    case 'daytype': day.tipo = el.dataset.v; return persist();
    case 'subs': ui.openSubs = ui.openSubs === el.dataset.key ? null : el.dataset.key; return render();
    case 'pick': day.overrides[el.dataset.key] = el.dataset.food; ui.openSubs = null; return persist();
    case 'meal-done': {
      const plan = planDay(currentTargets(), day, state.excluded).meals.find((m) => m.meal.id === el.dataset.meal);
      day.meals[el.dataset.meal] = { status: 'feita', eaten: plan.plan.total, plan: plan.plan };
      return persist();
    }
    case 'meal-skip': day.meals[el.dataset.meal] = { status: 'pulada', eaten: { kcal: 0, p: 0, c: 0, f: 0 } }; return persist();
    case 'meal-out': ui.outFor = el.dataset.meal; return render();
    case 'out-cancel': ui.outFor = null; return render();
    case 'meal-undo': delete day.meals[el.dataset.meal]; return persist();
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
        state.customFoods = state.customFoods.filter((f) => f.id !== el.dataset.id);
        state.excluded = state.excluded.filter((x) => x !== el.dataset.id);
        setCustomFoods(state.customFoods);
        persist();
      }
      return;
    case 'export': {
      const blob = new Blob([exportJson(state)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `nutri-backup-${todayStr()}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      return;
    }
    case 'reset':
      if (confirm('Apagar todos os dados deste aparelho? Baixe um backup antes, se quiser guardar.')) { state = reset(); setCustomFoods([]); persist(); }
      return;
  }
});

document.addEventListener('change', (e) => {
  const el = e.target;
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
    const c = $('#offcount');
    if (c) c.textContent = state.excluded.length ? ` · ${state.excluded.length} fora do cardápio` : '';
    return;
  }
  if (el.dataset.act === 'food-group') return filterFoods();
  if (el.dataset.act === 'import' && el.files?.[0]) {
    el.files[0].text().then((t) => {
      try { state = importJson(t); setCustomFoods(state.customFoods); persist(); alert('Backup restaurado.'); } catch (err) { alert(err.message); }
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

document.addEventListener('input', (e) => {
  if (e.target.dataset.act === 'food-search') filterFoods();
});

document.addEventListener('submit', (e) => {
  const form = e.target;
  e.preventDefault();
  const kind = form.dataset.form;
  if (kind === 'profile') {
    const fd = new FormData(form);
    state.profile = { nome: fd.get('nome').trim(), sexo: fd.get('sexo'), nascimento: fd.get('nascimento'), altura: num(fd.get('altura')), atividade: fd.get('atividade'), objetivo: fd.get('objetivo') };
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
    state.checkins.push({ id: uid(), data: fd.get('data'), peso: num(fd.get('peso')), adesao: +fd.get('adesao'), energia: +fd.get('energia'), fome: +fd.get('fome'), sono: +fd.get('sono'), obs: fd.get('obs').trim() });
    persist();
    toast('Check-in salvo');
  } else if (kind === 'food') {
    const fd = new FormData(form);
    const ug = num(fd.get('ug'));
    const food = { id: 'c_' + uid(), nome: fd.get('nome').trim(), grupo: fd.get('grupo'), kcal: num(fd.get('kcal')) || 0, p: num(fd.get('p')) || 0, c: num(fd.get('c')) || 0, f: num(fd.get('f')) || 0,
      unidade: ug ? { nome: fd.get('unome').trim() || 'porção', g: ug } : { nome: 'porção', g: 100 } };
    state.customFoods = [...(state.customFoods || []), food];
    setCustomFoods(state.customFoods);
    persist();
    toast('Alimento cadastrado');
  } else if (kind === 'out') {
    const kcal = num(new FormData(form).get('kcal')) || 0;
    getDay(viewDate).meals[form.dataset.meal] = { status: 'fora', outKcal: kcal, eaten: estimateOut(kcal, currentTargets()) };
    ui.outFor = null;
    persist();
  }
});

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove('show'), 1800);
}

window.addEventListener('hashchange', () => { ui.editing = null; ui.draft = null; ui.openSubs = null; render(); window.scrollTo(0, 0); });
render();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

