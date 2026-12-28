// Busca, filtros e ordem das cartas: usados pelo construtor de decks e pela coleção.
import { faixaRar, NOME_RAR } from '/js/economia.js';
import { icone } from '/js/icones.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const norm = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const ehExtra = (c) => c.subtipos.includes('Fusão');
export const nomeDe = (c) => c.nome_pt || c.nome;
export const F0 = () => ({ q: '', texto: false, cat: [], attr: [], raca: [], niv: [], classe: [], sub: [], rar: [], lim: [], atk: ['', ''], def: ['', ''], posso: false, combina: false, todas: false, ordem: 'tipo' });
export const ORDENS = [['tipo', 'Tipo e nível'], ['atk', 'Maior ATK'], ['def', 'Maior DEF'], ['nivel', 'Maior nível'], ['nivelm', 'Menor nível'], ['nome', 'Nome'], ['rar', 'Raridade'], ['qtd', 'Mais cópias']];
const ATRIBUTOS = ['LUZ', 'TREVAS', 'TERRA', 'ÁGUA', 'FOGO', 'VENTO'];
const CLASSES = ['Normal', 'Efeito', 'Flip', 'Ritual', 'União', 'Toon', 'Espírito'], SUBS = ['Normal', 'Rápida', 'Contínua', 'Equipamento', 'Campo', 'Ritual', 'Marcador'];
export const NOME_LIM = { 0: 'Proibida', 1: 'Limitada (1)', 2: 'Semilimitada (2)', 3: 'Livre (3)' };
const LISTAS = ['cat', 'attr', 'raca', 'niv', 'classe', 'sub', 'rar', 'lim'];

export const T = { Monstro: 0, Magia: 1, Armadilha: 2 };
export const ordemPadrao = (A, B) => (T[A.tipo] - T[B.tipo]) || (ehExtra(A) - ehExtra(B)) || ((B.nivel || 0) - (A.nivel || 0)) || ((B.atk || 0) - (A.atk || 0)) || nomeDe(A).localeCompare(nomeDe(B));

const txt = new Map();
const textos = (c) => { let t = txt.get(c.id); if (!t) txt.set(c.id, (t = { nome: norm(c.nome + ' ' + (c.nome_pt || '')), corpo: norm((c.texto_pt || '') + ' ' + c.texto), bruto: (c.texto_pt || '') + ' ' + c.texto })); return t; };

// ---------- o que combina com o deck ----------
/** Tira do deck os tipos e o atributo mais usados, e os nomes citados, para achar cartas que conversam com ele. */
export function perfil(deck, porId) {
  const r = new Map(), a = new Map(), ids = new Set([...deck.main, ...deck.extra]); let n = 0;
  for (const id of deck.main) { const c = porId.get(id); if (c?.tipo !== 'Monstro') continue; n++; r.set(c.raca, (r.get(c.raca) || 0) + 1); a.set(c.atributo, (a.get(c.atributo) || 0) + 1); }
  const top = (m, min, q) => [...m].filter(([, x]) => x >= 3 && x / n >= min).sort((x, y) => y[1] - x[1]).slice(0, q).map(([k]) => k);
  const cs = [...ids].map((id) => porId.get(id)).filter(Boolean);
  return { racas: top(r, 0.18, 2), attrs: top(a, 0.45, 1), nomes: cs.flatMap((c) => [c.nome, c.nome_pt]).filter((x) => x && x.length > 5).map(norm), corpo: cs.map((c) => textos(c).corpo).join(' | ') };
}
export function sinergia(c, p) {
  let s = 0; const t = textos(c);
  if (c.tipo === 'Monstro') { if (p.racas.includes(c.raca)) s += 3; if (p.attrs.includes(c.atributo)) s += 1; }
  for (const r of p.racas) if (new RegExp(`(^|[^a-z-])${norm(r)}([^a-z-]|$)`).test(t.corpo)) s += 3;
  for (const a of p.attrs) if (t.bruto.includes(a)) s += 3;
  if (p.nomes.some((n) => t.corpo.includes(n) && !t.nome.includes(n))) s += 5;
  if ([c.nome, c.nome_pt].some((n) => n && n.length > 5 && p.corpo.includes(norm(n)))) s += 5;
  return s;
}

