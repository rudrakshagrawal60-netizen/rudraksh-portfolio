// 1. Scroll Progress Bar & Active Section Spy
window.addEventListener('scroll', () => {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  const bar = document.getElementById('scrollProgress');
  if (bar) bar.style.width = `${progress}%`;

  const sections = document.querySelectorAll('section[id]');
  sections.forEach(sec => {
    const top = sec.offsetTop - 130;
    const height = sec.offsetHeight;
    const id = sec.getAttribute('id');
    const link = document.querySelector(`.nav-links a[href="#${id}"]`);
    if (link) {
      link.classList.toggle('active', scrollTop >= top && scrollTop < top + height);
    }
  });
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

// 3. Smart Profile Photo Auto-Loader
(function loadProfilePhoto() {
  const img = document.getElementById('profilePhoto');
  const fallback = document.getElementById('avatarFallback');
  if (!img) return;

  const candidates = ['assets/profile.jpg', 'assets/profile.jpeg', 'assets/profile.png', 'assets/profile.webp', 'profile.jpg'];
  let idx = 0;

  img.onerror = function () {
    idx++;
    if (idx < candidates.length) {
      img.src = candidates[idx];
    } else {
      img.style.display = 'none';
      if (fallback) fallback.style.display = 'flex';
    }
  };
})();

// 4. Live GitHub Stats & Contribution Heatmap Generator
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
    const res = await fetch('https://api.github.com/users/rudrakshagrawal60-netizen');
    if (res.ok) {
      const data = await res.json();
      if (data.public_repos) document.getElementById('ghRepos').innerText = data.public_repos;
      if (data.followers !== undefined) document.getElementById('ghFollowers').innerText = data.followers;
    }
  } catch (e) {}
})();

// 5. Typing Role Animation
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

// 6. Theme Accent Switcher
let particleColor = '99, 102, 241';
const themeColors = {
  indigo: '99, 102, 241',
  emerald: '16, 185, 129',
  amber: '245, 158, 11',
  crimson: '244, 63, 94'
};

document.querySelectorAll('.theme-dot').forEach(dot => {
  dot.addEventListener('click', () => {
    document.querySelectorAll('.theme-dot').forEach(d => d.classList.remove('active'));
    dot.classList.add('active');
    const theme = dot.dataset.theme;
    document.body.setAttribute('data-theme', theme);
    particleColor = themeColors[theme] || '99, 102, 241';
    playTick(580);
  });
});

// 7. Mobile Menu & Video Background Toggle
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

// 8. Project Filtering & Skill Highlighter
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
  document.getElementById('projectFilterStatus').innerText = 'Filter by domain or click "View System Architecture" to inspect technical details.';
}

