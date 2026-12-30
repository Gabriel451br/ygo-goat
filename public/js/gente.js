// Bonecos do mapa (24x32): NPCs recortados da folha de sprites; o jogador vem de boneco.js (montado com peças da mesma folha).
// Cada personagem tem 7 quadros: frente (passo, parado), lado (passo, parado, passo), costas (passo, parado).
import { folha as folhaBoneco } from '/js/boneco.js';
const W = 24, H = 32;
export const TAM = [W, H];
const img = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
let pronto = null, folha, dados, visit;
// visitantes do intercâmbio: folha própria, 4 direções x 7 quadros (6 passos e parado), célula de 56x76
const VISIT = { jaden: 0, alexis: 1, chazz: 2, visitante: 3 }, LIN = { down: 0, left: 1, up: 2, right: 3 }, VW = 56, VH = 76, VK = 0.54;
export const carregarGente = () => (pronto ??= Promise.all([img('/img/gente.webp'), fetch('/img/gente.json').then((r) => r.json()), img('/img/visitantes.webp')]).then(([f, d, z]) => { folha = f; dados = d; visit = z; }));

export { visualNovo, VISUAL0 } from '/js/boneco.js';
const cache = new Map();
// tira de 9 quadros (frente, lado, costas × 3) já com o terceiro passo montado
function tira(i) {
  const k = i; if (cache.has(k)) return cache.get(k);
  const c = document.createElement('canvas'); c.width = 9 * W; c.height = H; const x = c.getContext('2d');
  if (!folha) return c;
  const sx = (i % 4) * 7 * W, sy = Math.floor(i / 4) * H, q = (de, para) => x.drawImage(folha, sx + de * W, sy, W, H, para * W, 0, W, H);
  [[0, 0], [1, 1], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]].forEach(([a, b]) => q(a, b));
  for (const [de, para] of [[0, 2], [5, 8]]) { // cabeça do primeiro passo + braços e pernas espelhados
    x.drawImage(folha, sx + de * W, sy, W, 18, para * W, 0, W, 18);
    x.save(); x.translate(para * W + W + 1, 0); x.scale(-1, 1); x.drawImage(folha, sx + de * W, sy + 18, W, 14, 0, 18, W, 14); x.restore();
  }
  cache.set(k, c); return c;
}
const doVisual = folhaBoneco;
export const doNpc = (id) => tira(id === 'gato' ? dados.gato : dados.nomes[id] ?? dados.nomes.kenji);
/** Desenha com os pés em (x, y). passo: null = parado. */
export function desenhar(g, fonte, x, y, dir, passo = null, k = 1) {
  if (visit && typeof fonte === 'string' && fonte in VISIT) {
    const q = passo === null ? 6 : Math.floor(passo * 1.5) % 6, w = VW * VK * k, h = VH * VK * k;
    g.fillStyle = 'rgba(8,10,24,.34)'; g.beginPath(); g.ellipse(x, y - 1, 7.5 * k, 2.6 * k, 0, 0, 7); g.fill();
    g.drawImage(visit, q * VW, (VISIT[fonte] * 4 + (LIN[dir] ?? 0)) * VH, VW, VH, x - w / 2, y - h + 1, w, h); return;
  }
  const t = typeof fonte === 'string' ? doNpc(fonte) : doVisual(fonte), lin = dir === 'down' ? 0 : dir === 'up' ? 6 : 3, f = lin + (passo === null ? 1 : [0, 1, 2, 1][Math.floor(passo) % 4]);
  g.fillStyle = 'rgba(8,10,24,.34)'; g.beginPath(); g.ellipse(x, y - 1, 7.5 * k, 2.6 * k, 0, 0, 7); g.fill();
  g.save(); g.translate(Math.round(x * 4) / 4, Math.round(y * 4) / 4); if (dir === 'right') g.scale(-1, 1); g.drawImage(t, f * W, 0, W, H, (-W / 2) * k, -(H - 1) * k, W * k, H * k); g.restore();
}
export async function spriteURL(v, esc = 4, dir = 'down', f = 1) {
  if (typeof v === 'string') { await carregarGente(); if (!folha) return ''; }
  const c = document.createElement('canvas'); c.width = W * esc; c.height = H * esc; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  if (dir === 'right') { x.translate(c.width, 0); x.scale(-1, 1); }
  x.drawImage(typeof v === 'string' ? doNpc(v) : doVisual(v), ({ down: 0, up: 6 }[dir] ?? 3) * W + f * W, 0, W, H, 0, 0, c.width, c.height); return c.toDataURL();
}

/** Busto do jogador para molduras (diálogo, duelo, menu): recorta cabeça e ombros sobre um fundo. */
export function bustoURL(v, px = 192) {
  const c = document.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  const g = x.createLinearGradient(0, 0, 0, px); g.addColorStop(0, '#34449a'); g.addColorStop(1, '#141a3c'); x.fillStyle = g; x.fillRect(0, 0, px, px);
  x.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(px / 2, px * 0.45); x.arc(px / 2, px * 0.45, px, i * 1.047, i * 1.047 + 0.42); x.fill(); }
  const f = doVisual(v), d = f.getContext('2d').getImageData(W, 0, W, H).data; let y = 0; while (y < 12 && !d.subarray(y * W * 4, (y + 1) * W * 4).some((q, i) => i % 4 === 3 && q)) y++;
  const n = 19, k = px / n; x.drawImage(f, W + 2, y, n, H - y, k * -0.5, k * 1.2, n * k, (H - y) * k); return c.toDataURL();
}
