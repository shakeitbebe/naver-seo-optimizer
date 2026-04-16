const { Document, Packer, Paragraph, Table, TableRow, TableCell, TextRun, PageBreak, UnorderedList, ListItem, BorderStyle, ShadingType, WidthType, AlignmentType, VerticalAlign, LevelFormat } = require('docx');
const fs = require('fs');
const path = require('path');

// Define constants
const A4_CONTENT_WIDTH = 9026; // DXA
const TABLE_COLUMN_WIDTH = Math.floor(A4_CONTENT_WIDTH / 5);

// Helper functions
function createHeading(text, level) {
  const headingSizes = { 1: 28, 2: 24, 3: 20, 4: 18 };
  return new Paragraph({
    text,
    style: `Heading${level}`,
    spacing: { before: level === 1 ? 200 : 100, after: 100 },
    numPr: undefined,
    run: new TextRun({ bold: true, size: headingSizes[level] * 2 }),
  });
}

function createNormalParagraph(text, spacing = { before: 0, after: 60 }) {
  return new Paragraph({
    text,
    spacing,
    alignment: AlignmentType.LEFT,
  });
}

function createCenteredParagraph(text, bold = false, size = 22) {
  return new Paragraph({
    text,
    alignment: AlignmentType.CENTER,
    spacing: { after: 100 },
    run: new TextRun({ bold, size: size * 2 }),
  });
}

function createBulletList(items) {
  return items.map(item =>
    new Paragraph({
      text: item,
      spacing: { after: 60 },
      bullet: { level: 0 },
    })
  );
}

function createTableCell(text, width = TABLE_COLUMN_WIDTH, bold = false, center = false, shading = null) {
  const cell = new TableCell({
    children: [
      new Paragraph({
        text,
        run: new TextRun({ bold, size: 20 }),
        alignment: center ? AlignmentType.CENTER : AlignmentType.LEFT,
      }),
    ],
    width: { size: width, type: WidthType.DXA },
    shading: shading ? { fill: shading, type: ShadingType.CLEAR } : undefined,
    verticalAlign: VerticalAlign.CENTER,
  });
  return cell;
}

function createTableRow(cells) {
  return new TableRow({
    children: cells,
    height: { value: 400, rule: 'auto' },
  });
}

function createSimpleTable(data, columnWidths = null) {
  const widths = columnWidths || Array(data[0].length).fill(Math.floor(A4_CONTENT_WIDTH / data[0].length));
  const headerCells = data[0].map((cell, idx) => createTableCell(cell, widths[idx], true, true, 'D3D3D3'));
  const bodyRows = data.slice(1).map(row =>
    createTableRow(row.map((cell, idx) => createTableCell(cell, widths[idx], false, false)))
  );

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [createTableRow(headerCells), ...bodyRows],
  });
}

