// Web Worker: roda o core EDOPro + IA fora da tela, e conversa com a interface do duelo.
// Modos: contra a IA (jogador 0 humano) ou multiplayer local (os dois humanos no mesmo aparelho).
import createCore, { OcgMessageType as M, OcgLocation as L, OcgResponseType as R, OcgPhase, cardMatchesOpcode } from '/engine/ocgcore/index.js';
import { Duel, makeCardReader } from '/engine/duel.mjs';
import { AI } from '/engine/ai.mjs';

let core, table, scripts, pool, cardReader, duel, ai, chainMode = 'smart', pending = null;
let humanos = [true, false]; // quem é controlado pela tela
let online = false, local = 0; // online: este navegador roda o duelo e o outro jogador recebe só o que pode ver
let modos = ['smart', 'smart'], acabou = false;
let troca = false;          // cara ou coroa: se o jogador 2 começa, os lados são trocados no motor
let viewer = 0;              // de quem é a visão atual (o que fica escondido)
// modo inteligente: só pergunta se o adversário fez algo ao qual faz sentido responder
let motivo = null; // { tipo, por }
let ataque = null; // { a: local do atacante, t: local do alvo | null }
let mudo = false; // refazendo um duelo salvo: não manda nada para a tela
const send = (msg) => { if (!mudo) postMessage(msg); };

async function load() {
  const j = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });
  [core, table, scripts, pool] = await Promise.all([createCore({ sync: true }), j('/engine/data/cards_ocg.json'), j('/engine/data/scripts.json'), j('/data/cartas_goat.json')]);
  cardReader = makeCardReader(table);
}
const scriptReader = (name) => scripts[name] ?? null;

const FL = 1 | 2 | 256 | 512;
function zone(p, loc, hideFaceDown) {
  return duel.cards(p, loc, FL).map((c) => {
    if (!c || !c.code) return null;
    const down = (c.position & 0xa) !== 0;
    return { code: hideFaceDown && down ? 0 : c.code, pos: c.position, atk: c.attack, def: c.defense };
  });
}
function snapshot(de = viewer) {
  const f = duel.field();
  const pl = [0, 1].map((p) => {
    const opp = p !== de;
    return {
      lp: duel.lp[p], mz: zone(p, L.MZONE, opp), sz: zone(p, L.SZONE, opp),
      hand: opp ? f.players[p].hand_size : zone(p, L.HAND, false).filter(Boolean).map((c) => c.code),
      grave: zone(p, L.GRAVE, false).filter(Boolean).map((c) => c.code),
      removed: zone(p, L.REMOVED, false).filter(Boolean).map((c) => c.code),
      extra: opp ? f.players[p].extra_size : zone(p, L.EXTRA, false).filter(Boolean).map((c) => c.code),
      deck: f.players[p].deck_size,
    };
  });
  const elo = f.chain.map((c) => ({ code: c.code, controller: c.triggering_controller ?? c.controller, desc: String(c.description ?? 0) }));
  return { players: pl, turn: duel.turn, phase: duel.phase, turnPlayer: duel.turnPlayer, human: de, chain: elo, ataque };
}

