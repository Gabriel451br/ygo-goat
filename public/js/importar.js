// Importa e exporta decks pelo código YDKE (ydke://principal!extra!side!), usado no YGOPRODeck e no EDOPro, e pelo texto .ydk.
const b64 = (t) => { const s = atob(t.replace(/-/g, '+').replace(/_/g, '/').replace(/\s/g, '')); const o = []; for (let i = 0; i + 3 < s.length; i += 4) o.push((s.charCodeAt(i) | (s.charCodeAt(i + 1) << 8) | (s.charCodeAt(i + 2) << 16) | (s.charCodeAt(i + 3) << 24)) >>> 0); return o; };
/** Texto colado -> { main, extra, side } com as senhas das cartas. Lança um Error com texto para o jogador. */
export function lerCodigo(texto) {
  let t = String(texto || '').trim();
  if (!t) throw new Error('Cole o código do deck.');
  const y = t.match(/[?&]y=([^&\s]+)/); if (y) t = 'ydke://' + decodeURIComponent(y[1]).replace(/^ydke:\/\//, '');
  const k = t.match(/ydke:\/\/([A-Za-z0-9+/=_-]*)!([A-Za-z0-9+/=_-]*)!([A-Za-z0-9+/=_-]*)/);
  if (k) { try { const d = { main: b64(k[1]), extra: b64(k[2]), side: b64(k[3]) }; if (d.main.length + d.extra.length) return d; } catch {} throw new Error('Este código está incompleto. Copie de novo, inteiro.'); }
  if (/ydke:/i.test(t)) throw new Error('Este código está incompleto. Copie de novo, inteiro.');
  if (/^\s*\d{3,9}\s*$/m.test(t)) {
    const d = { main: [], extra: [], side: [] }; let onde = 'main';
    for (const l of t.split(/\r?\n/)) { const x = l.trim().toLowerCase(); if (x.startsWith('#main')) onde = 'main'; else if (x.startsWith('#extra')) onde = 'extra'; else if (x.startsWith('!side')) onde = 'side'; else if (/^\d{3,9}$/.test(x)) d[onde].push(+x); }
    if (d.main.length + d.extra.length) return d;
  }
  if (/ygoprodeck\.com\/deck\//i.test(t)) throw new Error('Este é o link da página. Nela, use a opção de copiar o código YDKE (ou baixe o arquivo .ydk) e cole aqui.');
  throw new Error('Não reconheci este código. Ele começa com ydke://');
}
export const gerarCodigo = (deck, porId) => 'ydke://' + [deck.main, deck.extra].map((l) => btoa(l.map((id) => { const n = porId.get(id)?.senha ?? id; return String.fromCharCode(n & 255, (n >> 8) & 255, (n >> 16) & 255, (n >>> 24) & 255); }).join(''))).join('!') + '!!';

let alias = null;
/** Confere o deck contra o formato GOAT: junta artes alternativas, separa Fusões, corta o que passa da banlist. */
export async function converter(cod, pool) {
  const porSenha = new Map(); for (const c of pool) { porSenha.set(c.id, c); porSenha.set(c.senha, c); }
  const todas = [...cod.main, ...cod.extra];
  if (todas.some((n) => !porSenha.has(n))) alias ??= await fetch('/engine/data/cards_ocg.json').then((r) => r.json()).catch(() => ({}));
  const main = [], extra = [], q = new Map(); let fora = 0, cortadas = 0;
  for (const n of todas) {
    const c = porSenha.get(n) || porSenha.get(alias?.[n]?.[0]); if (!c) { fora++; continue; }
    if ((q.get(c.id) || 0) >= c.limite) { cortadas++; continue; }
    const l = c.subtipos.includes('Fusão') ? extra : main; if (l.length >= (l === extra ? 15 : 60)) { cortadas++; continue; }
    q.set(c.id, (q.get(c.id) || 0) + 1); l.push(c.id);
  }
  return { main, extra, fora, cortadas, side: cod.side.length };
}
