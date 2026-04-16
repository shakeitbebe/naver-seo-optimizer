"""
HTML 파싱 모듈
BeautifulSoup을 사용한 제품 데이터 추출
"""

import re
from typing import List, Dict, Any
from bs4 import BeautifulSoup
from utils import get_logger

logger = get_logger(__name__)


def parse_product_list(html: str) -> List[Dict[str, Any]]:
    """
    검색 결과 페이지에서 제품 목록 파싱

    Args:
        html: 페이지 HTML 콘텐츠

    Returns:
        제품 정보 리스트
    """
    products = []

    try:
        soup = BeautifulSoup(html, "html.parser")

        # 네이버 쇼핑의 제품 컨테이너 찾기
        # 실제 페이지 구조에 맞춰 조정 필요
        product_items = soup.find_all("div", class_="product_item")

        if not product_items:
            # 대체 선택자 시도
            product_items = soup.find_all("li", class_="product")

        for idx, item in enumerate(product_items, 1):
            try:
                product = _extract_product_data(item, idx)
                if product:
                    products.append(product)

            except Exception as e:
                logger.warning(f"제품 {idx} 파싱 실패: {e}")
                continue

        logger.info(f"총 {len(products)}개 제품 파싱 완료")

    except Exception as e:
        logger.error(f"제품 목록 파싱 오류: {e}")

    return products


def _extract_product_data(item: Any, rank: int) -> Dict[str, Any]:
    """
    개별 제품 항목에서 데이터 추출

    Args:
        item: BeautifulSoup 요소
        rank: 순위

    Returns:
        제품 정보 딕셔너리
    """
    product_data = {"rank": rank}

    try:
        # 제품명
        name_elem = item.find("a", class_="title")
        if name_elem:
            product_data["product_name"] = name_elem.get_text(strip=True)
        else:
            product_data["product_name"] = "Unknown"

        # 판매자명
        seller_elem = item.find("span", class_="seller_name")
        product_data["seller_name"] = (
            seller_elem.get_text(strip=True) if seller_elem else "Unknown"
        )

        # 가격
        price_elem = item.find("span", class_="price")
        if price_elem:
            price_text = price_elem.get_text(strip=True)
            product_data["price"] = _parse_price(price_text)
        else:
            product_data["price"] = 0

        # 리뷰 수
        review_elem = item.find("span", class_="review_count")
        if review_elem:
            review_text = review_elem.get_text(strip=True)
            product_data["review_count"] = _parse_number(review_text)
        else:
            product_data["review_count"] = 0

        # 평점
        rating_elem = item.find("span", class_="rating")
        if rating_elem:
            rating_text = rating_elem.get_text(strip=True)
            product_data["rating"] = _parse_rating(rating_text)
        else:
            product_data["rating"] = 0.0

        # 제품 URL
        link_elem = item.find("a", class_="title")
        if link_elem and link_elem.get("href"):
            product_data["product_url"] = link_elem.get("href")
        else:
            product_data["product_url"] = None

        # 상품 ID (URL에서 추출)
        if product_data.get("product_url"):
            product_id = _extract_product_id(product_data["product_url"])
            product_data["naver_product_id"] = product_id
        else:
            product_data["naver_product_id"] = None

        # 이미지 URL
        img_elem = item.find("img", class_="product_image")
        if img_elem and img_elem.get("src"):
            product_data["image_url"] = img_elem.get("src")
        else:
            product_data["image_url"] = None

        return product_data

    except Exception as e:
        logger.warning(f"제품 데이터 추출 오류: {e}")
        return None


def parse_product_detail(html: str) -> Dict[str, Any]:
    """
    제품 상세 페이지에서 데이터 추출

    Args:
        html: 제품 상세 페이지 HTML

    Returns:
        제품 상세 정보
    """
    detail_data = {}

    try:
        soup = BeautifulSoup(html, "html.parser")

        # 제품명
        title_elem = soup.find("h2", class_="product_title")
        if title_elem:
            detail_data["product_name"] = title_elem.get_text(strip=True)

        # 설명
        desc_elem = soup.find("div", class_="product_description")
        if desc_elem:
            detail_data["description"] = desc_elem.get_text(strip=True)

        # 옵션 정보
        option_elements = soup.find_all("span", class_="option_item")
        detail_data["options"] = [opt.get_text(strip=True) for opt in option_elements]

        # 배송 정보
        shipping_elem = soup.find("span", class_="shipping_info")
        if shipping_elem:
            detail_data["shipping_info"] = shipping_elem.get_text(strip=True)

    except Exception as e:
        logger.warning(f"상세 페이지 파싱 오류: {e}")

    return detail_data


def _parse_price(price_text: str) -> float:
    """
    가격 텍스트를 숫자로 변환

    Args:
        price_text: 가격 텍스트 (예: "15,000원")

    Returns:
        가격 (float)
    """
    try:
        # 숫자만 추출
        numbers = re.findall(r"\d+", price_text.replace(",", ""))
        if numbers:
            return float(numbers[0])
    except Exception:
        pass

    return 0.0


def _parse_number(text: str) -> int:
    """
    숫자 텍스트를 정수로 변환

    Args:
        text: 숫자 텍스트 (예: "1,234개")

    Returns:
        숫자 (int)
    """
    try:
        numbers = re.findall(r"\d+", text.replace(",", ""))
        if numbers:
            return int(numbers[0])
    except Exception:
        pass

    return 0


def _parse_rating(rating_text: str) -> float:
    """
    평점 텍스트를 실수로 변환

    Args:
        rating_text: 평점 텍스트 (예: "4.5")

    Returns:
        평점 (float)
    """
    try:
        match = re.search(r"(\d+\.?\d*)", rating_text)
        if match:
            return float(match.group(1))
    except Exception:
        pass

    return 0.0


def _extract_product_id(url: str) -> str:
    """
    URL에서 제품 ID 추출

    Args:
        url: 제품 URL

    Returns:
        제품 ID
    """
    try:
        # 일반적인 네이버 상품 URL: /p/...?
        match = re.search(r"/p/(\d+)", url)
        if match:
            return match.group(1)

        # 다른 패턴: ?productNo=...
        match = re.search(r"productNo=(\d+)", url)
        if match:
            return match.group(1)

    except Exception:
        pass

    return None
