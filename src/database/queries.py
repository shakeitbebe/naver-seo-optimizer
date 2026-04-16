"""
데이터베이스 쿼리 함수 모음
제품 데이터 CRUD 및 분석 쿼리
"""

import json
from datetime import datetime, timedelta
from database.models import get_db_connection
from config import IOS_WEIGHTS


def insert_snapshot(products_data, crawl_date, category):
    """
    크롤링된 상품 데이터를 일괄 삽입

    Args:
        products_data: 상품 정보 리스트 [{'product_name': ..., 'price': ..., ...}, ...]
        crawl_date: 크롤링 날짜 (YYYY-MM-DD 형식)
        category: 카테고리명
    """
    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        for rank, product in enumerate(products_data, 1):
            cursor.execute(
                """
                INSERT OR REPLACE INTO products_snapshot
                (crawl_date, category, rank, product_name, seller_name, price,
                 review_count, rating, naver_product_id, product_url, image_url, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    crawl_date,
                    category,
                    rank,
                    product.get("product_name", ""),
                    product.get("seller_name"),
                    product.get("price"),
                    product.get("review_count", 0),
                    product.get("rating", 0.0),
                    product.get("naver_product_id"),
                    product.get("product_url"),
                    product.get("image_url"),
                    datetime.now().isoformat(),
                ),
            )

        conn.commit()
        return len(products_data)

    except Exception as e:
        conn.rollback()
        print(f"✗ 스냅샷 삽입 오류: {e}")
        return 0

    finally:
        conn.close()


def get_category_benchmarks(category, days=7):
    """
    최근 N일간 카테고리 상위 40개 제품의 벤치마크 통계 계산

    Args:
        category: 카테고리명
        days: 조회 기간 (일)

    Returns:
        {
            'avg_price': float,
            'min_price': float,
            'max_price': float,
            'avg_review_count': float,
            'avg_rating': float,
            'avg_rank': float,
            'product_count': int
        }
    """
    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        cutoff_date = (datetime.now() - timedelta(days=days)).strftime("%Y-%m-%d")

        cursor.execute(
            """
            SELECT
                AVG(price) as avg_price,
                MIN(price) as min_price,
                MAX(price) as max_price,
                AVG(review_count) as avg_review_count,
                AVG(rating) as avg_rating,
                AVG(rank) as avg_rank,
                COUNT(DISTINCT product_name) as product_count
            FROM products_snapshot
            WHERE category = ? AND crawl_date >= ? AND rank <= 40
            """,
            (category, cutoff_date),
        )

        row = cursor.fetchone()

        if row:
            return {
                "avg_price": row["avg_price"] or 0,
                "min_price": row["min_price"] or 0,
                "max_price": row["max_price"] or 0,
                "avg_review_count": row["avg_review_count"] or 0,
                "avg_rating": row["avg_rating"] or 0,
                "avg_rank": row["avg_rank"] or 0,
                "product_count": row["product_count"] or 0,
            }
        else:
            return {
                "avg_price": 0,
                "min_price": 0,
                "max_price": 0,
                "avg_review_count": 0,
                "avg_rating": 0,
                "avg_rank": 0,
                "product_count": 0,
            }

    finally:
        conn.close()


def get_rank_history(category, product_name, days=30):
    """
    특정 제품의 순위 변화 추적 (최근 N일)

    Args:
        category: 카테고리명
        product_name: 제품명
        days: 추적 기간 (일)

    Returns:
        [{'crawl_date': '2025-01-01', 'rank': 5, 'price': 15000, ...}, ...]
    """
    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        cutoff_date = (datetime.now() - timedelta(days=days)).strftime("%Y-%m-%d")

        cursor.execute(
            """
            SELECT
                crawl_date, rank, price, review_count, rating
            FROM products_snapshot
            WHERE category = ? AND product_name = ? AND crawl_date >= ?
            ORDER BY crawl_date DESC
            """,
            (category, product_name, cutoff_date),
        )

        return [
            {
                "crawl_date": row["crawl_date"],
                "rank": row["rank"],
                "price": row["price"],
                "review_count": row["review_count"],
                "rating": row["rating"],
            }
            for row in cursor.fetchall()
        ]

    finally:
        conn.close()


def save_analysis(analysis_result):
    """
    사용자 제품 분석 결과 저장

    Args:
        analysis_result: 분석 결과 객체
            {
                'product_name': str,
                'category': str,
                'keyword': str,
                'price': float,
                'options_count': int,
                'ios_score': float,
                'sub_scores': {...},
                'suggestions': [...]
            }
    """
    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        today = datetime.now().strftime("%Y-%m-%d")

        # 카테고리 벤치마크 조회
        benchmarks = get_category_benchmarks(
            analysis_result.get("category"), days=7
        )

        suggestions_json = json.dumps(analysis_result.get("suggestions", []))

        cursor.execute(
            """
            INSERT INTO user_product_analysis
            (analysis_date, user_input_product_name, user_input_category,
             user_input_keyword, user_input_price, user_input_options_count,
             ios_score, keyword_position_score, keyword_diversity_score,
             category_match_score, option_completeness_score,
             price_competitiveness_score, regulation_compliance_score,
             category_benchmark_avg, suggestions)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                today,
                analysis_result.get("product_name"),
                analysis_result.get("category"),
                analysis_result.get("keyword"),
                analysis_result.get("price"),
                analysis_result.get("options_count"),
                analysis_result.get("ios_score"),
                analysis_result.get("sub_scores", {}).get("keyword_position", 0),
                analysis_result.get("sub_scores", {}).get("keyword_diversity", 0),
                analysis_result.get("sub_scores", {}).get("category_match", 0),
                analysis_result.get("sub_scores", {}).get("option_completeness", 0),
                analysis_result.get("sub_scores", {}).get(
                    "price_competitiveness", 0
                ),
                analysis_result.get("sub_scores", {}).get(
                    "regulation_compliance", 0
                ),
                benchmarks.get("avg_price", 0),
                suggestions_json,
            ),
        )

        conn.commit()
        return True

    except Exception as e:
        print(f"✗ 분석 결과 저장 오류: {e}")
        conn.rollback()
        return False

    finally:
        conn.close()


