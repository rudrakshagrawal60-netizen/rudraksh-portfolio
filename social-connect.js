(() => {
  if (document.getElementById('social-connect')) return;
  const section=document.createElement('section');
  section.id='social-connect'; section.className='social-connect';
  section.innerHTML=`<div class="social-connect-inner">
    <h2>Connect accounts</h2>
    <p>Sign in with your GitHub or LinkedIn account to connect this browser session.</p>
    <div class="social-connect-actions">
      <a href="/api/github-connect?action=login">Connect GitHub</a>
      <a href="/api/linkedin-auth?action=login&amp;mode=recruiter">Connect LinkedIn</a>
      <button type="button" hidden>Disconnect GitHub</button>
    </div>
    <p role="status" id="social-github-status">Checking GitHub connection…</p>
    <a id="social-github-profile" hidden target="_blank" rel="noopener noreferrer">View GitHub profile</a>
    <p>GitHub uses your public username and name for a two-hour browser session. No access token is stored. LinkedIn connection status and sign out are available in LinkedIn Connection.</p>
    <a href="#linkedin-connect">LinkedIn Connection</a>
  </div>`;
  const anchor=document.getElementById('linkedin-connect') || document.getElementById('showcase');
  if (anchor) anchor.insertAdjacentElement('afterend',section);
  else (document.querySelector('main') || document.body).append(section);
  const status=section.querySelector('[role=status]'), button=section.querySelector('button');
  const profile=section.querySelector('#social-github-profile');
  async function refresh() {
    try {
      const r=await fetch('/api/github-connect?action=session',{cache:'no-store'});
      if (!r.ok) throw Error();
      const data=await r.json();
      button.hidden=!data.connected; profile.hidden=!data.connected;
      if (data.connected && /^[a-zA-Z0-9-]{1,39}$/.test(data.profile?.login)) {
        status.textContent='GitHub connected as @'+data.profile.login;
        profile.href='https://github.com/'+data.profile.login;
      } else {
        button.hidden=true; profile.hidden=true;
        const result=new URLSearchParams(location.search).get('github');
        status.textContent=result==='failed'?'GitHub sign-in failed. Check Vercel settings.':
          result==='cancelled'?'GitHub sign-in cancelled or expired.':'GitHub not connected.';
      }
    } catch { status.textContent='GitHub needs the configured Vercel backend.'; }
  }
  button.addEventListener('click',async()=>{
    try {
      const r=await fetch('/api/github-connect?action=logout',{method:'POST'});
      if (!r.ok) throw Error();
      history.replaceState(null,'',location.pathname+'#social-connect');
      await refresh();
    } catch { status.textContent='Could not disconnect. Try again.'; }
  });
  void refresh();
})();
