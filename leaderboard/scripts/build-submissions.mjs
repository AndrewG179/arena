/* Adds the Arena's own submissions to data/lite.json: each harness in data/submissions.json, one public Harbor Hub
   job per model, read from the job page (which embeds every trial) and kept as the same aggregated per-trial rows as
   the v1.1 run's. Harnesses added by an earlier run of this script are replaced, so it can run again after
   `npm run data`. Scores come from Harbor alone, never from the submission's own figures:
   - outcome: reward 1 passes (a timed-out trial keeps its grade); reward 0 fails, or times out on AgentTimeoutError;
     no reward is an infra error, so it is not scored;
   - attempt: a task's trials numbered 1-4 in start order;
   - cost: list price × Harbor's reported tokens, at the v1.1 run's prices (data/submissions.json), as that run is
     priced; the submitter's provider bill is not comparable across harnesses;
   - run_seconds: trial start to finish, as the v1.1 run records it;
   - flag: the run's `flags` entry for the trial (Harbor trial id), else 0. Each entry records a reviewer's finding
     with its reason, so every trial-level override is listed in data/submissions.json.
   A run linked to a Runta public dashboard instead of Harbor Hub names a `snapshot` of that job, saved by
   scripts/snapshot-runta.mjs, since the dashboard link stops working when the submitter's runtime does.
   A model outside the v1.1 run is listed in data/submissions.json's `models`, with its price there too. It is added
   after the v1.1 models (marked submitted), with its own board but left out of All models (pooled: false). It may
   record fewer `attempts` than the run's, which its jobs must match. A run on a v1.1 model may record its own
   `attempts` the same way; it is scored over the trials it has.
   A run with `excluded` (its reason) stays listed in data/submissions.json but adds no trials, and a harness's
   `community` marks it as a community submission wherever its name is shown.

   node scripts/build-submissions.mjs */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FAIL, INFRA, LITE, PASS, TIMEOUT, TRIAL_FIELDS, serialize } from "../src/lite.js";
import { attemptCount, firstGraded, jobConfig, liteTrials } from "./submission-utils.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const LITE_PATH = path.join(ROOT, "data/lite.json");
const data = JSON.parse(readFileSync(LITE_PATH, "utf8"));
const manifest = JSON.parse(readFileSync(path.join(ROOT, "data/submissions.json"), "utf8"));
const ATTEMPTS = data.settings.attempts;
const digests = JSON.parse(readFileSync(new URL("./lite-digests.json", import.meta.url)));

/* The JSON value starting at text[at], found by matching brackets outside strings. */
function jsonAt(text, at) {
  let depth = 0, inString = false;
  for (let i = at; i < text.length; i++) {
    const c = text[i];
    if (inString) { if (c === "\\") i++; else if (c === '"') inString = false; continue; }
    if (c === '"') inString = true;
    else if (c === "{" || c === "[") depth++;
    else if ((c === "}" || c === "]") && --depth === 0) return JSON.parse(text.slice(at, i + 1));
  }
  throw new Error("unterminated JSON value");
}
/* The payload a Harbor Hub page's server renders into it. */
async function pagePayload(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const html = await res.text();
  return [...html.matchAll(/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g)].map((m) => JSON.parse(m[1])).join("");
}
/* A Harbor Hub job's config and trials. The job link redirects to the job under its org, whose outcomes tab embeds
   every trial (one page of them) and whose configuration tab embeds the job config as JSON text. The payload
   encodes dates as "$D…" and a string starting with "$" as "$$…". */
