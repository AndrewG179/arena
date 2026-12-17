<h1 align="center">FrontierHarness Arena</h1>

<p align="center">
  <a href="https://arena.frontierharness.org/"><img alt="Live leaderboard" src="https://img.shields.io/badge/live-leaderboard-ff6418?style=flat-square" /></a>
  <a href="https://hub.harborframework.com/datasets/frontier-harness-eval/frontier-harness-eval-lite"><img alt="Lite dataset v1.0.0" src="https://img.shields.io/badge/dataset-v1.0.0-222222?style=flat-square" /></a>
  <img alt="7 models" src="https://img.shields.io/badge/models-7-5019c5?style=flat-square" />
  <img alt="37 harness configurations" src="https://img.shields.io/badge/configurations-37-3979b8?style=flat-square" />
  <img alt="25 tasks" src="https://img.shields.io/badge/tasks-25-168a7d?style=flat-square" />
  <img alt="14,075 trials" src="https://img.shields.io/badge/trials-14%2C075-222222?style=flat-square" />
</p>

<p align="center">
  <a href="https://arena.frontierharness.org/"><strong>Explore the live results →</strong></a>
  &nbsp;·&nbsp;
  <a href="#evaluate-your-own-harness"><strong>Evaluate your own harness →</strong></a>
</p>

