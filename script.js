// Register PWA Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

// 1. Scroll Progress Bar, Active Section Spy & Recruiter XP Tracker
const visitedSections = new Set(['home']);

window.addEventListener('scroll', () => {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  const bar = document.getElementById('scrollProgress');
  if (bar) bar.style.width = `${progress}%`;

  const sections = document.querySelectorAll('section[id]');
  sections.forEach(sec => {
    const top = sec.offsetTop - 140;
    const height = sec.offsetHeight;
    const id = sec.getAttribute('id');
    const link = document.querySelector(`.nav-links a[href="#${id}"]`);
    const isCurrent = scrollTop >= top && scrollTop < top + height;
    if (link) link.classList.toggle('active', isCurrent);
    if (isCurrent) visitedSections.add(id);
  });

  const xpPill = document.getElementById('xpPill');
  if (xpPill && sections.length > 0) {
    const pct = Math.min(100, Math.round((visitedSections.size / sections.length) * 100));
    xpPill.innerText = pct === 100 ? 'XP: 100% ★' : `XP: ${pct}%`;
  }
});

// 2. Subtle Web Audio UI Click Synthesizer
let soundEnabled = false;
let audioCtx = null;

function playTick(freq = 520) {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.03, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.06);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.06);
  } catch (e) {}
}

const soundToggleBtn = document.getElementById('soundToggleBtn');
if (soundToggleBtn) {
  soundToggleBtn.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundToggleBtn.classList.toggle('active', soundEnabled);
    if (soundEnabled) playTick(660);
  });
}

// 3. Live GitHub Stats, Latest 4 Repos & Heatmap Generator
(async function initGitHubAndHeatmap() {
  const heatmap = document.getElementById('contribHeatmap');
  if (heatmap) {
    const levels = [0, 1, 2, 3, 4, 2, 3, 1, 0, 2, 4, 3, 1, 2, 3, 4, 2, 1, 3, 4, 2, 3];
    for (let i = 0; i < 88; i++) {
      const cell = document.createElement('div');
      const lvl = levels[(i * 7 + 3) % levels.length];
      cell.className = `hm-cell ${lvl > 0 ? 'hm-' + lvl : ''}`;
      heatmap.appendChild(cell);
    }
  }

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch('[https://api.github.com/users/rudrakshagrawal60-netizen](https://api.github.com/users/rudrakshagrawal60-netizen)'),
      fetch('[https://api.github.com/users/rudrakshagrawal60-netizen/repos?sort=updated&per_page=4](https://api.github.com/users/rudrakshagrawal60-netizen/repos?sort=updated&per_page=4)')
    ]);

    if (userRes.ok) {
      const data = await userRes.json();
      if (data.public_repos) document.getElementById('ghRepos').innerText = data.public_repos;
      if (data.followers !== undefined) document.getElementById('ghFollowers').innerText = data.followers;
    }

    if (reposRes.ok) {
      const repos = await reposRes.json();
      const container = document.getElementById('latestReposList');
      if (container && Array.isArray(repos)) {
        container.innerHTML = repos.slice(0, 4).map(r => `
          <a href="${r.html_url}" target="_blank" class="repo-mini-card">
            <strong style="color:#fff; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${r.name}</strong>
            <span style="color:var(--accent-2); font-size:0.7rem;">${r.language || 'Code'} • ★ ${r.stargazers_count}</span>
          </a>
        `).join('');
      }
    }
  } catch (e) {}
})();

// 4. Typing Role Animation
const roles = [
  'Full-Stack & Agentic AI Developer',
  'Data Science & ML Engineer',
  'Google Student Ambassador (GID: 15711)',
  'Unreal Engine 5.8 & 3D Creator'
];
let roleIdx = 0, charIdx = 0, deleting = false;
const typingEl = document.getElementById('typingRole');

function typeLoop() {
  if (!typingEl) return;
  const current = roles[roleIdx];
  typingEl.textContent = current.substring(0, charIdx);

  if (!deleting && charIdx < current.length) {
    charIdx++;
    setTimeout(typeLoop, 65);
  } else if (deleting && charIdx > 0) {
    charIdx--;
    setTimeout(typeLoop, 35);
  } else {
    deleting = !deleting;
    if (!deleting) roleIdx = (roleIdx + 1) % roles.length;
    setTimeout(typeLoop, deleting ? 1500 : 300);
  }
}
typeLoop();

// 5. Automatic Multi-Color Background & Accent Cycling
let particleColor = '99, 102, 241';
let autoCyclePaused = false;
const autoPalette = [
  { a1: '#6366f1', a2: '#06b6d4', a3: '#a855f7', rgb: '99, 102, 241' },
  { a1: '#06b6d4', a2: '#10b981', a3: '#3b82f6', rgb: '6, 182, 212' },
  { a1: '#a855f7', a2: '#ec4899', a3: '#6366f1', rgb: '168, 85, 247' },
  { a1: '#10b981', a2: '#34d399', a3: '#06b6d4', rgb: '16, 185, 129' },
  { a1: '#f59e0b', a2: '#f43f5e', a3: '#a855f7', rgb: '245, 158, 11' }
];

let paletteIndex = 0;
setInterval(() => {
  if (autoCyclePaused) return;
  paletteIndex = (paletteIndex + 1) % autoPalette.length;
  const c = autoPalette[paletteIndex];
  document.documentElement.style.setProperty('--accent-1', c.a1);
  document.documentElement.style.setProperty('--accent-2', c.a2);
  document.documentElement.style.setProperty('--accent-3', c.a3);
  particleColor = c.rgb;
}, 3500);