/** Aplica o filtro. ctx: { porId, colecao, noDeck (Map), deck }. */
export function filtrar(f, ids, ctx) {
  const termos = norm(f.q).split(/\s+/).filter(Boolean), num = (v) => (v === '' || v == null ? null : +v);
  const [a0, a1] = f.atk.map(num), [d0, d1] = f.def.map(num);
  const deMonstro = f.attr.length || f.raca.length || f.niv.length || f.classe.length || a0 != null || a1 != null || d0 != null || d1 != null;
  const p = f.combina && ctx.deck ? perfil(ctx.deck, ctx.porId) : null, pts = new Map();
  const l = ids.map((id) => ctx.porId.get(id)).filter((c) => {
    if (!c) return false;
    if (f.cat.length && !f.cat.includes(ehExtra(c) ? 'Extra' : c.tipo)) return false;
    if (c.tipo === 'Monstro') {
      if (!deMonstro && f.sub.length) return false;
      if (f.attr.length && !f.attr.includes(c.atributo)) return false;
      if (f.raca.length && !f.raca.includes(c.raca)) return false;
      if (f.niv.length && !f.niv.includes(Math.min(c.nivel, 9))) return false;
      if (f.classe.length && !f.classe.some((x) => c.subtipos.includes(x))) return false;
      if ((a0 != null && !(c.atk >= a0)) || (a1 != null && !(c.atk <= a1)) || (d0 != null && !(c.def >= d0)) || (d1 != null && !(c.def <= d1))) return false;
    } else {
      if (deMonstro && !f.sub.length) return false;
      if (f.sub.length && !f.sub.some((x) => (x === 'Normal' ? !c.subtipos.length || c.subtipos.includes('Normal') : c.subtipos.includes(x)))) return false;
    }
    if (f.rar.length && !f.rar.includes(faixaRar(c))) return false;
    if (f.lim.length && !f.lim.includes(c.limite)) return false;
    if (f.posso && (ctx.noDeck?.get(c.id) || 0) >= Math.min(c.limite, ctx.colecao[c.id] || 0)) return false;
    if (termos.length) { const t = textos(c), alvo = f.texto ? t.nome + ' ' + t.corpo : t.nome; if (!termos.every((x) => alvo.includes(x))) return false; }
    if (p) { const s = sinergia(c, p); if (s < 3) return false; pts.set(c.id, s); }
    return true;
  });
  const chave = { atk: (c) => -(c.atk ?? -1), def: (c) => -(c.def ?? -1), nivel: (c) => -(c.nivel ?? -1), nivelm: (c) => c.nivel ?? 99, rar: (c) => -faixaRar(c), qtd: (c) => -(ctx.colecao[c.id] || 0) }[f.ordem];
  const cmp = f.ordem === 'nome' ? (A, B) => nomeDe(A).localeCompare(nomeDe(B)) : chave ? (A, B) => chave(A) - chave(B) || ordemPadrao(A, B) : p ? (A, B) => pts.get(B.id) - pts.get(A.id) || ordemPadrao(A, B) : ordemPadrao;
  return l.sort(cmp).map((c) => c.id);
}

export const quantos = (f) => LISTAS.reduce((n, k) => n + f[k].length, 0) + (f.atk.join('') !== '') + (f.def.join('') !== '') + f.posso + f.combina + f.todas + f.texto;
export function limpar(f) { const { q, ordem } = f; Object.assign(f, F0(), { q, ordem }); }
const alterna = (f, k, v) => { if (typeof f[k] === 'boolean') { f[k] = !f[k]; return; } const i = f[k].indexOf(v); i >= 0 ? f[k].splice(i, 1) : f[k].push(v); };

