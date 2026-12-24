// Offline fixtures evaluated with GitHub's official @actions/expressions parser.
// Usage: node test-triage-triggers.mjs /path/to/@actions/expressions/dist/index.js
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

const { Lexer, Parser, Evaluator, data } = await import(pathToFileURL(process.argv[2]).href);
const workflows = new URL("../workflows/", import.meta.url);
const smoke = readFileSync(new URL("test-codex-wif.yaml", workflows), "utf8");
const lock = readFileSync(new URL("ai-issue-triage.lock.yml", workflows), "utf8");
const smokeGuard = smoke.match(/    if: >-\n([\s\S]*?)    runs-on:/)[1].trim();
const nativeGuard = lock.match(/  pre_activation:\n[\s\S]*?    if: ([^\n]+)/)[1];
const writerGuard = lock.match(/  safe_outputs:\n[\s\S]*?    if: ([^\n]+)/)[1];
let checked = 0;

function value(v) {
  if (v === null) return new data.Null();
  if (typeof v === "string") return new data.StringData(v);
  if (typeof v === "number") return new data.NumberData(v);
  if (typeof v === "boolean") return new data.BooleanData(v);
  return new data.Dictionary(...Object.entries(v).map(([key, item]) => ({ key, value: value(item) })));
}

function check(expression, context, expected, label, cancelled = false) {
  const cancelFunction = { name: "cancelled", minArgs: 0, maxArgs: 0, call: () => value(cancelled) };
  const parsed = new Parser(new Lexer(expression).lex().tokens, Object.keys(context), [cancelFunction]).parse();
  const actual = new Evaluator(parsed, value(context), new Map([["cancelled", cancelFunction]])).evaluate();
  assert.equal(actual.coerceString(), String(expected), label);
  checked++;
}

const baseline = {
  github: {
    repository: "zaphiro-technologies/github-workflows", actor: "reviewed-writer",
    event: { pull_request: {
      number: 336, draft: false, user: { id: 128388022 }, author_association: "CONTRIBUTOR",
      head: { sha: "7cdaf36fd9db4f69a3723b23aff6a440137543ae",
              repo: { full_name: "zaphiro-technologies/github-workflows" },
              ref: "331-feature-automated-triage-of-issues" },
    } },
  },
};
for (const [label, expected, mutate] of [
  ["reviewed PR", true, () => {}],
  ["new commit after verified smoke", false, g => g.event.pull_request.head.sha = "a".repeat(40)],
  ["other author", false, g => g.event.pull_request.user.id = 1],
  ["fork", false, g => g.event.pull_request.head.repo.full_name = "fixture/fork"],
  ["other PR", false, g => g.event.pull_request.number = 391],
  ["other branch", false, g => g.event.pull_request.head.ref = "main"],
  ["draft", false, g => g.event.pull_request.draft = true],
  ["bot", false, g => g.actor = "fixture[bot]"],
  ["other repository", false, g => g.repository = "zaphiro-technologies/event-handler"],
]) {
  const context = structuredClone(baseline);
  mutate(context.github);
  check(smokeGuard, context, expected, label);
}

for (const [event, action, label, expected] of [
  ["issues", "labeled", "ai-triage", true],
  ["issues", "labeled", "other", false],
  ["workflow_dispatch", "", "", true],
]) {
  check(nativeGuard, { github: { event_name: event, event: { action, label: { name: label } } } },
        expected, `native ${event}/${label}`);
}

for (const detector of ["success", "failure", "cancelled", "skipped"]) {
  for (const agent of ["success", "failure", "cancelled", "skipped"]) {
    for (const cancelled of [false, true]) {
      check(writerGuard, { needs: { agent: { result: agent }, detection: { result: detector } } },
            !cancelled && agent !== "skipped" && detector === "success",
            `safe outputs ${agent}/${detector}/${cancelled}`, cancelled);
    }
  }
}
console.log(`PASS: ${checked} expression fixtures from ${fileURLToPath(workflows)}; no GitHub/API calls.`);
