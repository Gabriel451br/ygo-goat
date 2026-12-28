// Auditoria: joga cada carta do jogo em mesas sorteadas e registra erro de script, efeito que nunca acontece,
// pergunta que o modo automático pularia e ação que a tela não saberia mostrar.
// uso: node tools/auditoria.mjs <parte> <partes> <mesas por carta> <saida.json>
import createCore from 'ocgcore-wasm';
import { readFileSync, writeFileSync } from 'node:fs';
import { OcgLocation as L, OcgPosition as P } from 'ocgcore-wasm';
import { Duel, makeCardReader, MSG as M } from '../engine-src/duel.mjs';
import { AI } from '../engine-src/ai.mjs';
const D = new URL('../public', import.meta.url).pathname, J = (f) => JSON.parse(readFileSync(D + f));
const [, , parte = 0, partes = 1, mesas = 24, saida = '/tmp/aud.json', so] = process.argv;
const table = J('/engine/data/cards_ocg.json'), scripts = J('/engine/data/scripts.json'), pool = J('/data/cartas_goat.json');
let core = await createCore({ sync: true }); const cardReader = makeCardReader(table), scriptReader = (n) => scripts[n] ?? null;
const NM = Object.fromEntries(Object.entries(M).map(([k, v]) => [v, k])), porNome = new Map(pool.map((c) => [c.nome, c])), porId = new Map(pool.map((c) => [c.id, c]));
const mons = pool.filter((c) => c.tipo === 'Monstro' && !c.subtipos.includes('Fusão') && !c.subtipos.includes('Ritual')), normais = mons.filter((c) => c.subtipos.includes('Normal') || !c.subtipos.includes('Efeito'));
const magias = pool.filter((c) => c.tipo === 'Magia'), arm = pool.filter((c) => c.tipo === 'Armadilha');
const extraDe = (c) => c.tipo === 'Monstro' && !!(cardReader(c.id).type & 0x40);
const fusoes = pool.filter(extraDe);
function rng(s) { s = s >>> 0 || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }
class Bot {
  constructor(c, r) { this.c = c; this.r = r; this.ai = new AI({ cardReader, codesForAnnounce: pool.map((x) => x.id), profile: { nivel: 1 } }); this.ai.rand = r; }
  responder(m, duel, retry) {
    const r = this.r, cod = this.c, um = (a) => Math.floor(r() * a.length), meu = (a) => { const k = a.map((x, i) => (x.code === cod ? i : -1)).filter((i) => i >= 0); return k.length ? k[Math.floor(r() * k.length)] : -1; };
    if (retry) return this.ai.fallback(m, duel);
    switch (m.type) {
      case M.SELECT_IDLECMD: {
        const g = [[5, m.activates], [1, m.special_summons], [0, m.summons], [4, m.spell_sets], [3, m.monster_sets], [2, m.pos_changes]];
        if (r() < 0.93) for (const [a, l] of g) { const i = meu(l || []); if (i >= 0 && (a !== 4 || r() < 0.6) && (a !== 2 || r() < 0.4)) return { type: 1, action: a, index: i }; }
        if (r() < 0.55) { const f = g.filter(([, l]) => l?.length); if (f.length) { const [a, l] = f[um(f)]; return { type: 1, action: a, index: um(l) }; } }
        return m.to_bp && r() < 0.8 ? { type: 1, action: 6, index: null } : m.to_ep ? { type: 1, action: 7, index: null } : { type: 1, action: 6, index: null };
      }
      case M.SELECT_BATTLECMD: {
        let i = meu(m.chains); if (i >= 0) return { type: 0, action: 0, index: i };
        i = meu(m.attacks); if (i < 0 && m.attacks.length && r() < 0.8) i = um(m.attacks); if (i >= 0) return { type: 0, action: 1, index: i };
        return { type: 0, action: m.to_m2 ? 2 : 3, index: null };
      }
      case M.SELECT_CHAIN: { const i = meu(m.selects); if (i >= 0 && r() < 0.9) return { type: 8, index: i }; if (m.forced) return { type: 8, index: 0 }; return { type: 8, index: m.selects.length && r() < 0.3 ? um(m.selects) : null }; }
      case M.SELECT_EFFECTYN: return { type: 2, yes: r() < 0.92 };
      case M.SELECT_YESNO: return { type: 3, yes: r() < 0.8 };
      case M.SELECT_OPTION: return { type: 4, index: um(m.options) };
      case M.ANNOUNCE_NUMBER: return this.ai.fallback(m, duel);
      case M.SELECT_CARD: case M.SELECT_UNSELECT_CARD: return this.ai.fallback(m, duel);
      case M.SELECT_POSITION: { const o = [1, 4, 8].filter((x) => m.positions & x); return { type: 11, position: o[um(o)] }; }
      default: return this.ai.respond(m, duel);
    }
  }
}
const PILHAS = L.GRAVE | L.REMOVED | L.EXTRA, visivel = (c, p) => (c.location & (L.MZONE | L.SZONE)) || (c.controller === p && c.location & (L.HAND | PILHAS));
const res = {}, naoVe = {}, tipos = {}, textos = {};
function mesa(c, semente) {
  const r = rng(semente * 7919 + c.id), pega = (a) => a[Math.floor(r() * a.length)].id, cit = [...c.texto.matchAll(/"([^"]+)"/g)].map((m) => porNome.get(m[1])).filter(Boolean);
  const parecidos = c.raca ? mons.filter((x) => x.raca === c.raca) : mons, racas = [...new Set(mons.map((x) => x.raca))].filter((x) => new RegExp(x && x.length > 3 ? '@' : '@').test('')); void racas;
  const d1 = () => [...Array.from({ length: 12 }, () => pega(r() < 0.5 ? parecidos : mons)), ...Array.from({ length: 5 }, () => pega(magias)), ...Array.from({ length: 3 }, () => pega(arm)), ...cit.filter((x) => !extraDe(x)).flatMap((x) => [x.id, x.id]), ...(extraDe(c) ? [] : [c.id, c.id])];
  const erro = [], ex = [...(extraDe(c) ? [c.id, c.id] : []), ...cit.filter(extraDe).map((x) => x.id), ...Array.from({ length: 10 }, () => pega(fusoes))];
  const duel = new Duel({ core, cardReader, scriptReader, seed: semente * 31 + 7, controllers: [], decks: [{ main: d1(), extra: ex }, { main: Array.from({ length: 22 }, () => pega(r() < 0.6 ? mons : r() < 0.6 ? magias : arm)) }] });
  const add = (p, code, location, sequence, position) => core.duelNewCard(duel.handle, { team: p, duelist: 0, code, controller: p, location, sequence, position });
  const modo = semente % 4;
  // lado testado: a carta na mão, no campo e no cemitério; citadas e parecidas em volta
  if (!extraDe(c)) add(0, c.id, L.HAND, 0, 8); for (const x of cit) if (!extraDe(x)) add(0, x.id, r() < 0.5 ? L.HAND : L.GRAVE, 0, r() < 0 ? 1 : 1);
  if (c.tipo === 'Monstro') { if (modo !== 3) add(0, c.id, L.MZONE, 0, modo === 1 ? 8 : modo === 2 ? 4 : 1); } else if (!c.subtipos.includes('Campo') && modo < 3) add(0, c.id, L.SZONE, 0, 10);
  let s = 1; for (const x of cit.slice(0, 2)) if (x.tipo === 'Monstro' && r() < 0.6) add(0, x.id, L.MZONE, s++, 1);
  while (s < 1 + semente % 4) add(0, pega(r() < 0.6 ? parecidos : mons), L.MZONE, s++, r() < 0.8 ? 1 : 8);
  for (let i = 0; i < 3; i++) { add(0, pega(parecidos), L.GRAVE, 0, 1); add(1, pega(mons), L.GRAVE, 0, 1); } add(0, pega(magias), L.GRAVE, 0, 1); add(0, pega(arm), L.GRAVE, 0, 1); add(1, pega(magias), L.GRAVE, 0, 1);
  add(0, pega(parecidos), L.HAND, 0, 8); if (semente % 3 === 0) add(0, pega(mons), L.REMOVED, 0, 1);
  for (let i = 0; i < 1 + semente % 3; i++) add(1, pega(mons), L.MZONE, i, r() < 0.7 ? 1 : 8);
  for (let i = 0; i < semente % 3; i++) add(1, pega(r() < 0.5 ? arm : magias.filter((x) => !x.subtipos.includes('Campo'))), L.SZONE, i, 10);
  const o = (res[c.id] ||= { nome: c.nome, ativou: 0, invocou: 0, atacou: 0, erros: {}, retry: {}, pulado: 0, puladoSemSpe: 0 });
  let motivo = null;
  duel.onMessage = (m) => {
    if (m.type === M.CHAINING && m.code === c.id) { o.ativou++; motivo = m.controller; } else if (m.type === M.CHAINING) motivo = m.controller;
    if ((m.type === M.SUMMONING || m.type === M.SPSUMMONING || m.type === M.FLIPSUMMONING)) { if (m.code === c.id) o.invocou++; motivo = duel.turnPlayer; }
    if (m.type === M.ATTACK) { motivo = m.card.controller; const a = duel.card(m.card.controller, m.card.location, m.card.sequence, 1); if (a?.code === c.id) o.atacou++; }
    if (m.type === M.NEW_PHASE || m.type === M.NEW_TURN || m.type === M.CHAIN_END) motivo = null;
  };
  const bots = [new Bot(c.id, r), new Bot(c.id, r)]; let n = 0;
  try {
    duel.start();
    for (let p = duel.step(), rt = 0; p; p = duel.step()) {
      if (++n > 260 || duel.turn > 6) break;
      tipos[NM[p.type]] = (tipos[NM[p.type]] || 0) + 1;
      if (p.retry) { const k = NM[p.type]; o.retry[k] = (o.retry[k] || 0) + 1; if (++rt > 12) break; } else rt = 0;
      if (p.type === M.SELECT_CHAIN && !p.forced && motivo === null | motivo === p.player && p.selects.some((x) => x.code === c.id)) { if (p.spe_count > 0) o.pulado++; else o.puladoSemSpe++; }
      const acoes = [...(p.activates || []), ...(p.special_summons || []), ...(p.summons || []), ...(p.spell_sets || []), ...(p.monster_sets || []), ...(p.pos_changes || []), ...(p.chains || []), ...(p.attacks || [])];
      for (const a of acoes) if (!visivel(a, p.player)) { const k = `${porId.get(a.code)?.nome || a.code} loc ${a.location} ctl ${a.controller === p.player ? 'eu' : 'rival'}`; naoVe[k] = (naoVe[k] || 0) + 1; }
      const ds = [p.description, ...(p.options || []), ...(p.type === M.SELECT_CHAIN ? p.selects.map((x) => x.description) : []), ...(p.activates || []).map((x) => x.description), duel.selectHint?.hint].filter((x) => x);
      for (const x of ds) textos[String(x)] = NM[p.type];
      duel.respond(bots[p.player].responder(p, duel, !!p.retry && rt > 0));
    }
  } catch (e) { erro.push('EXC ' + String(e.message || e).slice(0, 160)); }
  for (const e of [...duel.errors, ...erro]) { const k = e.replace(/\s+/g, ' ').slice(0, 220); o.erros[k] = (o.erros[k] || 0) + 1; }
  try { duel.destroy(); } catch {}
  return erro.length;
}
const alvo = so ? pool.filter((c) => so.split(',').includes(String(c.id)) || so.split(',').includes(c.nome)) : pool.filter((c) => scripts[`c${c.id}.lua`] || cardReader(c.id).type & 0x20 || c.tipo !== 'Monstro').filter((_, i) => i % +partes === +parte);
const t0 = Date.now(); let k = 0;
for (const c of alvo) { const tc = Date.now(); for (let s = 1; s <= +mesas; s++) if (mesa(c, s) && s % 5 === 0) core = await createCore({ sync: true }); if (Date.now() - tc > 15000) console.log('lenta', c.nome, Date.now() - tc); if (++k % 100 === 0) console.log(k, alvo.length, ((Date.now() - t0) / 1000).toFixed(0) + 's'); }
writeFileSync(saida, JSON.stringify({ res, naoVe, tipos, textos }));
console.log('fim', alvo.length, ((Date.now() - t0) / 1000).toFixed(0) + 's');
