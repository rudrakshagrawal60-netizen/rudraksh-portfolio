import test from 'node:test';
import assert from 'node:assert/strict';
import { createGitHubHandler } from '../lib/github-connect.mjs';
const env={GITHUB_CLIENT_ID:'id',GITHUB_CLIENT_SECRET:'secret',
  SOCIAL_SESSION_SECRET:'a'.repeat(32),GITHUB_REDIRECT_URI:'https://example.com/api/github-connect'};
function response() {
  return {headers:{},code:200,body:null,setHeader(k,v){this.headers[k]=v;},
    status(n){this.code=n;return this;},json(v){this.body=v;return this;},end(){return this;}};
}
async function request(handler,url,headers={},method='GET') {
  const r=response(); await handler({url,headers,method},r); return r;
}
test('reject missing configuration and logout from foreign origin',async()=>{
  assert.equal((await request(createGitHubHandler({env:{}}),'/?action=session')).code,503);
  assert.equal((await request(createGitHubHandler({env}),'/?action=logout',{origin:'https://evil.test'},'POST')).code,403);
});
test('PKCE login and state validation, profile session',async()=>{
  const calls=[];
  const handler=createGitHubHandler({env,fetcher:async(url,opts)=>{
    calls.push([url,opts]);
    return {ok:true,json:async()=>url.includes('access_token')?{access_token:'secret-token'}:{id:42,login:'demo',name:'Demo'}};
  }});
  const login=await request(handler,'/?action=login');
  const auth=new URL(login.headers.Location);
  assert.equal(auth.searchParams.get('code_challenge_method'),'S256');
  const state=auth.searchParams.get('state'), cookie=login.headers['Set-Cookie'].split(';')[0];
  const bad=await request(handler,'/?code=abc&state=wrong',{cookie});
  assert.match(bad.headers.Location,/cancelled/); assert.equal(calls.length,0);
  const cb=await request(handler,'/?code=abc&state='+state,{cookie});
  assert.match(cb.headers.Location,/connected/);
  assert.match(calls[0][1].body,/code_verifier=/);
  const session=cb.headers['Set-Cookie'][1].split(';')[0];
  const info=await request(handler,'/?action=session',{cookie:session});
  assert.deepEqual(info.body.profile,{login:'demo',name:'Demo'});
  assert.equal(info.body.connected,true);
  assert.equal((await request(handler,'/?action=session',{cookie:session+'x'})).body.connected,false);
});
