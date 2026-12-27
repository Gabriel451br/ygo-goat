// Economia: valor das cartas, mercado por nome, reciclagem, trocas com NPCs, treino passivo, tarefas do dia e lista de desejos.
import { adicionar, contar, sortear } from '/js/save.js';
import { nivel, ganharXP, oponentePorId } from '/js/progresso.js';

const FAIXA = (r) => { r = r || 'common'; return r.startsWith('common') || r.startsWith('short') ? 0 : r === 'rare' ? 1 : r.startsWith('super') ? 2 : r.startsWith('ultra') || r.startsWith('ultimate') ? 3 : 4; };
export const faixaRar = (c) => FAIXA(c.raridade);
export const NOME_RAR = ['Comum', 'Rara', 'Super Rara', 'Ultra Rara', 'Secreta'];
const BASE = [60, 160, 380, 750, 1200];
/** Valor da carta em moedas: raridade, restrição da banlist e força. */
export function valor(c) {
  let v = BASE[FAIXA(c.raridade)];
  if (c.limite === 1) v = Math.max(v * 1.5, 700); else if (c.limite === 2) v = Math.max(v * 1.25, 400);
  if (c.tipo === 'Monstro' && c.nivel <= 4 && c.atk >= 1800) v = Math.max(v, 260);
  return Math.round(v / 10) * 10;
}
/** Preço no mercado: cartas de coleções que a loja ainda não vende são importadas e custam o dobro. */
export const preco = (c, setsLiberados) => Math.round(valor(c) * (setsLiberados.has(c.set) ? 1.25 : 2.5) / 10) * 10;
export const venda = (c) => Math.max(5, Math.round(valor(c) * 0.2 / 5) * 5);

/** Cópias livres: tudo que passa do maior uso entre os decks salvos. */
export function sobras(save, minimo = 0) {
  const uso = new Map();
  for (const d of save.decks || []) for (const [id, q] of contar([...d.main, ...d.extra])) uso.set(id, Math.max(uso.get(id) || 0, q));
  const out = new Map();
  for (const [k, q] of Object.entries(save.colecao)) { const id = +k, l = q - Math.max(uso.get(id) || 0, minimo); if (l > 0) out.set(id, l); }
  return out;
}
export function tirar(save, id, q = 1) { save.colecao[id] = (save.colecao[id] || 0) - q; if (save.colecao[id] <= 0) delete save.colecao[id]; }
/** Repetidas acima de 3 cópias (ou do limite da banlist): o que dá para vender sem perder nada jogável. */
export function repetidas(save, porId) {
  const out = []; for (const [id, livres] of sobras(save)) { const c = porId.get(id); if (!c) continue; const n = Math.min(livres, save.colecao[id] - Math.max(1, c.limite)); if (n > 0) out.push([id, n]); }
  return out;
}

// ---------- trocas ----------
const rng = (s) => { let x = 2166136261; for (const ch of s) x = Math.imul(x ^ ch.charCodeAt(0), 16777619); return () => { x = Math.imul(x ^ (x >>> 15), 2246822507); x = Math.imul(x ^ (x >>> 13), 3266489909); x ^= x >>> 16; return (x >>> 0) / 4294967296; }; };
export const PERIODO_TROCA = 6 * 3600e3;
/** 3 cartas que o NPC oferece agora (mudam a cada 6 horas e a cada vitória contra ele). */
export function ofertas(save, camp, npc, porId, drops = null, agora = Date.now()) {
  const o = drops ? { drops } : oponentePorId(camp, npc); if (!o) return [];
  const p = Math.floor(agora / PERIODO_TROCA), chave = `${npc}|${p}|${save.vitorias?.[npc] || 0}`, r = rng(chave), out = [];
  const lista = o.drops.map(([id]) => porId.get(id)).filter((c) => c && c.limite > 0);
  const querida = (save.desejos || []).map((id) => porId.get(id)).find((c) => c && lista.includes(c));
  if (querida && r() < 0.5) out.push(querida.id);
  const boas = lista.filter((c) => valor(c) >= 160 && !((save.colecao[c.id] || 0) >= c.limite));
  for (let k = 0; out.length < 3 && k < 200; k++) { const l = boas.length > 3 ? boas : lista, c = l[Math.floor(r() * l.length)]; if (!out.includes(c.id)) out.push(c.id); }
  return out.map((id) => ({ id, feita: !!save.trocas?.[chave]?.includes(id), chave }));
}
/** O NPC aceita quando o valor das suas cartas cobre o da dele. Cartas raras pesam mais que comuns. */
export const valorTroca = (c) => Math.max(20, Math.round(valor(c) * [0.55, 0.7, 0.85, 0.95, 1][FAIXA(c.raridade)]));
export function trocar(save, oferta, minhas) {
  for (const id of minhas) tirar(save, id);
  adicionar(save, [oferta.id]);
  const p = oferta.chave.split('|')[1]; save.trocas = Object.fromEntries(Object.entries(save.trocas || {}).filter(([k]) => k.split('|')[1] === p));
  (save.trocas[oferta.chave] ??= []).push(oferta.id); contarDia(save, 'troca');
}

