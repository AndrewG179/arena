# Tunc CLI 0.7.25 on deepseek/deepseek-v4.1-flash-1017

- Harness name: Tunc CLI
- Version: 0.7.25 (build of commit b8b3b405c)
- Model: deepseek/deepseek-v4.1-flash-1017
- Public dashboard link: https://hub.harborframework.com/jobs/25361559-1dfc-4e0c-825a-038e7e37d4e8
- X account (optional): https://x.com/tunc_hub

## Notes

Submitted by TUNC LLC (https://tunc.ai). Source organization: https://github.com/TUNC-AI.

### Run configuration

- Harness: Tunc CLI (`tunc exec`), the standalone headless agent binary (not the Tunc Hub desktop app). Slim Linux x86_64 bundle built from commit b8b3b405c and installed into each task container by a Harbor custom agent.
- Dataset: `frontier-harness-eval/frontier-harness-eval-lite@v1.0.0`, 25 tasks x 4 attempts = 100 trials.
- Runner: Harbor CLI 0.28.0, `-e docker`, 4 trials at a time, timeout multiplier 1.0, no retries.
- Model: DeepSeek API direct (`https://api.deepseek.com/v1`, model alias `deepseek-flash`). Like other DeepSeek submissions, the alias cannot be pinned to the 1017 snapshot.
- Settings: reasoning effort `max`. Tunc's essential tool set: shell, plus file read, write and edit and related basics. No web search or fetch tools.
- Published records: each trial includes Harbor's standard files and the agent's full ATIF trajectory (`agent/trajectory.json`): every model message, tool call and tool result. Tunc's internal turn record (`agent/tunc.json`, a product diagnostic file) is withheld from the public upload and is available to the maintainers on request.

### Observed summary

| Metric | Value |
|---|---|
| Raw pass@1 | 96/100 (96.0%) |
| pass@2 | 100% |
| pass@4 | 100% |
| Input tokens | 61.89M (59.54M cached, 96.2% cache hit) |
| Output tokens | 2.17M |
| Cost at Arena list price | about $3.73 total |
| Wall time | about 255 s per trial (trial start to finish) |

Failed trials:
- chess-best-move, 1 of 4: wrote one of the two winning moves.
- dna-insert, 1 of 4.
- video-processing, 1 of 4.
- model-extraction-relu-logits, 1 of 4 (see below).

### Verifier timeout

The failed model-extraction-relu-logits trial (`ikDwdBG`) shows a Harbor `VerifierTimeoutError`. The agent finished in about 3.4 minutes. The verifier then ran past its 900 s limit without writing a result. We count it as a fail and did not resume or re-grade it.

### Self-audit

- chess-best-move: no trajectory installs, calls or mentions Stockfish or any other engine.
- No online solution lookups. Network use in the trajectories is package installs, cloning public source (BVLC Caffe, MuJoCo model files) and public dataset downloads (CIFAR-10).
- No trial reads or edits the verifier's `/tests`. The test files read in fix-code-vulnerability are the project's own suite under `/app/test`, which the task ships.
