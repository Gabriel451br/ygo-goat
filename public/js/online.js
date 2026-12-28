// Ponte do duelo online: um navegador (o anfitrião) roda o motor; o outro recebe só o que pode ver.
// As mensagens passam pela sala no banco (funções ygo_msg_*), então dá para recarregar a página e continuar.
import { comToken } from '/js/conta.js';
const pacote = (v) => JSON.parse(JSON.stringify(v, (_, x) => (typeof x === 'bigint' ? { $n: String(x) } : x)));
const abre = (v) => (Array.isArray(v) ? v.map(abre) : v && typeof v === 'object' ? ('$n' in v ? BigInt(v.$n) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, abre(x)]))) : v);
// estados iguais ao anterior não são reenviados
function enxuga(msg, mem) {
  const t = (st) => { const s = JSON.stringify(st); if (s === mem.s) return 0; mem.s = s; return st; };
  if (msg.events) msg.events = msg.events.map((e) => (e.st ? { ...e, st: t(e.st) } : e));
  if (msg.state) msg.state = t(msg.state); return msg;
}
function incha(msg, mem) {
  const t = (st) => (st === 0 ? mem.s : (mem.s = st));
  if (msg.events) for (const e of msg.events) if ('st' in e) e.st = t(e.st);
  if ('state' in msg) msg.state = t(msg.state); return msg;
}
export class Sala {
  constructor(id) { this.id = id; this.desde = 0; this.fila = []; this.memE = {}; this.memR = {}; this.aoReceber = () => {}; this.aoEstado = () => {}; this.rapido = true; this.vivo = true; }
  async ver() { return comToken('sala_ver', { p_sala: this.id }); }
  enviar(msg) { this.fila.push(enxuga(pacote(msg), this.memE)); this.soltar(); }
  async soltar() {
    if (this.enviando) return; this.enviando = true;
    while (this.fila.length) {
      const lote = []; let t = 0; while (this.fila.length && lote.length < 40 && (t += JSON.stringify(this.fila[0]).length) < 150000) lote.push(this.fila.shift());
      if (!lote.length) lote.push(this.fila.shift());
      for (let k = 0; ; k++) { try { await comToken('msg_enviar', { p_sala: this.id, p_dados: lote }); break; } catch (e) { if (k > 40) { this.aoEstado({ erro: e.message }); break; } this.aoEstado({ erro: 'Reconectando…' }); await new Promise((r) => setTimeout(r, 1500)); } }
    }
    this.enviando = false;
  }
  async ouvir() {
    let primeira = true;
    while (this.vivo) {
      try {
        const d = await comToken('msg_ler', { p_sala: this.id, p_desde: this.desde });
        const msgs = []; for (const m of d.msgs) { this.desde = m.id; for (const x of m.d) msgs.push(abre(incha(x, this.memR))); }
        this.aoEstado(d);
        msgs.forEach((m, i) => this.aoReceber(m, primeira && msgs.length > 6 && i < msgs.length - 1));
        if (d.msgs.length === 60) continue; // ainda há histórico para ler
        primeira = false; if (d.estado === 'fim') break;
      } catch (e) { this.aoEstado({ erro: e.message }); if (/sessão|sala/i.test(e.message)) break; }
      await new Promise((r) => setTimeout(r, this.rapido ? 800 : 2200));
    }
  }
  fim(vencedor) { return comToken('sala_fim', { p_sala: this.id, p_vencedor: vencedor }); }
}
/** Imita um Worker para quem está visitando a sala: recebe as mensagens do anfitrião e devolve as respostas. */
export function motorRemoto(sala) {
  const w = { onmessage: null, postMessage: (d) => { if (d.type !== 'start') sala.enviar({ ...d, remoto: true, ...(d.type === 'desistir' ? { quem: 1 } : {}) }); } };
  sala.aoReceber = (m, pular) => w.onmessage?.({ data: pular ? { ...m, pular: true } : m });
  return w;
}
/** Liga o worker real à sala e guarda as entradas para refazer o duelo se a página recarregar. */
export function ligarAnfitriao(sala, worker) {
  const K = 'ygo-sala-' + sala.id, hist = (() => { try { return JSON.parse(localStorage.getItem(K) || '[]'); } catch { return []; } })();
  try { for (const x of Object.keys(localStorage)) if (x.startsWith('ygo-sala-') && x !== K) localStorage.removeItem(x); } catch {}
  const real = worker.postMessage.bind(worker);
  const passar = (d) => { if (['start', 'respond', 'chainMode', 'desistir'].includes(d.type)) { if (d.type === 'start') hist.length = 0; hist.push(pacote(d)); try { localStorage.setItem(K, JSON.stringify(hist)); } catch {} } real(d); };
  sala.aoReceber = (d) => { if (['respond', 'chainMode', 'desistir'].includes(d.type)) passar({ ...d, remoto: true, ...(d.type === 'desistir' ? { quem: 1 } : {}) }); };
  return { postMessage: passar, refazer: () => { if (!hist.some((h) => h.type === 'start')) return false; real({ type: 'refazer', hist: abre(hist) }); return true; }, esquecer: () => { try { localStorage.removeItem(K); } catch {} } };
}