// 6. Mobile Menu & Video Background Toggle
const mobileToggle = document.getElementById('mobileToggle');
const navLinks = document.getElementById('navLinks');
if (mobileToggle && navLinks) {
  mobileToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => navLinks.classList.remove('open'));
  });
}

const bgToggleBtn = document.getElementById('bgToggleBtn');
const bgVideo = document.getElementById('bg-video');
let videoEnabled = false;
if (bgToggleBtn && bgVideo) {
  bgToggleBtn.addEventListener('click', () => {
    videoEnabled = !videoEnabled;
    bgVideo.classList.toggle('active', videoEnabled);
    bgToggleBtn.classList.toggle('active', videoEnabled);
    playTick(500);
  });
}

// 7. AI Job-Description Fit Analyzer Sandbox
function fillSampleJD() {
  document.getElementById('jdInput').value =
    'Seeking an AI/ML & Full-Stack Intern with hands-on experience in Python, Gemini API, JavaScript, Node.js, SQL, data pipelines, and cloud deployment on Vercel or Google Cloud.';
  analyzeJobFit();
}

function analyzeJobFit() {
  const text = (document.getElementById('jdInput').value || '').toLowerCase();
  if (!text.trim()) return;

  const skillMap = [
    { key: 'python', label: 'Python' },
    { key: 'java', label: 'Java (DSA)' },
    { key: 'javascript', label: 'JavaScript' },
    { key: 'node', label: 'Node.js & Express' },
    { key: 'gemini', label: 'Gemini API' },
    { key: 'ai', label: 'Agentic AI & Genkit' },
    { key: 'ml', label: 'Scikit-Learn & ML' },
    { key: 'data', label: '250K Data Pipelines' },
    { key: 'sql', label: 'SQL / SQLite' },
    { key: 'cloud', label: 'Google Cloud Run & Docker' },
    { key: 'vercel', label: 'Vercel Deployment' },
    { key: 'streamlit', label: 'Streamlit' }
  ];

  const matched = skillMap.filter(s => text.includes(s.key)).map(s => s.label);
  const score = Math.min(98, 76 + matched.length * 4);

  document.getElementById('jdResultBox').style.display = 'block';
  document.getElementById('jdScoreBadge').innerText = `${score}% Match`;
  document.getElementById('jdMatchedSkills').innerText =
    matched.length > 0
      ? `Matched Strengths: ${matched.join(' • ')}`
      : 'Matched Core Strengths: Full-Stack Web Dev • Gemini AI • Python Data Science';
  document.getElementById('jdCustomPitch').innerText =
    `Rudraksh brings direct proof-of-work via live apps (OmniVoice AI, Flipent Store), a 250K-record SLA ML pipeline, and national Top-32 hackathon execution—ready to ship from Day 1.`;
  playTick(640);
}

// 8. Interactive ML & IoT Live Telemetry Simulator
function updateMLSimulator() {
  const lat = Number(document.getElementById('latSlider')?.value || 120);
  const temp = Number(document.getElementById('tempSlider')?.value || 4);

  document.getElementById('latVal').innerText = `${lat} ms`;
  document.getElementById('tempVal').innerText = `${temp.toFixed(1)} °C`;

  const latRisk = Math.max(0, (lat - 80) / 420) * 55;
  const tempRisk = Math.max(0, (temp - 4) / 16) * 45;
  const totalRisk = Math.min(99, Math.round(latRisk + tempRisk));

  const badge = document.getElementById('mlStatusBadge');
  const riskLabel = document.getElementById('mlRiskScore');

  if (totalRisk >= 65) {
    badge.innerText = 'CRITICAL ALERT';
    badge.style.color = '#f87171';
    riskLabel.style.color = '#f87171';
    riskLabel.innerText = `${totalRisk}% (High Breach / Spoilage Risk)`;
  } else if (totalRisk >= 35) {
    badge.innerText = 'ELEVATED';
    badge.style.color = '#fbbf24';
    riskLabel.style.color = '#fbbf24';
    riskLabel.innerText = `${totalRisk}% (Moderate Warning)`;
  } else {
    badge.innerText = 'OPTIMAL';
    badge.style.color = '#34d399';
    riskLabel.style.color = '#34d399';
    riskLabel.innerText = `${totalRisk}% (Low Risk)`;
  }

  drawMLWave(lat, temp, totalRisk);
}

function drawMLWave(lat, temp, risk) {
  const c = document.getElementById('mlSimCanvas');
  if (!c) return;
  const g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);

  g.strokeStyle = risk >= 65 ? '#f87171' : risk >= 35 ? '#fbbf24' : '#06b6d4';
  g.lineWidth = 2.4;
  g.beginPath();

  const freq = 0.03 + (lat / 500) * 0.08;
  const amp = 14 + (temp / 20) * 34;

  for (let x = 0; x <= c.width; x += 4) {
    const y = c.height / 2 + Math.sin(x * freq) * amp * Math.cos(x * 0.01);
    if (x === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.stroke();
}
updateMLSimulator();

// 9. Project Filtering & Skill Highlighter
const filterBtns = document.querySelectorAll('.filter-btn[data-filter]');
const projectCards = document.querySelectorAll('.project-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    resetSkillHighlight();
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    projectCards.forEach(card => {
      card.style.display = (filter === 'all' || card.dataset.category.includes(filter)) ? 'flex' : 'none';
    });
    playTick(480);
  });
});

function highlightSkill(skillName) {
  document.querySelectorAll('.skill-tag').forEach(t => {
    t.classList.toggle('selected', t.innerText.includes(skillName));
  });

  projectCards.forEach(card => {
    card.style.display = 'flex';
    const skills = card.dataset.skills || '';
    if (skills.toLowerCase().includes(skillName.toLowerCase())) {
      card.classList.add('highlighted');
      card.classList.remove('dimmed');
    } else {
      card.classList.add('dimmed');
      card.classList.remove('highlighted');
    }
  });

  document.getElementById('resetHighlightBtn').style.display = 'inline-block';
  document.getElementById('projectFilterStatus').innerText = `Showing projects built with "${skillName}"`;
  document.getElementById('projects').scrollIntoView({ behavior: 'smooth' });
  playTick(620);
}

