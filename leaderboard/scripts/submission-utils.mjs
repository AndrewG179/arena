/* Hub renders larger configuration files as length-prefixed text and shorter
   files inline in the download control. Both encode the same job config. */
export function jobConfig(payload) {
  const inline = /"text":("(?:[^"\\]|\\.)*"),"filename":"config\.json"/g;
  for (const [, value] of payload.matchAll(inline)) {
    const text = JSON.parse(value);
    if (text.startsWith("{")) return JSON.parse(text);
  }
  for (const m of payload.matchAll(/:T([0-9a-f]+),(?=\{\n)/g)) {
    const at = m.index + m[0].length, bytes = parseInt(m[1], 16);
    const text = Buffer.from(payload.slice(at, at + bytes)).subarray(0, bytes).toString();
    const config = JSON.parse(text);
    if (config.datasets && attemptCount(config)) return config;
  }
}

export const attemptCount = (config) => config.n_attempts ?? config.n_samples;

/* Newer Runta dashboards return the first slice again if the cursor is omitted. */
export async function runtaTrials(get) {
  const trials = [], ids = new Set();
  let cursor = "", total;
  for (let page = 1; ; page++) {
    const d = await get(`/trials?page=${page}&page_size=100${cursor}`);
    total ??= d.total;
    for (const t of d.items) {
      if (!t.id || ids.has(t.id)) throw new Error(`Invalid or repeated trial ID on page ${page}`);
      ids.add(t.id);
      trials.push(t);
    }
    if (page >= d.total_pages) break;
    cursor = d.next_cursor == null ? "" : "&cursor=" + encodeURIComponent(d.next_cursor);
  }
  if (trials.length !== total) throw new Error(`Received ${trials.length} of ${total} trials`);
  return trials;
}

/* Full benchmark jobs can supply Lite trials only when the task content matches. */
export function liteTrials(config, trials, digests) {
  const names = (config.datasets || []).map((d) => d.name);
  if (names.length === 1 && names[0]?.split("/").pop() === "frontier-harness-eval-lite") return trials;
  if (names.length !== 1 || names[0] !== "frontier-harness-eval/frontier-harness-eval") {
    throw new Error("Expected the Arena Lite or full dataset");
  }
  const selected = trials.filter((t) => {
    const task = t.task_name.split("/").pop();
    if (!Object.hasOwn(digests, task)) return false;
    if (t.task_digest !== digests[task]) throw new Error(`Lite task digest mismatch for ${task}`);
    return true;
  });
  const ids = new Set(selected.map((t) => t.id));
  if (ids.size !== selected.length || ids.has(undefined)) throw new Error("Invalid or repeated Lite trial ID");
  for (const task of Object.keys(digests)) {
    const count = selected.filter((t) => t.task_name.split("/").pop() === task).length;
    if (count !== attemptCount(config)) throw new Error(`Unexpected attempt count for ${task}`);
  }
  return selected;
}

/* A retry can replace an ungraded infrastructure error. Once the verifier
   returned a grade, use that rollout's ID, grade, usage and time together. */
export function firstGraded(trial) {
  const original = [trial, ...(trial.replaced || [])]
    .filter((r) => r.reward != null)
    .sort((a, b) => Date.parse(a.started_at) - Date.parse(b.started_at))[0];
  if (!original || original === trial) return trial;
  for (const field of ["input_tokens", "output_tokens", "cache_tokens"]) {
    if (!(field in original)) throw new Error(`${original.id}: re-snapshot to recover original usage`);
  }
  return { ...trial, ...original };
}
