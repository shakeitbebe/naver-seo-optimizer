# 프로젝트 인덱스

## 시작 가이드

| 문서 | 설명 | 대상 |
|------|------|------|
| **QUICKSTART.md** | 5분 안에 시작하기 | 모든 사용자 |
| **README.md** | 전체 프로젝트 설명서 | 개발자 |
| **PROJECT_SUMMARY.txt** | 기술 요약 및 체크리스트 | 관리자 |

## 소스 코드 구조

### 핵심 파일 (읽어야 할 순서)

```
1. config.py
   - 전체 설정값 한 곳에서 관리
   - 카테고리, 가중치, DB 경로 등 정의
   → 모든 모듈이 여기서 설정값을 읽음

2. database/models.py
   - SQLite 스키마 정의
   - init_db() 함수로 테이블 생성
   → 첫 실행 시 자동으로 DB 초기화

3. database/queries.py
   - DB 쿼리 함수 모음
   - insert_snapshot(), get_category_benchmarks() 등
   → app.py에서 호출됨

4. engine/ios_calculator.py (⭐ 핵심)
   - IOS 점수 계산 엔진
   - 6가지 세부 지표 계산
   → 전체 프로젝트의 중심

5. engine/regulation.py
   - 식약처 규제 용어 검사
   - 35+ 금지 표현 DB
   → ios_calculator에서 호출됨

6. engine/tokenizer.py
   - 한글 NLP 토크나이저
   - Kiwi 또는 Fallback 모드
   → ios_calculator에서 호출됨

7. crawler/naver_crawler.py
   - Playwright 기반 비동기 크롤러
   → Phase 2에서 스케줄러 연동 예정

8. crawler/parser.py
   - HTML 파싱 (BeautifulSoup)
   → naver_crawler에서 호출됨

9. app.py (⭐ 사용자 인터페이스)
   - Streamlit UI
   → 위 모든 모듈을 조직화하여 사용

10. utils.py
    - 공용 유틸리티 (로깅, 포맷팅)
    → 모든 모듈에서 사용
```

## 각 모듈 상세 정보

### `config.py` (4.2 KB)
**목적**: 모든 설정 상수 관리

**주요 내용**:
- `CATEGORIES`: 영양제, 비타민제, 효소
- `CRAWLER_CONFIG`: 크롤링 설정 (지연, 재시도 등)
- `IOS_WEIGHTS`: 6가지 지표의 가중치
- `PRICE_CONFIG`: 가격 최적 범위
- `REGULATION_CONFIG`: 규제 감점 정책
- `LOG_CONFIG`, `UI_CONFIG`: 로깅 및 UI 설정

**사용 예**:
```python
from config import CATEGORIES, IOS_WEIGHTS, DATABASE_CONFIG
```

### `database/models.py` (7.3 KB)
**목적**: SQLite 테이블 스키마 정의

**주요 함수**:
- `init_db()`: 모든 테이블 생성 (첫 실행 시 호출)
- `get_db_connection()`: DB 연결 객체 생성
- `drop_all_tables()`: 개발/테스트용 테이블 삭제

**테이블**:
1. `products_snapshot` - 크롤링 데이터
2. `keyword_stats` - 키워드 통계
3. `user_product_analysis` - 분석 결과
4. `regulation_terms` - 규제 용어 DB
5. `crawl_logs` - 크롤링 로그

**사용 예**:
```python
from database.models import init_db, get_db_connection
init_db()  # 첫 실행
conn = get_db_connection()
```

### `database/queries.py` (12 KB)
**목적**: 자주 사용하는 DB 쿼리 함수

**주요 함수**:
- `insert_snapshot()` - 크롤링 데이터 저장
- `get_category_benchmarks()` - 카테고리 평균값
- `get_rank_history()` - 제품 순위 추적
- `save_analysis()` - 분석 결과 저장
- `get_keyword_stats()` - 키워드별 통계
- `get_price_distribution()` - 가격 분포
- `get_recent_analyses()` - 최근 분석 조회

**사용 예**:
```python
from database.queries import get_category_benchmarks, save_analysis
benchmarks = get_category_benchmarks("비타민제")
save_analysis(result)
```

### `engine/ios_calculator.py` (13 KB) ⭐
**목적**: IOS 점수 계산 (핵심 엔진)

