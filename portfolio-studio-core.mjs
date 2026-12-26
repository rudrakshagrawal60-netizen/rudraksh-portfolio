export const projects = [
  {
    id: 'agri', name: 'Agri Cold-Chain Monitor',
    description: 'Explore how temperature readings can trigger storage alerts.',
    flow: [
      ['Sensor', 'Collect temperature and humidity readings.'],
      ['Ingestion API', 'Validate readings and attach a timestamp.'],
      ['Risk service', 'Compare readings with a configured storage range.'],
      ['Dashboard', 'Display trends and alert operators.']
    ]
  },
  {
    id: 'flipent', name: 'Flipent E-Commerce',
    description: 'Calculate a sample shopping cart with quantities and discounts.',
    flow: [
      ['Storefront', 'Browse products and update cart quantities.'],
      ['Cart API', 'Validate items and calculate totals on the server.'],
      ['Order service', 'Create an order after checking inventory and payment.'],
      ['Database', 'Store products and order records.']
    ]
  },
  {
    id: 'ultron', name: 'ULTRON MARK LVII',
    description: 'Inspect an illustrative screenshot-to-code pipeline.',
    flow: [
      ['Upload', 'Accept a screenshot and validate its format and size.'],
      ['AI service', 'Send the image to a configured model for code generation.'],
      ['Review', 'Inspect the returned HTML and CSS for issues.'],
      ['Preview', 'Render the result in a restricted sandbox.']
    ]
  }
];

export const achievements = [
  { title: 'E-Summit IIT Roorkee', type: 'Campus Ambassador', detail: '2027 cohort. Completed the five cohort tasks.', evidence: '' },
  { title: 'Google Student Ambassador', type: 'Student Ambassador', detail: 'Student technology community involvement.', evidence: '' },
  { title: 'GLA University', type: 'Head Class Representative', detail: 'Section AJ representation and student coordination.', evidence: '' },
  { title: 'Google Cloud Gen AI Academy', type: 'Hackathon', detail: 'Cohort 1 hackathon participation.', evidence: '' }
];

export const questions = {
  'AI / ML': [
    'How would you evaluate a classification model on imbalanced data?',
    'How would you reduce hallucinations in a portfolio AI assistant?',
    'Describe how you would detect data leakage during model training.'
  ],
  'Full Stack': [
    'How would you design a secure API for submitting a contact form?',
    'How would you keep a shopping cart consistent across concurrent requests?',
    'How would you diagnose a slow web page?'
  ],
  'Data Science': [
    'How would you handle missing values in a real dataset?',
    'How would you explain correlation and causation to a stakeholder?',
    'How would you validate a time-series forecast?'
  ]
};

export function cartTotal(books, devices, discount) {
  const a = Math.max(0, Math.min(20, Math.trunc(Number(books) || 0)));
  const b = Math.max(0, Math.min(20, Math.trunc(Number(devices) || 0)));
  const rate = Math.max(0, Math.min(20, Number(discount) || 0));
  const subtotal = a * 499 + b * 1499;
  const savings = Math.round(subtotal * rate) / 100;
  return { subtotal, savings, total: Math.round((subtotal - savings) * 100) / 100 };
}

export function temperatureRisk(temp, min, max) {
  const t = Number(temp), low = Number(min), high = Number(max);
  if (![t, low, high].every(Number.isFinite) || low >= high) return { valid: false };
  return { valid: true, status: t < low ? 'Below range' : t > high ? 'Above range' : 'Within range',
    alert: t < low || t > high };
}

export function reviewLocally(answer) {
  const words = String(answer).trim().split(/\s+/).filter(Boolean);
  return {
    words: words.length,
    checks: [
      ['Enough detail (40+ words)', words.length >= 40],
      ['Example or use case mentioned', /example|for instance|for me|project|e\.g\.|jaise|udaharan/i.test(answer)],
      ['Trade-off or limitation mentioned', /trade.?off|however|limitation|risk|cost|leakage|lekin|nuksan/i.test(answer)]
    ]
  };
}
