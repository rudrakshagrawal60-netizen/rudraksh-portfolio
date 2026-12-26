import { createAIHandler } from '../lib/ai-core.mjs';

const handle = createAIHandler();
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Use POST.' });
  }
  if (Number(req.headers['content-length'] || 0) > 2900000)
    return res.status(413).json({ error: 'Request too large.' });
  try {
    const result = await handle({ method: req.method, headers: req.headers, body: req.body });
    return res.status(result.status).json(result.body);
  } catch (_) {
    return res.status(400).json({ error: 'Invalid request.' });
  }
}