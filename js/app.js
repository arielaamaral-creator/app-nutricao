import { evaluate, dailyTargets, PROTOCOLS, SKINFOLDS, CIRCUMFERENCES, ACTIVITY, GOALS } from './calc.js';
import { planDay, substitutes, portionLabel, estimateOut, sumMacros, macrosOf } from './menu.js';
import { planDayCustom, planAverage, optionTotal, chosenOption } from './plan.js';
import { DRINKS, GUIDE, waterGoal } from './extras.js';
import { shoppingList } from './shopping.js';
import { isoWeek, weekStreak, achievements, monthReport } from './progress.js';
import { FOODS, GROUP_NAMES, setCustomFoods } from './foods.js';
import { load, save, exportJson, importJson, reset, todayStr, isDemo, enterDemo, exitDemo } from './store.js';
import { buildDemo } from './demo.js';
import { lineChart } from './chart.js';

let state = load();
setCustomFoods(state.customFoods);
let viewDate = todayStr();
const ui = { openSubs: null, outFor: null, editing: null, draft: null, extraOpen: null, guideOpen: null, month: null };

const $ = (sel) => document.querySelector(sel);
const fmt = (n, d = 0) => (n == null || Number.isNaN(n) ? '–' : Number(n).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dateBR = (s) => s ? new Date(s + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' }) : '';

function persist() { save(state); render(); }

function sortedAssessments() { return [...state.assessments].sort((a, b) => a.data.localeCompare(b.data)); }

// Avaliação vigente: a última avaliação completa, com o peso do check-in mais recente se for mais novo.
function currentEvaluation() {
  const list = sortedAssessments();
  const lastW = weightPoints().pop();
  if (!list.length && !lastW) return null;
  let a = list.length ? list[list.length - 1] : { data: lastW.x, peso: lastW.y, protocolo: 'nenhum', dobras: {}, circ: {} };
  const lastCheckin = [...state.checkins].sort((x, y) => x.data.localeCompare(y.data)).pop();
  if (lastCheckin && lastCheckin.data > a.data && lastCheckin.peso) a = { ...a, peso: lastCheckin.peso, data: lastCheckin.data };
  const ev = evaluate(state.profile, a);
  return ev.get ? ev : null;
}

function weightPoints() {
  return [...state.assessments.map((a) => ({ x: a.data, y: Number(a.peso) })), ...state.checkins.filter((c) => c.peso).map((c) => ({ x: c.data, y: Number(c.peso) }))]
    .filter((p) => p.y > 0).sort((a, b) => a.x.localeCompare(b.x));
}

function getDay(date) {
  if (!state.days[date]) state.days[date] = { date, tipo: 'normal', meals: {}, overrides: {}, extras: [], planChoice: {} };
  const d = state.days[date];
  d.extras ||= []; d.planChoice ||= {}; d.overrides ||= {}; d.meals ||= {};
  return d;
}

// ---------- Hoje ----------
function usingOwnPlan() { return state.plan?.ativo && state.plan.refeicoes.some((r) => r.opcoes.length); }

function currentWeight() {
  const pts = weightPoints();
  return pts.length ? pts[pts.length - 1].y : null;
}

function renderToday() {
  const ev = currentEvaluation();
  const own = usingOwnPlan();
  const day = getDay(viewDate);
  const isToday = viewDate === todayStr();

  let targets = null, plan = null, mealsHtml = '';
  if (own) {
    plan = planDayCustom(state.plan, day);
    targets = planAverage(state.plan);
    mealsHtml = plan.meals.map(renderPlanMeal).join('');
  } else if (ev) {
    targets = dailyTargets(ev, state.profile.objetivo, day.tipo);
    plan = planDay(targets, day, state.excluded);
    mealsHtml = plan.meals.map((r) => renderMeal(r, targets)).join('');
  }

  const bar = (label, val, target, unit) => {
    const pct = Math.min(130, (val / target) * 100 || 0);
    return `<div class="macro">
      <div class="macro-head"><span>${label}</span><span>${fmt(val)} / ${fmt(target)} ${unit}</span></div>
      <div class="track"><div class="fill ${pct > 110 ? 'over' : ''}" style="width:${Math.min(100, pct)}%"></div></div>
    </div>`;
  };

  const head = `
    <div class="daynav">
      <button class="icon" data-act="day-prev" aria-label="Dia anterior">‹</button>
      <div><strong>${isToday ? 'Hoje' : new Date(viewDate + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long' })}</strong><small>${dateBR(viewDate)}</small></div>
      <button class="icon" data-act="day-next" aria-label="Próximo dia">›</button>
    </div>`;

  const summary = plan ? `
    ${own ? '' : `<div class="seg" role="group" aria-label="Tipo de dia">
      ${[['normal', 'Dia normal'], ['treino', 'Dia de treino'], ['descanso', 'Descanso']].map(([k, l]) =>
        `<button class="${day.tipo === k ? 'on' : ''}" data-act="daytype" data-v="${k}">${l}</button>`).join('')}
    </div>`}
    <section class="card summary">
      <div class="kcal-big"><span>${fmt(plan.projected.kcal)}</span><small>de ${fmt(targets.kcal)} kcal previstas no dia${own ? ' (meu plano)' : ''}</small></div>
      ${bar('Proteína', plan.projected.p, targets.p, 'g')}
      ${bar('Carboidrato', plan.projected.c, targets.c, 'g')}
      ${bar('Gordura', plan.projected.f, targets.f, 'g')}
      <p class="hint">${own ? 'Escolha a opção de cada refeição e marque como feita, trocada ou pulada.' : 'Marque cada refeição como feita, pulada ou feita fora. O app redistribui o que falta entre as próximas.'}</p>
    </section>` : `
    <section class="card empty">
      <h2>Monte seu cardápio</h2>
      <p>Para o cardápio automático, preencha o <a href="#perfil">Perfil</a> e faça uma <a href="#avaliacao">Avaliação</a> (ou só um check-in de peso em <a href="#evolucao">Evolução</a>). Se preferir seguir um plano seu, monte em <a href="#plano">Meu plano</a>.</p>
      <button class="primary demo-btn" data-act="demo-on">👀 Ver o app com dados de exemplo</button>
    </section>`;

  return head + summary + renderWater(day) + mealsHtml + renderExtras(day) + renderWellbeing(day) + `
    <div class="shortcuts">
      <a class="button" href="#guia">🍽️ Vou comer fora</a>
      <a class="button" href="#compras">🛒 Lista de compras</a>
      <a class="button" href="#plano">📝 Meu plano</a>
    </div>`;
}

function renderWater(day) {
  const goal = waterGoal(currentWeight());
  const ml = day.agua || 0;
  const pct = Math.min(100, (ml / goal) * 100);
  return `<section class="card water">
    <div class="macro-head"><strong>💧 Água</strong><span>${fmt(ml / 1000, 2)} / ${fmt(goal / 1000, 2)} L</span></div>
    <div class="track"><div class="fill water-fill" style="width:${pct}%"></div></div>
    <div class="row actions">
      <button data-act="water" data-v="250">+ 1 copo (250 ml)</button>
      <button data-act="water" data-v="500">+ 500 ml</button>
      <button data-act="water" data-v="-250" aria-label="Tirar 250 ml">−</button>
    </div>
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

function foodDatalist() {
  return `<datalist id="foodlist">${[...FOODS].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')).map((f) => `<option value="${esc(f.nome)}"></option>`).join('')}</datalist>`;
}

function foodByName(name) {
  const n = norm(name.trim());
  return FOODS.find((f) => norm(f.nome) === n) || null;
}

function renderExtras(day) {
  const list = day.extras || [];
  const open = ui.extraOpen;
  return `<section class="card">
    <header class="row-between"><h3>Fora do plano</h3>${list.length ? `<small>${fmt(sumMacros(list).kcal)} kcal</small>` : ''}</header>
    ${list.length ? `<ul class="items done">${list.map((x) => `<li><span>${esc(x.nome)}</span><span>${fmt(x.kcal)} kcal <button class="link danger" data-act="del-extra" data-id="${x.id}" aria-label="Remover">✕</button></span></li>`).join('')}</ul>` : '<p class="muted">Comeu ou bebeu algo além do plano? Lance aqui e o app desconta das próximas refeições.</p>'}
    <div class="row actions">
      <button data-act="extra-open" data-v="comida" class="${open === 'comida' ? 'on' : ''}">+ Comida</button>
      <button data-act="extra-open" data-v="bebida" class="${open === 'bebida' ? 'on' : ''}">+ Bebida</button>
      <button data-act="extra-open" data-v="kcal" class="${open === 'kcal' ? 'on' : ''}">+ Só calorias</button>
    </div>
    ${open === 'comida' ? `<form class="inline" data-form="extra-food">
        <label>Alimento <input name="food" list="foodlist" required placeholder="Comece a digitar" autocomplete="off"></label>
        <label>Quantidade (g) <input name="g" type="number" min="1" max="2000" inputmode="decimal" required></label>
        <div class="row"><button class="primary">Lançar</button></div>
        ${foodDatalist()}
      </form>` : ''}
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

function renderPlanMeal(r) {
  const { meal, status, option } = r;
  const badge = { pendente: '', feita: '<span class="badge ok">Feita</span>', pulada: '<span class="badge">Pulada</span>', fora: '<span class="badge warn">Trocada</span>' }[status];
  let body = '';
  if (status === 'pendente') {
    if (meal.opcoes.length > 1) {
      body += `<div class="options">${meal.opcoes.map((o, i) => `<button class="${o.id === option?.id ? 'on' : ''}" data-act="plan-choose" data-meal="${meal.id}" data-opt="${o.id}">${esc(o.nome || 'Opção ' + (i + 1))}<small>${fmt(optionTotal(o).kcal)} kcal</small></button>`).join('')}</div>`;
    }
    body += r.items.length
      ? `<ul class="items">${r.items.map((it) => `<li><div class="item-line"><span>${esc(it.food.nome)}</span><span class="portion">${esc(portionLabel(it.food, it.g))}</span></div></li>`).join('')}</ul>
         <div class="meal-total">${fmt(r.total.kcal)} kcal · P ${fmt(r.total.p)} g · C ${fmt(r.total.c)} g · G ${fmt(r.total.f)} g</div>`
      : '<p class="muted">Opção sem alimentos. Edite em <a href="#plano">Meu plano</a>.</p>';
    body += ui.outFor === meal.id ? renderOutForm(meal.id, 'Comeu outra coisa? Quantas calorias, mais ou menos?') : `<div class="row actions">
      <button class="primary" data-act="plan-done" data-meal="${meal.id}">Comi</button>
      <button data-act="meal-out" data-meal="${meal.id}">Troquei</button>
      <button data-act="meal-skip" data-meal="${meal.id}">Pulei</button>
    </div>`;
  } else {
    if (status === 'fora') body = `<p class="muted">Comeu outra coisa: cerca de ${fmt(r.eaten.kcal)} kcal.</p>`;
    if (status === 'feita') body = `<p class="muted">${esc(day_optName(meal, r))} · ${fmt(r.eaten.kcal)} kcal</p>`;
    body += `<div class="row actions"><button data-act="meal-undo" data-meal="${meal.id}">Desfazer</button></div>`;
  }
  return `<section class="card meal ${status}">
    <header><div><h3>${esc(meal.nome)}</h3><small>${esc(meal.hora || '')}</small></div>${badge}</header>
    ${body}
  </section>`;
}

function day_optName(meal, r) {
  const st = getDay(viewDate).meals[meal.id];
  const o = meal.opcoes.find((x) => x.id === st?.opcao);
  return o ? (o.nome || 'Opção ' + (meal.opcoes.indexOf(o) + 1)) : 'Feita';
}

function renderMeal(r, targets) {
  const { meal, status } = r;
  const badge = { pendente: '', feita: '<span class="badge ok">Feita</span>', pulada: '<span class="badge">Pulada</span>', fora: '<span class="badge warn">Fora de casa</span>' }[status];
  let body = '';
  if (status === 'pendente') {
    body = `<ul class="items">${r.plan.items.map((it) => renderItem(meal, it)).join('')}</ul>
      <div class="meal-total">${fmt(r.plan.total.kcal)} kcal · P ${fmt(r.plan.total.p)} g · C ${fmt(r.plan.total.c)} g · G ${fmt(r.plan.total.f)} g</div>`;
    if (ui.outFor === meal.id) {
      body += renderOutForm(meal.id);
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
  const monthName = (m) => new Date(m + '-15T12:00:00').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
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
      <div class="row-between"><h2>Relatório do mês</h2>
        <select data-act="month" aria-label="Mês">${months.map((m) => `<option value="${m}" ${m === month ? 'selected' : ''}>${monthName(m)}</option>`).join('')}</select></div>
      <div class="tiles">
        ${tile('Check-ins', fmt(r.checkins), r.adesao != null ? `adesão média ${fmt(r.adesao, 1)} de 5` : '')}
        ${tile('Peso no mês', signed(r.pesoVar, 1, 'kg'), r.pesoAtual ? `atual ${fmt(r.pesoAtual, 1)} kg` : '')}
        ${tile('% de gordura', signed(r.gorduraVar, 1, 'p.p.'))}
        ${tile('Refeições feitas', fmt(r.refeicoesFeitas), `${r.diasRegistrados} dias com registro`)}
        ${tile('Água', r.agua ? fmt(r.agua / 1000, 1) + ' L/dia' : '–', `${r.diasAgua} dias na meta`)}
        ${tile('Sono / estresse', `${r.sono ? fmt(r.sono, 1) : '–'} / ${r.estresse ? fmt(r.estresse, 1) : '–'}`, 'média de 1 a 5')}
        ${tile('Fora do plano', fmt(r.extras), 'lançamentos')}
      </div>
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
    ${renderConstancy(weight, fat)}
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

// ---------- Guia para comer fora ----------
function renderGuide() {
  return `
    <a class="back" href="#hoje">‹ Voltar</a>
    <section class="card">
      <h2>Vou comer fora</h2>
      <p class="hint">Sem culpa: dá para fazer boas escolhas em qualquer lugar. Toque na situação. Depois, lance o que comeu em "Fora do plano" ou marque a refeição como trocada.</p>
    </section>
    ${GUIDE.map((g) => `<section class="card guide ${ui.guideOpen === g.id ? 'open' : ''}">
      <button class="guide-head" data-act="guide" data-id="${g.id}"><span>${g.emoji}</span><strong>${g.nome}</strong><span class="chev">${ui.guideOpen === g.id ? '▾' : '▸'}</span></button>
      ${ui.guideOpen === g.id ? `<ul class="tips">${g.dicas.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}
    </section>`).join('')}
    <p class="hint center">Valores e dicas são orientações gerais.</p>`;
}

// ---------- Lista de compras ----------
function weekItems(startDate, days = 7) {
  const items = [];
  const own = usingOwnPlan();
  const ev = currentEvaluation();
  for (let i = 0; i < days; i++) {
    const date = shiftDate(startDate, i);
    const day = state.days[date] || { date, tipo: 'normal', meals: {}, overrides: {}, extras: [], planChoice: {} };
    if (own) {
      for (const meal of state.plan.refeicoes) {
        const opt = chosenOption(meal, day);
        for (const it of opt?.itens || []) items.push({ foodId: it.foodId, g: it.g });
      }
    } else if (ev) {
      const t = dailyTargets(ev, state.profile.objetivo, day.tipo);
      const plan = planDay(t, { ...day, meals: {}, extras: [] }, state.excluded);
      for (const m of plan.meals) for (const it of m.plan?.items || []) items.push({ foodId: it.food.id, g: it.g });
    }
  }
  return items;
}

function renderShopping() {
  const start = todayStr();
  const key = start;
  if (state.compras?.chave !== key) state.compras = { chave: key, marcados: [] };
  const list = shoppingList(weekItems(start));
  const groups = Object.keys(GROUP_NAMES).filter((g) => list.some((x) => x.grupo === g));
  const done = state.compras.marcados.length;
  return `
    <a class="back" href="#hoje">‹ Voltar</a>
    <section class="card">
      <h2>Lista de compras</h2>
      <p class="hint">Próximos 7 dias (${dateBR(start)} a ${dateBR(shiftDate(start, 6))}), somando o cardápio. Arroz, feijão, massas e carnes aparecem em peso cru. ${list.length ? `${done} de ${list.length} itens marcados.` : ''}</p>
      ${list.length ? '' : '<p class="muted">Ainda não há cardápio para calcular. Faça uma avaliação ou monte Meu plano.</p>'}
    </section>
    ${groups.map((g) => `<section class="card"><h3>${GROUP_NAMES[g]}</h3><ul class="foods shop">
      ${list.filter((x) => x.grupo === g).map((x) => `<li><input type="checkbox" data-act="shop-toggle" data-id="${x.id}" ${state.compras.marcados.includes(x.id) ? 'checked' : ''} aria-label="${esc(x.nome)}"><span class="name">${esc(x.nome)}</span><span class="portion">${esc(x.qtd)}</span></li>`).join('')}
    </ul></section>`).join('')}
    ${list.length ? `<div class="row"><button data-act="shop-copy">Copiar lista</button><button data-act="shop-clear">Desmarcar tudo</button></div>` : ''}`;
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
      ${plan.refeicoes.length ? `<p class="goal">Média do plano: <strong>${fmt(avg.kcal)} kcal</strong> · P ${fmt(avg.p)} g · C ${fmt(avg.c)} g · G ${fmt(avg.f)} g</p>` : `<button data-act="plan-starter">Começar com café, almoço, lanche e jantar</button>`}
    </section>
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

function findPlanMeal(id) { return state.plan.refeicoes.find((m) => m.id === id); }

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
      <h2>Cardápio</h2>
      <p class="hint">${usingOwnPlan() ? 'Você está usando o seu plano.' : 'Você está usando o cardápio automático, montado a partir da avaliação.'}</p>
      <a class="button" href="#plano">📝 Meu plano</a>
    </section>
    <section class="card">
      <h2>Modo exemplo</h2>
      <p class="hint">${isDemo() ? 'Você está vendo dados fictícios. Ao sair, seus dados voltam como estavam.' : 'Encha o app com dados fictícios (3 avaliações, 11 check-ins, 2 semanas de registros e um plano) para conhecer tudo. Seus dados não são apagados.'}</p>
      <button class="${isDemo() ? '' : 'primary'}" data-act="${isDemo() ? 'demo-off' : 'demo-on'}">${isDemo() ? 'Sair do exemplo' : '👀 Ver com dados de exemplo'}</button>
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
const ROUTES = { hoje: renderToday, avaliacao: renderAssessment, alimentos: renderFoods, evolucao: renderProgress, perfil: renderProfile, guia: renderGuide, compras: renderShopping, plano: renderPlanEditor };
const NAV_OF = { guia: 'hoje', compras: 'hoje', plano: 'hoje' };

function route() { return (location.hash.slice(1) || 'hoje').split('/')[0]; }

function render() {
  const r = ROUTES[route()] ? route() : 'hoje';
  $('#view').innerHTML = ROUTES[r]();
  document.querySelectorAll('nav a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + (NAV_OF[r] || r)));
  const name = state.profile.nome && !isDemo() ? `Olá, ${esc(state.profile.nome)}` : 'Nutri';
  $('#hello').innerHTML = name;
  $('#demo-bar').hidden = !isDemo();
}

function num(v) { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) ? n : undefined; }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

function shiftDate(d, n) { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return todayStr(x); }

function currentTargets() {
  const ev = currentEvaluation();
  if (usingOwnPlan() || !ev) return planAverage(state.plan);
  return dailyTargets(ev, state.profile.objetivo, getDay(viewDate).tipo);
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.tagName === 'SELECT' || el.tagName === 'INPUT') return;
  const act = el.dataset.act;
  const day = getDay(viewDate);
  switch (act) {
    case 'demo-on':
      enterDemo(buildDemo(todayStr()));
      state = load(); setCustomFoods(state.customFoods); viewDate = todayStr();
      location.hash = '#hoje'; render(); toast('Dados de exemplo carregados');
      return;
    case 'demo-off':
      exitDemo();
      state = load(); setCustomFoods(state.customFoods); viewDate = todayStr();
      render(); toast('Seus dados de volta');
      return;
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
    case 'plan-choose': day.planChoice[el.dataset.meal] = el.dataset.opt; return persist();
    case 'plan-done': {
      const r = planDayCustom(state.plan, day).meals.find((m) => m.meal.id === el.dataset.meal);
      day.meals[el.dataset.meal] = { status: 'feita', eaten: r.total, opcao: r.option?.id };
      return persist();
    }
    case 'guide': ui.guideOpen = ui.guideOpen === el.dataset.id ? null : el.dataset.id; return render();
    case 'shop-clear': state.compras.marcados = []; return persist();
    case 'shop-copy': {
      const text = shoppingList(weekItems(todayStr())).map((x) => `- ${x.nome}: ${x.qtd}`).join('\n');
      navigator.clipboard?.writeText(text).then(() => toast('Lista copiada'), () => toast('Não deu para copiar'));
      return;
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
    case 'day-prev': viewDate = shiftDate(viewDate, -1); ui.openSubs = ui.outFor = ui.extraOpen = null; return render();
    case 'day-next': viewDate = shiftDate(viewDate, 1); ui.openSubs = ui.outFor = ui.extraOpen = null; return render();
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
  const act = el.dataset.act;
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
  if (act === 'shop-toggle') {
    const id = el.dataset.id;
    state.compras.marcados = el.checked ? [...new Set([...state.compras.marcados, id])] : state.compras.marcados.filter((x) => x !== id);
    save(state); return;
  }
  if (act === 'month') { ui.month = el.value; return render(); }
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
  } else if (kind === 'extra-food') {
    const fd = new FormData(form);
    const food = foodByName(fd.get('food'));
    if (!food) { toast('Escolha um alimento da lista'); return; }
    const g = num(fd.get('g')) || 0;
    getDay(viewDate).extras.push({ id: uid(), nome: `${food.nome} (${fmt(g)} g)`, tipo: 'comida', ...macrosOf(food, g) });
    ui.extraOpen = null;
    persist();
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

window.addEventListener('hashchange', () => { ui.editing = null; ui.draft = null; ui.openSubs = null; ui.extraOpen = null; ui.outFor = null; render(); window.scrollTo(0, 0); });
render();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

