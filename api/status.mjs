// Edit this allowlist to match your public deployments.
const PROJECTS = [
  { id: 'omnivoice', name: 'OmniVoice Assistant', url: 'https://omnivoice-assistant.vercel.app' },
  { id: 'flipent', name: 'Flipent E-Commerce', url: 'https://flipent-store.vercel.app' }
];

export async function checkProject(project, fetcher = fetch) {
  const signal = AbortSignal.timeout(6000);
  try {
    const options = { method: 'HEAD', redirect: 'manual', signal };
    let response = await fetcher(project.url, options);
    if (response.status === 405 || response.status === 501) {
      response = await fetcher(project.url, { ...options, method: 'GET' });
      await response.body?.cancel().catch(() => {});
    }
    const code = response.status;
    let state = 'unknown';
    if (code >= 200 && code < 300) state = 'reachable';
    else if (code >= 300 && code < 400) state = 'redirect';
    else if (code === 404 || code === 410 || code >= 500) state = 'error';
    else if (code === 401 || code === 403 || code === 429) state = 'restricted';
    return { ...project, state, httpStatus: code };
  } catch (_) {
    return { ...project, state: 'unknown', httpStatus: null };
  }
}

let cached = null;
let pending = null;
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Use GET.' });
  }
  try {
    if (!cached || Date.now() - cached.time > 120000) {
      if (!pending) {
        pending = Promise.all(PROJECTS.map((project) => checkProject(project)))
          .then((projects) => {
            cached = { time: Date.now(), projects };
            return cached;
          }).finally(() => { pending = null; });
      }
      await pending;
    }
    res.setHeader('Cache-Control', 'public, s-maxage=120, stale-while-revalidate=120');
    return res.status(200).json({
      checkedAt: new Date(cached.time).toISOString(),
      projects: cached.projects
    });
  } catch (_) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(503).json({ error: 'Status checks unavailable.' });
  }
}