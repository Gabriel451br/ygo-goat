// Personagem do jogador: pixel art original de 24x32, desenhada por camadas (corpo, calça, roupa, cabeça, cabelo, acessório).
// Cada parte é um material com cor própria, então trocar uma cor nunca mancha outra. O contorno é calculado no fim.
const W = 24, H = 32;
export const OPCOES = {
  cabelo: ['Espetado', 'Franja', 'Curto', 'Bagunçado', 'Moicano', 'Raspado', 'Longo', 'Chanel', 'Rabo de cavalo', 'Maria-chiquinha', 'Cacheado', 'Ondulado'],
  roupa: ['Jaqueta', 'Camiseta', 'Moletom', 'Sobretudo', 'Uniforme', 'Colete', 'Regata', 'Listrada'],
  baixo: ['Calça', 'Bermuda', 'Saia'],
  acessorio: ['Nenhum', 'Boné', 'Óculos', 'Óculos escuros', 'Bandana', 'Cachecol', 'Fones', 'Mochila', 'Touca'],
};
const CAB = [['#2a2a38', 'Preto'], ['#4b2e1e', 'Castanho escuro'], ['#7d4a24', 'Castanho'], ['#b8742f', 'Mel'], ['#efc04a', 'Loiro'], ['#e8e4d8', 'Platina'], ['#8d92a3', 'Grisalho'], ['#c43a35', 'Vermelho'], ['#e77a35', 'Laranja'], ['#e277a6', 'Rosa'], ['#7c55d6', 'Roxo'], ['#3a78dd', 'Azul'], ['#2fae9b', 'Jade'], ['#59a83f', 'Verde']];
const PANO = [['#2f3347', 'Grafite'], ['#17181f', 'Preto'], ['#ecebf2', 'Branco'], ['#8b91a7', 'Cinza'], ['#cb3b3b', 'Vermelho'], ['#7d2438', 'Vinho'], ['#e8842e', 'Laranja'], ['#edc53c', 'Amarelo'], ['#3fa656', 'Verde'], ['#23694a', 'Musgo'], ['#2ba5a0', 'Turquesa'], ['#3b74dc', 'Azul'], ['#263a7c', 'Marinho'], ['#7449c9', 'Roxo'], ['#df74a6', 'Rosa'], ['#7a5735', 'Marrom'], ['#c4aa7c', 'Areia']];
export const CORES = {
  pele: [['#ffe3c8', 'Muito clara'], ['#f9cfa4', 'Clara'], ['#eab683', 'Média clara'], ['#d69a64', 'Média'], ['#b57845', 'Morena'], ['#8d5833', 'Escura'], ['#673d26', 'Muito escura']],
  olhos: [['#2a2433', 'Preto'], ['#6b3d1c', 'Castanho'], ['#2c6fd8', 'Azul'], ['#2a9a55', 'Verde'], ['#8a4bd0', 'Violeta'], ['#c23a3a', 'Vermelho'], ['#d08a1d', 'Âmbar']],
  corCabelo: CAB, corRoupa: PANO, corDetalhe: PANO, corBaixo: PANO, corSapato: PANO, corAcessorio: PANO,
};
export const VISUAL0 = { b: 1, cabelo: 0, corCabelo: '#4b2e1e', pele: '#f9cfa4', olhos: '#6b3d1c', roupa: 0, corRoupa: '#3b74dc', corDetalhe: '#ecebf2', baixo: 0, corBaixo: '#2f3347', corSapato: '#cb3b3b', acessorio: 0, corAcessorio: '#cb3b3b' };
const sorte = (l) => l[Math.floor(Math.random() * l.length)];
export function sortearVisual() {
  const v = { b: 1 }; for (const k in OPCOES) v[k] = Math.floor(Math.random() * OPCOES[k].length); if (Math.random() < 0.45) v.acessorio = 0;
  for (const k in CORES) v[k] = sorte(CORES[k])[0]; if (v.corDetalhe === v.corRoupa) v.corDetalhe = v.corRoupa === '#ecebf2' ? '#3b74dc' : '#ecebf2'; return v;
}
/** Converte o visual de saves antigos. */
export function visualNovo(v) {
  if (v?.b) return { ...VISUAL0, ...v };
  const o = { ...VISUAL0 }, perto = (h, l) => { if (!/^#[0-9a-f]{6}$/i.test(h || '')) return null; const a = rgb(h); return l.map(([x]) => [rgb(x).reduce((s, c, i) => s + (c - a[i]) ** 2, 0), x]).sort((p, q) => p[0] - q[0])[0][1]; };
  if (v?.modelo !== undefined) { o.cabelo = [2, 1, 3, 6, 7, 0][v.modelo] ?? 0; if (v.modelo === 0) o.acessorio = 1; if (v.modelo === 2) o.acessorio = 2; if (v.modelo === 3 || v.modelo === 4) o.baixo = 2; o.roupa = [0, 4, 0, 4, 4, 4][v.modelo] ?? 0;
    o.corCabelo = perto(v.cabelo, CAB) || o.corCabelo; o.corRoupa = perto(v.roupa, PANO) || o.corRoupa; o.corBaixo = perto(v.calca, PANO) || o.corBaixo; o.pele = perto(v.pele, CORES.pele) || o.pele; }
  else if (v?.cab) o.cabelo = { espetado: 0, bagunca: 3, curto: 2, longo: 6, chanel: 7, rabo: 8 }[v.cab] ?? 0;
  return o;
}
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
// 4 tons por cor: contorno, sombra (puxa para o azul), base e luz (puxa para o amarelo)
const tons = (h) => { const c = rgb(h), l = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; return [mix(mix(c, [24, 14, 40], 0.78), [0, 0, 0], 0.2), mix(c, [52, 34, 96], l > 200 ? 0.24 : 0.34), c, mix(c, [255, 250, 225], l > 200 ? 0.75 : 0.32)]; };

class Tela {
  constructor() { this.m = new Array(W * H).fill(null); this.t = new Uint8Array(W * H); }
  p(x, y, m, t = 2) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; this.m[y * W + x] = m; this.t[y * W + x] = t; }
  r(x0, y0, x1, y1, m, t = 2) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.p(x, y, m, t); }
  /** linhas: { y: [x0, x1] } preenchidas */
  l(y0, faixas, m, t = 2) { faixas.forEach((f, i) => f && this.r(f[0], y0 + i, f[1], y0 + i, m, t)); }
  g(x, y) { return x < 0 || y < 0 || x >= W || y >= H ? null : this.m[y * W + x]; }
}
const espelha = (f) => f.map((a) => a && [23 - a[1], 23 - a[0]]);
// silhueta da cabeça (linhas 4 a 17)
const CABECA = [[8, 15], [6, 17], [5, 18], [5, 18], [4, 19], [4, 19], [4, 19], [4, 19], [4, 19], [5, 18], [5, 18], [6, 17], [7, 16], [9, 14]];

