// Baixa as imagens das cartas da YGOPRODeck UMA vez e guarda no Blob privado do projeto.
// Uso: /api/sync?from=0&n=150&chave=...  (idempotente: pula o que já foi salvo)
// Fica desligada: só funciona se a variável SYNC_CHAVE existir no projeto da Vercel e a chave enviada for igual.
import { put, head, BlobNotFoundError } from '@vercel/blob';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

let SENHAS = null;
function senhas() {
  if (!SENHAS) SENHAS = JSON.parse(readFileSync(join(process.cwd(), 'public/data/cartas_goat.json'), 'utf8')).map((c) => c.senha);
  return SENHAS;
}

const ORIGEM = (s) => `https://images.ygoprodeck.com/images/cards/${s}.jpg`;
const PAUSA_MS = 220; // ~4,5 req/s, bem abaixo do limite de 20/s da YGOPRODeck
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

async function existe(path) {
  try { await head(path); return true; }
  catch (e) { if (e instanceof BlobNotFoundError) return false; throw e; }
}

export default async function handler(req, res) {
  const url = new URL(req.url, 'http://x');
  if (!process.env.SYNC_CHAVE || url.searchParams.get('chave') !== process.env.SYNC_CHAVE) { res.status(404).send('não encontrada'); return; }
  const SENHAS = senhas();
  const from = Math.max(0, parseInt(url.searchParams.get('from') || '0', 10));
  const n = Math.min(200, Math.max(1, parseInt(url.searchParams.get('n') || '150', 10)));
  const lote = SENHAS.slice(from, from + n);
  const inicio = Date.now();
  const r = { from, n: lote.length, total: SENHAS.length, salvas: 0, ja_existiam: 0, falhas: [] };

  for (const s of lote) {
    if (Date.now() - inicio > 270000) { r.parou_por_tempo = true; break; }
    const path = `cartas/${s}.jpg`;
    try {
      if (await existe(path)) { r.ja_existiam++; continue; }
      const resp = await fetch(ORIGEM(s), { headers: { 'User-Agent': 'ygo-goat-pessoal/1.0' } });
      if (!resp.ok) { r.falhas.push({ s, status: resp.status }); await dormir(PAUSA_MS); continue; }
      const buf = Buffer.from(await resp.arrayBuffer());
      await put(path, buf, { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'image/jpeg' });
      r.salvas++;
    } catch (e) {
      r.falhas.push({ s, erro: String(e && e.message || e).slice(0, 160) });
    }
    await dormir(PAUSA_MS);
  }
  r.proximo = from + lote.length < SENHAS.length ? from + lote.length : null;
  r.segundos = Math.round((Date.now() - inicio) / 1000);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).send(JSON.stringify(r));
}
