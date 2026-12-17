/* The methodology table: the main leaderboard's run settings and scoring rows, for the lite tasks and a board's
   models. Rows are [setting, value, aside, link]. The runtime proxies raise each request's output cap to
   MAX_OUTPUT_TOKENS, which the run settings don't record. A model added with a submission can record its own
   attempts and its price's source, which its board shows. */
import { DASH, int } from "./format.js";
import { boards, pooledModels } from "./lite.js";

export const MAX_OUTPUT_TOKENS = 131072;

export function methodRows(data, modelId) {
  const r = data.settings, board = boards(data).find((b) => b.model === modelId);
  const harnesses = board.harnesses.length;
  const pooled = pooledModels(data).map((i) => data.models[i]);
  const models = modelId === "all" ? pooled : data.models.filter((m) => m.id === modelId);
  const own = modelId === "all" ? {} : models[0];
  const attempts = own.attempts ?? r.attempts, perModel = r.tasks * harnesses * attempts;
  const onBoard = new Set(board.harnesses.map((h) => h.order));
  const attemptsUsed = new Set();
  const counts = models.map((model) => {
    const mi = data.models.indexOf(model), byHarness = new Map();
    let count = 0;
    for (const [, hi, m, attempt] of data.trials) {
      if (m !== mi || !onBoard.has(hi)) continue;
      count++;
      byHarness.set(hi, Math.max(byHarness.get(hi) || 0, attempt));
    }
    for (const n of byHarness.values()) attemptsUsed.add(n);
    return count;
  });
  const total = counts.reduce((n, x) => n + x, 0);
  const mixed = counts.some((n) => n !== perModel);
  const range = ([lo, hi], f) => (lo === hi ? f(lo) : `${f(lo)}–${f(hi)}`);
  const gib = (mb) => `${+(mb / 1024).toFixed(1)}`;
  const span = (sec) => (sec < 60 ? `${sec}s` : sec < 3600 ? `${sec / 60}m` : `${+(sec / 3600).toFixed(1)}h`);
  const efforts = [...new Set(models.map((m) => m.effort || DASH))];
  const effort = efforts.length === 1
    ? [efforts[0], `· every harness${models.length > 1 ? `, all ${models.length} models` : ""}`]
    : [models.map((m) => `${m.label} ${m.effort || DASH}`).join(" · "), "· every harness"];
  return [
    ["Run settings", [
      ["dataset", data.dataset.name, `· ${int(r.tasks)} tasks`, data.dataset.url],
      ...(own.runtime ? [["runtime", own.runtime]] : [
        ["runtime", ["Runta", `${range(r.cpus, String)} vCPU`, `${range(r.memory_mb, gib)} GB`, r.storage_mb ? `${gib(r.storage_mb)} GB disk` : null].filter(Boolean).join(" · ")],
        ["agent timeout", `per task · ${range(r.agent_timeout_sec, span)}${r.agent_timeout_multiplier !== 1 ? ` · ×${r.agent_timeout_multiplier}` : ""}`],
        ["max output tokens", int(MAX_OUTPUT_TOKENS), "per request"],
      ]),
      ["effort", ...effort],
      ...(own.note ? [["model version", own.note]] : []),
      ...data.harnesses.flatMap((h, i) => h.note && onBoard.has(i) ? [[h.label, h.note]] : []),
      ["attempts per task", [...attemptsUsed].sort((a, b) => a - b).map(int).join(" or ")],
      ["trials per model", range([Math.min(...counts), Math.max(...counts)], int),
        mixed ? "· varies by submission" : `= ${int(r.tasks)} × ${int(harnesses)} × ${int(attempts)}`],
      ...(modelId === "all" ? [["trials", int(total), `· ${int(pooled.length)} models`]] : []),
      ["scored attempts", int(board.trials)],
    ]],
    ["Methodology", [
      ["score", "passes ÷ scored attempts"],
      ["retries and timeouts", "the first verifier grade counts"],
      ["infra errors", "not scored"],
      ["reward hacking", "counted as failed", "· online solution searches and Stockfish use"],
      ["cost", "list-price estimate", `· ${own.pricing ? own.pricing.name : "list price"} × reported tokens`, ...(own.pricing ? [own.pricing.url] : [])],
    ]],
  ];
}
