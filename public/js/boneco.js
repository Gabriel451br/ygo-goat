// Personagem do jogador, montado com peças dos sprites originais do mapa: cabeça + tronco + pernas + óculos.
// img/visual.webp (feito por tools/separar_personagem.py) guarda a cor de cada pixel e, na metade de baixo,
// a que parte ele pertence (pele, cabelo, roupa...) e o tom. Por isso trocar uma cor nunca mancha outra.
const W = 24, H = 32;
export const OPCOES = {
  cabelo: ['Rebelde', 'Topete', 'Liso', 'Médio', 'Chanel', 'Longo', 'Maria-chiquinha', 'Penteado', 'Careca', 'Boina', 'Gorro', 'Boné', 'Boné e cachos'],
  roupa: ['Jaqueta', 'Camiseta', 'Uniforme', 'Camisa', 'Polo', 'Agasalho', 'Mochila', 'Estampada', 'Colete', 'Vestido'],
  baixo: ['Do traje', 'Calça', 'Bermuda', 'Saia'],
  acessorio: ['Nenhum', 'Óculos', 'Óculos escuros'],
};
const NCAB = [15, 15, 15, 16, 16, 15, 17, 15, 15, 15, 15, 17, 14], NCORPO = [15, 15, 15, 15, 15, 14, 17, 17, 16, 16]; // linha do pescoço em cada peça
const CAB = [['#3b3b4d', 'Preto'], ['#5e3a26', 'Castanho escuro'], ['#8a5228', 'Castanho'], ['#c07e35', 'Mel'], ['#f5bd35', 'Loiro'], ['#dedbd4', 'Platina'], ['#8790a3', 'Grisalho'], ['#c93a35', 'Vermelho'], ['#ea7d34', 'Laranja'], ['#e87bab', 'Rosa'], ['#7f59da', 'Roxo'], ['#3a78dd', 'Azul'], ['#2fae9b', 'Jade'], ['#59a83f', 'Verde']];
const PANO = [['#4a4f66', 'Grafite'], ['#30303c', 'Preto'], ['#e6e6ee', 'Branco'], ['#8b91a7', 'Cinza'], ['#d63c42', 'Vermelho'], ['#8a2a40', 'Vinho'], ['#e8842e', 'Laranja'], ['#f0cc30', 'Amarelo'], ['#3fa656', 'Verde'], ['#2b7050', 'Musgo'], ['#2ba5a0', 'Turquesa'], ['#3b78dc', 'Azul'], ['#2d4590', 'Marinho'], ['#7d55d2', 'Roxo'], ['#e07fb2', 'Rosa'], ['#8a5a30', 'Marrom'], ['#c4aa7c', 'Areia']];
export const CORES = {
  pele: [['#fde4cd', 'Muito clara'], ['#f6deb4', 'Clara'], ['#eec08c', 'Média clara'], ['#d9a06a', 'Média'], ['#b97c4a', 'Morena'], ['#925c38', 'Escura'], ['#6e432b', 'Muito escura']],
  olhos: [['#3a3348', 'Preto'], ['#7a451f', 'Castanho'], ['#2c6fd8', 'Azul'], ['#2a9a55', 'Verde'], ['#8a5bd8', 'Violeta'], ['#c23a3a', 'Vermelho'], ['#d08a1d', 'Âmbar']],
  corCabelo: CAB, corRoupa: PANO, corDetalhe: PANO, corBaixo: PANO, corSapato: PANO, corAcessorio: PANO,
};
export const VISUAL0 = { b: 2, cabelo: 0, corCabelo: '#5e3a26', pele: '#f6deb4', olhos: '#2c6fd8', roupa: 0, corRoupa: '#3b78dc', corDetalhe: '#e6e6ee', baixo: 0, corBaixo: '#4a4f66', corSapato: '#d63c42', acessorio: 0, corAcessorio: '#d63c42' };
const sorte = (l) => l[Math.floor(Math.random() * l.length)];
export function sortearVisual() {
  const v = { b: 2 }; for (const k in OPCOES) v[k] = Math.floor(Math.random() * OPCOES[k].length); if (Math.random() < 0.7) v.acessorio = 0; if (Math.random() < 0.6) v.baixo = 0;
  for (const k in CORES) v[k] = sorte(CORES[k])[0]; if (v.corDetalhe === v.corRoupa) v.corDetalhe = v.corRoupa === '#e6e6ee' ? '#3b78dc' : '#e6e6ee'; return v;
}
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
const perto = (h, l) => { if (!/^#[0-9a-f]{6}$/i.test(h || '')) return null; const a = rgb(h); return l.map(([x]) => [rgb(x).reduce((s, c, i) => s + (c - a[i]) ** 2, 0), x]).sort((p, q) => p[0] - q[0])[0][1]; };
/** Converte o visual de saves antigos para as peças atuais. */
export function visualNovo(v) {
  if (v?.b === 2) return { ...VISUAL0, ...v };
  const o = { ...VISUAL0 };
  if (v?.b === 1) { // versão desenhada por camadas
    for (const k in CORES) o[k] = perto(v[k], CORES[k]) || o[k];
    o.cabelo = { 1: 11, 4: 10, 8: 10 }[v.acessorio] ?? [0, 1, 2, 0, 7, 8, 5, 4, 5, 6, 0, 3][v.cabelo] ?? 0; o.roupa = [0, 1, 5, 0, 2, 8, 9, 7][v.roupa] ?? 0; if (v.acessorio === 7) o.roupa = 6; o.baixo = (v.baixo ?? -1) + 1; o.acessorio = { 2: 1, 3: 2 }[v.acessorio] ?? 0;
  } else if (v?.modelo !== undefined) { // versão de modelos prontos
    o.cabelo = [9, 2, 0, 5, 3, 0][v.modelo] ?? 0; o.roupa = [0, 3, 4, 7, 8, 2][v.modelo] ?? 0;
    o.corCabelo = perto(v.cabelo, CAB) || o.corCabelo; o.corRoupa = perto(v.roupa, PANO) || o.corRoupa; o.corBaixo = perto(v.calca, PANO) || o.corBaixo; o.pele = perto(v.pele, CORES.pele) || o.pele;
  } else if (v?.cab) o.cabelo = { espetado: 0, bagunca: 0, curto: 1, longo: 5, chanel: 4, rabo: 5 }[v.cab] ?? 0;
  return o;
}

/** Sombras e brilhos de uma cor, com a mesma força dos sprites originais. */
function tom(h, n, pele) {
  const c = rgb(h); if (!n) return c; const claro = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2] > 205;
  if (n > 0) { const k = Math.min(3, n); return mix(c.map((x) => Math.min(255, Math.round(x * [1, 1.3, 1.6, 1.8][k] + [0, 10, 26, 40][k]))), [255, 255, 246], [0, 0.06, 0.24, 0.62][k]); }
  if (pele) return c.map((x, i) => Math.round(x * (n === -1 ? [0.98, 0.81, 0.62] : [0.74, 0.5, 0.36])[i]));
  return claro ? mix(c, [96, 100, 146], [0, 0.3, 0.55, 0.75][Math.min(3, -n)]) : mix(c.map((x) => Math.round(x * [1, 0.7, 0.48, 0.33][Math.min(3, -n)])), [30, 20, 70], 0.1);
}
const im = new Image(); im.src = '/img/visual.webp';
const px = await im.decode().then(() => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); return g.getImageData(0, 0, c.width, c.height); }).catch(() => null);
const DONO = [null, 'pele', 'olhos', 'corCabelo', 'corAcessorio', 'corRoupa', 'corDetalhe', 'corBaixo', 'corSapato'], cache = new Map();

