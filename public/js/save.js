// Progresso do jogador: coleção, deck, vitórias. Fica salvo no aparelho (localStorage).
import { marcarSujo, conta, aparelho } from '/js/conta.js';
import { lerTexto, porTexto } from '/js/cofre.js';
const KEY = 'ygo-goat-save-v1';
// "visto" = carimbo do save que esta tela conhece. Se o que está guardado tem outro carimbo, outra tela gravou depois:
// esta não grava por cima, e se atualiza.
let visto = null, aoVelho = () => location.reload();
const guardado = () => { try { return JSON.parse(lerTexto(KEY) || 'null'); } catch { return null; } };
export const estaVelho = () => { const g = guardado(); return visto !== null && !!g && (g.salvo || 0) !== visto; };
/** Mantém a tela em dia quando ela volta a aparecer ou quando outra janela grava. */
export function vigiar(f) {
  if (f) aoVelho = f; const olha = () => { if (estaVelho()) aoVelho(); };
  addEventListener('storage', (e) => { if (e.key === KEY) olha(); }); addEventListener('pageshow', olha); document.addEventListener('visibilitychange', () => { if (!document.hidden) olha(); });
}

export function carregar() {
  try { const s = JSON.parse(lerTexto(KEY) || 'null'); visto = s ? s.salvo || 0 : null; return s && s.v === 1 ? limpar(prepararDecks(s)) : null; } catch { return null; }
}

// saves antigos podem ter as moedas infinitas ligadas: desliga e volta o saldo para um valor de jogo
function limpar(s) { if (s.cheats) { if (s.cheats.moedas && s.moedas > 50000) s.moedas = 5000; delete s.cheats; } return s; }
export function salvar(s) {
  if (estaVelho()) { aoVelho(); return false; }
  if (s) { s.salvo = Math.max(Date.now(), (visto || 0) + 1); s.disp = aparelho(); const c = conta(); if (c?.usuario) s.contaDe = c.usuario; }
  if (s && s.decks && s.deck && s.decks[s.deckAtivo] !== s.deck) s.decks[s.deckAtivo] = Object.assign(s.deck, { nome: s.deck.nome || s.decks[s.deckAtivo]?.nome || `Deck ${s.deckAtivo + 1}` });
  try { porTexto(KEY, JSON.stringify(s)); visto = s ? s.salvo : null; marcarSujo(); return true; } catch { return false; }
}

// Vários decks salvos: save.decks guarda todos e save.deck aponta para o que está em uso.
export const MAX_DECKS = 12;
export function prepararDecks(s) {
  if (!s) return s;
  if (!Array.isArray(s.decks) || !s.decks.length) s.decks = [{ nome: 'Deck 1', main: s.deck?.main || [], extra: s.deck?.extra || [] }];
  s.deckAtivo = Math.max(0, Math.min(s.deckAtivo || 0, s.decks.length - 1));
  s.deck = s.decks[s.deckAtivo];
  return s;
}
export function usarDeck(s, i) { if (s.decks[i]) { s.deckAtivo = i; s.deck = s.decks[i]; } }
export function novoDeck(s, nome, copiar) {
  if (s.decks.length >= MAX_DECKS) return false;
  s.decks.push({ nome, main: copiar ? [...s.deck.main] : [], extra: copiar ? [...s.deck.extra] : [] });
  usarDeck(s, s.decks.length - 1);
  return true;
}
export function apagarDeck(s, i) {
  if (s.decks.length <= 1) return;
  s.decks.splice(i, 1);
  usarDeck(s, Math.min(s.deckAtivo >= i ? Math.max(0, s.deckAtivo - 1) : s.deckAtivo, s.decks.length - 1));
}
export function apagar() { porTexto(KEY, null); visto = null; }

export function novoJogo(starterKey, campanha) {
  const st = campanha.starters[starterKey];
  const s = { v: 1, starter: starterKey, criado: Date.now(), colecao: {}, deck: { nome: st.nome, main: [...st.deck.main], extra: [...st.deck.extra] }, vitorias: {}, derrotas: {}, duelos: 0 };
  adicionar(s, [...st.deck.main, ...st.deck.extra, ...st.bonus]);
  s.decks = [s.deck]; s.deckAtivo = 0;
  salvar(s);
  return s;
}

export function adicionar(s, ids) { for (const id of ids) s.colecao[id] = (s.colecao[id] || 0) + 1; }

export const contar = (lista) => lista.reduce((m, id) => (m.set(id, (m.get(id) || 0) + 1), m), new Map());

export function validar(deck, colecao, porId) {
  const erros = [];
  if (deck.main.length < 40) erros.push(`Deck principal com ${deck.main.length} cartas (mínimo 40).`);
  if (deck.main.length > 60) erros.push(`Deck principal com ${deck.main.length} cartas (máximo 60).`);
  if (deck.extra.length > 15) erros.push(`Deck extra com ${deck.extra.length} cartas (máximo 15).`);
  for (const [id, q] of contar([...deck.main, ...deck.extra])) {
    const c = porId.get(id);
    if (!c) { erros.push('Carta desconhecida no deck.'); continue; }
    if (q > c.limite) erros.push(`${c.nome_pt || c.nome}: ${q} cópias, a banlist permite ${c.limite}.`);
    if (q > (colecao[id] || 0)) erros.push(`${c.nome_pt || c.nome}: você só tem ${colecao[id] || 0}.`);
  }
  return erros;
}

export function liberado(campanha, s, i) { return i === 0 || ((s.vitorias[campanha.oponentes[i - 1].id] || 0) + (s.vitAntes?.[campanha.oponentes[i - 1].id] || 0)) > 0; }

/** Sorteia n cartas da tabela de drop [[id, peso], ...]. */
export function sortear(drops, n, rnd = Math.random) {
  const total = drops.reduce((a, [, w]) => a + w, 0), out = [];
  for (let k = 0; k < n; k++) {
    let r = rnd() * total;
    for (const [id, w] of drops) { r -= w; if (r <= 0) { out.push(id); break; } }
    if (out.length <= k) out.push(drops[drops.length - 1][0]);
  }
  return out;
}
