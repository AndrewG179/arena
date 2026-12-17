/* Saves a Runta public dashboard job as a file scripts/build-submissions.mjs can read in place of a Harbor Hub job
   page. A Runta public link only lasts as long as the submitter's runtime, so the job's config and trials are kept in
   the repository: each trial in the Harbor Hub page's shape, with its tokens from the trial's own result.json (the
   dashboard's trial list counts only uncached input), and the rollouts that Runta's retries replaced, so a reviewer
   can see what each retry discarded.

   node scripts/snapshot-runta.mjs https://<port>-<runtime>.runta.dev/jobs/<job id> data/submissions/<file>.json */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { liteTrials, runtaTrials } from "./submission-utils.mjs";

const [link, out] = process.argv.slice(2);
const m = /^(https:\/\/[^/]+\.runta\.dev)\/jobs\/([0-9a-f-]{36})$/.exec(link || "");
if (!m || !out) throw new Error("usage: snapshot-runta.mjs https://<host>.runta.dev/jobs/<job id> <out.json>");
const [, origin, id] = m;
async function get(p) {
  for (let tries = 1; ; tries++) {
    const res = await fetch(`${origin}/api/jobs/${id}${p}`);
    if (res.ok) return res.json();
    if (tries === 4) throw new Error(`${res.status} ${origin}/api/jobs/${id}${p}`);
    await new Promise((r) => setTimeout(r, 2000 * tries));
  }
}
const pool = async (items, n, f) => {
  const out = [];
  for (let i = 0; i < items.length; i += n) out.push(...(await Promise.all(items.slice(i, i + n).map(f))));
  return out;
};

const job = await get(""), config = await get("/config");
const digests = JSON.parse(readFileSync(new URL("./lite-digests.json", import.meta.url)));
const list = liteTrials(config, await runtaTrials(get), digests);
const result = (rid) => get(`/trials/${rid}/files/result.json`);
const reward = (r) => r.verifier_result?.rewards?.reward ?? null;
const trials = await pool(list, 8, async (t) => {
  const r = await result(t.id);
  if (reward(r) !== t.reward) throw new Error(`${t.name}: result.json reward ${reward(r)}, list ${t.reward}`);
  const replaced = await pool(t.retry_ids.filter((x) => x !== t.id), 4, async (rid) => {
    const o = await result(rid);
    const a = o.agent_result || {};
    return { id: rid, reward: reward(o), error_type: o.exception_info?.exception_type ?? null, started_at: o.started_at, finished_at: o.finished_at,
      input_tokens: a.n_input_tokens ?? null, cache_tokens: a.n_cache_tokens ?? null, output_tokens: a.n_output_tokens ?? null };
  });
  const a = r.agent_result || {};
  return { id: t.id, name: t.name, task_name: t.task_name, task_digest: t.task_digest, agent_name: r.agent_info?.name ?? t.agent_name,
    agent_version: r.agent_info?.version ?? null, model_provider: t.model_provider, model_name: t.model_name, reward: t.reward,
    error_type: t.error_type, started_at: t.started_at, finished_at: t.finished_at, input_tokens: a.n_input_tokens ?? null,
    cache_tokens: a.n_cache_tokens ?? null, output_tokens: a.n_output_tokens ?? null, replaced };
});
trials.sort((a, b) => a.task_name.localeCompare(b.task_name) || a.started_at.localeCompare(b.started_at));
mkdirSync(path.dirname(out), { recursive: true });
writeFileSync(out, `${JSON.stringify({ source: link, saved_at: new Date().toISOString(),
  job: { id: job.id, name: job.name, started_at: job.started_at, finished_at: job.finished_at, config }, trials }, null, 1)}\n`);
console.log(`${out}: ${trials.length} trials, ${trials.reduce((n, t) => n + t.replaced.length, 0)} replaced rollouts`);
