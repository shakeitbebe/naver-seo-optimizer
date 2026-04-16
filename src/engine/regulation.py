"""
식약처 규제 준수 검사
건강기능식품 광고 표현 규제 데이터베이스
"""

import re
from typing import List, Dict
from database.models import get_db_connection
from utils import get_logger

logger = get_logger(__name__)

# 초기 식약처 규제 용어 데이터셋
INITIAL_REGULATION_TERMS = [
    # === 질병 치료·예방 표현 (가장 심각) ===
    # 질환명 + 동사 패턴 (공백 유무 모두 대응)
    {"term": "암 치료", "category": "disease_treatment", "severity": "high"},
    {"term": "암 예방", "category": "disease_treatment", "severity": "high"},
    {"term": "당뇨 개선", "category": "disease_treatment", "severity": "high"},
    {"term": "당뇨 예방", "category": "disease_treatment", "severity": "high"},
    {"term": "당뇨 치료", "category": "disease_treatment", "severity": "high"},
    {"term": "당뇨에 좋은", "category": "disease_treatment", "severity": "high"},
    {"term": "혈압 낮춤", "category": "disease_treatment", "severity": "high"},
    {"term": "혈압 낮추는", "category": "disease_treatment", "severity": "high"},
    {"term": "혈압 조절", "category": "disease_treatment", "severity": "high"},
    {"term": "고혈압 완치", "category": "disease_treatment", "severity": "high"},
    {"term": "고혈압 개선", "category": "disease_treatment", "severity": "high"},
    {"term": "심장질환 치료", "category": "disease_treatment", "severity": "high"},
    {"term": "뇌졸중 예방", "category": "disease_treatment", "severity": "high"},
    {"term": "간경화 완화", "category": "disease_treatment", "severity": "high"},
    {"term": "결핵 치료", "category": "disease_treatment", "severity": "high"},
    {"term": "신부전 개선", "category": "disease_treatment", "severity": "high"},
    {"term": "성병 치료", "category": "disease_treatment", "severity": "high"},
    {"term": "감염증 치료", "category": "disease_treatment", "severity": "high"},
    {"term": "혈당 낮추는", "category": "disease_treatment", "severity": "high"},
    {"term": "콜레스테롤 제거", "category": "disease_treatment", "severity": "high"},
    {"term": "지방간 치료", "category": "disease_treatment", "severity": "high"},
    {"term": "관절염 치료", "category": "disease_treatment", "severity": "high"},
    {"term": "탈모 치료", "category": "disease_treatment", "severity": "high"},
    {"term": "불면증 치료", "category": "disease_treatment", "severity": "high"},
    # === 특정 질환명 단독 언급 ===
    {"term": "치매", "category": "disease_treatment", "severity": "high"},
    {"term": "알츠하이머", "category": "disease_treatment", "severity": "high"},
    {"term": "파킨슨", "category": "disease_treatment", "severity": "high"},
    {"term": "루게릭병", "category": "disease_treatment", "severity": "high"},
    {"term": "백혈병", "category": "disease_treatment", "severity": "high"},
    {"term": "골다공증", "category": "disease_treatment", "severity": "high"},
    {"term": "류마티스", "category": "disease_treatment", "severity": "high"},
    {"term": "천식", "category": "disease_treatment", "severity": "high"},
    {"term": "폐렴", "category": "disease_treatment", "severity": "high"},
    {"term": "비염", "category": "disease_treatment", "severity": "high"},
    {"term": "아토피", "category": "disease_treatment", "severity": "high"},
    {"term": "우울증", "category": "disease_treatment", "severity": "high"},
    {"term": "위염", "category": "disease_treatment", "severity": "high"},
    {"term": "대장암", "category": "disease_treatment", "severity": "high"},
    {"term": "유방암", "category": "disease_treatment", "severity": "high"},
    {"term": "전립선", "category": "disease_treatment", "severity": "medium"},
    # === 입증되지 않은 효능 표현 ===
    {"term": "100% 효과", "category": "unproven_efficacy", "severity": "high"},
    {"term": "기적의 약", "category": "unproven_efficacy", "severity": "high"},
    {"term": "특효", "category": "unproven_efficacy", "severity": "high"},
    {"term": "특효약", "category": "unproven_efficacy", "severity": "high"},
    {"term": "만병통치", "category": "unproven_efficacy", "severity": "high"},
    {"term": "과학적 증명", "category": "unproven_efficacy", "severity": "medium"},
    {"term": "의료진 추천", "category": "unproven_efficacy", "severity": "medium"},
    {"term": "의사가 인정", "category": "unproven_efficacy", "severity": "medium"},
    {"term": "의사 추천", "category": "unproven_efficacy", "severity": "medium"},
    {"term": "약사 추천", "category": "unproven_efficacy", "severity": "medium"},
    {"term": "병원에서 처방", "category": "unproven_efficacy", "severity": "medium"},
    {"term": "임상 실험 완료", "category": "unproven_efficacy", "severity": "medium"},
    {"term": "FDA 승인", "category": "unproven_efficacy", "severity": "medium"},
    # === 과장·최상급 표현 ===
    {"term": "최고의", "category": "superlative_claims", "severity": "medium"},
    {"term": "가장 효과적", "category": "superlative_claims", "severity": "medium"},
    {"term": "유일한 솔루션", "category": "superlative_claims", "severity": "medium"},
    {"term": "최고의 효능", "category": "superlative_claims", "severity": "medium"},
    {"term": "업계 최고", "category": "superlative_claims", "severity": "low"},
    {"term": "1위 판매", "category": "superlative_claims", "severity": "low"},
    {"term": "국내 1위", "category": "superlative_claims", "severity": "low"},
    {"term": "세계 최초", "category": "superlative_claims", "severity": "low"},
    # === 안전성 과장 ===
    {"term": "부작용 없음", "category": "unproven_efficacy", "severity": "medium"},
    {"term": "부작용 없는", "category": "unproven_efficacy", "severity": "medium"},
    {"term": "완전히 안전", "category": "unproven_efficacy", "severity": "medium"},
    {"term": "천연이므로 안전", "category": "unproven_efficacy", "severity": "medium"},
    {"term": "무해한", "category": "unproven_efficacy", "severity": "medium"},
]