async function harborJob(url) {
  const to = /NEXT_REDIRECT;[a-z]+;(\/orgs\/[^;]+\/jobs\/[0-9a-f-]{36});/.exec(await pagePayload(url));
  if (!to) throw new Error(`${url}: no redirect to the job's org page`);
  const base = new URL(to[1], url).href, outcomesPage = await pagePayload(`${base}/outcomes`), at = outcomesPage.indexOf('"outcomes":');
  if (at < 0) throw new Error(`${base}/outcomes: no outcomes`);
  const outcomes = jsonAt(outcomesPage, at + '"outcomes":'.length);
  if (outcomes.totalPages !== 1 || outcomes.items.length !== outcomes.total) throw new Error(`${base}/outcomes: ${outcomes.items.length} of ${outcomes.total} trials on the page`);
  const decode = (v) => {
    if (typeof v !== "string" || !v.startsWith("$")) return v;
    if (v.startsWith("$D") || v.startsWith("$$")) return v.slice(v.startsWith("$D") ? 2 : 1);
    throw new Error(`${base}/outcomes: unexpected payload reference ${v}`);
  };
  const trials = outcomes.items.map((t) => Object.fromEntries(Object.entries(t).map(([k, v]) => [k, decode(v)])));
  const configPage = await pagePayload(`${base}/configuration`);
  const config = jobConfig(configPage);
  if (!config) throw new Error(`${base}/configuration: no job config`);
  return { job: { config }, trials };
}
/* A Runta job saved by scripts/snapshot-runta.mjs, checked against the link the submission gave. */
function snapshotJob(run) {
  const saved = JSON.parse(readFileSync(path.join(ROOT, "data", run.snapshot), "utf8"));
  if (saved.source !== run.job) throw new Error(`${run.snapshot} was saved from ${saved.source}, not ${run.job}`);
  return { ...saved, trials: saved.trials.map(firstGraded) };
}

const outcome = (t) => {
  if (t.reward == null) return INFRA;
  if (t.reward !== 0 && t.reward !== 1) throw new Error(`${t.name}: reward ${t.reward}`);
  return t.reward === 1 ? PASS : t.error_type === "AgentTimeoutError" ? TIMEOUT : FAIL;
};
const cachedTokens = (t) => (t.cache_tokens == null ? null : t.input_tokens == null ? t.cache_tokens : Math.min(t.cache_tokens, t.input_tokens));
/* Harbor's opencode / opencode-v2 adapter sums only tokens.output into output_tokens and stores tokens.reasoning under
   step.metrics.extra.reasoning_tokens, which Harbor Hub's public outcomes payload does not expose. Include
   reasoning_tokens (or per-step metrics.extra.reasoning_tokens) when reported; otherwise leave cost_usd null so omitted
   reasoning tokens are not priced at $0. */
const omitsReasoningTokens = (t) => /(?:^|[-_])opencode(?:[-_]v2)?$/i.test(t.agent_name || "");
const reasoningTokens = (t) => {
  if (t.reasoning_tokens != null) return t.reasoning_tokens;
  const steps = t.trajectory?.steps;
  if (!Array.isArray(steps)) return null;
  let total = 0, found = false;
  for (const s of steps) {
    const r = s.metrics?.extra?.reasoning_tokens ?? s.usage?.reasoningTokens;
    if (r != null) { total += r; found = true; }
  }
  return found ? total : null;
};
const listCost = (t, p) => {
  const reasoning = omitsReasoningTokens(t) ? reasoningTokens(t) : 0;
  if (omitsReasoningTokens(t) && reasoning == null) return null;
  const cached = cachedTokens(t) || 0;
  const output = (t.output_tokens || 0) + (reasoning || 0);
  return Math.round(((t.input_tokens - cached) * p.input + cached * p.cached_input + output * p.output) / 1e2) / 1e4;
};
const seconds = (t) => Math.round((Date.parse(t.finished_at) - Date.parse(t.started_at)) / 1000);

const H = TRIAL_FIELDS.indexOf("harness"), M = TRIAL_FIELDS.indexOf("model");
const base = data.harnesses.map((h, i) => [h, i]).filter(([h]) => !h.submissions);
const keep = new Map(base.map(([, old], i) => [old, i]));
const harnesses = base.map(([h]) => h), trials = [], added = [];
const runModels = data.models.filter((m) => !m.submitted);
const models = [...runModels, ...(manifest.models || []).map((m) => {
  if (runModels.some((x) => x.id === m.id)) throw new Error(`${m.id} is already a v1.1 model`);
  return { ...m, pooled: false, submitted: true };
})];
for (const r of data.trials) if (keep.has(r[H]) && r[M] < runModels.length) trials.push(r.map((v, i) => (i === H ? keep.get(v) : v)));
const taskIndex = new Map(data.tasks.map((t, i) => [t, i])), modelIndex = new Map(models.map((m, i) => [m.id, i]));

