// IA heurística para o formato GOAT. Responde a qualquer pergunta do core com uma jogada válida
// e razoável. O nível (1 a 7) define quanto ela "pensa": testa jogadas numa cópia do duelo,
// escolhe alvos de ataque, sabe a diferença entre pagar um custo e escolher um benefício.
import { OcgResponseType as R, OcgMessageType as M, OcgLocation as L, OcgPosition as P, OcgPhase,
  SelectIdleCMDAction as IDLE, SelectBattleCMDAction as BATTLE, cardMatchesOpcode } from '/engine/ocgcore/index.js';

const TYPE_MONSTER = 1, TYPE_SPELL = 2, TYPE_TRAP = 4, TYPE_QUICK = 0x10000;
const Q = 1 | 2 | 256 | 512; // code, position, attack, defense (a flag TYPE corrompe a leitura no wrapper)
// mensagens de seleção do core (strings do sistema 500+)
const H = { RELEASE: 500, DISCARD: 501, DESTROY: 502, REMOVE: 503, TOGRAVE: 504, RTOHAND: 505, ATOHAND: 506, TODECK: 507,
  SUMMON: 508, SPSUMMON: 509, SET: 510, FMATERIAL: 511, EQUIP: 518, CONTROL: 520, ATTACKTARGET: 549, TARGET: 551, KEEP: 534 };
const QUER_BOM = new Set([H.ATOHAND, H.SUMMON, H.SPSUMMON, H.SET, H.KEEP]);       // escolher o melhor
const CUSTO = new Set([H.RELEASE, H.DISCARD, H.TOGRAVE, H.FMATERIAL]);             // pagar com o pior
const DANO = new Set([H.DESTROY, H.REMOVE, H.RTOHAND, H.TODECK, H.CONTROL]);       // tirar o melhor do oponente

/** A soma dos níveis escolhidos serve? (mesma conta do core: exata, ou "maior ou igual sem sobrar carta" nos rituais) */
export function somaValida(m, idx) {
  const cs = [...m.selects_must, ...idx.map((i) => m.selects[i])]; if (!cs.length) return false;
  const v = cs.map((c) => [c.amount & 0xffff, (c.amount >>> 16) & 0xffff]);
  if (m.select_max) { let soma = 0, alto = 0, menor = Infinity; for (const [a, b] of v) { const x = b && b < a ? b : a; soma += x; alto += Math.max(a, b); menor = Math.min(menor, x); } return alto >= m.amount && soma - menor < m.amount; }
  if (idx.length < m.min || idx.length > m.max) return false;
  const ok = (k, s) => (k === v.length ? s === m.amount : ok(k + 1, s + v[k][0]) || (v[k][1] ? ok(k + 1, s + v[k][1]) : false));
  return ok(0, 0);
}
export class AI {
  constructor({ cardReader, codesForAnnounce = [], profile = {}, random = Math.random, sim = true, gatilho = () => false } = {}) {
    this.gatilho = gatilho;
    this.read = cardReader;
    this.sim = sim;
    this.simsThisTurn = 0;
    this.announcePool = codesForAnnounce;
    this.p = { aggression: 0.6, chainChance: 0.75, ...profile };
    this.nivel = this.p.nivel ?? 5;
    // nível 1 (fraco) a 5 (forte): chance de testar as jogadas antes de decidir
    this.thinks = () => this.rand() < ({ 1: 0.25, 2: 0.45, 3: 0.7, 4: 0.9, 5: 1 }[this.nivel] ?? 1);
    // do nível 5 em diante ela joga o turno inteiro na cópia antes de decidir (planeja), com mais fôlego no 6 e no 7
    this.planeja = this.nivel >= 5;
    this.folego = { 5: 40, 6: 70, 7: 110 }[this.nivel] ?? 30;
    this.rand = random;
    this.turnKey = -1;
    this.used = new Map();
    this.pendingAtk = null;
  }

