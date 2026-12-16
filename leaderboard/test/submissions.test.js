import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { attemptCount, firstGraded, jobConfig } from "../scripts/submission-utils.mjs";
import { boards, INFRA, PASS, TRIAL_FIELDS } from "../src/lite.js";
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

test("review accounts for every submission through #70 once, matching per-model verifier and adjusted counts", () => {
  const { groups, unranked } = reviewData(all, manifest);
  const rows = groups.flatMap((g) => g.rows);
  const links = [...rows.map((r) => r.run.pr), ...unranked.flatMap((r) => r.sources)];
  const ids = links.map((link) => Number(link.split("/").at(-1))).filter((n) => n <= 70);
  const other = [23, 42, 55, 61, 66, 67, 68];
  assert.deepEqual(ids.sort((a, b) => a - b), Array.from({ length: 70 }, (_, i) => i + 1).filter((i) => !other.includes(i)));
  const at = Object.fromEntries(TRIAL_FIELDS.map((field, i) => [field, i]));
  const html = reviewHTML(all, manifest, "../");
  assert.match(html, /id="source-56"/);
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
