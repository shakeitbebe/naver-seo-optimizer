"""
데이터베이스 모델 및 스키마 정의
SQLite 테이블 생성 및 마이그레이션 관리
"""

import sqlite3
from datetime import datetime
from config import DATABASE_CONFIG


def get_db_connection():
    """
    데이터베이스 연결 객체 생성
    WAL 모드 활성화로 동시성 향상
    """
    conn = sqlite3.connect(
        DATABASE_CONFIG["path"],
        timeout=DATABASE_CONFIG["timeout"],
        check_same_thread=DATABASE_CONFIG["check_same_thread"],
    )
    conn.isolation_level = None  # autocommit mode
    conn.execute(f"PRAGMA journal_mode={DATABASE_CONFIG['journal_mode']}")
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """
    모든 테이블 생성 및 인덱스 설정
    이미 존재하는 테이블은 건너뜀
    """
    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        # ==================== 1. products_snapshot 테이블 ====================
        # 매일 크롤링된 상품 정보의 스냅샷
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS products_snapshot (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                crawl_date TEXT NOT NULL,
                category TEXT NOT NULL,
                rank INTEGER NOT NULL,
                product_name TEXT NOT NULL,
                seller_name TEXT,
                price REAL,
                review_count INTEGER DEFAULT 0,
                rating REAL DEFAULT 0.0,
                naver_product_id TEXT UNIQUE,
                product_url TEXT,
                image_url TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """
        )

        cursor.execute(
            "CREATE INDEX IF NOT EXISTS idx_products_crawl_date_category ON products_snapshot(crawl_date, category)"
        )
        cursor.execute(
            "CREATE INDEX IF NOT EXISTS idx_products_rank ON products_snapshot(rank)"
        )
        cursor.execute(
            "CREATE INDEX IF NOT EXISTS idx_products_category ON products_snapshot(category)"
        )
        cursor.execute(
            "CREATE INDEX IF NOT EXISTS idx_products_name ON products_snapshot(product_name)"
        )

        # ==================== 2. keyword_stats 테이블 ====================
        # 키워드별 통계 정보 (매일 집계)
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS keyword_stats (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                date TEXT NOT NULL,
                category TEXT NOT NULL,
                keyword TEXT NOT NULL,
                avg_rank REAL,
                max_rank INTEGER,
                min_rank INTEGER,
                product_count INTEGER,
                avg_price REAL,
                avg_review_count REAL,
                avg_rating REAL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(date, category, keyword)
            )
            """
        )

        cursor.execute(
            "CREATE INDEX IF NOT EXISTS idx_keyword_stats_date_category ON keyword_stats(date, category)"
        )
        cursor.execute(
            "CREATE INDEX IF NOT EXISTS idx_keyword_stats_keyword ON keyword_stats(keyword)"
        )

        # ==================== 3. user_product_analysis 테이블 ====================
        # 사용자 제품 분석 결과 저장
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS user_product_analysis (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                analysis_date TEXT NOT NULL,
                user_input_product_name TEXT NOT NULL,
                user_input_category TEXT NOT NULL,
                user_input_keyword TEXT,
                user_input_price REAL,
                user_input_options_count INTEGER,
                ios_score REAL,
                keyword_position_score REAL,
                keyword_diversity_score REAL,
                category_match_score REAL,
                option_completeness_score REAL,
                price_competitiveness_score REAL,
                regulation_compliance_score REAL,
                category_benchmark_avg REAL,
                suggestions TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """
        )

        cursor.execute(
            "CREATE INDEX IF NOT EXISTS idx_analysis_date ON user_product_analysis(analysis_date)"
        )
        cursor.execute(
            "CREATE INDEX IF NOT EXISTS idx_analysis_category ON user_product_analysis(user_input_category)"
        )

        # ==================== 4. regulation_terms 테이블 ====================
        # 식약처 규제 용어 데이터베이스
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS regulation_terms (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                term TEXT NOT NULL UNIQUE,
                category TEXT NOT NULL,
                severity TEXT DEFAULT 'high',
                description TEXT,
                alternative_suggestion TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """
        )

        cursor.execute(
            "CREATE INDEX IF NOT EXISTS idx_regulation_term ON regulation_terms(term)"
        )
        cursor.execute(
            "CREATE INDEX IF NOT EXISTS idx_regulation_category ON regulation_terms(category)"
        )

        # ==================== 5. crawl_logs 테이블 ====================
        # 크롤링 작업 로그
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS crawl_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                crawl_date TEXT NOT NULL,
                category TEXT NOT NULL,
                status TEXT NOT NULL,
                product_count INTEGER DEFAULT 0,
                error_message TEXT,
                start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                end_time TIMESTAMP,
                duration_seconds REAL
            )
            """
        )

        cursor.execute(
            "CREATE INDEX IF NOT EXISTS idx_crawl_logs_date ON crawl_logs(crawl_date)"
        )
        cursor.execute(
            "CREATE INDEX IF NOT EXISTS idx_crawl_logs_status ON crawl_logs(status)"
        )

        conn.commit()
        print("✓ 모든 데이터베이스 테이블 생성 완료")

    except sqlite3.Error as e:
        print(f"✗ 데이터베이스 초기화 오류: {e}")
        conn.rollback()
        raise

    finally:
        conn.close()


def drop_all_tables():
    """
    개발/테스트 목적으로 모든 테이블 삭제
    주의: 프로덕션에서는 사용하지 않음
    """
    conn = get_db_connection()
    cursor = conn.cursor()

    tables = [
        "products_snapshot",
        "keyword_stats",
        "user_product_analysis",
        "regulation_terms",
        "crawl_logs",
    ]

    try:
        for table in tables:
            cursor.execute(f"DROP TABLE IF EXISTS {table}")
        conn.commit()
        print("✓ 모든 테이블 삭제 완료")
    except sqlite3.Error as e:
        print(f"✗ 테이블 삭제 오류: {e}")
        conn.rollback()
        raise
    finally:
        conn.close()


if __name__ == "__main__":
    init_db()