  // ---- utilidades de leitura do campo ----
  monsters(duel, player) {
    return duel.cards(player, L.MZONE, Q).map((c, seq) => c && c.code ? { ...c, seq } : null).filter(Boolean);
  }
  info(code) { return this.read(code) || { type: 0, attack: 0, defense: 0, level: 0 }; }
  isFaceUp(c) { return (c.position & P.FACEUP) !== 0; }
  isAtkPos(c) { return (c.position & P.ATTACK) !== 0; }
  threat(c) {
    if (!this.isFaceUp(c)) return { atk: 0, def: 1500, hidden: true, attackPos: false };
    return { atk: c.attack ?? 0, def: c.defense ?? 0, hidden: false, attackPos: this.isAtkPos(c) };
  }
  // vence a batalha (destrói o alvo sem perder o atacante)
  beats(atk, target) {
    const t = this.threat(target);
    if (t.hidden) return atk >= (this.nivel >= 4 ? 1700 : 1600);
    return t.attackPos ? atk > t.atk : atk > t.def;
  }
  strongestOpp(duel, me) {
    return this.monsters(duel, 1 - me).reduce((m, c) => Math.max(m, this.isFaceUp(c) && this.isAtkPos(c) ? c.attack : 0), 0);
  }

  // ---- avaliação do tabuleiro (pontos para o jogador "me") ----
  evaluate(duel, me) {
    if (duel.winner !== null && duel.winner !== undefined) return duel.winner === me ? 1e6 : (duel.winner === 2 ? 0 : -1e6);
    const f = duel.field();
    let score = (duel.lp[me] - duel.lp[1 - me]) * 0.6;
    const mons = [this.monsters(duel, 0), this.monsters(duel, 1)];
    const maxAtk = mons.map((l) => l.reduce((m, c) => Math.max(m, this.isFaceUp(c) ? c.attack || 0 : 0), 0));
    for (const p of [me, 1 - me]) {
      const sign = p === me ? 1 : -1;
      let v = 0;
      for (const c of mons[p]) {
        if (!this.isFaceUp(c)) { v += 1150; continue; }
        let val = Math.max(c.attack || 0, (c.defense || 0) * 0.8) + 300;
        // monstro em ataque mais fraco que o maior do outro lado: vai morrer e tomar dano
        if (this.isAtkPos(c) && maxAtk[1 - p] > (c.attack || 0)) val *= 0.45;
        v += val;
      }
      if (!mons[p].length && mons[1 - p].length) v -= 400; // campo aberto
      v += duel.cards(p, L.SZONE, 1).filter((c) => c && c.code).length * 380;
      v += f.players[p].hand_size * 320;
      if (duel.lp[p] <= 0) v -= 1e6;
      score += sign * v;
    }
    if (this.planeja) {
      // perigo de perder no próximo turno e pressão quando o oponente é que está por um fio
      const golpe = (p) => mons[p].filter((c) => this.isFaceUp(c)).reduce((a, c) => a + (c.attack || 0), 0);
      const muro = (p) => mons[p].length;
      const risco = (p) => { const n = mons[1 - p].filter((c) => this.isFaceUp(c)).length; const passa = n ? golpe(1 - p) * Math.max(0, n - muro(p)) / n : 0; return passa >= duel.lp[p] ? 2600 : passa * 0.25; };
      score -= risco(me); score += risco(1 - me) * 0.7;
      if (duel.lp[me] < 2500) score -= (2500 - duel.lp[me]) * 0.35;
      if (duel.lp[1 - me] < 2500) score += (2500 - duel.lp[1 - me]) * 0.35;
    }
    return score;
  }
  /** Testa uma resposta numa cópia do duelo e devolve a pontuação quando a ação termina de resolver.
   *  Na cópia o adversário não encadeia nada (a IA não "espia" as cartas baixadas dele).
   *  Com ate='batalha', continua até o fim da fase de batalha (para comparar ataques). */
  simulate(duel, me, response, ate = 'acao') {
    let c;
    try {
      const [copy, prompt] = duel.clone(); c = copy;
      if (!prompt) return this.evaluate(c, me);
      if (response) c.respond(response);
      const helper = new AI({ cardReader: this.read, codesForAnnounce: this.announcePool, profile: this.p, random: this.rand, sim: false, gatilho: this.gatilho });
      const fase0 = c.phase, turno0 = c.turn;
      for (let i = 0; i < 400; i++) {
        const p = i === 0 && !response ? prompt : c.step();
        if (!p) break;
        const ocioso = (p.type === M.SELECT_IDLECMD || p.type === M.SELECT_BATTLECMD) && !p.retry;
        if (ocioso && ate === 'acao') break;
        if (ate === 'turno' && (c.turn !== turno0 || (ocioso && p.player !== me))) {
          // níveis 6 e 7: joga também o contra-ataque dele, só com o que está no campo (sem usar a mão dele)
          if (this.nivel < 6 || c.turn >= turno0 + 2 || (ocioso && p.player === me)) break;
          if (p.type === M.SELECT_IDLECMD && !p.retry) { const bp = p.to_bp && c.phase !== OcgPhase.MAIN2; c.respond({ type: R.SELECT_IDLECMD, action: bp ? IDLE.TO_BP : IDLE.TO_EP, index: null }); continue; }
        }
        if (ocioso && ate === 'batalha' && (p.type === M.SELECT_IDLECMD || c.phase !== fase0 || p.player !== me)) break;
        if (p.player !== me && p.type === M.SELECT_CHAIN) { c.respond({ type: R.SELECT_CHAIN, index: p.forced ? 0 : null }); continue; }
        c.respond(helper.respond(p, c));
      }
      return this.evaluate(c, me);
    } catch { return -Infinity; } finally { try { c?.destroy(); } catch {} }
  }
  best(duel, me, options, ate) {
    let bestOpt = null, bestScore = -Infinity;
    for (const o of options) { const sc = this.simulate(duel, me, o.response, ate); if (sc > bestScore) { bestScore = sc; bestOpt = o; } }
    return { opt: bestOpt, score: bestScore };
  }

