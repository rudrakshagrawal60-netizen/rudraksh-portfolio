/* Portfolio V2 settings. Add only documents you have permission to publish. */
(() => {
  'use strict';
  const githubUser = 'rudrakshagrawal60-netizen';
  const certificates = [
    // Add a file to assets/, then uncomment and update an entry:
    // { title: 'E-Summit Offer Letter', issuer: 'E-Summit IIT Roorkee',
    //   file: 'assets/esummit-offer.pdf' },
    // { title: 'Google Cloud Gen AI Academy', issuer: 'Google Cloud',
    //   file: 'assets/google-cloud.png' },
  ];

  const gallery = document.getElementById('certificateGallery');
  const note = document.getElementById('certificateNote');
  if (gallery && certificates.length) {
    if (note) note.hidden = true;
    certificates.forEach(({ title, issuer, file }) => {
      // Accept local asset filenames only.
      if (!/^assets\/[a-zA-Z0-9_-]+\.(pdf|png|jpe?g|webp)$/i.test(file)) return;
      const card = document.createElement('div');
      card.className = 'v2-document';
      const heading = document.createElement('strong');
      heading.textContent = title;
      const label = document.createElement('p');
      label.textContent = issuer;
      const link = document.createElement('a');
      link.href = file;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'View document ↗';
      card.append(heading, label);
      if (/\.(png|jpe?g|webp)$/i.test(file)) {
        const image = document.createElement('img');
        image.src = file;
        image.alt = title;
        image.loading = 'lazy';
        card.append(image);
      }
      card.append(link);
      gallery.append(card);
    });
    if (note && !gallery.children.length) note.hidden = false;
  }

  const status = document.getElementById('githubStatus');
  const stats = document.getElementById('githubStats');
  const repos = document.getElementById('githubRepos');
  const cacheKey = 'portfolio-v2-github-' + githubUser;
  function renderGitHub(data) {
    if (!stats || !repos || !status) return;
    stats.replaceChildren();
    [['Public repos', data.user.public_repos], ['Followers', data.user.followers],
      ['Following', data.user.following]].forEach(([name, value]) => {
      const card = document.createElement('div');
      card.className = 'v2-stat';
      const number = document.createElement('strong');
      number.textContent = String(value);
      const label = document.createElement('span');
      label.textContent = name;
      card.append(number, label);
      stats.append(card);
    });
    stats.hidden = false;
    repos.replaceChildren();
    data.repos.forEach((repo) => {
      if (typeof repo.html_url !== 'string' ||
          !repo.html_url.startsWith('https://github.com/' + githubUser + '/')) return;
      const item = document.createElement('div');
      item.className = 'v2-repo';
      const link = document.createElement('a');
      link.href = repo.html_url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = repo.name + ' ↗';
      const info = document.createElement('p');
      info.textContent = (repo.language || 'Repository') + ' · ' + repo.stargazers_count + ' stars';
      item.append(link, info);
      repos.append(item);
    });
    status.textContent = 'Recently updated public repositories';
  }
  async function loadGitHub() {
    if (!status || !stats || !repos) return;
    try {
      const saved = JSON.parse(localStorage.getItem(cacheKey) || 'null');
      if (saved && Date.now() - saved.time < 600000) {
        renderGitHub(saved.data);
        return;
      }
    } catch (_) { /* Storage may be disabled. */ }
    try {
      const base = 'https://api.github.com/users/' + encodeURIComponent(githubUser);
      const responses = await Promise.all([
        fetch(base, { headers: { Accept: 'application/vnd.github+json' } }),
        fetch(base + '/repos?sort=updated&per_page=5&type=owner', {
          headers: { Accept: 'application/vnd.github+json' }
        })
      ]);
      if (responses.some((response) => !response.ok)) throw new Error('GitHub unavailable');
      const [user, list] = await Promise.all(responses.map((response) => response.json()));
      if (!Array.isArray(list) || typeof user.public_repos !== 'number') throw new Error('Invalid response');
      const data = { user, repos: list };
      renderGitHub(data);
      try { localStorage.setItem(cacheKey, JSON.stringify({ time: Date.now(), data })); } catch (_) {}
    } catch (_) {
      status.textContent = 'GitHub data is unavailable right now. Open the profile below to view it.';
    }
  }
  const showcase = document.getElementById('showcase');
  if (showcase && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        loadGitHub();
      }
    }, { rootMargin: '300px' });
    observer.observe(showcase);
  } else {
    loadGitHub();
  }

  document.getElementById('v2ResumeBtn')?.addEventListener('click', () => {
    document.getElementById('openResumeBtn')?.click();
  });
  if ('serviceWorker' in navigator && window.isSecureContext) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
})();