// Document generation
const doc = new Document({
  sections: [
    {
      children: [
        // ==================== COVER PAGE ====================
        new Paragraph({ text: '' }),
        new Paragraph({ text: '' }),
        new Paragraph({ text: '' }),
        createCenteredParagraph('CONFIDENTIAL', true, 14),
        new Paragraph({ text: '' }),
        new Paragraph({ text: '' }),
        createCenteredParagraph('네이버 스마트스토어 상품 상위 노출 최적화 공식 제안기', true, 28),
        new Paragraph({ text: '' }),
        createCenteredParagraph('DB 스키마 설계서', true, 26),
        new Paragraph({ text: '' }),
        new Paragraph({ text: '' }),
        createCenteredParagraph('v1.0', false, 20),
        new Paragraph({ text: '' }),
        new Paragraph({ text: '' }),
        new Paragraph({ text: '' }),
        new Paragraph({ text: '' }),
        createCenteredParagraph('Document Information', false, 16),
        new Paragraph({ text: '' }),
        createNormalParagraph('버전: v1.0'),
        createNormalParagraph('작성일: 2026년 4월 16일'),
        createNormalParagraph('팀: 네이버 TF팀'),
        createNormalParagraph('기술 스택: Python + Playwright + SQLite (MVP Phase 1-3) → PostgreSQL (Phase 4)'),
        createNormalParagraph('분류: Internal Use Only - 기밀문서'),
        new Paragraph({ text: '', spacing: { after: 200 } }),

        // ==================== TABLE OF CONTENTS ====================
        new Paragraph({
          text: 'Table of Contents',
          spacing: { before: 100, after: 200 },
          run: new TextRun({ bold: true, size: 24 })
        }),
        ...createBulletList([
          '1. 설계 원칙 및 규칙',
          '2. ERD 개요 및 테이블 관계',
          '3. 테이블 상세 명세',
          '4. 인덱스 전략',
          '5. 주요 쿼리 패턴',
          '6. SQLite → PostgreSQL 마이그레이션 플랜',
          '7. 데이터 보존 및 아카이빙 정책',
        ]),
        new Paragraph({ children: [new PageBreak()] }),

        // ==================== SECTION 1: 설계 원칙 및 규칙 ====================
        createHeading('1. 설계 원칙 및 규칙', 1),

        createHeading('1.1 명명 규칙 (Naming Convention)', 2),
        ...createBulletList([
          '테이블 명: snake_case, 영문 소문자 (예: products_snapshot)',
          '컬럼 명: snake_case, 의미 있는 영문 (예: snapshot_date, review_count)',
          '한글 주석: 컬럼의 비즈니스 의미 명시 (예: -- 수집일)',
          '인덱스명: idx_{table}_{column1}_{column2} (예: idx_snapshot_date_cat)',
        ]),

        createHeading('1.2 데이터 타입 규칙', 2),
        ...createBulletList([
          'INTEGER: 정수값 (가격, 카운트, 등급 코드)',
          'REAL: 실수값 (평점 0.0~5.0, 점수 0.0~100.0)',
          'TEXT: 문자열 (상품명, 매장명, JSON 데이터)',
          'DATE: YYYY-MM-DD 형식 (수집일, 분석일)',
          'TIMESTAMP: YYYY-MM-DD HH:MM:SS (자동 로깅)',
        ]),

        createHeading('1.3 제약 조건 및 기본값', 2),
        ...createBulletList([
          'NOT NULL: 필수 데이터 필드',
          'DEFAULT: 기본값 (CURRENT_TIMESTAMP, 0, FALSE)',
          'UNIQUE: 중복 방지 (keyword+category+date 조합)',
          'PRIMARY KEY: 자동증분 (id AUTOINCREMENT)',
          'FOREIGN KEY: 향후 정규화 단계에서 추가',
        ]),

        createHeading('1.4 마이그레이션 전략', 2),
        ...createBulletList([
          'Phase 1-3 (MVP): SQLite 사용 - 개발 속도 우선',
          'Phase 4 (확장): PostgreSQL 전환 - 동시성, 트랜잭션 강화',
          '스키마 호환성: 자료형, 제약조건은 PostgreSQL로 유지',
          'ETL 프로세스: 마이그레이션 스크립트 작성 (pg_dump 활용)',
        ]),
        new Paragraph({ children: [new PageBreak()] }),

        // ==================== SECTION 2: ERD 개요 ====================
        createHeading('2. ERD 개요 및 테이블 관계', 1),

        createHeading('2.1 엔티티-관계 다이어그램 (Text-based)', 2),
        createNormalParagraph('', { before: 100, after: 100 }),
        createNormalParagraph('┌─────────────────────────────────────────────────────────────┐', { before: 0, after: 40 }),
        createNormalParagraph('│  products_snapshot (일일 순위 스냅샷)                          │', { before: 0, after: 40 }),
        createNormalParagraph('├─ id (PK)                                                   │', { before: 0, after: 40 }),
        createNormalParagraph('├─ snapshot_date, category, rank_position                    │', { before: 0, after: 40 }),
        createNormalParagraph('├─ product_name, store_name, price, rating, review_count    │', { before: 0, after: 40 }),
        createNormalParagraph('└─ 인덱스: idx_snapshot_date_cat, idx_snapshot_rank           │', { before: 0, after: 100 }),
        createNormalParagraph('            ↓ (관계: category + product_name으로 조인)       │', { before: 0, after: 100 }),
        createNormalParagraph('┌─────────────────────────────────────────────────────────────┐', { before: 0, after: 40 }),
        createNormalParagraph('│  keyword_stats (키워드 통계)                                │', { before: 0, after: 40 }),
        createNormalParagraph('├─ id (PK)                                                   │', { before: 0, after: 40 }),
        createNormalParagraph('├─ keyword, category, stat_date                              │', { before: 0, after: 40 }),
        createNormalParagraph('├─ search_volume_pc, search_volume_mobile, competition_rate  │', { before: 0, after: 40 }),
        createNormalParagraph('└─ 인덱스: idx_keyword_date (UNIQUE)                          │', { before: 0, after: 100 }),
        createNormalParagraph('            ↓ (관계: keyword 매칭 분석)                       │', { before: 0, after: 100 }),
        createNormalParagraph('┌─────────────────────────────────────────────────────────────┐', { before: 0, after: 40 }),
        createNormalParagraph('│  user_product_analysis (사용자 분석 이력)                    │', { before: 0, after: 40 }),
        createNormalParagraph('├─ id (PK)                                                   │', { before: 0, after: 40 }),
        createNormalParagraph('├─ product_name, category, target_keyword                    │', { before: 0, after: 40 }),
        createNormalParagraph('├─ ios_total, ios_keyword_position, ios_keyword_diversity... │', { before: 0, after: 40 }),
        createNormalParagraph('├─ suggestions (JSON), benchmark_avg_score, estimated_rank   │', { before: 0, after: 40 }),
        createNormalParagraph('└─ 인덱스: idx_analysis_date, idx_analysis_category          │', { before: 0, after: 100 }),
        createNormalParagraph('            ↓                            ↓                     │', { before: 0, after: 100 }),
        createNormalParagraph('┌──────────────────────┐  ┌──────────────────────────────────┐', { before: 0, after: 40 }),
        createNormalParagraph('│  regulation_terms    │  │  crawl_logs (크롤링 로그)        │', { before: 0, after: 40 }),
        createNormalParagraph('│  (규제 표현 사전)    │  │  ├─ crawl_date, category        │', { before: 0, after: 40 }),
        createNormalParagraph('├─ term, category     │  │  ├─ status, products_collected  │', { before: 0, after: 40 }),
        createNormalParagraph('├─ severity           │  │  └─ error_log, duration_seconds │', { before: 0, after: 40 }),
        createNormalParagraph('└─ alternative...    └──────────────────────────────────────┘', { before: 0, after: 100 }),

        createHeading('2.2 테이블 간 관계 설명', 2),
        ...createBulletList([
          'products_snapshot ↔ keyword_stats: category + product_name 토큰을 이용한 키워드 매칭',
          'keyword_stats ↔ user_product_analysis: target_keyword로 조인, 검색량/경쟁도 벤치마킹',
          'regulation_terms: category별 규제 용어 참조, user_product_analysis의 ios_regulation_compliance 점수 계산에 활용',
          'crawl_logs: products_snapshot 수집 과정 로깅, 실패/재시도 추적',
        ]),
        new Paragraph({ children: [new PageBreak()] }),

        // ==================== SECTION 3: 테이블 상세 명세 ====================
        createHeading('3. 테이블 상세 명세', 1),

        createHeading('3.1 products_snapshot (일일 순위 스냅샷)', 2),
        createNormalParagraph('매일 크롤링한 상위 40개 상품의 스냅샷을 저장. 시계열 분석, 순위 변화 추적에 활용.', { before: 0, after: 120 }),
        createSimpleTable([
          ['컬럼명', '데이터타입', '제약조건', '설명'],
          ['id', 'INTEGER', 'PK, AUTOINCREMENT', '레코드 고유 ID'],
          ['snapshot_date', 'DATE', 'NOT NULL', '수집 일자 (YYYY-MM-DD)'],
          ['category', 'TEXT', 'NOT NULL', '상품 카테고리: nutritional_supplement, vitamin, enzyme'],
          ['rank_position', 'INTEGER', 'NOT NULL', '순위 위치 (1~40)'],
          ['product_name', 'TEXT', 'NOT NULL', '상품명 원본'],
          ['product_name_tokens', 'TEXT', '', 'JSON array - KoNLPy/KiwiPiePy 형태소 분석 결과'],
          ['store_name', 'TEXT', '', '판매 스토어명'],
          ['store_grade', 'TEXT', '', '스토어 등급: 새싹, 씨앗, 파워, 빅파워, 프리미엄'],
          ['price', 'INTEGER', '', '판매가 (원)'],
          ['review_count', 'INTEGER', '', '리뷰 수'],
          ['purchase_count', 'INTEGER', '', '구매건수 (표시된 경우)'],
          ['rating', 'REAL', '', '평점 (0.0~5.0)'],
          ['delivery_type', 'TEXT', '', '배송 유형: 로켓배송, 일반배송, 오늘출발'],
          ['option_count', 'INTEGER', '', '선택 옵션 수'],
          ['category_path', 'TEXT', '', '전체 카테고리 경로 (대분류 > 중분류 > 소분류)'],
          ['has_free_shipping', 'BOOLEAN', 'DEFAULT 0', '무료배송 여부'],
          ['image_count', 'INTEGER', '', '상품 이미지 개수'],
          ['created_at', 'TIMESTAMP', 'DEFAULT CURRENT_TIMESTAMP', '레코드 생성 시간'],
        ], [1200, 1200, 1800, 3826]),

        createNormalParagraph('인덱스:', { before: 120, after: 60 }),
        ...createBulletList([
          'idx_snapshot_date_cat ON (snapshot_date, category) - 일자+카테고리 기반 조회 최적화',
          'idx_snapshot_rank ON (snapshot_date, category, rank_position) - 순위 추적 쿼리 최적화',
        ]),
        new Paragraph({ children: [new PageBreak()] }),

        createHeading('3.2 keyword_stats (키워드 통계)', 2),
        createNormalParagraph('네이버 검색 데이터 기반 키워드별 통계. 검색량, 경쟁도, 평균 가격 제공.', { before: 0, after: 120 }),
        createSimpleTable([
          ['컬럼명', '데이터타입', '제약조건', '설명'],
          ['id', 'INTEGER', 'PK, AUTOINCREMENT', '레코드 고유 ID'],
          ['keyword', 'TEXT', 'NOT NULL', '검색 키워드'],
          ['category', 'TEXT', 'NOT NULL', '카테고리: nutritional_supplement, vitamin, enzyme'],
          ['stat_date', 'DATE', 'NOT NULL', '통계 기준일 (YYYY-MM-DD)'],
          ['search_volume_pc', 'INTEGER', '', 'PC 검색량 (월 기준)'],
          ['search_volume_mobile', 'INTEGER', '', '모바일 검색량 (월 기준)'],
          ['search_volume_total', 'INTEGER', '', '총 검색량 (PC + 모바일)'],
          ['click_rate', 'REAL', '', '클릭률 (0.0~100.0)'],
          ['competition_rate', 'REAL', '', '경쟁률 (0.0~100.0)'],
          ['avg_price', 'INTEGER', '', '해당 키워드 평균 판매가 (원)'],
          ['product_count', 'INTEGER', '', '해당 키워드 등록 상품 수'],
          ['source', 'TEXT', 'DEFAULT naver_insight', '데이터 출처 (naver_insight, naver_ads)'],
          ['created_at', 'TIMESTAMP', 'DEFAULT CURRENT_TIMESTAMP', '레코드 생성 시간'],
        ], [1200, 1200, 1800, 3826]),

        createNormalParagraph('인덱스:', { before: 120, after: 60 }),
        ...createBulletList([
          'idx_keyword_date (UNIQUE) ON (keyword, category, stat_date) - 중복 방지, 조회 최적화',
        ]),
        new Paragraph({ children: [new PageBreak()] }),

        createHeading('3.3 user_product_analysis (사용자 상품 분석 이력)', 2),
        createNormalParagraph('사용자가 제안기에서 분석한 상품의 IOS(즉시 최적화 점수) 결과와 제안사항 저장.', { before: 0, after: 120 }),
        createSimpleTable([
          ['컬럼명', '데이터타입', '제약조건', '설명'],
          ['id', 'INTEGER', 'PK, AUTOINCREMENT', '분석 레코드 고유 ID'],
          ['analysis_date', 'TIMESTAMP', 'DEFAULT CURRENT_TIMESTAMP', '분석 실행 시간'],
          ['product_name', 'TEXT', 'NOT NULL', '사용자 입력 상품명'],
          ['category', 'TEXT', 'NOT NULL', '카테고리 선택'],
          ['target_keyword', 'TEXT', 'NOT NULL', '타겟 검색 키워드'],
          ['ios_total', 'REAL', '', 'IOS 총 점수 (0~100)'],
          ['ios_keyword_position', 'REAL', '', '키워드 위치 점수 (배점 25%)'],
          ['ios_keyword_diversity', 'REAL', '', '키워드 다양성 점수 (배점 20%)'],
          ['ios_category_match', 'REAL', '', '카테고리 정합도 점수 (배점 15%)'],
          ['ios_option_completeness', 'REAL', '', '옵션 충실도 점수 (배점 15%)'],
          ['ios_price_competitiveness', 'REAL', '', '가격 경쟁력 점수 (배점 15%)'],
          ['ios_regulation_compliance', 'REAL', '', '규제 준수 점수 (배점 10%)'],
          ['suggestions', 'TEXT', '', 'JSON array - 개선 제안 목록'],
          ['input_data', 'TEXT', '', 'JSON object - 사용자 입력값 전체 저장'],
          ['benchmark_avg_score', 'REAL', '', '해당 카테고리 1페이지 평균 IOS'],
          ['estimated_rank_range', 'TEXT', '', '예상 순위 범위 (예: "15~25")'],
        ], [1100, 1100, 1500, 4226]),

        createNormalParagraph('인덱스:', { before: 120, after: 60 }),
        ...createBulletList([
          'idx_analysis_date ON (analysis_date) - 최근 분석 조회 최적화',
          'idx_analysis_category ON (category, target_keyword) - 카테고리별 분석 기록 조회',
        ]),
        new Paragraph({ children: [new PageBreak()] }),

        createHeading('3.4 regulation_terms (규제 표현 사전)', 2),
        createNormalParagraph('건강기능식품 관련 규제 표현 및 대체 표현 제안. 라벨링 규정 준수 검증에 활용.', { before: 0, after: 120 }),
        createSimpleTable([
          ['컬럼명', '데이터타입', '제약조건', '설명'],
          ['id', 'INTEGER', 'PK, AUTOINCREMENT', '레코드 고유 ID'],
          ['term', 'TEXT', 'NOT NULL', '규제 표현 또는 금지 표현'],
          ['category', 'TEXT', 'NOT NULL', '적용 카테고리'],
          ['severity', 'TEXT', '', '심각도: high, medium, low'],
          ['alternative_suggestion', 'TEXT', '', '대체 표현 제안'],
          ['created_at', 'TIMESTAMP', 'DEFAULT CURRENT_TIMESTAMP', '레코드 생성 시간'],
        ], [1200, 1200, 1300, 4126]),
        new Paragraph({ children: [new PageBreak()] }),

        createHeading('3.5 crawl_logs (크롤링 로그)', 2),
        createNormalParagraph('매일 크롤링 작업의 실행 결과 및 메타데이터 기록. 모니터링, 디버깅에 활용.', { before: 0, after: 120 }),
        createSimpleTable([
          ['컬럼명', '데이터타입', '제약조건', '설명'],
          ['id', 'INTEGER', 'PK, AUTOINCREMENT', '로그 레코드 ID'],
          ['crawl_date', 'DATE', 'NOT NULL', '크롤링 실행일'],
          ['category', 'TEXT', 'NOT NULL', '크롤링 대상 카테고리'],
          ['status', 'TEXT', '', '상태: success, failure, partial'],
          ['products_collected', 'INTEGER', '', '수집한 상품 개수'],
          ['error_log', 'TEXT', '', '에러 메시지 (존재시)'],
          ['duration_seconds', 'INTEGER', '', '크롤링 소요 시간 (초)'],
          ['created_at', 'TIMESTAMP', 'DEFAULT CURRENT_TIMESTAMP', '로그 생성 시간'],
        ], [1100, 1200, 1200, 4426]),
        new Paragraph({ children: [new PageBreak()] }),

        // ==================== SECTION 4: 인덱스 전략 ====================
        createHeading('4. 인덱스 전략', 1),

        createHeading('4.1 인덱스 목적 및 쿼리 패턴', 2),
        createNormalParagraph('', { before: 0, after: 100 }),

        createNormalParagraph('인덱스 1: idx_snapshot_date_cat', { before: 100, after: 60 }, true),
        ...createBulletList([
          '대상: products_snapshot (snapshot_date, category)',
          '목적: 특정 날짜-카테고리 조합의 상품 데이터 빠른 조회',
          '쿼리 패턴: SELECT * FROM products_snapshot WHERE snapshot_date = ? AND category = ?',
          '성능 효과: B-Tree 인덱스, O(log N) 조회 시간',
        ]),

        createNormalParagraph('인덱스 2: idx_snapshot_rank', { before: 100, after: 60 }, true),
        ...createBulletList([
          '대상: products_snapshot (snapshot_date, category, rank_position)',
          '목적: 순위 변화 추적, 범위 조회 (상위 10개, 10~20위 등)',
          '쿼리 패턴: SELECT * FROM products_snapshot WHERE snapshot_date = ? AND category = ? AND rank_position BETWEEN ? AND ?',
          '성능 효과: 복합 인덱스, 범위 스캔 최적화',
        ]),

        createNormalParagraph('인덱스 3: idx_keyword_date (UNIQUE)', { before: 100, after: 60 }, true),
        ...createBulletList([
          '대상: keyword_stats (keyword, category, stat_date)',
          '목적: 중복 방지, 키워드-카테고리-날짜 조합의 유니크성 보장',
          '쿼리 패턴: SELECT * FROM keyword_stats WHERE keyword = ? AND category = ? AND stat_date = ?',
          '성능 효과: UNIQUE 제약으로 데이터 무결성 강화, 삽입 시 중복 체크 자동화',
        ]),

        createNormalParagraph('인덱스 4: idx_analysis_date', { before: 100, after: 60 }, true),
        ...createBulletList([
          '대상: user_product_analysis (analysis_date)',
          '목적: 최근 분석 기록 조회, 사용자 분석 히스토리 페이지네이션',
          '쿼리 패턴: SELECT * FROM user_product_analysis ORDER BY analysis_date DESC LIMIT 20',
          '성능 효과: 정렬/제한 연산 최적화, 대시보드 로딩 성능 향상',
        ]),

        createNormalParagraph('인덱스 5: idx_analysis_category', { before: 100, after: 60 }, true),
        ...createBulletList([
          '대상: user_product_analysis (category, target_keyword)',
          '목적: 카테고리별-키워드별 분석 결과 통계, 벤치마킹',
          '쿼리 패턴: SELECT AVG(ios_total) FROM user_product_analysis WHERE category = ? AND target_keyword = ?',
          '성능 효과: GROUP BY 연산 최적화, 벤치마크 점수 집계 고속화',
        ]),

        createHeading('4.2 인덱스 유지보수 전략', 2),
        ...createBulletList([
          '정기적 ANALYZE: SQLite는 주 1회 ANALYZE 실행 (통계 업데이트)',
          'PostgreSQL 전환 후: VACUUM, ANALYZE 자동화 (pg_agent 또는 cron)',
          '인덱스 모니터링: 느린 쿼리 로그 분석, 미사용 인덱스 제거',
          '캐시 전략: 자주 조회되는 범위(상위 10개)에 대해 메모리 캐시 고려',
        ]),
        new Paragraph({ children: [new PageBreak()] }),

        // ==================== SECTION 5: 주요 쿼리 패턴 ====================
        createHeading('5. 주요 쿼리 패턴 (Top 10)', 1),

        createNormalParagraph('쿼리 1: 오늘의 상위 10개 상품 조회 (카테고리별)', { before: 100, after: 60 }, true),
        createNormalParagraph('SELECT * FROM products_snapshot WHERE snapshot_date = CURDATE() AND category = ? ORDER BY rank_position ASC LIMIT 10;', { before: 0, after: 100 }),
        createNormalParagraph('설명: 일일 크롤링 완료 후 제안기의 랜딩 화면에 표시되는 상위 상품 조회.', { before: 0, after: 60 }),
        createNormalParagraph('인덱스 활용: idx_snapshot_date_cat, idx_snapshot_rank', { before: 0, after: 120 }),

        createNormalParagraph('쿼리 2: 특정 상품의 순위 추이 조회 (7일 범위)', { before: 100, after: 60 }, true),
        createNormalParagraph('SELECT snapshot_date, rank_position, price, rating FROM products_snapshot WHERE product_name LIKE ? AND category = ? AND snapshot_date >= DATE(CURDATE(), \'-7 days\') ORDER BY snapshot_date;', { before: 0, after: 100 }),
        createNormalParagraph('설명: 사용자가 모니터링 중인 상품의 순위 변화 차트 생성.', { before: 0, after: 60 }),
        createNormalParagraph('인덱스 활용: idx_snapshot_date_cat', { before: 0, after: 120 }),

        createNormalParagraph('쿼리 3: 키워드별 검색량 및 경쟁도 조회', { before: 100, after: 60 }, true),
        createNormalParagraph('SELECT keyword, search_volume_total, competition_rate, avg_price FROM keyword_stats WHERE category = ? AND stat_date = CURDATE() ORDER BY search_volume_total DESC LIMIT 20;', { before: 0, after: 100 }),
        createNormalParagraph('설명: 제안기 대시보드에 표시될 인기 키워드 목록.', { before: 0, after: 60 }),
        createNormalParagraph('인덱스 활용: idx_keyword_date', { before: 0, after: 120 }),

        createNormalParagraph('쿼리 4: 사용자 분석 결과 조회 (최근 10건)', { before: 100, after: 60 }, true),
        createNormalParagraph('SELECT id, product_name, ios_total, estimated_rank_range FROM user_product_analysis ORDER BY analysis_date DESC LIMIT 10;', { before: 0, after: 100 }),
        createNormalParagraph('설명: 사용자 대시보드의 분석 히스토리 표시.', { before: 0, after: 60 }),
        createNormalParagraph('인덱스 활용: idx_analysis_date', { before: 0, after: 120 }),

        createNormalParagraph('쿼리 5: 카테고리별 평균 IOS 벤치마킹', { before: 100, after: 60 }, true),
        createNormalParagraph('SELECT category, AVG(ios_total) as avg_ios, MIN(ios_total), MAX(ios_total) FROM user_product_analysis WHERE analysis_date >= DATE(CURDATE(), \'-30 days\') GROUP BY category;', { before: 0, after: 100 }),
        createNormalParagraph('설명: 카테고리별 평균 최적화 점수 산정 및 사용자 점수 비교.', { before: 0, after: 60 }),
        createNormalParagraph('인덱스 활용: idx_analysis_category', { before: 0, after: 120 }),

        createNormalParagraph('쿼리 6: 규제 표현 검증', { before: 100, after: 60 }, true),
        createNormalParagraph('SELECT COUNT(*) as violation_count FROM regulation_terms WHERE category = ? AND product_name LIKE CONCAT(\'%\', term, \'%\');', { before: 0, after: 100 }),
        createNormalParagraph('설명: 상품명에 포함된 규제 표현 개수 확인.', { before: 0, after: 60 }),
        createNormalParagraph('인덱스 활용: PK 스캔 (작은 테이블)', { before: 0, after: 120 }),

        createNormalParagraph('쿼리 7: 크롤링 실패 로그 조회', { before: 100, after: 60 }, true),
        createNormalParagraph('SELECT crawl_date, category, error_log FROM crawl_logs WHERE status = \'failure\' AND crawl_date >= DATE(CURDATE(), \'-7 days\') ORDER BY crawl_date DESC;', { before: 0, after: 100 }),
        createNormalParagraph('설명: 최근 7일 크롤링 실패 원인 분석 및 모니터링.', { before: 0, after: 60 }),
        createNormalParagraph('인덱스 활용: crawl_date 기반 PK 스캔', { before: 0, after: 120 }),

        createNormalParagraph('쿼리 8: 가격 범위별 상품 조회', { before: 100, after: 60 }, true),
        createNormalParagraph('SELECT product_name, price, rating FROM products_snapshot WHERE snapshot_date = CURDATE() AND category = ? AND price BETWEEN ? AND ? ORDER BY rating DESC;', { before: 0, after: 100 }),
        createNormalParagraph('설명: 사용자가 설정한 가격대에 맞는 경쟁 상품 조회.', { before: 0, after: 60 }),
        createNormalParagraph('인덱스 활용: idx_snapshot_date_cat', { before: 0, after: 120 }),

        createNormalParagraph('쿼리 9: 매장 등급별 평균 점수 분석', { before: 100, after: 60 }, true),
        createNormalParagraph('SELECT store_grade, AVG(rating) as avg_rating, AVG(review_count) FROM products_snapshot WHERE snapshot_date = CURDATE() AND category = ? GROUP BY store_grade;', { before: 0, after: 100 }),
        createNormalParagraph('설명: 매장 등급에 따른 신뢰도/인지도 분석.', { before: 0, after: 60 }),
        createNormalParagraph('인덱스 활용: idx_snapshot_date_cat', { before: 0, after: 120 }),

        createNormalParagraph('쿼리 10: 토큰화된 키워드 검색', { before: 100, after: 60 }, true),
        createNormalParagraph('SELECT product_name, price FROM products_snapshot WHERE product_name_tokens LIKE \'%"target_keyword"%\' AND snapshot_date = CURDATE() AND category = ?;', { before: 0, after: 100 }),
        createNormalParagraph('설명: 형태소 분석된 토큰 기반 정확도 높은 키워드 매칭.', { before: 0, after: 60 }),
        createNormalParagraph('인덱스 활용: idx_snapshot_date_cat (조건부)', { before: 0, after: 120 }),
        new Paragraph({ children: [new PageBreak()] }),

        // ==================== SECTION 6: 마이그레이션 플랜 ====================
        createHeading('6. SQLite → PostgreSQL 마이그레이션 플랜', 1),

        createHeading('6.1 마이그레이션 타임라인 및 단계', 2),
        ...createBulletList([
          'Phase 1-3 (MVP): SQLite 사용 - 2026년 4월~8월',
          'Phase 4 (확장): PostgreSQL 전환 - 2026년 9월 예정',
          '전환 과정: 병렬 운영 2주 → 완전 전환',
        ]),

        createHeading('6.2 스키마 호환성 보장', 2),
        ...createBulletList([
          '자료형 매핑: INTEGER→INTEGER, REAL→REAL, TEXT→TEXT, DATE→DATE, TIMESTAMP→TIMESTAMP',
          '제약 조건 유지: NOT NULL, DEFAULT, UNIQUE, PRIMARY KEY 동일',
          'PostgreSQL 확장 고려: SERIAL (자동증분), ARRAY, JSON/JSONB 타입 활용 가능',
          '호환성 검증: 마이그레이션 전 테스트 DB에서 SQL 호환성 확인',
        ]),

        createHeading('6.3 데이터 이행 전략', 2),
        ...createBulletList([
          '도구: SQLite3 CLI, pg_dump/pg_restore, Python sqlalchemy',
          'ETL 프로세스: (1) SQLite 백업 → (2) CSV 내보내기 → (3) PostgreSQL 임포트 → (4) 데이터 검증',
          '검증 단계: Row 개수 비교, Checksum 검증, 샘플 데이터 확인',
          '롤백 계획: PostgreSQL 이행 완료 후 7일간 SQLite 백업 유지',
        ]),

        createHeading('6.4 성능 및 동시성 강화', 2),
        ...createBulletList([
          '트랜잭션: PostgreSQL의 ACID 준수로 데이터 무결성 강화',
          '동시성: 다중 크롤러 프로세스 동시 실행 시 MVCC 활용',
          '확장성: 스키마 파티셔닝, 테이블스페이스 분리 고려',
          '모니터링: pg_stat_statements로 느린 쿼리 추적',
        ]),

        createHeading('6.5 응용 프로그램 코드 변경', 2),
        ...createBulletList([
          '최소 변경: SQL 문법 호환성이 높아 WHERE/JOIN/GROUP BY 등 변경 불필요',
          'DB 연결: sqlite3 → psycopg2 (Python PostgreSQL 드라이버) 변경',
          '연결 풀링: pgbouncer로 동시 연결 관리',
          '로깅: 쿼리 실행 시간 PostgreSQL 로그에 자동 기록',
        ]),
        new Paragraph({ children: [new PageBreak()] }),

        // ==================== SECTION 7: 데이터 보존 정책 ====================
        createHeading('7. 데이터 보존 및 아카이빙 정책', 1),

        createHeading('7.1 데이터 보존 기간', 2),
        createSimpleTable([
          ['테이블명', '보존 기간', '아카이빙 주기', '용도'],
          ['products_snapshot', '1년 (자동 삭제)', '3개월마다 Cold Storage', '순위 추이 분석'],
          ['keyword_stats', '2년 (수동 삭제)', '6개월마다 아카이브', '트렌드 분석'],
          ['user_product_analysis', '3년 (규정 준수)', '1년마다 아카이브', '사용자 기록 및 감시'],
          ['regulation_terms', '무제한 (참조 데이터)', 'N/A', '규제 데이터베이스'],
          ['crawl_logs', '6개월 (자동 삭제)', 'N/A', '운영 로그'],
        ], [2000, 1500, 1500, 2526]),

        createHeading('7.2 아카이빙 프로세스', 2),
        ...createBulletList([
          '대상: 보존 기간 만료 데이터를 압축된 CSV/Parquet 형식으로 변환',
          '저장소: 로컬 NAS 또는 클라우드 스토리지 (AWS S3, GCS)',
          '스크립트: Python 스케줄러(APScheduler)로 자동화',
          '예시: products_snapshot의 2024년 전체 데이터 → snapshot_2024_archive.parquet',
        ]),

        createHeading('7.3 자동 정리 정책', 2),
        ...createBulletList([
          '크롤링 로그: 6개월 초과 데이터 매달 1일 자동 삭제',
          '순위 스냅샷: 1년 초과 데이터 매년 1월 15일 아카이빙 후 삭제',
          'SQL 스크립트: DELETE FROM products_snapshot WHERE snapshot_date < DATE(CURDATE(), \'-365 days\');',
          '모니터링: 삭제 전 아카이브 완료 여부 확인 (감시 쿼리 실행)',
        ]),

        createHeading('7.4 규정 준수 및 감사', 2),
        ...createBulletList([
          '개인정보: 사용자 이름 등은 user_product_analysis에서 해시 처리 권장',
          '감사 로그: 모든 DELETE 작업은 감시 로그에 기록 (삭제일, 삭제 행 수, 사유)',
          '백업: 프로덕션 환경에서 매주 전체 DB 백업 (암호화 저장)',
          '복구 테스트: 분기마다 백업에서 복구 가능 여부 검증',
        ]),

        new Paragraph({ children: [new PageBreak()] }),

        // ==================== APPENDIX ====================
        createHeading('부록: 초기화 SQL 스크립트', 1),

        createNormalParagraph('다음은 SQLite에서 5개 테이블을 생성하는 전체 SQL입니다:', { before: 0, after: 120 }),

        createNormalParagraph('-- 1. products_snapshot 테이블', { before: 0, after: 60 }, true),
        createNormalParagraph('CREATE TABLE products_snapshot (\n  id INTEGER PRIMARY KEY AUTOINCREMENT,\n  snapshot_date DATE NOT NULL,\n  category TEXT NOT NULL,\n  rank_position INTEGER NOT NULL,\n  product_name TEXT NOT NULL,\n  product_name_tokens TEXT,\n  store_name TEXT,\n  store_grade TEXT,\n  price INTEGER,\n  review_count INTEGER,\n  purchase_count INTEGER,\n  rating REAL,\n  delivery_type TEXT,\n  option_count INTEGER,\n  category_path TEXT,\n  has_free_shipping BOOLEAN DEFAULT 0,\n  image_count INTEGER,\n  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n);', { before: 0, after: 100 }),

        createNormalParagraph('CREATE INDEX idx_snapshot_date_cat ON products_snapshot (snapshot_date, category);', { before: 0, after: 40 }),
        createNormalParagraph('CREATE INDEX idx_snapshot_rank ON products_snapshot (snapshot_date, category, rank_position);', { before: 0, after: 100 }),

        createNormalParagraph('-- 2. keyword_stats 테이블', { before: 100, after: 60 }, true),
        createNormalParagraph('CREATE TABLE keyword_stats (\n  id INTEGER PRIMARY KEY AUTOINCREMENT,\n  keyword TEXT NOT NULL,\n  category TEXT NOT NULL,\n  stat_date DATE NOT NULL,\n  search_volume_pc INTEGER,\n  search_volume_mobile INTEGER,\n  search_volume_total INTEGER,\n  click_rate REAL,\n  competition_rate REAL,\n  avg_price INTEGER,\n  product_count INTEGER,\n  source TEXT DEFAULT \'naver_insight\',\n  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n);', { before: 0, after: 100 }),

        createNormalParagraph('CREATE UNIQUE INDEX idx_keyword_date ON keyword_stats (keyword, category, stat_date);', { before: 0, after: 100 }),

        createNormalParagraph('-- 3. user_product_analysis 테이블', { before: 100, after: 60 }, true),
        createNormalParagraph('CREATE TABLE user_product_analysis (\n  id INTEGER PRIMARY KEY AUTOINCREMENT,\n  analysis_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,\n  product_name TEXT NOT NULL,\n  category TEXT NOT NULL,\n  target_keyword TEXT NOT NULL,\n  ios_total REAL,\n  ios_keyword_position REAL,\n  ios_keyword_diversity REAL,\n  ios_category_match REAL,\n  ios_option_completeness REAL,\n  ios_price_competitiveness REAL,\n  ios_regulation_compliance REAL,\n  suggestions TEXT,\n  input_data TEXT,\n  benchmark_avg_score REAL,\n  estimated_rank_range TEXT\n);', { before: 0, after: 100 }),

        createNormalParagraph('CREATE INDEX idx_analysis_date ON user_product_analysis (analysis_date);', { before: 0, after: 40 }),
        createNormalParagraph('CREATE INDEX idx_analysis_category ON user_product_analysis (category, target_keyword);', { before: 0, after: 100 }),

        createNormalParagraph('-- 4. regulation_terms 테이블', { before: 100, after: 60 }, true),
        createNormalParagraph('CREATE TABLE regulation_terms (\n  id INTEGER PRIMARY KEY AUTOINCREMENT,\n  term TEXT NOT NULL,\n  category TEXT NOT NULL,\n  severity TEXT,\n  alternative_suggestion TEXT,\n  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n);', { before: 0, after: 100 }),

        createNormalParagraph('-- 5. crawl_logs 테이블', { before: 100, after: 60 }, true),
        createNormalParagraph('CREATE TABLE crawl_logs (\n  id INTEGER PRIMARY KEY AUTOINCREMENT,\n  crawl_date DATE NOT NULL,\n  category TEXT NOT NULL,\n  status TEXT,\n  products_collected INTEGER,\n  error_log TEXT,\n  duration_seconds INTEGER,\n  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n);', { before: 0, after: 100 }),

        new Paragraph({ children: [new PageBreak()] }),
        createHeading('문서 이력', 1),
        createSimpleTable([
          ['버전', '작성일', '작성자', '변경 사항'],
          ['v1.0', '2026.04.16', 'TF Team', '초판 작성: 전체 5개 테이블 스키마, 인덱스 전략, 마이그레이션 플랜'],
        ], [1000, 1500, 1500, 4026]),
      ],
    },
  ],
});

// Generate and save document
Packer.toBuffer(doc).then(buffer => {
  const outputPath = '/sessions/festive-amazing-cray/mnt/outputs/DB_스키마_설계서_v1.0.docx';

  // Ensure output directory exists
  const outputDir = '/sessions/festive-amazing-cray/mnt/outputs';
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  fs.writeFileSync(outputPath, buffer);
  console.log(`✓ Document created successfully: ${outputPath}`);
  console.log(`✓ File size: ${(buffer.length / 1024).toFixed(2)} KB`);
});