  newTurnCheck(duel) {
    if (duel.turn !== this.turnKey) { this.turnKey = duel.turn; this.used.clear(); this.actions = 0; this.simsThisTurn = 0; }
  }
  useCount(key) { return this.used.get(key) || 0; }
  markUse(key) { this.used.set(key, this.useCount(key) + 1); }

  respond(msg, duel) {
    this.newTurnCheck(duel);
    if (msg.retry) return this.fallback(msg, duel);
    const fn = this['on' + msg.type];
    return fn ? fn.call(this, msg, duel) : this.fallback(msg, duel);
  }

  // ---- fase principal ----
  [`on${M.SELECT_IDLECMD}`](m, duel) {
    const me = m.player;
    this.actions = (this.actions || 0) + 1;
    this.pendingAtk = null;
    const main2 = duel.phase === OcgPhase.MAIN2;
    const done = (action) => ({ type: R.SELECT_IDLECMD, action, index: null });
    if (this.actions > 40) return done(m.to_ep ? IDLE.TO_EP : IDLE.TO_BP);
    const pensa = this.sim && this.thinks();

    // 1) ativações e invocações especiais: testa cada uma numa cópia e só faz se melhorar o tabuleiro
    const cands = [];
    m.activates.forEach((a, i) => {
      const key = `a${a.code}:${a.location}:${a.sequence}:${a.description}`;
      if (this.useCount(key) < 2) cands.push({ key, response: { type: R.SELECT_IDLECMD, action: IDLE.SELECT_ACTIVATE, index: i } });
    });
    m.special_summons.forEach((a, i) => cands.push({ key: 'sp' + a.code, response: { type: R.SELECT_IDLECMD, action: IDLE.SELECT_SPECIAL_SUMMON, index: i } }));
    if (cands.length) {
      if (this.sim && !pensa) cands.forEach((c) => this.markUse(c.key)); // IA fraca: deixa passar a chance neste turno
      if (pensa && this.planeja && this.simsThisTurn < this.folego) {
        // planejamento: "faço isto e termino o turno" contra "termino o turno sem isto"
        const base = this.simulate(duel, me, null, 'turno'), lista = cands.slice(0, 8);
        const { opt, score } = this.best(duel, me, lista, 'turno'); this.simsThisTurn += lista.length + 1;
        cands.forEach((c) => this.markUse(c.key));
        if (opt && score > base + 60) { this.markUse(opt.key); return opt.response; }
      } else if (pensa) {
        const base = this.evaluate(duel, me);
        const { opt, score } = this.best(duel, me, cands.slice(0, 8));
        cands.forEach((c) => this.markUse(c.key)); // não reavalia a mesma carta sem mudança
        if (opt && score > base + 1) { this.markUse(opt.key); return opt.response; }
      } else if (!this.sim || this.nivel <= 2) {
        const c = cands.find((x) => x.response.action === IDLE.SELECT_SPECIAL_SUMMON) || null;
        if (c) { this.markUse(c.key); return c.response; }
      }
    }
    // 2) invocação normal ou baixar monstro
    const sum = this.escolherInvocacao(m, duel, me, pensa);
    if (sum) return sum;
    // 3) trocar posição: defesa -> ataque se vence; ataque fraco -> defesa na main 2
    const opp = this.strongestOpp(duel, me);
    const posIdx = m.pos_changes.findIndex((c) => {
      const mine = duel.card(c.controller, c.location, c.sequence, Q);
      if (!mine || this.useCount('pos' + c.sequence) >= 1) return false;
      const atk = mine.attack ?? 0, def = mine.defense ?? 0;
      if (!this.isFaceUp(mine)) return !main2 && atk > opp && atk >= 1500 && atk > def; // Invocar-Virar um monstro forte
      if (!main2 && !this.isAtkPos(mine) && atk > opp && atk >= 1400) return true;
      if (main2 && this.isAtkPos(mine) && atk < opp && def > atk) return true;
      return false;
    });
    if (posIdx >= 0) { this.markUse('pos' + m.pos_changes[posIdx].sequence); return { type: R.SELECT_IDLECMD, action: IDLE.SELECT_POS_CHANGE, index: posIdx }; }
    // 4) baixar armadilhas e magias rápidas (guarda as de jogo rápido para o turno do oponente)
    const setS = m.spell_sets.findIndex((c) => { const t = this.info(c.code).type; return (t & TYPE_TRAP) || (t & TYPE_QUICK); });
    if (setS >= 0) return { type: R.SELECT_IDLECMD, action: IDLE.SELECT_SPELL_SET, index: setS };
    // 5) batalha ou fim
    if (!main2 && m.to_bp && this.monsters(duel, me).some((c) => this.isAtkPos(c) && this.isFaceUp(c))) return done(IDLE.TO_BP);
    return done(m.to_ep ? IDLE.TO_EP : IDLE.TO_BP);
  }

