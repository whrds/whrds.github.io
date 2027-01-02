---
title: "TrustLens: AI 보안 분석 결과는 실제 수정된 결함에 반응하는가"
description: "패치 전후 비교를 통해 LLM 기반 코드 분석의 검증 신뢰성과 자기 신뢰도 지표의 한계를 살펴봅니다."
date: "2027-01-02"
translation_key: "research-trends-trustlens-2612-43901"
category: "Research Trends"
tags: ["AI 보안 분석","검증 신뢰성","오탐","연구 동향"]
research_kind: "paper"
research_id: "arxiv:2612.43901"
research_source_date: "2026-12-27"
research_verified_on: "2027-01-02"
research_sources: ["https://arxiv.org/abs/2612.43901","https://arxiv.org/html/2612.43901v1"]
---

## 연구 개요

- 논문: *Do LLM Vulnerability Detection Agents Respond to Retrieved Evidence? A Counterfactual Audit with TrustLens*
- 저자: Gaoyuan Du, Nasir U. Eisty, Siwei Cui, Xueping Li
- 공개일: 2026년 12월 27일(UTC) · arXiv 프리프린트 (동료 심사 완료 여부 미확인)
- 원문 확인일: 2027년 1월 2일

AI 분석이 코드에서 실제 수정된 결함을 구분하는지 평가하려면 단순 경고 개수보다 패치 전후의 대응 관계를 확인해야 합니다. TrustLens는 읽기 전용 코드 분석 에이전트에 대해 이 문제를 조사한 연구입니다.

## 평가 결과

저자는 C/C++ JitVul의 544개 패치 전후 쌍을 포함하는 평가에서 총 14개 모델을 조사했습니다. 제한된 분석 조건에서는 10개 시스템 모두 통계적으로 확인 가능한 반응을 보이지 않았습니다. 확장 조건의 대상 함수 판정에서는 Opus 4.8이 양쪽 판정이 있는 531쌍에서 +0.122의 경고율 차이(95% 쌍별 부트스트랩 구간 +0.07~+0.18)를 보였습니다. 이 차이는 패치 전 경고율에서 패치 후 경고율을 뺀 값이며 정확도나 오탐률 그 자체가 아닙니다. 확장 조건의 대상 함수 평가에서 자기 보고 신뢰도의 AUROC는 0.48~0.59였습니다.

## 검증 한계

분석 범위와 실행 조건이 결과에 영향을 주며, 두 평가 시점의 모델 변경 가능성도 남습니다. 패치 후 다른 위치에서 나온 경고를 모두 오탐이라고 단정할 수 없습니다. 읽기 전용 코드 감사 결과를 NAS 바이너리 또는 실장비 동적 검증에 그대로 일반화할 근거도 부족합니다.

## 방어적 연구 관점

보안 분석 자동화에서는 경고를 그대로 확정하는 대신 실제 근거, 수정된 코드 위치, 검증 상태를 별도로 기록하는 방식이 적절합니다. 수정 전후의 동일 조건 비교와 독립 검증을 병행하고, 모델의 자신감만으로 결과를 승인하지 않는 것이 중요합니다.

이 글은 공개 논문을 해설하며 독립 실험 결과나 공격 재현 절차를 포함하지 않습니다.

## 참고 자료

- [논문 원문 (arXiv:2612.43901)](https://arxiv.org/abs/2612.43901)
- [원문 HTML v1: IV절, 표 III, VII절, 부록 표 S23](https://arxiv.org/html/2612.43901v1)
