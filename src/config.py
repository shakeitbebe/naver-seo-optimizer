"""
설정 및 상수 관리
네이버 스마트스토어 상품 최적화 공식 제안기의 모든 설정값을 중앙에서 관리합니다.
"""

import os
from pathlib import Path

# ==================== 디렉토리 설정 ====================
BASE_DIR = Path(__file__).parent
DB_DIR = BASE_DIR / "data"
DB_PATH = DB_DIR / "naver_products.db"

# DB 디렉토리 자동 생성
DB_DIR.mkdir(exist_ok=True)

# ==================== 데이터베이스 설정 ====================
DATABASE_CONFIG = {
    "path": str(DB_PATH),
    "timeout": 10,
    "check_same_thread": False,
    "journal_mode": "WAL",  # Write-Ahead Logging for better concurrency
}

# ==================== 카테고리 설정 ====================
CATEGORIES = {
    "영양제": {
        "code": "20000000",
        "naver_url": "https://shopping.naver.com/search/all?query=영양제",
        "display_name": "영양제",
    },
    "비타민제": {
        "code": "20000001",
        "naver_url": "https://shopping.naver.com/search/all?query=비타민제",
        "display_name": "비타민제",
    },
    "효소": {
        "code": "20000002",
        "naver_url": "https://shopping.naver.com/search/all?query=효소",
        "display_name": "효소",
    },
}

# ==================== 크롤러 설정 ====================
CRAWLER_CONFIG = {
    "delay_min": 10,  # 최소 지연 시간 (초)
    "delay_max": 15,  # 최대 지연 시간 (초)
    "daily_limit": 120,  # 하루 크롤링 제한
    "crawl_time": "03:00",  # 매일 크롤링 시작 시간
    "products_per_category": 40,  # 카테고리당 수집할 상품 수
    "max_retries": 3,  # 최대 재시도 횟수
    "timeout": 30,  # 요청 타임아웃 (초)
    "headless": True,  # Playwright 헤드리스 모드
    "browser_type": "chromium",
}

# ==================== IOS (Immediate Optimization Score) 가중치 ====================
IOS_WEIGHTS = {
    "keyword_position": 0.25,       # 키워드 위치 (25%)
    "keyword_diversity": 0.20,      # 키워드 다양성 (20%)
    "category_match": 0.15,         # 카테고리 일치도 (15%)
    "option_completeness": 0.15,    # 옵션 완성도 (15%)
    "price_competitiveness": 0.15,  # 가격 경쟁력 (15%)
    "regulation_compliance": 0.10,  # 규제 준수도 (10%)
}

# 가중치 합계 검증 (무조건 1.0이어야 함)
assert abs(sum(IOS_WEIGHTS.values()) - 1.0) < 0.001, "IOS weights must sum to 1.0"

# ==================== 가격 경쟁력 분석 설정 ====================
PRICE_CONFIG = {
    "optimal_range_min": 0.80,  # 평균 대비 80%
    "optimal_range_max": 1.20,  # 평균 대비 120%
}

# ==================== 규제 준수 설정 ====================
REGULATION_CONFIG = {
    "violation_penalty": 10,  # 위반당 감점
    "max_penalties": 10,  # 최대 감점 (10%)
}

# ==================== 로깅 설정 ====================
LOG_CONFIG = {
    "level": "INFO",
    "format": "%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    "file": BASE_DIR / "logs" / "app.log",
}

# 로그 디렉토리 자동 생성
Path(LOG_CONFIG["file"]).parent.mkdir(exist_ok=True)

# ==================== UI 설정 ====================
UI_CONFIG = {
    "page_title": "네이버 스마트스토어 상품 상위 노출 최적화 공식 제안기",
    "page_icon": "📊",
    "layout": "wide",
    "initial_sidebar_state": "expanded",
}

# ==================== API 시뮬레이션 설정 ====================
USER_AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Safari/605.1.15",
]

# ==================== 데이터 보존 정책 ====================
DATA_RETENTION = {
    "snapshot_retention_days": 90,  # 스냅샷 90일 보존
    "analysis_retention_days": 365,  # 분석 결과 1년 보존
}
