// 1. Mobile Menu Toggle
const mobileToggle = document.getElementById('mobileToggle');
const navLinks = document.getElementById('navLinks');

if (mobileToggle && navLinks) {
  mobileToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => navLinks.classList.remove('open'));
  });
}

// 2. Background Video vs Particle Toggle
const bgToggleBtn = document.getElementById('bgToggleBtn');
const bgVideo = document.getElementById('bg-video');
let videoEnabled = false;

if (bgToggleBtn && bgVideo) {
  bgToggleBtn.addEventListener('click', () => {
    videoEnabled = !videoEnabled;
    bgVideo.classList.toggle('active', videoEnabled);
    bgToggleBtn.classList.toggle('active', videoEnabled);
  });
}

// 3. Project Category Filter
const filterBtns = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;

    projectCards.forEach(card => {
      if (filter === 'all' || card.dataset.category.includes(filter)) {
        card.style.display = 'flex';
      } else {
        card.style.display = 'none';
      }
    });
  });
});

// 4. Project Case Study Data & Modal
const projectDetails = {
  omnivoice: {
    category: 'Generative AI • Voice Interface',
    title: 'OmniVoice AI Assistant',
    problem: 'Text-based AI interfaces create friction for hands-free multitasking and quick voice interactions on web browsers.',
    arch: 'Integrated Google Gemini API with browser-native Web Speech Recognition and Speech Synthesis APIs, wrapped in a low-latency glassmorphism UI deployed on Vercel.',
    impact: 'Delivers real-time conversational responses with natural voice playback and zero external app installation.',
    tags: ['Gemini API', 'JavaScript', 'Web Speech API', 'Vercel'],
    live: 'https://omnivoice-assistant.vercel.app',
    github: 'https://github.com/rudrakshagrawal60-netizen'
  },
  flipent: {
    category: 'Full-Stack Web Engineering',
    title: 'Flipent E-Commerce Store',
    problem: 'Designed to replicate a responsive, fast modern retail storefront with real-time cart state and category discovery.',
    arch: 'Built modular frontend components with dynamic search/filter logic backed by Node.js and Express REST endpoints.',
    impact: 'Smooth multi-device shopping experience with instant cart updates and clean checkout workflow.',
    tags: ['Node.js', 'Express', 'JavaScript', 'Vercel'],
    live: 'https://flipent-store.vercel.app',
    github: 'https://github.com/rudrakshagrawal60-netizen'
  },
  crime: {
    category: 'Machine Learning • Datathon 2026',
    title: 'AI-Driven Crime Analytics Platform',
    problem: 'Law enforcement and civic planners need predictive insights rather than static historical crime spreadsheets.',
    arch: 'Processed geospatial and temporal crime datasets using Pandas and Scikit-Learn clustering/classification models to map high-risk zones.',
    impact: 'Built for Datathon 2026 on Hack2skill to enable proactive resource allocation through interactive hotspot dashboards.',
    tags: ['Python', 'Scikit-Learn', 'Pandas', 'Data Visualization'],
    github: 'https://github.com/rudrakshagrawal60-netizen'
  },
  agrishield: {
    category: 'IoT Telemetry & Predictive AI',
    title: 'Agri-Shield Cold-Chain Monitor',
    problem: 'Temperature fluctuations during agricultural cold-chain transit cause massive post-harvest crop spoilage.',
    arch: 'Combined real-time sensor telemetry charts (Chart.js) with Gemini API anomaly reasoning to flag spoilage risks early.',
    impact: 'Submitted under team CodeAlpha for CII Post-Harvest Hackathon to help supply chains take preventive action.',
    tags: ['Gemini API', 'Chart.js', 'IoT Telemetry', 'Predictive ML'],
    github: 'https://github.com/rudrakshagrawal60-netizen'
  },
  telemetry: {
    category: 'Data Engineering & Forecasting',
    title: '250K-Record Telemetry & SLA Predictor',
    problem: 'High-volume enterprise systems generate hundreds of thousands of logs daily, making manual SLA breach detection impossible.',
    arch: 'Engineered an automated ETL and statistical/ML pipeline in Python (Pandas, Statsmodels) to process 250,000+ telemetry records.',
    impact: 'Identifies latency anomalies and predicts potential SLA breaches ahead of downtime.',
    tags: ['Python', 'Statsmodels', 'Pandas', 'Google Colab'],
    github: 'https://github.com/rudrakshagrawal60-netizen'
  },
  gamedev: {
    category: '3D Game Development Lab',
    title: 'Apex Horizon & the_Wilds',
    problem: 'Exploring real-time 3D physics, lighting, and third-person character controllers beyond traditional web applications.',
    arch: 'Developed vehicle dynamics and environment lighting in Unreal Engine 5.8 (Apex Horizon) alongside a Python Ursina 3D prototype (the_Wilds).',
    impact: 'Hands-on mastery of 3D coordinate systems, collision physics, and interactive world-building.',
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

  const tagsEl = document.getElementById('modalTags');
  tagsEl.innerHTML = data.tags.map(t => `<span>${t}</span>`).join('');

  const linksEl = document.getElementById('modalLinks');
  linksEl.innerHTML = '';
  if (data.live) {
    linksEl.innerHTML += `<a href="${data.live}" target="_blank" class="btn-primary" style="padding: 9px 18px; font-size: 0.86rem;"><i class="fas fa-external-link-alt"></i> Live Demo</a>`;
  }
  if (data.github) {
    linksEl.innerHTML += `<a href="${data.github}" target="_blank" class="btn-secondary" style="padding: 9px 18px; font-size: 0.86rem;"><i class="fab fa-github"></i> Source Code</a>`;
  }

  document.getElementById('projectModal').classList.add('open');
}

function closeProjectModal() {
  document.getElementById('projectModal').classList.remove('open');
}

// 5. Resume Preview Modal
function openResumeModal() {
  document.getElementById('resumeModal').classList.add('open');
}
function closeResumeModal() {
  document.getElementById('resumeModal').classList.remove('open');
}

// 6. Command Palette (Ctrl + K)
const cmdModal = document.getElementById('cmdModal');
const cmdInput = document.getElementById('cmdInput');
const openCmdBtn = document.getElementById('openCmdBtn');

function openCmdModal() {
  cmdModal.classList.add('open');
  cmdInput.value = '';
  filterCmdItems('');
  setTimeout(() => cmdInput.focus(), 50);
}

function closeCmdModal() {
  cmdModal.classList.remove('open');
}

if (openCmdBtn) openCmdBtn.addEventListener('click', openCmdModal);

document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    cmdModal.classList.contains('open') ? closeCmdModal() : openCmdModal();
  }
  if (e.key === 'Escape') {
    closeCmdModal();
    closeProjectModal();
    closeResumeModal();
  }
});