const loc = (c) => ({ controller: c.controller, location: c.location, sequence: c.sequence });
const marca = (c) => `${c.controller}-${c.location}-${c.code}`;
let vistas = [new Set(), new Set()];
let events = [], lastHint = [null, null];
function onMessage(m) {
  if (m.type === M.HINT && m.hint_type === 3 && m.player !== undefined) lastHint[m.player] = m.hint;
  switch (m.type) {
    case M.SUMMONED: case M.SPSUMMONED: case M.FLIPSUMMONED: motivo = { tipo: 'invocação', por: duel.turnPlayer }; break;
    case M.ATTACK: if (m.card) { motivo = { tipo: 'ataque', por: m.card.controller }; ataque = { a: loc(m.card), t: m.target ? loc(m.target) : null }; } break;
    case M.ATTACK_DISABLED: case M.DAMAGE_STEP_END: ataque = null; break;
    case M.CHAINING: motivo = { tipo: 'ativação', por: m.controller }; break;
    case M.NEW_PHASE: case M.NEW_TURN: motivo = null; ataque = null; break;
    case M.CHAIN_END: motivo = null; break;
  }
  // cartas que um jogador já viu por efeito (mão do rival, topo do baralho): continuam visíveis para ele até embaralhar ou virar o turno
  if (m.type === M.CONFIRM_CARDS) for (const c of m.cards) vistas[m.player].add(marca(c));
  if (m.type === M.CONFIRM_DECKTOP) for (const c of m.cards) { vistas[0].add(marca(c)); vistas[1].add(marca(c)); }
  if (m.type === M.NEW_TURN) vistas = [new Set(), new Set()];
  if (m.type === M.SHUFFLE_HAND || m.type === M.SHUFFLE_DECK) { const pre = `${m.player}-${m.type === M.SHUFFLE_HAND ? L.HAND : L.DECK}-`; for (const v of vistas) for (const k of [...v]) if (k.startsWith(pre)) v.delete(k); }
  if (VISUAL.has(m.type)) { if (online) m.vs = [snapshot(0), snapshot(1)]; else m.st = snapshot(); } // estado logo depois desta mensagem, para animar passo a passo
  events.push(m);
}
const VISUAL = new Set([M.NEW_TURN, M.NEW_PHASE, M.DRAW, M.MOVE, M.POS_CHANGE, M.SET, M.SWAP, M.SUMMONING, M.SUMMONED, M.SPSUMMONING, M.SPSUMMONED,
  M.FLIPSUMMONING, M.FLIPSUMMONED, M.CHAINING, M.CHAIN_SOLVED, M.CHAIN_NEGATED, M.CHAIN_DISABLED, M.DAMAGE, M.RECOVER, M.PAY_LPCOST, M.LPUPDATE,
  M.ATTACK, M.BATTLE, M.ATTACK_DISABLED, M.DAMAGE_STEP_END, M.EQUIP]);
// versão de um evento para um dos jogadores: esconde cartas que ele não deveria conhecer
const oculto = (l, q) => l && l.controller !== q && ((l.location & (L.HAND | L.DECK | L.EXTRA)) || ((l.location & (L.MZONE | L.SZONE | L.REMOVED)) && (l.position & 0xa)));
function paraJogador(m, q) {
  const { vs, ...e } = m; if (vs) e.st = vs[q];
  if (m.type === M.DRAW && m.player !== q) e.drawn = m.drawn.map((x) => ({ ...x, code: 0 }));
  if (m.type === M.MOVE && oculto(m.to, q)) e.card = 0;
  if (m.type === M.SET && m.controller !== q) e.code = 0;
  if (m.type === M.POS_CHANGE && m.controller !== q && (m.position & 0xa)) e.code = 0;
  if (m.type === M.CONFIRM_CARDS && m.player !== q) e.cards = m.cards.map((c) => (c.controller === q && c.location !== L.DECK ? c : { ...c, code: 0 }));
  return e;
}
// só estas mensagens vão para o outro jogador (as demais podem revelar informação escondida)
const PUBLICAS = new Set([...VISUAL, M.TOSS_COIN, M.TOSS_DICE, M.WIN, M.CONFIRM_CARDS, M.CONFIRM_DECKTOP]);
let pergunta = null;
const paraOutro = (msg) => send({ type: 'remoto', msg });
function flush() {
  if (!events.length) return;
  if (online) {
    const ev = events.filter((m) => PUBLICAS.has(m.type));
    if (ev.length) {
      send({ type: 'events', events: ev.map((m) => paraJogador(m, local)), state: snapshot(local) });
      paraOutro({ type: 'events', events: ev.map((m) => paraJogador(m, 1 - local)), state: snapshot(1 - local) });
    }
  } else send({ type: 'events', events: events.map((m) => (m.type === M.CONFIRM_CARDS && humanos[0] !== humanos[1] ? paraJogador(m, viewer) : m)), state: snapshot() });
  events = [];
}
function fim(w, reason) {
  flush(); acabou = true;
  const r = troca && (w === 0 || w === 1) ? 1 - w : w;
  send({ type: 'end', winner: r, reason, state: snapshot(online ? local : viewer) });
  if (online) paraOutro({ type: 'end', winner: r, reason, state: snapshot(1 - local) });
}

