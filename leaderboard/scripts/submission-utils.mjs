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
