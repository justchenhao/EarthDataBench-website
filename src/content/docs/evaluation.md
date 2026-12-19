---
title: Evaluation
description: Interpret cumulative scientific scores, Base/Open calibration, Harbor rewards, and complete 40-case metrics.
---

# Evaluation

EarthDataBench uses frozen task-specific evaluators, withheld expert reference
products, and withheld independent validation observations. Scoring is a strict
bottom-up ladder: every level inherits all previous requirements, and evaluation
stops at the first failed gate.

## Score levels

| Score | Level | Requirement |
| --- | --- | --- |
| **0.0** | — | No usable submission, or failure to meet minimum usability. |
| **0.2** | S1 | **Minimum usability:** required supporting materials are complete and readable; the product meets basic structure, coverage, numerical, units, and missing-value requirements. |
| **0.4** | S2 | **Scientific consistency:** the product passes task-specific checks of scientific meaning, physical relationships, and coarse spatial or temporal patterns. |
| **0.6** | S3 | **Expert-reference quality:** the product agrees with the expert reference within predefined tolerances and is non-inferior against independent observations. |
| **0.8** | S4 | **Beyond-reference improvement:** independent validation error is lower than the expert reference by at least a predefined positive margin. |
| **1.0** | S5 | **Stronger improvement:** after passing S4, the product also improves on another validation dimension or exceeds a larger improvement margin under the same setting. |

A score of **0.4 is not expert-level quality**. At 0.6, reference agreement and
independent-observation performance are conjunctive. At 0.8 and 1.0, the
predeclared safeguards and positive improvement margins still apply.

## Why two forms of validation are needed

Agreement with the expert product tests fidelity to the reconstructed scientific
target. Independent observations test whether the product is scientifically
supported rather than merely similar to the reference. Metrics, matching rules,
validation settings, and thresholds are fixed before model comparison.

## Base and Open calibration is not a model score

The normalized author replay is an infrastructure fixture. For **both Base and
Open**, all 40 cases have passed the following Docker/Harbor acceptance:

- 22 static checks per case;
- two author replays with `score=reward=0.6`;
- byte-identical raw `metrics.json` between the two replays;
- empty nop submission with `score=reward=0`;
- valid CTRF protocol reports and no Harbor exception.

This establishes installation, calibration, and repeatability under both prompts.
It does **not** mean a real Agent scored 0.6, and it does not reproduce the
leaderboard. Real Base/Open trials have no fixed expected score.

## Harbor reward and Verifier outputs

Harbor preserves the numeric scientific score rather than converting it to a
binary result:

```text
reward = score
```

The separate Verifier writes:

- `verifier/reward.txt`: numeric Harbor reward;
- `verifier/metrics.json`: scientific score, status, and full verdict;
- `ctrf.json`: protocol and score-mapping health;
- Harbor logs and declared artifacts for run inspection.

Private B/C, thresholds, scoring support, and author replay remain Verifier-side
assets and are not exposed to the Agent.

## Complete 40-case metrics

Open and Base use the same definitions:

- **Score:** mean task score across all 40 tasks, multiplied by 100. Delivery
  failures remain zero in Score.
- **Delivery:** percentage entering scientific scoring. Scientifically scored
  zeros count as delivered.
- **Scientific pass ≥0.4:** percentage reaching scientific consistency.
- **Expert ≥0.6:** percentage reaching expert-reference quality.
- **Tokens (M):** recorded input plus output tokens, in millions.
- **Time (h):** summed task durations, not campaign wall time.
- **Tool calls:** recorded total when available.

All quality rates use the full 40-task denominator. N/A means unavailable
telemetry, not zero cost. Website resources come from the published Base and
Open result snapshots.

After a complete local configuration, generate the four scientific aggregate
metrics with:

```bash
python3 local-validation/phase1-batch/summarize-results.py \
  --setting "$SETTING" --agent "$AGENT" --model "$MODEL" \
  --results-root "$EDB_RESULT_ROOT" \
  --out "$EDB_HF_ROOT/summaries/$AGENT-$MODEL-$SETTING.json"
```

The tool refuses incomplete 40-case runs and checks score/reward agreement.
Missing runs must not be silently converted into a complete leaderboard row.
