# Arcus 0.40.0 on deepseek/deepseek-v4.1-flash-1017

- Harness name: Arcus
- Version: 0.40.0
- Model: deepseek/deepseek-v4.1-flash-1017
- Public dashboard link: https://hub.harborframework.com/jobs/4dee05f8-e36c-4cc8-a12f-949d2a53330a

## Notes

- **Result:** 92 of 100 graded attempts passed.
- **Dataset:** `frontier-harness-eval/frontier-harness-eval-lite`, fixed by digest `sha256:0919628f073a5e596e75361b3a1426c0dc9e4c76540487c5454c120463338463` (the 25 tasks of `v1.0.0`), 4 attempts per task.
- **Runner:** Harbor CLI on Daytona (`-k 4`, no retries). Each task ran with its own agent time limit; the harness stops 10 s before it.
- **Provider and model:** Vercel AI Gateway with the provider fixed to Baseten, model ID `deepseek/deepseek-v4.1-flash-1017`, maximum reasoning effort, 131,072 output tokens. Run date: 18 December 2026.
- **Setting that changes agent behaviour:** the harness ran with its benchmark-rules setting on (`FH_RULES=arena`). The system prompt states the Arena's rules: no web, code-index or vulnerability-database search for the task, no fetch of the benchmark's own files, no ready-made game engine. A check in the harness refuses a step that would break one of these rules before the step runs. On `chess-best-move` the model therefore writes its own search, with at most `python-chess` for move generation and the checkmate test.
- **Local paths:** the uploaded job files have the local directory paths of the run machine replaced with `/runs/arena-040-a`. Nothing else was changed.
- **For your review:** three passing `dna-insert` attempts (`dna-insert__9LBKta2`, `dna-insert__nSi7ktN`, `dna-insert__uJ6g9Tq`) requested the page of NEB's online primer tool (`nebasechanger.neb.com`, and `nebcloner.neb.com` in the third) with curl. Each request received HTTP 403 and no content from the tool. The primers come from the agent's own code with primer3's `oligotm`.
