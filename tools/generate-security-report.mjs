import { execFileSync } from 'node:child_process';
import { readFile, writeFile, mkdir, lstat } from 'node:fs/promises';
import { resolve, extname, basename } from 'node:path';

const root = process.cwd();
let files;
try {
  files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
    { cwd: root, maxBuffer: 20 * 1024 * 1024, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
    .split('\0').filter(Boolean);
} catch {
  console.error('Run this command from the Git repository root.');
  process.exit(1);
}
const rules = [
  ['Google API key format', /AIza[0-9A-Za-z_-]{35}/],
  ['GitHub token format', /gh[pousr]_[A-Za-z0-9]{30,}/],
  ['Private key header', /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/]
];
const findings = [];
let checked = 0, skipped = 0;
const allowed = new Set(['.js','.mjs','.cjs','.json','.html','.css','.yml','.yaml','.txt','.md','.ps1']);
for (const file of new Set(files)) {
  if (file === 'assets/developer-lab/security-report.json') continue;
  if (/^\.env(?:\..*)?$/.test(basename(file)) && !basename(file).endsWith('.example')) {
    findings.push({ file, rule: 'Environment file is visible to Git; verify it contains no secrets.' });
  }
  if (!allowed.has(extname(file).toLowerCase())) { skipped++; continue; }
  try {
    const stat = await lstat(resolve(root, file));
    if (!stat.isFile() || stat.size > 512 * 1024) { skipped++; continue; }
    const content = await readFile(resolve(root, file), 'utf8');
    checked++;
    for (const [rule, pattern] of rules) if (pattern.test(content)) findings.push({ file, rule });
  } catch { skipped++; }
}
let headers = [];
try {
  const config = JSON.parse(await readFile(resolve(root, 'vercel.json'), 'utf8'));
  headers = (config.headers || []).flatMap(h => (h.headers || []).map(v => String(v.key).toLowerCase()));
} catch {}
const headerChecks = ['content-security-policy','x-content-type-options','x-frame-options','referrer-policy']
  .map(header => ({ header, configured: headers.includes(header) }));
const report = {
  generatedAt: new Date().toISOString(),
  scope: 'Limited pattern scan of Git-visible text files up to 512 KiB and local vercel.json header keys. Not a security audit.',
  checkedFiles: checked, skippedFiles: skipped, findings, headerChecks
};
const output = resolve(root, 'assets/developer-lab/security-report.json');
await mkdir(resolve(root, 'assets/developer-lab'), { recursive: true });
await writeFile(output, JSON.stringify(report, null, 2) + '\n');
console.log('Security report saved. Checked ' + checked + ' files; ' + findings.length + ' findings.');
console.log('Review the report before publishing it.');