const motivoPara = (p) => (motivo && motivo.por !== p ? motivo.tipo : null);
const gatilhos = new Map();
function gatilho(code) { if (!gatilhos.has(code)) gatilhos.set(code, /EFFECT_TYPE_TRIGGER_[OF]|EFFECT_TYPE_FLIP/.test(scriptReader(`c${code}.lua`) || '')); return gatilhos.get(code); }
const livres = new Map(), REAGE = /SetCode\(EVENT_(?!FREE_CHAIN|PHASE|LEAVE_FIELD|ADJUST|CHAIN_SOLVE|CHAIN_END|TURN_END|PRE)[A-Z_]+/;
function livre(code) { if (!livres.has(code)) { const s = scriptReader(`c${code}.lua`) || ''; livres.set(code, /EVENT_FREE_CHAIN/.test(s) && !REAGE.test(s)); } return livres.get(code); }
function autoAnswer(p) {
  switch (p.type) {
    case M.SELECT_CHAIN: {
      if (p.forced) return null;
      const passar = { type: R.SELECT_CHAIN, index: null };
      const cm = online ? modos[p.player] : chainMode;
      if (!p.selects.length) return passar;
      // gatilhos das próprias cartas sempre perguntam: são efeitos delas, não respostas ao oponente
      const gat = p.spe_count > 0 && p.selects.some((c) => gatilho(c.code) && !(c.location & L.SZONE && duel.card(c.controller, c.location, c.sequence, 2)?.position & 0xa));
      if (cm === 'never') return gat ? null : passar;
      if (cm === 'smart' && !gat && !motivoPara(p.player)) {
        // sem ação do oponente: spe_count diz quantos efeitos são próprios deste momento, segundo o script da carta
        if (!p.spe_count) return passar;
        // cartas de uso livre (Tufão Místico, Bode Expiatório...) não respondem à minha própria jogada; na etapa de dano e nas viradas de fase do oponente, sim
        const dano = duel.phase === OcgPhase.DAMAGE || duel.phase === OcgPhase.DAMAGE_CAL, minha = motivo?.por === p.player && !dano;
        if (p.selects.every((c) => livre(c.code)) && !dano && (minha || duel.turnPlayer === p.player)) return passar;
      }
      break;
    }
    case M.SELECT_PLACE: case M.SELECT_DISFIELD: case M.SORT_CHAIN: case M.SELECT_COUNTER:
      return ai.respond(p, duel);
  }
  return null;
}

function hidden(c, quem) {
  if (!c || c.controller === quem || !('code' in c)) return false;
  if (vistas[quem].has(marca(c))) return false;
  if (c.location & (L.HAND | L.DECK | L.EXTRA)) return true;
  if (c.location & (L.MZONE | L.SZONE)) { const z = duel.card(c.controller, c.location, c.sequence, 2); return !z || (z.position & 0xa) !== 0; }
  return false;
}
function sanitize(p, quem) {
  if (p.type === M.SORT_CARD) return p; // ordenar: quem ordena sempre vê as cartas
  const q = { ...p };
  for (const k of ['selects', 'select_cards', 'unselect_cards', 'selects_must', 'cards']) if (Array.isArray(q[k])) q[k] = q[k].map((c) => (hidden(c, quem) ? { ...c, code: 0 } : c));
  return q;
}

let pular = 0; // só nos cenários de teste: passa os turnos até este
function advance() {
  for (;;) {
    const p = duel.step();
    if (!p) { fim(duel.winner, duel.winReason); return; }
    if (duel.turn < pular) { duel.respond(p.type === M.SELECT_IDLECMD ? { type: R.SELECT_IDLECMD, action: p.to_ep ? 7 : 6, index: null } : ai.fallback(p, duel)); flush(); continue; }
    if (humanos[p.player]) {
      const auto = autoAnswer(p);
      if (auto) { duel.respond(auto); continue; }
      flush();
      if (!online) viewer = p.player;
      const extra = { motivo: p.type === M.SELECT_CHAIN ? motivoPara(p.player) : null };
      if (p.type === M.ANNOUNCE_CARD) extra.candidates = pool.map((c) => c.id).filter((code) => { const d = cardReader(code); return d && cardMatchesOpcode(d, p.opcodes); }).slice(0, 400);
      pending = p;
      const msg = { type: 'prompt', prompt: sanitize(p, p.player), hint: lastHint[p.player], state: snapshot(online ? p.player : viewer), ...extra };
      pergunta = { p: p.player, msg };
      if (online && p.player !== local) { paraOutro(msg); send({ type: 'espera', state: snapshot(local) }); }
      else { send(msg); if (online) paraOutro({ type: 'espera', state: snapshot(1 - local) }); }
      lastHint[p.player] = null;
      return;
    }
    duel.respond(ai.respond(p, duel));
    flush();
  }
}

// Só para testes (duelo.html?cenario=...): coloca cartas direto na mão, no campo ou no cemitério antes de começar.
function montarCenario(c) {
  for (const p of [0, 1]) {
    const s = c[p] || {};
    const add = (code, location, sequence, position) => duel.core.duelNewCard(duel.handle, { team: p, duelist: 0, code, controller: p, location, sequence, position });
    (s.hand || []).forEach((code) => add(code, L.HAND, 0, 0x8));
    (s.mz || []).forEach(([code, pos], i) => add(code, L.MZONE, i, pos ?? 0x1));
    (s.sz || []).forEach(([code, pos], i) => add(code, L.SZONE, i, pos ?? 0xa));
    (s.grave || []).forEach((code) => add(code, L.GRAVE, 0, 0x1));
    (s.extra || []).forEach((code) => add(code, L.EXTRA, 0, 0x8));
    (s.deck || []).forEach((code) => add(code, L.DECK, 0, 0xa));
    (s.ban || []).forEach((code) => add(code, L.REMOVED, 0, 0x1));
  }
}

let vez = Promise.resolve();
onmessage = (ev) => { vez = vez.then(() => tratar(ev.data)); };
async function tratar(d) {
  try {
    if (d.type === 'start') {
      if (!core) { send({ type: 'status', text: 'Carregando motor…' }); await load(); }
      if (duel) { try { duel.destroy(); } catch {} }
      troca = !!d.troca;
      online = d.modo === 'online'; local = troca ? 1 : 0; acabou = false; pending = null;
      if (d.modos) modos = troca ? [d.modos[1], d.modos[0]] : [...d.modos];
      humanos = d.modo === 'local' || online ? [true, true] : troca ? [false, true] : [true, false];
      viewer = online ? local : humanos[0] ? 0 : 1; motivo = null; ataque = null; lastHint = [null, null]; events = []; vistas = [new Set(), new Set()];
      ai = new AI({ cardReader, codesForAnnounce: pool.map((c) => c.id), gatilho, profile: d.profile || {} });
      const decks = troca ? [d.deck1, d.deck0] : [d.deck0, d.deck1];
      const par = (v, x) => { const a = [...(v || [x, x])]; return troca ? a.reverse() : a; }; // [você, oponente] -> lados do motor
      duel = new Duel({ core, cardReader, scriptReader, decks, lp: par(d.lp, 8000), mao: par(d.mao, 5), controllers: humanos.map((h) => (h ? null : ai)), seed: d.seed, onMessage });
      pular = d.cenario?.turno || 0; if (d.cenario) montarCenario(d.cenario);
      duel.start();
      send({ type: 'started', state: snapshot(), modo: d.modo || 'ia', troca });
      if (online) paraOutro({ type: 'started', state: snapshot(1 - local), modo: 'online', troca });
      advance();
    } else if (d.type === 'refazer') {
      mudo = true; let ult = null;
      try { for (const h of d.hist) await tratar(h); } finally { mudo = false; }
      events = [];
      send({ type: 'started', state: snapshot(local), modo: 'online', troca, refeito: true }); paraOutro({ type: 'started', state: snapshot(1 - local), modo: 'online', troca, refeito: true });
      if (!acabou) { ult = pergunta; if (ult) { if (ult.p === local) { send(ult.msg); paraOutro({ type: 'espera', state: snapshot(1 - local) }); } else { paraOutro(ult.msg); send({ type: 'espera', state: snapshot(local) }); } } }
    } else if (d.type === 'desistir') { // d.quem: 0 = dono deste navegador, 1 = o outro
      if (duel && !acabou) { const lado = troca ? 1 - (d.quem || 0) : d.quem || 0; pending = null; fim(1 - lado, 0); }
    } else if (d.type === 'respond' && pending && !acabou) {
      if (online && (d.remoto ? 1 - local : local) !== pending.player) return;
      if (pending.type === M.SELECT_CHAIN) motivo = null;
      pending = null;
      duel.respond(d.response);
      advance();
    } else if (d.type === 'chainMode') {
      chainMode = d.value; modos[d.remoto ? 1 - local : local] = d.value;
    }
  } catch (e) {
    send({ type: 'error', text: String(e && e.stack || e) });
  }
}