  // escolhe entre invocar (inclusive por tributo) e baixar; nas IAs que pensam, compara numa cópia
  escolherInvocacao(m, duel, me, pensa) {
    if (!m.summons.length && !m.monster_sets.length) return null;
    const meus = this.monsters(duel, me);
    const opp = this.strongestOpp(duel, me);
    const opcoes = [];
    const vistos = new Set();
    m.summons.forEach((c, i) => {
      const inf = this.info(c.code), lv = inf.level || 0, trib = lv >= 7 ? 2 : lv >= 5 ? 1 : 0;
      if (vistos.has('s' + c.code)) return; vistos.add('s' + c.code);
      // tributo: compara com os monstros mais fracos que iriam embora
      const fracos = meus.map((x) => (this.isFaceUp(x) ? Math.max(x.attack || 0, x.defense || 0) : 1200)).sort((a, b) => a - b).slice(0, trib);
      const perda = fracos.reduce((a, b) => a + b, 0);
      if (trib && (fracos.length < trib || inf.attack < perda * 0.9)) return;
      opcoes.push({ key: 's' + i, score: inf.attack - perda * 0.5 + (inf.attack > opp ? 600 : 0), response: { type: R.SELECT_IDLECMD, action: IDLE.SELECT_SUMMON, index: i }, inf });
    });
    m.monster_sets.forEach((c, i) => {
      const inf = this.info(c.code), lv = inf.level || 0;
      if (lv >= 5 || vistos.has('m' + c.code)) return; vistos.add('m' + c.code);
      opcoes.push({ key: 'm' + i, score: inf.defense * 0.8 + (inf.attack <= opp ? 300 : -200), response: { type: R.SELECT_IDLECMD, action: IDLE.SELECT_MONSTER_SET, index: i }, inf, set: true });
    });
    if (!opcoes.length) return null;
    if (pensa && this.nivel >= 3 && opcoes.length > (this.planeja ? 0 : 1) && this.simsThisTurn < this.folego) {
      this.simsThisTurn++;
      opcoes.sort((a, b) => b.score - a.score);
      if (this.planeja) {
        if (this.simsThisTurn < this.folego) {
          // também considera não invocar nada agora
          const n = this.nivel >= 6 ? 7 : 5; this.simsThisTurn += n;
          const { opt, score } = this.best(duel, me, opcoes.slice(0, n), 'turno');
          if (opt && (this.monsters(duel, me).length === 0 || score >= this.simulate(duel, me, { type: R.SELECT_IDLECMD, action: m.to_bp ? IDLE.TO_BP : IDLE.TO_EP, index: null }, 'turno') - 200)) return opt.response;
          if (opt) return null;
        }
      }
      const { opt } = this.best(duel, me, opcoes.slice(0, 5));
      if (opt) return opt.response;
    }
    // heurística: invoca se ganha do maior monstro do oponente, senão baixa o melhor defensor
    const inv = opcoes.filter((o) => !o.set).sort((a, b) => b.inf.attack - a.inf.attack)[0];
    const def = opcoes.filter((o) => o.set).sort((a, b) => b.inf.defense - a.inf.defense)[0];
    if (inv && (inv.inf.attack > opp || (inv.inf.attack >= 1500 && this.rand() < this.p.aggression))) return inv.response;
    if (def) return def.response;
    return inv ? inv.response : null;
  }

