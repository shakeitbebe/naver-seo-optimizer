"""
공용 유틸리티 함수
로깅, 날짜 헬퍼, JSON 직렬화 등
"""

import logging
import json
from datetime import datetime, timedelta
from pathlib import Path
from config import LOG_CONFIG

# 로거 인스턴스 캐시
_loggers = {}


def get_logger(name: str) -> logging.Logger:
    """
    모듈 이름에 따른 로거 반환
    싱글톤 패턴으로 동일 로거 재사용

    Args:
        name: 모듈 이름 (보통 __name__)

    Returns:
        로거 인스턴스
    """
    if name in _loggers:
        return _loggers[name]

    logger = logging.getLogger(name)
    logger.setLevel(LOG_CONFIG["level"])

    # 파일 핸들러
    log_file = Path(LOG_CONFIG["file"])
    log_file.parent.mkdir(parents=True, exist_ok=True)

    file_handler = logging.FileHandler(log_file)
    file_handler.setLevel(logging.DEBUG)

    # 콘솔 핸들러
    console_handler = logging.StreamHandler()
    console_handler.setLevel(logging.INFO)

    # 포매터
    formatter = logging.Formatter(LOG_CONFIG["format"])
    file_handler.setFormatter(formatter)
    console_handler.setFormatter(formatter)

    # 핸들러 추가 (중복 추가 방지)
    if not logger.handlers:
        logger.addHandler(file_handler)
        logger.addHandler(console_handler)

    _loggers[name] = logger
    return logger


def get_today() -> str:
    """
    현재 날짜를 YYYY-MM-DD 형식으로 반환

    Returns:
        현재 날짜 문자열
    """
    return datetime.now().strftime("%Y-%m-%d")


def get_date_range(days: int) -> tuple:
    """
    N일 전부터 오늘까지의 날짜 범위 반환

    Args:
        days: 과거 일수

    Returns:
        (start_date, end_date) tuple in YYYY-MM-DD format
    """
    end_date = datetime.now()
    start_date = end_date - timedelta(days=days)

    return (
        start_date.strftime("%Y-%m-%d"),
        end_date.strftime("%Y-%m-%d"),
    )


def parse_date(date_string: str) -> datetime:
    """
    YYYY-MM-DD 형식의 문자열을 datetime으로 변환

    Args:
        date_string: 날짜 문자열

    Returns:
        datetime 객체
    """
    try:
        return datetime.strptime(date_string, "%Y-%m-%d")
    except ValueError:
        return None


def to_dict(obj) -> dict:
    """
    dataclass 또는 dict 객체를 딕셔너리로 변환

    Args:
        obj: 변환할 객체

    Returns:
        딕셔너리
    """
    if hasattr(obj, "__dataclass_fields__"):
        from dataclasses import asdict

        return asdict(obj)

    if isinstance(obj, dict):
        return obj

    return vars(obj)


def to_json(obj, indent: int = 2) -> str:
    """
    객체를 JSON 문자열로 직렬화

    Args:
        obj: 객체
        indent: JSON 들여쓰기

    Returns:
        JSON 문자열
    """
    try:
        return json.dumps(to_dict(obj), ensure_ascii=False, indent=indent)
    except TypeError:
        return json.dumps(str(obj), ensure_ascii=False, indent=indent)


def format_price(price: float) -> str:
    """
    가격을 한국 통화 형식으로 포맷

    Args:
        price: 가격

    Returns:
        포맷된 가격 문자열
    """
    if price is None or price == 0:
        return "정보 없음"

    return f"{int(price):,}원"


def format_percentage(value: float, decimals: int = 1) -> str:
    """
    백분율로 포맷

    Args:
        value: 값 (0-100)
        decimals: 소수점 자리

    Returns:
        포맷된 백분율 문자열
    """
    return f"{value:.{decimals}f}%"


def format_score(score: float) -> str:
    """
    점수를 포맷 (0-100)

    Args:
        score: 점수

    Returns:
        포맷된 점수 문자열
    """
    return f"{score:.1f}/100"


def clamp(value: float, min_val: float, max_val: float) -> float:
    """
    값을 최소-최대 범위로 제한

    Args:
        value: 값
        min_val: 최솟값
        max_val: 최댓값

    Returns:
        제한된 값
    """
    return max(min_val, min(value, max_val))


def normalize(value: float, min_val: float, max_val: float) -> float:
    """
    값을 0-1 범위로 정규화

    Args:
        value: 값
        min_val: 최솟값
        max_val: 최댓값

    Returns:
        정규화된 값 (0-1)
    """
    if max_val == min_val:
        return 0.5

    return (value - min_val) / (max_val - min_val)


def get_score_description(score: float) -> str:
    """
    점수에 따른 설명 반환

    Args:
        score: 점수 (0-100)

    Returns:
        설명 문자열
    """
    if score >= 90:
        return "매우 우수"
    elif score >= 75:
        return "좋음"
    elif score >= 60:
        return "보통"
    elif score >= 45:
        return "개선 필요"
    else:
        return "심각"


def get_severity_badge(severity: str) -> str:
    """
    심각도 레벨에 대한 배지 반환

    Args:
        severity: 심각도 ('high', 'medium', 'low')

    Returns:
        배지 문자열
    """
    badges = {
        "high": "🔴 심각",
        "medium": "🟡 중간",
        "low": "🟢 경미",
    }

    return badges.get(severity, "⚪ 알 수 없음")
