// Monta uma mesa e joga um roteiro. uso como módulo: caso(nome, {p0,p1}, roteiro)
import createCore from 'ocgcore-wasm';
import { readFileSync } from 'node:fs';
import { Duel, makeCardReader, MSG as M } from '../engine-src/duel.mjs';
import { AI } from '../engine-src/ai.mjs';
const D = new URL('../public', import.meta.url).pathname, J = (f) => JSON.parse(readFileSync(D + f));
const table = J('/engine/data/cards_ocg.json'), scripts = J('/engine/data/scripts.json'), pool = J('/data/cartas_goat.json');
export const core = await createCore({ sync: true }), cardReader = makeCardReader(table), scriptReader = (n) => scripts[n] ?? null, N = Object.fromEntries(Object.entries(M).map(([k, v]) => [v, k]));
export const id = (n) => { const c = pool.find((x) => x.nome === n || String(x.id) === String(n)); if (!c) throw new Error('sem carta ' + n); return c.id; };
const L = { hand: 2, mz: 4, sz: 8, grave: 16, ban: 32, extra: 64, deck: 1 };
/** quer: nomes, na ordem, das cartas que cada lado tenta usar. turnos: até quando joga. */
export function caso(nome, lados, { quer = [], turnos = 4, seed = 3, escolha = null, ver = () => null, log = false } = {}) {
  const enche = Array(24).fill(id('Mystical Elf'));
  const d = new Duel({ core, cardReader, scriptReader, seed, mao: [3, 3], controllers: [], decks: [0, 1].map((p) => ({ main: [...enche, ...(lados[p]?.deck || []).map(id)], extra: (lados[p]?.extra || []).map(id) })) });
  for (const p of [0, 1]) for (const z of ['hand', 'mz', 'sz', 'grave', 'ban']) (lados[p]?.[z] || []).forEach((x, i) => { const [n, pos] = Array.isArray(x) ? x : [x, z === 'mz' ? 1 : z === 'hand' ? 8 : z === 'sz' ? 10 : 1]; core.duelNewCard(d.handle, { team: p, duelist: 0, code: id(n), controller: p, location: L[z], sequence: z === 'mz' || z === 'sz' ? i : 0, position: pos }); });
  const alvo = new Set(quer.map(id)), feitos = [], ai = new AI({ cardReader, codesForAnnounce: pool.map((c) => c.id), profile: { nivel: 1 } });
  d.onMessage = (m) => { if (m.type === M.CHAINING) feitos.push('ativou ' + (pool.find((c) => c.id === m.code)?.nome || m.code)); if (m.type === M.SPSUMMONING) feitos.push('invocou-esp ' + (pool.find((c) => c.id === m.code)?.nome || m.code)); if (m.type === M.DAMAGE) feitos.push(`dano ${m.player}:${m.amount}`); if (m.type === M.ATTACK) feitos.push('ataque'); if (m.type === M.CHAIN_NEGATED) feitos.push('NEGADO'); };
  d.start(); let n = 0;
  for (let p = d.step(); p && ++n < 400 && d.turn <= turnos; p = d.step()) {
    const acha = (l) => (l || []).findIndex((c) => alvo.has(c.code)); let r = null, i;
    if (p.retry) r = ai.fallback(p, d);
    else if (p.type === M.SELECT_IDLECMD) { for (const [a, l] of [[5, p.activates], [1, p.special_summons], [0, p.summons], [2, d.turn > 1 ? p.pos_changes : []], [4, p.spell_sets]]) if ((i = acha(l)) >= 0) { r = { type: 1, action: a, index: i }; break; } r ||= { type: 1, action: p.to_bp ? 6 : 7, index: null }; }
    else if (p.type === M.SELECT_BATTLECMD) r = (i = acha(p.chains)) >= 0 ? { type: 0, action: 0, index: i } : p.attacks.length ? { type: 0, action: 1, index: 0 } : { type: 0, action: p.to_ep ? 3 : 2, index: null };
    else if (p.type === M.SELECT_CHAIN) r = { type: 8, index: (i = acha(p.selects)) >= 0 ? i : p.forced ? 0 : null };
    else if (escolha) r = escolha(p, d);
    r ||= p.type === M.SELECT_EFFECTYN ? { type: 2, yes: true } : p.type === M.SELECT_YESNO ? { type: 3, yes: true } : ai.respond(p, d);
    if (log) console.log(d.turn, N[p.type], JSON.stringify(r, (k, v) => typeof v === 'bigint' ? String(v) : v)); d.respond(r);
  }
  const v = ver(d, feitos); console.log(`${nome} | ${feitos.join(', ') || 'nada'} | LP ${d.lp}${v ? ' | ' + v : ''}${d.errors.length ? ' | ERROS ' + d.errors.slice(0, 2) : ''}${d.retries ? ' | recusas ' + d.retries : ''}`); d.destroy(); return feitos;
}
