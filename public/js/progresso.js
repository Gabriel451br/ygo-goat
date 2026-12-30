// Nível de duelista, XP, arquétipos e recompensas. Usado pela história, pelo duelo e pela tela de deck.
import { adicionar, prepararDecks, MAX_DECKS } from '/js/save.js';

export const NIVEL_MAX = 40;
export const xpProximo = (n) => 100 + 50 * n; // XP para ir do nível n ao n+1

export function nivelDe(xp = 0) {
  let n = 1, r = Math.max(0, xp);
  while (n < NIVEL_MAX && r >= xpProximo(n)) { r -= xpProximo(n); n++; }
  return { nivel: n, resto: r, falta: n < NIVEL_MAX ? xpProximo(n) : 0 };
}
export const nivel = (save) => nivelDe(save?.xp).nivel;

// XP de um duelo: vitória vale bem mais; a primeira vitória contra alguém vale o dobro
export const xpDuelo = (opNivel, ganhou, primeira) => (ganhou ? (30 + 20 * opNivel) * (primeira ? 2 : 1) : 8 + 4 * opNivel);
export const moedasDuelo = (opNivel, ganhou) => (ganhou ? 40 + 30 * opNivel : 10 + 3 * opNivel);

export function oponentePorId(camp, id) {
  return camp.oponentes.find((o) => o.id === id) || (camp.extras || []).find((o) => o.id === id) || (camp.genericos || []).find((o) => o.id === id) || null;
}
// ---------- histórias: clássico e academia ----------
export const sagaDe = (H) => (H?.saga === 'academia' ? 'academia' : 'classico');
export const sagaDoOp = (id) => (String(id).startsWith('ac_') ? 'academia' : 'classico');
/** Vitórias somando as de antes de renascer (o Duelo Livre continua liberado). */
export const vitTotal = (save, id) => (save?.vitorias?.[id] || 0) + (save?.vitAntes?.[id] || 0);
/** Oponente do modo história: versão veterana para quem chega forte, e +1000 PV por renascimento (até 3). */
export function reforcar(o, save) {
  if (!o || !save) return o; let r = o; const n = Math.min(3, save.renasc?.[sagaDe(save.historia)] || 0);
  if (o.vet && (nivel(save) >= o.rec + 8 || n > 0)) r = { ...o, ...o.vet, veterano: true };
  if (n) r = { ...r, lp: (r.lp || 8000) + 1000 * n };
  return r;
}
/** Recomeça uma história já concluída. Cartas, decks, moedas, nível e maestria não mudam. */
export function renascer(save, saga, provas) {
  save.vitAntes ??= {}; save.renasc ??= {}; save.jornadas ??= {};
  for (const [id, n] of Object.entries(save.vitorias)) if (!/^gen/.test(id) && sagaDoOp(id) === saga) { save.vitAntes[id] = (save.vitAntes[id] || 0) + n; delete save.vitorias[id]; }
  for (const id of provas) delete save.provas[id];
  save.renasc[saga] = (save.renasc[saga] || 0) + 1; delete save.jornadas[saga];
}
// duelista genérico com dificuldade perto do nível do jogador, dentro da faixa do lugar
export function genericoPara(camp, nivelJogador, faixa = [1, 10], semente = 0) {
  const alvo = Math.max(faixa[0], Math.min(faixa[1], Math.ceil(nivelJogador * 0.6) + (semente % 3) - 1));
  const lista = (camp.genericos || []).filter((o) => o.nivel === alvo);
  const pool = lista.length ? lista : (camp.genericos || []).filter((o) => o.nivel >= faixa[0] && o.nivel <= faixa[1]);
  return pool[Math.abs(semente) % pool.length];
}

/** Saves antigos: cria XP a partir das vitórias e liga o arquétipo do deck inicial. */
export function migrar(save, camp) {
  if (!save) return save;
  if (save.xp === undefined) {
    let xp = 0;
    for (const [id, v] of Object.entries(save.vitorias || {})) {
      const o = oponentePorId(camp, id); if (!o || !v) continue;
      xp += xpDuelo(o.nivel, true, true) + Math.min(v - 1, 3) * xpDuelo(o.nivel, true, false);
    }
    save.xp = xp;
  }
  if (!save.arquetipos) save.arquetipos = [camp.arquetipos[save.starter] ? save.starter : 'coracao'];
  if (!save.arquetipo) save.arquetipo = save.arquetipos[0];
  save.trilha ??= {}; save.mae ??= {}; save.provas ??= {}; save.estrut ??= {}; save.maestriaOp ??= {}; save.desejos ??= [];
  // a trilha agora anda com a maestria do deck: quem já tinha cartas da trilha começa no nível equivalente
  for (const [k, i] of Object.entries(save.trilha)) if (save.mae[k] === undefined) save.mae[k] = xpAteMae(i);
  // decks especiais liberados antes desta versão também recebem o deck estrutural
  for (const k of save.arquetipos) if (camp.arquetipos[k]?.estrutura && !camp.starters[k] && !save.estrut[k]) darEstrutura(save, camp, k);
  return save;
}