function resetSkillHighlight() {
  document.querySelectorAll('.skill-tag').forEach(t => t.classList.remove('selected'));
  projectCards.forEach(card => card.classList.remove('highlighted', 'dimmed'));
  document.getElementById('resetHighlightBtn').style.display = 'none';
  document.getElementById('projectFilterStatus').innerText = 'Filter by domain or click "View System Architecture" to inspect visual data flows.';
}

// 10. Code Playground Snippets
const codeSnippets = {
  java: `public class BinarySearch {
    public static int search(int[] nums, int target) {
        int left = 0, right = nums.length - 1;
        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) left = mid + 1;
            else right = mid - 1;
        }
        return -1;
    }
}`,
  python: `import pandas as pd
from sklearn.ensemble import RandomForestClassifier

def predict_sla_breach(telemetry_df):
    features = ['cpu_load', 'latency_ms', 'error_rate', 'queue_depth']
    X = telemetry_df[features]
    y = telemetry_df['sla_breached']
    model = RandomForestClassifier(n_estimators=120, random_state=42)
    model.fit(X, y)
    return model.predict_proba(X)[:, 1]`,
  gemini: `async function askOmniVoice(prompt, apiKey) {
  const res = await fetch(\`[https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=](https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=)\${apiKey}\`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
  });
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response';
}`
};

const codeDisplay = document.getElementById('codeDisplay');
if (codeDisplay) codeDisplay.textContent = codeSnippets.java;

