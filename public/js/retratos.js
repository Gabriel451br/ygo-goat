// Retratos dos personagens: quadros de 64 px em duas folhas de 512 px de largura.
// atlas.retratos[chave] = [x, y] (folha 1) ou [x, y, 2] (folha 2).
export function estiloRetrato(atlas, chave, px) {
  const p = atlas?.retratos?.[chave];
  if (!p) return '';
  const s = px / 64, url = p[2] === 2 ? '/img/retratos2.webp' : '/img/retratos.webp';
  return `background:url(${url}) ${-p[0] * s}px ${-p[1] * s}px/${512 * s}px auto`;
}
