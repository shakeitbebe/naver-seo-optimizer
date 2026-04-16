"""
한국어 NLP 토크나이저
Kiwi를 사용한 제품명 분석
"""

from typing import List, Tuple
from utils import get_logger

logger = get_logger(__name__)

# Kiwi를 임포트하되, 없으면 기본 분석기 사용
try:
    from kiwipiepy import Kiwi

    kiwi = Kiwi()
    KIWI_AVAILABLE = True
except ImportError:
    logger.warning("kiwipiepy 미설치. 기본 토크나이저 사용")
    KIWI_AVAILABLE = False


def tokenize_product_name(name: str) -> List[str]:
    """
    제품명을 의미있는 토큰으로 분할

    Args:
        name: 제품명

    Returns:
        토큰 리스트
    """
    if not name:
        return []

    if KIWI_AVAILABLE:
        try:
            results = kiwi.tokenize(name)
            tokens = [token.form for token, _ in results]
            return tokens
        except Exception as e:
            logger.warning(f"Kiwi 토크나이제이션 오류: {e}")

    # Fallback: 간단한 공백 분할
    return name.split()


def extract_keywords(name: str) -> List[str]:
    """
    제품명에서 키워드(명사) 추출

    Args:
        name: 제품명

    Returns:
        키워드 리스트
    """
    if not name:
        return []

    if KIWI_AVAILABLE:
        try:
            results = kiwi.analyze(name)
            keywords = []

            for token, _, pos, _, _ in results:
                # NNG: 일반 명사, NNP: 고유 명사
                if pos in ["NNG", "NNP"]:
                    keywords.append(token)

            return keywords

        except Exception as e:
            logger.warning(f"Kiwi 키워드 추출 오류: {e}")

    # Fallback: 기본 분석
    return _fallback_extract_keywords(name)


def _fallback_extract_keywords(name: str) -> List[str]:
    """
    기본 키워드 추출 (Kiwi 없을 때)

    Args:
        name: 제품명

    Returns:
        키워드 리스트
    """
    # 일반적인 건강기능식품 키워드 패턴
    common_keywords = [
        "영양제",
        "비타민",
        "효소",
        "유산균",
        "홍삼",
        "루테인",
        "오메가",
        "콜라겐",
        "마그네슘",
        "비타민D",
        "비타민B",
        "칼슘",
        "철분",
        "아연",
        "개별포장",
        "스틱",
        "캡슐",
        "정제",
    ]

    keywords = []
    name_lower = name.lower()

    for keyword in common_keywords:
        if keyword.lower() in name_lower:
            keywords.append(keyword)

    # 공백으로 분할된 단어도 포함
    tokens = name.split()
    for token in tokens:
        if len(token) >= 2 and token not in keywords:
            keywords.append(token)

    return keywords


def check_keyword_match_type(
    keyword: str, product_name: str
) -> str:
    """
    제품명 내 키워드 매치 유형 확인

    Args:
        keyword: 검색 키워드
        product_name: 제품명

    Returns:
        'exact': 정확히 포함
        'partial': 부분 포함
        'split': 분산
        'none': 없음
    """
    if not keyword or not product_name:
        return "none"

    product_lower = product_name.lower()
    keyword_lower = keyword.lower()

    # 정확한 매치
    if keyword_lower == product_lower:
        return "exact"

    # 제품명 내에 키워드가 연속으로 포함되는지 확인
    if keyword_lower in product_lower:
        return "partial"

    # 키워드가 공백으로 분산되어 있는지 확인
    keyword_tokens = keyword_lower.split()

    if len(keyword_tokens) > 1:
        all_tokens_present = all(
            token in product_lower for token in keyword_tokens
        )

        if all_tokens_present:
            return "split"

    return "none"


def get_keyword_position_in_name(keyword: str, product_name: str) -> int:
    """
    제품명에서 키워드의 위치 반환

    Args:
        keyword: 키워드
        product_name: 제품명

    Returns:
        키워드 시작 위치 (없으면 -1)
    """
    if not keyword or not product_name:
        return -1

    product_lower = product_name.lower()
    keyword_lower = keyword.lower()

    return product_lower.find(keyword_lower)


def similarity_score(str1: str, str2: str) -> float:
    """
    두 문자열의 유사도 점수 계산 (0-1)

    Args:
        str1: 문자열 1
        str2: 문자열 2

    Returns:
        유사도 점수
    """
    if not str1 or not str2:
        return 0.0

    str1_lower = str1.lower()
    str2_lower = str2.lower()

    # 정확한 일치
    if str1_lower == str2_lower:
        return 1.0

    # 한쪽이 다른 쪽에 완전히 포함되는 경우
    if str1_lower in str2_lower or str2_lower in str1_lower:
        return 0.8

    # 공통 부분 계산 (간단한 Jaccard 유사도)
    set1 = set(str1_lower.split())
    set2 = set(str2_lower.split())

    if not set1 or not set2:
        return 0.0

    intersection = len(set1 & set2)
    union = len(set1 | set2)

    return intersection / union if union > 0 else 0.0