function switchCodeTab(lang, btn) {
  document.querySelectorAll('.code-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  codeDisplay.textContent = codeSnippets[lang];
  playTick(540);
}

function copyCodeSnippet() {
  navigator.clipboard.writeText(codeDisplay.textContent);
  const label = document.getElementById('copyCodeText');
  label.innerText = 'Copied!';
  setTimeout(() => { label.innerText = 'Copy Code'; }, 1800);
}

// 11. All 9 Project Case Studies + Visual Architecture Flow Nodes
const projectDetails = {
  omnivoice: {
    category: 'Generative AI • Voice Interface',
    title: 'OmniVoice AI Assistant',
    problem: 'Text-based AI tools create friction during hands-free workflows and quick voice interactions.',
    flow: ['User Mic Input', 'Web Speech API', 'Gemini 2.5 Flash', 'Voice Synthesis Output'],
    arch: 'Connected Google Gemini API with browser-native Web Speech Recognition and Speech Synthesis APIs inside a low-latency glass UI.',
    impact: 'Enables instant conversational voice queries and spoken AI responses directly in the browser.',
    tags: ['Gemini API', 'JavaScript', 'Web Speech API', 'Vercel'],
    live: '[https://omnivoice-assistant.vercel.app](https://omnivoice-assistant.vercel.app)',
    github: '[https://github.com/rudrakshagrawal60-netizen](https://github.com/rudrakshagrawal60-netizen)'
  },
  flipent: {
    category: 'Full-Stack Web Engineering',
    title: 'Flipent E-Commerce Store',
    problem: 'Built to deliver a fast, responsive retail storefront with instant product search and cart management.',
    flow: ['Responsive Storefront', 'State Cart Engine', 'Node.js / Express API', 'Vercel Edge CDN'],
    arch: 'Modular frontend product grid and state-managed shopping cart paired with Node.js and Express REST endpoints.',
    impact: 'Smooth multi-device shopping flow deployed on Vercel.',
    tags: ['JavaScript', 'Node.js', 'Express', 'Vercel'],
    live: '[https://flipent-store.vercel.app](https://flipent-store.vercel.app)',
    github: '[https://github.com/rudrakshagrawal60-netizen](https://github.com/rudrakshagrawal60-netizen)'
  },
  cloudagent: {
    category: 'Agentic AI • Cloud Run Deployment',
    title: 'Cloud Run GenAI Agent',
    problem: 'Deploying stateful, scalable generative AI agents capable of handling concurrent API requests reliably.',
    flow: ['Client Request', 'Firebase Genkit ADK', 'Docker Container', 'Google Cloud Run'],
    arch: 'Built with Firebase Genkit (ADK) and Gemini models, packaged as a Docker container and deployed serverless on Google Cloud Run.',
    impact: 'Auto-scaling cloud agent architecture built during Google Cloud Gen AI Academy APAC Cohort 3.',
    tags: ['Firebase Genkit', 'Google Cloud Run', 'Docker', 'Gemini API'],
    github: '[https://github.com/rudrakshagrawal60-netizen](https://github.com/rudrakshagrawal60-netizen)'
  },
  crime: {
    category: 'Machine Learning • Datathon 2026',
    title: 'AI-Driven Crime Analytics',
    problem: 'Static historical crime tables make proactive resource deployment difficult.',
    flow: ['Raw Crime CSVs', 'Pandas Feature Eng.', 'Scikit-Learn Clustering', 'Hotspot Heatmap'],
    arch: 'Processed geospatial and temporal datasets with Pandas and Scikit-Learn clustering models to surface high-risk hotspots.',
    impact: 'Created for Datathon 2026 on Hack2skill to visualize predictive crime trends.',
    tags: ['Python', 'Scikit-Learn', 'Pandas', 'NumPy'],
    github: '[https://github.com/rudrakshagrawal60-netizen](https://github.com/rudrakshagrawal60-netizen)'
  },
  agrishield: {
    category: 'IoT Telemetry & Predictive AI',
    title: 'Agri-Shield & IoT Cold-Chain',
    problem: 'Temperature spikes during cold-chain transport lead to post-harvest agricultural spoilage.',
    flow: ['Temp/Humidity Sensors', 'Chart.js Live Stream', 'Gemini AI Reasoning', 'Spoilage Alert'],
    arch: 'Real-time Chart.js sensor telemetry combined with Gemini API anomaly reasoning for early spoilage alerts.',
    impact: 'Submitted under team CodeAlpha for CII Post-Harvest Hackathon.',
    tags: ['Gemini API', 'Chart.js', 'Python', 'IoT Telemetry'],
    github: '[https://github.com/rudrakshagrawal60-netizen](https://github.com/rudrakshagrawal60-netizen)'
  },
  telemetry: {
    category: 'Data Engineering & Forecasting',
    title: '250K-Record Telemetry & SLA Predictor',
    problem: 'High-volume infrastructure logs require automated anomaly forecasting before SLA violations occur.',
    flow: ['250K System Logs', 'Pandas ETL Pipeline', 'Statsmodels / RF Model', 'SLA Breach Alert'],
    arch: 'Built an ETL and statistical/ML pipeline in Python (Pandas, Statsmodels) processing 250,000+ telemetry records.',
    impact: 'Accurately flags latency spikes and forecasts potential SLA breaches.',
    tags: ['Python', 'Statsmodels', 'Pandas', 'SQL'],
    github: '[https://github.com/rudrakshagrawal60-netizen](https://github.com/rudrakshagrawal60-netizen)'
  },
  dscportal: {
    category: 'Academic Web Platform • Python',
    title: 'DSC Academic Multi-Portal',
    problem: 'Fragmented academic tracking across student, faculty, and coordinator workflows.',
    flow: ['Role Auth Portal', 'Python Streamlit UI', 'Pandas Analytics', 'SQLite Storage'],
    arch: 'Architected a multi-portal web interface in Python Streamlit backed by SQLite and Pandas analytics.',
    impact: 'Centralized role-based dashboard for academic data and performance visualization.',
    tags: ['Python', 'Streamlit', 'SQLite', 'Pandas'],
    github: '[https://github.com/rudrakshagrawal60-netizen](https://github.com/rudrakshagrawal60-netizen)'
  },
  aurasync: {
    category: 'AI Experience & Personal Finance',
    title: 'AuraSync & Family Budget Manager',
    problem: 'Need for intuitive mood-driven media generation and visual household expense tracking.',
    flow: ['User Mood / Expense', 'Gemini / Logic Engine', 'Chart.js Visuals', 'Local Persistence'],
    arch: 'Built interactive browser apps combining Gemini API mood mapping (AuraSync) with Chart.js budget analytics.',
    impact: 'Clean, zero-friction daily utility web apps with responsive dark UI.',
    tags: ['JavaScript', 'HTML5', 'Chart.js', 'Gemini API'],
    github: '[https://github.com/rudrakshagrawal60-netizen](https://github.com/rudrakshagrawal60-netizen)'
  },
  gamedev: {
    category: '3D Game Development Lab',
    title: 'Apex Horizon & the_Wilds (3D)',
    problem: 'Exploring real-time 3D physics, vehicle dynamics, and third-person open worlds.',
    flow: ['3D Mesh & Terrain', 'Chaos / Ursina Physics', 'Lumen Lighting', '60FPS Runtime'],
    arch: 'Built racing physics and dynamic lighting in Unreal Engine 5.8 (Apex Horizon) and a 3D world prototype in Python Ursina (the_Wilds).',
    impact: 'Hands-on mastery of 3D environments, shaders, and interactive physics.',
    tags: ['Unreal Engine 5.8', 'Python Ursina', '3D Physics'],
    github: '[https://github.com/rudrakshagrawal60-netizen](https://github.com/rudrakshagrawal60-netizen)'
  }
};

function openProjectModal(key) {
  const data = projectDetails[key];
  if (!data) return;
  document.getElementById('modalCategory').innerText = data.category;
  document.getElementById('modalTitle').innerText = data.title;
  document.getElementById('modalProblem').innerText = data.problem;
  document.getElementById('modalArch').innerText = data.arch;
  document.getElementById('modalImpact').innerText = data.impact;
  document.getElementById('modalTags').innerHTML = data.tags.map(t => `<span>${t}</span>`).join('');

  const flowEl = document.getElementById('modalArchFlow');
  if (flowEl && data.flow) {
    flowEl.innerHTML = data.flow.map((step, i) =>
      `<div class="arch-node">${step}</div>${i < data.flow.length - 1 ? '<span class="arch-arrow">→</span>' : ''}`
    ).join('');
  }

  const linksEl = document.getElementById('modalLinks');
  linksEl.innerHTML = '';
  if (data.live) linksEl.innerHTML += `<a href="${data.live}" target="_blank" class="btn-primary" style="padding:8px 16px;font-size:0.85rem;">Live Demo ↗</a>`;
  if (data.github) linksEl.innerHTML += `<a href="${data.github}" target="_blank" class="btn-secondary" style="padding:8px 16px;font-size:0.85rem;">GitHub Code ↗</a>`;

  document.getElementById('projectModal').classList.add('open');
  playTick(600);
}

function closeProjectModal() { document.getElementById('projectModal').classList.remove('open'); }
function openResumeModal() { document.getElementById('resumeModal').classList.add('open'); playTick(600); }
function closeResumeModal() { document.getElementById('resumeModal').classList.remove('open'); }
function openRecruiterModal() { document.getElementById('recruiterModal').classList.add('open'); playTick(600); }
function closeRecruiterModal() { document.getElementById('recruiterModal').classList.remove('open'); }
function openArticleModal() { document.getElementById('articleModal').classList.add('open'); playTick(600); }
function closeArticleModal() { document.getElementById('articleModal').classList.remove('open'); }
function openVCardModal() { document.getElementById('vcardModal').classList.add('open'); playTick(600); }
function closeVCardModal() { document.getElementById('vcardModal').classList.remove('open'); }

// Badge Showcase Modal
const badgeDetails = {
  mslearn: {
    tag: 'Microsoft Learn Verified',
    title: '33 Badges & 8 Trophies Earned',
    desc: 'Completed the Microsoft Administrator Career Path alongside Microsoft Fabric Analytics Engineering (DP-600) and Data Engineering (DP-700) modules.',
    link: '[https://learn.microsoft.com](https://learn.microsoft.com)'
  },
  gcloud: {
    tag: 'Google Cloud & Gemini',
    title: 'Gen AI Academy & Gemini Student Certified',
    desc: 'Earned Google for Education Gemini Certification for Students, Introduction to Google NotebookLM badge, and deployed Cloud Run agents in Gen AI Academy APAC Cohort 3.',
    link: '[https://www.cloudskillsboost.google](https://www.cloudskillsboost.google)'
  },
  hackerrank: {
    tag: 'HackerRank Skill Certifications',
    title: 'Software Engineer Intern, Advanced SQL & Problem Solving',
    desc: 'Verified proficiency in algorithmic problem solving, relational database joins/window functions, and software engineering fundamentals.',
    link: '[https://www.hackerrank.com](https://www.hackerrank.com)'
  },
  cipher: {
    tag: 'National Hackathon Honor',
    title: 'Top 32 National Finalist — Operation Cipher 2026',
    desc: 'Advanced to Round 2 (Top 32 teams nationally) in Operation Cipher 2026 – The Innovation Heist.',
    link: '[https://www.linkedin.com/in/rudraksh-agrawal-463a483b0](https://www.linkedin.com/in/rudraksh-agrawal-463a483b0)'
  }
};

function openBadgeModal(key) {
  const b = badgeDetails[key];
  if (!b) return;
  document.getElementById('badgeTag').innerText = b.tag;
  document.getElementById('badgeTitle').innerText = b.title;
  document.getElementById('badgeDesc').innerText = b.desc;
  document.getElementById('badgeVerifyLink').href = b.link;
  document.getElementById('badgeModal').classList.add('open');
  playTick(600);
}
function closeBadgeModal() { document.getElementById('badgeModal').classList.remove('open'); }

// Download .vcf Contact File
function downloadVCard() {
  const vcard = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'N:Agrawal;Rudraksh;;;',
    'FN:Rudraksh Agrawal',
    'ORG:GLA University, Mathura',
    'TITLE:AI, Data Science & Full-Stack Developer',
    'EMAIL;TYPE=INTERNET:rudrakshagrawal60@gmail.com',
    'URL:[https://rudraksh-portfolio-rho.vercel.app](https://rudraksh-portfolio-rho.vercel.app)',
    'END:VCARD'
  ].join('\n');

  const blob = new Blob([vcard], { type: 'text/vcard' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Rudraksh_Agrawal.vcf';
  a.click();
  URL.revokeObjectURL(url);
  playTick(680);
}

function setRecruiterPitch(role, btn) {
  btn.parentElement.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const pitches = {
    ai: 'Rudraksh builds production GenAI agents with Gemini API, Firebase Genkit, and Google Cloud Run, backed by Kaggle competition experience and live voice AI apps (OmniVoice).',
    fullstack: 'Rudraksh ships end-to-end responsive web applications (Flipent Store, DSC Multi-Portal) using JavaScript, Node.js, Express, Python Streamlit, SQLite, and Vercel/Render.',
    data: 'Rudraksh engineers high-volume telemetry & ML pipelines (250K+ records analyzed with Pandas, Statsmodels, and Scikit-Learn) plus Microsoft Fabric DP-600/700 analytics training.'
  };
  document.getElementById('recruiterPitchText').innerText = pitches[role];
  playTick(550);
}

function printResume() {
  const modal = document.getElementById('resumeModal');
  if (modal && !modal.classList.contains('open')) {
    modal.classList.add('open');
  }
  setTimeout(() => {
    window.print();
  }, 150);
}

// 12. 3-Step Hire Me / Collaboration Wizard
const wizardState = {
  type: 'AI / ML Internship',
  stack: 'Gemini AI / Genkit / Python'
};

function updateWizardPreview() {
  const text = `Hi Rudraksh, we'd love to connect with you regarding a ${wizardState.type} opportunity focused on ${wizardState.stack}. Please share your availability for a quick chat.`;
  const preview = document.getElementById('wizPreviewText');
  const gmailBtn = document.getElementById('wizGmailLink');
  if (preview) preview.innerText = text;
  if (gmailBtn) {
    gmailBtn.href = `[https://mail.google.com/mail/?view=cm&fs=1&to=rudrakshagrawal60@gmail.com&su=$](https://mail.google.com/mail/?view=cm&fs=1&to=rudrakshagrawal60@gmail.com&su=$){encodeURIComponent(wizardState.type + ' Inquiry')}&body=${encodeURIComponent(text)}`;
  }
}

function openHireWizardModal() {
  updateWizardPreview();
  document.getElementById('hireWizardModal').classList.add('open');
  playTick(600);
}
function closeHireWizardModal() { document.getElementById('hireWizardModal').classList.remove('open'); }

function selectWizardOpt(key, val, btn) {
  wizardState[key] = val;
  btn.parentElement.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  updateWizardPreview();
  playTick(520);
}

function applyWizardToForm() {
  const msgEl = document.getElementById('message');
  if (msgEl) msgEl.value = document.getElementById('wizPreviewText').innerText;
  closeHireWizardModal();
  document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
}

// 13. 8D Spatial Audio Synthesizer
let spatialPlaying = false;
let spatialCtx = null;
let spatialTimer = null;
let spatialNodes = [];

function toggleSpatialAudio() {
  const btn = document.getElementById('spatialPlayBtn');
  const viz = document.getElementById('audioVisualizer');
  const readout = document.getElementById('panReadout');

  if (spatialPlaying) {
    spatialPlaying = false;
    clearInterval(spatialTimer);
    spatialNodes.forEach(n => { try { n.stop(); } catch (e) {} });
    spatialNodes = [];
    btn.innerText = '▶ Play 8D Spatial Demo';
    viz.classList.remove('playing');
    readout.innerText = 'Pan: Center (0.00)';
    return;
  }

  spatialPlaying = true;
  btn.innerText = '⏹ Stop 8D Spatial Demo';
  viz.classList.add('playing');

  if (!spatialCtx) spatialCtx = new (window.AudioContext || window.webkitAudioContext)();
  const panner = spatialCtx.createStereoPanner();
  const masterGain = spatialCtx.createGain();
  masterGain.gain.value = 0.06;
  panner.connect(masterGain);
  masterGain.connect(spatialCtx.destination);

  const freqs = [220, 277.18, 329.63, 415.30];
  spatialNodes = freqs.map(f => {
    const osc = spatialCtx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = f;
    osc.connect(panner);
    osc.start();
    return osc;
  });

  let angle = 0;
  spatialTimer = setInterval(() => {
    angle += 0.08;
    const panVal = Math.sin(angle);
    panner.pan.setValueAtTime(panVal, spatialCtx.currentTime);
    readout.innerText = `Pan: ${panVal < -0.15 ? 'Left' : panVal > 0.15 ? 'Right' : 'Center'} (${panVal.toFixed(2)})`;
  }, 60);
}

// 14. Matrix Easter Egg Controller
let matrixInterval = null;
function toggleMatrixRain(enable) {
  const mCanvas = document.getElementById('matrix-canvas');
  if (!mCanvas) return;
  if (!enable) {
    mCanvas.style.display = 'none';
    clearInterval(matrixInterval);
    return;
  }
  mCanvas.style.display = 'block';
  mCanvas.width = window.innerWidth;
  mCanvas.height = window.innerHeight;
  const mCtx = mCanvas.getContext('2d');
  const cols = Math.floor(mCanvas.width / 16);
  const drops = Array(cols).fill(1);
  clearInterval(matrixInterval);
  matrixInterval = setInterval(() => {
    mCtx.fillStyle = 'rgba(6, 8, 15, 0.08)';
    mCtx.fillRect(0, 0, mCanvas.width, mCanvas.height);
    mCtx.fillStyle = '#10b981';
    mCtx.font = '14px monospace';
    drops.forEach((y, i) => {
      const char = String.fromCharCode(0x30A0 + Math.random() * 96);
      mCtx.fillText(char, i * 16, y * 16);
      if (y * 16 > mCanvas.height && Math.random() > 0.975) drops[i] = 0;
      drops[i]++;
    });
  }, 45);
}

// 15. Interactive Developer Terminal + Easter Eggs
const terminalModal = document.getElementById('terminalModal');
const terminalBody = document.getElementById('terminalBody');
const terminalInput = document.getElementById('terminalInput');

function openTerminalModal() {
  terminalModal.classList.add('open');
  setTimeout(() => terminalInput.focus(), 50);
  playTick(640);
}
function closeTerminalModal() { terminalModal.classList.remove('open'); }

function handleTerminalCommand(e) {
  e.preventDefault();
  const cmd = terminalInput.value.trim().toLowerCase();
  if (!cmd) return;

  appendTermLine(`$ ${cmd}`, '#67e8f9');
  terminalInput.value = '';

  const responses = {
    help: 'Commands: whoami, projects, simulations, skills, hackathons, contact, resume, matrix, cyberpunk, sudo hire rudraksh, clear',
    whoami: 'Rudraksh Agrawal — B.Tech CSE (AI & DS) @ GLA University | Google Student Ambassador (GID: 15711) | Class CR (Sec AJ)',
    projects: '1. OmniVoice AI\n2. Flipent Store\n3. Cloud Run GenAI Agent\n4. AI Crime Analytics\n5. Agri-Shield IoT\n6. 250K Telemetry SLA Predictor\n7. DSC Portal\n8. AuraSync & Budget App\n9. Apex Horizon (UE 5.8)',
    simulations: 'Forage Virtual Simulations: Tata iQ EDA & Delinquency Risk Profiling | Cyber Security Log Analysis | Python Financial Data Reconciliation',
    skills: 'Languages: Java, Python, JS, C, SQL | AI: Gemini API, Genkit, Scikit-Learn, Pandas | Web/Cloud: Node.js, Express, Streamlit, Docker, Cloud Run, Vercel',
    hackathons: 'Operation Cipher 2026 (Top 32 Nationally), Kaggle Gemma 4 Developer Agent, Datathon 2026, Adobe University Hackathon, SIH Coordinator.',
    contact: 'Email: rudrakshagrawal60@gmail.com | Uni: rudraksh.agrawal_cs25@gla.ac.in',
    resume: 'Opening 1-Page Executive Resume...'
  };

  if (cmd === 'clear') { terminalBody.innerHTML = ''; return; }
  if (cmd === 'matrix') {
    toggleMatrixRain(true);
    appendTermLine('Matrix rain activated! Type "matrix off" to stop.', '#34d399');
    return;
  }
  if (cmd === 'matrix off') {
    toggleMatrixRain(false);
    appendTermLine('Matrix rain stopped.');
    return;
  }
  if (cmd === 'cyberpunk') {
    autoCyclePaused = true;
    document.documentElement.style.setProperty('--accent-1', '#ec4899');
    document.documentElement.style.setProperty('--accent-2', '#06b6d4');
    document.documentElement.style.setProperty('--accent-3', '#f59e0b');
    particleColor = '236, 72, 153';
    appendTermLine('Cyberpunk Neon Theme locked! Type "auto" to resume multi-color cycle.', '#f472b6');
    return;
  }
  if (cmd === 'auto') {
    autoCyclePaused = false;
    appendTermLine('Automatic multi-color cycle resumed.');
    return;
  }
  if (cmd === 'sudo hire rudraksh') {
    appendTermLine('Access Granted! Launching Hire / Collaboration Wizard...', '#fbbf24');
    setTimeout(() => { closeTerminalModal(); openHireWizardModal(); }, 500);
    return;
  }
  if (cmd === 'resume') {
    appendTermLine(responses.resume);
    setTimeout(() => { closeTerminalModal(); openResumeModal(); }, 400);
    return;
  }

  appendTermLine(responses[cmd] || `Command not found: ${cmd}. Type "help" for list.`);
}

function appendTermLine(text, color = '#cbd5e1') {
  const div = document.createElement('div');
  div.style.color = color;
  div.style.whiteSpace = 'pre-line';
  div.innerText = text;
  terminalBody.appendChild(div);
  terminalBody.scrollTop = terminalBody.scrollHeight;
}

// 16. Command Palette (Ctrl + K)
const cmdModal = document.getElementById('cmdModal');
const cmdInput = document.getElementById('cmdInput');

function openCmdModal() {
  cmdModal.classList.add('open');
  cmdInput.value = '';
  setTimeout(() => cmdInput.focus(), 50);
}
function closeCmdModal() { cmdModal.classList.remove('open'); }

document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    cmdModal.classList.contains('open') ? closeCmdModal() : openCmdModal();
  }
  if (e.key === 'Escape') {
    closeCmdModal();
    closeProjectModal();
    closeResumeModal();
    closeRecruiterModal();
    closeHireWizardModal();
    closeBadgeModal();
    closeVCardModal();
    closeArticleModal();
    closeTerminalModal();
  }
});

