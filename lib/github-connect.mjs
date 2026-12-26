import { randomBytes, createHash, createCipheriv, createDecipheriv, timingSafeEqual } from 'node:crypto';
const rand = () => randomBytes(32).toString('base64url');
const hash = s => createHash('sha256').update(s).digest('base64url');
const equal = (a,b) => typeof a === 'string' && typeof b === 'string' &&
  timingSafeEqual(Buffer.from(hash(a)), Buffer.from(hash(b)));
function config(env) {
  const url = new URL(env.GITHUB_REDIRECT_URI || '');
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET ||
      !env.SOCIAL_SESSION_SECRET || Buffer.byteLength(env.SOCIAL_SESSION_SECRET) < 32 ||
      url.protocol !== 'https:' || url.pathname !== '/api/github-connect' ||
      url.search || url.hash || url.username || url.password) throw Error('Configuration missing');
  return { id: env.GITHUB_CLIENT_ID, secret: env.GITHUB_CLIENT_SECRET,
    redirect: url.href, origin: url.origin,
    key: createHash('sha256').update(env.SOCIAL_SESSION_SECRET).digest() };
}
function seal(data, key, purpose) {
  const iv = randomBytes(12), cipher = createCipheriv('aes-256-gcm',key,iv);
  cipher.setAAD(Buffer.from(purpose));
  const body = Buffer.concat([cipher.update(JSON.stringify(data),'utf8'),cipher.final()]);
  return Buffer.concat([iv,cipher.getAuthTag(),body]).toString('base64url');
}
function unseal(value,key,purpose,now) {
  try {
    if (!value || value.length > 3800 || !/^[A-Za-z0-9_-]+$/.test(value)) return null;
    const b = Buffer.from(value,'base64url');
    if (b.toString('base64url') !== value) return null;
    const c = createDecipheriv('aes-256-gcm',key,b.subarray(0,12));
    c.setAAD(Buffer.from(purpose)); c.setAuthTag(b.subarray(12,28));
    const data = JSON.parse(Buffer.concat([c.update(b.subarray(28)),c.final()]).toString());
    return Number.isFinite(data.exp) && data.exp > now ? data : null;
  } catch { return null; }
}
function read(header,name) {
  return String(header || '').split(';').map(s=>s.trim()).find(s=>s.startsWith(name+'='))?.slice(name.length+1);
}
const cookie = (name,value,age) => name+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+age;
export function createGitHubHandler({env=process.env, fetcher=globalThis.fetch, now=Date.now}={}) {
  return async (req,res) => {
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Referrer-Policy','no-referrer');
    let cfg;
    try { cfg=config(env); } catch { return res.status(503).json({error:'GitHub is not configured.'}); }
    const stateName='__Host-gh_state', sessionName='__Host-gh_session';
    const url=new URL(req.url || '/',cfg.origin);
    const get=(name,purpose)=>unseal(read(req.headers?.cookie,name),cfg.key,purpose,now());
    const redirect=path=>{res.setHeader('Location',path); return res.status(303).end();};
    const action=url.searchParams.get('action');
    if (req.method==='GET' && action==='session') {
      const session=get(sessionName,'session');
      return res.status(200).json(session ? {connected:true,profile:session.profile} : {connected:false});
    }
    if (req.method==='POST' && action==='logout') {
      if (req.headers?.origin!==cfg.origin) return res.status(403).json({error:'Invalid origin.'});
      res.setHeader('Set-Cookie',[cookie(sessionName,'',0),cookie(stateName,'',0)]);
      return res.status(200).json({ok:true});
    }
    if (req.method!=='GET') return res.status(405).json({error:'Method not allowed.'});
    if (action==='login') {
      const state=rand(), verifier=rand();
      const auth=new URL('https://github.com/login/oauth/authorize');
      auth.search=new URLSearchParams({client_id:cfg.id,redirect_uri:cfg.redirect,state,
        code_challenge:hash(verifier),code_challenge_method:'S256'}).toString();
      res.setHeader('Set-Cookie',cookie(stateName,seal({state,verifier,exp:now()+600000},cfg.key,'state'),600));
      return redirect(auth.href);
    }
    if (url.searchParams.has('code') || url.searchParams.has('error')) {
      res.setHeader('Set-Cookie',cookie(stateName,'',0));
      const pending=get(stateName,'state'), code=url.searchParams.get('code');
      if (!pending || !equal(pending.state,url.searchParams.get('state')) || !code || code.length>4096)
        return redirect('/?github=cancelled#social-connect');
      try {
        const tokenResponse=await fetcher('https://github.com/login/oauth/access_token',{
          method:'POST',redirect:'error',headers:{Accept:'application/json','Content-Type':'application/x-www-form-urlencoded'},
          body:new URLSearchParams({client_id:cfg.id,client_secret:cfg.secret,redirect_uri:cfg.redirect,
            code,code_verifier:pending.verifier}).toString(),signal:AbortSignal.timeout(10000)});
        if (!tokenResponse.ok) throw Error();
        const token=await tokenResponse.json();
        if (typeof token.access_token!=='string' || !token.access_token) throw Error();
        const response=await fetcher('https://api.github.com/user',{redirect:'error',
          headers:{Authorization:'Bearer '+token.access_token,Accept:'application/vnd.github+json','User-Agent':'Portfolio-Connect'},
          signal:AbortSignal.timeout(10000)});
        if (!response.ok) throw Error();
        const user=await response.json();
        if (!Number.isSafeInteger(user.id) || typeof user.login!=='string' || !/^[a-zA-Z0-9-]{1,39}$/.test(user.login)) throw Error();
        const profile={login:user.login,name:typeof user.name==='string'?user.name.slice(0,120):''};
        res.setHeader('Set-Cookie',[cookie(stateName,'',0),
          cookie(sessionName,seal({profile,exp:now()+7200000},cfg.key,'session'),7200)]);
        return redirect('/?github=connected#social-connect');
      } catch { return redirect('/?github=failed#social-connect'); }
    }
    return res.status(400).json({error:'Unknown action.'});
  };
}
