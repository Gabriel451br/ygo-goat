// Abertura de booster: rasgar o pacote, virar carta por carta (a mais rara fica para o fim) e resumo.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const NIVEL = { common: 0, shortprint: 0, rare: 1, super: 2, ultra: 3, secret: 4, prismaticsecret: 4 };
const NOMES = ['Comum', 'Rara', 'Super Rara', 'Ultra Rara', 'Secreta'];

/** p: { nome, arte(largura) -> css, cartas: [{ c, nova, tem }], qtd, img, efeito, lupa, resumo: { antes, depois, total, combina }, preco, moedas }.
 *  Resolve com 'outro', 'cinco' ou 'loja'. As cartas já estão salvas antes de abrir. */
export function abrirBooster(p) {
  return new Promise((ok) => {
    const el = document.createElement('div'); el.id = 'booster'; document.body.append(el);
    const fim = (r) => { el.remove(); ok(r); }, nv = (x) => NIVEL[x.c.raridade] ?? 0, top = Math.max(...p.cartas.map(nv));
    for (const x of p.cartas) { const i = new Image(); i.src = p.img(x.c.id); x.pronta = i.decode().catch(() => {}); }
    rasgar();

    function rasgar() {
      const w = Math.min(216, Math.round((innerHeight * 0.44 * 36) / 62)), h = (w * 62) / 36, a = p.arte(w);
      el.className = 'fase1'; el.innerHTML = `<button class="btn sm bPula">Pular</button><h2>${esc(p.nome)}${p.qtd > 1 ? `<small>${p.qtd} pacotes</small>` : ''}</h2>
        <div class="bPac n${p.qtd > 1 ? 'x' : '1'}" style="width:${w}px;height:${h}px" role="button" tabindex="0" aria-label="Rasgar o pacote">${p.qtd > 1 ? `<i class="px at a2" style="${a}"></i><i class="px at a1" style="${a}"></i>` : ''}<i class="px corpo" style="${a}"></i><i class="px tira" style="${a}"></i><i class="foil"></i><i class="corte"></i><i class="luz"></i></div><p class="bDica">Deslize no topo para rasgar</p>`;
      const pac = el.querySelector('.bPac'); let x0 = null, feito = false; const pr = (k) => pac.style.setProperty('--r', Math.max(0, Math.min(1, k)));
      const abre = async () => { if (feito) return; feito = true; pr(1); p.efeito('rasga'); pac.classList.add('rasgou'); el.style.setProperty('--luz', ['#9fb0ff', '#9fd0ff', '#5fe0ff', '#ffd45a', '#ff8af0'][top]); await espera(calmo() ? 80 : 620); p.qtd > 1 ? destaques() : pilha(p.cartas); };
      pac.onpointerdown = (e) => { x0 = e.clientX; pac.setPointerCapture?.(e.pointerId); }; pac.onpointermove = (e) => { if (x0 === null || feito) return; const k = Math.abs(e.clientX - x0) / (w * 0.75); pr(k); if (k >= 1) abre(); };
      pac.onpointerup = pac.onpointercancel = () => { if (x0 === null) return; x0 = null; if (!feito) abre(); }; pac.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') abre(); };
      el.querySelector('.bPula').onclick = () => { p.efeito('rasga'); resumo(); };
    }
    // vários pacotes: mostra uma a uma só as novas e as raras; o resto vai direto para o resumo
    function destaques() { const l = p.cartas.filter((x) => x.nova || nv(x) > 0).sort((a, b) => nv(a) - nv(b)); const v = new Set(), u = l.filter((x) => !v.has(x.c.id) && v.add(x.c.id)); u.length ? pilha(u.slice(-24)) : resumo(); }

    function pilha(cs) {
      let i = 0, virada = false, ocupado = false;
      el.className = 'fase2'; el.innerHTML = `<button class="btn sm bPula">Ver todas</button><div class="bCont"></div><div class="bPalco"><div class="bRaios"></div><div class="bMonte"></div><div class="bCarta" role="button" tabindex="0"></div></div><div class="bInfo"></div><p class="bDica"></p>`;
      const palco = el.querySelector('.bPalco'), carta = el.querySelector('.bCarta'), info = el.querySelector('.bInfo'), dica = el.querySelector('.bDica'), monte = el.querySelector('.bMonte');
      const pontos = () => (el.querySelector('.bCont').innerHTML = cs.length > 12 ? `${i + 1} de ${cs.length}` : cs.map((x, k) => `<i class="${k < i || (k === i && virada) ? `v r${nv(x)}` : k === i ? 'a' : ''}"></i>`).join(''));
      const nova = () => {
        virada = false; const x = cs[i], n = nv(x), ult = n >= 2; info.innerHTML = ''; palco.className = `bPalco r${n}`; monte.innerHTML = '<i></i>'.repeat(Math.min(3, cs.length - i - 1));
        carta.className = `bCarta chega${ult ? ' tensa' : ''}`; carta.setAttribute('aria-label', 'Virar carta'); carta.innerHTML = `<div class="bG"><div class="bV"></div><div class="bF"><img alt="" src="${p.img(x.c.id)}" draggable="false">${n ? '<i class="holo"></i>' : ''}</div></div>`;
        dica.textContent = ult ? 'Essa é especial… toque para virar' : i ? '' : 'Toque para virar'; if (ult) p.efeito('suspense'); pontos();
      };
      const toca = async () => {
        if (ocupado) return; ocupado = true; const x = cs[i], n = nv(x);
        if (!virada) {
          await Promise.race([x.pronta, espera(1500)]); if (n >= 2 && !calmo()) { carta.classList.add('treme'); await espera(420); }
          virada = true; carta.querySelector('.bF').dataset.lupa = x.c.id; carta.classList.remove('tensa', 'treme'); carta.classList.add('virou'); carta.setAttribute('aria-label', `${x.c.nome_pt || x.c.nome}. Próxima carta`); palco.classList.add('mostra'); p.efeito(n >= 3 ? 'vitoria' : n === 2 ? 'rara' : n ? 'magia' : 'carta'); pontos();
          info.innerHTML = `${n ? `<b class="rr r${n}">${NOMES[n]}</b>` : ''}<strong>${esc(x.c.nome_pt || x.c.nome)}</strong><span>${x.nova ? '<em>NOVA</em>' : `Você já tinha ${x.tem}`}</span>`; dica.textContent = i < cs.length - 1 ? 'Toque para a próxima · segure para ler' : 'Toque para ver o resumo · segure para ler';
          await espera(calmo() ? 60 : n >= 2 ? 520 : 230);
        } else { carta.classList.add('sai'); p.efeito('toque'); await espera(calmo() ? 30 : 170); if (++i >= cs.length) return resumo(); nova(); await espera(60); }
        ocupado = false;
      };
      palco.onclick = toca; info.onclick = toca; dica.onclick = toca; carta.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toca(); } }; el.querySelector('.bPula').onclick = resumo; nova();
    }

    function resumo() {
      const r = p.resumo, novas = p.cartas.filter((x) => x.nova).length, juntas = new Map(); for (const x of p.cartas) { const j = juntas.get(x.c.id); if (j) j.n++; else juntas.set(x.c.id, { ...x, n: 1 }); }
      const l = [...juntas.values()].sort((a, b) => nv(b) - nv(a) || b.nova - a.nova), melhor = l[0];
      el.className = 'fase3'; el.innerHTML = `<div class="bRol"><h2>${esc(p.nome)}</h2><p class="bRes"><b>${novas}</b> ${novas === 1 ? 'carta nova' : 'cartas novas'} em ${p.cartas.length}${nv(melhor) ? ` · melhor: ${esc(melhor.c.nome_pt || melhor.c.nome)}` : ''}</p>
        <div class="bCol"><div class="bBar"><i style="width:${(100 * r.depois) / r.total}%"></i><i class="an" style="width:${(100 * r.antes) / r.total}%"></i></div><span>Coleção ${r.depois} de ${r.total}</span></div>
        <div class="bGrade ${l.length > 12 ? 'mini' : ''}" data-grupo data-livre>${l.map((x, k) => `<button class="bM r${nv(x)}" data-lupa="${x.c.id}" style="--k:${Math.min(k, 20)}" aria-label="Ver ${esc(x.c.nome_pt || x.c.nome)}"><img alt="" src="${p.img(x.c.id)}" draggable="false">${nv(x) ? '<i class="holo"></i>' : ''}${x.nova ? '<em>NOVA</em>' : ''}${x.n > 1 ? `<u>×${x.n}</u>` : ''}${nv(x) ? `<small>${NOMES[nv(x)]}</small>` : ''}</button>`).join('')}</div>
        <p class="bDica">${r.combina ? `${r.combina === 1 ? '1 combina' : `${r.combina} combinam`} com o seu deck. ` : ''}Toque numa carta para ler.</p></div>
        <div class="bAc"><button class="btn" data-r="loja">Voltar à loja</button><button class="btn pri" data-r="outro" ${p.moedas >= p.preco ? '' : 'disabled'}>Abrir outro<small>🪙 ${p.preco}</small></button>${p.moedas >= p.preco * 5 ? `<button class="btn" data-r="cinco">Abrir 5<small>🪙 ${p.preco * 5}</small></button>` : ''}</div><p class="bMo">Você tem 🪙 ${p.moedas}</p>`;
      el.querySelectorAll('[data-r]').forEach((b) => (b.onclick = () => fim(b.dataset.r))); if (novas) p.efeito('moeda');
    }
  });
}