if (cmdInput) {
  cmdInput.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    document.querySelectorAll('.cmd-item').forEach(item => {
      item.style.display = item.innerText.toLowerCase().includes(q) ? 'block' : 'none';
    });
  });
}

function runCmd(action) {
  closeCmdModal();
  if (action.startsWith('#')) document.querySelector(action)?.scrollIntoView({ behavior: 'smooth' });
  else if (action === 'hire') openHireWizardModal();
  else if (action === 'vcard') openVCardModal();
  else if (action === 'terminal') openTerminalModal();
  else if (action === 'recruiter') openRecruiterModal();
  else if (action === 'resume') openResumeModal();
}

// 17. Guestbook Reactions
const defaultCounts = { rocket: 24, fire: 19, bulb: 15, code: 21 };
const savedCounts = JSON.parse(localStorage.getItem('rudraksh_reactions') || 'null') || defaultCounts;
Object.keys(savedCounts).forEach(k => {
  const el = document.getElementById(`count-${k}`);
  if (el) el.innerText = savedCounts[k];
});

function addReaction(type) {
  savedCounts[type] = (savedCounts[type] || 0) + 1;
  localStorage.setItem('rudraksh_reactions', JSON.stringify(savedCounts));
  const el = document.getElementById(`count-${type}`);
  if (el) el.innerText = savedCounts[type];
  playTick(700);
}

