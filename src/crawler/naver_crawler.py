"""
네이버 쇼핑 크롤러
Playwright를 사용한 비동기 크롤링
"""

import asyncio
import random
import time
from datetime import datetime
from typing import List, Dict, Any

from playwright.async_api import async_playwright, Page, Browser
from config import CRAWLER_CONFIG, CATEGORIES, USER_AGENTS
from crawler.parser import parse_product_list
from database.queries import insert_snapshot
from utils import get_logger

logger = get_logger(__name__)


class NaverShoppingCrawler:
    """네이버 쇼핑 크롤러"""

    def __init__(self):
        self.browser: Browser = None
        self.config = CRAWLER_CONFIG
        self.user_agents = USER_AGENTS

    async def _get_random_delay(self) -> float:
        """
        랜덤 지연 시간 반환 (10-15초)
        """
        return random.uniform(self.config["delay_min"], self.config["delay_max"])

    async def _get_random_user_agent(self) -> str:
        """
        랜덤 User-Agent 반환
        """
        return random.choice(self.user_agents)

    async def _setup_page(self, page: Page) -> None:
        """
        페이지 기본 설정
        (User-Agent, viewport, 타임아웃 등)
        """
        await page.set_viewport_size({"width": 1280, "height": 720})
        user_agent = await self._get_random_user_agent()
        await page.set_extra_http_headers({"User-Agent": user_agent})

    async def _navigate_with_retry(
        self, page: Page, url: str, max_retries: int = 3
    ) -> bool:
        """
        재시도 로직이 포함된 페이지 탐색

        Args:
            page: Playwright 페이지 객체
            url: 탐색할 URL
            max_retries: 최대 재시도 횟수

        Returns:
            성공 여부
        """
        for attempt in range(max_retries):
            try:
                await page.goto(url, wait_until="networkidle", timeout=self.config["timeout"] * 1000)
                return True

            except Exception as e:
                logger.warning(
                    f"페이지 탐색 실패 (시도 {attempt + 1}/{max_retries}): {e}"
                )

                if attempt < max_retries - 1:
                    delay = await self._get_random_delay()
                    await asyncio.sleep(delay)

        logger.error(f"최대 재시도 횟수 초과: {url}")
        return False

    async def _scroll_and_load(self, page: Page, scroll_count: int = 3) -> None:
        """
        페이지 스크롤로 동적 콘텐츠 로드

        Args:
            page: Playwright 페이지 객체
            scroll_count: 스크롤 횟수
        """
        for _ in range(scroll_count):
            await page.evaluate("window.scrollBy(0, window.innerHeight)")
            await asyncio.sleep(1)

    async def crawl_category(
        self, category_name: str, limit: int = 40
    ) -> List[Dict[str, Any]]:
        """
        한 카테고리의 상위 N개 제품 크롤링

        Args:
            category_name: 카테고리명 (영양제, 비타민제, 효소)
            limit: 수집할 제품 수

        Returns:
            제품 정보 리스트
        """
        if category_name not in CATEGORIES:
            logger.error(f"지원하지 않는 카테고리: {category_name}")
            return []

        products = []

        try:
            async with async_playwright() as p:
                self.browser = await p.chromium.launch(headless=self.config["headless"])
                page = await self.browser.new_page()

                try:
                    await self._setup_page(page)

                    url = CATEGORIES[category_name]["naver_url"]
                    logger.info(f"크롤링 시작: {category_name}")

                    # 페이지 탐색
                    if not await self._navigate_with_retry(page, url):
                        logger.error(f"{category_name} 페이지 로드 실패")
                        return products

                    # 동적 콘텐츠 로드
                    await self._scroll_and_load(page)

                    # HTML 파싱
                    html = await page.content()
                    products = parse_product_list(html)

                    # 제한된 개수까지만 반환
                    products = products[:limit]

                    logger.info(
                        f"{category_name} 크롤링 완료: {len(products)}개 제품"
                    )

                    # 요청 간 지연
                    delay = await self._get_random_delay()
                    await asyncio.sleep(delay)

                finally:
                    await page.close()

        except Exception as e:
            logger.error(f"크롤링 오류 ({category_name}): {e}")

        finally:
            if self.browser:
                await self.browser.close()

        return products

    async def crawl_all_categories(self) -> Dict[str, List[Dict[str, Any]]]:
        """
        모든 카테고리 순차적 크롤링

        Returns:
            {
                '영양제': [...],
                '비타민제': [...],
                '효소': [...]
            }
        """
        all_products = {}

        try:
            async with async_playwright() as p:
                self.browser = await p.chromium.launch(
                    headless=self.config["headless"]
                )

                for category_name in CATEGORIES.keys():
                    try:
                        page = await self.browser.new_page()

                        try:
                            await self._setup_page(page)

                            url = CATEGORIES[category_name]["naver_url"]
                            logger.info(f"크롤링 시작: {category_name}")

                            if await self._navigate_with_retry(page, url):
                                await self._scroll_and_load(page)
                                html = await page.content()
                                products = parse_product_list(html)
                                all_products[category_name] = products[
                                    : self.config["products_per_category"]
                                ]
                                logger.info(
                                    f"{category_name}: {len(all_products[category_name])}개"
                                )
                            else:
                                all_products[category_name] = []
                                logger.warning(f"{category_name} 크롤링 실패")

                            # 요청 간 지연
                            delay = await self._get_random_delay()
                            await asyncio.sleep(delay)

                        finally:
                            await page.close()

                    except Exception as e:
                        logger.error(f"{category_name} 크롤링 중 오류: {e}")
                        all_products[category_name] = []

        except Exception as e:
            logger.error(f"크롤러 초기화 오류: {e}")

        finally:
            if self.browser:
                await self.browser.close()

        return all_products


def run_crawl_all_categories() -> Dict[str, List[Dict[str, Any]]]:
    """
    비동기 크롤링 실행 (동기 래퍼)

    Returns:
        크롤링 결과
    """
    crawler = NaverShoppingCrawler()
    return asyncio.run(crawler.crawl_all_categories())


if __name__ == "__main__":
    results = run_crawl_all_categories()
    for category, products in results.items():
        print(f"{category}: {len(products)}개 수집")
