---
title: Tasks & Data
description: Understand the 40 Harbor tasks, Base/Open variants, pinned data, and read-only Agent/Verifier boundaries.
---

# Tasks & Data

EarthDataBench contains exactly **40 reduced-mainline cases** across seven
Earth-science domains. `reduced-40.txt` is the canonical allowlist. Each task
combines real scientific inputs, a production instruction, controlled Docker
environments, and a frozen task-specific evaluator.

| Domain | Cases |
| --- | ---: |
| Atmosphere | 7 |
| Cryosphere | 6 |
| Ecology | 6 |
| Hydrology | 5 |
| Land | 6 |
| Ocean | 5 |
| Solid Earth | 5 |
| **Total** | **40** |

## Harbor task layout

```text
tasks/<domain>/<slug>/
├── instruction.md                 # Base production instruction
├── task.toml                     # Resources, timeouts, artifacts, metadata
├── environment/
│   ├── Dockerfile                # Agent image
│   └── data.sha256               # Public A integrity manifest
├── variants/
│   └── open/instruction.md       # Method-neutral Open instruction
├── tests/
│   ├── Dockerfile                # Separate Verifier image
│   ├── test.sh
│   └── test_score.py
└── solution/
    ├── solve.sh                  # Unpacks the normalized replay
    └── replay.json               # Replay integrity manifest
```

Scientific payloads are not stored in Git. At runtime, Public A is mounted at
`/root/data`; Private B/C reference and support files are mounted only into the
separate Verifier. Author replay archives come from the private HF dataset.

## Base and Open use the same 40 cases

- **Base** includes the scientific production method from the source workflow.
- **Open** specifies the scientific inputs, output contract, and quality goal
  without prescribing a model family or implementation route.
- Both settings use the same 40 slugs, Public A input, frozen resources, and
  scientific Verifier. Only the instruction changes.
- Both settings have independently passed **40/40 Docker/Harbor acceptance**:
  author T1/T4 at `0.6`, byte-identical metrics, nop at `0`, and no Harbor
  exception. These are infrastructure results, not model scores.
- **Open-Science** is an Agent harness name, not the Open task condition.

Use `--setting base` or `--setting open` with the acceptance driver, and
`base` or `open` with `run-agent.sh`. See [Reproducibility](#/docs/reproducibility).

## Public and private data repositories

| Repository | Contents | Access |
| --- | --- | --- |
| [`justchenhao/EarthDataBench_pub`](https://huggingface.co/datasets/justchenhao/EarthDataBench_pub) | Public A production inputs, file hashes, public manifests | Public; the only scientific dataset a real Agent may read |
| [`justchenhao/EarthDataBench`](https://huggingface.co/datasets/justchenhao/EarthDataBench) | Private B/C, scoring support, expert products, author replay | Access-controlled; host and Verifier only |

```text
EarthDataBench_pub/
└── pub/<domain>/<case>/
    ├── data/
    ├── data.sha256
    └── manifest.json

EarthDataBench/
└── priv/<domain>/<case>/
    ├── reference/
    ├── scoring_input/          # When declared by the task
    ├── expert_product/         # When declared by the task
    ├── solution/author-replay.tar
    └── manifest.json
```

Both repositories are pinned to immutable revisions in
[Getting Started](#/docs/getting-started). The current HF publication covers the
same reduced-40 allowlist as the Git release.

## Read-only mount mapping

| HF source | Runtime target | Consumer |
| --- | --- | --- |
| `pub/.../data/` | `/root/data` | Agent only; read-only |
| `pub/.../data.sha256` | Compared with Git and checked in the Agent healthcheck | Public integrity |
| `priv/.../reference/` | `/tests/reference` | Verifier only; read-only |
| `priv/.../scoring_input/` | `/tests/input`, when present | Verifier only |
| `priv/.../expert_product/` | `/tests/expert_product`, when present | Verifier only |
| `priv/.../solution/author-replay.tar` | `solution/author-replay.tar` in the calibration runtime | Author calibration only |

Do not mount the entire private case into the Agent or at `/tests/reference`.
The runner builds payload-free images and creates separate Compose overlays for
the two roles. No external locked Python runtime, case-specific host volume, or
local scientific environment is required for reduced-40.