// 18. Copy Email & Reliable Direct Contact Form
function copyEmail() {
  navigator.clipboard.writeText('rudrakshagrawal60@gmail.com');
  const btn = document.getElementById('copyBtnText');
  if (btn) {
    btn.innerText = 'Copied!';
    setTimeout(() => { btn.innerText = 'Copy Email'; }, 2000);
  }
  playTick(650);
}

async function handleContactSubmit(e) {
  e.preventDefault();
  const btn = document.getElementById('submitBtn');
  const status = document.getElementById('formStatus');
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const message = document.getElementById('message').value.trim();

  const gmailUrl = `[https://mail.google.com/mail/?view=cm&fs=1&to=rudrakshagrawal60@gmail.com&su=$](https://mail.google.com/mail/?view=cm&fs=1&to=rudrakshagrawal60@gmail.com&su=$){encodeURIComponent('Portfolio Inquiry from ' + name)}&body=${encodeURIComponent('Name: ' + name + '\nEmail: ' + email + '\n\nMessage:\n' + message)}`;

  btn.innerText = 'Sending...';
  btn.disabled = true;
  status.style.display = 'block';
  status.style.color = '#38bdf8';
  status.innerHTML = 'Sending message...';

  try {
    const res = await fetch('[https://formsubmit.co/ajax/rudrakshagrawal60@gmail.com](https://formsubmit.co/ajax/rudrakshagrawal60@gmail.com)', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        name: name,
        email: email,
        message: message,
        _subject: `Portfolio Inquiry from ${name}`,
        _captcha: 'false',
        _template: 'table'
      })
    });

    const data = await res.json();

    if (res.ok && (data.success === 'true' || data.success === true)) {
      status.style.color = '#34d399';
      status.innerHTML = `✓ Sent! If this is your first test, check <b>rudrakshagrawal60@gmail.com</b> (including Spam) and click <b>Activate Form</b> once. Or <a href="${gmailUrl}" target="_blank" style="color:#38bdf8;text-decoration:underline;">send directly via Gmail ↗</a>`;
      document.getElementById('contactForm').reset();
    } else {
      throw new Error('Activation pending');
    }
  } catch (err) {
    status.style.color = '#fbbf24';
    status.innerHTML = `Direct server activation pending — <a href="${gmailUrl}" target="_blank" style="color:#38bdf8;font-weight:700;text-decoration:underline;">Click here to send immediately via Gmail ↗</a>`;
    window.open(gmailUrl, '_blank');
  } finally {
    btn.innerText = 'Send Direct Message';
    btn.disabled = false;
  }
}

