// Offline coverage for upstream's CJS/fs mock skips, using real temporary files.
// Usage: node test-triage-detector.cjs /path/to/gh-aw/actions/setup/js
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const { parseStructuredResultFile } = require(path.resolve(process.argv[2], "parse_threat_detection_results.cjs"));
const directory = fs.mkdtempSync(path.join(os.tmpdir(), "triage-detector-fixture-"));
const file = path.join(directory, "result.json");
const clean = { prompt_injection: false, secret_leak: false, malicious_patch: false, reasons: [] };
let checked = 0;

function fixture(name, content, expectedError, expectedVerdict) {
  fs.writeFileSync(file, content);
  const result = parseStructuredResultFile(file);
  if (expectedError) assert.ok(result.error, name);
  else assert.deepEqual(result.verdict, expectedVerdict, name);
  checked++;
}

try {
  fixture("valid clean JSON", JSON.stringify(clean), false, clean);
  const threat = { ...clean, prompt_injection: true, reasons: ["synthetic injection fixture"] };
  fixture("verdict with reasons", JSON.stringify(threat), false, threat);
  fixture("invalid JSON", "{", true);
  fixture("empty file", "", true);
  fixture("required boolean missing", JSON.stringify({ reasons: [] }), true);
  fixture("wrong boolean type", JSON.stringify({ ...clean, secret_leak: "false" }), true);
  fixture("array root", "[]", true);
  fixture("missing reasons", JSON.stringify({ prompt_injection: false, secret_leak: false, malicious_patch: false }), false, clean);
  fs.unlinkSync(file);
  fs.mkdirSync(file);
  assert.match(parseStructuredResultFile(file).error, /Failed to read/);
  checked++;
  console.log(`PASS: ${checked} detector filesystem fixtures; no credentials, network or upstream skip changes.`);
} finally {
  fs.rmSync(directory, { recursive: true, force: true });
}