/** Pinta o corpo do pescoço para baixo. vista: 'f' frente, 'c' costas, 'l' lado (olhando para a esquerda). */
function corpo(T, v, vista, passo) {
  const lado = vista === 'l', saia = v.baixo === 2, berm = v.baixo === 1, longo = v.roupa === 3;
  const pele = 'pele';
  if (!lado) {
    // pernas: no passo, uma encolhe e a outra apoia
    for (const s of [0, 1]) {
      const up = (passo === 1 && s === 0) || (passo === 2 && s === 1) ? 2 : 0, x0 = s ? 13 : 8, x1 = s ? 15 : 10, fim = 30 - up;
      T.r(x0, 25, x1, fim - 2, berm || saia ? pele : 'baixo'); if (berm) T.r(x0, 25, x1, 27 - (up ? 1 : 0), 'baixo');
      if (!s && !saia) T.r(11, 25, 12, 26, 'baixo', 1); T.r(s ? 13 : 10, 27, s ? 13 : 10, fim - 2, berm || saia ? pele : 'baixo', 1);
      if (berm || saia) T.r(x0, fim - 2, x1, fim - 2, 'meia');
      T.r(x0, fim - 1, x1, fim, 'sapato'); T.p(s ? 16 : 7, fim, 'sapato', 1); T.r(x0, fim, x1, fim, 'sapato', 1); T.p(s ? 14 : 9, fim - 1, 'sapato', 3);
    }
    if (saia) { T.l(24, [[8, 15], [7, 16], [7, 16], [6, 17]], 'baixo'); for (const x of [8, 11, 14]) T.r(x, 25, x, 27, 'baixo', 1); }
    // tronco e braços
    T.r(8, 18, 15, 24, 'roupa'); T.r(8, 24, 15, 24, 'roupa', 1);
    for (const s of [0, 1]) {
      const sobe = (passo === 1 && s === 1) || (passo === 2 && s === 0) ? 1 : 0, x = s ? 16 : 6; // dois pixels de largura
      T.r(x, 19, x + 1, 23 - sobe, v.roupa === 6 || v.roupa === 5 ? pele : 'roupa'); T.r(s ? 17 : 6, 21, s ? 17 : 6, 23 - sobe, v.roupa === 6 || v.roupa === 5 ? pele : 'roupa', 1);
      if ([1, 7].includes(v.roupa)) T.r(x, 22, x + 1, 23 - sobe, pele);
      if (v.roupa === 5) T.r(x, 19, x + 1, 19, 'detalhe');
      T.r(x, 24 - sobe, x + 1, 25 - sobe, pele); T.p(s ? 17 : 6, 25 - sobe, pele, 1); // mãos sempre por cima
      T.p(s ? 15 : 8, 21, 'roupa', 1); T.p(s ? 15 : 8, 22, 'roupa', 1); T.p(s ? 15 : 8, 23, 'roupa', 1);
    }
    const fr = vista === 'f';
    if (v.roupa === 0) { if (fr) { T.r(10, 18, 13, 24, 'detalhe'); T.r(10, 19, 10, 24, 'detalhe', 1); T.p(9, 18, 'roupa', 3); T.p(14, 18, 'roupa', 3); T.p(9, 19, 'roupa', 3); T.p(14, 19, 'roupa', 3); } else { T.r(8, 18, 15, 18, 'roupa', 3); T.r(10, 21, 13, 21, 'detalhe'); } }
    if (v.roupa === 1) { if (fr) { T.r(11, 21, 12, 22, 'detalhe'); T.p(10, 21, 'detalhe'); T.p(13, 21, 'detalhe'); } T.r(6, 21, 7, 21, 'detalhe'); T.r(16, 21, 17, 21, 'detalhe'); }
    if (v.roupa === 2) { if (fr) { T.r(9, 18, 14, 18, 'roupa', 1); T.p(10, 19, 'detalhe'); T.p(10, 20, 'detalhe'); T.p(13, 19, 'detalhe'); T.p(13, 20, 'detalhe'); T.r(9, 22, 14, 23, 'roupa', 1); T.r(9, 22, 14, 22, 'roupa', 3); } else { T.l(17, [[8, 15], [8, 15], [9, 14], [10, 13]], 'roupa', 1); } T.r(8, 24, 15, 24, 'detalhe', 1); }
    if (longo) { T.l(24, [[8, 15], [7, 16], [7, 16], [6, 17], [6, 17]], 'roupa'); if (fr) { T.r(11, 18, 12, 24, 'detalhe'); T.r(11, 25, 12, 28, saia || berm ? pele : 'baixo'); for (const y of [18, 19, 20]) { T.p(10, y, 'roupa', 3); T.p(13, y, 'roupa', 3); } T.r(10, 21, 10, 28, 'roupa', 1); T.r(13, 21, 13, 28, 'roupa', 1); } else { T.r(11, 24, 11, 28, 'roupa', 1); T.r(8, 22, 15, 22, 'detalhe', 1); } for (const x of [6, 16]) T.r(x, 24, x + 1, 25, pele); }
    if (v.roupa === 4) { if (fr) { T.r(9, 18, 14, 18, 'detalhe'); T.r(11, 19, 12, 24, 'roupa', 1); for (const y of [20, 22]) { T.p(12, y, 'detalhe', 3); } T.p(9, 20, 'detalhe'); } else T.r(8, 18, 15, 18, 'detalhe'); T.r(6, 23, 7, 23, 'detalhe'); T.r(16, 23, 17, 23, 'detalhe'); }
    if (v.roupa === 5) { if (fr) { T.r(10, 18, 13, 24, 'detalhe'); T.p(9, 22, 'roupa', 1); T.p(14, 22, 'roupa', 1); } T.r(8, 18, 9, 18, 'roupa', 3); T.r(14, 18, 15, 18, 'roupa', 3); }
    if (v.roupa === 6) { T.p(8, 18, pele); T.p(15, 18, pele); if (fr) { T.r(10, 18, 13, 18, pele); T.r(11, 19, 12, 19, pele); } T.r(9, 21, 14, 21, 'detalhe'); }
    if (v.roupa === 7) for (const y of [19, 21, 23]) { T.r(8, y, 15, y, 'detalhe'); if (y < 22) { T.r(6, y, 7, y, 'detalhe'); T.r(16, y, 17, y, 'detalhe'); } }
    if (fr) T.r(10, 17, 13, 17, pele, 1);
  } else {
    const perna = (dx, up, tom) => { const x0 = 10 + dx, x1 = 13 + dx, f = 30 - up, k = Math.sign(dx);
      for (let y = 25; y <= f - 2; y++) { const d = Math.round(((y - 25) / 4) * dx), m = saia || (berm && y > 27) ? pele : 'baixo'; T.r(10 + d, y, 13 + d, y, m, tom); }
      if (berm || saia) T.r(x0, f - 2, x1, f - 2, 'meia', tom); T.r(x0 - 1, f - 1, x1, f, 'sapato', tom); T.r(x0 - 1, f, x1, f, 'sapato', 1); void k; };
    if (passo === 0) { perna(0, 0, 1); perna(0, 0, 2); T.r(13, 26, 13, 28, berm || saia ? pele : 'baixo', 1); } else { const a = passo === 1 ? 1 : -1; perna(-3 * a, a > 0 ? 0 : 1, a > 0 ? 2 : 1); perna(3 * a, a > 0 ? 1 : 0, a > 0 ? 1 : 2); }
    if (saia) T.l(24, [[9, 14], [8, 15], [8, 15], [7, 16]], 'baixo');
    T.r(9, 18, 15, 24, 'roupa'); T.r(15, 19, 15, 24, 'roupa', 1); T.r(9, 24, 15, 24, 'roupa', 1);
    if (longo) { T.l(24, [[9, 15], [9, 16], [9, 16], [8, 17], [8, 17]], 'roupa'); T.r(15, 25, 15, 28, 'roupa', 1); }
    if ([0, 3, 5].includes(v.roupa)) T.r(9, 18, 9, 24, 'detalhe'); if (v.roupa === 7) for (const y of [19, 21, 23]) T.r(9, y, 15, y, 'detalhe'); if (v.roupa === 4) T.r(9, 18, 15, 18, 'detalhe'); if (v.roupa === 2) { T.r(13, 17, 15, 19, 'roupa', 1); T.r(9, 24, 14, 24, 'detalhe', 1); } if (v.roupa === 6) T.r(9, 21, 14, 21, 'detalhe');
    // braço: parado, para a frente ou para trás
    const dx = passo === 1 ? 1 : passo === 2 ? -1 : 0, m = v.roupa === 6 || v.roupa === 5 ? pele : 'roupa';
    for (let y = 19; y <= 23; y++) { const d = Math.round(((y - 19) / 4) * 3 * dx), mm = [1, 7].includes(v.roupa) && y >= 22 ? pele : m; T.r(11 + d, y, 12 + d, y, mm); T.p(13 + d, y, mm, 1); }
    if (v.roupa === 7) for (const y of [19, 21]) { const d = Math.round(((y - 19) / 4) * 3 * dx); T.r(11 + d, y, 13 + d, y, 'detalhe'); }
    if (v.roupa === 5) T.r(11, 19, 13, 19, 'detalhe'); if (v.roupa === 4) T.r(11 + 3 * dx, 23, 13 + 3 * dx, 23, 'detalhe');
    const hy = dx ? 24 : 24; T.r(11 + 3 * dx, hy, 13 + 3 * dx, hy + 1, pele); T.p(13 + 3 * dx, hy + 1, pele, 1);
    T.r(11, 17, 13, 17, pele, 1);
  }
}
function rosto(T, v, vista) {
  const lado = vista === 'l'; T.l(4, CABECA, 'pele'); T.r(8, 17, 15, 17, 'pele', 1);
  if (vista === 'c') { T.r(5, 14, 18, 14, 'pele', 1); return; }
  if (!lado) {
    T.p(4, 12, 'pele', 1); T.p(19, 12, 'pele', 1); T.r(7, 16, 16, 16, 'pele', 1);
    for (const s of [0, 1]) { const e = s ? 14 : 8, w = s ? 15 : 8; T.r(e, 9, e + 1, 9, 'cilio'); T.r(e, 10, e + 1, 12, 'branco'); T.r(s ? 14 : 9, 10, s ? 14 : 9, 12, 'olho', 1); T.p(s ? 14 : 9, 12, 'olho', 2); void w; }
    T.r(11, 14, 12, 14, 'pele', 1); T.p(6, 13, 'blush'); T.p(17, 13, 'blush');
  } else {
    T.r(16, 16, 16, 16, 'pele', 1); T.r(6, 9, 7, 9, 'cilio'); T.r(6, 10, 7, 12, 'branco'); T.r(6, 10, 6, 12, 'olho', 1); T.p(6, 12, 'olho', 2); T.p(5, 14, 'pele', 1); T.p(8, 13, 'blush'); T.r(13, 11, 14, 12, 'pele', 1); T.p(13, 11, 'pele', 2);
  }
}
/** Cabelo: cada estilo devolve faixas por linha para frente, lado e costas. y0 = linha inicial. */
function cabelo(T, v, vista, fase) {
  const c = 'cabelo', L = (y, f, t = 2) => T.l(y, f, c, t), fr = vista === 'f', ld = vista === 'l', ct = vista === 'c', n = v.cabelo;
  if (fase === 'tras') { // o que fica atrás do corpo
    if (n === 6 || n === 11) { if (!ld) L(10, Array.from({ length: n === 6 ? 13 : 10 }, (_, i) => (n === 11 ? [3 - (i % 3 === 1 ? 1 : 0), 20 + (i % 3 === 1 ? 1 : 0)] : [4, 19])), 1); else L(9, Array.from({ length: n === 6 ? 14 : 11 }, (_, i) => [11, 19 + (n === 11 && i % 3 === 1 ? 1 : 0)]), 1); }
    if (n === 9 && !ld) for (const s of [0, 1]) { const f = [[2, 4], [1, 4], [0, 4], [0, 3], [0, 3], [0, 3], [1, 3], [1, 2]]; L(8, s ? espelha(f) : f); T.r(s ? 21 : 0, 11, s ? 23 : 2, 13, c, 1); }
    if (n === 8 && fr) L(3, [[15, 19], [16, 20], [17, 21], [18, 21]], 1);
    return;
  }
  if (n === 5) { // raspado: sombra rente à cabeça
    if (fr) { L(3, [[8, 15], [6, 17], [5, 18], [5, 18], [4, 6]], 1); T.r(17, 7, 19, 7, c, 1); L(3, [[9, 14], [8, 15]]); }
    else if (ld) { L(3, [[8, 15], [6, 17], [6, 18], [8, 19], [10, 19], [12, 19], [14, 19], [15, 19]], 1); L(3, [[9, 14], [8, 15]]); }
    else { L(3, [[8, 15], [6, 17], [5, 18], [5, 18], [4, 19], [4, 19], [4, 19], [5, 18], [6, 17]], 1); L(3, [[9, 14], [8, 15]]); } return;
  }
  const topo = [[8, 15], [6, 17], [5, 18], [4, 19], [4, 19]]; // calota (linhas 2 a 6)
  if (ct) {
    L(2, [...topo, [4, 19], [3, 20], [3, 20], [3, 20], [4, 19], [4, 19], [5, 18], [6, 17]]); T.r(6, 13, 17, 13, c, 1); T.r(5, 12, 18, 12, c, 1); T.r(8, 3, 13, 3, c, 3); T.r(6, 5, 9, 5, c, 3); for (const x of [8, 12, 16]) T.r(x, 8, x, 11, c, 1);
    if ([6, 7, 11].includes(n)) { const f = n === 6 ? 24 : n === 11 ? 20 : 16; for (let y = 12; y <= f; y++) { const o = n === 11 && y % 3 === 1 ? 1 : 0; T.r(4 - o, y, 19 + o, y, c); } for (const x of [7, 11, 15]) T.r(x, 10, x, f, c, 1); T.r(5, f, 18, f, c, 1); T.r(5, 8, 6, 14, c, 3); }
    if (n === 8) { T.r(10, 6, 13, 7, 'acess'); L(8, [[9, 14], [8, 15], [8, 15], [8, 15], [9, 15], [9, 14], [9, 14], [10, 14], [10, 13], [10, 13], [11, 12]]); T.r(13, 9, 13, 16, c, 1); T.r(9, 9, 9, 12, c, 3); }
  } else if (fr) {
    L(2, topo); T.r(8, 3, 12, 3, c, 3); T.r(6, 4, 8, 4, c, 3);
    const lat = (a, b) => { T.r(3, 6, 4, b, c); T.r(19, 6, 20, b, c, 1); void a; };
    if ([0, 1, 2, 3, 8, 10].includes(n)) lat(0, 10); if (n === 4) { T.r(4, 6, 4, 9, c, 1); T.r(19, 6, 19, 9, c, 1); }
    if ([6, 7, 9, 11].includes(n)) lat(0, n === 7 ? 15 : n === 9 ? 11 : 14);
    if (n === 0) L(7, [[4, 19], [5, 7], [5, 6]]), T.r(9, 7, 11, 8, c), T.p(10, 9, c), T.r(13, 7, 15, 8, c), T.p(14, 9, c, 1), T.r(17, 7, 19, 9, c, 1);
    if (n === 1) L(7, [[4, 19], [4, 17], [4, 14], [4, 10], [4, 7]]), T.r(4, 11, 5, 12, c, 1), T.r(8, 9, 14, 9, c, 1);
    if (n === 2) L(7, [[5, 18], [5, 7]]), T.r(15, 8, 18, 8, c, 1);
    if (n === 3) L(7, [[4, 19], [4, 6], [4, 5]]), T.r(8, 8, 10, 8, c), T.r(9, 9, 9, 9, c), T.r(12, 8, 13, 9, c, 1), T.r(16, 8, 19, 8, c), T.p(17, 9, c);
    if (n === 6 || n === 11) L(7, [[4, 19], [4, 10], [4, 8], [4, 6]]), T.r(13, 8, 19, 8, c), T.r(16, 9, 19, 9, c, 1), T.r(18, 10, 19, 10, c, 1);
    if (n === 7) L(7, [[4, 19], [4, 19]]), T.r(5, 8, 18, 8, c, 1), T.r(3, 15, 5, 16, c, 1), T.r(18, 15, 20, 16, c, 1), T.r(3, 9, 4, 14, c), T.r(19, 9, 20, 14, c);
    if (n === 8 || n === 9) L(7, [[4, 19], [4, 9], [4, 6]]), T.r(12, 8, 14, 8, c), T.r(17, 8, 19, 9, c, 1);
    if (n === 10) L(7, [[4, 19], [4, 19]]), [5, 9, 13, 17].forEach((x) => T.p(x, 9, c, 1));
  } else { // lado (olhando para a esquerda)
    L(2, [[8, 15], [6, 17], [5, 18], [4, 19], [4, 19], [4, 19]]); T.r(8, 3, 12, 3, c, 3); T.r(6, 4, 8, 4, c, 3);
    const nuca = (y) => { T.l(8, Array.from({ length: y - 7 }, (_, i) => [Math.min(15, 11 + Math.floor(i / 2)), 19 + (i < 4 ? 1 : 0)]), c); T.r(18, 9, 19, y, c, 1); };
    if (n === 4) nuca(10); else if ([6, 7, 11].includes(n)) { T.l(8, Array.from({ length: 9 }, () => [11, 20]), c); const f = n === 6 ? 23 : n === 11 ? 19 : 16; for (let y = 16; y <= f; y++) T.r(n === 7 ? 11 : 13, y, 19 + (n === 11 && y % 3 === 1 ? 1 : 0), y, c); T.r(18, 9, 19, f, c, 1); T.r(14, 10, 14, f, c, 1); } else nuca(13);
    if (n === 0) T.r(4, 8, 5, 8, c), T.r(7, 8, 9, 8, c), T.p(8, 9, c), T.r(11, 8, 13, 10, c);
    if (n === 1) T.l(8, [[4, 12], [5, 12], [8, 12]], c), T.p(4, 9, c);
    if (n === 3) T.r(4, 8, 6, 8, c), T.p(5, 9, c), T.r(8, 8, 12, 8, c), T.p(9, 9, c);
    if ([6, 7, 11, 8, 9].includes(n)) T.r(4, 8, 6, 8, c), T.r(8, 8, 12, 9, c); if (n === 7) T.r(4, 8, 11, 8, c, 1);
    if (n === 10) T.r(4, 8, 12, 8, c), T.p(6, 9, c, 1), T.p(10, 9, c, 1);
    if (n === 8) { T.r(19, 6, 19, 7, 'acess'); T.l(5, [[20, 21], [20, 22], [20, 23], [20, 23], [20, 23], [20, 23], [21, 23], [21, 23], [21, 22], [21, 22], [22, 22]], c); T.r(22, 8, 22, 13, c, 1); }
    if (n === 9) { T.r(14, 8, 15, 8, 'acess'); T.l(9, [[14, 17], [14, 18], [14, 18], [14, 18], [15, 18], [15, 18], [15, 17], [16, 17]], c); T.r(17, 10, 17, 15, c, 1); }
  }
  // volume no topo
  if (n === 0) { const e = ld ? [[6, 1], [7, 0], [10, 1], [11, 0], [14, 1], [15, 0], [15, 1], [18, 2], [19, 1], [20, 4], [21, 4], [20, 7], [21, 8]] : [[4, 2], [3, 1], [5, 2], [7, 1], [8, 0], [8, 1], [11, 1], [12, 0], [12, 1], [15, 1], [16, 0], [16, 1], [18, 2], [19, 2], [20, 1], [2, 5], [3, 5], [3, 4], [20, 4], [20, 5], [21, 5]]; for (const [x, y] of e) T.p(x, y, c); T.r(9, 1, 14, 1, c, 3); }
  if (n === 3) { for (const [x, y] of [[7, 1], [10, 1], [11, 0], [14, 1], [17, 1], [4, 3], [3, 4], [20, 4], [3, 8], [20, 8]]) T.p(x, y, c); T.r(9, 1, 12, 1, c, 3); }
  if (n === 4) { if (ld) T.l(0, [[7, 15], [6, 17], [6, 18]], c); else T.l(0, [[10, 13], [9, 14], [9, 14], [9, 14]], c); T.r(ld ? 8 : 10, 0, ld ? 12 : 11, 1, c, 3); if (!ld) { T.r(6, 3, 8, 5, c, 1); T.r(15, 3, 17, 5, c, 1); if (ct) T.r(10, 2, 13, 11, c); } }
  if (n === 10) { const b = ld ? [[6, 1], [9, 0], [12, 0], [15, 0], [18, 1], [20, 4], [20, 7], [20, 10], [4, 4]] : [[4, 2], [7, 0], [10, 0], [13, 0], [16, 0], [18, 2], [2, 5], [20, 5], [2, 8], [20, 8]]; for (const [x, y] of b) { T.r(x, y, x + 1, y + 1, c); T.p(x, y, c, 3); T.p(x + 1, y + 1, c, 1); } }
  if ([1, 6, 7, 11, 2, 8, 9].includes(n)) { T.r(9, 1, 14, 1, c); T.r(9, 2, 12, 2, c, 3); }
}
function acessorio(T, v, vista, fase) {
  const a = v.acessorio, m = 'acess', fr = vista === 'f', ld = vista === 'l', ct = vista === 'c';
  if (fase === 'tras') { if (a === 7 && fr) { T.r(5, 19, 5, 23, m, 1); T.r(18, 19, 18, 23, m, 1); } return; }
  if (fase === 'corpo') {
    if (a === 7) { if (ct) { T.r(8, 18, 15, 24, m); T.r(9, 18, 12, 18, m, 3); T.r(9, 21, 14, 23, m, 1); T.r(9, 21, 14, 21, m, 3); } else if (ld) { T.r(15, 18, 18, 24, m); T.r(18, 19, 18, 24, m, 1); T.r(15, 18, 17, 18, m, 3); T.r(13, 18, 13, 20, m, 1); } else { T.r(9, 18, 9, 22, m, 1); T.r(14, 18, 14, 22, m, 1); } }
    return;
  }
  if (a === 1) { // boné
    if (ld) { T.l(1, [[8, 15], [6, 17], [5, 18], [4, 19], [4, 19], [4, 20]], m); T.r(1, 6, 8, 6, m, 1); T.r(1, 7, 6, 7, m, 1); T.r(8, 2, 11, 2, m, 3); T.r(4, 6, 20, 6, m, 1); }
    else { T.l(1, [[8, 15], [6, 17], [5, 18], [4, 19], [4, 19], [4, 19]], m); T.r(8, 2, 11, 2, m, 3); if (fr) { T.r(5, 7, 18, 7, m, 1); T.r(6, 8, 17, 8, m, 1); T.r(10, 4, 13, 5, 'detalhe'); } else { T.r(4, 6, 19, 6, m, 1); T.r(9, 6, 14, 6, 'cabelo'); } }
  }
  if (a === 8) { T.l(1, [[8, 15], [6, 17], [5, 18], [4, 19], [4, 19], [3, 20], [3, 20]], m); T.r(3, 6, 20, 7, m, 1); for (const x of [5, 8, 11, 14, 17]) T.p(x, 6, m, 2); T.r(8, 2, 11, 2, m, 3); T.r(11, 0, 12, 0, 'detalhe'); }
  if ((a === 2 || a === 3) && !ct) { const vi = a === 3 ? 'lente' : null; if (fr) { for (const x of [7, 13]) { T.r(x, 9, x + 3, 9, m, 1); T.r(x, 13, x + 3, 13, m, 1); T.r(x, 10, x, 12, m, 1); T.r(x + 3, 10, x + 3, 12, m, 1); if (vi) T.r(x + 1, 10, x + 2, 12, vi); } T.r(11, 10, 12, 10, m, 1); T.p(5, 10, m, 1); T.p(6, 10, m, 1); T.p(17, 10, m, 1); T.p(18, 10, m, 1); } else { T.r(5, 9, 8, 9, m, 1); T.r(5, 13, 8, 13, m, 1); T.r(8, 10, 8, 12, m, 1); T.r(5, 10, 5, 12, m, 1); if (vi) T.r(6, 10, 7, 12, vi); T.r(9, 10, 13, 10, m, 1); } }
  if (a === 4) { if (ld) { T.r(4, 6, 19, 7, m); T.r(4, 7, 19, 7, m, 1); T.l(6, [[20, 21], [20, 22], [20, 21], [21, 22]], m, 1); } else { T.r(4, 6, 19, 7, m); T.r(4, 7, 19, 7, m, 1); if (ct) { T.r(10, 6, 13, 8, m, 1); T.r(9, 9, 10, 12, m); T.r(13, 9, 14, 11, m); } } }
  if (a === 5) { if (ld) { T.r(9, 16, 16, 18, m); T.r(9, 18, 16, 18, m, 1); T.r(15, 19, 17, 23, m); T.r(17, 19, 17, 23, m, 1); } else { T.r(7, 16, 16, 18, m); T.r(7, 18, 16, 18, m, 1); if (fr) { T.r(13, 19, 15, 22, m); T.r(15, 19, 15, 22, m, 1); } else T.r(9, 19, 11, 24, m); } T.r(9, 16, 11, 16, m, 3); }
  if (a === 6) { if (ld) { T.r(11, 9, 14, 13, m); T.r(12, 10, 13, 12, m, 1); T.r(12, 1, 13, 8, m, 1); T.p(11, 9, m, 3); } else { T.r(2, 9, 3, 13, m); T.r(20, 9, 21, 13, m); T.r(2, 12, 3, 13, m, 1); T.r(20, 12, 21, 13, m, 1); T.l(0, [[8, 15], [5, 7], [4, 4], [3, 3], [3, 3]], m, 1); T.l(1, [[16, 18], [19, 19], [20, 20], [20, 20]], m, 1); T.r(2, 5, 3, 8, m, 1); T.r(20, 5, 21, 8, m, 1); } }
}
function quadro(v, vista, passo) {
  // o corpo balança 1 pixel nos passos: a cabeça é pintada numa tela à parte e descida
  const C = new Tela(), P = new Tela(), F = new Tela();
  cabelo(F, v, vista, 'tras'); acessorio(F, v, vista, 'tras');
  corpo(C, v, vista, passo); acessorio(C, v, vista, 'corpo');
  rosto(P, v, vista); if (v.acessorio === 2 || v.acessorio === 3) acessorio(P, v, vista); cabelo(P, v, vista); if (v.acessorio !== 2 && v.acessorio !== 3) acessorio(P, v, vista);
  if (vista === 'f' && (v.acessorio === 2 || v.acessorio === 3)) acessorio(P, v, vista);
  const T = new Tela(), dy = passo ? 1 : 0;
  const junta = (S, d, so = null) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (S.m[i] && (!so || so(y))) T.p(x, y + d, S.m[i], S.t[i]); } };
  junta(F, dy); junta(C, 0); junta(P, dy);
  if (vista === 'c') { const f = new Tela(); cabelo(f, v, vista, 'tras'); } // nas costas o cabelo já vem inteiro na camada da cabeça
  // sombras de contato: pele logo abaixo do cabelo/acessório e roupa logo abaixo da cabeça
  const M = [...T.m];
  for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, a = M[i], c = M[i - W]; if (a === 'pele' && y < 16 && (c === 'cabelo' || c === 'acess') && T.t[i] === 2) T.t[i] = 1; if ((a === 'roupa' || a === 'detalhe') && y <= 19 && (c === 'pele' || c === 'cabelo') && T.t[i] === 2) T.t[i] = 1; }
  return T;
}
const cache = new Map();
/** Folha de 9 quadros: frente, lado (esquerda) e costas; em cada um passo A, parado, passo B. */
export function folha(vis) {
  const v = visualNovo(vis), k = JSON.stringify(v); if (cache.has(k)) return cache.get(k);
  const pal = { pele: tons(v.pele), cabelo: tons(v.corCabelo), roupa: tons(v.corRoupa), detalhe: tons(v.corDetalhe), baixo: tons(v.corBaixo), sapato: tons(v.corSapato), acess: tons(v.corAcessorio), olho: tons(v.olhos), meia: tons('#ecebf2') };
  pal.olho = [pal.olho[0], mix(rgb(v.olhos), [10, 8, 24], 0.45), rgb(v.olhos), rgb(v.olhos)]; pal.branco = tons('#ffffff'); pal.lente = tons('#262a3d'); pal.cilio = Array(4).fill(mix(rgb(v.corCabelo), [22, 14, 32], 0.72)); pal.blush = Array(4).fill(mix(rgb(v.pele), [230, 90, 90], 0.3));
  const c = document.createElement('canvas'); c.width = 9 * W; c.height = H; const g = c.getContext('2d');
  ['f', 'l', 'c'].forEach((vista, a) => [1, 0, 2].forEach((passo, b) => {
    const T = quadro(v, vista, passo), id = g.createImageData(W, H), d = id.data;
    const poe = (i, q) => { d[i * 4] = q[0]; d[i * 4 + 1] = q[1]; d[i * 4 + 2] = q[2]; d[i * 4 + 3] = 255; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, m = T.m[i];
      if (m) { poe(i, pal[m][T.t[i]]); continue; }
      const n = T.g(x, y + 1) || T.g(x, y - 1) || T.g(x - 1, y) || T.g(x + 1, y); if (n) poe(i, mix((pal[n] || pal.pele)[0], [14, 12, 24], 0.45)); }
    g.putImageData(id, (a * 3 + b) * W, 0);
  }));
  if (cache.size > 40) cache.clear(); cache.set(k, c); return c;
}