for (const h of manifest.harnesses) {
  if (harnesses.some((x) => x.id === h.id)) throw new Error(`${h.id} is already a v1.1 harness`);
  const hi = harnesses.length, versions = {};
  const runs = h.runs.filter((run) => {
    if (run.excluded != null && typeof run.excluded !== "string") throw new Error(`${h.id} × ${run.model}: excluded needs its reason`);
    if (run.excluded) console.log(`${h.id} × ${run.model}: excluded (${run.excluded}), ${run.job}`);
    return !run.excluded;
  });
  for (const run of runs) {
    if (Object.hasOwn(versions, run.model)) throw new Error(`${h.id}: duplicate submission for ${run.model}`);
    const mi = modelIndex.get(run.model), price = manifest.prices.models[run.model];
    if (mi == null || !price) throw new Error(`${h.id}: no model or price for ${run.model}`);
    const attempts = run.attempts ?? models[mi].attempts ?? ATTEMPTS;
    const { job, trials: submitted } = run.snapshot ? snapshotJob(run) : await harborJob(run.job);
    const c = job.config || {};
    const items = liteTrials(c, submitted, digests);
    if (attemptCount(c) !== attempts) throw new Error(`${run.job}: ${attemptCount(c)} attempts`);
    const byTask = new Map();
    for (const t of items) {
      const task = t.task_name.split("/").pop();
      if (!taskIndex.has(task)) throw new Error(`${run.job}: ${task} is not a lite task`);
      (byTask.get(task) || byTask.set(task, []).get(task)).push(t);
    }
    const missing = LITE.tasks.filter((n) => (byTask.get(n) || []).length !== attempts);
    if (missing.length || byTask.size !== LITE.tasks.length) throw new Error(`${run.job}: not ${attempts} trials of every task (${missing.join(", ")})`);
    const flags = new Map((run.flags || []).map((f) => [f.trial, f.flag]));
    if (flags.size !== (run.flags || []).length) throw new Error(`${run.job}: duplicate flag`);
    for (const f of run.flags || []) {
      if (![1, 2].includes(f.flag) || !f.reason) throw new Error(`${run.job}: flag for ${f.trial} needs flag 1 or 2 and a reason`);
      const trial = items.find((t) => t.id === f.trial);
      if (trial?.reward !== 1) throw new Error(`${run.job}: flagged trial ${f.trial} is not a verifier pass in the job`);
      if (f.task && f.task !== trial.task_name.split("/").pop()) throw new Error(`${run.job}: wrong task for ${f.trial}`);
    }
    for (const [task, ts] of byTask) {
      ts.sort((a, b) => Date.parse(a.started_at) - Date.parse(b.started_at)).forEach((t, a) => {
        const row = { task: taskIndex.get(task), harness: hi, model: mi, attempt: a + 1, outcome: outcome(t), flag: flags.get(t.id) || 0,
          cost_usd: t.input_tokens == null ? null : listCost(t, price), input_tokens: t.input_tokens, cached_tokens: cachedTokens(t), run_seconds: seconds(t) };
        added.push(TRIAL_FIELDS.map((f) => row[f] ?? null));
      });
    }
    versions[run.model] = run.version;
    const agents = [...new Set(items.map((t) => `${t.agent_name} ${t.agent_version} · ${t.model_provider}/${t.model_name}`))];
    console.log(`${h.id} × ${run.model}: ${items.length} trials from ${run.job}, ${flags.size} flagged (Harbor: ${agents.join("; ")})`);
  }
  const distinct = [...new Set(Object.values(versions))];
  harnesses.push({ id: h.id, label: h.label, logo: h.logo || null, color: h.color || null, version: distinct.length === 1 ? distinct[0] : null,
    ...(distinct.length > 1 ? { versions } : {}), ...(h.community ? { community: true } : {}), ...(h.note ? { note: h.note } : {}),
    submissions: runs.map(({ model, pr, job }) => ({ model, pr, job })) });
}

const T = TRIAL_FIELDS.indexOf("task"), A = TRIAL_FIELDS.indexOf("attempt");
trials.push(...added.sort((a, b) => a[H] - b[H] || a[M] - b[M] || a[T] - b[T] || a[A] - b[A]));
const onEvery = harnesses.filter((_, hi) => new Set(trials.filter((r) => r[H] === hi && r[M] < runModels.length).map((r) => r[M])).size === runModels.length).length;
const out = { ...data, settings: { ...data.settings, trials_per_model: data.settings.tasks * onEvery * ATTEMPTS }, models, harnesses, trials };
writeFileSync(LITE_PATH, serialize(out));
console.log(`data/lite.json: ${trials.length} trials, ${harnesses.length} harnesses (${harnesses.length - base.length} submitted)`);