/** Etiquetas dos filtros ligados que não aparecem nos atalhos. */
function etiquetas(f, rapidos) {
  const tem = new Set(rapidos.map(([k, v]) => k + v)), out = [];
  const nome = { niv: (v) => (v === 9 ? 'Nível 9+' : `Nível ${v}`), rar: (v) => NOME_RAR[v], lim: (v) => NOME_LIM[v] };
  for (const k of LISTAS) for (const v of f[k]) if (!tem.has(k + v)) out.push([k, v, nome[k]?.(v) ?? v]);
  for (const [k, n] of [['atk', 'ATK'], ['def', 'DEF']]) if (f[k].join('') !== '') out.push([k, '', `${n} ${f[k][0] || 0}${f[k][1] ? ' a ' + f[k][1] : '+'}`]);
  for (const [k, n] of [['texto', 'Busca no texto'], ['todas', 'Também as que não tenho'], ['posso', 'Posso pôr'], ['combina', 'Combina com o deck']]) if (f[k] && !tem.has(k + '')) out.push([k, '', n]);
  return out;
}

/** Barra com busca, botão de filtros, ordem e atalhos. mudou() roda a cada alteração. */
export function barra(el, f, { rapidos, mudou, abrirFiltros, pre = '', dica = 'Buscar carta', fechar = null }) {
  el.innerHTML = `<div class="bq"><label class="busca">${icone('busca')}<input type="search" id="${pre}q" placeholder="${dica}" value="${esc(f.q)}" aria-label="${dica}" autocomplete="off" enterkeyhint="search"></label>
    <button class="btn ic" id="${pre}bFiltro" aria-label="Filtros">${icone('filtro')}<b class="num" hidden></b></button>
    <span class="btn ic">${icone('ordem')}<select id="${pre}bOrdem" aria-label="Ordenar por">${ORDENS.map(([v, t]) => `<option value="${v}" ${v === f.ordem ? 'selected' : ''}>${t}</option>`).join('')}</select></span>${fechar ? '<button class="btn ic" data-fb aria-label="Fechar filtro do deck">✕</button>' : ''}</div><div class="rapidos"></div>`;
  el.querySelector('[data-fb]')?.addEventListener('click', () => fechar());
  const chips = () => {
    const n = quantos(f), b = el.querySelector('.num'); b.hidden = !n; b.textContent = n;
    const r = el.querySelector('.rapidos'), x = r.scrollLeft;
    r.innerHTML = etiquetas(f, rapidos).map(([k, v, t]) => `<button class="ch on" data-k="${k}" data-v="${esc(v)}" data-tira="1" aria-label="Tirar filtro ${esc(t)}">${esc(t)} ✕</button>`).join('') + rapidos.map(([k, v, t]) => { const on = typeof f[k] === 'boolean' ? f[k] : f[k].includes(v); return `<button class="ch ${on ? 'on' : ''}" data-k="${k}" data-v="${esc(v)}" aria-pressed="${on}">${esc(t)}</button>`; }).join('') + (n ? '<button class="ch limpa" data-k="*">Limpar</button>' : '');
    r.scrollLeft = x;
  };
  el.querySelector('.rapidos').onclick = (e) => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k, v = b.dataset.v; if (k === '*') limpar(f); else if (k === 'atk' || k === 'def') f[k] = ['', '']; else alterna(f, k, /^\d+$/.test(v) ? +v : v); chips(); mudou(); };
  const I = (n) => el.querySelector(`#${pre}${n}`); let t; I('q').oninput = (e) => { f.q = e.target.value; clearTimeout(t); t = setTimeout(mudou, 110); };
  I('q').onkeydown = (e) => { if (e.key === 'Enter') e.target.blur(); };
  I('bOrdem').onchange = (e) => { f.ordem = e.target.value; mudou(); };
  I('bFiltro').onclick = () => abrirFiltros(() => { chips(); mudou(); });
  chips();
}