if (cmdInput) {
  cmdInput.addEventListener('input', (e) => filterCmdItems(e.target.value.toLowerCase()));
}

function filterCmdItems(query) {
  document.querySelectorAll('.cmd-item').forEach(item => {
    item.style.display = item.innerText.toLowerCase().includes(query) ? 'flex' : 'none';
  });
}

function runCmd(action) {
  closeCmdModal();
  if (action.startsWith('#')) {
    document.querySelector(action)?.scrollIntoView({ behavior: 'smooth' });
  } else if (action === 'resume') {
    openResumeModal();
  } else if (action === 'copyEmail') {
    copyEmail();
  } else if (action === 'github') {
    window.open('https://github.com/rudrakshagrawal60-netizen', '_blank');
  } else if (action === 'linkedin') {
    window.open('https://www.linkedin.com/in/rudraksh-agrawal-463a483b0', '_blank');
  }
}

// 7. Copy Email & Contact Form
function copyEmail() {
  const email = document.getElementById('emailText').innerText;
  navigator.clipboard.writeText(email);
  const btnText = document.getElementById('copyBtnText');
  if (btnText) {
    btnText.innerText = 'Copied!';
    setTimeout(() => { btnText.innerText = 'Copy Email'; }, 2000);
  }
}

function handleContactSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('name').value;
  const email = document.getElementById('email').value;
  const message = document.getElementById('message').value;
  const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
  const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
  window.location.href = `mailto:rudrakshagrawal60@gmail.com?subject=${subject}&body=${body}`;
}

// 8. Floating AI Portfolio Assistant
function toggleAIChat() {
  document.getElementById('aiChatWindow').classList.toggle('open');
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
    const reply = getAIReply(text.toLowerCase());
    appendAIMsg(reply, 'bot');
  }, 350);
}

function appendAIMsg(text, sender) {
  const box = document.getElementById('aiMessages');
  const div = document.createElement('div');
  div.className = `ai-msg ${sender}`;
  div.innerText = text;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

function getAIReply(q) {
  if (q.includes('project')) {
    return "Rudraksh's top projects include OmniVoice AI Assistant (Gemini API), Flipent E-Commerce Store, AI-Driven Crime Analytics (Datathon 2026), Agri-Shield IoT Cold-Chain, and 3D games in Unreal Engine 5.8!";
  }
  if (q.includes('skill') || q.includes('stack') || q.includes('tech')) {
    return "He works with Java, Python, JavaScript, SQL, Gemini API, Firebase Genkit, Scikit-Learn, Pandas, Node.js, Express, Docker, Google Cloud Run, and Unreal Engine 5.8.";
  }
  if (q.includes('intern') || q.includes('hire') || q.includes('available')) {
    return "Yes! Rudraksh is actively open to Software Engineering, Full-Stack, and AI/Data Science internships. You can email him at rudrakshagrawal60@gmail.com.";
  }
  if (q.includes('education') || q.includes('college') || q.includes('gla')) {
    return "He is pursuing B.Tech CSE (AI & Data Science) at GLA University, Mathura (Batch 2025–2029), where he also serves as Class Representative and Google Student Ambassador.";
  }
  return "Rudraksh is a B.Tech CSE (AI & DS) student, Google Student Ambassador (GID: 15711), and Top-32 finalist in Operation Cipher 2026. Ask about his projects, tech stack, or resume!";
}

// 9. Scroll Reveal Observer
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// 10. Interactive Particle Network
const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');
let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

window.addEventListener('resize', () => {
  resizeCanvas();
  initParticles();
});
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
    ctx.fillStyle = 'rgba(99, 102, 241, 0.45)';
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
        ctx.strokeStyle = `rgba(6, 182, 212, ${0.12 * (1 - dist / 130)})`;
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