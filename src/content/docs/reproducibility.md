---
title: Reproducibility
description: Validate all 40 EarthDataBench cases in Base and Open, run real Agents, and preserve complete result evidence.
---

# Reproducibility

Reproducing EarthDataBench requires the task source, pinned Public A and Private
B/C payloads, Harbor 0.24.0, Docker, the selected Base/Open prompt, and raw run
evidence to be identified together.

Complete [Getting Started](#/docs/getting-started) first. The commands below use
its exported paths and pinned HF revisions. The standalone repository reference
is the [complete reduced-40 guide](https://github.com/justchenhao/EarthDataBench/blob/main/docs/REDUCED40_GUIDE.md).

## Download all 40 cases

A full download is needed only when the exact pinned payloads are not already
available locally. Public A is much larger than the Git repository.

```bash
hf download justchenhao/EarthDataBench_pub \
  --repo-type dataset --revision "$EDB_PUBLIC_REV" \
  --include "pub/*" --local-dir "$EDB_PUBLIC_ROOT"

hf download justchenhao/EarthDataBench \
  --repo-type dataset --revision "$EDB_PRIVATE_REV" \
  --include "priv/*" --local-dir "$EDB_PRIVATE_ROOT"
```

The acceptance driver checks every Public A file against `data.sha256` and every
author replay against the Git-tracked `solution/replay.json`. Existing payloads
can be reused through the same `pub/` and `priv/` directory layout.

## Run the 40-case Base and Open acceptance gate

Run the settings into separate output directories:

```bash
python3 local-validation/phase1-batch/validate-reduced40.py \
  --setting base --out "$EDB_HF_ROOT/acceptance/reduced40-base"

python3 local-validation/phase1-batch/validate-reduced40.py \
  --setting open --out "$EDB_HF_ROOT/acceptance/reduced40-open"
```

Each setting must end with:

```text
SUMMARY pass=40 fail=0 ...
```

For every case and setting, the driver runs 22 static checks, builds
payload-free images, checks Public A hashes, runs author T1/T4 at `0.6`, compares
the raw metrics bytes, runs nop at `0`, and checks Harbor/CTRF outputs. No real
model Agent is called.

The recorded release evidence has passed **Base 40/40 and Open 40/40**, with no
Harbor exception. Treat these as infrastructure acceptance, not model scores.
To retry selected cases after fixing an environment problem:

```bash
python3 local-validation/phase1-batch/validate-reduced40.py \
  --setting open --cases slug-one,slug-two \
  --out "$EDB_HF_ROOT/acceptance/retry-open"
```

Do not start a paid batch while the corresponding acceptance gate is failing.

## Run a real Agent across all 40 cases

Select a provider as described in [Getting Started](#/docs/getting-started), then
run one setting sequentially:

```bash
SETTING=base  # Change to open for the method-neutral condition.
while IFS= read -r SLUG; do
  bash local-validation/phase1-batch/run-agent.sh \
    "$SLUG" "$SETTING" "$AGENT" "$MODEL"
done < "$EDB_ROOT/reduced-40.txt"
```

These are real, potentially paid model calls and may run for many hours. Base
and Open are separate experiments with separate result files. If a case fails,
inspect its logs and rerun that case explicitly rather than hiding the failure.

After all 40 result files exist, summarize the configuration:

```bash
python3 local-validation/phase1-batch/summarize-results.py \
  --setting "$SETTING" --agent "$AGENT" --model "$MODEL" \
  --results-root "$EDB_RESULT_ROOT" \
  --out "$EDB_HF_ROOT/summaries/$AGENT-$MODEL-$SETTING.json"
```

The summary reports Score, Delivery, Scientific pass ≥0.4, and Expert pass ≥0.6
over 40 tasks. It rejects missing results and score/reward mismatches.

## Environment and data boundaries

- Agent and Verifier use separate Docker images and Compose overlays.
- Public A is the Agent's only scientific input and is mounted read-only.
- Private B/C, thresholds, expert products, scoring support, and author replay
  are mounted read-only only into the Verifier.
- Payload-free images are built from each task's declared Dockerfiles.
- All 40 reduced cases use the same mount mechanism; none requires an external
  locked Python runtime or case-specific host data volume.
- HF and model credentials remain on the host and never enter task TOML,
  Dockerfiles, Agent images, or job configuration.
- `EDB_AGENT_NETWORK_MODE=allowlist` and `EDB_ALLOWED_AGENT_HOSTS` restrict a real
  Agent to its model gateway. Calibration uses `no-network`.

## Preserve run evidence

For each real-Agent run, retain:

1. task slug, Base/Open setting, and prompt SHA-256;
2. Git revision and pinned HF Public/Private revisions;
3. Harbor/Agent versions, model, reasoning effort, and provider config;
4. acceptance `summary.json` for the corresponding setting;
5. Harbor job directory, `reward.txt`, `metrics.json`, CTRF report, logs, and
   declared artifacts;
6. per-case result JSON under `$EDB_RESULT_ROOT` and the 40-case summary;
7. infrastructure failures, output errors, and scientifically scored zeros as
   distinct categories.

Use fresh output directories for retries. Do not overwrite raw evidence or label
calibration, partial, and infrastructure-blocked runs as formal model results.

## Troubleshooting

- **Docker unavailable:** start Docker, check permissions, and run `docker info`.
- **Missing Public A or Private B/C:** check the domain/slug path and pinned HF
  revision; verify private access with `hf auth whoami`.
- **Hash mismatch:** do not mix payload revisions; download the pinned case again.
- **Open prompt missing:** confirm `variants/open/instruction.md` exists and the
  command uses `--setting open` or the `open` Agent argument.
- **Provider connection or quota failure:** treat it as infrastructure, inspect
  the Harbor log, and retry without assigning a scientific score.
- **Incomplete summary:** run or repair the reported missing cases; the
  summarizer intentionally refuses a partial leaderboard.