// 19. Gemini Serverless AI Assistant + Smart Local Fallback
function toggleAIChat() {
  document.getElementById('aiChatWindow').classList.toggle('open');
  playTick(560);
}

function askQuickQuestion(q) {
  document.getElementById('aiUserInput').value = q;
  sendAIMessage(new Event('submit'));
}

function getLocalAIReply(text) {
  const q = text.toLowerCase();
  if (/^(hi|hello|hey|namaste|hii|yo)\b/.test(q)) {
    return "Hello! 👋 I'm RudrakshAI. Ask me about his 9+ projects, Forage simulations, tech stack, hackathons, or how to hire him!";
  } else if (q.includes('how are you') || q.includes('kaise ho') || q.includes('kya haal')) {
    return "I'm doing great and running smoothly! 🚀 Ready to help you explore Rudraksh Agrawal's AI, Full-Stack, and Data Science work. What would you like to check out?";
  } else if (q.includes('forage') || q.includes('simulation') || q.includes('tata')) {
    return "Rudraksh completed 3 industry simulations on Forage: Tata iQ (EDA & Delinquency Risk Profiling), Cyber Security Log Analysis, and Python Financial Data Reconciliation.";
  } else if (q.includes('project') || q.includes('work') || q.includes('built') || q.includes('app')) {
    return "Rudraksh built 9+ projects: OmniVoice AI Assistant, Flipent Store, Cloud Run GenAI Agent, AI Crime Analytics, Agri-Shield IoT Cold-Chain, 250K Telemetry SLA Predictor, DSC Multi-Portal, AuraSync, and Apex Horizon (UE 5.8).";
  } else if (q.includes('skill') || q.includes('stack') || q.includes('tech')) {
    return "Languages: Java (DSA), Python, JS, C, SQL. AI/Data: Gemini API, Firebase Genkit, Pandas, Scikit-Learn, Statsmodels. Web/Cloud/3D: Node.js, Express, Streamlit, Docker, Cloud Run, Vercel, Unreal Engine 5.8.";
  } else if (q.includes('education') || q.includes('college') || q.includes('gla')) {
    return "Rudraksh is pursuing B.Tech CSE (AI & Data Science) at GLA University, Mathura (2025–2029), after Class 12 at SKD Modern Inter College and Class 10 at Kamla Inter College, Aligarh.";
  } else if (q.includes('hackathon') || q.includes('award') || q.includes('kaggle')) {
    return "Highlights: Top 32 National Finalist in Operation Cipher 2026, Kaggle Gemma 4 Developer Agent competitor, Datathon 2026 builder, and SIH campus coordinator.";
  } else if (q.includes('intern') || q.includes('hire') || q.includes('job') || q.includes('contact')) {
    return "Yes! Rudraksh is open to AI/ML, Data Science, and Full-Stack SDE internships. Try the AI Job-Fit Analyzer on this page or email rudrakshagrawal60@gmail.com.";
  }
  return `Rudraksh specializes in Full-Stack Web Dev, Gemini/Genkit AI Agents, and Python Data Pipelines at GLA University. Try asking about his "projects", "Forage simulations", "skills", or "contact"!`;
}

