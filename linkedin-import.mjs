// Read a user-selected LinkedIn CSV export locally. No network requests.
export function parseCSV(text) {
  const source = String(text).replace(/^\uFEFF/, '');
  const rows = [];
  let row = [], cell = '', quoted = false, closed = false;
  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    if (quoted) {
      if (c === '"' && source[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') { quoted = false; closed = true; }
      else cell += c;
    } else if (c === '"' && !cell && !closed) quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; closed = false; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && source[i + 1] === '\n') i++;
      row.push(cell); if (row.some(v => v.trim())) rows.push(row);
      row = []; cell = ''; closed = false;
    } else {
      if (closed && c.trim()) throw Error('Invalid CSV quoting.');
      if (!closed) cell += c;
    }
    if (rows.length > 501) throw Error('Too many CSV rows.');
  }
  if (quoted) throw Error('Unclosed CSV quote.');
  row.push(cell); if (row.some(v => v.trim())) rows.push(row);
  return rows;
}
const clean = (v, max = 500) => String(v || '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
export function importCSV(filename, text) {
  const type = String(filename).toLowerCase().replace(/\.csv$/, '');
  if (!['positions', 'education', 'skills', 'certifications'].includes(type)) return null;
  const rows = parseCSV(text);
  if (rows.length < 2) return { type, items: [] };
  const headers = rows[0].map(v => v.trim().toLowerCase().replace(/[^a-z0-9]/g, ''));
  const get = (row, ...names) => {
    for (const name of names) {
      const index = headers.indexOf(name);
      if (index >= 0 && row[index]) return clean(row[index]);
    }
    return '';
  };
  const items = rows.slice(1, 41).map(row => {
    if (type === 'skills') return { title: get(row, 'name', 'skill') };
    if (type === 'positions') return {
      title: get(row, 'title'), organization: get(row, 'companyname', 'company'),
      dates: [get(row, 'startedon', 'startdate'), get(row, 'finishedon', 'enddate')].filter(Boolean).join(' – '),
      description: get(row, 'description')
    };
    if (type === 'education') return {
      title: get(row, 'degreename', 'degree') || get(row, 'schoolname', 'school'),
      organization: get(row, 'schoolname', 'school'),
      dates: [get(row, 'startdate', 'startedon'), get(row, 'enddate', 'finishedon')].filter(Boolean).join(' – ')
    };
    return { title: get(row, 'name', 'certificationname'), organization: get(row, 'authority', 'issuingorganization'),
      dates: [get(row, 'startedon', 'issuedate'), get(row, 'finishedon', 'expirationdate')].filter(Boolean).join(' – ') };
  }).filter(item => item.title);
  return { type, items };
}