  // ---- fase de batalha ----
  [`on${M.SELECT_BATTLECMD}`](m, duel) {
    const me = m.player;
    const opp = this.monsters(duel, 1 - me);
    // sem saída da batalha: há um monstro obrigado a atacar (Gorila Enfurecido e parecidos)
    const fim = !m.to_m2 && !m.to_ep && m.attacks.length ? { type: R.SELECT_BATTLECMD, action: BATTLE.SELECT_BATTLE, index: 0 } : { type: R.SELECT_BATTLECMD, action: m.to_m2 ? BATTLE.TO_M2 : BATTLE.TO_EP, index: null };
    const ataques = m.attacks.map((a, i) => ({ a, i, atk: duel.card(a.controller, a.location, a.sequence, Q)?.attack ?? 0 }));
    // sem monstros do outro lado: ataque direto com todos
    const direto = ataques.find((x) => x.a.can_direct && opp.length === 0);
    if (direto) return { type: R.SELECT_BATTLECMD, action: BATTLE.SELECT_BATTLE, index: direto.i };
    if (this.planeja && this.sim && ataques.length && this.simsThisTurn < this.folego) {
      const ops = [fim, ...ataques.sort((p, q) => q.atk - p.atk).slice(0, 5).map((x) => ({ type: R.SELECT_BATTLECMD, action: BATTLE.SELECT_BATTLE, index: x.i, atk: x.atk }))];
      this.simsThisTurn += ops.length; let melhor = null, nota = -Infinity;
      for (const o of ops) { const { atk, ...resp } = o; this.pendingAtk = atk ?? null; const sc = this.simulate(duel, me, resp, 'turno') + (o === fim ? 0 : 1); if (sc > nota) { nota = sc; melhor = o; } }
      if (melhor === fim) return fim;
      const { atk, ...resp } = melhor; this.pendingAtk = atk; return resp;
    }
    // ataca primeiro com o mais forte que vence alguém (abre caminho para os outros)
    const bons = ataques.filter((x) => opp.some((t) => this.beats(x.atk, t))).sort((p, q) => q.atk - p.atk);
    if (bons.length) {
      const pensa = this.sim && this.nivel >= 4 && this.simsThisTurn < this.folego && this.thinks();
      if (pensa && bons.length > 1) {
        this.simsThisTurn++;
        const { opt } = this.best(duel, me, [fim, ...bons.slice(0, 4).map((x) => ({ response: { type: R.SELECT_BATTLECMD, action: BATTLE.SELECT_BATTLE, index: x.i }, atk: x.atk }))].map((o) => (o.response ? o : { response: o })), 'batalha');
        if (opt && opt.response !== fim) { this.pendingAtk = opt.atk; return opt.response; }
      }
      this.pendingAtk = bons[0].atk;
      return { type: R.SELECT_BATTLECMD, action: BATTLE.SELECT_BATTLE, index: bons[0].i };
    }
    const dir = ataques.find((x) => x.a.can_direct);
    if (dir) return { type: R.SELECT_BATTLECMD, action: BATTLE.SELECT_BATTLE, index: dir.i };
    return fim;
  }