// ---------- treino passivo ----------
export const ACADEMIA = [
  { id: 'hora', nome: 'Dormitório', desc: 'Horas que o treino acumula enquanto você está fora', max: 6, custo: (n) => 300 + 350 * n, efeito: (n) => `${6 + 2 * n} h` },
  { id: 'moeda', nome: 'Patrocínio', desc: 'Moedas por hora de treino', max: 10, custo: (n) => 200 + 220 * n, efeito: (n) => `+${n * 15}%` },
  { id: 'xp', nome: 'Mentor', desc: 'XP por hora de treino', max: 10, custo: (n) => 200 + 240 * n, efeito: (n) => `+${n * 15}%` },
  { id: 'carta', nome: 'Olheiro', desc: 'Cartas encontradas durante o treino', max: 8, custo: (n) => 400 + 420 * n, efeito: (n) => `1 a cada ${Math.round(240 / (1 + n * 0.25))} min` },
];
export const up = (save, id) => save.acad?.[id] || 0;
export function treino(save, agora = Date.now()) {
  save.treino ??= { desde: agora, rival: null };
  if (save.treino.desde > agora) save.treino.desde = agora;
  const teto = (6 + 2 * up(save, 'hora')) * 3600e3, t = Math.min(teto, agora - save.treino.desde), h = t / 3600e3, n = nivel(save);
  return { h, teto: teto / 3600e3, cheio: t >= teto, moedas: Math.floor(h * (22 + 5 * n) * (1 + up(save, 'moeda') * 0.15)), xp: Math.floor(h * (14 + 5 * n) * (1 + up(save, 'xp') * 0.15)), cartas: Math.floor((h / 4) * (1 + up(save, 'carta') * 0.25)) };
}
export function coletar(save, camp) {
  const t = treino(save), o = oponentePorId(camp, save.treino.rival) || camp.oponentes[0];
  const cartas = t.cartas ? sortear(o.drops, t.cartas) : [];
  save.moedas = (save.moedas || 0) + t.moedas; adicionar(save, cartas); save.treino.desde = Date.now();
  const x = ganharXP(save, camp, t.xp); if (t.h >= 0.25) contarDia(save, 'treino');
  return { ...t, cartas, niveis: x.recompensas };
}

// ---------- tarefas do dia ----------
export const TAREFAS = [
  { id: 'vitoria', meta: 3, txt: 'Vença 3 duelos', premio: 200 }, { id: 'duelo', meta: 5, txt: 'Jogue 5 duelos', premio: 150 },
  { id: 'dificil', meta: 1, txt: 'Vença 1 duelo no Difícil ou no Pesadelo', premio: 300 }, { id: 'pacote', meta: 2, txt: 'Abra 2 pacotes', premio: 120 },
  { id: 'troca', meta: 1, txt: 'Faça 1 troca com alguém', premio: 150 }, { id: 'treino', meta: 1, txt: 'Colete o treino passivo', premio: 100 },
];
const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export function dia(save) {
  if (save.dia?.d !== hoje()) save.dia = { d: hoje(), c: {}, ok: [] };
  const r = rng(save.dia.d + (save.criado || '')), l = [...TAREFAS], out = []; while (out.length < 3) out.push(l.splice(Math.floor(r() * l.length), 1)[0]);
  return out.map((t) => ({ ...t, feito: Math.min(t.meta, save.dia.c[t.id] || 0), pego: save.dia.ok.includes(t.id) }));
}
export function contarDia(save, id, q = 1) { dia(save); save.dia.c[id] = (save.dia.c[id] || 0) + q; }
export function pegarTarefa(save, id) { const t = dia(save).find((x) => x.id === id); if (!t || t.pego || t.feito < t.meta) return 0; save.dia.ok.push(id); save.moedas = (save.moedas || 0) + t.premio; return t.premio; }

// ---------- dificuldade do Duelo Livre ----------
export const DIFS = [
  { id: 0, nome: 'Normal', mult: 1, cartas: 3, desc: 'Como na história.' },
  { id: 1, nome: 'Difícil', mult: 1.7, cartas: 4, desc: 'O rival começa com 10000 PV e pensa melhor. Rende 70% a mais, com 1 carta rara garantida.' },
  { id: 2, nome: 'Pesadelo', mult: 2.8, cartas: 5, desc: 'O rival começa com 12000 PV e 6 cartas na mão, no nível máximo de inteligência. Quase o triplo, com 2 raras garantidas.' },
];
export const difLiberada = (save, op, d) => d === 0 || (save.maestriaOp?.[op] || 0) >= d;
export function comDif(o, d) {
  if (!d) return o;
  return { ...o, dif: d, ia: d === 2 ? 7 : Math.min(7, Math.max(4, o.ia + 1)), lp: Math.max(o.lp || 8000, d === 2 ? 12000 : 10000), mao: Math.max(o.mao || 5, d === 2 ? 6 : 5) };
}
/** Cartas ganhas numa vitória: garantias da dificuldade e chance da lista de desejos. */
export function premioCartas(save, o, d, porId) {
  const D = DIFS[d || 0], out = sortear(o.drops, D.cartas), raras = o.drops.filter(([id]) => { const c = porId.get(id); return c && valor(c) >= 160; });
  for (let k = 0; k < (d || 0) && raras.length; k++) if (valor(porId.get(out[k])) < 160) out[k] = sortear(raras, 1)[0];
  const des = (save.desejos || []).filter((id) => porId.has(id)); let desejo = null;
  if (des.length && Math.random() < 0.06 + 0.04 * (d || 0)) { desejo = des[Math.floor(Math.random() * des.length)]; out.push(desejo); }
  return { cartas: out, desejo };
}
