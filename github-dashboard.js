(() => {
  "use strict";
  const username = "rudrakshagrawal60-netizen";
  if (document.getElementById("px3-github")) return;
  const section = document.createElement("section");
  section.id = "px3-github";
  section.className = "px3";
  section.innerHTML = '<div class="px3-wrap"><p class="px3-kicker">Public activity</p>' +
    '<h2>GitHub Dashboard</h2><p>Public profile statistics and recently updated repositories.</p>' +
    '<div class="px3-card"><div class="px3-tabs"><button type="button" id="px3-refresh">Refresh GitHub data</button>' +
    '<a class="px3-link" href="https://github.com/' + username +
    '" target="_blank" rel="noopener noreferrer">GitHub profile</a></div>' +
    '<p id="px3-gh-status" role="status" aria-live="polite">Waiting to load public data.</p>' +
    '<div class="px3-stats" id="px3-gh-stats"></div><div id="px3-gh-repos"></div></div></div>';
  const contact = document.getElementById("contact");
  if (contact) contact.before(section);
  else (document.querySelector("main") || document.body).appendChild(section);

  const status = section.querySelector("#px3-gh-status");
  const stats = section.querySelector("#px3-gh-stats");
  const repos = section.querySelector("#px3-gh-repos");
  const refresh = section.querySelector("#px3-refresh");
  const cacheKey = "px3-github-v1-" + username;
  const ttl = 10 * 60 * 1000;
  let busy = false, nextAllowed = 0, started = false;

  function cached() {
    try {
      const data = JSON.parse(sessionStorage.getItem(cacheKey) || "null");
      return data && Array.isArray(data.repos) && data.user &&
        Date.now() - data.time < ttl ? data : null;
    } catch (_) { return null; }
  }

  async function getJSON(url) {
    const response = await fetch(url, { headers: { Accept: "application/vnd.github+json" } });
    if (!response.ok) {
      const reset = Number(response.headers.get("x-ratelimit-reset")) * 1000;
      const retry = Number(response.headers.get("retry-after")) * 1000;
      if (response.status === 403 || response.status === 429) {
        nextAllowed = Math.max(Date.now() + 60000, reset || 0, Date.now() + (retry || 0));
        throw new Error("GitHub rate limit or access restriction. Try again later.");
      }
      throw new Error("GitHub returned HTTP " + response.status + ".");
    }
    return response.json();
  }

  function render(data, fromCache) {
    stats.replaceChildren();
    const stars = data.repos.reduce((sum, repo) => sum + (Number(repo.stargazers_count) || 0), 0);
    for (const [label, value] of [
      ["Public repositories", data.user.public_repos],
      ["Followers", data.user.followers],
      ["Stars in loaded repos", stars]
    ]) {
      const item = document.createElement("div");
      item.className = "px3-stat";
      const number = document.createElement("strong");
      number.textContent = String(value ?? 0);
      const caption = document.createElement("span");
      caption.textContent = label;
      item.append(number, caption);
      stats.appendChild(item);
    }

    repos.replaceChildren();
    const heading = document.createElement("h3");
    heading.textContent = "Recent repositories";
    repos.appendChild(heading);
    const list = document.createElement("div");
    list.className = "px3-repo-list";
    for (const repo of data.repos.slice(0, 6)) {
      const item = document.createElement("article");
      item.className = "px3-repo";
      const link = document.createElement("a");
      link.href = "https://github.com/" + encodeURIComponent(username) + "/" + encodeURIComponent(repo.name);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = repo.name;
      const detail = document.createElement("p");
      detail.textContent = repo.description || "No description provided.";
      const meta = document.createElement("p");
      meta.textContent = (repo.language || "Language not listed") + " · " +
        (Number(repo.stargazers_count) || 0) + " stars";
      item.append(link, detail, meta);
      list.appendChild(item);
    }
    repos.appendChild(list);
    status.textContent = (fromCache ? "Cached public data. " : "Public data updated. ") +
      "Stars cover the " + data.repos.length + " loaded repositories, excluding forks.";
  }

  async function load(force = false) {
    if (busy) return;
    const data = cached();
    if (data && !force) { render(data, true); return; }
    if (Date.now() < nextAllowed) {
      status.textContent = "Please wait until " + new Date(nextAllowed).toLocaleTimeString() + " before refreshing.";
      return;
    }
    busy = true;
    refresh.disabled = true;
    status.textContent = "Loading public GitHub data…";
    try {
      const user = await getJSON("https://api.github.com/users/" + encodeURIComponent(username));
      const all = await getJSON("https://api.github.com/users/" + encodeURIComponent(username) +
        "/repos?type=owner&sort=updated&per_page=100");
      const result = { time: Date.now(), user, repos: all.filter(repo => !repo.fork) };
      try { sessionStorage.setItem(cacheKey, JSON.stringify(result)); } catch (_) {}
      nextAllowed = Date.now() + 60000;
      render(result, false);
    } catch (error) {
      if (data) render(data, true);
      status.textContent = (data ? "Showing cached data. " : "") +
        (error.message || "Could not load GitHub data.");
    } finally {
      busy = false;
      refresh.disabled = false;
    }
  }

  refresh.addEventListener("click", () => load(true));
  function start() {
    if (started) return;
    started = true;
    load();
  }
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        start();
      }
    }, { rootMargin: "150px" });
    observer.observe(section);
  } else start();
})();
