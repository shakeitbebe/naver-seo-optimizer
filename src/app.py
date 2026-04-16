"""
Streamlit 기반 사용자 인터페이스
네이버 스마트스토어 상품 상위 노출 최적화 공식 제안기
"""

import streamlit as st
from datetime import datetime
from config import UI_CONFIG, CATEGORIES
from database.models import init_db
from database.queries import (
    get_category_benchmarks,
    get_recent_analyses,
    get_latest_crawl_date,
)
from engine.ios_calculator import IOSCalculator
from utils import format_price, format_score, get_score_description

# ==================== 페이지 설정 ====================
st.set_page_config(
    page_title=UI_CONFIG["page_title"],
    page_icon=UI_CONFIG["page_icon"],
    layout=UI_CONFIG["layout"],
    initial_sidebar_state=UI_CONFIG["initial_sidebar_state"],
)

# ==================== 데이터베이스 초기화 ====================
init_db()

# ==================== 스타일 ====================
st.markdown(
    """
    <style>
    .ios-score-large {
        font-size: 48px;
        font-weight: bold;
        text-align: center;
    }
    .score-excellent { color: #1abc9c; }
    .score-good { color: #3498db; }
    .score-normal { color: #f39c12; }
    .score-poor { color: #e74c3c; }
    </style>
    """,
    unsafe_allow_html=True,
)


def render_ios_gauge(score: float, width: int = 300) -> None:
    """IOS 점수를 게이지 차트로 시각화"""
    # CSS 기반 간단한 게이지
    color = "green"
    if score < 45:
        color = "red"
    elif score < 60:
        color = "orange"
    elif score < 75:
        color = "blue"

    st.markdown(
        f"""
        <div style="
            width: {width}px;
            height: 50px;
            background-color: #e0e0e0;
            border-radius: 25px;
            overflow: hidden;
            margin: 20px 0;
        ">
            <div style="
                width: {min(score / 100 * width, width)}px;
                height: 100%;
                background-color: {color};
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
                font-weight: bold;
            ">
                {score:.1f}
            </div>
        </div>
        """,
        unsafe_allow_html=True,
    )


def render_header() -> None:
    """헤더 렌더링"""
    st.markdown("---")
    col1, col2 = st.columns([3, 1])

    with col1:
        st.title(UI_CONFIG["page_title"])
        st.markdown("**네이버 쇼핑에서 상품을 상위노출하기 위한 최적화 점수를 계산합니다**")

    with col2:
        st.metric("", "v1.0", delta="MVP", delta_color="off")

    st.markdown("---")


def render_sidebar() -> None:
    """사이드바 렌더링"""
    with st.sidebar:
        st.header("⚙️ 설정")

        st.markdown("### 카테고리")
        category_options = list(CATEGORIES.keys())
        selected_category = st.selectbox("분석할 카테고리를 선택하세요", category_options)

        st.markdown("---")
        st.markdown("### 최신 데이터")

        for category in category_options:
            crawl_date = get_latest_crawl_date(category)

            if crawl_date:
                st.caption(f"{category}: {crawl_date}")
            else:
                st.caption(f"{category}: 데이터 없음")

        st.markdown("---")
        st.markdown("### 정보")
        st.info("이 도구는 실시간 데이터 분석을 기반으로 개선 제안을 제공합니다.")

        return selected_category


def render_input_form(selected_category: str) -> dict:
    """사용자 입력 폼 렌더링"""
    st.markdown("## 📋 제품 정보 입력")

    col1, col2 = st.columns(2)

    with col1:
        product_name = st.text_input(
            "제품명",
            placeholder="예: 식약처 인정 홍삼 에너지 정 60정",
            help="등록하려는 제품의 정확한 이름을 입력하세요",
        )

        keyword = st.text_input(
            "검색 키워드 (목표)",
            placeholder="예: 홍삼",
            help="검색 상단 노출을 목표로 하는 주요 키워드",
        )

    with col2:
        category = st.selectbox(
            "카테고리",
            list(CATEGORIES.keys()),
            index=list(CATEGORIES.keys()).index(selected_category),
        )

        price = st.number_input(
            "가격 (원)",
            min_value=0,
            step=1000,
            value=0,
            help="제품의 정가를 입력하세요",
        )

    col3, col4 = st.columns(2)

    with col3:
        options_count = st.number_input(
            "옵션 개수",
            min_value=0,
            step=1,
            value=1,
            help="30정, 60정 등 다양한 용량 옵션의 개수",
        )

    with col4:
        description = st.text_area(
            "제품 설명 (선택)",
            placeholder="제품의 주요 특징, 성분 등을 입력하세요",
            height=100,
            help="규제 준수 검사에 사용됩니다",
        )

    return {
        "product_name": product_name,
        "category": category,
        "keyword": keyword,
        "price": price if price > 0 else None,
        "options_count": int(options_count),
        "description": description,
    }


