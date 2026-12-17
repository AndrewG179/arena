# Tunc CLI 0.7.25 on DeepSeek V4.1 Flash 1214

- Harness name: Tunc CLI
- Version: 0.7.25 (commit `b8b3b405c`)
- Model: DeepSeek V4.1 Flash 1214 (DeepSeek API, `deepseek-flash` alias)
- Public dashboard link: https://hub.harborframework.com/jobs/25361559-1dfc-4e0c-825a-038e7e37d4e8
- X account: https://x.com/tunc_hub

## Model version

Please consider this run for a separate 1214 listing. We originally submitted it under 1017 in [#69](https://github.com/frontier-harness-eval/arena/pull/69). We got the version wrong. The maintainer [withdrew it from the 1017 board](https://github.com/frontier-harness-eval/arena/pull/69#issuecomment-7782066611).

The job ran on December 15, 2026, from 19:40 to 21:29 UTC. We used DeepSeek's direct API at `https://api.deepseek.com/v1`. Harbor recorded `openai/deepseek-flash`. We identified the version from the run dates and [DeepSeek's December 14 release announcement](https://api-docs.deepseek.com/news/news261214/). The alias follows the current model, so the job has no immutable snapshot pin.

## Results

This is the original public job with all 100 attempts intact. We did not rerun, replace or regrade any trial.

| Outcome | Attempts |
| --- | ---: |
| Passed | 96 |
| Failed with a grade | 3 |
| Ungraded | 1 |

The verifier timed out on `model-extraction-relu-logits__ikDwdBG`. That leaves 96 passes out of 99 graded attempts (97.0%), or 96 out of 100 counting the timeout as a miss. One attempt each on chess-best-move, dna-insert and video-processing received a failing grade.

## Run configuration

- Tunc CLI running `tunc exec` in Linux x86_64 task containers through a Harbor custom agent.
- FrontierHarness Eval Lite v1.0.0, 25 tasks with four attempts each. Harbor CLI 0.28.0 with Docker, four concurrent trials, timeout multiplier 1.0 and no retries.
- Maximum reasoning effort, essential shell and file tools, no web search or fetch tools.
- Harbor reports 61,893,434 input tokens, including 59,540,096 cached, and 2,172,832 output tokens.
- The public job includes the ATIF trajectories with visible messages, tool calls and results. The private reasoning, system prompt and internal Tunc diagnostics are excluded.
