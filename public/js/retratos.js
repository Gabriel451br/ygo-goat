// Retratos dos personagens: quadros de 64 px em duas folhas de 512 px de largura.
// atlas.retratos[chave] = [x, y] (folha 1) ou [x, y, n] (folha n; a 3 são os personagens originais da Academia; a 4, os visitantes; a 5, o elenco refeito).
export function estiloRetrato(atlas, chave, px) {
  const p = atlas?.retratos?.[chave];
  if (!p) return '';
  const s = px / 64, url = `/img/retratos${p[2] || ''}.webp`;
  return `background:url(${url}) ${-p[0] * s}px ${-p[1] * s}px/${512 * s}px auto`;
}

/** Bustos grandes: 4 expressões por linha (normal, alegre, bravo, surpreso). Folha 1: visitantes; folha 2: elenco original da Academia. */
const BUSTOS = [['/img/bustos.webp', ['alexis', 'bastion', 'chazz', 'jaden', 'syrus']], ['/img/bustos2.webp', ['teo', 'nara', 'livia', 'otto', 'bento']]];
export function busto(id, e, w) {
  const f = BUSTOS.find(([, l]) => l.includes(id)); if (!f) return '';
  const h = (w * 272) / 232, j = f[1].indexOf(id); return `<div class="busto" style="width:${w}px;height:${h}px;background:url(${f[0]}) ${-(Number(e) % 4) * w}px ${-j * h}px/${w * 4}px auto"></div>`;
}
