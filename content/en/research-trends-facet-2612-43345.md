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

## Research overview

- Paper: *FACET: Leveraging Bidirectional Program Slicing and LLMs for Vulnerability Detection*
- Authors: Het Riteshkumar Shah, Dhruv Sharma, Arun Balaji Buduru, Pankaj Jalote
- Released: December 27, 2026 (UTC) · arXiv preprint (peer-review status unconfirmed)
- Source checked: January 2, 2027

FACET combines upstream and downstream dependency context for code classification. The study compares this structured representation with approaches that provide raw code to the model.

## Evaluation results

The primary PrimeVul benchmark covers five memory-safety CWE types, with 1,994 vulnerable functions from 388 projects and their corresponding fixed versions. Its chronological test split contains 201 vulnerable functions.

- Across five model backbones, FACET's five-CWE macro F1 ranges from 44.95% to 48.20%.
- Qwen3-4B obtains 17.70% macro F1 with raw-code fine-tuning and 48.20% with FACET. The reported MulVul comparison is 33.45%.
- On full PrimeVul, which includes non-vulnerable functions and 130 CWE types, FACET reaches 39.77% macro F1 compared with the cited MulVul result of 34.79%.

## Validation limitations

The five-CWE dataset is imbalanced and its classification scores on known vulnerable functions are not whole-code false-positive rates. The full-benchmark FACET result uses one backbone; scores across these settings are not directly comparable. Equivalent performance on NAS firmware binaries or physical devices remains unestablished.

## Defensive research perspective

Structured static-analysis context can assist classification and triage. In deployment, classification scores should not be treated as confirmed vulnerabilities. Measure false positives on benign samples and independently validate findings and fixes.

This commentary summarizes public research and does not independently reproduce experiments or disclose attack procedures.

## References

- [Original paper (arXiv:2612.43345)](https://arxiv.org/abs/2612.43345)
- [Full text v1: Sections IV–VI, Tables I, III and V](https://arxiv.org/html/2612.43345v1)
