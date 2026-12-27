// uso (na pasta app): node tools/arena.mjs ../engine-src/ai.mjs ../engine-src/ai.mjs <n> <deckA> <deckB> [nivelIA 1-5]
import createCore from 'ocgcore-wasm';
import { readFileSync } from 'node:fs';
import { Duel, makeCardReader } from '../engine-src/duel.mjs';
const [, , fa, fb, n = '10', da = 'yugi', db = 'kaiba', nivel = '5'] = process.argv;
const { AI: A } = await import(new URL(fa, import.meta.url).href); const { AI: B } = await import(new URL(fb, import.meta.url).href);
const D = new URL('../public', import.meta.url).pathname;
const table = JSON.parse(readFileSync(D + '/engine/data/cards_ocg.json')); const scripts = JSON.parse(readFileSync(D + '/engine/data/scripts.json'));
const decks = JSON.parse(readFileSync(D + '/data/decks.json'));
const camp = JSON.parse(readFileSync(D + '/data/campanha.json'));
const deck = (k) => decks[k] || [...camp.oponentes, ...camp.extras].find((o) => o.id === k)?.deck || camp.starters[k]?.deck;
const core = await createCore({ sync: true });
const cardReader = makeCardReader(table); const scriptReader = (nm) => scripts[nm] ?? null;
let wa = 0, wb = 0, dr = 0, turns = 0; const t0 = Date.now();
for (let g = 0; g < +n; g++) {
  const swap = g % 2 === 1; // alterna quem começa
  const a = new A({ cardReader, profile: { nivel: +nivel } }), b = new B({ cardReader, profile: { nivel: +nivel } });
  const ctl = swap ? [b, a] : [a, b]; const dk = swap ? [deck(db), deck(da)] : [deck(da), deck(db)];
  const duel = new Duel({ core, cardReader, scriptReader, decks: dk, controllers: ctl, seed: 1000 + g });
  let r; try { r = duel.runToEnd(); } catch (e) { console.log('erro', e.message); dr++; duel.destroy(); continue; }
  duel.destroy(); turns += r.turns;
  const winA = (r.winner === 0 && !swap) || (r.winner === 1 && swap);
  if (r.winner === 2 || r.winner === null) dr++; else if (winA) wa++; else wb++;
}
console.log(`${fa}(${da}) x ${fb}(${db}) nivel ${nivel}: A ${wa} · B ${wb} · emp ${dr} | turnos médios ${(turns / +n).toFixed(1)} | ${((Date.now() - t0) / 1000).toFixed(0)}s`);
