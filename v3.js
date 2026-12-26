/* Portfolio V3. Edit the video list to add your own public recordings. */
(() => {
  'use strict';
  const videos = [
    // { title: 'ULTRON walkthrough', file: 'assets/videos/ultron-demo.mp4' },
    // { title: 'Apex Hunter gameplay', file: 'assets/videos/apex-demo.mp4' },
  ];
  const facts = [
    {
      words: ['ultron', 'screenshot'],
      answer: 'ULTRON MARK LVII is a screenshot-to-code AI prototype exploring Gemini-assisted web generation. See its case study in Projects or try the ULTRON workspace with a demo access code.'
    },
    {
      words: ['leadership', 'ambassador', 'iit', 'summit', 'cr', 'experience'],
      answer: 'Rudraksh is an E-Summit IIT Roorkee Campus Ambassador for the 2027 cohort, Google Student Ambassador, IMUN Campus Ambassador Intern and Head Class Representative for Section AJ at GLA University.'
    },
    {
      words: ['skill', 'skills', 'stack', 'language', 'languages', 'technology', 'technologies'],
      answer: 'The portfolio lists Python, JavaScript, Java, C, SQL, HTML/CSS, Node.js, Gemini API, Pandas, NumPy, scikit-learn, Google Cloud Run, Git and Vercel.'
    },
    {
      words: ['education', 'college', 'university', 'degree', 'study'],
      answer: 'Rudraksh is pursuing B.Tech Computer Science & Engineering at GLA University, Mathura, with an AI and Data Science focus (2025–2029).'
    },
    {
      words: ['project', 'ai', 'machine', 'portfolio', 'build'],
      answer: 'Featured projects include ULTRON MARK LVII, OmniVoice Assistant, Flipent E-Commerce, Agri Cold-Chain Monitor, the 250K Telemetry & SLA Predictor and a Cloud Run AI Agent. Open Projects for case studies.'
    },
    {
      words: ['certificate', 'achievement', 'hackathon', 'award'],
      answer: 'The portfolio highlights the E-Summit 2027 ambassador cohort, Google Cloud Gen AI Academy, Microsoft Learn, Forage, HackerRank and Operation Cipher. See the Showcase for credentials.'
    },
    {
      words: ['contact', 'email', 'hire', 'internship', 'resume', 'cv'],
      answer: 'Use the Contact section or email rudrakshagrawal60@gmail.com. The Showcase and Recruiter View include a downloadable resume PDF.'
    },
    {
      words: ['game', 'apex', '3d'],
      answer: 'The portfolio includes an interactive 3D worlds project. Apex Hunter is a 3D racing project exploring driving controls and map selection.'
    }
  ];
  function localAnswer(question) {
    const words = question.toLowerCase().match(/[a-z0-9]+/g) || [];
    let best = null;
    let score = 0;
    facts.forEach((fact) => {
      const matches = fact.words.filter((word) => words.includes(word)).length;
      if (matches > score) { best = fact; score = matches; }
    });
    return best ? best.answer : 'I can help with Rudraksh’s projects, skills, education, leadership, achievements, resume or contact details. Try one of those topics.';
  }

  const toggle = document.getElementById('recruiterViewToggle');
  function setRecruiterView(enabled) {
    document.body.classList.toggle('recruiter-view', enabled);
    if (toggle) {
      toggle.setAttribute('aria-pressed', String(enabled));
      toggle.textContent = enabled ? 'Disable recruiter view' : 'Enable recruiter view';
    }
    try { localStorage.setItem('portfolio-recruiter-view', String(enabled)); } catch (_) {}
  }
  let savedView = false;
  try { savedView = localStorage.getItem('portfolio-recruiter-view') === 'true'; } catch (_) {}
  setRecruiterView(savedView);
  toggle?.addEventListener('click', () => setRecruiterView(!document.body.classList.contains('recruiter-view')));

  async function requestAI(payload, code) {
    const response = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + code },
      body: JSON.stringify(payload)
    });
    let data;
    try { data = await response.json(); } catch (_) { throw new Error('AI service is unavailable.'); }
    if (!response.ok) throw new Error(data.error || 'AI request failed.');
    if (data.truncated && payload.action === 'ultron') {
      throw new Error('The generated page was cut short. Try a simpler screenshot.');
    }
    return data.text;
  }
  const form = document.getElementById('agentForm');
  const question = document.getElementById('agentQuestion');
  const live = document.getElementById('agentLive');
  const code = document.getElementById('agentCode');
  const codeLabel = document.getElementById('agentCodeLabel');
  const messages = document.getElementById('agentMessages');
  const ask = document.getElementById('agentSend');
  let asking = false;
  function message(text, role) {
    if (!messages) return;
    const item = document.createElement('div');
    item.className = 'v3-message ' + role;
    item.textContent = text;
    messages.append(item);
    messages.scrollTop = messages.scrollHeight;
  }
  live?.addEventListener('change', () => {
    code.hidden = codeLabel.hidden = !live.checked;
    code.required = live.checked;
    if (!live.checked) code.value = '';
  });
  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const q = question.value.trim();
    if (!q || asking) return;
    if (live.checked && !code.value.trim()) { code.reportValidity(); return; }
    asking = true;
    ask.disabled = true;
    message(q, 'user');
    question.value = '';
    try {
      const answer = live.checked
        ? await requestAI({ action: 'chat', question: q }, code.value.trim())
        : localAnswer(q);
      message(answer, 'bot');
    } catch (error) {
      message(error.message + ' You can turn off live mode for local answers.', 'bot');
    } finally {
      asking = false;
      ask.disabled = false;
    }
  });
  document.querySelectorAll('#agentSuggestions [data-question]').forEach((button) => {
    button.addEventListener('click', () => {
      question.value = button.dataset.question;
      question.focus();
    });
  });

  const ultronForm = document.getElementById('ultronForm');
  const imageInput = document.getElementById('ultronImage');
  const preview = document.getElementById('ultronPreview');
  const status = document.getElementById('ultronStatus');
  const result = document.getElementById('ultronResult');
  const output = document.getElementById('ultronOutput');
  const send = document.getElementById('ultronSend');
  let previewURL = '';
  function validFile(file) {
    return file && ['image/png', 'image/jpeg'].includes(file.type) && file.size <= 2 * 1024 * 1024;
  }
  imageInput?.addEventListener('change', () => {
    if (previewURL) URL.revokeObjectURL(previewURL);
    previewURL = '';
    preview.hidden = true;
    preview.removeAttribute('src');
    result.hidden = true;
    output.value = '';
    const file = imageInput.files[0];
    if (!file) { status.textContent = ''; return; }
    if (!validFile(file)) {
      status.textContent = 'Choose a PNG or JPEG up to 2 MB.';
      imageInput.value = '';
      return;
    }
    previewURL = URL.createObjectURL(file);
    preview.src = previewURL;
    preview.hidden = false;
    status.textContent = 'Screenshot ready.';
  });
  function readBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(',')[1]);
      reader.onerror = () => reject(new Error('Could not read the image.'));
      reader.readAsDataURL(file);
    });
  }
  ultronForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const file = imageInput.files[0];
    const access = document.getElementById('ultronCode').value.trim();
    if (!validFile(file) || !access || !document.getElementById('ultronConsent').checked) {
      status.textContent = 'Select a valid image, enter the access code and confirm consent.';
      return;
    }
    send.disabled = true;
    result.hidden = true;
    status.textContent = 'Generating HTML…';
    try {
      const data = await readBase64(file);
      output.value = await requestAI({ action: 'ultron', image: { mimeType: file.type, data } }, access);
      result.hidden = false;
      status.textContent = 'Generated code is ready to review.';
    } catch (error) {
      status.textContent = error.message;
    } finally {
      send.disabled = false;
    }
  });
  document.getElementById('copyUltron')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(output.value);
      status.textContent = 'Code copied.';
    } catch (_) {
      output.focus();
      output.select();
      status.textContent = 'Code selected. Press Ctrl+C or copy it manually.';
    }
  });
  document.getElementById('downloadUltron')?.addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([output.value], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ultron-generated.html';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  const videoBox = document.getElementById('v3Videos');
  const empty = document.getElementById('videoEmpty');
  if (videoBox) videos.forEach(({ title, file }) => {
    if (!/^assets\/videos\/[a-zA-Z0-9_-]+\.mp4$/i.test(file)) return;
    const card = document.createElement('div');
    card.className = 'v3-video';
    const heading = document.createElement('strong');
    heading.textContent = title;
    const video = document.createElement('video');
    video.src = file;
    video.controls = true;
    video.preload = 'none';
    video.setAttribute('aria-label', title);
    card.append(heading, video);
    videoBox.append(card);
  });
  if (empty && videoBox?.children.length) empty.hidden = true;
})();