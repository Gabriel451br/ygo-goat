// Bonecos do mapa (24x32) recortados da folha de sprites do jogador, e o criador de personagem por recolorização.
// Cada personagem tem 7 quadros: frente (passo, parado), lado (passo, parado, passo), costas (passo, parado).
const W = 24, H = 32;
export const TAM = [W, H];
const img = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
let pronto = null, folha, dados;
export const carregarGente = () => (pronto ??= Promise.all([img('/img/gente.webp'), fetch('/img/gente.json').then((r) => r.json())]).then(([f, d]) => { folha = f; dados = d; }));

export const MODELOS = ['Boné', 'Franja', 'Topete', 'Longo', 'Médio', 'Rebelde'];
export const CORES = {
  cabelo: [['original', 'Original'], ['#2b2b3a', 'Preto'], ['#6a3f1f', 'Castanho'], ['#b06a2c', 'Mel'], ['#f0c24a', 'Loiro'], ['#e9e6dc', 'Platina'], ['#c63d3d', 'Vermelho'], ['#e0709f', 'Rosa'], ['#7a5ae0', 'Roxo'], ['#3f7fe0', 'Azul'], ['#35b39a', 'Jade']],
  roupa: [['original', 'Original'], ['#3b3f55', 'Grafite'], ['#eceaf2', 'Branco'], ['#d0403f', 'Vermelho'], ['#ea8b32', 'Laranja'], ['#e8c33c', 'Amarelo'], ['#3fae5c', 'Verde'], ['#2fa9a3', 'Turquesa'], ['#3f78dc', 'Azul'], ['#7a51cf', 'Roxo'], ['#e07aa8', 'Rosa']],
  calca: [['original', 'Original'], ['#33364a', 'Grafite'], ['#3d63a8', 'Jeans'], ['#7a5a3a', 'Marrom'], ['#b9a27a', 'Areia'], ['#4d7a4a', 'Verde'], ['#8a3a4a', 'Vinho'], ['#d9d9e4', 'Branco']],
  pele: [['original', 'Clara'], ['#eab98c', 'Média'], ['#cf9462', 'Morena'], ['#a76c42', 'Escura'], ['#7a4a30', 'Muito escura']],
};
export const VISUAL0 = { modelo: 5, cabelo: 'original', roupa: '#3f78dc', calca: '#33364a', pele: 'original' };
/** Saves antigos usavam o boneco por camadas: escolhe o modelo e as cores mais próximos. */
export function visualNovo(v) {
  if (v && v.modelo !== undefined) return v;
  const c = { black: '#2b2b3a', raven: '#2b2b3a', dark_brown: '#6a3f1f', chestnut: '#6a3f1f', light_brown: '#b06a2c', blonde: '#f0c24a', platinum: '#e9e6dc', gray: '#e9e6dc', red: '#c63d3d', rose: '#e0709f', blue: '#3f7fe0', green: '#35b39a', purple: '#7a5ae0' };
  const r = { navy: '#3f78dc', blue: '#3f78dc', sky: '#3f78dc', teal: '#2fa9a3', forest: '#3fae5c', green: '#3fae5c', red: '#d0403f', maroon: '#d0403f', purple: '#7a51cf', pink: '#e07aa8', orange: '#ea8b32', yellow: '#e8c33c', white: '#eceaf2', gray: '#3b3f55', charcoal: '#3b3f55', black: '#3b3f55' };
  const p = { light: 'original', amber: '#eab98c', olive: '#eab98c', taupe: '#cf9462', bronze: '#a76c42', brown: '#7a4a30' };
  const f = v?.corpo === 'f', m = { longo: 3, rabo: 3, chanel: 4, curto: f ? 4 : 1, espetado: f ? 4 : 5, bagunca: f ? 4 : 2 }[v?.cab] ?? 5;
  return { modelo: m, cabelo: c[v?.corCab] || 'original', roupa: r[v?.jaqueta] || '#3f78dc', calca: '#33364a', pele: p[v?.pele] || 'original' };
}
const rgb = (h) => { h = h.replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const lum = (c) => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
const cache = new Map();
// tira de 9 quadros (frente, lado, costas × 3) já com o terceiro passo montado
function tira(i, troca) {
  const k = i + JSON.stringify(troca || 0); if (cache.has(k)) return cache.get(k);
  const c = document.createElement('canvas'); c.width = 9 * W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true });
  if (!folha) return c;
  const sx = (i % 4) * 7 * W, sy = Math.floor(i / 4) * H, q = (de, para) => x.drawImage(folha, sx + de * W, sy, W, H, para * W, 0, W, H);
  [[0, 0], [1, 1], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]].forEach(([a, b]) => q(a, b));
  for (const [de, para] of [[0, 2], [5, 8]]) { // cabeça do primeiro passo + braços e pernas espelhados
    x.drawImage(folha, sx + de * W, sy, W, 18, para * W, 0, W, 18);
    x.save(); x.translate(para * W + W + 1, 0); x.scale(-1, 1); x.drawImage(folha, sx + de * W, sy + 18, W, 14, 0, 18, W, 14); x.restore();
  }
  if (troca) {
    const map = new Map(), g = dados.cores[troca.modelo];
    for (const p of ['cabelo', 'roupa', 'calca', 'pele']) {
      if (!troca[p] || troca[p] === 'original' || !g[p].length) continue;
      const alvo = rgb(troca[p]), cs = g[p].map(rgb), med = p === 'pele' ? Math.max(...cs.map(lum)) : cs.map(lum).sort((a, b) => a - b)[Math.floor(cs.length / 2)] || 1;
      g[p].forEach((h, n) => { const f = lum(cs[n]) / med, novo = alvo.map((v) => Math.round(f <= 1 ? v * Math.max(0.45, f) : v + (255 - v) * Math.min(0.75, (f - 1) * 0.55))); map.set(h, novo); });
    }
    const id = x.getImageData(0, 0, c.width, c.height), d = id.data;
    for (let o = 0; o < d.length; o += 4) if (d[o + 3]) { const n = map.get(((1 << 24) | (d[o] << 16) | (d[o + 1] << 8) | d[o + 2]).toString(16).slice(1)); if (n) { d[o] = n[0]; d[o + 1] = n[1]; d[o + 2] = n[2]; } }
    x.putImageData(id, 0, 0);
  }
  cache.set(k, c); return c;
}
const doVisual = (v) => { v = visualNovo(v); return tira(dados.modelos[v.modelo] ?? dados.modelos[0], v); };
export const doNpc = (id) => tira(id === 'gato' ? dados.gato : dados.nomes[id] ?? dados.nomes.kenji);
/** Desenha com os pés em (x, y). passo: null = parado. */
export function desenhar(g, fonte, x, y, dir, passo = null, k = 1) {
  const t = typeof fonte === 'string' ? doNpc(fonte) : doVisual(fonte), lin = dir === 'down' ? 0 : dir === 'up' ? 6 : 3, f = lin + (passo === null ? 1 : [0, 1, 2, 1][Math.floor(passo) % 4]);
  g.fillStyle = 'rgba(8,10,24,.34)'; g.beginPath(); g.ellipse(x, y - 1, 7.5 * k, 2.6 * k, 0, 0, 7); g.fill();
  g.save(); g.translate(Math.round(x * 4) / 4, Math.round(y * 4) / 4); if (dir === 'right') g.scale(-1, 1); g.drawImage(t, f * W, 0, W, H, (-W / 2) * k, -(H - 1) * k, W * k, H * k); g.restore();
}
export async function spriteURL(v, esc = 4, dir = 'down', f = 1) {
  await carregarGente(); if (!folha) return '';
  const c = document.createElement('canvas'); c.width = W * esc; c.height = H * esc; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  if (dir === 'right') { x.translate(c.width, 0); x.scale(-1, 1); }
  x.drawImage(typeof v === 'string' ? doNpc(v) : doVisual(v), ({ down: 0, up: 6 }[dir] ?? 3) * W + f * W, 0, W, H, 0, 0, c.width, c.height); return c.toDataURL();
}
