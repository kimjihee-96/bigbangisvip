# 재배 계획을 작성하고 다시 찾는 과정

[최종 사이트](https://kimjihee-96.github.io/bigbangisvip/) · [테스트 기록](../README.md) · [대표 화면](demo.md) · [최종 점검표](checklist.md)

2026년 12월 21일에 각 버전을 브라우저에서 실행해 촬영한 화면입니다. 첫 비교에서는 두 버전에 공통으로 있는 토마토, 12개월, 생산비 높음을 사용했습니다. 재배 지역은 이후에 추가된 항목입니다.

## 1. 중간고사 이후 · 2단계에서 멈추던 문제

이전에는 ‘설정 내용 확인하기’를 눌러도 아래 왼쪽 화면에 머물렀습니다. HTML에서 이전 버튼의 ID는 option-pre였지만 스크립트는 option-prev를 찾았습니다. 이 버튼에 클릭 동작을 연결할 때 오류가 나서 다음 버튼도 동작하지 않았습니다. 두 이름을 맞춘 뒤에는 ‘내용 확인하기’를 누르면 오른쪽처럼 입력 조건이 요약됩니다.

| 중간 버전 · 2단계에서 멈춤 | 기말 버전 · 3단계 요약 |
| --- | --- |
| ![이전 버전에서 다음 버튼을 누른 직후](images/midterm.png) | ![기말 버전에서 군산 토마토 조건을 확인하는 화면](images/summary.png) |

[이전 HTML](https://github.com/kimjihee-96/bigbangisvip/blob/2b468f5/index.html#L191-L195) · [이전 스크립트](https://github.com/kimjihee-96/bigbangisvip/blob/2b468f5/script.js#L209-L226) · [수정 후 버튼 연결](https://github.com/kimjihee-96/bigbangisvip/blob/ff29f6b/script.js#L322-L333)

## 2. 14주차 · 같은 작물을 지역으로 구별하기

군산과 부안의 토마토 계획은 기간과 생산비가 같습니다. 카드에 지역을 붙여 두 상세 창을 번갈아 열지 않아도 원하는 계획을 선택할 수 있습니다.

수정 전에는 작물 이름과 조건이 같은 두 카드가 보였습니다.

![토마토 두 건의 지역을 구별하기 어려웠던 목록](images/old-cards.png)

수정 후에는 토마토 옆에 부안과 군산이 각각 표시됩니다.

![부안과 군산이 작물명 옆에 표시된 두 카드](images/cards.png)

[14주차 개선 기록](https://github.com/kimjihee-96/bigbangisvip/blob/cfa4a76/README.md#14주차-사용성-개선) · [변경 파일](https://github.com/kimjihee-96/bigbangisvip/compare/2a5ad37...cfa4a76)

## 3. 14주차 이후 · 첫 화면과 저장 완료 화면

기존 첫 화면은 영문 문구가 앞에 나오고 대상 사용자는 아래쪽 설명에서 확인해야 했습니다. 기말에는 ‘청년 농부를 위한 재배 계획’을 먼저 보여주고, 녹색 배경에서 시작 버튼을 쉽게 찾도록 밝기를 조정했습니다. 저장 장소와 수익 계산 범위도 시작 버튼 아래에 표시했습니다.

| 14주차 | 기말 |
| --- | --- |
| ![변경 전 첫 화면](images/old-start.png) | ![청년 농부와 시작 버튼을 강조한 첫 화면](images/start.png) |
| ![작물과 지역만 표시한 저장 완료 화면](images/old-result.png) | ![재배 기간과 생산비를 추가한 완료 화면](images/result.png) |

이제 저장 직후에 ‘토마토 · 군산’과 ‘12개월 재배 · 생산비 높음’을 함께 읽을 수 있습니다. 조건이 맞는지 확인하기 위해 목록을 다시 열 필요가 없습니다.

## 4. 14주차 이후 · 중복 안내에서 바로 확인하기

기존 링크는 전체 목록으로만 이동해서 같은 작물의 다른 지역 카드와 다시 구분해야 했습니다. 기말에는 중복으로 판정한 계획의 ID로 해당 카드를 찾아 상태에 맞는 필터를 선택하고 상세 창을 엽니다.

| 14주차 · 목록으로 이동 | 기말 · 같은 계획 바로 보기 |
| --- | --- |
| ![이전 중복 안내](images/old-duplicate.png) | ![같은 계획 바로 보기가 있는 중복 안내](images/duplicate.png) |
| 저장된 군산 계획을 열었을 때 | 취소된 군산 계획을 열었을 때 |
| ![저장된 군산 계획](images/duplicate-open.png) | ![취소된 군산 계획](images/cancelled-open.png) |

기존 두 건을 그대로 두고 지역을 전주로 수정해 별도 계획도 저장했습니다. ‘취소됨’에 카드가 없을 때 [전체 목록으로 돌아가기 전](images/empty.png)과 [돌아간 뒤](images/all.png)도 비교했습니다. 목록 필터만 바뀌고 완료 화면은 유지됩니다.

[기말 변경 코드](https://github.com/kimjihee-96/bigbangisvip/commit/ff29f6b) · [14주차에서 기말까지의 차이](https://github.com/kimjihee-96/bigbangisvip/compare/cfa4a76...ff29f6b)
