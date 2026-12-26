import { createInterviewHandler } from '../lib/studio-interview.mjs';
const handler = createInterviewHandler();
export default async function endpoint(req, res) {
  const result = await handler({ method: req.method, headers: req.headers, body: req.body });
  res.setHeader('Cache-Control', 'no-store');
  if (result.status === 405) res.setHeader('Allow', 'POST');
  return res.status(result.status).json(result.body);
}