def get_keyword_stats(keyword, category):
    """
    특정 키워드의 최신 통계 조회

    Args:
        keyword: 검색 키워드
        category: 카테고리명

    Returns:
        {
            'avg_rank': float,
            'product_count': int,
            'avg_price': float,
            'avg_rating': float
        }
    """
    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        # 최신 크롤링 날짜 조회
        cursor.execute(
            """
            SELECT MAX(crawl_date) as latest_date
            FROM products_snapshot
            WHERE category = ?
            """,
            (category,),
        )

        result = cursor.fetchone()
        latest_date = result["latest_date"] if result else None

        if not latest_date:
            return None

        cursor.execute(
            """
            SELECT
                AVG(rank) as avg_rank,
                COUNT(*) as product_count,
                AVG(price) as avg_price,
                AVG(rating) as avg_rating
            FROM products_snapshot
            WHERE category = ? AND crawl_date = ?
              AND product_name LIKE ?
            """,
            (category, latest_date, f"%{keyword}%"),
        )

        row = cursor.fetchone()

        if row:
            return {
                "avg_rank": row["avg_rank"] or 0,
                "product_count": row["product_count"] or 0,
                "avg_price": row["avg_price"] or 0,
                "avg_rating": row["avg_rating"] or 0,
            }
        else:
            return None

    finally:
        conn.close()


def get_price_distribution(category, days=7):
    """
    카테고리 가격 분포 조회
    가격 경쟁력 계산에 사용

    Args:
        category: 카테고리명
        days: 조회 기간 (일)

    Returns:
        {
            'prices': [float, ...],
            'percentile_25': float,
            'percentile_50': float,
            'percentile_75': float
        }
    """
    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        cutoff_date = (datetime.now() - timedelta(days=days)).strftime("%Y-%m-%d")

        cursor.execute(
            """
            SELECT price
            FROM products_snapshot
            WHERE category = ? AND crawl_date >= ? AND price > 0
            ORDER BY price ASC
            """,
            (category, cutoff_date),
        )

        prices = [row["price"] for row in cursor.fetchall() if row["price"]]

        if not prices:
            return {"prices": [], "percentile_25": 0, "percentile_50": 0, "percentile_75": 0}

        prices.sort()
        n = len(prices)

        # 사분위수 계산
        p25_idx = int(n * 0.25)
        p50_idx = int(n * 0.50)
        p75_idx = int(n * 0.75)

        return {
            "prices": prices,
            "percentile_25": prices[p25_idx],
            "percentile_50": prices[p50_idx],
            "percentile_75": prices[p75_idx],
        }

    finally:
        conn.close()


def get_latest_crawl_date(category):
    """
    카테고리의 최신 크롤링 날짜 조회
    """
    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        cursor.execute(
            """
            SELECT MAX(crawl_date) as latest_date
            FROM products_snapshot
            WHERE category = ?
            """,
            (category,),
        )

        result = cursor.fetchone()
        return result["latest_date"] if result else None

    finally:
        conn.close()


def get_recent_analyses(limit=10):
    """
    최근 분석 결과 조회

    Args:
        limit: 조회 개수

    Returns:
        분석 결과 리스트
    """
    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        cursor.execute(
            """
            SELECT *
            FROM user_product_analysis
            ORDER BY created_at DESC
            LIMIT ?
            """,
            (limit,),
        )

        analyses = []
        for row in cursor.fetchall():
            analyses.append(
                {
                    "id": row["id"],
                    "analysis_date": row["analysis_date"],
                    "product_name": row["user_input_product_name"],
                    "category": row["user_input_category"],
                    "ios_score": row["ios_score"],
                    "created_at": row["created_at"],
                }
            )

        return analyses

    finally:
        conn.close()
