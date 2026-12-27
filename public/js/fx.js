// Efeitos visuais do duelo: partículas num canvas por cima da tela, números de dano, cortes e tremor.
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
let cv, g, W, H, dpr, ps = [], raf = 0, ult = 0;
export function iniciarFx(canvas) { cv = canvas; g = cv.getContext('2d'); medir(); addEventListener('resize', medir); }
function medir() { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; }
const liga = () => { if (!raf) { ult = performance.now(); raf = requestAnimationFrame(quadro); } };
const add = (p) => { if (ps.length < 700) ps.push({ t: 0, ...p }); liga(); };
function quadro(t) {
  const dt = Math.min(0.04, (t - ult) / 1000); ult = t;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  ps = ps.filter((p) => (p.t += dt) < p.d);
  for (const p of ps) {
    if (p.t < 0) continue;
    const k = p.t / p.d; g.save(); g.globalCompositeOperation = p.som ? 'source-over' : 'lighter'; g.globalAlpha = Math.max(0, p.a ? p.a(k) : 1 - k);
    if (p.vx !== undefined) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.gv || 0) * dt; p.vx *= p.at || 1; p.vy *= p.at || 1; }
    p.f(k, p); g.restore();
  }
  if (ps.length) raf = requestAnimationFrame(quadro); else { raf = 0; g.clearRect(0, 0, W, H); }
}
export const centro = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r]; };
const R = (a, b) => a + Math.random() * (b - a);
export function anel(x, y, cor, raio = 60, d = 0.5, atraso = 0) {
  add({ x, y, d, t: -atraso, f: (k) => { g.strokeStyle = cor; g.lineWidth = 7 * (1 - k) + 1; g.beginPath(); g.arc(x, y, raio * (0.25 + 0.75 * (1 - (1 - k) ** 3)), 0, 7); g.stroke(); } });
}
/** Círculo de invocação: dois anéis com raios girando, na cor do atributo. */
export function selo(x, y, cor, raio = 58) {
  add({ x, y, d: 0.75, a: (k) => Math.sin(Math.PI * Math.min(1, k * 1.05)), f: (k) => {
    g.translate(x, y); g.scale(1, 0.62); g.rotate(k * 2.4); g.strokeStyle = cor; g.lineWidth = 2.5; const r = raio * Math.min(1, k * 3);
    for (const q of [1, 0.72]) { g.beginPath(); g.arc(0, 0, r * q, 0, 7); g.stroke(); }
    g.beginPath(); for (let i = 0; i < 7; i++) { const a = (i * 3 * Math.PI * 2) / 7; g.lineTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72); } g.closePath(); g.stroke();
  } });
  for (let i = 0; i < (calmo ? 4 : 22); i++) { const a = R(0, 7); add({ x: x + Math.cos(a) * raio * 0.8, y: y + Math.sin(a) * raio * 0.45, vx: 0, vy: R(-150, -50), d: R(0.4, 0.9), t: -R(0, 0.25), f: (k, p) => { g.fillStyle = cor; g.fillRect(p.x, p.y, 2.5, 9 * (1 - k) + 2); } }); }
}
export function faiscas(x, y, cor, n = 26, forca = 260) {
  if (calmo) n = Math.min(n, 6);
  for (let i = 0; i < n; i++) { const a = R(0, 7), v = R(0.3, 1) * forca; add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, gv: 260, at: 0.97, d: R(0.3, 0.75), f: (k, p) => { g.strokeStyle = cor; g.lineWidth = 2.6 * (1 - k); g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * 0.045, p.y - p.vy * 0.045); g.stroke(); } }); }
}
/** A carta se quebra em cacos. */
export function cacos(el, cor = '#c9d2ff') {
  const [, , r] = centro(el); if (!r.width) return;
  for (let i = 0; i < (calmo ? 5 : 18); i++) { const x = r.left + Math.random() * r.width, y = r.top + Math.random() * r.height, s = R(5, 13), gi = R(-7, 7), a0 = R(0, 7);
    add({ x, y, vx: (x - r.left - r.width / 2) * 5 + R(-40, 40), vy: (y - r.top - r.height / 2) * 4 - 90, gv: 620, d: R(0.5, 0.85), f: (k, p) => { g.translate(p.x, p.y); g.rotate(a0 + gi * k); g.fillStyle = i % 3 ? cor : '#fff'; g.beginPath(); g.moveTo(-s, -s * 0.5); g.lineTo(s * 0.8, -s * 0.2); g.lineTo(0, s); g.closePath(); g.fill(); } }); }
  anel(r.left + r.width / 2, r.top + r.height / 2, cor, r.width * 0.9, 0.35);
}
/** Corte luminoso entre dois pontos. */
export function corte(x1, y1, x2, y2, cor) {
  add({ d: 0.34, f: (k) => { const e = Math.min(1, k * 2.2), px = x1 + (x2 - x1) * e, py = y1 + (y2 - y1) * e, c = Math.max(0, e - 0.55 + k * 0.4), qx = x1 + (x2 - x1) * c, qy = y1 + (y2 - y1) * c; g.lineCap = 'round'; for (const [l, q] of [[18, cor], [6, '#fff']]) { g.strokeStyle = q; g.lineWidth = l * (1 - k); g.beginPath(); g.moveTo(qx, qy); g.lineTo(px, py); g.stroke(); } } });
}
export function impacto(x, y, cor, forte = 1) {
  add({ d: 0.2, f: (k) => { const gr = g.createRadialGradient(x, y, 0, x, y, 90 * forte); gr.addColorStop(0, '#fff'); gr.addColorStop(0.35, cor); gr.addColorStop(1, 'transparent'); g.fillStyle = gr; g.fillRect(x - 100 * forte, y - 100 * forte, 200 * forte, 200 * forte); } });
  anel(x, y, cor, 80 * forte, 0.45); faiscas(x, y, cor, Math.round(24 * forte), 330 * forte);
}
export function numero(x, y, txt, cor) {
  add({ x, y, d: 1.15, som: true, a: (k) => (k < 0.7 ? 1 : (1 - k) / 0.3), f: (k) => { const s = k < 0.12 ? 0.5 + k * 6 : 1.2 - Math.min(0.2, (k - 0.12) * 1.5); g.translate(Math.min(W - 70, Math.max(70, x)), y - 34 * k); g.scale(s, s); g.font = "800 38px Oxanium,system-ui"; g.textAlign = 'center'; g.lineWidth = 8; g.lineJoin = 'round'; g.strokeStyle = '#0a0c18'; g.strokeText(txt, 0, 0); g.fillStyle = cor; g.fillText(txt, 0, 0); } });
}
export function chuva(cores, n = 90) { if (calmo) return; for (let i = 0; i < n; i++) add({ x: R(0, W), y: R(-H * 0.4, -10), vx: R(-30, 30), vy: R(90, 260), gv: 60, d: R(1.6, 3), som: true, f: (k, p) => { g.translate(p.x, p.y); g.rotate(k * 9 + i); g.fillStyle = cores[i % cores.length]; g.fillRect(-4, -2.5, 8, 5); } }); }
export function tremer(el, f = 8) { if (calmo) return; el.animate([0, 1, 2, 3, 4, 5].map((i) => ({ transform: `translate(${i === 5 ? 0 : R(-f, f)}px,${i === 5 ? 0 : R(-f, f)}px)` })), { duration: 320 }); }
/** O elemento avança até o alvo, bate e volta. Resolve no momento da batida. */
export function investida(el, alvo) {
  const [x1, y1] = centro(el), [x2, y2] = centro(alvo), dx = (x2 - x1) * 0.8, dy = (y2 - y1) * 0.8;
  if (calmo) return Promise.resolve();
  el.style.zIndex = 9;
  el.animate([{ transform: 'none', offset: 0 }, { transform: `translate(${-dx * 0.12}px,${-dy * 0.12}px) scale(1.1)`, offset: 0.35, easing: 'cubic-bezier(.6,0,1,.5)' }, { transform: `translate(${dx}px,${dy}px) scale(1.15)`, offset: 0.6 }, { transform: 'none', offset: 1 }], { duration: 560 }).onfinish = () => (el.style.zIndex = '');
  return new Promise((ok) => setTimeout(ok, 335));
}