  // ---- correntes ----
  [`on${M.SELECT_CHAIN}`](m, duel) {
    if (!m.selects.length) return { type: R.SELECT_CHAIN, index: null };
    if (m.forced) return { type: R.SELECT_CHAIN, index: 0 };
    const pass = { type: R.SELECT_CHAIN, index: null };
    // efeito de gatilho da própria carta (Serpente Sinistra, Vampiro Senhor...): usa, a não ser que a simulação mostre que piora
    const gat = m.spe_count > 0 ? m.selects.findIndex((c) => c.location !== L.SZONE && this.gatilho(c.code)) : -1;
    if (gat >= 0 && !(this.sim && this.thinks() && this.simsThisTurn <= Math.max(25, this.folego - 10))) return { type: R.SELECT_CHAIN, index: gat };
    if (!this.sim || this.simsThisTurn > Math.max(25, this.folego - 10) || !this.thinks()) return pass;
    this.simsThisTurn++;
    const opts = [{ response: pass }, ...m.selects.slice(0, 4).map((_, i) => ({ response: { type: R.SELECT_CHAIN, index: i } }))];
    const scores = opts.map((o) => this.simulate(duel, m.player, o.response));
    let bi = 0; scores.forEach((sc, i) => { if (sc > scores[bi]) bi = i; });
    if (gat >= 0 && scores[gat + 1] !== undefined && scores[gat + 1] >= scores[0] - 100) return scores[bi] > scores[gat + 1] + 150 && bi > 0 ? opts[bi].response : { type: R.SELECT_CHAIN, index: gat };
    return scores[bi] > scores[0] + 150 ? opts[bi].response : pass;
  }

  // escolhas pequenas: do nível 6 em diante testa cada uma na cópia
  testar(duel, me, respostas) {
    if (!duel || !this.sim || this.nivel < 6 || respostas.length < 2 || this.simsThisTurn > this.folego) return respostas[0];
    this.simsThisTurn += respostas.length;
    const ate = duel.turnPlayer === me ? 'turno' : 'acao';
    let b = respostas[0], n = -Infinity; for (const r of respostas) { const sc = this.simulate(duel, me, r, ate); if (sc > n + 1) { n = sc; b = r; } }
    return b;
  }
  [`on${M.SELECT_EFFECTYN}`](m, duel) { return this.testar(duel, m.player, [true, false].map((yes) => ({ type: R.SELECT_EFFECTYN, yes }))); }
  [`on${M.SELECT_YESNO}`](m, duel) { return this.testar(duel, m.player, [true, false].map((yes) => ({ type: R.SELECT_YESNO, yes }))); }
  [`on${M.SELECT_OPTION}`](m, duel) { return this.testar(duel, m.player, m.options.map((_, index) => ({ type: R.SELECT_OPTION, index })).slice(0, 5)); }

