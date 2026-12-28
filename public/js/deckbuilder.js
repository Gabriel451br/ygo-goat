// Construtor de decks: deck em cima, coleção embaixo (lado a lado em tela larga), carta escolhida na faixa do rodapé.
import { validar, contar, usarDeck, novoDeck, apagarDeck, MAX_DECKS } from '/js/save.js';
import { valor, preco, faixaRar } from '/js/economia.js';
import { gerarCodigo } from '/js/importar.js';
import { setsDaLoja } from '/js/historia-dados.js';
import { icone } from '/js/icones.js';
import { F0, barra, painelFiltros, filtrar, quantos, grade, ordemPadrao, ehExtra, nomeDe, perfil, sinergia, norm } from '/js/filtros.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const RAPIDOS = [['posso', '', 'Posso pôr'], ['combina', '', 'Combina'], ['cat', 'Monstro', 'Monstros'], ['cat', 'Magia', 'Magias'], ['cat', 'Armadilha', 'Armadilhas'], ['cat', 'Extra', 'Fusões']];
const RAPIDOS_DECK = [['cat', 'Monstro', 'Monstros'], ['cat', 'Magia', 'Magias'], ['cat', 'Armadilha', 'Armadilhas'], ['cat', 'Extra', 'Fusões'], ['classe', 'Efeito', 'Com efeito'], ['classe', 'Normal', 'Sem efeito']];
export const infoCarta = (c) => (c.tipo === 'Monstro' ? `Nív. ${c.nivel} · ${c.raca} · ${c.atributo} · ${c.atk}/${c.def}` : c.tipo + (c.subtipos.length ? ' · ' + c.subtipos.join(' ') : ''));