# 대체 표현 제안
ALTERNATIVE_SUGGESTIONS = {
    "암 치료": "면역력 증진에 도움",
    "암 예방": "건강 유지에 도움",
    "당뇨 개선": "혈당 관리에 도움",
    "당뇨 예방": "건강한 생활습관에 도움",
    "당뇨 치료": "혈당 관리에 도움",
    "당뇨에 좋은": "건강 유지에 도움",
    "혈압 낮춤": "혈압 건강에 도움",
    "혈압 낮추는": "혈압 건강 유지에 도움",
    "혈압 조절": "혈압 건강에 도움",
    "고혈압 완치": "혈압 관리에 도움",
    "고혈압 개선": "혈압 건강에 도움",
    "심장질환 치료": "심혈관 건강 유지에 도움",
    "기적의 약": "우수한 품질의 제품",
    "특효": "효과적인 성분 함유",
    "특효약": "효과적인 성분 함유",
    "만병통치": "다양한 영양소 함유",
    "100% 효과": "효과적인 제품",
    "최고의 효능": "높은 품질",
    "최고의": "프리미엄",
    "부작용 없음": "일반적으로 안전",
    "부작용 없는": "안전성 검증된",
    "혈당 낮추는": "혈당 건강에 도움을 줄 수 있는",
    "콜레스테롤 제거": "콜레스테롤 건강 유지에 도움",
}


