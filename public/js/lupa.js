// Lupa: lê qualquer carta em qualquer tela, por cima de tudo, sem fechar o que está atrás.
// Marque a carta com data-lupa="id". Formas de abrir:
//  - segurar o dedo na carta (sempre funciona);
//  - tocar, quando a carta (ou um elemento em volta) tem data-livre, isto é, o toque não faz outra coisa;
//  - tocar no canto com a lupinha, dentro de um elemento com a classe "comlupa" (cartas em que o toque escolhe algo).
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function criarLupa({ dados, efeito = () => {}, acoes }) {
  const el = document.createElement('div'); el.id = 'lupa'; el.tabIndex = -1; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Carta'); document.body.append(el);
  let lista = [], pos = 0, antes = null, engolir = 0, aoFechar = null;
  const aberta = () => el.classList.contains('on');
  function fechar() { if (!aberta()) return; el.classList.remove('on'); el.innerHTML = ''; antes?.focus?.({ preventScroll: true }); const f = aoFechar; aoFechar = null; f?.(); }
  function desenha(lado = 0) {
    const it = lista[pos], d = dados(it.id); if (!d) return fechar();
    const mais = it.extra || acoes?.(it.id, it.el) || {}, n = lista.length;
    el.innerHTML = `<div class="lpC ${lado > 0 ? 'dir' : lado < 0 ? 'esq' : ''}"><div class="lpI">${d.arte || `<img alt="" src="${d.img}" draggable="false">`}</div>
      <div class="lpT"><h3>${esc(d.nome)}</h3>${d.sub && d.sub !== d.nome ? `<p class="lpS">${esc(d.sub)}</p>` : ''}<div class="lpM">${d.selos.filter(Boolean).map((s) => `<span>${esc(s)}</span>`).join('')}</div>${it.nota ? `<p class="lpN">${esc(it.nota)}</p>` : ''}
      <div class="lpX">${esc(d.texto) || 'Sem efeito.'}</div>${d.rodape ? `<p class="lpS">${d.rodape}</p>` : ''}${mais.html || ''}</div></div>
      <div class="lpB">${n > 1 ? `<button class="btn ic" data-lp="-1" aria-label="Carta anterior" ${pos ? '' : 'disabled'}>‹</button><span>${pos + 1} de ${n}</span><button class="btn ic" data-lp="1" aria-label="Próxima carta" ${pos < n - 1 ? '' : 'disabled'}>›</button>` : ''}<button class="btn pri" id="fecharCarta">Fechar</button></div>`;
    el.querySelector('#fecharCarta').onclick = fechar; el.querySelectorAll('[data-lp]').forEach((b) => (b.onclick = () => vai(+b.dataset.lp))); mais.liga?.(el);
  }
  const vai = (k) => { if (pos + k < 0 || pos + k >= lista.length) return; pos += k; efeito('carta'); desenha(k); };
  /** itens: id, ou lista de { id, nota, extra: { html, liga }, el }. */
  function abrir(itens, i = 0, depois = null) {
    lista = (Array.isArray(itens) ? itens : [itens]).map((x) => (typeof x === 'object' ? x : { id: x })).filter((x) => dados(x.id)); if (!lista.length) return false;
    pos = Math.min(i, lista.length - 1); if (!aberta()) antes = document.activeElement; aoFechar = depois; efeito('carta'); desenha(); el.classList.add('on'); el.focus({ preventScroll: true }); return true;
  }
  /** Abre a carta de um elemento; as vizinhas do mesmo grupo entram nas setas. */
  function doElemento(c) {
    const g = c.closest('[data-grupo]') || c.closest('.panel') || null, vistos = new Set(), l = [];
    for (const x of g ? g.querySelectorAll('[data-lupa]') : [c]) { const id = +x.dataset.lupa; if (!id || (vistos.has(id) && x !== c)) continue; if (vistos.has(id)) l.splice(l.findIndex((y) => y.id === id), 1); vistos.add(id); l.push({ id, el: x, nota: x.dataset.nota }); }
    return abrir(l, Math.max(0, l.findIndex((x) => x.el === c)));
  }

  // ---------- gestos ----------
  let t = 0, x0 = 0, y0 = 0; const solta = () => clearTimeout(t);
  const alvo = (e) => { const c = e.target.closest?.('[data-lupa]'); return c && +c.dataset.lupa && !el.contains(c) ? c : null; };
  document.addEventListener('pointerdown', (e) => { solta(); engolir = 0; const c = alvo(e); if (!c || e.button > 0) return; x0 = e.clientX; y0 = e.clientY; t = setTimeout(() => { if (doElemento(c)) engolir = 1; }, 400); }, true);
  document.addEventListener('pointermove', (e) => { if (Math.hypot(e.clientX - x0, e.clientY - y0) > 10) solta(); }, { capture: true, passive: true });
  for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, () => { solta(); if (engolir) setTimeout(() => (engolir = 0), 350); }, true);
  document.addEventListener('scroll', solta, true);
  document.addEventListener('contextmenu', (e) => { if (alvo(e)) e.preventDefault(); });
  document.addEventListener('click', (e) => {
    if (engolir) { engolir = 0; e.preventDefault(); e.stopPropagation(); return; } // soltou o dedo depois de segurar
    const c = alvo(e); if (!c) return; let abre = !!c.closest('[data-livre]');
    if (!abre && c.closest('.comlupa')) { const r = c.getBoundingClientRect(), z = Math.min(34, r.width * 0.55); abre = e.clientX > r.right - z && e.clientY > r.bottom - z; }
    if (abre && doElemento(c)) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  // na lupa: tocar fora fecha, arrastar para o lado troca de carta
  let ax = null, ay = 0; el.addEventListener('pointerdown', (e) => { ax = e.clientX; ay = e.clientY; });
  el.addEventListener('pointerup', (e) => { if (ax === null) return; const dx = e.clientX - ax, dy = e.clientY - ay; ax = null; if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) vai(dx < 0 ? 1 : -1); });
  el.addEventListener('click', (e) => { if (e.target === el || e.target.classList.contains('lpC')) fechar(); });
  addEventListener('keydown', (e) => { if (!aberta()) return; if (e.key === 'Escape') { e.stopPropagation(); fechar(); } else if (e.key === 'ArrowRight') vai(1); else if (e.key === 'ArrowLeft') vai(-1); }, true);
  return { abrir, fechar, aberta, doElemento };
}

const LIM = ['Proibida', 'Limite 1', 'Limite 2', '']; 
/** Transforma a carta do banco no que a lupa mostra. */
export function dadosCarta(c, { img, raridade, save, extra } = {}) {
  if (!c) return null; const m = c.tipo === 'Monstro', tem = save?.colecao?.[c.id] || 0, usam = (save?.decks || []).filter((d) => d.main.includes(c.id) || d.extra.includes(c.id)).map((d) => d.nome);
  return { img, nome: c.nome_pt || c.nome, sub: c.nome_pt ? c.nome : '', texto: c.texto_pt || c.texto,
    selos: [...(m ? [`Nível ${c.nivel}`, c.atributo, c.raca, c.subtipos.filter((s) => s !== 'Normal').join(' · '), `ATK ${c.atk}`, `DEF ${c.def}`] : [c.tipo + (c.subtipos.length ? ' ' + c.subtipos.join(' ') : '')]), LIM[c.limite]],
    rodape: [raridade && c.set ? `${esc(raridade)} · ${esc(c.set)}` : '', save ? `Você tem <b>${tem}</b>${usam.length ? ` · no deck ${esc(usam.join(', '))}` : ''}` : '', extra || ''].filter(Boolean).join('<br>') };
}
