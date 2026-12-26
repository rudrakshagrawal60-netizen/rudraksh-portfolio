// script.js - Interactive Portfolio Logic & Auto Multi-Color Theme Cycler

(function () {
  const scrollProgress = document.getElementById('scrollProgress');
  const cursorSpotlight = document.getElementById('cursorSpotlight');
  const navLinks = document.querySelectorAll('#navLinks a');
  const mobileToggle = document.getElementById('mobileToggle');
  const navLinksList = document.getElementById('navLinks');

  // Automatic Multi-Color Background Theme Cycler
  const autoThemes = [
    { a1: '#6366f1', a2: '#06b6d4', a3: '#a855f7', bg: '#06080f' },
    { a1: '#ec4899', a2: '#8b5cf6', a3: '#38bdf8', bg: '#090611' },
    { a1: '#10b981', a2: '#06b6d4', a3: '#3b82f6', bg: '#050b0e' },
    { a1: '#f59e0b', a2: '#f43f5e', a3: '#a855f7', bg: '#0c0709' },
    { a1: '#3b82f6', a2: '#14b8a6', a3: '#eab308', bg: '#050811' },
  ];

  let currentThemeIdx = 0;
  const glowOneEl = document.querySelector('.glow-1');
  const glowTwoEl = document.querySelector('.glow-2');
  const glowThreeEl = document.querySelector('.glow-3');

  function applyAutoTheme(index) {
    const theme = autoThemes[index % autoThemes.length];
    const rootStyle = document.documentElement.style;

    rootStyle.setProperty('--accent-1', theme.a1);
    rootStyle.setProperty('--accent-2', theme.a2);
    rootStyle.setProperty('--accent-3', theme.a3);

    if (!document.body.classList.contains('high-contrast')) {
      rootStyle.setProperty('--bg-dark', theme.bg);
    }

    if (glowOneEl) glowOneEl.style.background = theme.a1;
    if (glowTwoEl) glowTwoEl.style.background = theme.a2;
    if (glowThreeEl) glowThreeEl.style.background = theme.a3;
  }

  applyAutoTheme(0);
  setInterval(() => {
    currentThemeIdx = (currentThemeIdx + 1) % autoThemes.length;
    applyAutoTheme(currentThemeIdx);
  }, 4500);

  // Scroll Progress, Active Nav & Spotlight
  window.addEventListener('scroll', () => {
    const winHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = winHeight > 0 ? (window.scrollY / winHeight) * 100 : 0;
    if (scrollProgress) scrollProgress.style.width = `${scrolled}%`;

    document.querySelectorAll('section[id]').forEach((sec) => {
      const top = sec.offsetTop - 120;
      const height = sec.offsetHeight;
      const id = sec.getAttribute('id');
      if (window.scrollY >= top && window.scrollY < top + height) {
        navLinks.forEach((a) => {
          a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
        });
      }
    });
  });

  window.addEventListener('pointermove', (e) => {
    if (cursorSpotlight) {
      cursorSpotlight.style.setProperty('--mx', `${e.clientX}px`);
      cursorSpotlight.style.setProperty('--my', `${e.clientY}px`);
    }
  }, { passive: true });

  // Mobile Menu
  if (mobileToggle && navLinksList) {
    mobileToggle.addEventListener('click', () => {
      navLinksList.classList.toggle('open');
    });
    navLinksList.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => navLinksList.classList.remove('open'));
    });
  }

  // Reveal on Scroll
  const revealEls = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  revealEls.forEach((el) => observer.observe(el));

  // Background Particles
  const particleCanvas = document.getElementById('particle-canvas');
  if (particleCanvas) {
    const pCtx = particleCanvas.getContext('2d');
    let particles = [];

    function resizeParticles() {
      particleCanvas.width = window.innerWidth;
      particleCanvas.height = window.innerHeight;
    }

    function createParticles() {
      const count = Math.min(55, Math.floor((window.innerWidth * window.innerHeight) / 28000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * particleCanvas.width,
        y: Math.random() * particleCanvas.height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: Math.random() * 1.8 + 0.7,
      }));
    }

    function drawParticles() {
      pCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
      particles.forEach((p, idx) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > particleCanvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > particleCanvas.height) p.vy *= -1;

        pCtx.beginPath();
        pCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        pCtx.fillStyle = 'rgba(34, 211, 238, 0.35)';
        pCtx.fill();

        for (let j = idx + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 115) {
            pCtx.beginPath();
            pCtx.moveTo(p.x, p.y);
            pCtx.lineTo(q.x, q.y);
            pCtx.strokeStyle = `rgba(99, 102, 241, ${(1 - dist / 115) * 0.14})`;
            pCtx.lineWidth = 0.8;
            pCtx.stroke();
          }
        }
      });
      requestAnimationFrame(drawParticles);
    }

    resizeParticles();
    createParticles();
    drawParticles();
    window.addEventListener('resize', () => {
      resizeParticles();
      createParticles();
    });
  }

  // Matrix Rain Toggle
  const fxBtn = document.getElementById('fxBtn');
  const fxPopover = document.getElementById('fxPopover');
  const matrixToggle = document.getElementById('matrixToggle');
  const contrastToggle = document.getElementById('contrastToggle');
  const matrixCanvas = document.getElementById('matrix-canvas');
  let matrixInterval = null;

  if (fxBtn && fxPopover) {
    fxBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      fxPopover.classList.toggle('open');
    });
    document.addEventListener('click', (e) => {
      if (!fxPopover.contains(e.target) && e.target !== fxBtn) {
        fxPopover.classList.remove('open');
      }
    });
  }

  function toggleMatrix(enable) {
    if (!matrixCanvas || !matrixToggle) return;
    if (enable) {
      matrixCanvas.style.display = 'block';
      matrixToggle.textContent = 'On';
      matrixToggle.classList.add('active');
      const mCtx = matrixCanvas.getContext('2d');
      matrixCanvas.width = window.innerWidth;
      matrixCanvas.height = window.innerHeight;
      const chars = '01RA<>AI';
      const fontSize = 14;
      const cols = Math.floor(matrixCanvas.width / fontSize);
      const drops = Array(cols).fill(1);
      clearInterval(matrixInterval);
      matrixInterval = setInterval(() => {
        mCtx.fillStyle = 'rgba(6, 8, 15, 0.08)';
        mCtx.fillRect(0, 0, matrixCanvas.width, matrixCanvas.height);
        mCtx.fillStyle = '#22d3ee';
        mCtx.font = `${fontSize}px monospace`;
        drops.forEach((y, i) => {
          const text = chars[Math.floor(Math.random() * chars.length)];
          mCtx.fillText(text, i * fontSize, y * fontSize);
          if (y * fontSize > matrixCanvas.height && Math.random() > 0.975) drops[i] = 0;
          drops[i]++;
        });
      }, 45);
    } else {
      clearInterval(matrixInterval);
      matrixCanvas.style.display = 'none';
      matrixToggle.textContent = 'Off';
      matrixToggle.classList.remove('active');
    }
  }

  if (matrixToggle) {
    matrixToggle.addEventListener('click', () => {
      const isOn = matrixToggle.classList.contains('active');
      toggleMatrix(!isOn);
    });
  }

  if (contrastToggle) {
    contrastToggle.addEventListener('click', () => {
      document.body.classList.toggle('high-contrast');
      const active = document.body.classList.contains('high-contrast');
      contrastToggle.textContent = active ? 'On' : 'Off';
      contrastToggle.classList.toggle('active', active);
      applyAutoTheme(currentThemeIdx);
    });
  }

  // Typing Role Animation
  const typingEl = document.getElementById('typingText');
  const roles = [
    'Google Student Ambassador',
    'E-Summit Campus Ambassador',
    'Head Class Representative',
    'Full-Stack & AI Builder',
    'Data & ML Enthusiast',
    '3D & Creative Technologist',
  ];
  let roleIdx = 0;
  let charIdx = 0;
  let deleting = false;

  function typeLoop() {
    if (!typingEl) return;
    const current = roles[roleIdx];
    if (!deleting) {
      typingEl.textContent = current.slice(0, ++charIdx);
      if (charIdx === current.length) {
        deleting = true;
        setTimeout(typeLoop, 1500);
        return;
      }
    } else {
      typingEl.textContent = current.slice(0, --charIdx);
      if (charIdx === 0) {
        deleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
      }
    }
    setTimeout(typeLoop, deleting ? 45 : 80);
  }
  typeLoop();

  // Role Lens Filter
  const heroRoleDesc = document.getElementById('heroRoleDesc');
  const lensDescriptions = {
    all: 'Engineering scalable full-stack web apps, voice-enabled Gemini AI assistants, 250K-record ML pipelines, and interactive 3D worlds. Google Student Ambassador, E-Summit IIT Roorkee Campus Ambassador, and Head CR at GLA University, Mathura.',
    ai: 'Building multimodal & agentic AI workflows with Gemini API, Firebase Genkit, and Kaggle autonomous coding competitions.',
    fullstack: 'Crafting responsive web interfaces, REST/Node backends, SQL/SQLite schemas, and cloud deployments on Vercel & Cloud Run.',
    data: 'Analyzing 250K+ operational records, SLA breach prediction, IoT cold-chain telemetry, and Python/SQL pipelines.',
  };

  document.querySelectorAll('.role-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.role-pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      const lens = pill.dataset.lens || 'all';
      if (heroRoleDesc && lensDescriptions[lens]) {
        heroRoleDesc.textContent = lensDescriptions[lens];
      }
      filterProjects(lens, document.getElementById('projectSearch')?.value || '');
    });
  });

  // Skill Tag Highlighting
  document.querySelectorAll('.skill-tag').forEach((tag) => {
    tag.addEventListener('click', () => {
      const wasSelected = tag.classList.contains('selected');
      document.querySelectorAll('.skill-tag').forEach((t) => t.classList.remove('selected'));
      const skill = wasSelected ? '' : (tag.dataset.skill || '').toLowerCase();
      if (!wasSelected) tag.classList.add('selected');

      document.querySelectorAll('.project-card').forEach((card) => {
        if (!skill) {
          card.classList.remove('highlighted', 'dimmed');
          return;
        }
        const hay = `${card.dataset.tags || ''} ${card.textContent || ''}`.toLowerCase();
        const match = hay.includes(skill);
        card.classList.toggle('highlighted', match);
        card.classList.toggle('dimmed', !match);
      });
    });
  });

  // Project Filtering & Search
  const projectSearch = document.getElementById('projectSearch');
  const filterTabs = document.querySelectorAll('#filterTabs .filter-btn');
  let activeCategory = 'all';

  function filterProjects(category, query) {
    const q = (query || '').trim().toLowerCase();
    document.querySelectorAll('.project-card').forEach((card) => {
      const cats = (card.dataset.cat || '').toLowerCase().split(/\s+/);
      const tags = (card.dataset.tags || '').toLowerCase();
      const text = (card.textContent || '').toLowerCase();
      const catMatch = category === 'all' || cats.includes(category);
      const textMatch = !q || tags.includes(q) || text.includes(q);
      card.style.display = catMatch && textMatch ? '' : 'none';
    });
  }

  filterTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterTabs.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.dataset.filter || 'all';
      filterProjects(activeCategory, projectSearch ? projectSearch.value : '');
    });
  });

  if (projectSearch) {
    projectSearch.addEventListener('input', (e) => {
      filterProjects(activeCategory, e.target.value);
    });
  }

  // Shortlist & Compare
  document.querySelectorAll('.shortlist-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.project-card');
      btn.classList.toggle('active');
      if (card) card.classList.toggle('shortlisted', btn.classList.contains('active'));
    });
  });

  const compareDock = document.getElementById('compareDock');
  const compareCountText = document.getElementById('compareCountText');
  const openCompareBtn = document.getElementById('openCompareBtn');
  const clearCompareBtn = document.getElementById('clearCompareBtn');
  let comparedKeys = [];

  const projectDetails = {
    ultron: {
      title: 'ULTRON MARK LVII',
      subtitle: 'Screenshot-to-Code AI Prototype',
      desc: 'An experiment in translating interface screenshots into web code with AI assistance.',
      stack: 'Gemini API, Web Development',
      highlights: 'Prototype exploring image input, model responses and generated code review.',
      flow: [
        { node: 'Screenshot', detail: 'Provide an image of the interface to reproduce.' },
        { node: 'AI Request', detail: 'Send the image and generation instructions to the model.' },
        { node: 'Code Review', detail: 'Inspect and refine the generated web code.' },
      ],
    },
    omnivoice: {
      title: 'OmniVoice Assistant',
      subtitle: 'Voice & Multimodal AI Assistant',
      desc: 'Web-based AI assistant combining voice capture, prompt orchestration, and fast responses for hands-free productivity.',
      stack: 'Gemini API, JavaScript, Web Speech, Vercel',
      highlights: 'Deployed live on Vercel with low-latency voice interaction and clean glassmorphism UI.',
      flow: [
        { node: 'Voice / Text Input', detail: 'Captures user speech or text prompt in the browser.' },
        { node: 'Context Builder', detail: 'Formats instructions, history, and task constraints.' },
        { node: 'Gemini API', detail: 'Generates structured, context-aware responses.' },
        { node: 'Live UI & Speech', detail: 'Renders output and optionally speaks back response.' },
      ],
    },
    flipent: {
      title: 'Flipent E-Commerce',
      subtitle: 'Full-Stack Storefront Experience',
      desc: 'E-commerce web application supporting product browsing, category filtering, cart management, and responsive layouts.',
      stack: 'HTML, CSS, JavaScript, Node.js, Vercel',
      highlights: 'Deployed on Vercel with modular product cards, instant search/filter state, and mobile-ready UI.',
      flow: [
        { node: 'Storefront UI', detail: 'Displays products, categories, and quick search.' },
        { node: 'Cart State', detail: 'Tracks item quantities, totals, and user selections.' },
        { node: 'Backend / API', detail: 'Handles catalog/order requests cleanly.' },
        { node: 'Vercel Edge', detail: 'Serves fast static & dynamic assets globally.' },
      ],
    },
    coldchain: {
      title: 'Agri Cold-Chain Monitor',
      subtitle: 'IoT Telemetry & Spoilage Risk Dashboard',
      desc: 'Monitors temperature and humidity conditions across cold-storage and transport stages with visual charts and AI risk summaries.',
      stack: 'Gemini API, Chart.js, Telemetry Stream',
      highlights: 'Visualizes threshold drifts and helps flag spoilage risks early.',
      flow: [
        { node: 'Sensor Telemetry', detail: 'Streams temperature and humidity readings.' },
        { node: 'Threshold Check', detail: 'Detects safe vs. critical ranges per commodity.' },
        { node: 'Chart.js Trends', detail: 'Plots real-time time-series charts.' },
        { node: 'AI Advisory', detail: 'Summarizes anomalies and next actions.' },
      ],
    },
    sla: {
      title: '250K Telemetry & SLA Predictor',
      subtitle: 'Data Engineering & Predictive Analytics',
      desc: 'Processes 250K+ records to uncover bottlenecks, latency patterns, and SLA breach probabilities.',
      stack: 'Python, Pandas, NumPy, Scikit-learn, Colab',
      highlights: 'Built reproducible exploratory analysis, feature engineering, and risk scoring.',
      flow: [
        { node: '250K+ Log Ingestion', detail: 'Loads and validates large telemetry datasets.' },
        { node: 'Cleaning & Features', detail: 'Handles missing values, timestamps, and lag metrics.' },
        { node: 'Risk Model', detail: 'Scores likelihood of SLA breach.' },
        { node: 'Action Insights', detail: 'Highlights high-risk queues for intervention.' },
      ],
    },
    'genai-cloud': {
      title: 'Cloud Run AI Agent',
      subtitle: 'Serverless Agentic Workflow on GCP',
      desc: 'Cloud-hosted GenAI agent built for APAC Gen AI Academy using Gemini, Firebase Genkit, and Google Cloud Run.',
      stack: 'Google Cloud Run, Firebase Genkit, Gemini',
      highlights: 'Containerized serverless deployment with scalable request handling.',
      flow: [
        { node: 'Client Request', detail: 'Sends prompt/task payload to service endpoint.' },
        { node: 'Genkit Agent', detail: 'Orchestrates tool/prompt execution flow.' },
        { node: 'Gemini Model', detail: 'Produces reasoning and structured output.' },
        { node: 'Cloud Run', detail: 'Auto-scales container instances smoothly.' },
      ],
    },
    worlds3d: {
      title: 'Apex Horizon & the_Wilds',
      subtitle: 'Interactive 3D Worlds & Simulation',
      desc: 'Experimental 3D car racing concept (Apex Horizon) and third-person world exploration (the_Wilds).',
      stack: 'Unreal Engine 5.8, Ursina Engine, Python',
      highlights: 'Explores camera controls, environment design, and real-time 3D rendering.',
      flow: [
        { node: '3D Scene Setup', detail: 'Configures terrain, lighting, and entities.' },
        { node: 'Controller / Physics', detail: 'Handles movement, steering, and camera.' },
        { node: 'Render Loop', detail: 'Updates frames in real time.' },
      ],
    },
  };

  function updateCompareDock() {
    if (!compareDock || !compareCountText || !openCompareBtn) return;
    compareCountText.textContent = `${comparedKeys.length}/2 selected`;
    openCompareBtn.disabled = comparedKeys.length !== 2;
    compareDock.classList.toggle('visible', comparedKeys.length > 0);
  }

  document.querySelectorAll('.compare-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.compare;
      if (!key) return;
      if (comparedKeys.includes(key)) {
        comparedKeys = comparedKeys.filter((k) => k !== key);
        btn.classList.remove('active');
      } else {
        if (comparedKeys.length >= 2) {
          const removed = comparedKeys.shift();
          const oldBtn = document.querySelector(`.compare-btn[data-compare="${removed}"]`);
          if (oldBtn) oldBtn.classList.remove('active');
        }
        comparedKeys.push(key);
        btn.classList.add('active');
      }
      updateCompareDock();
    });
  });

  if (clearCompareBtn) {
    clearCompareBtn.addEventListener('click', () => {
      comparedKeys = [];
      document.querySelectorAll('.compare-btn').forEach((b) => b.classList.remove('active'));
      updateCompareDock();
    });
  }

  // Case Study Modal
  const projectModal = document.getElementById('projectModal');
  const closeProjectModal = document.getElementById('closeProjectModal');
  const pmTitle = document.getElementById('pmTitle');
  const pmSubtitle = document.getElementById('pmSubtitle');
  const pmDesc = document.getElementById('pmDesc');
  const pmFlowBox = document.getElementById('pmFlowBox');
  const pmStepDetail = document.getElementById('pmStepDetail');
  const pmHighlights = document.getElementById('pmHighlights');

  document.querySelectorAll('[data-open-project]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.openProject;
      const item = projectDetails[key];
      if (!item || !projectModal) return;

      pmTitle.textContent = item.title;
      pmSubtitle.textContent = item.subtitle;
      pmDesc.textContent = item.desc;
      pmHighlights.textContent = `${item.highlights} — Stack: ${item.stack}`;
      pmStepDetail.textContent = 'Click any architecture stage to inspect its role.';

      pmFlowBox.innerHTML = '';
      (item.flow || []).forEach((step, idx) => {
        const nodeBtn = document.createElement('button');
        nodeBtn.type = 'button';
        nodeBtn.className = 'arch-node-btn';
        nodeBtn.textContent = step.node;
        nodeBtn.addEventListener('click', () => {
          pmFlowBox.querySelectorAll('.arch-node-btn').forEach((n) => n.classList.remove('active'));
          nodeBtn.classList.add('active');
          pmStepDetail.textContent = `${step.node}: ${step.detail}`;
        });
        pmFlowBox.appendChild(nodeBtn);

        if (idx < item.flow.length - 1) {
          const arrow = document.createElement('span');
          arrow.className = 'arch-arrow';
          arrow.textContent = '→';
          pmFlowBox.appendChild(arrow);
        }
      });

      projectModal.classList.add('open');
    });
  });

  if (closeProjectModal && projectModal) {
    closeProjectModal.addEventListener('click', () => projectModal.classList.remove('open'));
    projectModal.addEventListener('click', (e) => {
      if (e.target === projectModal) projectModal.classList.remove('open');
    });
  }

  // Compare Modal
  const compareModal = document.getElementById('compareModal');
  const closeCompareModal = document.getElementById('closeCompareModal');
  const compareTableWrap = document.getElementById('compareTableWrap');

  if (openCompareBtn && compareModal && compareTableWrap) {
    openCompareBtn.addEventListener('click', () => {
      if (comparedKeys.length !== 2) return;
      const a = projectDetails[comparedKeys[0]];
      const b = projectDetails[comparedKeys[1]];
      if (!a || !b) return;

      compareTableWrap.innerHTML = `
        <table class="compare-table">
          <thead>
            <tr>
              <th>Aspect</th>
              <th>${a.title}</th>
              <th>${b.title}</th>
            </tr>
          </thead>
          <tbody>
            <tr><th>Focus</th><td>${a.subtitle}</td><td>${b.subtitle}</td></tr>
            <tr><th>Summary</th><td>${a.desc}</td><td>${b.desc}</td></tr>
            <tr><th>Tech Stack</th><td>${a.stack}</td><td>${b.stack}</td></tr>
            <tr><th>Highlights</th><td>${a.highlights}</td><td>${b.highlights}</td></tr>
          </tbody>
        </table>
      `;
      compareModal.classList.add('open');
    });
  }

  if (closeCompareModal && compareModal) {
    closeCompareModal.addEventListener('click', () => compareModal.classList.remove('open'));
    compareModal.addEventListener('click', (e) => {
      if (e.target === compareModal) compareModal.classList.remove('open');
    });
  }

  // JD Fit Matcher
  const jdInput = document.getElementById('jdInput');
  const analyzeJdBtn = document.getElementById('analyzeJdBtn');
  const jdResult = document.getElementById('jdResult');

  const knownKeywords = [
    'python', 'gemini', 'ai', 'ml', 'machine learning', 'sql', 'node', 'javascript',
    'java', 'c', 'cloud', 'docker', 'vercel', 'data', 'pandas', 'streamlit', 'api'
  ];

  if (analyzeJdBtn && jdInput && jdResult) {
    analyzeJdBtn.addEventListener('click', () => {
      const text = jdInput.value.toLowerCase();
      if (!text.trim()) {
        jdResult.innerHTML = '<strong>Please enter a job description or skills first.</strong>';
        return;
      }
      const matched = knownKeywords.filter((kw) => text.includes(kw));
      const score = Math.min(98, 55 + matched.length * 7);
      jdResult.innerHTML = `
        <strong>Estimated Match Score: ${score}%</strong>
        <p style="font-size: 0.82rem; color: var(--text-secondary); margin-top: 4px;">
          Matched Skills: ${matched.length ? matched.join(', ') : 'General Software & Problem Solving'}
        </p>
      `;
    });
  }

  // SLA Simulator
  const loadSlider = document.getElementById('loadSlider');
  const latencySlider = document.getElementById('latencySlider');
  const loadVal = document.getElementById('loadVal');
  const latencyVal = document.getElementById('latencyVal');
  const simOutput = document.getElementById('simOutput');

  function updateSim() {
    if (!loadSlider || !latencySlider || !loadVal || !latencyVal || !simOutput) return;
    const load = Number(loadSlider.value);
    const lat = Number(latencySlider.value);
    loadVal.textContent = `${load}%`;
    latencyVal.textContent = `${lat} ms`;

    const risk = Math.min(99, Math.round(load * 0.42 + (lat / 800) * 52));
    let level = 'Low';
    let tip = 'System headroom looks healthy.';
    if (risk >= 70) {
      level = 'High';
      tip = 'Scale worker pool, throttle heavy batches, and inspect slow queries.';
    } else if (risk >= 40) {
      level = 'Moderate';
      tip = 'Enable async worker batching and cache hot responses.';
    }
    simOutput.innerHTML = `
      <strong>Estimated SLA Breach Risk: ${level} (${risk}%)</strong>
      <p style="font-size: 0.82rem; color: var(--text-secondary); margin-top: 4px;">Recommendation: ${tip}</p>
    `;
  }

  if (loadSlider) loadSlider.addEventListener('input', updateSim);
  if (latencySlider) latencySlider.addEventListener('input', updateSim);

  // Code Playground Snippets
  const codeDisplay = document.getElementById('codeDisplay');
  const copyCodeBtn = document.getElementById('copyCodeBtn');
  const snippets = {
    java: `public class SlidingWindowMax {
    public static int maxSum(int[] arr, int k) {
        if (arr == null || arr.length < k || k <= 0) return 0;
        int windowSum = 0;
        for (int i = 0; i < k; i++) windowSum += arr[i];
        int maxSum = windowSum;
        for (int i = k; i < arr.length; i++) {
            windowSum += arr[i] - arr[i - k];
            if (windowSum > maxSum) maxSum = windowSum;
        }
        return maxSum;
    }
}`,
    python: `def sla_risk_score(queue_load: float, latency_ms: float) -> float:
    norm_load = max(0.0, min(1.0, queue_load / 100.0))
    norm_lat = max(0.0, min(1.0, latency_ms / 800.0))
    return round((0.45 * norm_load + 0.55 * norm_lat) * 100, 1)`,
    js: `function debounce(fn, delay = 250) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}`,
  };

  document.querySelectorAll('#codeTabs .code-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#codeTabs .code-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const key = tab.dataset.snippet;
      if (codeDisplay && key && snippets[key]) {
        codeDisplay.textContent = snippets[key];
      }
    });
  });

  if (copyCodeBtn && codeDisplay) {
    copyCodeBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(codeDisplay.textContent || '');
        const old = copyCodeBtn.textContent;
        copyCodeBtn.textContent = 'Copied!';
        setTimeout(() => (copyCodeBtn.textContent = old), 1400);
      } catch (_) {}
    });
  }

  // Interactive 3D Polyhedron
  const scene3d = document.getElementById('scene3dCanvas');
  if (scene3d) {
    const ctx3d = scene3d.getContext('2d');
    let rotX = 0.5;
    let rotY = 0.7;
    let dragging = false;
    let prevX = 0;
    let prevY = 0;

    const vertices = [
      [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
      [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
    ];
    const edges = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];

    scene3d.addEventListener('pointerdown', (e) => {
      dragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    });
    window.addEventListener('pointerup', () => { dragging = false; });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      rotY += (e.clientX - prevX) * 0.012;
      rotX += (e.clientY - prevY) * 0.012;
      prevX = e.clientX;
      prevY = e.clientY;
    });

    function render3d() {
      if (!dragging) {
        rotY += 0.008;
        rotX += 0.004;
      }
      const w = scene3d.width;
      const h = scene3d.height;
      ctx3d.clearRect(0, 0, w, h);

      const projected = vertices.map(([x, y, z]) => {
        const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
        const x1 = x * cosY - z * sinY;
        const z1 = z * cosY + x * sinY;

        const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
        const y2 = y * cosX - z1 * sinX;
        const z2 = z1 * cosX + y * sinX;

        const fov = 3.2;
        const scale = (fov / (fov + z2)) * 42;
        return [w / 2 + x1 * scale, h / 2 + y2 * scale];
      });

      ctx3d.strokeStyle = '#22d3ee';
      ctx3d.lineWidth = 1.6;
      edges.forEach(([a, b]) => {
        ctx3d.beginPath();
        ctx3d.moveTo(projected[a][0], projected[a][1]);
        ctx3d.lineTo(projected[b][0], projected[b][1]);
        ctx3d.stroke();
      });

      projected.forEach(([px, py]) => {
        ctx3d.beginPath();
        ctx3d.arc(px, py, 3, 0, Math.PI * 2);
        ctx3d.fillStyle = '#a855f7';
        ctx3d.fill();
      });

      requestAnimationFrame(render3d);
    }
    render3d();
  }

  // Reactions
  document.querySelectorAll('.react-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.react;
      const span = document.getElementById(`react-${key}`);
      if (span) {
        span.textContent = String(Number(span.textContent || '0') + 1);
      }
    });
  });

  // Copy Email & vCard Download
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('rudrakshagrawal60@gmail.com');
        copyEmailBtn.textContent = 'Copied!';
        setTimeout(() => (copyEmailBtn.textContent = 'Copy Email'), 1400);
      } catch (_) {}
    });
  }

  const downloadVcardBtn = document.getElementById('downloadVcardBtn');
  if (downloadVcardBtn) {
    downloadVcardBtn.addEventListener('click', () => {
      const vcf = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        'FN:Rudraksh Agrawal',
        'TITLE:B.Tech CSE (AI & DS) | AI & Full-Stack Developer',
        'EMAIL:rudrakshagrawal60@gmail.com',
        'END:VCARD',
      ].join('\n');
      const blob = new Blob([vcf], { type: 'text/vcard' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Rudraksh_Agrawal.vcf';
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  // Contact Form
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const data = new FormData(contactForm);
      if (data.get('website')) return;
      const payload = {
        name: String(data.get('name') || ''),
        email: String(data.get('email') || ''),
        message: String(data.get('message') || ''),
        website: ''
      };
      const button = document.getElementById('contactSubmitBtn');
      if (button?.disabled) return;
      if (button) button.disabled = true;
      formStatus.textContent = 'Sending…';
      try {
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(12000)
        });
        if (!response.ok) throw new Error('Delivery unavailable');
        formStatus.textContent = 'Message submitted successfully.';
        contactForm.reset();
      } catch (_) {
        const subject = encodeURIComponent('Portfolio inquiry from ' + payload.name);
        const body = encodeURIComponent(payload.message + '\n\nFrom: ' + payload.name + '\nEmail: ' + payload.email);
        const link = document.createElement('a');
        link.href = 'mailto:rudrakshagrawal60@gmail.com?subject=' + subject + '&body=' + body;
        link.textContent = 'Open email draft';
        formStatus.replaceChildren(
          document.createTextNode('Delivery could not be confirmed. Check before sending again. '), link
        );
      } finally {
        if (button) button.disabled = false;
      }
    });
  }

  // Zen Mode
  const zenModeBtn = document.getElementById('zenModeBtn');
  const zenExitPill = document.getElementById('zenExitPill');
  function setZen(enable) {
    document.body.classList.toggle('zen-mode', enable);
    if (zenModeBtn) zenModeBtn.classList.toggle('active', enable);
  }
  if (zenModeBtn) zenModeBtn.addEventListener('click', () => setZen(!document.body.classList.contains('zen-mode')));
  if (zenExitPill) zenExitPill.addEventListener('click', () => setZen(false));

  // Resume Modal & Print
  const resumeModal = document.getElementById('resumeModal');
  const closeResumeModal = document.getElementById('closeResumeModal');
  const printResumeBtn = document.getElementById('printResumeBtn');
  ['openResumeBtn', 'resumeNavBtn', 'footerResumeBtn'].forEach((id) => {
    const el = document.getElementById(id);
    if (el && resumeModal) {
      el.addEventListener('click', () => resumeModal.classList.add('open'));
    }
  });
  if (closeResumeModal && resumeModal) {
    closeResumeModal.addEventListener('click', () => resumeModal.classList.remove('open'));
    resumeModal.addEventListener('click', (e) => {
      if (e.target === resumeModal) resumeModal.classList.remove('open');
    });
  }
  if (printResumeBtn) {
    printResumeBtn.addEventListener('click', () => window.print());
  }

  // DSA Visualizer Modal
  const dsaModal = document.getElementById('dsaModal');
  const dsaLabBtn = document.getElementById('dsaLabBtn');
  const closeDsaModal = document.getElementById('closeDsaModal');
  const algoBars = document.getElementById('algoBars');
  const runSortBtn = document.getElementById('runSortBtn');
  const resetSortBtn = document.getElementById('resetSortBtn');
  let sortData = [58, 24, 82, 41, 95, 19, 67, 33, 74, 49];
  let sortingRunning = false;

  function renderBars(activeIdx = -1, sortedFrom = sortData.length) {
    if (!algoBars) return;
    algoBars.innerHTML = '';
    sortData.forEach((val, i) => {
      const bar = document.createElement('div');
      bar.className = 'algo-bar';
      if (i === activeIdx) bar.classList.add('active');
      if (i >= sortedFrom) bar.classList.add('sorted');
      bar.style.height = `${val}%`;
      algoBars.appendChild(bar);
    });
  }

  function shuffleBars() {
    if (sortingRunning) return;
    sortData = Array.from({ length: 10 }, () => Math.floor(Math.random() * 80) + 15);
    renderBars();
  }

  async function runBubbleSort() {
    if (sortingRunning) return;
    sortingRunning = true;
    const n = sortData.length;
    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - i - 1; j++) {
        renderBars(j, n - i);
        await new Promise((r) => setTimeout(r, 75));
        if (sortData[j] > sortData[j + 1]) {
          [sortData[j], sortData[j + 1]] = [sortData[j + 1], sortData[j]];
        }
      }
    }
    renderBars(-1, 0);
    sortingRunning = false;
  }

  if (dsaLabBtn && dsaModal) {
    dsaLabBtn.addEventListener('click', () => {
      renderBars();
      dsaModal.classList.add('open');
    });
  }
  if (closeDsaModal && dsaModal) {
    closeDsaModal.addEventListener('click', () => dsaModal.classList.remove('open'));
  }
  if (runSortBtn) runSortBtn.addEventListener('click', runBubbleSort);
  if (resetSortBtn) resetSortBtn.addEventListener('click', shuffleBars);

  // Terminal Modal
  const terminalModal = document.getElementById('terminalModal');
  const terminalBtn = document.getElementById('terminalBtn');
  const footerTermBtn = document.getElementById('footerTermBtn');
  const closeTermDot = document.getElementById('closeTermDot');
  const terminalBody = document.getElementById('terminalBody');
  const terminalForm = document.getElementById('terminalForm');
  const terminalInput = document.getElementById('terminalInput');

  function openTerm() {
    if (terminalModal) {
      terminalModal.classList.add('open');
      setTimeout(() => terminalInput && terminalInput.focus(), 50);
    }
  }

  if (terminalBtn) terminalBtn.addEventListener('click', openTerm);
  if (footerTermBtn) footerTermBtn.addEventListener('click', openTerm);
  if (closeTermDot && terminalModal) {
    closeTermDot.addEventListener('click', () => terminalModal.classList.remove('open'));
  }

  if (terminalForm && terminalInput && terminalBody) {
    terminalForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const raw = terminalInput.value.trim();
      if (!raw) return;
      const cmd = raw.toLowerCase();

      const cmdLine = document.createElement('div');
      cmdLine.className = 'term-line term-cmd';
      cmdLine.textContent = `$ ${raw}`;
      terminalBody.appendChild(cmdLine);

      if (cmd === 'clear') {
        terminalBody.innerHTML = '';
      } else {
        let reply = 'Unknown command. Type "help".';
        if (cmd === 'help') reply = 'Commands: help, about, projects, skills, contact, clear';
        else if (cmd === 'about') reply = 'Rudraksh Agrawal — B.Tech CSE (AI & DS) at GLA University, GSA (GID: 15711).';
        else if (cmd === 'projects') reply = 'OmniVoice, Flipent Store, Agri Cold-Chain Monitor, 250K SLA Predictor, Cloud Run AI Agent.';
        else if (cmd === 'skills') reply = 'Python, JavaScript, Java, C, SQL, Gemini API, Node.js, Google Cloud Run, Vercel.';
        else if (cmd === 'contact') reply = 'Email: rudrakshagrawal60@gmail.com | GitHub: rudrakshagrawal60-netizen';

        const outLine = document.createElement('div');
        outLine.className = 'term-line';
        outLine.textContent = reply;
        terminalBody.appendChild(outLine);
      }

      terminalInput.value = '';
      terminalBody.scrollTop = terminalBody.scrollHeight;
    });
  }

  // Command Palette (Ctrl+K)
  const cmdModal = document.getElementById('cmdModal');
  const cmdOpenBtn = document.getElementById('cmdOpenBtn');
  const cmdSearchInput = document.getElementById('cmdSearchInput');
  const cmdItems = document.querySelectorAll('#cmdList .cmd-item');

  function openCmd() {
    if (cmdModal) {
      cmdModal.classList.add('open');
      setTimeout(() => cmdSearchInput && cmdSearchInput.focus(), 50);
    }
  }

  if (cmdOpenBtn) cmdOpenBtn.addEventListener('click', openCmd);
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openCmd();
    } else if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop.open').forEach((m) => m.classList.remove('open'));
    }
  });

  if (cmdModal) {
    cmdModal.addEventListener('click', (e) => {
      if (e.target === cmdModal) cmdModal.classList.remove('open');
    });
  }

  if (cmdSearchInput) {
    cmdSearchInput.addEventListener('input', () => {
      const q = cmdSearchInput.value.toLowerCase();
      cmdItems.forEach((item) => {
        item.style.display = (item.textContent || '').toLowerCase().includes(q) ? '' : 'none';
      });
    });
  }

  cmdItems.forEach((item) => {
    item.addEventListener('click', () => {
      const target = item.dataset.target;
      const action = item.dataset.action;
      if (cmdModal) cmdModal.classList.remove('open');
      if (target) {
        document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
      } else if (action === 'resume' && resumeModal) {
        resumeModal.classList.add('open');
      } else if (action === 'terminal') {
        openTerm();
      }
    });
  });

  // Guided Tour & Recruiter Pitch
  const tourBtn = document.getElementById('tourBtn');
  const pitchBtn = document.getElementById('pitchBtn');
  if (tourBtn) {
    tourBtn.addEventListener('click', () => {
      document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
    });
  }
  if (pitchBtn) {
    pitchBtn.addEventListener('click', () => {
      document.getElementById('ai-lab')?.scrollIntoView({ behavior: 'smooth' });
    });
  }
  const qrQuickBtn = document.getElementById('qrQuickBtn');
  if (qrQuickBtn) {
    qrQuickBtn.addEventListener('click', () => {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  // AI Chat Widget
  const aiFabBtn = document.getElementById('aiFabBtn');
  const aiChatWindow = document.getElementById('aiChatWindow');
  const aiForm = document.getElementById('aiForm');
  const aiInput = document.getElementById('aiInput');
  const aiMessages = document.getElementById('aiMessages');
  const recruiterModeBtn = document.getElementById('recruiterModeBtn');
  let recruiterMode = false;

  if (aiFabBtn && aiChatWindow) {
    aiFabBtn.addEventListener('click', () => {
      aiChatWindow.classList.toggle('open');
    });
  }

  if (recruiterModeBtn) {
    recruiterModeBtn.addEventListener('click', () => {
      recruiterMode = !recruiterMode;
      recruiterModeBtn.classList.toggle('active', recruiterMode);
    });
  }

  function appendAiMsg(text, sender = 'bot') {
    if (!aiMessages) return;
    const div = document.createElement('div');
    div.className = `ai-msg ${sender}`;
    div.textContent = text;
    aiMessages.appendChild(div);
    aiMessages.scrollTop = aiMessages.scrollHeight;
  }

  function replyAi(question) {
    const q = question.toLowerCase();
    let ans = 'Rudraksh builds full-stack web apps, Gemini AI agents, and 250K+ record analytics pipelines.';
    if (q.includes('project')) {
      ans = 'Key builds include ULTRON MARK LVII, OmniVoice Assistant, Flipent E-Commerce, Agri Cold-Chain Monitor, the 250K Telemetry & SLA Predictor, and Cloud Run AI Agent. Visit Projects for case studies.';
    } else if (q.includes('skill') || q.includes('stack')) {
      ans = 'Core stack: Python, JavaScript, Java, C, SQL, Gemini API, Node.js, Scikit-learn, Google Cloud Run, and Vercel.';
    } else if (q.includes('gsa') || q.includes('ambassador') || q.includes('role')) {
      ans = 'Rudraksh serves as a Google Student Ambassador (GID: 15711), E-Summit IIT Roorkee Campus Ambassador, Head Class Representative for Section AJ at GLA University, and IMUN Campus Ambassador Intern.';
    }
    if (recruiterMode) {
      ans = `[Recruiter Summary] ${ans} Open to AI/ML, data, and full-stack internships.`;
    }
    setTimeout(() => appendAiMsg(ans, 'bot'), 220);
  }

  document.querySelectorAll('.ai-quick-chips button').forEach((chip) => {
    chip.addEventListener('click', () => {
      const q = chip.dataset.q || chip.textContent || '';
      appendAiMsg(q, 'user');
      replyAi(q);
    });
  });

  if (aiForm && aiInput) {
    aiForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = aiInput.value.trim();
      if (!val) return;
      appendAiMsg(val, 'user');
      aiInput.value = '';
      replyAi(val);
    });
  }
})();