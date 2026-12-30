// Retratos dos personagens: quadros de 64 px em duas folhas de 512 px de largura.
// atlas.retratos[chave] = [x, y] (folha 1) ou [x, y, n] (folha n; a 3 são os personagens originais da Academia; a 4, os visitantes).
export function estiloRetrato(atlas, chave, px) {
  const p = atlas?.retratos?.[chave];
  if (!p) return '';
  const s = px / 64, url = `/img/retratos${p[2] || ''}.webp`;
  return `background:url(${url}) ${-p[0] * s}px ${-p[1] * s}px/${512 * s}px auto`;
}

/** Bustos grandes dos visitantes (img/bustos.webp): 4 expressões por linha (normal, alegre, bravo, surpreso). */
const BUSTOS = ['alexis', 'bastion', 'chazz', 'jaden', 'syrus'];
export function busto(id, e, w) {
  const j = BUSTOS.indexOf(id); if (j < 0) return '';
  const h = (w * 272) / 232; return `<div class="busto" style="width:${w}px;height:${h}px;background:url(/img/bustos.webp) ${-(Number(e) % 4) * w}px ${-j * h}px/${w * 4}px auto"></div>`;
}
