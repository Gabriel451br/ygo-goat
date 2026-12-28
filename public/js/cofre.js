// Leitura e gravação do progresso. O localStorage do celular às vezes aceita uma gravação e volta sozinho para o valor
// antigo (memória cheia, falha do navegador). Por isso a página única (casca.html) guarda a última versão na memória e no
// IndexedDB, e aqui a versão mais nova sempre ganha.
export const SAVE = 'ygo-goat-save-v1';
let casca = null; try { if (parent !== self && parent.YGO?.cofre) casca = parent.YGO; } catch {}
const C = casca ? casca.cofre : { mem: new Map(), falhou: false, copiar() {} };
export const salvoEm = (txt) => { try { return JSON.parse(txt)?.salvo || 0; } catch { return 0; } };
const local = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
function grava(k, v) {
  const f = () => (v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v));
  try { f(); } catch {
    try { for (const x of Object.keys(localStorage)) if (x.startsWith('ygo-sala-')) localStorage.removeItem(x); f(); } catch { C.falhou = true; }
  }
}
export function lerTexto(k) {
  const l = local(k); if (!C.mem.has(k)) return l;
  const m = C.mem.get(k); if (m === l) return l;
  if (k !== SAVE) return C.falhou ? m : l;
  if (m === null) return l; // apagado aqui e gravado de novo por outra janela
  if (l !== null && salvoEm(l) >= salvoEm(m)) return l; // outra janela gravou depois
  C.falhou = true; grava(k, m); return m;
}
export function porTexto(k, v) { C.mem.set(k, v); grava(k, v); if (k === SAVE) C.copiar(v); }
/** O aparelho perdeu alguma gravação desde que o jogo abriu? */
export const aparelhoFalhou = () => C.falhou;
