// Conta do jogador e save na nuvem (Supabase, funções ygo_*). O localStorage continua sendo o save de trabalho;
// a nuvem recebe uma cópia pouco depois de cada mudança e é consultada ao abrir o jogo.
const URL_ = 'https://aaeznbaskwjpkrdisyxr.supabase.co/rest/v1/rpc/';
const CHAVE = 'sb_publishable_iNqEoAj5kCZye0HGzdMykQ_Vf43ctDz'; // chave pública: só chama as funções liberadas
const K = 'ygo-goat-conta', SAVE = 'ygo-goat-save-v1', NOVO = 'ygo-goat-novo';
const ler = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const por = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };

/** Identifica este aparelho no save, para saber se a cópia da nuvem saiu daqui mesmo. */
export const aparelho = () => { let d = ler('ygo-disp'); if (!d) por('ygo-disp', (d = Math.random().toString(36).slice(2, 10))); return d; };
const daqui = (d, local) => !!(d && local && d.disp && d.disp === aparelho() && (d.salvo || 0) <= (local.salvo || 0));

export class ErroConta extends Error {}
export async function rpc(nome, args = {}, extra = {}) {
  let r;
  try { r = await fetch((globalThis.YGO_RPC || URL_) + 'ygo_' + nome, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CHAVE }, body: JSON.stringify(args), ...extra }); }
  catch { throw new ErroConta('Sem conexão com o servidor.'); }
  const t = await r.text(); let d = null; try { d = t ? JSON.parse(t) : null; } catch {}
  if (!r.ok) {
    if (d?.message === 'SESSAO') { const c = conta(); if (c) por(K, { ...c, expirou: true }); throw new ErroConta('Sua sessão expirou. Entre de novo.'); }
    throw new ErroConta(d?.message === 'SALA' ? 'Você não está nesta sala.' : 'O servidor não respondeu como esperado.');
  }
  if (d && d.erro) throw new ErroConta(d.erro);
  return d;
}
export const conta = () => ler(K);                       // { token, usuario, versao, sujo }
export const logado = () => { const c = conta(); return !!(c && c.token && !c.expirou); };
export const comToken = (nome, args = {}, extra) => rpc(nome, { p_token: conta()?.token || '', ...args }, extra);

async function guardar(d) { por(K, { token: d.token, usuario: d.usuario, versao: 0, sujo: false }); }
const resumo = (s) => ({ nome: s?.historia?.nome || 'Duelista', xp: s?.xp || 0, moedas: s?.moedas || 0, duelos: s?.duelos || 0 });

/** Depois de entrar: junta o save deste aparelho com o da conta. Devolve 'ok' ou { conflito, local, nuvem, usar(qual) }. */
async function juntar() {
  const d = await comToken('save_ler'), local = ler(SAVE), c = conta();
  const usarNuvem = () => { por(SAVE, d.dados); por(NOVO, null); por(K, { ...conta(), versao: d.versao, sujo: false }); };
  const usarLocal = async () => { por(K, { ...conta(), versao: d.versao, sujo: true }); await enviar(true); };
  if (!d.versao) { if (local) await usarLocal(); return 'ok'; }
  if (daqui(d.dados, local)) { por(K, { ...conta(), versao: d.versao, conflito: false, sujo: local.salvo !== d.dados.salvo }); enviar(); return 'ok'; }
  if (!local || JSON.stringify(local) === JSON.stringify(d.dados)) { usarNuvem(); return 'ok'; }
  if (local.contaDe === c.usuario && (local.salvo || 0) <= (d.dados.salvo || 0)) { usarNuvem(); return 'ok'; }
  return { conflito: true, local: resumo(local), nuvem: resumo(d.dados), usar: async (q) => (q === 'nuvem' ? usarNuvem() : usarLocal()) };
}
export async function entrar(usuario, senha) { await guardar(await rpc('entrar', { p_usuario: usuario, p_senha: senha })); return juntar(); }
export async function criarConta(usuario, nome, senha) { const d = await rpc('criar_conta', { p_usuario: usuario, p_nome: nome, p_senha: senha }); await guardar(d); await juntar(); return d.recuperacao; }
export async function recuperar(usuario, codigo, senha) { const d = await rpc('recuperar', { p_usuario: usuario, p_codigo: codigo, p_senha: senha }); await guardar(d); return { codigo: d.recuperacao, junta: await juntar() }; }
/** Sai da conta. O save fica guardado na nuvem e sai deste aparelho. */
export async function sair() {
  if (logado()) { if (conta().sujo && !(await enviar(true))) throw new ErroConta('Não deu para salvar na nuvem agora. Tente de novo com internet para não perder progresso.'); try { await comToken('sair'); } catch {} }
  por(K, null); por(SAVE, null); por(NOVO, null);
}

