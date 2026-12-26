export const projects = [
  { id: 'ultron', name: 'ULTRON MARK LVII', description: 'Screenshot-to-code prototype.',
    stack: ['JavaScript', 'Gemini', 'Node.js'],
    decision: 'Keep provider credentials on the server. Review generated markup in a restricted preview.',
    setup: 'Configure the server-side Gemini variables, then open the ULTRON workspace.',
    endpoints: ['POST /api/ai'], limitations: 'Generated code needs review before use.' },
  { id: 'agri', name: 'Agri Cold-Chain Monitor', description: 'Cold-chain monitoring concept.',
    stack: ['IoT', 'Cloud Run', 'Data analytics'],
    decision: 'Separate sensor ingestion from risk calculations so each can scale independently.',
    setup: 'Use sample temperature readings in the portfolio demo.',
    endpoints: ['Illustrative ingestion API'], limitations: 'Storage limits depend on the product.' },
  { id: 'flipent', name: 'Flipent E-Commerce', description: 'E-commerce project.',
    stack: ['JavaScript', 'Node.js', 'SQL'],
    decision: 'Calculate order totals on the server and validate inventory before checkout.',
    setup: 'Explore the sample cart and product tables in this lab.',
    endpoints: ['Illustrative /products and /orders'], limitations: 'The lab does not process payments.' }
];

// Reproducible synthetic data for learning. No real customer records.
export const dataset = Array.from({ length: 120 }, (_, i) => {
  const x = ((i * 37) % 121) / 12;
  const noise = (((i * 17) % 23) - 11) / 8;
  return { id: i + 1, feature: +x.toFixed(2), label: x + noise > 5 ? 1 : 0 };
});
const sigmoid = x => 1 / (1 + Math.exp(-Math.max(-30, Math.min(30, x))));
export function trainModel(epochs = 100, rate = 0.1, threshold = 0.5) {
  epochs = Math.max(1, Math.min(1000, Math.trunc(Number(epochs) || 1)));
  rate = Math.max(0.001, Math.min(1, Number(rate) || 0.1));
  threshold = Math.max(0.01, Math.min(0.99, Number(threshold) || 0.5));
  const train = dataset.filter((_, i) => i % 5 !== 0);
  const test = dataset.filter((_, i) => i % 5 === 0);
  let weight = 0, bias = 0;
  for (let i = 0; i < epochs; i++) {
    let dw = 0, db = 0;
    for (const row of train) {
      const x = row.feature / 10;
      const error = sigmoid(weight * x + bias) - row.label;
      dw += error * x;
      db += error;
    }
    weight -= rate * dw / train.length;
    bias -= rate * db / train.length;
  }
  const predict = feature => {
    const probability = sigmoid(weight * Number(feature) / 10 + bias);
    return { probability, label: probability >= threshold ? 1 : 0 };
  };
  let tp = 0, tn = 0, fp = 0, fn = 0;
  for (const row of test) {
    const label = predict(row.feature).label;
    if (label === 1 && row.label === 1) tp++;
    else if (label === 0 && row.label === 0) tn++;
    else if (label === 1) fp++;
    else fn++;
  }
  const precision = tp / (tp + fp || 1), recall = tp / (tp + fn || 1);
  return { predict, weight, bias, epochs, rate, threshold, trainCount: train.length, testCount: test.length,
    accuracy: (tp + tn) / test.length, precision, recall,
    f1: precision + recall ? 2 * precision * recall / (precision + recall) : 0, tp, tn, fp, fn };
}

