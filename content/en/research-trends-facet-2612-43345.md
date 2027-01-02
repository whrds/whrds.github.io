---
title: "FACET: Evaluating AI vulnerability classification with program dependencies"
description: "A review of bidirectional dependency-aware C/C++ weakness classification and its generalization limits."
date: "2027-01-02"
translation_key: "research-trends-facet-2612-43345"
category: "Research Trends"
tags: ["AI security analysis","Static analysis","CWE","Research Trends"]
research_kind: "paper"
research_id: "arxiv:2612.43345"
research_source_date: "2026-12-27"
research_verified_on: "2027-01-02"
research_sources: ["https://arxiv.org/abs/2612.43345","https://arxiv.org/html/2612.43345v1"]
---

> **Key takeaways.** FACET uses structured program-dependency context instead of relying on raw code text alone. In the five-CWE benchmark, its best macro F1 is 48.20%. That improvement is not equivalent to a real-world true-positive or false-positive rate. A deployment assessment must consider the absolute score, benchmark scope, and independent validation on the intended domain.

## Research information

- Paper: *FACET: Leveraging Bidirectional Program Slicing and LLMs for Vulnerability Detection*
- Authors: Het Riteshkumar Shah, Dhruv Sharma, Arun Balaji Buduru, Pankaj Jalote (IIIT Delhi)
- Released: December 27, 2026 (UTC) · arXiv preprint (peer-review status unconfirmed)
- Source checked: January 2, 2027

## 1. Why structured context matters

Security-relevant properties of C/C++ programs are not always visible in an individual statement. The meaning of code can depend on relationships between program locations, conditions, and state. A flat token stream may dilute the context that a classifier needs.

FACET investigates whether the representation of evidence—rather than simply model scale—can improve weakness-type classification. For defensive engineering, this distinction matters because a better input representation can support review even when an existing model cannot provide conclusive verdicts.

## 2. Conceptual architecture

Program slicing represents relationships between a selected program state and relevant code. FACET combines both directions of dependency context. The following is an original explanatory abstraction of the research question, not a reproduction of the paper figure or an operational vulnerability-discovery guide.

| Stage | Function |
| --- | --- |
| Structural context | Represent data and control dependencies |
| Upstream view | Represent conditions preceding a state |
| Downstream view | Represent effects following that state |
| Representation fusion | Consider the two views together |
| CWE classification | Return a predicted weakness category |

The study examines classification quality using structured contextual information rather than testing physical devices.

## 3. Evaluation scope and metrics

PrimeVul's main five-CWE setting covers CWE-787, 416, 125, 476, and 119. It contains 1,994 vulnerable functions from 388 projects with corresponding patched versions; the chronological vulnerable-function split is 1,569 training, 224 validation, and 201 test examples. Five open model backbones are evaluated.

Macro F1 gives each class's F1 equal weight. F1 combines precision and recall through their harmonic mean. This is useful under class imbalance; however, identifying which label applies to a known vulnerable function is a distinct task from distinguishing benign and vulnerable functions across an operational codebase.

## 4. Key results

| Evaluation scope | Configuration | Macro F1 |
| --- | --- | ---: |
| Five CWEs | Raw-code fine-tuning, Qwen3-4B | 17.70% |
| Five CWEs | MulVul comparison | 33.45% |
| Five CWEs | FACET, Qwen3-4B | 48.20% |
| Full PrimeVul | MulVul, cited result | 34.79% |
| Full PrimeVul | FACET, Qwen3-4B | 39.77% |

Sources: Tables III and V. The corresponding improvements are 30.50 percentage points over the raw-code baseline and 4.98 points over the cited full-benchmark comparison. These settings have different label spaces; their scores are not directly interchangeable.

In Table IV, bidirectional fusion improves macro F1 by 2.33–4.22 points over the stronger one-direction variant across five backbones. For Qwen3-4B, omitting contrastive supervision produces 31.88%. The reported overall improvement should therefore not be attributed to adding structural context alone.

## 5. Validation limits and false positives

The primary class sizes in the test split range from 14 to 72 vulnerable functions. Estimates for smaller classes merit caution. The best five-CWE macro F1 remains below 50%, despite the substantial baseline improvement. Incorrect classification is still an important operational risk.

The full PrimeVul result includes benign examples but evaluates only one FACET backbone. It does not establish a universal advantage or a false-positive rate for another environment. Binary inspection may lack the source-level structural information used by the study; hardware-dependent firmware behavior requires separate validation.

## 6. Defensive NAS adoption

Structured analysis evidence can help triage a security review, but predicted weakness labels should not become confirmed product vulnerabilities without independent evidence. A deployment evaluation should separate these goals.

| Evaluation goal | Recommended measure |
| --- | --- |
| Weakness classification | Per-class precision, recall, and macro F1 |
| Vulnerability presence | FPR/TPR and review workload on benign and vulnerable samples |
| Version variation | Performance on independent versions and projects |
| Evidence quality | Independent confirmation and pre/post-fix agreement |
| Operational cost | Review time per candidate and reanalysis effort |

The decisive question is whether sufficient evidence supports a classification and whether it can be checked in the intended environment. When static indications and independent dynamic evidence conflict, retain an explicitly pending result rather than a confirmed finding.

## Conclusion

FACET offers evidence that dependency-aware representations can improve source-code weakness classification. Its operational use still calls for benign-sample evaluation, domain-specific generalization checks, and independent confirmation. This commentary summarizes public research, with no independent experiment or attack procedure.

## References

- [Original paper (arXiv:2612.43345)](https://arxiv.org/abs/2612.43345)
- [Full text v1: Sections III–VI, Tables I, III, IV and V](https://arxiv.org/html/2612.43345v1)