/** Conteúdo da folha de filtros. contar() devolve quantas cartas o filtro atual mostra. */
export function painelFiltros(f, { racas, contar, comDeck, mudou, abrir, fechar, titulo = 'Filtros', soMinhas = false }) {
  const g = (t, k, vs) => `<fieldset><legend>${t}</legend><div class="chs">${vs.map((v) => { const [x, n] = Array.isArray(v) ? v : [v, v]; return `<button type="button" class="ch ${f[k].includes(x) ? 'on' : ''}" data-k="${k}" data-v="${esc(x)}" aria-pressed="${f[k].includes(x)}">${esc(n)}</button>`; }).join('')}</div></fieldset>`;
  const liga = (k, t, d) => `<button type="button" class="liga ${f[k] ? 'on' : ''}" data-k="${k}" data-v="" aria-pressed="${f[k]}"><span><b>${t}</b><small>${d}</small></span><i></i></button>`;
  const faixa = (k, n) => `<fieldset><legend>${n}</legend><div class="faixa"><input class="campo" type="number" inputmode="numeric" min="0" step="100" placeholder="mín." aria-label="${n} mínimo" data-fx="${k}" data-i="0" value="${esc(f[k][0])}"><span>até</span><input class="campo" type="number" inputmode="numeric" min="0" step="100" placeholder="máx." aria-label="${n} máximo" data-fx="${k}" data-i="1" value="${esc(f[k][1])}"></div></fieldset>`;
  abrir(`<div class="fpan"><h3>${titulo}</h3>
    ${comDeck ? liga('posso', 'Só as que ainda posso pôr', 'Esconde o que já está no máximo no deck') + liga('combina', 'Combina com meu deck', 'Mesmo tipo de monstro, ou cartas que citam o que você usa') : ''}
    ${soMinhas ? '' : liga('todas', 'Mostrar também as que não tenho', 'Veja o preço e compre direto daqui')}${liga('texto', 'Buscar também no efeito', 'A busca procura no texto da carta')}
    ${g('Tipo de carta', 'cat', [['Monstro', 'Monstro'], ['Magia', 'Magia'], ['Armadilha', 'Armadilha'], ['Extra', 'Fusão (extra)']])}
    ${g('Nível', 'niv', [1, 2, 3, 4, 5, 6, 7, 8, [9, '9+']])}${g('Atributo', 'attr', ATRIBUTOS)}${faixa('atk', 'ATK')}${faixa('def', 'DEF')}
    ${g('Tipo de monstro', 'raca', racas)}${g('Categoria do monstro', 'classe', CLASSES)}${g('Magia e armadilha', 'sub', SUBS)}
    ${g('Raridade', 'rar', NOME_RAR.map((n, i) => [i, n]))}${g('Banlist', 'lim', [3, 2, 1, 0].map((n) => [n, NOME_LIM[n]]))}</div>
    <div class="fpe"><button class="btn" id="fLimpa">Limpar</button><button class="btn pri" id="fVer"></button></div>`, () => {
    const p = document.getElementById('panel'), conta = () => { const n = contar(); p.querySelector('#fVer').textContent = n === 1 ? 'Ver 1 carta' : `Ver ${n} cartas`; };
    p.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { const v = b.dataset.v; alterna(f, b.dataset.k, /^\d+$/.test(v) ? +v : v); const on = b.classList.toggle('on'); b.setAttribute('aria-pressed', on); conta(); mudou(); }));
    p.querySelectorAll('[data-fx]').forEach((i) => (i.oninput = () => { f[i.dataset.fx][+i.dataset.i] = i.value; conta(); mudou(); }));
    p.querySelector('#fLimpa').onclick = () => { limpar(f); mudou(); painelFiltros(f, { racas, contar, comDeck, mudou, abrir, fechar, titulo, soMinhas }); };
    p.querySelector('#fVer').onclick = fechar; conta();
  });
}

/** Grade com imagens preguiçosas: desenha aos poucos conforme a rolagem. */
export function grade(el, ids, celula, raiz = null) {
  el._io?.disconnect(); el.innerHTML = ''; let i = 0; const fim = document.createElement('i'); fim.className = 'fimG';
  const mais = () => { const t = document.createElement('template'); t.innerHTML = ids.slice(i, i + 90).map(celula).join(''); i += 90; el.insertBefore(t.content, fim.parentNode === el ? fim : null); if (i >= ids.length) { el._io?.disconnect(); fim.remove(); } };
  el.appendChild(fim); el._io = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && mais(), { root: raiz, rootMargin: '600px' }); mais(); if (i < ids.length) el._io.observe(fim);
}
