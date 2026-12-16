// Lista de compras: soma as porções do cardápio de vários dias.
import { FOOD_BY_ID } from './foods.js';

// Alimentos que aparecem prontos no cardápio mas se compram crus (fator cozido -> cru).
export const RAW = {
  arroz: { nome: 'Arroz branco (cru)', f: 1 / 2.5 },
  arrozInt: { nome: 'Arroz integral (cru)', f: 1 / 2.4 },
  feijaoCarioca: { nome: 'Feijão carioca (cru)', f: 1 / 2.3 },
  feijaoPreto: { nome: 'Feijão preto (cru)', f: 1 / 2.3 },
  feijaoBranco: { nome: 'Feijão branco (cru)', f: 1 / 2.3 },
  lentilha: { nome: 'Lentilha (crua)', f: 1 / 2.5 },
  graoBico: { nome: 'Grão-de-bico (cru)', f: 1 / 2.2 },
  macarrao: { nome: 'Macarrão (cru)', f: 1 / 2.2 },
  macarraoInt: { nome: 'Macarrão integral (cru)', f: 1 / 2.2 },
  quinoa: { nome: 'Quinoa (crua)', f: 1 / 2.7 },
  cuscuz: { nome: 'Flocão de milho', f: 1 / 2.5 },
  tapioca: { nome: 'Goma de tapioca', f: 1 },
  frango: { nome: 'Peito de frango (cru)', f: 1 / 0.82 },
  patinho: { nome: 'Patinho (cru)', f: 1 / 0.75 },
  alcatra: { nome: 'Alcatra (crua)', f: 1 / 0.78 },
  carneMoida: { nome: 'Patinho moído (cru)', f: 1 / 0.78 },
  tilapia: { nome: 'Filé de tilápia (cru)', f: 1 / 0.72 },
  salmao: { nome: 'Salmão (cru)', f: 1 / 0.8 },
  merluza: { nome: 'Filé de merluza (cru)', f: 1 / 0.72 },
  coxaFrango: { nome: 'Coxa/sobrecoxa (crua, sem pele)', f: 1 / 0.78 },
  lombo: { nome: 'Lombo suíno (cru)', f: 1 / 0.72 },
};

/** items: [{ foodId, g }] de todos os dias. Retorna lista agrupada e ordenada. */
export function shoppingList(items) {
  const acc = {};
  for (const it of items) {
    if (!it || !it.g) continue;
    acc[it.foodId] = (acc[it.foodId] || 0) + it.g;
  }
  return Object.entries(acc).map(([id, g]) => {
    const food = FOOD_BY_ID[id];
    if (!food) return null;
    const raw = RAW[id];
    const grams = raw ? g * raw.f : g;
    let qtd;
    if (food.porUnidade) { const n = Math.ceil(g / food.unidade.g); qtd = `${n} ${n > 1 ? (food.unidade.nome === 'porção' ? 'porções' : food.unidade.nome + 's') : food.unidade.nome}`; }
    else if (grams >= 1000) qtd = `${(Math.ceil(grams / 100) / 10).toLocaleString('pt-BR')} kg`;
    else qtd = `${Math.ceil(grams / 10) * 10} g`;
    if (food.unidade.nome.includes('(ml)')) qtd = qtd.replace(' kg', ' L').replace(/ g$/, ' ml');
    const nome = food.livro ? `${food.nome} (ingredientes em ${food.livro}${food.pagina ? `, p. ${food.pagina}` : ''})` : raw?.nome || food.nome;
    return { id, nome, grupo: food.grupo, qtd };
  }).filter(Boolean).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}