class RegulationChecker:
    """식약처 규제 준수 검사 클래스"""

    def __init__(self):
        """초기화"""
        self._load_regulation_terms()

    def _load_regulation_terms(self):
        """규제 용어 DB에서 로드"""
        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            # 규제 용어 테이블이 비어있으면 초기 데이터 삽입
            cursor.execute("SELECT COUNT(*) as count FROM regulation_terms")
            result = cursor.fetchone()

            if result["count"] == 0:
                self._init_regulation_terms(cursor, conn)

        except Exception as e:
            logger.warning(f"규제 용어 로드 오류: {e}")

        finally:
            conn.close()

    def _init_regulation_terms(self, cursor, conn):
        """초기 규제 용어 삽입"""
        try:
            for term_data in INITIAL_REGULATION_TERMS:
                cursor.execute(
                    """
                    INSERT OR IGNORE INTO regulation_terms
                    (term, category, severity, description, alternative_suggestion)
                    VALUES (?, ?, ?, ?, ?)
                    """,
                    (
                        term_data["term"],
                        term_data["category"],
                        term_data.get("severity", "medium"),
                        f"{term_data['category']} 규제 용어",
                        ALTERNATIVE_SUGGESTIONS.get(
                            term_data["term"], "표현 수정 필요"
                        ),
                    ),
                )

            conn.commit()
            logger.info(f"{len(INITIAL_REGULATION_TERMS)}개 규제 용어 초기화")

        except Exception as e:
            logger.warning(f"규제 용어 초기화 오류: {e}")
            conn.rollback()

    def check_violations(self, text: str) -> List[Dict]:
        """
        텍스트에서 규제 위반 사항 검사

        Args:
            text: 검사할 텍스트 (제품명, 설명 등)

        Returns:
            위반 사항 리스트
            [
                {
                    'term': '암 치료',
                    'category': 'disease_treatment',
                    'severity': 'high',
                    'suggestion': '면역력 증진에 도움'
                },
                ...
            ]
        """
        violations = []
        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            cursor.execute("SELECT * FROM regulation_terms")
            regulation_terms = cursor.fetchall()

            text_lower = text.lower()

            for term_row in regulation_terms:
                term = term_row["term"]
                category = term_row["category"]
                severity = term_row["severity"]
                suggestion = term_row["alternative_suggestion"]

                # 한글은 단어 경계(\b)를 지원하지 않으므로 단순 포함 검사
                if re.escape(term.lower()) in text_lower or term.lower() in text_lower:
                    violations.append(
                        {
                            "term": term,
                            "category": category,
                            "severity": severity,
                            "suggestion": suggestion,
                        }
                    )

        except Exception as e:
            logger.warning(f"규제 위반 검사 오류: {e}")

        finally:
            conn.close()

        return violations

    def suggest_alternatives(self, violation_term: str) -> str:
        """
        위반 용어에 대한 대체 표현 제안

        Args:
            violation_term: 위반 용어

        Returns:
            대체 표현 제안
        """
        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            cursor.execute(
                """
                SELECT alternative_suggestion
                FROM regulation_terms
                WHERE term = ?
                """,
                (violation_term,),
            )

            result = cursor.fetchone()

            if result:
                return result["alternative_suggestion"]

        except Exception as e:
            logger.warning(f"대체 표현 제안 오류: {e}")

        finally:
            conn.close()

        return "표현 수정 필요"

    def get_violation_severity(self, violations: List[Dict]) -> str:
        """
        위반 사항들의 최대 심각도 반환

        Args:
            violations: 위반 사항 리스트

        Returns:
            'high', 'medium', 'low', 'none'
        """
        if not violations:
            return "none"

        severity_order = {"high": 3, "medium": 2, "low": 1, "none": 0}
        max_severity = max(
            severity_order.get(v["severity"], 0) for v in violations
        )

        for severity, order in severity_order.items():
            if order == max_severity:
                return severity

        return "none"

    def calculate_compliance_score(self, violations: List[Dict]) -> float:
        """
        규제 준수 점수 계산 (0-100)

        Args:
            violations: 위반 사항 리스트

        Returns:
            규제 준수 점수
        """
        if not violations:
            return 100.0

        severity_penalty = {
            "high": 20,  # 심각한 위반: 20점 감점
            "medium": 10,  # 중간 위반: 10점 감점
            "low": 5,  # 경미한 위반: 5점 감점
        }

        total_penalty = 0

        for violation in violations:
            severity = violation.get("severity", "medium")
            total_penalty += severity_penalty.get(severity, 5)

        # 최대 100점 감점으로 제한
        final_score = max(0.0, 100.0 - total_penalty)

        return final_score