def render_ios_results(ios_result) -> None:
    """IOS 분석 결과 렌더링"""
    if not ios_result:
        st.error("분석에 실패했습니다. 입력값을 확인해주세요.")
        return

    st.markdown("## 📊 IOS 분석 결과")

    # 메인 점수
    col1, col2, col3 = st.columns(3)

    with col1:
        st.metric("IOS 점수", f"{ios_result.ios_score:.1f}", "총합 점수")

    with col2:
        desc = get_score_description(ios_result.ios_score)
        st.metric("평가", desc, "")

    with col3:
        benchmark = ios_result.benchmarks.get("avg_price", 0)

        if benchmark:
            st.metric("카테고리 평균 가격", format_price(benchmark), "")

    st.markdown("---")

    # 하위 점수들
    st.markdown("### 세부 점수")

    score_cols = st.columns(3)
    score_names = [
        ("keyword_position", "키워드 위치"),
        ("keyword_diversity", "키워드 다양성"),
        ("category_match", "카테고리 일치도"),
        ("option_completeness", "옵션 완성도"),
        ("price_competitiveness", "가격 경쟁력"),
        ("regulation_compliance", "규제 준수도"),
    ]

    for idx, (key, label) in enumerate(score_names):
        col = score_cols[idx % 3]

        with col:
            score = ios_result.sub_scores.get(key, 0)
            st.metric(label, f"{score:.1f}/100", "")

    st.markdown("---")

    # 규제 준수
    if ios_result.violations:
        st.markdown("### ⚠️ 규제 위반 사항")

        for violation in ios_result.violations:
            col1, col2 = st.columns([3, 1])

            with col1:
                st.write(
                    f"**{violation['term']}** - {violation.get('suggestion', '표현 수정 필요')}"
                )

            with col2:
                from utils import get_severity_badge

                st.write(get_severity_badge(violation["severity"]))

    else:
        st.success("규제 위반 사항이 없습니다! ✅")

    st.markdown("---")

    # 개선 제안
    st.markdown("### 💡 개선 제안")

    for suggestion in ios_result.suggestions:
        st.info(suggestion)

    st.markdown("---")

    # 카테고리 벤치마크
    st.markdown("### 📈 카테고리 벤치마크")

    benchmarks = ios_result.benchmarks

    col1, col2, col3, col4 = st.columns(4)

    with col1:
        st.metric("평균 가격", format_price(benchmarks.get("avg_price", 0)))

    with col2:
        st.metric("최저 가격", format_price(benchmarks.get("min_price", 0)))

    with col3:
        st.metric("최고 가격", format_price(benchmarks.get("max_price", 0)))

    with col4:
        st.metric("상품 수", f"{benchmarks.get('product_count', 0):.0f}")


def main():
    """메인 애플리케이션 로직"""
    render_header()

    selected_category = render_sidebar()

    # 입력 폼
    user_input = render_input_form(selected_category)

    # 분석 버튼
    if st.button("🚀 IOS 분석 시작", type="primary", use_container_width=True):
        if not user_input["product_name"]:
            st.error("제품명을 입력해주세요")
            return

        with st.spinner("분석 중..."):
            calculator = IOSCalculator()
            ios_result = calculator.calculate(
                product_name=user_input["product_name"],
                category=user_input["category"],
                keyword=user_input["keyword"],
                price=user_input["price"],
                options_count=user_input["options_count"],
                description_keywords=user_input["description"],
            )

            if ios_result:
                render_ios_results(ios_result)

                # 분석 결과 저장
                from database.queries import save_analysis

                analysis_data = {
                    "product_name": user_input["product_name"],
                    "category": user_input["category"],
                    "keyword": user_input["keyword"],
                    "price": user_input["price"],
                    "options_count": user_input["options_count"],
                    "ios_score": ios_result.ios_score,
                    "sub_scores": ios_result.sub_scores,
                    "suggestions": ios_result.suggestions,
                }

                save_analysis(analysis_data)
                st.success("분석 결과가 저장되었습니다")

            else:
                st.error("분석 중 오류가 발생했습니다")

    st.markdown("---")

    # 최근 분석
    st.markdown("## 📚 최근 분석 결과")

    recent = get_recent_analyses(limit=5)

    if recent:
        for analysis in recent:
            col1, col2, col3 = st.columns([2, 1, 1])

            with col1:
                st.write(f"**{analysis['product_name']}**")
                st.caption(f"{analysis['category']} | {analysis['analysis_date']}")

            with col2:
                st.metric("IOS", f"{analysis['ios_score']:.1f}")

            with col3:
                desc = get_score_description(analysis["ios_score"])
                st.write(desc)

    else:
        st.info("아직 분석 결과가 없습니다. 첫 번째 분석을 시작해보세요!")


if __name__ == "__main__":
    main()
