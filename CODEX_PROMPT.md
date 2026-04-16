# Codex에게 넘기는 첫 번째 프롬프트

> 이 파일 전체를 복사해서 Codex 입력창에 붙여넣으면 됩니다.

---

## 📌 붙여넣기용 프롬프트

```
CONTEXT.md를 먼저 읽어라. 이 프로젝트의 설계 결정, 법적 제약, 용어 규칙이 담겨 있다.

이 프로젝트는 "네이버 스마트스토어 상품 상위 노출 최적화 공식 제안기"다.
Phase 1 코드가 완성되어 있고, Phase 2 작업을 시작해야 한다.

## Phase 2 작업 목록 (우선순위 순)

### P0: 크롤러 실제 동작 검증
- `src/crawler/naver_crawler.py`를 실행해서 영양제 카테고리 40개 상품 실제 수집
- 수집 결과를 `products_snapshot` 테이블에 저장
- 오류 발생 시 원인 파악 후 수정
- CONTEXT.md의 크롤링 제약(딜레이, 하루 120개 한도)을 반드시 준수

### P1: 크롤링 스케줄러 추가
- APScheduler를 사용해서 매일 새벽 3:00 AM에 `crawl_all_categories()` 자동 실행
- `src/scheduler.py` 파일 신규 생성
- 실행 결과를 `crawl_logs` 테이블에 기록

### P2: IOS 가중치 실증 보정
- `products_snapshot` 데이터가 쌓이면 상위 10개 vs 하위 10개 상품의 특성 비교
- `src/engine/weight_optimizer.py` 신규 생성
- 상위 상품들의 공통 패턴을 분석해서 `config.py`의 `IOS_WEIGHTS` 보정 제안

### P3: Streamlit UI 강화
- `src/app.py`에 다음 기능 추가:
  1. 크롤링 현황 대시보드 (마지막 수집일, 수집 상품 수, 카테고리별 현황)
  2. 순위 트렌드 차트 (특정 상품의 7일/30일 순위 변화)
  3. 경쟁 상품 비교 화면 (내 상품 vs 1위 상품 나란히 비교)

## 코딩 규칙
- 모든 주석과 UI 텍스트는 한국어
- CONTEXT.md의 금지 용어(적합도, 인기도, 신뢰도 등) 절대 사용 금지
- 크롤링 제약 반드시 준수
- 에러 처리 필수
```

---

## 작업 이후 Codex에게 줄 후속 프롬프트들

### 크롤러 완성 후:
```
크롤링 데이터가 DB에 쌓였다. 이제 src/engine/ios_calculator.py의 
get_category_benchmarks() 함수가 실제 데이터를 반환하는지 확인하고,
IOS 계산 시 벤치마크 기반으로 가격경쟁력·카테고리정합 점수가 
올바르게 계산되는지 end-to-end 테스트를 작성해라.
```

### Phase 3 진입 시:
```
Phase 2 완료. Phase 3으로 진입한다.
CONTEXT.md 로드맵 참조.
리포트 생성 기능을 추가해라: 
사용자의 상품 분석 결과를 PDF로 다운로드할 수 있게 만들어라.
reportlab 또는 weasyprint 사용.
```

### Phase 4 상용화 준비 시:
```
Phase 3 완료. Phase 4 상용화 전환 준비.
현재 SQLite + Streamlit 구조를 FastAPI + PostgreSQL + Next.js로 전환한다.
CONTEXT.md의 DB 스키마는 PostgreSQL 호환으로 이미 설계됨.
1단계: FastAPI 백엔드 API 설계 및 엔드포인트 목록 작성
```