// 9. Code Playground Snippets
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
  const res = await fetch(\`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=\${apiKey}\`, {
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

// 10. All 9 Project Case Studies
const projectDetails = {
  omnivoice: {
    category: 'Generative AI • Voice Interface',
    title: 'OmniVoice AI Assistant',
    problem: 'Text-based AI tools create friction during hands-free workflows and quick voice interactions.',
    arch: 'Connected Google Gemini API with browser-native Web Speech Recognition and Speech Synthesis APIs inside a low-latency glass UI.',
    impact: 'Enables instant conversational voice queries and spoken AI responses directly in the browser.',
    tags: ['Gemini API', 'JavaScript', 'Web Speech API', 'Vercel'],
    live: 'https://omnivoice-assistant.vercel.app',
    github: 'https://github.com/rudrakshagrawal60-netizen'
  },
  flipent: {
    category: 'Full-Stack Web Engineering',
    title: 'Flipent E-Commerce Store',
    problem: 'Built to deliver a fast, responsive retail storefront with instant product search and cart management.',
    arch: 'Modular frontend product grid and state-managed shopping cart paired with Node.js and Express REST endpoints.',
    impact: 'Smooth multi-device shopping flow deployed on Vercel.',
    tags: ['JavaScript', 'Node.js', 'Express', 'Vercel'],
    live: 'https://flipent-store.vercel.app',
    github: 'https://github.com/rudrakshagrawal60-netizen'
  },
  cloudagent: {
    category: 'Agentic AI • Cloud Run Deployment',
    title: 'Cloud Run GenAI Agent',
    problem: 'Deploying stateful, scalable generative AI agents capable of handling concurrent API requests reliably.',
    arch: 'Built with Firebase Genkit (ADK) and Gemini models, packaged as a Docker container and deployed serverless on Google Cloud Run.',
    impact: 'Auto-scaling cloud agent architecture built during Google Cloud Gen AI Academy APAC Cohort 3.',
    tags: ['Firebase Genkit', 'Google Cloud Run', 'Docker', 'Gemini API'],
    github: 'https://github.com/rudrakshagrawal60-netizen'
  },
  crime: {
    category: 'Machine Learning • Datathon 2026',
    title: 'AI-Driven Crime Analytics',
    problem: 'Static historical crime tables make proactive resource deployment difficult.',
    arch: 'Processed geospatial and temporal datasets with Pandas and Scikit-Learn clustering models to surface high-risk hotspots.',
    impact: 'Created for Datathon 2026 on Hack2skill to visualize predictive crime trends.',
    tags: ['Python', 'Scikit-Learn', 'Pandas', 'NumPy'],
    github: 'https://github.com/rudrakshagrawal60-netizen'
  },
  agrishield: {
    category: 'IoT Telemetry & Predictive AI',
    title: 'Agri-Shield & IoT Cold-Chain',
    problem: 'Temperature spikes during cold-chain transport lead to post-harvest agricultural spoilage.',
    arch: 'Real-time Chart.js sensor telemetry combined with Gemini API anomaly reasoning for early spoilage alerts.',
    impact: 'Submitted under team CodeAlpha for CII Post-Harvest Hackathon.',
    tags: ['Gemini API', 'Chart.js', 'Python', 'IoT Telemetry'],
    github: 'https://github.com/rudrakshagrawal60-netizen'
  },
  telemetry: {
    category: 'Data Engineering & Forecasting',
    title: '250K-Record Telemetry & SLA Predictor',
    problem: 'High-volume infrastructure logs require automated anomaly forecasting before SLA violations occur.',
    arch: 'Built an ETL and statistical/ML pipeline in Python (Pandas, Statsmodels) processing 250,000+ telemetry records.',
    impact: 'Accurately flags latency spikes and forecasts potential SLA breaches.',
    tags: ['Python', 'Statsmodels', 'Pandas', 'SQL'],
    github: 'https://github.com/rudrakshagrawal60-netizen'
  },
  dscportal: {
    category: 'Academic Web Platform • Python',
    title: 'DSC Academic Multi-Portal',
    problem: 'Fragmented academic tracking across student, faculty, and coordinator workflows.',
    arch: 'Architected a multi-portal web interface in Python Streamlit backed by SQLite and Pandas analytics.',
    impact: 'Centralized role-based dashboard for academic data and performance visualization.',
    tags: ['Python', 'Streamlit', 'SQLite', 'Pandas'],
    github: 'https://github.com/rudrakshagrawal60-netizen'
  },
  aurasync: {
    category: 'AI Experience & Personal Finance',
    title: 'AuraSync & Family Budget Manager',
    problem: 'Need for intuitive mood-driven media generation and visual household expense tracking.',
    arch: 'Built interactive browser apps combining Gemini API mood mapping (AuraSync) with Chart.js budget analytics.',
    impact: 'Clean, zero-friction daily utility web apps with responsive dark UI.',
    tags: ['JavaScript', 'HTML5', 'Chart.js', 'Gemini API'],
    github: 'https://github.com/rudrakshagrawal60-netizen'
  },
  gamedev: {
    category: '3D Game Development Lab',
    title: 'Apex Horizon & the_Wilds (3D)',
    problem: 'Exploring real-time 3D physics, vehicle dynamics, and third-person open worlds.',
    arch: 'Built racing physics and dynamic lighting in Unreal Engine 5.8 (Apex Horizon) and a 3D world prototype in Python Ursina (the_Wilds).',
    impact: 'Hands-on mastery of 3D environments, shaders, and interactive physics.',
    tags: ['Unreal Engine 5.8', 'Python Ursina', '3D Physics'],
    github: 'https://github.com/rudrakshagrawal60-netizen'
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

// Role Fit Pitch Switcher in Recruiter Modal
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

// Clean In-Page 1-Page A4 PDF Print (No Pop-up Blocker / No about:blank)
function printResume() {
  const modal = document.getElementById('resumeModal');
  if (modal && !modal.classList.contains('open')) {
    modal.classList.add('open');
  }
  setTimeout(() => {
    window.print();
  }, 150);
}

// 11. Interactive Developer Terminal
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
    help: 'Available commands: whoami, projects, skills, hackathons, contact, resume, clear',
    whoami: 'Rudraksh Agrawal — B.Tech CSE (AI & DS) @ GLA University | Google Student Ambassador (GID: 15711) | Class CR (Sec AJ)',
    projects: '1. OmniVoice AI (omnivoice-assistant.vercel.app)\n2. Flipent Store (flipent-store.vercel.app)\n3. Cloud Run GenAI Agent\n4. AI Crime Analytics\n5. Agri-Shield IoT Cold-Chain\n6. 250K Telemetry SLA Predictor\n7. DSC Portal\n8. AuraSync & Budget App\n9. Apex Horizon (UE 5.8)',
    skills: 'Languages: Java, Python, JS, C, SQL | AI: Gemini API, Genkit, Scikit-Learn, Pandas | Web/Cloud: Node.js, Express, Streamlit, Docker, Cloud Run, Vercel',
    hackathons: 'Operation Cipher 2026 (Top 32 Nationally), Kaggle Gemma 4 Developer Agent, Datathon 2026, Adobe University Hackathon, SIH Coordinator.',
    contact: 'Email: rudrakshagrawal60@gmail.com | Uni: rudraksh.agrawal_cs25@gla.ac.in',
    resume: 'Opening 1-Page Executive Resume...'
  };

  if (cmd === 'clear') { terminalBody.innerHTML = ''; return; }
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

// 12. Command Palette (Ctrl + K)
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
  else if (action === 'terminal') openTerminalModal();
  else if (action === 'recruiter') openRecruiterModal();
  else if (action === 'resume') openResumeModal();
  else if (action === 'copyEmail') copyEmail();
}

// 13. Guestbook Reactions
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

// 14. Copy Email & Reliable Direct Contact Form (FormSubmit + Instant Gmail Compose Link)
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

  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=rudrakshagrawal60@gmail.com&su=${encodeURIComponent('Portfolio Inquiry from ' + name)}&body=${encodeURIComponent('Name: ' + name + '\nEmail: ' + email + '\n\nMessage:\n' + message)}`;

  btn.innerText = 'Sending...';
  btn.disabled = true;
  status.style.display = 'block';
  status.style.color = '#38bdf8';
  status.innerHTML = 'Sending message...';

  try {
    const res = await fetch('https://formsubmit.co/ajax/rudrakshagrawal60@gmail.com', {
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

// 15. Floating AI Assistant
function toggleAIChat() {
  document.getElementById('aiChatWindow').classList.toggle('open');
  playTick(560);
}

function askQuickQuestion(q) {
  document.getElementById('aiUserInput').value = q;
  sendAIMessage(new Event('submit'));
}

function sendAIMessage(e) {
  e.preventDefault();
  const input = document.getElementById('aiUserInput');
  const text = input.value.trim();
  if (!text) return;

  appendAIMsg(text, 'user');
  input.value = '';

  setTimeout(() => {
    const q = text.toLowerCase();
    let reply = "Rudraksh is a B.Tech CSE (AI & DS) student at GLA University, Google Student Ambassador (GID: 15711), and Top-32 finalist in Operation Cipher 2026.";
    if (q.includes('project')) reply = "He has built 9+ projects including OmniVoice AI Assistant, Flipent Store, Cloud Run GenAI Agent, AI Crime Analytics, Agri-Shield IoT Cold-Chain, 250K Telemetry Predictor, DSC Portal, and Apex Horizon (UE 5.8).";
    else if (q.includes('skill') || q.includes('stack')) reply = "Skills: Java, Python, JavaScript, SQL, Gemini API, Firebase Genkit, Scikit-Learn, Pandas, Node.js, Express, Streamlit, Docker, Google Cloud Run, and Unreal Engine 5.8.";
    else if (q.includes('intern') || q.includes('hire')) reply = "Yes! Rudraksh is open to SDE, Full-Stack, and AI/Data Science internships. You can message him directly via the Contact section or email rudrakshagrawal60@gmail.com.";
    appendAIMsg(reply, 'bot');
    playTick(520);
  }, 300);
}

function appendAIMsg(text, sender) {
  const box = document.getElementById('aiMessages');
  const div = document.createElement('div');
  div.className = `ai-msg ${sender}`;
  div.innerText = text;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

// 16. 3D Subtle Tilt Effect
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

// 17. Scroll Reveal & Particle Canvas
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