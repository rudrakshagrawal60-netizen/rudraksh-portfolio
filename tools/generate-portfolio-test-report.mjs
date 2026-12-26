import { readdirSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = fileURLToPath(new URL("../", import.meta.url));
const testDir = join(root, "tests");
function findTests(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name);
    if (entry.isDirectory() && entry.name !== "node_modules" && !entry.name.startsWith(".")) return findTests(path);
    return entry.isFile() && /\.test\.(mjs|cjs|js)$/.test(entry.name) ? [path] : [];
  });
}
const files = findTests(testDir).sort();
if (!files.length) {
  console.error("No .test.mjs, .test.cjs or .test.js files found under tests/.");
  process.exit(1);
}
const result = spawnSync(process.execPath, ["--test", "--test-reporter=tap", ...files], {
  cwd: root, encoding: "utf8", maxBuffer: 16 * 1024 * 1024, timeout: 180000
});
if (result.error || result.status === null) {
  console.error("Test process did not finish:", result.error?.message || result.signal);
  process.exit(1);
}
const output = result.stdout || "";
function count(name) {
  const matches = [...output.matchAll(new RegExp("^# " + name + " (\\d+)\\s*$", "gm"))];
  return matches.length ? Number(matches.at(-1)[1]) : null;
}
const counts = Object.fromEntries(["tests","pass","fail","cancelled","skipped","todo"].map(k => [k, count(k)]));
if (counts.tests === null || counts.pass === null || counts.fail === null) {
  console.error("Could not read the Node TAP summary. No report was written.");
  process.exit(1);
}
const status = result.status !== 0 || counts.fail || counts.cancelled ? "failed"
  : counts.pass > 0 ? "passed" : "incomplete";
const report = {
  generatedAt: new Date().toISOString(),
  scope: "Node test files under tests/",
  testFiles: files.length,
  status,
  counts
};
const dir = resolve(root, "assets/test-reports");
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, "portfolio-tests.json"), JSON.stringify(report, null, 2) + "\n");
console.log("Report written to assets/test-reports/portfolio-tests.json");
console.log("Status:", status, "· tests:", counts.tests, "· passed:", counts.pass, "· failed:", counts.fail);
if (status !== "passed") process.exitCode = 1;