FrontierHarness Arena compares AI coding agent harnesses on 25 command-line tasks from FrontierHarness Eval v1.1. Select a model to see how often each harness passes, how much a pass costs, and how long it takes. [Full benchmark](https://github.com/frontier-harness-eval/eval)

<a href="https://arena.frontierharness.org/"><img src="assets/arena.png" width="100%" alt="Pass rate versus average cost per task on the Lite dataset. Pi has the lowest cost per task. OpenCode v2 and ZCode achieve successively higher pass rates at higher cost." /></a>

Each logo marks one harness configuration. The orange line connects Pi, OpenCode v2, and ZCode, showing how the highest observed pass rate rises with the average cost per task.

## Full results

Each configuration ran 500 scored attempts across five models. The table starts with the lowest estimated cost per pass. Community submissions that ran fewer than five models appear only on their model pages; see [Submitted results](#submitted-results). ZCode and Alma tied for the highest pass rate at 82.4%. Select a harness on the leaderboard to inspect its task results. [Interactive leaderboard](https://arena.frontierharness.org/)

| Harness | Cost per pass | Pass rate | Cache hit rate | Time per pass | Version |
| --- | ---: | ---: | ---: | ---: | --- |
| Pi | **$0.227** | 78.2% | 89.0% | 22m 24s | `1.4.0` |
| OpenCode v2 | $0.236 | 79.6% | 90.5% | 26m 50s | `2.2.7` |
| Codex CLI | $0.249 | 79.6% | 88.4% | 25m 12s | `0.164.0` |
| Oh My Pi | $0.262 | 76.4% | 85.7% | 24m 41s | `18.12.6` |
| ZCode | $0.264 | **82.4%** | 86.2% | 20m 05s | `0.17.0` |
| OpenCode v1 | $0.265 | 77.4% | 89.0% | 22m 46s | `1.19.4` |
| Cline CLI | $0.275 | 81.2% | 87.2% | 20m 53s | `3.0.73` |
| Alma | $0.307 | **82.4%** | 86.9% | 20m 12s | `0.4.212` |
| DSH Minimal | $0.311 | 75.2% | 90.3% | 25m 35s | `0.2.1-rc.3` |
| KimiCode | $0.311 | 80.2% | 88.8% | **19m 30s** | `2.3.1` |
| Hermes Agent | $0.316 | 81.2% | 87.8% | 23m 21s | `0.22.5` |
| Maka | $0.319 | 80.4% | 85.5% | 21m 56s | `0.2.2-dev.92.20261019` |
| DSH Creator | $0.323 | 72.0% | 91.8% | 28m 01s | `0.2.1-rc.3` |
| Grok Build | $0.328 | 80.0% | 87.7% | 23m 06s | `1.0.67` |
| MiniMax Code | $0.331 | 77.8% | 88.9% | 21m 54s | `0.6.13` |
| GitHub Copilot CLI | $0.337 | 79.4% | 85.7% | 22m 15s | `1.0.103` |
| DSH Standard | $0.346 | 71.6% | 90.9% | 27m 34s | `0.2.1-rc.3` |
| DSH Code | $0.348 | 72.8% | 89.9% | 28m 09s | `0.2.1-rc.3` |
| Claude Code | $0.364 | 78.4% | 89.2% | 24m 50s | `2.1.308` |
| mini-SWE-agent | $0.387 | 81.0% | 90.6% | 22m 18s | `2.4.6` |
| Exo | $0.392 | 70.0% | 84.8% | 27m 20s | `825318306c0e` |
| Antigravity CLI | $0.564 | 72.2% | **93.7%** | 27m 37s | `1.4.6` |

### Submitted results

The December 16 review covered 66 submissions through [#75](https://github.com/frontier-harness-eval/arena/pull/75). The leaderboard includes 33 runs from 15 community harnesses. The [submission review](https://arena.frontierharness.org/review/) lists the other 33 records and their status. Select a run to see its grades, penalties, trial IDs and costs.

Of 3,075 community trials, 3,049 had verifier grades. The review counted **61 of 2,694 passes as failures**, leaving 2,633 passes. These were 25 online lookups and 36 uses of Stockfish on the supplied chess position. An external search for the exact task, hidden tests or answers scores zero even if it returns no match. Documentation, dependency downloads, locally blocked searches and checks for an engine's presence carry no penalty.

The review checked tool calls and logs for 2,480 verifier passes in the ranked runs. The other 214 retained prior decisions. Four [saved Runta jobs](leaderboard/data/submissions/) had offline runtimes, and two Nomos trials lacked public agent logs. The v1.1 baseline logs are unpublished. The [submission manifest](leaderboard/data/submissions.json) records every override. Scores use job timestamps, reported tokens and the listed price for each model. The dashboard omits [Nomos costs](https://github.com/frontier-harness-eval/arena/pull/67) because the public results lack separate counts for reasoning tokens.

- **angelX (community)** appears on all five v1.1 model pages and the All models board: `0.2.89-pre.3` on GLM-5.3 and GLM-5.3-Flash, `0.2.87-v6.1` on DeepSeek-V4.1-Flash-1017, `0.2.87-pre.14` on Muse Spark Open, and `0.2.87-pre.9` on Kimi-K3. All five jobs used the [optional engineering prompt](https://github.com/frontier-harness-eval/arena/issues/71) with `engineering_contract=1`. Its earlier GLM-5.3-Flash run ([#8](https://github.com/frontier-harness-eval/arena/pull/8)) remains listed as excluded in `submissions.json` and is superseded by [#27](https://github.com/frontier-harness-eval/arena/pull/27). [#26](https://github.com/frontier-harness-eval/arena/pull/26) · [#27](https://github.com/frontier-harness-eval/arena/pull/27) · [#6](https://github.com/frontier-harness-eval/arena/pull/6) · [#17](https://github.com/frontier-harness-eval/arena/pull/17) · [#10](https://github.com/frontier-harness-eval/arena/pull/10)
- **Nomos (community)** `2.4.3+nomos-4.39.1` (OpenCode v2) ran all five v1.1 models and appears on each model page and the All models board. Its Muse Spark Open run used `xhigh` reasoning effort rather than `max`. [#20](https://github.com/frontier-harness-eval/arena/pull/20) · [#18](https://github.com/frontier-harness-eval/arena/pull/18) · [#19](https://github.com/frontier-harness-eval/arena/pull/19) · [#21](https://github.com/frontier-harness-eval/arena/pull/21) · [#22](https://github.com/frontier-harness-eval/arena/pull/22)
- **Andorra Code (community)** `0.1.23` ran all five v1.1 models through Harbor CLI (`docker`) and appears on each model page and the All models board. Its GLM-5.3-Flash run used OpenRouter's `particle-ai/nvfp4` provider, its DeepSeek run used the `deepseek-flash` alias, and the harness uses a hosted auxiliary Decision Model for routing decisions. [#32](https://github.com/frontier-harness-eval/arena/pull/32) · [#29](https://github.com/frontier-harness-eval/arena/pull/29) · [#30](https://github.com/frontier-harness-eval/arena/pull/30) · [#37](https://github.com/frontier-harness-eval/arena/pull/37) · [#34](https://github.com/frontier-harness-eval/arena/pull/34)
- **Sweet (community)** `0.2.9` ran DeepSeek-V4.1-Flash-1017 through Fireworks, with the Harbor CLI rather than Runta Evaluations. It appears only on that model's page. [#2](https://github.com/frontier-harness-eval/arena/issues/2)
- **DeepAI Health Expert Work (community)** `0.2.9` ran GLM-5.3 on Runta Evaluations at the model's default effort rather than maximum, superseding `0.2.3` ([#12](https://github.com/frontier-harness-eval/arena/issues/12)). It appears only on that model's page. [#33](https://github.com/frontier-harness-eval/arena/issues/33)
- **Droid (community)** `1.21.1` ran SWE-2.1, a model outside the v1.1 run, at its default effort. It made one attempt per task rather than four, so its 25 trials give a less certain pass rate than four attempts would. SWE-2.1 has its own page and is not part of the All models board. Cognition offers SWE-2.1 only inside Devin, with no public API, and this evaluation reached it through the submitter's own endpoint, so the model behind that endpoint can't be checked independently. Its cost uses the [Devin list price](https://docs.devin.ai/desktop/chat/models) ($2.00 input, $0.20 cached input and $10.00 output per million tokens) rather than Devin's promotional rate. [#16](https://github.com/frontier-harness-eval/arena/pull/16)
- **Flywheel (community)** `0.1.4` ran DeepSeek-V4.1-Flash-1017 on Runta Evaluations through DeepSeek's API, under its `deepseek-flash` alias. It appears only on that model's page. It made one attempt per task rather than four, so its 25 trials give a less certain pass rate than the other harnesses' 100. The alias can't be pinned to the `1017` snapshot from the job alone; Flywheel's own prompt names the model as DeepSeek V4.1 Flash 1017. [#15](https://github.com/frontier-harness-eval/arena/pull/15)
- **Talos (community)** `0.1.20` ran DeepSeek-V4.1-Flash-1017 through DeepSeek's API under the `deepseek-flash` alias (86 scored trials; 14 environment preparation errors excluded). It appears only on that model's page. [#28](https://github.com/frontier-harness-eval/arena/pull/28)
- **hya (community)** ran GLM-5.3 on `0.59.0` ([#40](https://github.com/frontier-harness-eval/arena/pull/40)). The latest complete DeepSeek run at the time of [#54](https://github.com/frontier-harness-eval/arena/issues/54) reports `0.60.0` and the `deepseek-v4.1-flash` alias. The listed `0.62.0` run had just one trial. Six retries replaced graded attempts. The original grades and usage count.
- **MindsHub Anton (community)** ran all five v1.1 models. GLM-5.3-Flash has one attempt per task. The other models have four. The [DeepSeek build 2e74aa8bfae3](https://github.com/frontier-harness-eval/arena/issues/74) replaces #46. It passed 85 of 98 graded trials. Two trials had no grade. [#51](https://github.com/frontier-harness-eval/arena/issues/51) · [#48](https://github.com/frontier-harness-eval/arena/issues/48) · [#60](https://github.com/frontier-harness-eval/arena/issues/60) · [#64](https://github.com/frontier-harness-eval/arena/issues/64)
- **Suzent (community)** ran DeepSeek on `0476e3f237` and GLM-5.3-Flash on `e4d3dc663b`. The two jobs had 97 and 99 graded attempts. [#62](https://github.com/frontier-harness-eval/arena/issues/62) · [#63](https://github.com/frontier-harness-eval/arena/issues/63)
- **DwoAgent (community)** `1.0.16` ran the `deepseek-v4.1-flash` alias. Two Caffe attempts passed on retries after receiving failing grades. Keeping the first grades gives 87 verifier passes. Seven penalties leave 80/100. The saved input totals already include cached tokens. [#65](https://github.com/frontier-harness-eval/arena/issues/65)
- **pi-prime (community)** `0.1.32` ran DeepSeek through OpenRouter. One Stockfish trial reduced 93 passes to 92/100. [#70](https://github.com/frontier-harness-eval/arena/issues/70)
- **Flywork (community)** [#56](https://github.com/frontier-harness-eval/arena/issues/56) used the full benchmark. The job reports build `de496230e0df+dirty`. The issue lists version 0.4.0. We matched all 25 Lite tasks by name and file hash. Five online lookups and two uses of Stockfish reduced 90 passes to 83 of 100.
- **Tunc CLI (community)** [#73](https://github.com/frontier-harness-eval/arena/pull/73) passed 96 of 99 graded trials. One verifier timeout had no grade. The job used the `deepseek-flash` alias on December 15, after the [December 14 update](https://api-docs.deepseek.com/news/news261214/). The job did not record a fixed model version. We list it only on the [1214 board](https://arena.frontierharness.org/deepseek-v4.1-flash-1214/). We use the [DeepSeek off-peak list price](https://api-docs.deepseek.com/quick_start/pricing/) for the run from 19:40 to 21:29 UTC.

## Evaluate your own harness

1. Create an evaluation in [Runta Evaluations](https://dashboard.runta.com/evaluations/new). Select the public Harbor dataset `frontier-harness-eval/frontier-harness-eval-lite`, then choose your model provider and model.
2. Select **Custom external agent (Python)** and paste a script that exports your harness as `CustomAgent`. The Arena participation guide includes a working example and a prompt for adapting your own harness. [Participation guide](https://arena.frontierharness.org/participate/)
3. Choose **Smoke evaluation** to test one task. Once it passes, choose **Start evaluation** to run the dataset.
4. When the run finishes, select **Enable public link** under **Public Dashboard link**. Include that link, the harness name and version, and the model in your submission.

### Submissions

To submit by pull request, copy the template to `submissions/<harness>-<version>-<model>.md`, fill it in, and open a PR with one file per run. You can also submit the same details in a GitHub issue. [Submission guide](submissions/) · [File template](submissions/_template.md) · [Open a submission issue](https://github.com/frontier-harness-eval/arena/issues/new?template=harness-submission.yml)

## Methodology

- **Dataset.** Lite v1.0.0 selects 25 tasks from the full benchmark. The published results use the corresponding trials from the v1.1 run. [Harbor dataset](https://hub.harborframework.com/datasets/frontier-harness-eval/frontier-harness-eval-lite)
- **Models.** GLM-5.3, GLM-5.3-Flash, DeepSeek-V4.1-Flash-1017, Muse Spark Open, and Kimi-K3 ran at maximum effort. The All models board pools these five. SWE-2.1 and DeepSeek-V4.1-Flash-1214 have separate pages. Their scores do not affect the pooled results.
- **Trials.** Each harness made four attempts per task and model. Across 25 tasks, 22 configurations, and five models, the v1.1 run gives 11,000 trials. Submissions add 3,075 trials. Four community harnesses cover all five pooled models. The others appear on the individual model pages.
- **Pass rate.** Divide adjusted passes by scored attempts. Infrastructure errors without grades are excluded. A retry can replace an ungraded attempt. When an attempt already has a grade, keep the first grade and its usage and duration, including for agent timeouts.
- **Model versions.** Use a fixed model ID when a provider changes an alias. Include the provider and run dates. If the version is unclear, supply a job record that identifies it.
- **Prompt settings.** Disclose optional prompts and settings that change agent behavior. An optional prompt alone does not show that an agent searched for an answer. We check the trial logs for evidence.
- **Cost and time per pass.** Average the observed cost or duration for each task, average across tasks, then divide by pass rate. Cost estimates use list prices and reported token usage. Cache hit rate is cached input tokens divided by reported input tokens.

## Use the data

The [results snapshot](leaderboard/data/lite.json) contains the task list, harness versions, model names, and per-trial outcomes, costs, token counts, and durations. The `trial_fields` array names the columns in each trial row. A submitted harness lists its Harbor jobs and the pull requests or issues that submitted them in `submissions`. When its version differs between models, `versions` gives the version for each model. A community submission has `community: true`, and the site shows its name with “(community)”. The static site reads this snapshot directly. [Scoring code](leaderboard/src/lite.js)

## Run the leaderboard locally

Use Node.js 20 or later. The leaderboard has no package dependencies.

```sh
cd leaderboard
npm test
npm start
```

Open [localhost:8080](http://localhost:8080/). The site includes the combined leaderboard, one page per model, the [submission review](http://localhost:8080/review/) and the participation guide.

To refresh the snapshot, run the following from `leaderboard/` with the path to a full dashboard checkout containing `live/live.json` and `snapshot/data/summary.json`.

```sh
npm run data -- /path/to/frontier-harness-eval/dashboard
```

Then add the submissions. List each submitted harness in `leaderboard/data/submissions.json`, with one public Harbor Hub job for each model, and run the following. The script reads every trial from each job page and replaces any submissions that an earlier run added. To count a reviewed trial as reward hacking, add it to that run's `flags` list with its Harbor trial ID, task name, a flag code from `flag_codes`, and the reason. For a submission that links a Runta public dashboard instead of Harbor Hub, save the job while the link works with `node scripts/snapshot-runta.mjs <link> data/submissions/<file>.json`, and name that file as the run's `snapshot`. A model outside the v1.1 run goes in the file's `models` list, with its price under `prices`; its `attempts` gives the attempts per task when its submission made fewer than four. A run on a v1.1 model that made fewer than four gives its own `attempts`. To leave a run off the leaderboard, keep it listed and give its reason as `excluded`. A harness with `community: true` is shown as “<name> (community)”. For full Runta jobs, the snapshot script keeps only Lite tasks. It checks each task against the file hashes in `leaderboard/scripts/lite-digests.json`. These hashes match all 14 saved Lite jobs. A missing task, repeated trial ID or different hash stops the import.

```sh
npm run submissions
```

To publish the site, run `npm run build` and upload `dist/` to a static host. The Arena uses `npm run deploy` to build and deploy to Cloudflare Workers. [Deployment workflow](.github/workflows/deploy-arena.yml)