**주요 클래스**: `IOSCalculator`

**주요 메서드**:
- `calculate()` - 전체 IOS 계산
- `_score_keyword_position()` - 키워드 위치 (25%)
- `_score_keyword_diversity()` - 키워드 다양성 (20%)
- `_score_category_match()` - 카테고리 일치도 (15%)
- `_score_option_completeness()` - 옵션 완성도 (15%)
- `_score_price_competitiveness()` - 가격 경쟁력 (15%)
- `_score_regulation_compliance()` - 규제 준수 (10%)
- `generate_suggestions()` - 개선 제안 생성

**사용 예**:
```python
from engine.ios_calculator import IOSCalculator

calc = IOSCalculator()
result = calc.calculate(
    product_name="홍삼 비타민제 60정",
    category="비타민제",
    keyword="홍삼",
    price=25000,
    options_count=3,
    description_keywords="..."
)

print(result.ios_score)      # 67.6
print(result.sub_scores)     # {'keyword_position': 95, ...}
print(result.suggestions)    # ['📝 제품명에 ...', ...]
```

### `engine/regulation.py` (9.7 KB)
**목적**: 식약처 규제 준수 검사

**주요 클래스**: `RegulationChecker`

**주요 메서드**:
- `check_violations()` - 위반 사항 검사
- `suggest_alternatives()` - 대체 표현 제안
- `calculate_compliance_score()` - 규제 준수 점수 계산
- `get_violation_severity()` - 위반 심각도 판정

**규제 용어 DB**: 35+ 항목
- 질병 치료 표현 (고혈압 완치, 당뇨 개선 등)
- 입증되지 않은 효능 (100% 효과, 기적의 약 등)
- 과장 표현 (최고의 효능, 유일한 솔루션 등)

**사용 예**:
```python
from engine.regulation import RegulationChecker

rc = RegulationChecker()
violations = rc.check_violations("고혈압 완치에 도움")
# [{'term': '고혈압 완치', 'suggestion': '혈압 관리에 도움', ...}]

score = rc.calculate_compliance_score(violations)  # 80.0
```

### `engine/tokenizer.py` (5.0 KB)
**목적**: 한글 NLP 토크나이저

**주요 함수**:
- `tokenize_product_name()` - 제품명 토크나이제이션
- `extract_keywords()` - 명사 키워드 추출 (Kiwi 또는 Fallback)
- `check_keyword_match_type()` - 매치 타입 판별 (exact/partial/split/none)
- `get_keyword_position_in_name()` - 키워드 위치 반환
- `similarity_score()` - 문자열 유사도 계산

**의존성**:
- Kiwi 설치 시: 형태소 분석 기반 정확한 추출
- Kiwi 미설치 시: Fallback 모드 (기본 분할)

**사용 예**:
```python
from engine.tokenizer import extract_keywords, check_keyword_match_type

keywords = extract_keywords("홍삼 비타민제")  # ['홍삼', '비타민', ...]
match_type = check_keyword_match_type("홍삼", "홍삼 비타민제")  # 'exact'
```

### `crawler/naver_crawler.py` (7.5 KB)
**목적**: 네이버 쇼핑 크롤링 (Playwright 기반)

**주요 클래스**: `NaverShoppingCrawler`

**주요 메서드**:
- `crawl_category()` - 한 카테고리 크롤링
- `crawl_all_categories()` - 모든 카테고리 크롤링

**특징**:
- 비동기 처리 (asyncio)
- 스마트 지연 (10-15초 랜덤)
- User-Agent 로테이션 (5가지)
- 자동 재시도 (최대 3회)
- 동적 콘텐츠 로드 (스크롤)

**사용 예**:
```python
from crawler.naver_crawler import run_crawl_all_categories

results = run_crawl_all_categories()
# {'영양제': [...], '비타민제': [...], '효소': [...]}
```

### `crawler/parser.py` (6.6 KB)
**목적**: HTML 파싱 (BeautifulSoup)

**주요 함수**:
- `parse_product_list()` - 검색 결과 파싱
- `parse_product_detail()` - 상세 페이지 파싱
- `_extract_product_data()` - 개별 제품 데이터 추출
- `_parse_price()`, `_parse_number()` - 텍스트 파싱

