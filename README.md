# 네이버 스마트스토어 상품 상위 노출 최적화 공식 제안기

> 네이버 쇼핑 1페이지 진입을 위한 상품 세팅 최적화 도구

## 빠른 시작

```bash
cd src
pip install -r requirements.txt
playwright install chromium --with-deps
python -c "from database.models import init_db; init_db()"
streamlit run app.py
```

→ 브라우저에서 `http://localhost:8501` 접속

## 핵심 개념: IOS 점수

| 항목 | 가중치 |
|------|--------|
| 키워드 위치 | 25% |
| 키워드 다양성 | 20% |
| 카테고리 정합도 | 15% |
| 옵션 충실도 | 15% |
| 가격 경쟁력 | 15% |
| 규제 준수 | 10% |

> **설계 결정 전체는 CONTEXT.md 를 반드시 먼저 읽을 것**
