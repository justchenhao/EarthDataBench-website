---
title: Getting Started
description: Install EarthDataBench, validate the CAMELE case in Base and Open, and run your first Harbor agent.
---

# Getting Started

EarthDataBench runs as Harbor tasks with separate Agent and Verifier containers.
This Quickstart validates `hydrology/camele-ivd-et` in **both Base and Open**
before any paid model call. The same workflow extends to all 40 cases.

Repository: [justchenhao/EarthDataBench](https://github.com/justchenhao/EarthDataBench).
The [complete reduced-40 guide](https://github.com/justchenhao/EarthDataBench/blob/main/docs/REDUCED40_GUIDE.md)
is the command-level reference for batch download, full acceptance, and evaluation.

## 1. Install and clone

You need Git, Python 3.12, Docker, and [uv](https://docs.astral.sh/uv/). Private
B/C access is required for scientific scoring while that dataset remains restricted.

```bash
git clone https://github.com/justchenhao/EarthDataBench.git
cd EarthDataBench

uv tool install 'harbor==0.24.0'
uv tool install 'huggingface_hub==2.4.0'
docker pull python:3.12-slim-bookworm
docker info >/dev/null
hf auth login
```

Keep HF and model credentials on the host. Never place them in task TOML,
Dockerfiles, Agent images, or job configuration.

## 2. Set portable paths and download one case

Keep scientific payloads, work directories, and results outside the Git tree.
The runner mounts them read-only; no copy into `tasks/` is needed.

```bash
export EDB_ROOT="$PWD"
export EDB_HF_ROOT="${EDB_HF_ROOT:-$HOME/.cache/earthdatabench}"
export EDB_PUBLIC_ROOT="$EDB_HF_ROOT/public"
export EDB_PRIVATE_ROOT="$EDB_HF_ROOT/private"
export EDB_WORK_ROOT="$EDB_HF_ROOT/work"
export EDB_RESULT_ROOT="$EDB_HF_ROOT/results"
export EDB_PUBLIC_REV=fe2d94ec10e920210672e7a8f1986a54c64e27b0
export EDB_PRIVATE_REV=c1e299d4fe1239e5824d51c91ace5a6868fc0f61

DOMAIN=hydrology
SLUG=camele-ivd-et

hf download justchenhao/EarthDataBench_pub \
  --repo-type dataset --revision "$EDB_PUBLIC_REV" \
  --include "pub/$DOMAIN/$SLUG/*" --local-dir "$EDB_PUBLIC_ROOT"

hf download justchenhao/EarthDataBench \
  --repo-type dataset --revision "$EDB_PRIVATE_REV" \
  --include "priv/$DOMAIN/$SLUG/*" --local-dir "$EDB_PRIVATE_ROOT"
```

Public A supports anonymous download. Private B/C is for the host and Verifier
and requires an authorized HF account. The Agent may read only Public A.

## 3. Validate Base and Open before using an agent

Run the canary separately for each setting:

```bash
python3 local-validation/phase1-batch/validate-reduced40.py \
  --setting base --cases "$SLUG" --out "$EDB_HF_ROOT/acceptance/camele-base"

python3 local-validation/phase1-batch/validate-reduced40.py \
  --setting open --cases "$SLUG" --out "$EDB_HF_ROOT/acceptance/camele-open"
```

For each setting, the driver runs 22 static checks, two author replays, and nop.
It verifies Public A hashes, requires author `score=reward=0.6` with
byte-identical metrics, and requires nop `score=reward=0`. The final line should
be `SUMMARY pass=1 fail=0`. These checks validate infrastructure, not a model.

Base and Open use the same input, resources, and Verifier. Open selects
`variants/open/instruction.md`, which removes the prescribed production method.

## 4. Run your first Base and Open agent trials

This example uses Codex with the official OpenAI Responses API. Use your own
credential; providers may charge for these runs.

```bash
export OPENAI_API_KEY='<your OpenAI API key>'
export EDB_AGENT_CONFIG="$EDB_ROOT/local-validation/agent-configs/codex-openai.toml"
export EDB_ALLOWED_AGENT_HOSTS=api.openai.com
export EDB_AGENT_VERSION=0.167.0
export EDB_REASONING_EFFORT=medium

bash local-validation/phase1-batch/run-agent.sh \
  "$SLUG" base codex gpt-6-astra

bash local-validation/phase1-batch/run-agent.sh \
  "$SLUG" open codex gpt-6-astra
```

To use **Intern InkStone / TokenPlan** instead:

```bash
export TOKENPLAN_API_KEY='<your TokenPlan API key>'
export EDB_AGENT_CONFIG="$EDB_ROOT/local-validation/agent-configs/codex-tokenplan.toml"
export EDB_ALLOWED_AGENT_HOSTS=discovery-api.intern-ai.org.cn

bash local-validation/phase1-batch/run-agent.sh \
  "$SLUG" base codex gpt-6-astra
```

The runner maps `TOKENPLAN_API_KEY` to Codex's credential convention without
printing the secret. See [provider documentation](https://discovery.intern-ai.org.cn/token-plan/home?tabIndex=3&dockey=02-codex.md).

All 17 evaluated model × harness combinations are listed in
[`evaluated-agents.yaml`](https://github.com/justchenhao/EarthDataBench/blob/main/local-validation/agent-configs/evaluated-agents.yaml).
Open-Science and EvoScientist are external harnesses, not Harbor built-ins.

## 5. Continue to all 40 cases

The release has passed **Base 40/40 and Open 40/40** Docker/Harbor acceptance.
These are calibration results, not real-Agent scores.

- [Reproducibility](#/docs/reproducibility) provides the full Base/Open 40-case
  acceptance commands, batch Agent loop, result summary, and troubleshooting.
- [Tasks & Data](#/docs/tasks) explains the directory and read-only mount contract.
- [Evaluation](#/docs/evaluation) defines scientific scores and aggregate metrics.

Result JSON files are under `$EDB_RESULT_ROOT`; raw Harbor jobs are under
`$EDB_WORK_ROOT/<slug>/jobs/`. Running locally does not update the website
leaderboard automatically.