export function criarDeckbuilder({ pool, porId, racas, getSave, salvar, abrir, fechar, toast, img, ficha, faltantes, completar, importar, efeito }) {
  const $ = (id) => document.getElementById(id), carta = (id) => porId.get(id), f = F0();
  let fD = F0(), fdAberto = false; // filtro das cartas que estão no deck
  const fdLigado = () => quantos(fD) > 0 || fD.q.trim() !== '';
  const doDeckFiltradas = () => filtrar(fD, [...noDeck.keys()], { porId, colecao: Object.fromEntries(noDeck), noDeck, deck: deck() });
  let vista = 'meio', sel = null, desfazer = [], doDeck = null, noDeck = new Map(), comprar = null;
  try { vista = localStorage.getItem('ygo-goat-vista') || 'meio'; } catch {}
  const deck = () => getSave().deck, tem = (id) => getSave().colecao[id] || 0, usa = (id) => noDeck.get(id) || 0, max = (id) => Math.min(carta(id).limite, tem(id));
  const reconta = () => (noDeck = contar([...deck().main, ...deck().extra]));
  const precoDe = (id) => preco(carta(id), setsDaLoja(getSave().historia));

  // ---------- mudanças no deck ----------
  function guardar() { desfazer.push({ d: deck(), main: [...deck().main], extra: [...deck().extra] }); if (desfazer.length > 60) desfazer.shift(); }
  function muda(id, q) {
    const c = carta(id), l = ehExtra(c) ? deck().extra : deck().main;
    if (q > 0) {
      if (usa(id) >= max(id)) { efeito('erro'); toast(!tem(id) ? 'Você ainda não tem esta carta.' : c.limite === 0 ? 'Carta proibida na banlist.' : usa(id) >= c.limite ? `A banlist permite ${c.limite} no deck.` : `Você só tem ${tem(id)}.`); return false; }
      if (l.length >= (ehExtra(c) ? 15 : 60)) { efeito('erro'); toast(ehExtra(c) ? 'O deck extra já tem 15 cartas.' : 'O deck já tem 60 cartas.'); return false; }
      guardar(); l.push(id);
    } else { const i = l.lastIndexOf(id); if (i < 0) return false; guardar(); l.splice(i, 1); }
    efeito(q > 0 ? 'carta' : 'toque'); salvar(); reconta(); pintaDeck(q > 0 ? id : null); pintaSelos(id); faixa(); return true;
  }
  function volta() { const u = desfazer.pop(); if (!u || u.d !== deck()) { desfazer = []; pintaDeck(); return; } deck().main = u.main; deck().extra = u.extra; salvar(); reconta(); pintaDeck(); pintaSelos(); faixa(); }

  // ---------- pedaços da tela ----------
  const selo = (id) => { const c = carta(id), t = tem(id), u = usa(id); return !t ? `<b class="q falta">🪙${precoDe(id)}</b>` : c.limite === 0 ? '<b class="q falta">Proibida</b>' : `<b class="q ${u ? 'usa' : ''}">${u}/${max(id)}</b>`; };
  const cel = (id, extra, cls = '') => `<button class="cc ${cls} ${id === sel ? 'sel' : ''}" data-id="${id}" aria-label="${esc(nomeDe(carta(id)))}"><span>${esc(nomeDe(carta(id)))}</span><img alt="" loading="lazy" decoding="async" src="${img(id)}">${extra}</button>`;
  const celCol = (id) => cel(id, `${selo(id)}${carta(id).limite < 3 && carta(id).limite > 0 ? `<i class="lim">${carta(id).limite}</i>` : ''}`, !tem(id) || carta(id).limite === 0 ? 'nao' : usa(id) >= max(id) ? 'cheia' : '');
  const grupos = () => { const g = { Monstros: [], Magias: [], Armadilhas: [], Extra: [] }; for (const c of doDeckFiltradas().map(carta)) g[ehExtra(c) ? 'Extra' : { Monstro: 'Monstros', Magia: 'Magias', Armadilha: 'Armadilhas' }[c.tipo]].push(c.id); return g; };
  const soma = (ids) => ids.reduce((n, id) => n + usa(id), 0);

  function pintaDeck(nova) {
    const todos = [...noDeck.keys()].map(carta).filter(Boolean), qt = (t) => todos.reduce((s, c) => s + (!ehExtra(c) && c.tipo === t ? usa(c.id) : 0), 0);
    const d = deck(), g = grupos(), n = d.main.length, erros = validar(d, getSave().colecao, porId), falta = faltantes(d).qt, w = (x) => (100 * x) / 60;
    $('dbNome').textContent = d.nome; const st = $('dbStatus'); st.className = erros.length ? 'ruim' : 'bom';
    st.textContent = n < 40 ? `${n} de 40 · ${n === 39 ? 'falta 1' : 'faltam ' + (40 - n)}` : n > 60 ? `${n} cartas · máximo 60` : falta ? `${n} cartas · ${falta === 1 ? '1 você não tem' : falta + ' você não tem'}` : erros.length ? `${n} cartas · ver problemas` : `${n} cartas · pronto para duelar`;
    $('dbBarra').innerHTML = `<i class="mo" style="width:${w(qt('Monstro'))}%"></i><i class="ma" style="width:${w(qt('Magia'))}%"></i><i class="ar" style="width:${w(qt('Armadilha'))}%"></i><u></u>`;
    $('dbVolta').disabled = !desfazer.length || desfazer.at(-1).d !== d;
    const el = $('dbDeck'), y = el.scrollTop, mostra = Object.values(g).reduce((s, l) => s + soma(l), 0), tot = n + d.extra.length;
    $('dbFilD').textContent = fdLigado() ? `${mostra} de ${tot} ✕` : 'Filtrar deck'; $('dbFilD').classList.toggle('on', fdLigado());
    el.innerHTML = (fdLigado() && tot && !mostra ? `<p class="fdRes">Nenhuma carta do deck com esses filtros. <button class="lk" id="fdLimpa">Limpar</button></p>` : '') + (falta ? `<button class="btn sm aviso" id="faltas">Conseguir as ${falta} cartas que faltam</button>` : '') + (Object.entries(g).filter(([, l]) => l.length).map(([t, l]) => `<h3 class="${t}">${t} <b>${soma(l)}</b></h3><div class="gc">${l.map((id) => cel(id, `${usa(id) > 1 ? `<b class="q usa">×${usa(id)}</b>` : ''}${usa(id) > tem(id) ? `<i class="fal">falta ${usa(id) - tem(id)}</i>` : ''}`, (usa(id) > tem(id) ? 'nao ' : '') + (id === nova ? 'pop' : ''))).join('')}</div>`).join('')
      || (tot ? '' : `<div class="vazio"><p>Este deck está vazio.</p><p class="muted">Toque numa carta da coleção e depois em +, ou deixe o jogo montar uma base para você ajustar.</p><button class="btn pri" id="vzAuto">Completar automático</button></div>`));
    el.scrollTop = y; $('faltas')?.addEventListener('click', completar); $('vzAuto')?.addEventListener('click', automatico); $('fdLimpa')?.addEventListener('click', () => { fD = F0(); pintaBarraDeck(); pintaDeck(); });
  }
  function pintaSelos(id) {
    for (const b of document.querySelectorAll(id ? `#dbCol [data-id="${id}"]` : '#dbCol [data-id]')) { const i = +b.dataset.id, q = b.querySelector('.q'); q.outerHTML = selo(i); b.classList.toggle('cheia', tem(i) > 0 && carta(i).limite > 0 && usa(i) >= max(i)); b.classList.toggle('nao', !tem(i) || carta(i).limite === 0); }
  }
  const listaAtual = () => filtrar(f, f.todas ? pool.map((c) => c.id) : Object.keys(getSave().colecao).map(Number), { porId, colecao: getSave().colecao, noDeck, deck: deck() });
  function pintaCol() {
    const ids = listaAtual(); $('dbConta').textContent = ids.length === 1 ? '1 carta' : `${ids.length} cartas`;
    const el = $('dbCol'); el.scrollTop = 0; grade($('dbGrade'), ids, celCol, el);
    if (!ids.length) $('dbGrade').innerHTML = `<div class="vazio"><p>Nenhuma carta com esses filtros.</p>${f.todas ? '' : '<button class="btn sm" id="vzTodas">Procurar entre as que não tenho</button>'}</div>`;
    $('vzTodas')?.addEventListener('click', () => { f.todas = true; pintaBarra(); pintaCol(); });
  }
  function pintaBarra() { barra($('dbBusca'), f, { rapidos: RAPIDOS, mudou: pintaCol, abrirFiltros: (mudou) => painelFiltros(f, { racas, contar: () => listaAtual().length, comDeck: true, mudou, abrir, fechar }) }); }
  /** Barra de busca e filtros das cartas do deck (separada da coleção). */
  function pintaBarraDeck() {
    const el = $('dbBuscaD'), ab = fdAberto || vista === 'deck'; el.hidden = !ab; $('dbFilD').hidden = ab; document.querySelector('.db').classList.toggle('filtraD', ab); if (!ab) { el.innerHTML = ''; return; }
    const muda2 = () => { $('dbDeck').scrollTop = 0; pintaDeck(); };
    barra(el, fD, { pre: 'd', dica: 'Buscar no deck', rapidos: RAPIDOS_DECK, mudou: muda2, fechar: vista === 'deck' ? null : () => { fdAberto = false; fD = F0(); pintaBarraDeck(); pintaDeck(); }, abrirFiltros: (mudou) => painelFiltros(fD, { racas: racas.filter((r) => [...noDeck.keys()].some((id) => carta(id)?.raca === r)), contar: () => soma(doDeckFiltradas()), comDeck: false, soMinhas: true, titulo: 'Filtrar o deck', mudou, abrir, fechar }) });
  }
  function escolher(id) { sel = id; comprar = null; document.querySelectorAll('.db .cc.sel').forEach((b) => b.classList.remove('sel')); if (id) document.querySelectorAll(`.db .cc[data-id="${id}"]`).forEach((b) => b.classList.add('sel')); faixa(); }
  function faixa() {
    const el = $('dbFaixa'); el.hidden = !sel; if (!sel) return; const c = carta(sel), t = tem(sel), u = usa(sel), p = t < c.limite ? precoDe(sel) : 0;
    el.innerHTML = `<button class="fcC" id="fxVer" aria-label="Ver ${esc(nomeDe(c))}"><img alt="" src="${img(sel)}"><span><b>${esc(nomeDe(c))}</b><small>${esc(infoCarta(c))}</small><small class="ver">Ver carta</small></span></button>
      ${t || u ? `<div class="fcQ"><button class="btn" id="fxMenos" ${u ? '' : 'disabled'} aria-label="Tirar uma">−</button><span><b>${u}</b><small>de ${max(sel)}</small></span><button class="btn pri" id="fxMais" ${u < max(sel) ? '' : 'disabled'} aria-label="Pôr mais uma">+</button></div>` : p ? `<button class="btn pri" id="fxCompra" ${(getSave().moedas || 0) >= p ? '' : 'disabled'}>${comprar === sel ? 'Confirmar' : 'Comprar'}<small>🪙 ${p}</small></button>` : '<small class="muted">Proibida</small>'}`;
    $('fxVer').onclick = () => ver(sel); $('fxMenos')?.addEventListener('click', () => muda(sel, -1)); $('fxMais')?.addEventListener('click', () => muda(sel, 1));
    $('fxCompra')?.addEventListener('click', () => { if (comprar !== sel) { comprar = sel; faixa(); return; } const s = getSave(); if ((s.moedas || 0) < p) return; s.moedas -= p; s.colecao[sel] = tem(sel) + 1; comprar = null; salvar(); efeito('moeda'); toast(`Comprada! Você tem 🪙 ${s.moedas}.`); pintaDeck(); pintaSelos(sel); faixa(); });
  }
  function ver(id) {
    ficha(id, `<div class="fcQ grande"><button class="btn" id="fiMenos" aria-label="Tirar uma">−</button><span><b id="fiN"></b><small>no deck</small></span><button class="btn pri" id="fiMais" aria-label="Pôr mais uma">+</button></div>${usa(id) ? '<div class="opts"><button class="btn" id="fiCapa">Usar como capa do deck</button></div>' : ''}`, () => {
      const at = () => { $('fiN').textContent = `${usa(id)} de ${max(id)}`; $('fiMenos').disabled = !usa(id); $('fiMais').disabled = usa(id) >= max(id); }; at();
      $('fiMenos').onclick = () => { muda(id, -1); at(); }; $('fiMais').onclick = () => { muda(id, 1); at(); };
      $('fiCapa')?.addEventListener('click', () => { deck().capa = id; salvar(); fechar(); toast('Capa do deck trocada.'); });
    });
  }

  // toque escolhe, tocar de novo põe ou tira, segurar abre a carta
  function gestos(el, naMao) {
    let t = 0, longo = false, x = 0, y = 0; const solta = () => clearTimeout(t);
    el.addEventListener('pointerdown', (e) => { const b = e.target.closest('.cc'); longo = false; if (!b) return; x = e.clientX; y = e.clientY; clearTimeout(t); t = setTimeout(() => { longo = true; escolher(+b.dataset.id); ver(+b.dataset.id); }, 430); });
    el.addEventListener('pointermove', (e) => { if (Math.hypot(e.clientX - x, e.clientY - y) > 9) solta(); }); el.addEventListener('pointerup', solta); el.addEventListener('pointercancel', solta); el.addEventListener('contextmenu', (e) => e.target.closest('.cc') && e.preventDefault());
    el.addEventListener('click', (e) => { const b = e.target.closest('.cc'); if (!b) return; if (longo) { longo = false; return; } const id = +b.dataset.id; if (id !== sel) return escolher(id); if (tem(id) || naMao) muda(id, naMao ? -1 : 1); if (naMao && !usa(id)) escolher(null); });
  }

  // ---------- meus decks ----------
  const capaDe = (d) => (d.capa && [...d.main, ...d.extra].includes(d.capa) ? d.capa : [...new Set(d.main)].map(carta).filter((c) => c?.tipo === 'Monstro').sort((a, b) => faixaRar(b) * 600 + b.atk - faixaRar(a) * 600 - a.atk)[0]?.id);
  function trocar(i) { usarDeck(getSave(), i); salvar(); desfazer = []; fD = F0(); fdAberto = false; escolher(null); reconta(); fechar(); tela(); }
  function meusDecks() {
    const s = getSave(), cheio = s.decks.length >= MAX_DECKS;
    abrir(`<h3>Meus decks <small class="muted">${s.decks.length} de ${MAX_DECKS}</small></h3><div class="mds">${s.decks.map((d, i) => { const e = validar(d, s.colecao, porId).length, c = capaDe(d); return `<div class="md ${i === s.deckAtivo ? 'on' : ''}"><button class="mdU" data-deck="${i}"><span class="mdC" ${c ? `style="background-image:url('${img(c)}')"` : ''}></span><span><b>${esc(d.nome)}</b><small>${d.main.length} cartas${d.extra.length ? ` + ${d.extra.length}` : ''} · <em class="${e ? 'ruim' : 'bom'}">${e ? 'incompleto' : 'pronto'}</em></small>${i === s.deckAtivo ? '<small class="uso">Em uso</small>' : ''}</span></button><button class="btn ic" data-op="${i}" aria-label="Opções de ${esc(d.nome)}">${icone('mais')}</button></div>`; }).join('')}</div>
      <div class="dois"><button class="btn" id="novoDeck" ${cheio ? 'disabled' : ''}>Novo deck</button><button class="btn" id="impDeck">Importar código</button></div>${cheio ? '<p class="muted">Apague um deck para criar outro.</p>' : ''}`, () => {
      document.querySelectorAll('[data-deck]').forEach((b) => (b.onclick = () => trocar(+b.dataset.deck))); document.querySelectorAll('[data-op]').forEach((b) => (b.onclick = () => opcoes(+b.dataset.op)));
      $('novoDeck').onclick = () => { novoDeck(s, `Deck ${s.decks.length + 1}`, false); trocar(s.decks.length - 1); toast('Deck novo criado. Toque no nome para renomear.'); }; $('impDeck').onclick = () => importar();
    });
  }
  function opcoes(i) {
    const s = getSave(), d = s.decks[i];
    abrir(`<h3>${esc(d.nome)}</h3><label class="muted">Nome<input class="campo" id="nomeDeck" maxlength="24" value="${esc(d.nome)}"></label>
      <div class="opts"><button class="btn pri" id="odNome">Salvar nome</button><button class="btn" id="odCopia" ${s.decks.length >= MAX_DECKS ? 'disabled' : ''}>Duplicar deck</button><button class="btn" id="odCod">Copiar código (ydke)</button>${s.decks.length > 1 ? '<button class="btn per" id="odApaga">Apagar deck</button>' : ''}<button class="btn" id="odX">Voltar</button></div>`, () => {
      $('odX').onclick = meusDecks;
      $('odNome').onclick = () => { d.nome = $('nomeDeck').value.trim() || d.nome; salvar(); pintaDeck(); meusDecks(); };
      $('odCopia').onclick = () => { usarDeck(s, i); novoDeck(s, `${d.nome} (cópia)`.slice(0, 24), true); if (d.capa) s.deck.capa = d.capa; trocar(s.decks.length - 1); toast('Cópia criada e em uso.'); };
      $('odCod').onclick = async () => { const c = gerarCodigo(d, porId); try { await navigator.clipboard.writeText(c); toast('Código copiado.'); } catch { abrir(`<h3>Código do deck</h3><textarea class="campo" rows="5" readonly>${esc(c)}</textarea><div class="opts"><button class="btn pri" id="cdX">Voltar</button></div>`, () => ($('cdX').onclick = () => opcoes(i))); } };
      $('odApaga')?.addEventListener('click', () => abrir(`<h3>Apagar “${esc(d.nome)}”?</h3><p>As cartas continuam na sua coleção; só a lista do deck é apagada.</p><div class="opts"><button class="btn per" id="odSim">Apagar deck</button><button class="btn pri" id="odNao">Cancelar</button></div>`, () => { $('odSim').onclick = () => { apagarDeck(s, i); salvar(); desfazer = []; escolher(null); reconta(); tela(); meusDecks(); }; $('odNao').onclick = () => opcoes(i); }));
    });
  }

  // ---------- análise ----------
  const naoSai = (N, k, n) => { let p = 1; for (let i = 0; i < n; i++) p *= Math.max(0, N - k - i) / (N - i); return p; };
  function analise() {
    const d = deck(), cs = d.main.map(carta).filter(Boolean), ms = cs.filter((c) => c.tipo === 'Monstro'), N = cs.length, erros = validar(d, getSave().colecao, porId);
    const cont = (l, k) => [...l.reduce((m, c) => m.set(k(c), (m.get(k(c)) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1]);
    const niv = Array.from({ length: 8 }, (_, i) => ms.filter((c) => (i === 7 ? c.nivel >= 8 : c.nivel === i + 1)).length), mx = Math.max(1, ...niv);
    const linhas = (l, tot) => l.slice(0, 6).map(([k, n]) => `<div class="lb"><span>${esc(k)}</span><div class="barra jade"><i style="width:${(100 * n) / tot}%"></i></div><b>${n}</b></div>`).join('');
    const baixos = ms.filter((c) => c.nivel <= 4).length, tributo = ms.length - baixos, pc = (k) => (N >= 5 ? Math.round(100 * (1 - naoSai(N, k, 5))) : 0), dicas = [];
    if (N >= 40) { if (baixos < 12) dicas.push('Poucos monstros de nível 4 ou menos: a mão pode travar.'); if (tributo > 8) dicas.push(`${tributo} monstros pedem tributo. Até 6 costuma fluir melhor.`); if (ms.length > 28) dicas.push('Muitos monstros e pouco apoio de magias e armadilhas.'); if (N > 45) dicas.push('Quanto mais perto de 40 cartas, mais vezes você compra as melhores.'); }
    abrir(`<h3>Análise do deck</h3>${erros.length ? `<div class="cx erro"><b>Para poder duelar</b>${erros.map((e) => `<p>${esc(e)}</p>`).join('')}</div>` : ''}${dicas.length ? `<div class="cx"><b>Dicas</b>${dicas.map((e) => `<p>${e}</p>`).join('')}</div>` : !erros.length ? '<div class="cx"><b>Boa proporção de cartas.</b></div>' : ''}
      ${ms.length ? `<h4>Níveis dos monstros</h4><div class="curva" role="img" aria-label="${niv.map((n, i) => `nível ${i + 1}: ${n}`).join(', ')}">${niv.map((n, i) => `<div><b>${n || ''}</b><i style="height:${(74 * n) / mx}px"></i><small>${i === 7 ? '8+' : i + 1}</small></div>`).join('')}</div>
      <div class="tres"><div><b>${Math.round(ms.reduce((a, c) => a + Math.max(0, c.atk), 0) / ms.length)}</b><small>ATK médio</small></div><div><b>${pc(baixos)}%</b><small>abrir com monstro sem tributo</small></div><div><b>${pc(N - ms.length)}%</b><small>abrir com magia ou armadilha</small></div></div>
      <h4>Tipos</h4>${linhas(cont(ms, (c) => c.raca), ms.length)}<h4>Atributos</h4>${linhas(cont(ms, (c) => c.atributo), ms.length)}` : '<p class="muted">Ponha monstros no deck para ver os números.</p>'}
      <div class="dois"><button class="btn" id="anMao" ${N < 5 ? 'disabled' : ''}>Testar mão inicial</button><button class="btn pri" id="anX">Fechar</button></div>`, () => { $('anX').onclick = fechar; $('anMao').onclick = maoTeste; });
  }
  function maoTeste() {
    const m = [...deck().main]; if (m.length < 5) { toast('Ponha pelo menos 5 cartas no deck.'); return; }
    for (let i = m.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [m[i], m[j]] = [m[j], m[i]]; } let n = 5;
    const d = () => abrir(`<h3>Mão de teste</h3><p class="muted" style="margin:0 0 10px">5 cartas iniciais${n > 5 ? ` + ${n - 5} ${n === 6 ? 'compra' : 'compras'}` : ''}. Toque para ler.</p><div class="gc maoT">${m.slice(0, n).map((id, i) => cel(id, '', i >= 5 && i === n - 1 ? 'pop' : '')).join('')}</div><div class="dois"><button class="btn" id="mtC" ${n >= m.length ? 'disabled' : ''}>Comprar 1</button><button class="btn" id="mtN">Outra mão</button></div><div class="opts"><button class="btn pri" id="mtX">Fechar</button></div>`, () => {
      $('mtC').onclick = () => { n++; efeito('compra'); d(); }; $('mtN').onclick = maoTeste; $('mtX').onclick = fechar; document.querySelectorAll('.maoT .cc').forEach((b) => (b.onclick = () => ficha(+b.dataset.id, '', null, d)));
    }); efeito('compra'); d();
  }

  // ---------- completar automático ----------
  /** Preenche até 40 com o que o jogador tem: 22 monstros (até 5 de tributo) e 18 magias/armadilhas, puxando para o tema do deck. */
  function automatico() {
    const d = deck(), falta = 40 - d.main.length; if (falta <= 0) { toast('O deck já tem 40 cartas.'); return; }
    let p = perfil(d, porId); const meus = Object.keys(getSave().colecao).map((k) => carta(+k)).filter((c) => c && !ehExtra(c) && c.limite > 0);
    if (!p.racas.length && d.main.length < 8) { const r = new Map(); for (const c of meus) if (c.tipo === 'Monstro' && c.nivel <= 4 && c.atk >= 1200) r.set(c.raca, (r.get(c.raca) || 0) + c.atk * Math.min(3, tem(c.id))); const top = [...r].sort((a, b) => b[1] - a[1])[0]; if (top) p = { ...p, racas: [top[0]] }; }
    const pontos = (c) => {
      const s = Math.min(12, sinergia(c, p)), t = norm(c.texto_pt || c.texto);
      if (c.subtipos.includes('Ritual') || c.subtipos.includes('Toon') || c.subtipos.includes('União')) return -1;
      if (c.tipo === 'Monstro') return c.atk / 100 + (c.subtipos.includes('Efeito') ? 3 : 0) + s * 0.9 - (c.nivel > 6 ? 9 : c.nivel > 4 ? 5 : 0);
      return valor(c) / 90 + s * 0.8 + (/destrua|compre/.test(t) ? 4 : 0) - (/fusao|toon|ritual/.test(t) ? 9 : 0) - (c.subtipos.includes('Equipamento') ? 2 : 0) - (c.subtipos.includes('Campo') && !s ? 9 : 0);
    };
    const eM = (c) => c.tipo === 'Monstro', cs = d.main.map(carta); let m = cs.filter(eM).length, tr = cs.filter((c) => eM(c) && c.nivel > 4).length, novas = 0; guardar();
    const fila = meus.map((c) => [c, pontos(c)]).filter(([, x]) => x > 0).sort((a, b) => b[1] - a[1]);
    const poe = (ok) => { for (const [c] of fila) { let q = max(c.id) - d.main.filter((x) => x === c.id).length; while (q-- > 0 && d.main.length < 40 && ok(c)) { d.main.push(c.id); novas++; if (eM(c)) { m++; if (c.nivel > 4) tr++; } } } };
    poe((c) => eM(c) && m < 22 && (c.nivel <= 4 || tr < 5)); poe((c) => !eM(c)); poe((c) => eM(c) && c.nivel <= 4); poe(() => true);
    if (!novas) desfazer.pop(); salvar(); reconta(); efeito('compra'); pintaDeck(); pintaSelos(); faixa(); toast(novas ? `${novas} cartas adicionadas. Dá para desfazer.` : 'Você não tem mais cartas para pôr.');
  }
  function ferramentas() {
    abrir(`<h3>Ferramentas</h3><div class="opts"><button class="btn" id="feAuto">Completar automático até 40</button><button class="btn" id="feMao">Testar mão inicial</button><button class="btn" id="feAn">Análise do deck</button><button class="btn" id="feCod">Nome, cópia, código e apagar</button><button class="btn per" id="feLimpa" ${deck().main.length + deck().extra.length ? '' : 'disabled'}>Esvaziar deck</button><button class="btn pri" id="feX">Fechar</button></div>`, () => {
      $('feAuto').onclick = () => { fechar(); automatico(); }; $('feMao').onclick = maoTeste; $('feAn').onclick = analise; $('feCod').onclick = () => opcoes(getSave().deckAtivo); $('feX').onclick = fechar;
      $('feLimpa').onclick = () => { guardar(); deck().main = []; deck().extra = []; salvar(); reconta(); fechar(); pintaDeck(); pintaSelos(); faixa(); toast('Deck esvaziado. Dá para desfazer.'); };
    });
  }

  // ---------- tela ----------
  function tela() {
    if (doDeck !== deck()) { desfazer = []; doDeck = deck(); } reconta();
    $('main').innerHTML = `<div class="db" data-vista="${vista}"><header class="dbT"><button class="dbN" id="dbDecks" aria-label="Meus decks"><b id="dbNome"></b><small id="dbStatus"></small></button>
        <button class="btn ic" id="dbVolta" aria-label="Desfazer">${icone('desfaz')}</button><button class="btn ic" id="dbAn" aria-label="Análise do deck">${icone('grafico')}</button><button class="btn ic" id="dbFe" aria-label="Ferramentas">${icone('mais')}</button><div class="dbB" id="dbBarra"></div></header>
      <div class="dbDW"><div class="dbBuscaD" id="dbBuscaD" hidden></div><section class="dbDeck" id="dbDeck" aria-label="Cartas do deck"></section><button class="ch dbFilD" id="dbFilD">Filtrar deck</button></div>
      <div class="dbM"><span id="dbConta"></span><div class="vis" role="group" aria-label="Tamanho da tela">${[['deck', 'Deck'], ['meio', 'Dividido'], ['cartas', 'Cartas']].map(([v, t]) => `<button data-vis="${v}" class="${v === vista ? 'on' : ''}">${t}</button>`).join('')}</div></div>
      <section class="dbCol" id="dbCol" aria-label="Sua coleção"><div class="dbBusca" id="dbBusca"></div><div class="gc" id="dbGrade"></div></section><footer class="dbF" id="dbFaixa" hidden></footer></div>`;
    pintaDeck(); pintaBarraDeck(); pintaBarra(); pintaCol(); faixa(); $('dbFilD').onclick = () => { fdAberto = true; pintaBarraDeck(); $('dq')?.focus({ preventScroll: true }); }; gestos($('dbDeck'), true); gestos($('dbCol'), false);
    $('dbDecks').onclick = meusDecks; $('dbVolta').onclick = volta; $('dbAn').onclick = analise; $('dbFe').onclick = ferramentas;
    document.querySelectorAll('[data-vis]').forEach((b) => (b.onclick = () => { vista = b.dataset.vis; try { localStorage.setItem('ygo-goat-vista', vista); } catch {} document.querySelector('.db').dataset.vista = vista; if (fdLigado()) fdAberto = true; pintaBarraDeck(); pintaDeck(); document.querySelectorAll('[data-vis]').forEach((x) => x.classList.toggle('on', x === b)); }));
  }
  return { tela, meusDecks };
}