// ---------- sincronização ----------
let timer = null, enviando = null, avisar = () => {};
export const aoMudar = (f) => { avisar = f; };
/** Chamado por save.js a cada gravação local. */
export function marcarSujo() {
  const c = conta(); if (!c?.token || c.expirou) return;
  if (!c.sujo) por(K, { ...c, sujo: true });
  clearTimeout(timer); timer = setTimeout(() => enviar(), 2500);
}
export async function enviar(forcar = false) {
  if (enviando) await enviando;
  const c = conta(), dados = ler(SAVE); if (!c?.token || c.expirou || !dados || !c.sujo) return true;
  enviando = (async () => {
    avisar('enviando');
    try {
      const grava = (base) => { const corpo = { p_dados: dados, p_base: base, p_forcar: forcar }; return comToken('save_gravar', corpo, JSON.stringify(corpo).length < 60000 ? { keepalive: true } : {}); };
      let d = await grava(c.versao || 0);
      // versão diferente, mas gravada por este mesmo aparelho (a resposta anterior se perdeu ao trocar de tela): segue em frente
      if (d.conflito) { const n = await comToken('save_ler'); if (daqui(n.dados, dados)) d = await grava(n.versao); }
      if (d.conflito) { por(K, { ...conta(), sujo: true, conflito: true }); avisar('conflito'); return false; }
      const falta = ler(SAVE)?.salvo !== dados.salvo; // mudou de novo enquanto enviava
      por(K, { ...conta(), versao: d.versao, conflito: false, sujo: falta }); if (falta) { clearTimeout(timer); timer = setTimeout(() => enviar(), 1500); } avisar('ok'); return true;
    } catch { por(K, { ...(conta() || c), sujo: true }); avisar('erro'); return false; }
  })();
  const r = await enviando; enviando = null; return r;
}
/** Ao abrir o jogo: baixa o save se outro aparelho gravou depois. Devolve true se o save local mudou, ou um conflito para resolver. */
export async function puxar() {
  if (!logado()) return false;
  const rapido = (p) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new ErroConta('demorou')), 3500))]);
  let v, d; try { v = await rapido(comToken('save_ler', { p_so_versao: true })); if (v.versao === (conta()?.versao || 0)) { if (conta()?.sujo) enviar(); return false; } d = v.versao ? await rapido(comToken('save_ler')) : v; } catch { return false; }
  // lê o save local só agora: o jogador pode ter mexido enquanto a resposta vinha
  const c = conta(), local = ler(SAVE); if (!c) return false;
  if (daqui(d.dados, local)) { const sujo = c.sujo || d.dados.salvo !== local.salvo; por(K, { ...c, versao: d.versao, conflito: false, sujo }); if (sujo) enviar(); return false; }
  if (d.versao && !c.sujo) { por(SAVE, d.dados); por(K, { ...c, versao: d.versao, conflito: false }); return true; }
  const j = await juntar(); return j === 'ok' ? true : j;
}
if (typeof addEventListener === 'function' && typeof document !== 'undefined') {
  const solta = () => { if (conta()?.sujo) enviar(); };
  addEventListener('pagehide', solta); document.addEventListener('visibilitychange', () => { if (document.hidden) solta(); });
  if (conta()?.sujo && !conta().conflito) timer = setTimeout(() => enviar(), 1500);
}
