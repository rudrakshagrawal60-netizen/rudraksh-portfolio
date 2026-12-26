/* Portfolio V4: project status, architecture and language controls. */
(() => {
  'use strict';
  const labels = {
    en: {
      toolsTitle: 'Project <span class="gradient-text">Tools</span>',
      toolsSubtitle: 'Check deployment responses and explore project architecture.',
      statusTitle: 'Live Project Status',
      statusDescription: 'Check the latest HTTP response from the configured project URLs.',
      refresh: 'Refresh status', architectureTitle: 'Interactive Architecture Viewer',
      architectureDescription: 'Select a project and a stage to explore its conceptual flow.',
      projectLabel: 'Project', loading: 'Checking…', reachable: 'Reachable',
      redirect: 'Redirect', restricted: 'Restricted', error: 'HTTP error',
      unknown: 'Unknown', failed: 'Status service unavailable. Try again.',
      checked: 'Last checked', language: 'हिन्दी', step: 'Stage', link: 'Open project'
    },
    hi: {
      toolsTitle: 'प्रोजेक्ट <span class="gradient-text">टूल्स</span>',
      toolsSubtitle: 'डिप्लॉयमेंट की स्थिति और प्रोजेक्ट की संरचना देखें।',
      statusTitle: 'लाइव प्रोजेक्ट स्थिति',
      statusDescription: 'कॉन्फ़िगर किए गए प्रोजेक्ट URL का नवीनतम HTTP उत्तर देखें।',
      refresh: 'स्थिति फिर जाँचें', architectureTitle: 'इंटरैक्टिव आर्किटेक्चर व्यूअर',
      architectureDescription: 'प्रोजेक्ट और चरण चुनकर उसकी अवधारणात्मक संरचना देखें।',
      projectLabel: 'प्रोजेक्ट', loading: 'जाँच जारी है…', reachable: 'उपलब्ध',
      redirect: 'रीडायरेक्ट', restricted: 'प्रतिबंधित', error: 'HTTP त्रुटि',
      unknown: 'अज्ञात', failed: 'स्थिति सेवा उपलब्ध नहीं है। फिर प्रयास करें।',
      checked: 'अंतिम जाँच', language: 'English', step: 'चरण', link: 'प्रोजेक्ट खोलें'
    }
  };
  // Conceptual flows. Edit these descriptions to match your actual implementation.
  const architecture = {
    ultron: {
      name: 'ULTRON MARK LVII',
      steps: [
        ['Screenshot', 'स्क्रीनशॉट', 'Select an interface screenshot.', 'इंटरफ़ेस का स्क्रीनशॉट चुनें।'],
        ['Model request', 'मॉडल अनुरोध', 'Send the image and instructions to the AI service.', 'चित्र और निर्देश AI सेवा को भेजें।'],
        ['Code review', 'कोड समीक्षा', 'Review the generated HTML before using it.', 'जनरेट किए गए HTML की समीक्षा करें।']
      ]
    },
    omnivoice: {
      name: 'OmniVoice Assistant',
      steps: [
        ['Voice or text', 'आवाज़ या टेक्स्ट', 'Capture a question from the visitor.', 'विज़िटर का प्रश्न लें।'],
        ['AI request', 'AI अनुरोध', 'Prepare the prompt for the model.', 'मॉडल के लिए प्रॉम्प्ट तैयार करें।'],
        ['Response', 'उत्तर', 'Display the answer in the interface.', 'इंटरफ़ेस में उत्तर दिखाएँ।']
      ]
    },
    flipent: {
      name: 'Flipent E-Commerce',
      steps: [
        ['Catalog', 'कैटलॉग', 'Display products and filters.', 'उत्पाद और फ़िल्टर दिखाएँ।'],
        ['Cart', 'कार्ट', 'Track selected items and quantities.', 'चुने गए उत्पाद और उनकी संख्या रखें।'],
        ['Checkout', 'चेकआउट', 'Review the cart and checkout flow.', 'कार्ट और चेकआउट प्रक्रिया की समीक्षा करें।']
      ]
    }
  };
  // Hindi translations for common existing navigation and project summaries.
  const navLabels = {
    '#about': 'परिचय', '#skills': 'कौशल', '#projects': 'प्रोजेक्ट',
    '#ai-lab': 'AI लैब', '#experience': 'अनुभव', '#showcase': 'शोकेस',
    '#v3-workspace': 'वर्कस्पेस', '#creative': 'क्रिएटिव', '#contact': 'संपर्क',
    '#v4-tools': 'प्रोजेक्ट टूल्स'
  };
  const projectDescriptions = {
    ultron: 'स्क्रीनशॉट से AI की मदद से वेब कोड बनाने का प्रोटोटाइप।',
    omnivoice: 'आवाज़ और टेक्स्ट से AI के साथ बातचीत करने वाला असिस्टेंट।',
    flipent: 'प्रोडक्ट फ़िल्टर, कार्ट और मोबाइल इंटरफ़ेस वाला ई-कॉमर्स प्रोजेक्ट।',
    coldchain: 'कोल्ड-चेन डेटा और जोखिम की निगरानी के लिए डैशबोर्ड।',
    sla: 'टेलीमेट्री डेटा से SLA जोखिम का विश्लेषण।',
    'genai-cloud': 'Cloud Run पर AI वर्कफ़्लो का प्रोजेक्ट।',
    worlds3d: 'इंटरैक्टिव 3D वर्ल्ड और कंट्रोल का प्रोजेक्ट।'
  };
  const translations = [];
  const seen = new Set();
  function register(element, hindi, html = false) {
    if (!element || seen.has(element)) return;
    seen.add(element);
    translations.push({ element, original: html ? element.innerHTML : element.textContent, hindi, html });
  }

  const nav = document.getElementById('navLinks');
  if (nav) {
    if (!nav.querySelector('a[href="#v4-tools"]')) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = '#v4-tools';
      a.textContent = 'Project Tools';
      a.addEventListener('click', () => nav.classList.remove('open'));
      li.append(a);
      nav.append(li);
    }
    nav.querySelectorAll('a').forEach((a) => {
      if (navLabels[a.getAttribute('href')]) register(a, navLabels[a.getAttribute('href')]);
    });
  }
  document.querySelectorAll('[data-v4-i18n]').forEach((el) => {
    const key = el.dataset.v4I18n;
    register(el, labels.hi[key], key === 'toolsTitle');
  });
  document.querySelectorAll('.project-card[data-project]').forEach((card) => {
    if (projectDescriptions[card.dataset.project])
      register(card.querySelector('.project-desc'), projectDescriptions[card.dataset.project]);
  });
  const heroTitle = document.querySelector('.hero h1');
  register(heroTitle, 'नमस्ते, मैं <span class="gradient-text">Rudraksh Agrawal</span>', true);

  const quick = document.createElement('button');
  quick.type = 'button';
  quick.className = 'v4-button v4-nav-language';
  quick.setAttribute('data-v4-language', '');
  document.querySelector('.nav-actions')?.prepend(quick);
  let lang = 'en';
  try { if (localStorage.getItem('portfolio-language') === 'hi') lang = 'hi'; } catch (_) {}
  let currentStatus = null;
  let statusError = false;
  let loading = false;
  let activeProject = 'ultron';
  let activeStep = 0;
  const select = document.getElementById('v4Project');
  const steps = document.getElementById('v4Steps');
  const detail = document.getElementById('v4Detail');
  function renderArchitecture() {
    if (!select || !steps || !detail) return;
    select.replaceChildren();
    Object.entries(architecture).forEach(([key, project]) => {
      const option = document.createElement('option');
      option.value = key;
      option.textContent = project.name;
      select.append(option);
    });
    select.value = activeProject;
    const list = architecture[activeProject].steps;
    steps.replaceChildren();
    list.forEach((step, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'v4-button';
      button.textContent = (index + 1) + '. ' + step[lang === 'hi' ? 1 : 0];
      button.setAttribute('aria-pressed', String(index === activeStep));
      button.addEventListener('click', () => {
        activeStep = index;
        renderArchitecture();
        steps.children[index]?.focus();
      });
      steps.append(button);
    });
    detail.textContent = list[activeStep][lang === 'hi' ? 3 : 2];
  }
  select?.addEventListener('change', () => {
    activeProject = select.value in architecture ? select.value : 'ultron';
    activeStep = 0;
    renderArchitecture();
  });

  const statusList = document.getElementById('v4StatusList');
  const statusTime = document.getElementById('v4StatusTime');
  const refresh = document.getElementById('v4Refresh');
  function renderStatus() {
    if (!statusList || !statusTime || !refresh) return;
    statusList.replaceChildren();
    refresh.disabled = loading;
    statusTime.textContent = loading ? labels[lang].loading : statusError ? labels[lang].failed : '';
    if (!currentStatus) return;
    currentStatus.projects.forEach((project) => {
      const row = document.createElement('div');
      row.className = 'v4-status-row';
      const name = document.createElement('span');
      name.textContent = project.name;
      try {
        const url = new URL(project.url);
        if (url.protocol === 'https:') {
          const link = document.createElement('a');
          link.href = url.href;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.textContent = project.name;
          name.replaceChildren(link);
        }
      } catch (_) {}
      const state = ['reachable', 'redirect', 'restricted', 'error', 'unknown'].includes(project.state)
        ? project.state : 'unknown';
      const badge = document.createElement('span');
      badge.className = 'v4-status ' + state;
      badge.textContent = labels[lang][state] + (project.httpStatus ? ' (' + project.httpStatus + ')' : '');
      row.append(name, badge);
      statusList.append(row);
    });
    if (!loading && !statusError) {
      const date = new Date(currentStatus.checkedAt);
      statusTime.textContent = labels[lang].checked + ': ' +
        (Number.isNaN(date.getTime()) ? '—' : date.toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN'));
    }
  }
  async function loadStatus() {
    if (loading) return;
    loading = true;
    statusError = false;
    renderStatus();
    try {
      const response = await fetch('/api/status', { signal: AbortSignal.timeout(9000) });
      if (!response.ok) throw new Error('Status unavailable');
      const data = await response.json();
      if (!Array.isArray(data.projects)) throw new Error('Invalid status response');
      currentStatus = data;
    } catch (_) {
      statusError = true;
      currentStatus = null;
    } finally {
      loading = false;
      renderStatus();
    }
  }
  refresh?.addEventListener('click', loadStatus);

  function applyLanguage() {
    translations.forEach(({ element, original, hindi, html }) => {
      if (!hindi) return;
      if (html) element.innerHTML = lang === 'hi' ? hindi : original;
      else element.textContent = lang === 'hi' ? hindi : original;
      element.lang = lang;
    });
    document.querySelectorAll('[data-v4-language]').forEach((button) => {
      button.textContent = labels[lang].language;
      button.setAttribute('aria-label', lang === 'hi' ? 'Switch to English' : 'हिन्दी में बदलें');
    });
    renderArchitecture();
    renderStatus();
  }
  document.querySelectorAll('[data-v4-language]').forEach((button) => {
    button.addEventListener('click', () => {
      lang = lang === 'en' ? 'hi' : 'en';
      try { localStorage.setItem('portfolio-language', lang); } catch (_) {}
      applyLanguage();
    });
  });
  applyLanguage();
  const section = document.getElementById('v4-tools');
  if (section && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        loadStatus();
      }
    }, { rootMargin: '200px' });
    observer.observe(section);
  } else if (section) loadStatus();
})();