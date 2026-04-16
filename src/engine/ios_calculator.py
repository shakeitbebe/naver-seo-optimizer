"""
IOS (Immediate Optimization Score) 계산 엔진
제품의 상위 노출 가능성을 종합적으로 평가
"""

from typing import Dict, Any, List
from dataclasses import dataclass, asdict
from engine.tokenizer import (
    check_keyword_match_type,
    get_keyword_position_in_name,
    extract_keywords,
    similarity_score,
)
from engine.regulation import RegulationChecker
from database.queries import (
    get_category_benchmarks,
    get_price_distribution,
)
from config import IOS_WEIGHTS, PRICE_CONFIG
from utils import get_logger

logger = get_logger(__name__)


@dataclass
class IOSResult:
    """IOS 계산 결과"""

    product_name: str
    category: str
    keyword: str
    ios_score: float
    sub_scores: Dict[str, float]
    violations: List[Dict]
    compliance_score: float
    suggestions: List[str]
    benchmarks: Dict[str, Any]


class IOSCalculator:
    """IOS 계산 엔진"""

    def __init__(self):
        """초기화"""
        self.regulation_checker = RegulationChecker()

    def calculate(
        self,
        product_name: str,
        category: str,
        keyword: str = None,
        price: float = None,
        options_count: int = 0,
        description_keywords: str = None,
    ) -> IOSResult:
        """
        제품의 IOS (Immediate Optimization Score) 계산

        Args:
            product_name: 제품명
            category: 카테고리
            keyword: 목표 키워드
            price: 제품 가격
            options_count: 옵션 개수
            description_keywords: 제품 설명 키워드

        Returns:
            IOSResult 객체
        """
        if not product_name or not category:
            logger.error("제품명과 카테고리는 필수입니다")
            return None

        # 벤치마크 데이터 조회
        benchmarks = get_category_benchmarks(category, days=7)

        # 각 하위 점수 계산
        sub_scores = {}

        # 1. 키워드 위치 점수
        if keyword:
            sub_scores["keyword_position"] = self._score_keyword_position(
                product_name, keyword
            )
        else:
            sub_scores["keyword_position"] = 0

        # 2. 키워드 다양성 점수
        if keyword:
            sub_scores["keyword_diversity"] = self._score_keyword_diversity(
                product_name, keyword
            )
        else:
            sub_scores["keyword_diversity"] = 0

        # 3. 카테고리 일치도 점수
        sub_scores["category_match"] = self._score_category_match(
            product_name, category
        )

        # 4. 옵션 완성도 점수
        sub_scores["option_completeness"] = self._score_option_completeness(
            options_count
        )

        # 5. 가격 경쟁력 점수
        if price is not None:
            sub_scores["price_competitiveness"] = self._score_price_competitiveness(
                price, benchmarks
            )
        else:
            sub_scores["price_competitiveness"] = 50  # 중립

        # 6. 규제 준수도 점수
        text_to_check = f"{product_name} {description_keywords or ''}"
        violations = self.regulation_checker.check_violations(text_to_check)
        sub_scores["regulation_compliance"] = (
            self.regulation_checker.calculate_compliance_score(violations)
        )

        # 최종 IOS 점수 계산 (가중 평균)
        ios_score = sum(
            sub_scores.get(key, 0) * weight
            for key, weight in IOS_WEIGHTS.items()
        )

        # 추천 사항 생성
        suggestions = self.generate_suggestions(
            product_name, category, keyword, sub_scores, violations, benchmarks
        )

        return IOSResult(
            product_name=product_name,
            category=category,
            keyword=keyword or "미지정",
            ios_score=round(ios_score, 2),
            sub_scores={k: round(v, 2) for k, v in sub_scores.items()},
            violations=violations,
            compliance_score=round(sub_scores["regulation_compliance"], 2),
            suggestions=suggestions,
            benchmarks=benchmarks,
        )

    def _score_keyword_position(self, product_name: str, keyword: str) -> float:
        """
        키워드 위치 점수 (0-100)

        제품명의 시작 부분에 키워드가 있을수록 높은 점수
        """
        if not keyword or not product_name:
            return 0.0

        match_type = check_keyword_match_type(keyword, product_name)

        if match_type == "none":
            return 0.0

        position = get_keyword_position_in_name(keyword, product_name)

        if position == -1:
            return 0.0

        # 위치에 따른 점수
        # 0-10 글자 위치: 최고 점수
        if position < 10:
            base_score = 90.0
        elif position < 20:
            base_score = 70.0
        elif position < 30:
            base_score = 50.0
        else:
            base_score = 30.0

        # 매치 타입에 따른 보정
        match_bonus = {
            "exact": 10.0,
            "partial": 5.0,
            "split": 0.0,
            "none": -10.0,
        }

        final_score = base_score + match_bonus.get(match_type, 0)

        return max(0.0, min(100.0, final_score))

    def _score_keyword_diversity(self, product_name: str, keyword: str) -> float:
        """
        키워드 다양성 점수 (0-100)

        제품명에 포함된 관련 키워드의 수와 다양성 평가
        """
        if not keyword or not product_name:
            return 0.0

        extracted_keywords = extract_keywords(product_name)

        if not extracted_keywords:
            return 0.0

        # 추출된 키워드가 목표 키워드와의 유사성 계산
        similarity_scores = [
            similarity_score(keyword, kw) for kw in extracted_keywords
        ]

        # 평균 유사성
        avg_similarity = sum(similarity_scores) / len(similarity_scores)

        # 키워드 수에 따른 다양성 보너스 (최대 3개까지만 보너스)
        keyword_count_bonus = min(len(extracted_keywords) * 5, 15)

        # 키워드 반복 패턴 감지 (스팸 방지)
        keyword_repetition = product_name.lower().count(keyword.lower())

        if keyword_repetition > 2:
            repetition_penalty = 20.0
        elif keyword_repetition > 1:
            repetition_penalty = 5.0
        else:
            repetition_penalty = 0.0

        final_score = (avg_similarity * 100) + keyword_count_bonus - repetition_penalty

        return max(0.0, min(100.0, final_score))

    def _score_category_match(self, product_name: str, category: str) -> float:
        """
        카테고리 일치도 점수 (0-100)

        제품명이 카테고리와 얼마나 잘 매칭되는지 평가
        """
        if not category or not product_name:
            return 50.0

        # 카테고리별 일반적인 키워드
        category_keywords = {
            "영양제": ["영양제", "영양", "보충제", "포뮬라"],
            "비타민제": ["비타민", "비타민제", "종합비타민"],
            "효소": ["효소", "효소제", "식이효소"],
        }

        target_keywords = category_keywords.get(category, [])

        if not target_keywords:
            return 50.0

        product_lower = product_name.lower()

        # 카테고리 키워드 매칭
        matched_keywords = sum(
            1 for kw in target_keywords if kw.lower() in product_lower
        )

        match_ratio = matched_keywords / len(target_keywords)

        return match_ratio * 100.0

    def _score_option_completeness(self, options_count: int) -> float:
        """
        옵션 완성도 점수 (0-100)

        옵션 개수가 많을수록 높은 점수 (너무 많으면 감점)
        """
        if options_count <= 0:
            return 20.0  # 옵션 없음은 낮은 점수

        if options_count == 1:
            return 40.0

        if options_count <= 3:
            return 70.0

        if options_count <= 5:
            return 85.0

        if options_count <= 10:
            return 90.0

        # 10개 이상: 스팸으로 간주 가능
        return 70.0

    def _score_price_competitiveness(self, price: float, benchmarks: Dict) -> float:
        """
        가격 경쟁력 점수 (0-100)

        카테고리 평균 가격 대비 경쟁력 평가
        """
        if price <= 0 or not benchmarks:
            return 50.0

        avg_price = benchmarks.get("avg_price", 0)
        min_price = benchmarks.get("min_price", 0)
        max_price = benchmarks.get("max_price", 0)

        if avg_price <= 0:
            return 50.0

        # 가격 비율 계산
        price_ratio = price / avg_price

        # 최적 범위: 80-120% of average
        optimal_min = PRICE_CONFIG["optimal_range_min"]
        optimal_max = PRICE_CONFIG["optimal_range_max"]

        if optimal_min <= price_ratio <= optimal_max:
            # 최적 범위 내: 높은 점수
            score = 90.0

        elif price_ratio < optimal_min:
            # 너무 저렴: 품질 의심
            discount_ratio = 1 - price_ratio
            score = max(50.0, 90.0 - (discount_ratio * 100))

        else:  # price_ratio > optimal_max
            # 너무 비쌈: 경쟁력 낮음
            premium_ratio = price_ratio - 1
            score = max(30.0, 90.0 - (premium_ratio * 100))

        return score

    def generate_suggestions(
        self,
        product_name: str,
        category: str,
        keyword: str,
        sub_scores: Dict[str, float],
        violations: List[Dict],
        benchmarks: Dict,
    ) -> List[str]:
        """
        IOS 점수를 기반으로 개선 제안 생성

        Returns:
            개선 제안 리스트
        """
        suggestions = []

        # 1. 키워드 위치 개선 제안
        if sub_scores.get("keyword_position", 0) < 70:
            if keyword:
                suggestions.append(
                    f"🔍 제품명 앞부분에 '{keyword}' 키워드를 포함하면 검색 노출이 개선됩니다"
                )

        # 2. 키워드 다양성 개선 제안
        if sub_scores.get("keyword_diversity", 0) < 70:
            if keyword:
                suggestions.append(
                    f"📝 제품명에 관련 키워드(예: 정제 형태, 함량 등)를 추가하여 다양성을 높이세요"
                )

        # 3. 옵션 완성도 개선 제안
        if sub_scores.get("option_completeness", 0) < 70:
            suggestions.append(
                "📦 30정, 60정, 90정 등 다양한 용량 옵션을 추가하면 구매 선택폭이 늘어납니다"
            )

        # 4. 가격 경쟁력 개선 제안
        if sub_scores.get("price_competitiveness", 0) < 70:
            avg_price = benchmarks.get("avg_price", 0)

            if avg_price > 0:
                lower_bound = avg_price * 0.85
                upper_bound = avg_price * 1.15

                suggestions.append(
                    f"💰 경쟁력 있는 가격: {lower_bound:,.0f}~{upper_bound:,.0f}원 범위를 참고하세요"
                )

        # 5. 규제 준수 개선 제안
        if violations:
            violation_count = len(violations)
            suggestion_list = []

            for violation in violations[:3]:  # 상위 3개만 표시
                suggestion_text = violation.get("suggestion", "표현 수정 필요")
                suggestion_list.append(f"'{suggestion_text}'")

            suggestions.append(
                f"⚠️ 규제 위반 {violation_count}건 발견: {', '.join(suggestion_list)}"
            )

        # 6. 카테고리 최적화 제안
        if sub_scores.get("category_match", 0) < 70:
            suggestions.append(
                f"🏷️ 제품명에 '{category}' 또는 관련 용어를 명시적으로 포함하세요"
            )

        # 기본 제안
        if not suggestions:
            suggestions.append("✅ 좋은 구성입니다! 현재 설정을 유지하세요")

        return suggestions

    def get_optimization_priority(self, sub_scores: Dict[str, float]) -> List[tuple]:
        """
        최적화 우선순위 반환 (높은 개선 여지가 있는 항목부터)

        Returns:
            [(지표명, 현재점수, 우선순위), ...]
        """
        priorities = []

        for metric, score in sub_scores.items():
            # 점수가 낮을수록 높은 우선순위
            priority_score = 100 - score

            priorities.append(
                {
                    "metric": metric,
                    "score": score,
                    "improvement_potential": priority_score,
                }
            )

        # 개선 여지로 정렬
        priorities.sort(key=lambda x: x["improvement_potential"], reverse=True)

        return priorities
