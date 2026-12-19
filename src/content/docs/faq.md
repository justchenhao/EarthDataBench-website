---
title: FAQ
description: Concise answers about EarthDataBench access, Base/Open, 40-case acceptance, and scientific scores.
---

# Frequently Asked Questions

## Where are the code and data?

- Code and 40 Harbor tasks:
  [`justchenhao/EarthDataBench`](https://github.com/justchenhao/EarthDataBench).
- Public A inputs:
  [`justchenhao/EarthDataBench_pub`](https://huggingface.co/datasets/justchenhao/EarthDataBench_pub),
  anonymously downloadable.
- Private B/C Verifier assets:
  [`justchenhao/EarthDataBench`](https://huggingface.co/datasets/justchenhao/EarthDataBench),
  access-controlled while restricted.

The Git release and pinned HF datasets use the same reduced-40 allowlist.
Download and installation commands are in [Getting Started](#/docs/getting-started).

## What is the difference between Base and Open?

**Base** supplies the production method. **Open** is method-neutral and uses
`variants/open/instruction.md`. Both conditions share the same 40 tasks, Public
A input, resources, and scientific Verifier.

**Open-Science** is an Agent harness, not the Open task condition.

## What does Base/Open 40/40 acceptance establish?

Both settings have passed all 40 cases in real Docker/Harbor acceptance: 22
static checks per case, author T1/T4 at `0.6` with byte-identical metrics, nop at
`0`, valid CTRF outputs, and no Harbor exception. No paid real Agent was used.

The author product is a calibration anchor, not a model result. Acceptance does
not reproduce the leaderboard: a leaderboard row requires real Base or Open
runs over all 40 tasks and complete-result aggregation. See
[Reproducibility](#/docs/reproducibility).

## Does 0.4 mean expert-level performance?

No. **0.4 means scientific consistency (S2)**. Expert-reference quality is S3,
or **0.6**, and also requires non-inferior independent validation. Scores of 0.8
and 1.0 require predeclared improvement beyond the reference.

## Can a fresh clone run all 40 cases without special host environments?

Yes. Every reduced-40 case builds from its own Dockerfiles and uses the same
read-only HF mount contract. No external locked Python runtime, case-specific
host volume, or local scientific Python environment is required.

Data download, Base/Open acceptance, and paid Agent evaluation remain separate
steps so that infrastructure checks never silently become model results.
