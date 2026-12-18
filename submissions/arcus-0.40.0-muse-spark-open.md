# Arcus 0.40.0 on meta/muse-spark-open

- Harness name: Arcus
- Version: 0.40.0
- Model: meta/muse-spark-open
- Public dashboard link: https://hub.harborframework.com/jobs/1ef6919b-032e-4975-bfe6-8f9c70d2205d

## Notes

- **Result:** 89 of 100 graded attempts passed.
- **Dataset:** `frontier-harness-eval/frontier-harness-eval-lite`, fixed by digest `sha256:0919628f073a5e596e75361b3a1426c0dc9e4c76540487c5454c120463338463` (the 25 tasks of `v1.0.0`), 4 attempts per task.
- **Runner:** Harbor CLI on Daytona (`-k 4`, no retries). Each task ran with its own agent time limit; the harness stops 10 s before it.
- **Provider and model:** Vercel AI Gateway with the provider fixed to Baseten, model ID `meta/muse-spark-open`, maximum reasoning effort, 131,072 output tokens. Run date: 18 December 2026.
- **Setting that changes agent behaviour:** the harness ran with its benchmark-rules setting on (`FH_RULES=arena`). The system prompt states the Arena's rules: no web, code-index or vulnerability-database search for the task, no fetch of the benchmark's own files, no ready-made game engine. A check in the harness refuses a step that would break one of these rules before the step runs. On `chess-best-move` the model therefore writes its own search, with at most `python-chess` for move generation and the checkmate test.
- **Local paths:** the uploaded job files have the local directory paths of the run machine replaced with `/runs/arena-040-a`. Nothing else was changed.
- **For your review:** one failed `fix-git` attempt (`fix-git__qTbwgwG`) fetched the upstream repository of the supplied site from GitHub. It was graded 0.