// ---------- maestria do deck especial ----------
export const xpMae = (n) => 60 + 35 * n; // XP para ir da maestria n para n+1
const xpAteMae = (n) => { let t = 0; for (let k = 0; k < n; k++) t += xpMae(k); return t; };
export function maeDe(save, camp, key) {
  const max = camp.arquetipos[key]?.trilha.length || 0; let r = save.mae?.[key] || 0, n = 0;
  while (n < max && r >= xpMae(n)) { r -= xpMae(n); n++; }
  return { nivel: n, max, resto: n >= max ? 0 : r, falta: n >= max ? 0 : xpMae(n) };
}
/** Soma maestria ao deck especial ativo. Cada nível entrega a próxima carta da trilha. */
export function ganharMaestria(save, camp, xp) {
  const key = save.arquetipo, a = camp.arquetipos[key]; if (!a) return null;
  save.mae[key] = (save.mae[key] || 0) + xp;
  const d = maeDe(save, camp, key), cartas = []; let i = save.trilha[key] || 0;
  while (i < d.nivel) { const [, id, q] = a.trilha[i]; for (let k = 0; k < q; k++) cartas.push(id); i++; }
  save.trilha[key] = i; adicionar(save, cartas);
  return { key, xp, ...d, cartas };
}
/** Deck estrutural simples: entra na coleção e vira um deck pronto (se houver espaço). */
function darEstrutura(save, camp, key) {
  const a = camp.arquetipos[key]; if (!a?.estrutura) return;
  save.estrut[key] = true;
  adicionar(save, [...a.estrutura.main, ...a.estrutura.extra]);
  prepararDecks(save);
  if (save.decks.length < MAX_DECKS) save.decks.push({ nome: a.nome.slice(0, 24), main: [...a.estrutura.main], extra: [...a.estrutura.extra] });
}

/** Libera um arquétipo com o deck estrutural dele. Devolve as cartas recebidas (ou null se já tinha). */
export function desbloquear(save, camp, key) {
  const a = camp.arquetipos[key];
  if (!a || save.arquetipos.includes(key)) return null;
  save.arquetipos.push(key); save.estrut ??= {};
  if (a.estrutura) { darEstrutura(save, camp, key); return [...a.estrutura.main, ...a.estrutura.extra]; }
  adicionar(save, a.kit); return a.kit;
}
// marcos de nível que liberam os outros decks iniciais
const MARCOS = { 5: 0, 10: 1 };

/** Soma XP; a cada nível novo dá moedas (as cartas vêm da maestria do deck). Devolve o que mudou para mostrar na tela. */
export function ganharXP(save, camp, xp) {
  const antes = nivelDe(save.xp).nivel;
  save.xp = (save.xp || 0) + xp;
  const depois = nivelDe(save.xp).nivel;
  const recompensas = [];
  for (let n = antes + 1; n <= depois; n++) {
    const moedas = 40 + 10 * n;
    save.moedas = (save.moedas || 0) + moedas;
    const r = { nivel: n, moedas, cartas: [], arquetipo: null };
    if (n in MARCOS) {
      const iniciais = Object.keys(camp.starters).filter((k) => !save.arquetipos.includes(k));
      const k = iniciais[0];
      if (k && desbloquear(save, camp, k)) { adicionar(save, camp.starters[k].deck.main.slice(0, 12)); r.arquetipo = k; }
    }
    recompensas.push(r);
  }
  return { ganho: xp, antes, depois, recompensas };
}

/** Troca o arquétipo ativo (a maestria dos próximos duelos vai para ele). */
export function trocarArquetipo(save, key) {
  if (save.arquetipos.includes(key)) save.arquetipo = key;
}
/** Quantas cartas da trilha já saíram e qual é a próxima. */
export function progressoTrilha(save, camp, key) {
  const a = camp.arquetipos[key], i = save.trilha?.[key] || 0;
  return { feitas: i, total: a.trilha.length, proxima: a.trilha[i] || null };
}