/** Folha de 9 quadros do personagem: frente, lado esquerdo e costas; em cada um, passo, parado, passo. */
export function folha(vis) {
  const v = visualNovo(vis), k = JSON.stringify(v); if (cache.has(k)) return cache.get(k);
  const c = document.createElement('canvas'); c.width = 9 * W; c.height = H; if (!px) return c;
  const g = c.getContext('2d'), out = g.createImageData(9 * W, H), meio = px.height / 2, nC = NCAB[v.cabelo], nB = NCORPO[v.roupa], sobe = nB - nC;
  const poe = (x, y, q, cor) => { if (x < 0 || x >= W || y < 0 || y >= H) return; const o = (y * 9 * W + q * W + x) * 4; out.data[o] = cor[0]; out.data[o + 1] = cor[1]; out.data[o + 2] = cor[2]; out.data[o + 3] = 255; };
  const peca = (n, f, q, dy, vira) => {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const o = ((n * H + y) * px.width + f * W + x) * 4; if (!px.data[o + 3]) continue; const m = o + meio * px.width * 4, d = DONO[Math.round(px.data[m] / 16)];
      poe(vira && y >= 18 ? W - x : x, y + dy, q, d ? tom(v[d], Math.round((px.data[m + 1] - 128) / 16), d === 'pele') : [px.data[o], px.data[o + 1], px.data[o + 2]]);
    }
  };
  const oculos = (f, q) => { // a armação acompanha a altura dos olhos de cada cabeça
    const dy = nB - 15, esc = v.acessorio === 2; if (f > 4) return;
    if (!esc) { peca(36, f, q, dy); return; }
    for (let y = 0; y < H; y++) { const xs = []; for (let x = 0; x < W; x++) if (px.data[((36 * H + y) * px.width + f * W + x) * 4 + 3]) xs.push(x); if (xs.length < 2) continue; for (let x = xs[0]; x <= xs.at(-1); x++) if (f > 1 || x !== 12 || y < 11) poe(x, y + dy, q, xs.includes(x) ? tom(v.corAcessorio, -2) : [24, 22, 36]); }
  };
  [[0, 0], [1, 1], [0, 2, 1], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [5, 8, 1]].forEach(([f, q, vira]) => { peca(v.baixo ? 32 + v.baixo : 14 + 2 * v.roupa, f, q, 0, vira); peca(13 + 2 * v.roupa, f, q, 0, vira); peca(v.cabelo, f, q, sobe); if (v.acessorio) oculos(f, q); });
  g.putImageData(out, 0, 0); if (cache.size > 160) cache.clear(); cache.set(k, c); return c;
}