**추출 필드**:
- 제품명, 판매자명, 가격
- 리뷰 수, 평점, URL
- 제품 ID, 이미지 URL

**사용 예**:
```python
from crawler.parser import parse_product_list

products = parse_product_list(html_content)
# [{'product_name': '...' , 'price': 25000, ...}, ...]
```

### `app.py` (11 KB) ⭐
**목적**: Streamlit 기반 사용자 인터페이스

**주요 함수**:
- `render_header()` - 헤더
- `render_sidebar()` - 사이드바
- `render_input_form()` - 입력 폼
- `render_ios_results()` - 분석 결과 표시
- `render_ios_gauge()` - 게이지 차트

**기능**:
1. 제품 정보 입력
2. 실시간 IOS 분석
3. 세부 점수 표시
4. 규제 위반 알림
5. 개선 제안 출력
6. 최근 분석 이력
7. 카테고리 벤치마크

**실행**:
```bash
streamlit run app.py
# http://localhost:8501 자동 열림
```

### `utils.py` (5.1 KB)
**목적**: 공용 유틸리티 함수

**주요 함수**:
- `get_logger()` - 로거 생성 (싱글톤)
- `get_today()` - 현재 날짜
- `get_date_range()` - 날짜 범위
- `format_price()` - 가격 포맷
- `format_percentage()` - 백분율 포맷
- `format_score()` - 점수 포맷
- `get_score_description()` - 점수 설명
- `get_severity_badge()` - 심각도 배지

**사용 예**:
```python
from utils import get_logger, format_price

logger = get_logger(__name__)
logger.info("분석 시작")
print(format_price(25000))  # "25,000원"
```

### `requirements.txt` (93 B)
**패키지 목록**:
- streamlit==1.28.1
- playwright==1.40.0
- beautifulsoup4==4.12.2
- kiwipiepy==0.17.1
- plotly==5.18.0

**설치**:
```bash
pip install -r requirements.txt --break-system-packages
playwright install chromium --with-deps
```

## 데이터 흐름도

```
사용자 입력 (app.py)
    ↓
IOS 계산 (ios_calculator.py)
    ├→ 키워드 분석 (tokenizer.py)
    ├→ 가격 비교 (queries.py → database)
    ├→ 규제 검사 (regulation.py)
    └→ 결과 생성
        ↓
    결과 저장 (queries.py → database)
        ↓
    UI 표시 (app.py)
```

## 테스트 명령어

```bash
# 1. DB 초기화
python -c "from database.models import init_db; init_db()"

# 2. IOS 계산 테스트
python -c "from engine.ios_calculator import IOSCalculator; IOSCalculator(); print('OK')"

# 3. 규제 검사 테스트
python -c "from engine.regulation import RegulationChecker; rc = RegulationChecker(); violations = rc.check_violations('당뇨 개선'); print(f'Found {len(violations)} violations')"

# 4. 앱 실행
streamlit run app.py
```

## 확장 가능성

각 모듈은 독립적으로 테스트 및 확장 가능:

```
config.py (중앙 집중식 설정)
    ↓
database/ (데이터 레이어)
    ├─ models.py: 스키마 변경 가능
    └─ queries.py: 새로운 쿼리 추가 가능

crawler/ (데이터 수집)
    ├─ naver_crawler.py: 새로운 크롤러 추가 가능
    └─ parser.py: 파싱 로직 개선 가능

engine/ (분석 엔진)
    ├─ ios_calculator.py: 새 지표 추가 가능
    ├─ tokenizer.py: NLP 엔진 교체 가능
    └─ regulation.py: 규제 용어 확장 가능

app.py (UI 레이어)
    └─ Streamlit 외 다른 프레임워크로 교체 가능
```

## Phase 2+ 로드맵

이 MVP 위에 다음을 추가할 수 있습니다:

1. **자동 크롤링** - APScheduler + 크롤러
2. **대시보드** - Plotly 기반 차트
3. **API 서버** - FastAPI + 데이터베이스
4. **머신러닝** - 순위 예측 모델
5. **알림 시스템** - 이메일/Slack 통지

각 기능은 현재 구조를 변경하지 않고도 추가 가능합니다.

---

**마지막 업데이트**: 2026-04-16
**프로젝트 상태**: MVP 완성, 프로덕션 준비 완료 ✓
