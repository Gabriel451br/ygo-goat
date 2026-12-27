// Motor de duelo GOAT: envolve o ocgcore (EDOPro) e conversa com "controladores"
// (IA ou interface humana). Funciona no Node e no navegador.
import { OcgDuelMode, OcgLocation, OcgPosition, OcgProcessResult, OcgMessageType } from '/engine/ocgcore/index.js';

export const LOC = OcgLocation;
export const POS = OcgPosition;
export const MSG = OcgMessageType;

// cards_ocg.json: { code: [alias, setcodes, type, level, attribute, race, atk, def, lscale, rscale, link] }
export function makeCardReader(table) {
  const cache = new Map();
  return (code) => {
    if (cache.has(code)) return cache.get(code);
    const r = table[code];
    const data = r ? {
      code, alias: r[0], setcodes: r[1], type: r[2], level: r[3], attribute: r[4],
      race: BigInt(r[5]), attack: r[6], defense: r[7], lscale: r[8], rscale: r[9], link_marker: r[10],
    } : null;
    cache.set(code, data);
    return data;
  };
}

// Embaralha com semente (o core embaralha o deck de novo no início, isto só define a ordem de inserção)
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export class Duel {
  /**
   * @param {object} o
   * @param {object} o.core       - instância sync do ocgcore-wasm
   * @param {function} o.cardReader
   * @param {function} o.scriptReader
   * @param {[object,object]} o.decks - [{ main: number[], extra: number[] }, ...]
   * @param {[object,object]} o.controllers - objetos com respond(msg, duel) => resposta
   * @param {number} [o.seed]
   * @param {function} [o.onMessage] - recebe cada mensagem (log/animação)
   */
  constructor(o) {
    Object.assign(this, { core: o.core, controllers: o.controllers, onMessage: o.onMessage || (() => {}) });
    this.cfg = o;
    this.history = [];
    this.errors = [];
    const seed = o.seed ?? Math.floor(Math.random() * 2 ** 31);
    o.seed = seed;
    const big = (n) => BigInt(n) * 2654435761n + 1n;
    this.handle = o.core.createDuel({
      flags: OcgDuelMode.MODE_GOAT,
      seed: [big(seed), big(seed + 1), big(seed + 2), big(seed + 3)],
      team1: { startingLP: (o.lp || [8000, 8000])[0], startingDrawCount: (o.mao || [5, 5])[0], drawCountPerTurn: 1 },
      team2: { startingLP: (o.lp || [8000, 8000])[1], startingDrawCount: (o.mao || [5, 5])[1], drawCountPerTurn: 1 },
      cardReader: o.cardReader,
      scriptReader: o.scriptReader,
      errorHandler: (type, text) => this.errors.push(`${type}: ${text}`),
    });
    if (!this.handle) throw new Error('Falha ao criar o duelo');
    for (const lib of ['constant.lua', 'utility.lua']) {
      const src = o.scriptReader(lib);
      if (!src || !this.core.loadScript(this.handle, lib, src)) throw new Error('Falha ao carregar ' + lib);
    }
    const r = rng(seed);
    o.decks.forEach((deck, p) => {
      const main = [...deck.main];
      for (let i = main.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [main[i], main[j]] = [main[j], main[i]]; }
      main.forEach((code) => this.core.duelNewCard(this.handle, { team: p, duelist: 0, code, controller: p, location: LOC.DECK, sequence: 0, position: POS.FACEDOWN_DEFENSE }));
      (deck.extra || []).forEach((code) => this.core.duelNewCard(this.handle, { team: p, duelist: 0, code, controller: p, location: LOC.EXTRA, sequence: 0, position: POS.FACEDOWN_DEFENSE }));
    });
    this.lp = [...(o.lp || [8000, 8000])];
    this.turn = 0;
    this.turnPlayer = 0;
    this.phase = 0;
    this.winner = null;
    this.retries = 0;
    this.lastPrompt = null;
  }

  // Consultas úteis para IA e interface
  field() { return this.core.duelQueryField(this.handle); }
  cards(player, location, flags = 1 | 2 | 256 | 512) {
    return this.core.duelQueryLocation(this.handle, { flags, controller: player, location, overlaySequence: 0 }) || [];
  }
  card(player, location, sequence, flags = 1 | 2 | 256 | 512) {
    return this.core.duelQuery(this.handle, { flags, controller: player, location, sequence, overlaySequence: 0 });
  }

  /** Avança até precisar de uma resposta. Retorna a mensagem pendente, ou null se acabou. */
  step() {
    for (let guard = 0; guard < 10000; guard++) {
      const status = this.core.duelProcess(this.handle);
      const msgs = this.core.duelGetMessage(this.handle);
      let prompt = null;
      for (const m of msgs) {
        this.track(m);
        this.onMessage(m, this);
        if (m.type === MSG.RETRY) { this.retries++; prompt = this.lastPrompt && { ...this.lastPrompt, retry: true }; }
        else if ('player' in m && isPrompt(m.type)) prompt = m;
      }
      if (status === OcgProcessResult.END || this.winner !== null) return null;
      if (status === OcgProcessResult.WAITING) {
        if (!prompt) throw new Error('Core esperando resposta sem pergunta');
        this.lastPrompt = prompt;
        return prompt;
      }
    }
    throw new Error('Loop do core não terminou');
  }

  respond(response) {
    this.history.push(response);
    // o ocgcore-wasm escreve o tamanho antes da ordem, mas o core espera só as posições: o "tamanho" vira a 1ª posição
    if (response.order?.length) { const [p, ...resto] = response.order; response = { ...response, order: { length: p, [Symbol.iterator]: () => resto[Symbol.iterator]() } }; }
    this.core.duelSetResponse(this.handle, response);
  }

  start() { this.core.startDuel(this.handle); }

  /** Cria uma cópia do duelo no mesmo ponto (repete as respostas). Retorna [copia, pergunta atual]. */
  clone() {
    const c = new Duel({ ...this.cfg, controllers: [], onMessage: null });
    c.start();
    let prompt = c.step();
    for (const r of this.history) { c.respond(r); prompt = c.step(); if (!prompt) break; }
    return [c, prompt];
  }

  track(m) {
    switch (m.type) {
      case MSG.NEW_TURN: this.turn++; this.turnPlayer = m.player; break;
      case MSG.NEW_PHASE: this.phase = m.phase; break;
      case MSG.DAMAGE: case MSG.PAY_LPCOST: this.lp[m.player] -= m.amount; break;
      case MSG.RECOVER: this.lp[m.player] += m.amount; break;
      case MSG.LPUPDATE: this.lp[m.player] = m.lp; break;
      case MSG.WIN: this.winner = m.player; this.winReason = m.reason; break;
      case MSG.HINT: if (m.hint_type === 3 && m.player !== undefined) this.selectHint = { player: m.player, hint: Number(m.hint) }; break;
    }
  }

  /** Roda o duelo inteiro com os controladores (síncrono; usado pela IA x IA e testes). */
  runToEnd(maxPrompts = 20000) {
    this.start();
    let n = 0;
    for (let prompt = this.step(); prompt; prompt = this.step()) {
      if (++n > maxPrompts) throw new Error('Duelo longo demais');
      if (this.retries > 200) throw new Error('Respostas inválidas demais');
      this.respond(this.controllers[prompt.player].respond(prompt, this));
    }
    return { winner: this.winner, reason: this.winReason, turns: this.turn, lp: [...this.lp], prompts: n, errors: this.errors, retries: this.retries };
  }

  destroy() { this.core.destroyDuel(this.handle); }
}

const PROMPTS = new Set([MSG.SELECT_BATTLECMD, MSG.SELECT_IDLECMD, MSG.SELECT_EFFECTYN, MSG.SELECT_YESNO, MSG.SELECT_OPTION,
  MSG.SELECT_CARD, MSG.SELECT_CHAIN, MSG.SELECT_PLACE, MSG.SELECT_POSITION, MSG.SELECT_TRIBUTE, MSG.SORT_CHAIN,
  MSG.SELECT_COUNTER, MSG.SELECT_SUM, MSG.SELECT_DISFIELD, MSG.SORT_CARD, MSG.SELECT_UNSELECT_CARD,
  MSG.ANNOUNCE_RACE, MSG.ANNOUNCE_ATTRIB, MSG.ANNOUNCE_CARD, MSG.ANNOUNCE_NUMBER, MSG.ROCK_PAPER_SCISSORS]);
export const isPrompt = (t) => PROMPTS.has(t);