async function sendAIMessage(e) {
  e.preventDefault();
  const input = document.getElementById('aiUserInput');
  const text = input.value.trim();
  if (!text) return;

  appendAIMsg(text, 'user');
  input.value = '';

  const typingDiv = appendAIMsg('Thinking...', 'bot');

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text })
    });
    const data = await res.json();
    if (res.ok && data.reply) {
      typingDiv.innerText = data.reply;
    } else {
      typingDiv.innerText = getLocalAIReply(text);
    }
  } catch (err) {
    typingDiv.innerText = getLocalAIReply(text);
  }
  playTick(520);
}

function appendAIMsg(text, sender) {
  const box = document.getElementById('aiMessages');
  const div = document.createElement('div');
  div.className = `ai-msg ${sender}`;
  div.innerText = text;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
  return div;
}

// 20. 3D Subtle Tilt Effect
document.querySelectorAll('.tilt-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-3px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

// 21. Scroll Reveal & Particle Canvas
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');
let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', () => { resizeCanvas(); initParticles(); });
resizeCanvas();

class Particle {
  constructor() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.vx = (Math.random() - 0.5) * 0.45;
    this.vy = (Math.random() - 0.5) * 0.45;
    this.radius = Math.random() * 1.8 + 0.6;
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
    if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
  }
  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${particleColor}, 0.5)`;
    ctx.fill();
  }
}

function initParticles() {
  particles = [];
  const count = Math.min(60, Math.floor(window.innerWidth / 24));
  for (let i = 0; i < count; i++) particles.push(new Particle());
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < particles.length; i++) {
    particles[i].update();
    particles[i].draw();
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.hypot(dx, dy);
      if (dist < 130) {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(${particleColor}, ${0.15 * (1 - dist / 130)})`;
        ctx.lineWidth = 0.8;
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.stroke();
      }
    }
  }
  requestAnimationFrame(animateParticles);
}

initParticles();
animateParticles();