  // valor de uma carta para escolhas
  valor(c, duel) {
    const inf = this.info(c.code);
    if (c.location === L.MZONE && duel) {
      const z = duel.card(c.controller, c.location, c.sequence, Q);
      if (z && this.isFaceUp(z)) return Math.max(z.attack || 0, z.defense || 0) + 200;
      if (z) return 1400;
    }
    if (inf.type & TYPE_MONSTER) return Math.max(inf.attack || 0, (inf.defense || 0) * 0.8) + (inf.level >= 5 ? 200 : 0);
    return 1200; // magias/armadilhas
  }
  // ordem das cartas para uma seleção, conforme o motivo (custo, benefício, destruição...)
  rankCards(list, me, duel) {
    const hint = duel?.selectHint?.player === me ? duel.selectHint.hint : 0;
    return list.map((c, i) => {
      const v = this.valor(c, duel), mine = c.controller === me;
      let score;
      if (hint === H.ATTACKTARGET) score = this.alvoAtaque(c, duel);
      else if (QUER_BOM.has(hint)) score = v;                 // buscar, invocar: o melhor, de quem for
      else if (CUSTO.has(hint)) score = mine ? -v : v;        // pagar com o pior que é meu
      else if (DANO.has(hint)) score = mine ? -v - 5000 : v;  // atingir o melhor do oponente, nunca o meu se der
      else score = mine ? -v : v;                             // padrão antigo
      return { i, score };
    }).sort((a, b) => b.score - a.score).map((x) => x.i);
  }
  // alvo de ataque: destruir o mais valioso que dá para vencer; nunca bater em quem é mais forte
  alvoAtaque(c, duel) {
    const z = duel.card(c.controller, c.location, c.sequence, Q) || c;
    const atk = this.pendingAtk ?? 0;
    if (!this.beats(atk, z)) {
      const t = this.threat(z);
      return -10000 + (t.hidden ? 0 : -(t.attackPos ? t.atk : t.def));
    }
    const t = this.threat(z);
    return (t.hidden ? 1200 : Math.max(t.atk, t.def)) + (t.attackPos ? atk - t.atk : 0) * 0.5;
  }
  [`on${M.SELECT_CARD}`](m, duel) {
    const order = this.rankCards(m.selects, m.player, duel);
    const n = Math.max(1, m.min), padrao = { type: R.SELECT_CARD, indicies: order.slice(0, n) };
    if (n !== 1 || order.length < 2) return padrao;
    return this.testar(duel, m.player, order.slice(0, 5).map((i) => ({ type: R.SELECT_CARD, indicies: [i] })));
  }
  [`on${M.SELECT_TRIBUTE}`](m, duel) {
    const order = m.selects.map((c, i) => ({ i, v: this.valor(c, duel) })).sort((a, b) => a.v - b.v).map((x) => x.i);
    let need = m.min, pick = [];
    for (const i of order) { if (need <= 0) break; pick.push(i); need -= Math.max(1, m.selects[i].release_param & 0xffff); }
    return { type: R.SELECT_TRIBUTE, indicies: pick };
  }
  [`on${M.SELECT_UNSELECT_CARD}`](m, duel) {
    if (m.can_finish && m.unselect_cards.length >= m.min) return { type: R.SELECT_UNSELECT_CARD, index: null };
    if (!m.select_cards.length) return { type: R.SELECT_UNSELECT_CARD, index: null };
    const order = this.rankCards(m.select_cards, m.player, duel);
    return { type: R.SELECT_UNSELECT_CARD, index: order[0] };
  }
  [`on${M.SELECT_SUM}`](m) {
    // menor combinação que o core aceita (testa por quantidade de cartas)
    const n = m.selects.length; let achou = null, passos = 0;
    const tenta = (ini, falta, esc) => { if (achou || ++passos > 60000) return; if (!falta) { if (somaValida(m, esc)) achou = [...esc]; return; } for (let i = ini; i <= n - falta && !achou; i++) { esc.push(i); tenta(i + 1, falta - 1, esc); esc.pop(); } };
    for (let q = 0; q <= n && !achou; q++) tenta(0, q, []);
    return { type: R.SELECT_SUM, indicies: achou || m.selects.map((_, i) => i).slice(0, Math.max(1, m.min)) };
  }
  [`on${M.SELECT_PLACE}`](m) { return { type: R.SELECT_PLACE, places: this.places(m) }; }
  [`on${M.SELECT_DISFIELD}`](m) { return { type: R.SELECT_DISFIELD, places: this.places(m) }; }
  places(m) {
    const out = [];
    const zones = [[0, L.MZONE, m.player, 7], [8, L.SZONE, m.player, 8], [16, L.MZONE, 1 - m.player, 7], [24, L.SZONE, 1 - m.player, 8]];
    for (const [off, loc, player, n] of zones) for (let s = 0; s < Math.min(n, 5); s++) {
      if (out.length >= m.count) return out;
      if (!(m.field_mask & (1 << (off + s)))) out.push({ player, location: loc, sequence: s });
    }
    return out;
  }
  [`on${M.SELECT_POSITION}`](m, duel) {
    const inf = this.info(m.code);
    const opp = duel ? this.strongestOpp(duel, m.player) : 0;
    const ataque = (inf.attack || 0) >= (inf.defense || 0) && ((inf.attack || 0) > opp || (inf.defense || 0) <= (inf.attack || 0) * 0.6 || this.nivel <= 1);
    const prefer = ataque ? [P.FACEUP_ATTACK, P.FACEUP_DEFENSE, P.FACEDOWN_DEFENSE, P.FACEDOWN_ATTACK]
      : [P.FACEUP_DEFENSE, P.FACEDOWN_DEFENSE, P.FACEUP_ATTACK, P.FACEDOWN_ATTACK];
    return { type: R.SELECT_POSITION, position: prefer.find((p) => m.positions & p) };
  }
  [`on${M.SORT_CARD}`]() { return { type: R.SORT_CARD, order: null }; }
  [`on${M.SORT_CHAIN}`]() { return { type: R.SORT_CARD, order: null }; }
  [`on${M.SELECT_COUNTER}`](m) {
    let left = m.count; const counters = m.cards.map((c) => { const k = Math.min(left, c.count); left -= k; return k; });
    return { type: R.SELECT_COUNTER, counters };
  }
  bits(mask, count) { const out = []; for (let b = 0n; b < 64n && out.length < count; b++) if (BigInt(mask) & (1n << b)) out.push(Number(1n << b)); return out; }
  [`on${M.ANNOUNCE_RACE}`](m) { return { type: R.ANNOUNCE_RACE, races: this.bits(m.available, m.count).map(BigInt) }; }
  [`on${M.ANNOUNCE_ATTRIB}`](m) { return { type: R.ANNOUNCE_ATTRIB, attributes: this.bits(m.available, m.count) }; }
  [`on${M.ANNOUNCE_CARD}`](m) {
    for (const code of this.announcePool) { const d = this.read(code); if (d && cardMatchesOpcode(d, m.opcodes)) return { type: R.ANNOUNCE_CARD, card: code }; }
    return { type: R.ANNOUNCE_CARD, card: this.announcePool[0] || 0 };
  }
  [`on${M.ANNOUNCE_NUMBER}`](m) { return { type: R.ANNOUNCE_NUMBER, value: 0 }; }
  [`on${M.ROCK_PAPER_SCISSORS}`]() { return { type: R.ROCK_PAPER_SCISSORS, value: 1 + Math.floor(this.rand() * 3) }; }