export const tables = {
  products: [
    { id: 1, name: 'Notebook', price: 499 },
    { id: 2, name: 'Device', price: 1499 },
    { id: 3, name: 'Keyboard', price: 899 }
  ],
  orders: [
    { id: 101, product_id: 1, quantity: 2 },
    { id: 102, product_id: 2, quantity: 1 },
    { id: 103, product_id: 3, quantity: 3 }
  ]
};
export function runQuery(query) {
  const match = String(query).trim().match(/^SELECT\s+(\*|[a-z_][a-z_\d]*(?:\s*,\s*[a-z_][a-z_\d]*)*)\s+FROM\s+([a-z_][a-z_\d]*)(?:\s+WHERE\s+([a-z_][a-z_\d]*)\s*(=|!=|>=|<=|>|<)\s*('[^']*'|-?\d+(?:\.\d+)?))?(?:\s+ORDER\s+BY\s+([a-z_][a-z_\d]*)(?:\s+(ASC|DESC))?)?(?:\s+LIMIT\s+(\d+))?\s*;?$/i);
  if (!match) throw Error('Use SELECT columns FROM table, with optional WHERE, ORDER BY and LIMIT.');
  const [, fields, rawTable, rawWhere, op, rawValue, rawOrder, direction, limit] = match;
  const table = rawTable.toLowerCase();
  if (!Object.hasOwn(tables, table)) throw Error('Unknown table.');
  const columns = Object.keys(tables[table][0]);
  const selected = fields === '*' ? columns : fields.toLowerCase().split(',').map(s => s.trim());
  const where = rawWhere?.toLowerCase(), order = rawOrder?.toLowerCase();
  if ([...selected, ...(where ? [where] : []), ...(order ? [order] : [])].some(c => !columns.includes(c)))
    throw Error('Unknown column.');
  let rows = tables[table].map(row => ({ ...row }));
  if (where) {
    const value = rawValue.startsWith("'") ? rawValue.slice(1, -1) : Number(rawValue);
    rows = rows.filter(row => {
      const a = row[where];
      switch (op) {
        case '=': return a === value;
        case '!=': return a !== value;
        case '>': return a > value;
        case '<': return a < value;
        case '>=': return a >= value;
        case '<=': return a <= value;
        default: return false;
      }
    });
  }
  if (order) rows.sort((a, b) => (a[order] < b[order] ? -1 : a[order] > b[order] ? 1 : 0) * (direction?.toUpperCase() === 'DESC' ? -1 : 1));
  if (limit !== undefined) rows = rows.slice(0, Math.min(100, Number(limit)));
  return rows.map(row => Object.fromEntries(selected.map(c => [c, row[c]])));
}

export function mockRequest(method, path, body = {}) {
  const route = String(path).trim();
  if (method === 'GET' && route === '/products') return { status: 200, body: tables.products };
  if (method === 'GET' && route === '/orders') return { status: 200, body: tables.orders };
  if (method === 'POST' && route === '/orders') {
    if (!body || !tables.products.some(p => p.id === body.product_id) ||
        !Number.isInteger(body.quantity) || body.quantity < 1 || body.quantity > 20)
      return { status: 400, body: { error: 'Provide a valid product_id and quantity from 1 to 20.' } };
    return { status: 201, body: { product_id: body.product_id, quantity: body.quantity, simulated: true } };
  }
  if (['/products', '/orders'].includes(route)) return { status: 405, body: { error: 'Method not allowed.' } };
  return { status: 404, body: { error: 'Route not found.' } };
}

// Small single-page PDF with ASCII text and byte-accurate cross-reference offsets.
export function reportPDF(lines) {
  const clean = s => String(s).replace(/[^\x20-\x7E]/g, '?').slice(0, 100).replace(/([\\()])/g, '\\$1');
  const content = 'BT /F1 12 Tf 48 790 Td 16 TL\n' +
    lines.slice(0, 45).map((line, i) => (i ? 'T* ' : '') + '(' + clean(line) + ') Tj').join('\n') + '\nET';
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream'
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((obj, i) => { offsets.push(pdf.length); pdf += (i + 1) + ' 0 obj\n' + obj + '\nendobj\n'; });
  const xref = pdf.length;
  pdf += 'xref\n0 ' + offsets.length + '\n0000000000 65535 f \n';
  for (const offset of offsets.slice(1)) pdf += String(offset).padStart(10, '0') + ' 00000 n \n';
  return pdf + 'trailer\n<< /Size ' + offsets.length + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n';
}

export const releases = [
  { name: 'Developer Lab', detail: 'Added local model experiments, API and SQL examples, reports and project documentation.' },
  { name: 'Project Studio', detail: 'Added interactive project examples, architecture views and interview practice.' },
  { name: 'Intelligence Suite', detail: 'Added source-linked assistance, evaluation and CI status views.' }
];
export const roadmap = [
  { title: 'Add project evidence', status: 'Planned', detail: 'Attach real screenshots and measured results.' },
  { title: 'Review demo accessibility', status: 'Planned', detail: 'Test keyboard navigation and mobile layouts.' },
  { title: 'Developer Lab examples', status: 'Completed', detail: 'Local examples and report tools are available.' }
];
export const meetingEmail = 'rudrakshagrawal60@gmail.com';
