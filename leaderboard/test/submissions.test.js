import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { attemptCount, firstGraded, jobConfig, liteTrials, runtaTrials } from "../scripts/submission-utils.mjs";
import { boards, INFRA, LITE, PASS, TRIAL_FIELDS } from "../src/lite.js";
import { methodRows } from "../src/method.js";
import { reviewData, reviewHTML } from "../src/review.js";

const read = (name) => JSON.parse(readFileSync(new URL("../data/" + name, import.meta.url)));
const data = read("lite.json"), manifest = read("submissions.json");
const all = boards(data);

test("Hub inline and byte-length configuration records support both attempt fields", () => {
  for (const name of ["n_attempts", "n_samples"]) {
    const config = { datasets: [{ name: "lite" }], label: 'test "é" }', [name]: 4 };
    const text = JSON.stringify(config, null, 2) + "\n";
    const inline = JSON.stringify({ text, filename: "config.json" });
    const ref = `1:T${Buffer.byteLength(text).toString(16)},${text}2:[]`;
    for (const payload of [inline, ref]) {
      assert.deepEqual(jobConfig(payload), config);
      assert.equal(attemptCount(jobConfig(payload)), 4);
    }
  }
  assert.equal(jobConfig("no job here"), undefined);
});

test("retries keep the first graded rollout, including its time and usage", () => {
  const job = read("submissions/runta-25a8754f.json");
  const retried = job.trials.find((t) => t.replaced.length === 3);
  assert.equal(retried.reward, 1);
  const first = firstGraded(retried);
  assert.equal(first.id, "3b254a02-63c3-47a0-abba-949203f7ba75");
  assert.equal(first.reward, 0);
  assert.equal(first.input_tokens, 1424127);
  assert.equal(first.started_at, "2026-12-13T22:55:46.626397Z");
  assert.equal(first.task_name, retried.task_name);
  const ungraded = job.trials.find((t) => t.replaced[0]?.reward === null);
  assert.equal(firstGraded(ungraded), ungraded);
  const hya = read("submissions/runta-0f5ab96d.json");
  const passed = hya.trials.find((t) => t.reward === 0 && t.replaced[0]?.reward === 1);
  assert.equal(firstGraded(passed).reward, 1);
  assert.equal(firstGraded(passed).error_type, "AgentTimeoutError");
});

test("withdrawn PR #69 appears only in the unranked list", () => {
  const pr = "https://github.com/frontier-harness-eval/arena/pull/69";
  const entry = reviewData(all, manifest).unranked.find((r) => r.sources.includes(pr));
  assert.equal(entry?.status, "Withdrawn");
  assert.match(entry.reason, /1214/);
  assert.ok(!data.harnesses.some((h) => h.submissions?.some((s) => s.pr === pr)));
});

test("Runta pagination follows cursors and rejects repeated or missing trials", async () => {
  const first = { total: 2, total_pages: 2, next_cursor: "a+b", items: [{ id: "a" }] };
  const second = { total: 2, total_pages: 2, items: [{ id: "b" }] };
  const rows = await runtaTrials(async (path) => path.includes("cursor=a%2Bb") ? second : first);
  assert.deepEqual(rows.map((r) => r.id), ["a", "b"]);
  await assert.rejects(runtaTrials(async () => first), /repeated/);
  await assert.rejects(runtaTrials(async () => ({ ...first, total_pages: 1 })), /Received 1 of 2/);
});

test("the full Flywork job supplies exactly four matching attempts for each Lite task", () => {
  const digests = JSON.parse(readFileSync(new URL("../scripts/lite-digests.json", import.meta.url)));
  assert.deepEqual(Object.keys(digests).sort(), [...LITE.tasks].sort());
  const { job, trials } = read("submissions/runta-9a25b695.json");
  const select = (items) => liteTrials(job.config, items, digests);
  assert.equal(trials.length, 100);
  assert.deepEqual(select([...trials, { task_name: "other" }]), trials);
  assert.throws(() => select(trials.slice(1)), /attempt count/);
  assert.throws(() => select([{ ...trials[0], task_digest: "invalid" }, ...trials.slice(1)]), /digest mismatch/);
  assert.throws(() => select([...trials, trials[0]]), /repeated/);
  for (const t of read("submissions/runta-a7835901.json").trials) {
    assert.equal(t.task_digest, digests[t.task_name.split("/").pop()]);
  }
});

test("the 1214 run is separate and reviewed 1017 results use the current job", () => {
  const latest = "deepseek-v4.1-flash-1214", prior = "deepseek-v4.1-flash-1017";
  const entries = (id) => all.find((b) => b.model === id).harnesses;
  const counts = (m, id) => {
    const h = entries(m).find((h) => h.id === id);
    return [h.successful, h.scored];
  };
  assert.deepEqual(counts(latest, "tunc-cli"), [96, 99]);
  assert.deepEqual(counts(prior, "flywork"), [83, 100]);
  assert.deepEqual(counts(prior, "mindshub-anton"), [85, 98]);
  for (const m of ["all", prior]) {
    assert.ok(!entries(m).some((h) => h.id === "tunc-cli"));
    assert.match(JSON.stringify(methodRows(data, m)), /engineering_contract=1/);
  }
  assert.match(JSON.stringify(methodRows(data, latest)), /Harbor CLI/);
});

test("review accounts for every submission through #75 once, matching per-model verifier and adjusted counts", () => {
  const { groups, unranked } = reviewData(all, manifest);
  const rows = groups.flatMap((g) => g.rows);
  const links = [...rows.map((r) => r.run.pr), ...unranked.flatMap((r) => r.sources)];
  const ids = links.map((link) => Number(link.split("/").at(-1))).filter((n) => n <= 75);
  const other = [23, 42, 55, 61, 66, 67, 68, 71, 75];
  assert.deepEqual(ids.sort((a, b) => a - b), Array.from({ length: 75 }, (_, i) => i + 1).filter((i) => !other.includes(i)));
  const at = Object.fromEntries(TRIAL_FIELDS.map((field, i) => [field, i]));
  const html = reviewHTML(all, manifest, "../");
  assert.match(html, /id="run-56"/);
  assert.match(html, /id="source-46"/);
  assert.match(html, /id="run-65"/);
  assert.match(html, /separate counts for reasoning tokens/);
  assert.ok(!html.includes("\u2014"));
  for (const { h, run, score, flags, raw } of rows) {
    const mi = data.models.findIndex((m) => m.id === run.model);
    const trials = data.trials.filter((t) => t[at.harness] === score.order && t[at.model] === mi);
    assert.equal(raw, trials.filter((t) => t[at.outcome] === PASS).length, h.label);
    assert.equal(score.scored, trials.filter((t) => t[at.outcome] !== INFRA).length);
    assert.deepEqual(flags.map((f) => [f.task, f.flag]).sort(),
      trials.filter((t) => t[at.flag]).map((t) => [data.tasks[t[at.task]], t[at.flag]]).sort());
    for (const flag of flags) assert.ok(html.includes(flag.trial));
  }
  for (const url of links) assert.ok(html.includes(url));
});