  // resposta segura quando o core recusou a anterior
  fallback(m, duel) {
    const r = this.rand;
    switch (m.type) {
      case M.SELECT_IDLECMD: return { type: R.SELECT_IDLECMD, action: m.to_ep ? IDLE.TO_EP : IDLE.TO_BP, index: null };
      case M.SELECT_BATTLECMD: return !m.to_m2 && !m.to_ep && m.attacks.length ? { type: R.SELECT_BATTLECMD, action: BATTLE.SELECT_BATTLE, index: Math.floor(r() * m.attacks.length) } : { type: R.SELECT_BATTLECMD, action: m.to_m2 ? BATTLE.TO_M2 : BATTLE.TO_EP, index: null };
      case M.SELECT_CHAIN: return { type: R.SELECT_CHAIN, index: m.forced ? 0 : null };
      case M.SELECT_CARD: { const idx = m.selects.map((_, i) => i).sort(() => r() - 0.5); return { type: R.SELECT_CARD, indicies: idx.slice(0, Math.max(1, m.min)) }; }
      case M.SELECT_TRIBUTE: { const idx = m.selects.map((_, i) => i).sort(() => r() - 0.5); return { type: R.SELECT_TRIBUTE, indicies: idx.slice(0, Math.max(1, m.min)) }; }
      case M.SELECT_UNSELECT_CARD: return { type: R.SELECT_UNSELECT_CARD, index: m.select_cards.length ? Math.floor(r() * m.select_cards.length) : null };
      case M.SELECT_OPTION: return { type: R.SELECT_OPTION, index: Math.floor(r() * m.options.length) };
      case M.SELECT_EFFECTYN: return { type: R.SELECT_EFFECTYN, yes: r() < 0.5 };
      case M.SELECT_YESNO: return { type: R.SELECT_YESNO, yes: r() < 0.5 };
      case M.ANNOUNCE_NUMBER: return { type: R.ANNOUNCE_NUMBER, value: Math.floor(r() * m.options.length) };
      default: { const fn = this['on' + m.type]; return fn.call(this, { ...m, retry: false }, duel); }
    }
  }
}
