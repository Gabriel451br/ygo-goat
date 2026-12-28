// Música e efeitos originais, gerados na hora com Web Audio (nenhum arquivo de som).
let ctx = null, mestre, musica, efeitos, tocando = null, relogio = null, passo = 0, prox = 0, pedida = null;
const pref = (() => { try { return { musica: true, efeitos: true, ...JSON.parse(localStorage.getItem('ygo-som') || '{}') }; } catch { return { musica: true, efeitos: true }; } })();
export const som = () => ({ ...pref });
export function ajustarSom(k, v) {
  pref[k] = v; try { localStorage.setItem('ygo-som', JSON.stringify(pref)); } catch {}
  if (ctx) { musica.gain.setTargetAtTime(pref.musica ? 0.2 : 0, ctx.currentTime, 0.1); efeitos.gain.setTargetAtTime(pref.efeitos ? 0.5 : 0, ctx.currentTime, 0.02); }
  if (pref.musica && pedida) tocar(pedida);
}
function ligar() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return false;
    ctx = new C(); mestre = ctx.createDynamicsCompressor(); mestre.connect(ctx.destination);
    musica = ctx.createGain(); musica.gain.value = pref.musica ? 0.2 : 0; musica.connect(mestre);
    efeitos = ctx.createGain(); efeitos.gain.value = pref.efeitos ? 0.5 : 0; efeitos.connect(mestre);
  }
  if (ctx.state !== 'running') ctx.resume(); // no iPhone também existe 'interrupted'
  return true;
}
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
function nota(dest, tipo, f, t, dur, vol, f2 = null, corte = 0) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  if (corte) { const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = corte; o.connect(l); l.connect(g); } else o.connect(g);
  g.connect(dest); o.start(t); o.stop(t + dur + 0.03);
}
let ruidoBuf;
function ruido(dest, t, dur, vol, f = 1500, tipo = 'bandpass', f2 = null) {
  if (!ruidoBuf) { ruidoBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = ruidoBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = ruidoBuf; s.loop = true; b.type = tipo; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(b); b.connect(g); g.connect(dest); s.start(t); s.stop(t + dur + 0.03);
}
// Temas próprios. ac = acordes (4 compassos ou mais), arp/baixo/melodia em graus do acorde; 0 = pausa na melodia (null).
const TEMAS = {
  mapa: { bpm: 96, ac: [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59], [57, 60, 64], [50, 53, 57], [55, 59, 62], [57, 60, 64]], arp: [0, 1, 2, 1, 0, 2, 1, 2], onda: 'triangle', bat: 0,
    mel: [76, , , 74, 72, , 71, , 69, , , , 72, , , , 74, , , 72, 71, , 67, , 71, , , , , , , , 76, , 77, 76, 72, , 69, , 74, , , 72, 69, , , , 71, , 72, , 74, , 71, , 69, , , , , , , ,] },
  duelo: { bpm: 128, ac: [[50, 53, 57], [50, 53, 57], [46, 50, 53], [48, 52, 55], [50, 53, 57], [55, 58, 62], [46, 50, 53], [45, 49, 52]], arp: [0, 2, 1, 2, 0, 2, 1, 2], onda: 'square', bat: 1,
    mel: [74, , 77, , 81, , , 79, 77, , 76, , 74, , , , 70, , 74, , 77, , , 76, 72, , 76, , 79, , , , 81, , , 79, 77, , 74, , 79, , 77, , 74, , 70, , 77, , 76, , 74, , 73, , 76, , , , 73, , 69, ,] },
  chefe: { bpm: 146, ac: [[48, 51, 55], [48, 51, 55], [44, 48, 51], [47, 50, 53], [48, 51, 55], [53, 56, 60], [49, 53, 56], [43, 47, 50]], arp: [0, 0, 2, 0, 1, 0, 2, 1], onda: 'sawtooth', bat: 2,
    mel: [84, , , 83, 84, , 79, , 75, , 79, , 84, , 87, , 80, , , 79, 80, , 75, , 83, , 80, , 77, , 74, , 84, , 87, , 91, , 89, 87, 84, , 80, , 77, , 80, , 85, , , 84, 80, , 77, , 79, , 83, , 86, , 83, ,] },
};
function agenda() {
  if (!tocando || !ctx) return;
  const T = TEMAS[tocando], dt = 60 / T.bpm / 2;
  if (prox < ctx.currentTime - 0.5) prox = ctx.currentTime + 0.05;
  while (prox < ctx.currentTime + 0.25) {
    const c = T.ac[Math.floor(passo / 8) % T.ac.length], i = passo % 8;
    nota(musica, T.onda, hz(c[T.arp[i]] + 12), prox, dt * 0.9, T.onda === 'triangle' ? 0.16 : 0.05, null, 2200);
    if (i % 4 === 0 || (T.bat && i === 6)) nota(musica, 'triangle', hz(c[0] - 12), prox, dt * 1.8, 0.34);
    const m = T.mel[passo % T.mel.length]; if (m) nota(musica, T.bat ? 'square' : 'triangle', hz(m), prox, dt * 2.1, T.bat ? 0.07 : 0.15, null, 3000);
    if (T.bat) { if (i % 4 === 0) nota(musica, 'sine', 130, prox, 0.14, 0.5, 45); if (i % 4 === 2) ruido(musica, prox, 0.11, 0.16, 1900); ruido(musica, prox, 0.03, 0.05, 7000, 'highpass'); if (T.bat > 1 && i % 2) nota(musica, 'sine', 100, prox, 0.09, 0.28, 45); }
    prox += dt; passo++;
  }
}
/** Troca a música ('mapa' | 'duelo' | 'chefe' | null). Antes do primeiro toque na tela o navegador não deixa soar; fica guardada. */
export function tocar(nome) {
  pedida = nome;
  if (!ctx || !pref.musica) return;
  if (tocando === nome) return;
  tocando = nome; passo = 0; prox = ctx.currentTime + 0.08; clearInterval(relogio); relogio = null;
  if (nome) relogio = setInterval(agenda, 90);
}
const FX = {
  toque: (t) => nota(efeitos, 'triangle', 660, t, 0.06, 0.16, 880),
  carta: (t) => ruido(efeitos, t, 0.09, 0.3, 2600, 'bandpass', 900),
  compra: (t) => { ruido(efeitos, t, 0.12, 0.3, 1200, 'bandpass', 3600); nota(efeitos, 'sine', 740, t + 0.05, 0.1, 0.12); },
  baixa: (t) => { ruido(efeitos, t, 0.1, 0.35, 700); nota(efeitos, 'sine', 160, t, 0.12, 0.4, 90); },
  invoca: (t) => { nota(efeitos, 'sawtooth', 110, t, 0.45, 0.2, 440, 1800); [0, 4, 7, 12].forEach((k, i) => nota(efeitos, 'triangle', hz(62 + k), t + 0.12 + i * 0.05, 0.35, 0.16)); },
  especial: (t) => { nota(efeitos, 'sawtooth', 90, t, 0.6, 0.25, 720, 2600); [0, 3, 7, 10, 15].forEach((k, i) => nota(efeitos, 'square', hz(64 + k), t + 0.1 + i * 0.05, 0.3, 0.08)); ruido(efeitos, t, 0.6, 0.15, 400, 'bandpass', 5000); },
  magia: (t) => [0, 5, 9, 14].forEach((k, i) => nota(efeitos, 'sine', hz(74 + k), t + i * 0.06, 0.3, 0.18)),
  armadilha: (t) => [0, -3, -6, 3].forEach((k, i) => nota(efeitos, 'square', hz(64 + k), t + i * 0.07, 0.22, 0.09)),
  ataque: (t) => { ruido(efeitos, t, 0.22, 0.5, 4200, 'bandpass', 600); nota(efeitos, 'sawtooth', 500, t, 0.18, 0.12, 120); },
  impacto: (t) => { nota(efeitos, 'sine', 150, t, 0.4, 0.9, 38); ruido(efeitos, t, 0.3, 0.6, 900, 'lowpass', 150); },
  destroi: (t) => { ruido(efeitos, t, 0.45, 0.5, 3200, 'bandpass', 250); for (let i = 0; i < 5; i++) nota(efeitos, 'triangle', 1800 - i * 260 + (i % 2) * 300, t + i * 0.04, 0.09, 0.09); },
  dano: (t) => { nota(efeitos, 'sawtooth', 220, t, 0.32, 0.25, 70); ruido(efeitos, t, 0.18, 0.3, 500, 'lowpass'); },
  cura: (t) => [0, 4, 7, 12, 16].forEach((k, i) => nota(efeitos, 'sine', hz(72 + k), t + i * 0.05, 0.25, 0.14)),
  fase: (t) => { nota(efeitos, 'triangle', 520, t, 0.1, 0.16); nota(efeitos, 'triangle', 780, t + 0.06, 0.14, 0.14); },
  turno: (t) => { ruido(efeitos, t, 0.35, 0.18, 500, 'bandpass', 3000); [0, 7, 12].forEach((k, i) => nota(efeitos, 'triangle', hz(57 + k), t + i * 0.07, 0.4, 0.18)); },
  corrente: (t) => { [0, 1].forEach((i) => nota(efeitos, 'square', 1200 - i * 300, t + i * 0.06, 0.07, 0.09)); },
  vitoria: (t) => [[60, 0], [64, 0.12], [67, 0.24], [72, 0.36], [71, 0.6], [72, 0.72], [76, 0.84], [79, 1]].forEach(([n, d]) => { nota(efeitos, 'square', hz(n), t + d, 0.3, 0.12, null, 3000); nota(efeitos, 'triangle', hz(n - 12), t + d, 0.4, 0.2); }),
  derrota: (t) => [[60, 0], [58, 0.25], [55, 0.5], [51, 0.75], [48, 1]].forEach(([n, d]) => nota(efeitos, 'triangle', hz(n), t + d, 0.5, 0.22)),
  rasga: (t) => { ruido(efeitos, t, 0.34, 0.5, 1800, 'bandpass', 6500); ruido(efeitos, t + 0.3, 0.3, 0.35, 700, 'lowpass', 180); nota(efeitos, 'sine', 300, t + 0.3, 0.45, 0.16, 900); },
  suspense: (t) => { [0, 1, 6, 7].forEach((k, i) => nota(efeitos, 'triangle', hz(55 + k), t + i * 0.13, 0.5, 0.13)); },
  nivel: (t) => [0, 4, 7, 12, 7, 12, 16].forEach((k, i) => nota(efeitos, 'square', hz(67 + k), t + i * 0.08, 0.2, 0.1, null, 3500)),
  dado: (t) => { [0, 0.16, 0.33, 0.52, 0.74, 0.98, 1.2].forEach((d, i) => { ruido(efeitos, t + d, 0.05, 0.5 - i * 0.05, 2600 - i * 180, 'bandpass', 1200); nota(efeitos, 'triangle', 330 - i * 22, t + d, 0.05, 0.22 - i * 0.02); }); },
  moeda: (t) => { nota(efeitos, 'square', 988, t, 0.07, 0.1); nota(efeitos, 'square', 1319, t + 0.07, 0.22, 0.1); },
  rara: (t) => { for (let i = 0; i < 8; i++) nota(efeitos, 'sine', hz(76 + [0, 4, 7, 11, 12, 16, 19, 24][i]), t + i * 0.05, 0.35, 0.13); },
  erro: (t) => { nota(efeitos, 'square', 180, t, 0.12, 0.12); nota(efeitos, 'square', 140, t + 0.1, 0.16, 0.12); },
};
export function efeito(nome) { if (!pref.efeitos || !ctx || ctx.state !== 'running') return; try { FX[nome]?.(ctx.currentTime + 0.005); } catch {} }
const acorda = () => { if (ligar() && pedida && !tocando) tocar(pedida); };
/** Liga os toques de uma tela ao som (cada parte do jogo chama com o próprio documento). */
export function escutar(doc) {
  for (const e of ['pointerdown', 'keydown', 'touchend']) doc.addEventListener(e, acorda, { passive: true });
  doc.addEventListener('click', (ev) => { if (ev.target.closest?.('button,.btn,a,[data-k]')) efeito('toque'); }, true);
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });
