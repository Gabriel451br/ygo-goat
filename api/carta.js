// Entrega a imagem de uma carta a partir do Blob privado. Uso: /api/carta?id=12580477
import { get } from '@vercel/blob';

export default async function handler(req, res) {
  const id = new URL(req.url, 'http://x').searchParams.get('id') || '';
  if (!/^\d{1,9}$/.test(id)) { res.status(400).send('id inválido'); return; }
  const r = await get(`cartas/${id}.jpg`, { access: 'private' }).catch(() => null);
  if (!r || r.statusCode !== 200) { res.status(404).send('não encontrada'); return; }
  res.setHeader('Content-Type', 'image/jpeg');
  res.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');
  const buf = Buffer.from(await new Response(r.stream).arrayBuffer());
  res.status(200).send(buf);
}
