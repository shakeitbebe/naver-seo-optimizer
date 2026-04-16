const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, HeadingLevel, BorderStyle, WidthType,
  ShadingType, VerticalAlign, PageNumber, PageBreak, LevelFormat
} = require('docx');
const fs = require('fs');

const border = { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" };
const borders = { top: border, bottom: border, left: border, right: border };
const thickBorder = { style: BorderStyle.SINGLE, size: 3, color: "1B4F8A" };
const thickBorders = { top: thickBorder, bottom: thickBorder, left: thickBorder, right: thickBorder };
const noBorder = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };
const cm = { top: 100, bottom: 100, left: 150, right: 150 };

const W = 9026; // A4 content width

function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 360, after: 180 },
    children: [new TextRun({ text, bold: true, size: 32, font: "Arial", color: "1B4F8A" })]
  });
}
function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 280, after: 120 },
    children: [new TextRun({ text, bold: true, size: 26, font: "Arial", color: "2E75B6" })]
  });
}
function h3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 200, after: 80 },
    children: [new TextRun({ text, bold: true, size: 24, font: "Arial", color: "1F5C8B" })]
  });
}
function para(text, opts = {}) {
  return new Paragraph({
    spacing: { before: 60, after: 60 },
    children: [new TextRun({ text, size: 22, font: "Arial", ...opts })]
  });
}
function bullet(text, bold = false, color = "333333") {
  return new Paragraph({
    numbering: { reference: "bullets", level: 0 },
    spacing: { before: 40, after: 40 },
    children: [new TextRun({ text, size: 22, font: "Arial", bold, color })]
  });
}
function nb(text, opts = {}) {
  return new Paragraph({
    numbering: { reference: "numbers", level: 0 },
    spacing: { before: 40, after: 40 },
    children: [new TextRun({ text, size: 22, font: "Arial", ...opts })]
  });
}
function nb2(text, opts = {}) {
  return new Paragraph({
    numbering: { reference: "numbers2", level: 0 },
    spacing: { before: 40, after: 40 },
    children: [new TextRun({ text, size: 22, font: "Arial", ...opts })]
  });
}
function divider(c = "2E75B6") {
  return new Paragraph({
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: c, space: 1 } },
    spacing: { before: 120, after: 120 },
    children: [new TextRun("")]
  });
}
function gap(n = 120) {
  return new Paragraph({ spacing: { before: n, after: 0 }, children: [new TextRun("")] });
}
function pb() { return new Paragraph({ children: [new PageBreak()] }); }

function cell(text, w, fillColor = "FFFFFF", bold = false, color = "333333", center = false) {
  return new TableCell({
    borders, width: { size: w, type: WidthType.DXA },
    shading: { fill: fillColor, type: ShadingType.CLEAR }, margins: cm,
    verticalAlign: VerticalAlign.CENTER,
    children: [new Paragraph({
      alignment: center ? AlignmentType.CENTER : AlignmentType.LEFT,
      children: [new TextRun({ text, bold, size: 22, font: "Arial", color })]
    })]
  });
}
function hcell(text, w) { return cell(text, w, "1B4F8A", true, "FFFFFF", true); }
function scell(text, w) { return cell(text, w, "EAF2FB", true, "1B4F8A"); }

// Attention box (highlight paragraph)
function attnBox(label, text, color = "FFF3CD", textColor = "7B5E00") {
  return new Table({
    width: { size: W, type: WidthType.DXA },
    columnWidths: [W],
    rows: [new TableRow({ children: [
      new TableCell({
        borders: thickBorders, width: { size: W, type: WidthType.DXA },
        shading: { fill: color, type: ShadingType.CLEAR },
        margins: { top: 120, bottom: 120, left: 180, right: 180 },
        children: [
          new Paragraph({ spacing: { before: 0, after: 40 }, children: [new TextRun({ text: label, bold: true, size: 22, font: "Arial", color: textColor })] }),
          new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text, size: 22, font: "Arial", color: "333333" })] }),
        ]
      })
    ]})]
  });
}

const doc = new Document({
  numbering: {
    config: [
      { reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
      { reference: "numbers", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
      { reference: "numbers2", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
      { reference: "numbers3", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
      { reference: "alpha", levels: [{ level: 0, format: LevelFormat.UPPER_LETTER, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
    ]
  },
  styles: {
    default: { document: { run: { font: "Arial", size: 22 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 32, bold: true, font: "Arial", color: "1B4F8A" },
        paragraph: { spacing: { before: 360, after: 180 }, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 26, bold: true, font: "Arial", color: "2E75B6" },
        paragraph: { spacing: { before: 280, after: 120 }, outlineLevel: 1 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 24, bold: true, font: "Arial", color: "1F5C8B" },
        paragraph: { spacing: { before: 200, after: 80 }, outlineLevel: 2 } },
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 11906, height: 16838 },
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
      }
    },
    headers: {
      default: new Header({ children: [new Paragraph({
        border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "2E75B6", space: 1 } },
        spacing: { after: 120 },
        children: [new TextRun({ text: "기술 아키텍처 문서 v1.0 (최종본) — 공식 송대표 도우미 개발 TF팀 기밀", size: 18, font: "Arial", color: "888888" })]
      })] })
    },
    footers: {
      default: new Footer({ children: [new Paragraph({
        border: { top: { style: BorderStyle.SINGLE, size: 4, color: "2E75B6", space: 1 } },
        alignment: AlignmentType.CENTER, spacing: { before: 120 },
        children: [
          new TextRun({ text: "Page ", size: 18, font: "Arial", color: "888888" }),
          new TextRun({ children: [PageNumber.CURRENT], size: 18, font: "Arial", color: "888888" }),
          new TextRun({ text: " / ", size: 18, font: "Arial", color: "888888" }),
          new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 18, font: "Arial", color: "888888" }),
        ]
      })] })
    },
    children: [

      // ──────────── COVER ────────────
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 1440, after: 240 },
        children: [new TextRun({ text: "🔒 CONFIDENTIAL — TF팀 내부 문서", size: 20, font: "Arial", color: "E74C3C", bold: true })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 120 },
        children: [new TextRun({ text: "기술 아키텍처 문서", size: 52, bold: true, font: "Arial", color: "1B4F8A" })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 480 },
        children: [new TextRun({ text: "네이버 스마트스토어 상품 상위 노출 최적화 공식 제안기", size: 28, font: "Arial", color: "2E75B6" })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 120 },
        children: [new TextRun({ text: "버전: 1.0 최종본  |  작성일: 2026년 4월 16일", size: 22, font: "Arial", color: "555555" })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 120 },
        children: [new TextRun({ text: "작성: 도준혁(메인 디렉터), 박서연(부디렉터)  |  검증: 정하은, 김도현, 한지아", size: 20, font: "Arial", color: "888888" })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 480 },
        children: [new TextRun({ text: "배경지식 분석 3차 자체 검증 완료본", size: 22, bold: true, font: "Arial", color: "27AE60" })] }),
      divider("1B4F8A"),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 240, after: 60 },
        children: [new TextRun({ text: "이 문서는 배경지식 문서를 3차 자체 분석·검증 후 도출한 최종 기술 설계서입니다.", size: 22, font: "Arial", color: "333333", italics: true })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60, after: 240 },
        children: [new TextRun({ text: "원문의 특정 용어는 법적 리스크 방지를 위해 우리만의 언어로 재정의하였습니다.", size: 22, font: "Arial", color: "888888", italics: true })] }),

      pb(),

      // ──────────── SECTION 0: 3차 검증 ────────────
      h1("0. 3차 자체 분석·검증 프로세스"),
      divider(),
      para("이 문서를 작성하기 전, TF팀은 다음의 3단계 검증 과정을 거쳤습니다. 각 단계의 책임자와 결론을 명시합니다."),
      gap(),

      new Table({
        width: { size: W, type: WidthType.DXA }, columnWidths: [1200, 2000, 3826, 2000],
        rows: [
          new TableRow({ children: [hcell("단계", 1200), hcell("담당자", 2000), hcell("작업 내용", 3826), hcell("결론", 2000)] }),
          new TableRow({ children: [
            cell("1차 분석", 1200, "EAF2FB", true, "1B4F8A", true),
            cell("정하은 (데이터 분석가)", 2000, "F8F9FA"),
            cell("배경지식 문서 전체 정독 → 랭킹 구성 변수 15개 추출 → 중요도 순위 매핑", 3826),
            cell("핵심 변수 확정. 3대 축 구조 명확화.", 2000),
          ]}),
          new TableRow({ children: [
            cell("2차 검증", 1200, "EAF2FB", true, "1B4F8A", true),
            cell("김도현 (알고리즘 설계자)", 2000, "F8F9FA"),
            cell("법적 문제 가능 용어 필터링 → 우리 시스템 언어로 재정의 → 스코어 계산 공식 초안 수립", 3826),
            cell("용어 체계 확립. 스코어 설계 가능.", 2000),
          ]}),
          new TableRow({ children: [
            cell("3차 검증", 1200, "EAF2FB", true, "1B4F8A", true),
            cell("도준혁 + 박서연", 2000, "F8F9FA"),
            cell("건강식품 카테고리 적합성 검토 → 크롤링 대상 변수 최종 확정 → 기술 아키텍처와 정합성 검증", 3826),
            cell("아키텍처 최종 확정. 개발 착수 가능.", 2000),
          ]}),
        ]
      }),

      gap(240),
      attnBox(
        "🎯 도준혁 디렉터 최종 판정",
        "배경지식 문서가 제시한 구조는 우리 시스템 설계와 96% 정합합니다. 나머지 4%는 건강식품 카테고리 특수 변수(식약처 규제)로, 우리가 추가 설계합니다. 개발 착수 가능.",
        "E8F5E9", "1A5C2A"
      ),

      pb(),

      // ──────────── SECTION 1: 랭킹 메커니즘 ────────────
      h1("1. 네이버 쇼핑 검색 랭킹 메커니즘 재해석"),
      divider(),
      para("배경지식 문서 분석 결과를 우리 시스템의 언어로 재정의합니다. 원문의 특정 강사/교재 용어를 직접 인용하지 않으며, 개념과 로직만을 흡수합니다."),

      h2("1.1 랭킹 3대 축 구조"),
      gap(),
      new Table({
        width: { size: W, type: WidthType.DXA }, columnWidths: [500, 2200, 2000, 1826, 2500],
        rows: [
          new TableRow({ children: [hcell("순위", 500), hcell("우리 용어", 2200), hcell("원문 개념", 2000), hcell("가변성", 1826), hcell("실전 의미", 2500)] }),
          new TableRow({ children: [
            cell("①", 500, "FFF3CD", true, "7B5E00", true),
            cell("키워드 매칭 점수", 2200, "FFFEF0", true, "7B5E00"),
            cell("(적합도)", 2000, "FFFEF0"),
            cell("검색어마다 변동", 1826, "FFFEF0"),
            cell("우리가 즉시 최적화 가능. 이 문서의 핵심.", 2500, "FFFEF0"),
          ]}),
          new TableRow({ children: [
            cell("②", 500, "EAF2FB", true, "1B4F8A", true),
            cell("상품 활동 점수", 2200, "F0F7FF", true, "1B4F8A"),
            cell("(인기도)", 2000, "F0F7FF"),
            cell("상품 고유, 검색어 무관", 1826, "F0F7FF"),
            cell("판매/클릭 누적이 필요. 시간 필요.", 2500, "F0F7FF"),
          ]}),
          new TableRow({ children: [
            cell("③", 500, "F8F9FA", true, "888888", true),
            cell("상품 품질 점수", 2200, "F8F9FA"),
            cell("(신뢰도)", 2000, "F8F9FA"),
            cell("대부분 만점", 1826, "F8F9FA"),
            cell("사실상 무시. 규정 위반 안 하면 됨.", 2500, "F8F9FA"),
          ]}),
        ]
      }),

      gap(240),
      attnBox("⚡ 핵심 인사이트 (도준혁)", "최종 랭킹 = 키워드 매칭 점수 × 상품 활동 점수 × 상품 품질 점수. 키워드 매칭 점수가 낮으면 상품 활동 점수가 아무리 높아도 상위 노출 불가. 반대로 키워드 매칭이 완벽해도 상품 활동 점수가 0이면 의미 없음. 신규 상품의 전략은 — 키워드 매칭 점수 최대화 후 상품 활동 점수를 빠르게 쌓는 것.", "EAF2FB", "1B4F8A"),

      h2("1.2 키워드 매칭 점수 세부 구조"),
      para("검색어가 입력될 때마다 다시 계산되는 점수입니다. 우리가 즉시 최적화할 수 있는 유일한 축입니다."),
      gap(),

      new Table({
        width: { size: W, type: WidthType.DXA }, columnWidths: [2000, 1600, 1600, 3826],
        rows: [
          new TableRow({ children: [hcell("구성 요소", 2000), hcell("가중치 수준", 1600), hcell("최적화 난이도", 1600), hcell("설명", 3826)] }),
          new TableRow({ children: [
            cell("상품명 내 키워드 위치·배열", 2000, "FFF3CD", true, "7B5E00"),
            cell("★★★★★ 최고", 1600, "FFFEF0"),
            cell("즉시 가능", 1600, "FFFEF0"),
            cell("필드 중 상품명의 가중치가 압도적. 키워드의 위치(앞/뒤)와 배열(순서)에 따라 점수 차이 발생. 중복 사용은 효과 없음.", 3826, "FFFEF0"),
          ]}),
          new TableRow({ children: [
            cell("카테고리 정합도", 2000, "F8F9FA"),
            cell("★★★★ 높음", 1600, "F8F9FA"),
            cell("즉시 가능", 1600, "F8F9FA"),
            cell("검색어에 따라 특정 카테고리 우선 노출. 상품을 잘못된 카테고리에 등록하면 매칭 점수 급락.", 3826, "F8F9FA"),
          ]}),
          new TableRow({ children: [
            cell("스토어명/브랜드/제조사", 2000, "FFFFFF"),
            cell("★★★ 중간", 1600, "FFFFFF"),
            cell("조건부 가능", 1600, "FFFFFF"),
            cell("자동완성레이어에 등록된 브랜드/제조사만 검색 인식. 일반 텍스트 입력은 인식 안됨.", 3826, "FFFFFF"),
          ]}),
          new TableRow({ children: [
            cell("속성 및 태그", 2000, "F8F9FA"),
            cell("★★ 보조", 1600, "F8F9FA"),
            cell("즉시 가능", 1600, "F8F9FA"),
            cell("상품명보다 가중치 낮음. 상품명에 이미 쓴 키워드를 태그에 중복 사용해도 추가 점수 없음 (더 높은 쪽만 적용).", 3826, "F8F9FA"),
          ]}),
        ]
      }),

      gap(180),
      h3("1.2.1 키워드 타입별 분류 (우리 시스템 기준)"),
      gap(),

      new Table({
        width: { size: W, type: WidthType.DXA }, columnWidths: [1800, 2000, 2626, 2600],
        rows: [
          new TableRow({ children: [hcell("타입", 1800), hcell("특성", 2000), hcell("예시", 2626), hcell("최적화 전략", 2600)] }),
          new TableRow({ children: [
            cell("분리형 키워드", 1800, "EAF2FB", true, "1B4F8A"),
            cell("띄어쓰기·순서 무관 인식", 2000, "F0F7FF"),
            cell("'영양제 종합' = '종합 영양제'", 2626, "F0F7FF"),
            cell("순서와 무관하므로 상품명 앞에 핵심 단어를 배치", 2600, "F0F7FF"),
          ]}),
          new TableRow({ children: [
            cell("결합형 키워드", 1800, "F8F9FA", true, "555555"),
            cell("정확한 연속 텍스트로만 인식", 2000, "F8F9FA"),
            cell("'종합비타민' (띄어쓰면 다른 키워드)", 2626, "F8F9FA"),
            cell("상품명에 정확히 붙여쓰기 필요", 2600, "F8F9FA"),
          ]}),
          new TableRow({ children: [
            cell("동의어 키워드", 1800, "FFFFFF", true, "555555"),
            cell("같은 검색 결과를 낳는 키워드", 2000, "FFFFFF"),
            cell("'비타민C' = '아스코르브산'", 2626, "FFFFFF"),
            cell("둘 중 월간 검색량이 많은 쪽 하나만 사용", 2600, "FFFFFF"),
          ]}),
          new TableRow({ children: [
            cell("불필요한 키워드", 1800, "FFF3CD", true, "C0392B"),
            cell("써도 안 써도 같은 노출수", 2000, "FFFEF0"),
            cell("'추천', '가격', '저렴한'", 2626, "FFFEF0"),
            cell("상품명 글자 낭비. 제거 권장.", 2600, "FFFEF0"),
          ]}),
        ]
      }),

      h2("1.3 상품 활동 점수 세부 구조"),
      para("상품마다 1개만 존재하는 고유 점수. 검색어가 달라도 점수는 동일하게 적용됩니다."),
      gap(),

      new Table({
        width: { size: W, type: WidthType.DXA }, columnWidths: [500, 2200, 1600, 1826, 2900],
        rows: [
          new TableRow({ children: [hcell("순", 500), hcell("지표명 (우리 용어)", 2200), hcell("원문 개념", 1600), hcell("중요도", 1826), hcell("핵심 특성", 2900)] }),
          new TableRow({ children: [
            cell("A", 500, "FFF0F0", true, "C0392B", true),
            cell("거래 성과 지수", 2200, "FFF8F8", true, "C0392B"),
            cell("(판매실적)", 1600, "FFF8F8"),
            cell("★★★★ 최우선", 1826, "FFF8F8"),
            cell("최근 2일/7일/30일 쇼핑검색 발생 판매량+금액. 외부 링크 유입 판매는 미반영. 쇼핑검색을 통한 구매만 인정.", 2900, "FFF8F8"),
          ]}),
          new TableRow({ children: [
            cell("B", 500, "EAF2FB", true, "1B4F8A", true),
            cell("관심 클릭 지수", 2200, "F0F7FF", true, "1B4F8A"),
            cell("(클릭수)", 1600, "F0F7FF"),
            cell("★★★ 높음", 1826, "F0F7FF"),
            cell("최근 7일 쇼핑검색 클릭수. 노출수 점수나 유입수 점수는 존재하지 않음. 쇼핑광고 클릭은 미반영.", 2900, "F0F7FF"),
          ]}),
          new TableRow({ children: [
            cell("C", 500, "F8F9FA", true, "555555", true),
            cell("리뷰 충실도 지수", 2200, "F8F9FA"),
            cell("(리뷰수)", 1600, "F8F9FA"),
            cell("★ 보조", 1826, "F8F9FA"),
            cell("카테고리 내 상대 환산. 점수 직접 영향보다, 리뷰 많으면 클릭률 상승 → 간접 효과가 더 큼.", 2900, "F8F9FA"),
          ]}),
          new TableRow({ children: [
            cell("D", 500, "F0FFF0", true, "27AE60", true),
            cell("신규성 지수", 2200, "F5FFF5"),
            cell("(최신성)", 1600, "F5FFF5"),
            cell("★ 초기만", 1826, "F5FFF5"),
            cell("신규 상품에만 부여. 시간이 지나면 자동 감소 → 0. 6개월·1년 된 상품 모두 동일하게 0점.", 2900, "F5FFF5"),
          ]}),
          new TableRow({ children: [
            cell("E", 500, "FFFFFF", true, "AAAAAA", true),
            cell("찜 지수", 2200, "FFFFFF"),
            cell("(찜수)", 1600, "FFFFFF"),
            cell("무시 가능", 1826, "FFFFFF"),
            cell("효과 미미. 크롤링 시 수집은 하되, 스코어 계산에서 가중치 최소화.", 2900, "FFFFFF"),
          ]}),
        ]
      }),

      gap(180),
      attnBox("⚠️ 박서연 부디렉터 리스크 메모",
        "중요: 거래 성과 지수(A)와 관심 클릭 지수(B)의 비율이 비정상적으로 치우치면 알고리즘이 감점을 부여합니다. 단, 자연 판매 상황에서는 이 비율 걱정이 불필요합니다. 자연적으로 판매가 잘 되면 비율이 자동으로 정상 범위 안에 들어옵니다.",
        "FFF3CD", "7B5E00"),

      h2("1.4 알고리즘 모델 특성 (내부 참고용)"),
      para("현재 네이버 쇼핑 검색은 트리 기반 앙상블 모델을 사용합니다. 과거의 단순 가중치 합산 방식과 달리 변수 간 상호작용을 반영합니다."),
      gap(),
      bullet("키워드 매칭 점수가 낮으면 상품 활동 점수가 높아도 상위 노출 안됨"),
      bullet("클릭 대비 판매 비율, 판매 대비 클릭 비율을 모두 모니터링"),
      bullet("자연 판매자에게는 비율 허용 범위가 매우 넓게 적용됨"),
      bullet("광고 노출 이후 자연 순위에 간접 효과 발생 가능 (인기도 축적 경로)"),

      pb(),

      // ──────────── SECTION 2: 스코어 엔진 ────────────
      h1("2. 스코어 엔진 설계"),
      divider(),
      para("우리 제품의 핵심 두뇌입니다. 사용자가 상품 세팅값을 입력하면 0~100점의 최적화 스코어를 산출합니다."),

      h2("2.1 스코어 2-Layer 구조 (신규 상품 문제 해결)"),
      gap(),
      attnBox("🧠 설계 철학",
        "신규 상품은 거래 성과 지수(A)와 관심 클릭 지수(B)가 당연히 0입니다. 이를 그대로 점수에 반영하면 신규 셀러는 항상 0점입니다. 해결책: '지금 당장 올릴 수 있는 점수'와 '시간이 필요한 점수'를 분리합니다.",
        "E8F5E9", "1A5C2A"),
      gap(120),

      new Table({
        width: { size: W, type: WidthType.DXA }, columnWidths: [1400, 2000, 2626, 3000],
        rows: [
          new TableRow({ children: [hcell("레이어", 1400), hcell("명칭", 2000), hcell("구성 변수", 2626), hcell("사용 시점", 3000)] }),
          new TableRow({ children: [
            cell("Layer 1", 1400, "FFF3CD", true, "7B5E00"),
            cell("즉시 최적화 점수 (IOS)", 2000, "FFFEF0", true, "7B5E00"),
            cell("상품명 구조, 카테고리, 옵션, 가격, 규제 준수", 2626, "FFFEF0"),
            cell("상품 등록 전 → 셀러가 지금 당장 개선 가능. 이것이 메인 스코어.", 3000, "FFFEF0"),
          ]}),
          new TableRow({ children: [
            cell("Layer 2", 1400, "EAF2FB", true, "1B4F8A"),
            cell("누적 성과 점수 (APS)", 2000, "F0F7FF", true, "1B4F8A"),
            cell("거래 성과 지수, 관심 클릭 지수, 리뷰 충실도", 2626, "F0F7FF"),
            cell("상품 등록 후 → 주차별 트래킹. 별도 그래프로 표시.", 3000, "F0F7FF"),
          ]}),
        ]
      }),

      h2("2.2 즉시 최적화 점수 (IOS) 상세 산식"),
      para("Layer 1의 세부 계산 공식입니다. 초기 가중치는 배경지식 분석 결과를 기반으로 설정하고, 2주 크롤링 데이터 수집 후 통계 기반으로 보정합니다."),
      gap(),

      new Table({
        width: { size: W, type: WidthType.DXA }, columnWidths: [500, 2800, 1200, 2526, 2000],
        rows: [
          new TableRow({ children: [hcell("No", 500), hcell("측정 항목", 2800), hcell("초기 가중치", 1200), hcell("측정 방법", 2526), hcell("만점 기준", 2000)] }),
          ...([
            ["1", "핵심 키워드 상품명 위치 점수", "25%", "핵심 키워드가 상품명의 몇 번째에 위치하는지 분석 (앞일수록 고점)", "핵심 키워드가 1~3번째 단어"],
            ["2", "키워드 다양성 점수", "20%", "상위 40개 상품에서 반복 출현하는 키워드를 상품명 내 보유 비율 계산", "상위 노출 키워드 70% 이상 포함"],
            ["3", "카테고리 정합도 점수", "15%", "선택 카테고리가 해당 검색어 상위 노출 상품들과 일치하는지 비교", "상위 40개와 동일 최소 카테고리"],
            ["4", "옵션 구성 충실도", "15%", "옵션 수를 상위 40개 평균 옵션수와 비교", "상위 40개 평균 이상"],
            ["5", "가격 경쟁력 점수", "15%", "입력 가격을 상위 40개 상품 가격 분포와 비교", "상위 40개 중위값 ±20% 이내"],
            ["6", "규제 준수 점수", "10%", "식약처 금지 표현·과장 표현 키워드 DB와 상품명 대조", "금지 표현 0개"],
          ].map(([no, item, weight, method, perfect], i) =>
            new TableRow({ children: [
              cell(no, 500, i % 2 === 0 ? "EAF2FB" : "FFFFFF", true, "1B4F8A", true),
              cell(item, 2800, i % 2 === 0 ? "F0F7FF" : "FFFFFF", true),
              cell(weight, 1200, i % 2 === 0 ? "F0F7FF" : "FFFFFF", true, "2E75B6", true),
              cell(method, 2526, i % 2 === 0 ? "F0F7FF" : "FFFFFF"),
              cell(perfect, 2000, i % 2 === 0 ? "F0F7FF" : "FFFFFF"),
            ]})
          ))
        ]
      }),

      gap(120),
      para("IOS 최종 점수 계산식:", { bold: true }),
      gap(60),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 120, after: 120 },
        children: [new TextRun({ text: "IOS = (키워드위치 × 0.25) + (키워드다양성 × 0.20) + (카테고리정합 × 0.15) + (옵션충실도 × 0.15) + (가격경쟁력 × 0.15) + (규제준수 × 0.10)", size: 22, font: "Arial", bold: true, color: "1B4F8A" })]
      }),
      attnBox("📌 가중치 보정 계획 (박서연)",
        "위 가중치는 배경지식 분석 기반 초기값입니다. 크롤링 2주 데이터 수집 후, 정하은·김도현 팀이 상위 40위 vs 41위 이하 상품 간 변수 차이를 통계 분석하여 실제 데이터 기반 가중치로 교체합니다. 이것이 진짜 공식 도출 과정입니다.",
        "EAF2FB", "1B4F8A"),

      h2("2.3 건강식품 카테고리 특수 규칙"),
      para("영양제·비타민제·효소 카테고리는 식품의약품안전처 규정으로 인해 사용 불가 표현이 많습니다. 이를 무시하면 상품 노출 제한 리스크가 있습니다."),
      gap(),
      bullet("질병 치료·예방 효과 표현 (예: '당뇨 개선', '혈압 낮춤') → 즉시 감지 경고", true, "C0392B"),
      bullet("과학적 미입증 효능 표현 → 감지 경고"),
      bullet("최상급 표현 과다 사용 → 주의 경고"),
      bullet("허용 표현 예시: '건강 유지에 도움', '영양 보충', '피로 개선에 도움' → 안전 표시"),
      gap(120),
      para("규제 표현 DB는 식약처 공시 자료를 기반으로 초기 구축하고, 크롤링 데이터에서 상위 노출 상품들이 사용하는 표현을 추가 학습합니다."),

      pb(),

      // ──────────── SECTION 3: 데이터 수집 ────────────
      h1("3. 데이터 수집 아키텍처"),
      divider(),

      h2("3.1 수집 전략 개요"),
      gap(),
      new Table({
        width: { size: W, type: WidthType.DXA }, columnWidths: [2000, 7026],
        rows: [
          new TableRow({ children: [scell("항목", 2000), scell("내용", 7026)] }),
          new TableRow({ children: [cell("수집 대상", 2000, "F8F9FA", true), cell("영양제 / 비타민제 / 효소 — 각 카테고리 상위 40개 상품 (총 120개/일)", 7026)] }),
          new TableRow({ children: [cell("수집 주기", 2000, "F8F9FA", true), cell("1일 1회 (매일 새벽 3:00~4:00 자동 실행)", 7026)] }),
          new TableRow({ children: [cell("수집 방법", 2000, "F8F9FA", true), cell("Python + Playwright (브라우저 자동화, 사람처럼 동작)", 7026)] }),
          new TableRow({ children: [cell("보조 데이터", 2000, "F8F9FA", true), cell("네이버 쇼핑인사이트 공식 API (키워드별 월간 검색량 — 합법 수집)", 7026)] }),
          new TableRow({ children: [cell("차단 리스크 완화", 2000, "F8F9FA", true), cell("요청 간격 10~15초, User-Agent 로테이션, 새벽 시간대 실행, IP 변경 대비 로직 내장", 7026)] }),
        ]
      }),

      h2("3.2 수집 대상 변수 확정 목록"),
      para("한지아(DB 아키텍트)가 3차 검증 완료 후 확정한 최종 수집 변수 목록입니다."),
      gap(),

      new Table({
        width: { size: W, type: WidthType.DXA }, columnWidths: [400, 2200, 2000, 1826, 2600],
        rows: [
          new TableRow({ children: [hcell("No", 400), hcell("변수명", 2200), hcell("원천", 2000), hcell("수집 방법", 1826), hcell("스코어 활용", 2600)] }),
          ...([
            ["1", "상품명 전체 텍스트", "상품 목록 페이지", "크롤링", "키워드 위치/배열/다양성 분석 (핵심)"],
            ["2", "상품명 키워드 토큰 목록", "파싱 결과", "상품명 NLP 분석", "핵심 키워드 추출"],
            ["3", "카테고리 경로 (소카테고리)", "상품 상세 페이지", "크롤링", "카테고리 정합도 점수"],
            ["4", "판매 가격 (최저)", "상품 목록 페이지", "크롤링", "가격 경쟁력 점수"],
            ["5", "리뷰 수", "상품 목록 페이지", "크롤링", "누적 성과 점수(APS) 참고"],
            ["6", "리뷰 평점", "상품 목록 페이지", "크롤링", "APS 참고"],
            ["7", "상품 등록 추정일 (최신성 추정)", "상품 번호 또는 노출 정보", "추정 계산", "신규성 지수 참고"],
            ["8", "옵션 수 (추정)", "상품 상세 페이지 (샘플)", "크롤링", "옵션 충실도 점수"],
            ["9", "스토어 등급 (파워/빅/일반)", "상품 목록 페이지 뱃지", "크롤링", "경쟁 강도 분석"],
            ["10", "배송 조건 (무료/유료/빠른배송)", "상품 목록 페이지", "크롤링", "가격 경쟁력 보정"],
            ["11", "찜수 (가능 시)", "상품 상세 페이지", "크롤링 (불가 시 스킵)", "APS 참고 (가중치 최소)"],
            ["12", "월간 키워드 검색량", "네이버 쇼핑인사이트 API", "공식 API", "키워드 가치 평가"],
            ["13", "키워드 경쟁 강도", "쇼핑인사이트 API 파생", "계산", "최적 키워드 추천"],
          ].map(([no, varname, src, method, use], i) =>
            new TableRow({ children: [
              cell(no, 400, i % 2 === 0 ? "EAF2FB" : "FFFFFF", true, "1B4F8A", true),
              cell(varname, 2200, i % 2 === 0 ? "F0F7FF" : "FFFFFF", true),
              cell(src, 2000, i % 2 === 0 ? "F0F7FF" : "FFFFFF"),
              cell(method, 1826, i % 2 === 0 ? "F0F7FF" : "FFFFFF"),
              cell(use, 2600, i % 2 === 0 ? "F0F7FF" : "FFFFFF"),
            ]})
          ))
        ]
      }),

      h2("3.3 크롤링 파이프라인 설계"),
      para("이민준(크롤링 엔지니어)이 설계한 데이터 수집 파이프라인입니다."),
      gap(),
      nb("스케줄러 트리거 (새벽 3:00) → Playwright 브라우저 인스턴스 실행"),
      nb("카테고리별 쇼핑 검색 URL 접근 (영양제/비타민제/효소 순차 실행)"),
      nb("상위 40개 상품 목록 페이지 파싱 (상품명, 가격, 리뷰수, 스토어등급, 배송)"),
      nb("상품별 상세 페이지 샘플 수집 (옵션수, 카테고리 경로 확인 — 전체 아닌 상위 5개)"),
      nb("수집 데이터 → JSON 변환 → SQLite DB 저장 (날짜 스냅샷)"),
      nb("네이버 쇼핑인사이트 API 호출 → 키워드 검색량 데이터 수집 및 저장"),
      nb("수집 완료 후 오류 로그 생성 → 차단 여부 확인 → 재시도 로직 실행"),
      nb("오전 6:00 — 분석 스크립트 자동 실행 → 전날 대비 순위 변동 계산"),

      pb(),

      // ──────────── SECTION 4: DB 스키마 ────────────
      h1("4. 데이터베이스 스키마 설계"),
      divider(),
      para("한지아(DB 아키텍트) 최종 설계안. Phase 1~3은 SQLite, Phase 4 상용화 시 PostgreSQL로 무중단 마이그레이션."),

      h2("4.1 핵심 테이블 구조"),
      gap(),

      // Table: products_snapshot
      h3("4.1.1 products_snapshot (일일 순위 스냅샷)"),
      new Table({
        width: { size: W, type: WidthType.DXA }, columnWidths: [1800, 1600, 1626, 4000],
        rows: [
          new TableRow({ children: [hcell("컬럼명", 1800), hcell("타입", 1600), hcell("제약", 1626), hcell("설명", 4000)] }),
          ...([
            ["snapshot_id", "INTEGER", "PK, AUTO", "스냅샷 고유 ID"],
            ["crawl_date", "DATE", "NOT NULL", "수집 날짜 (YYYY-MM-DD)"],
            ["category_code", "VARCHAR(50)", "NOT NULL", "카테고리 코드 (nutrient/vitamin/enzyme)"],
            ["rank_position", "INTEGER", "NOT NULL", "해당 날짜 순위 (1~40)"],
            ["product_id", "VARCHAR(100)", "NOT NULL", "네이버 상품 ID"],
            ["product_name", "TEXT", "NOT NULL", "상품명 전체 텍스트"],
            ["product_name_tokens", "TEXT", "NULL", "토큰화된 키워드 목록 (JSON)"],
            ["price_min", "INTEGER", "NOT NULL", "최저가 (원)"],
            ["review_count", "INTEGER", "DEFAULT 0", "리뷰 수"],
            ["review_score", "FLOAT", "DEFAULT 0.0", "리뷰 평점"],
            ["option_count", "INTEGER", "DEFAULT 0", "옵션 수 (수집 가능 시)"],
            ["store_grade", "VARCHAR(20)", "NULL", "스토어 등급 (power/big/general)"],
            ["delivery_type", "VARCHAR(50)", "NULL", "배송 유형"],
            ["is_new_product", "BOOLEAN", "DEFAULT FALSE", "신규 상품 여부"],
            ["wish_count", "INTEGER", "DEFAULT 0", "찜수 (수집 가능 시)"],
            ["created_at", "TIMESTAMP", "DEFAULT NOW", "레코드 생성 시각"],
          ].map(([col, type, constraint, desc], i) =>
            new TableRow({ children: [
              cell(col, 1800, i % 2 === 0 ? "EAF2FB" : "FFFFFF", true, "1B4F8A"),
              cell(type, 1600, i % 2 === 0 ? "F0F7FF" : "FFFFFF"),
              cell(constraint, 1626, i % 2 === 0 ? "F0F7FF" : "FFFFFF"),
              cell(desc, 4000, i % 2 === 0 ? "F0F7FF" : "FFFFFF"),
            ]})
          ))
        ]
      }),

      gap(120),
      h3("4.1.2 keyword_stats (키워드 통계)"),
      new Table({
        width: { size: W, type: WidthType.DXA }, columnWidths: [1800, 1600, 1626, 4000],
        rows: [
          new TableRow({ children: [hcell("컬럼명", 1800), hcell("타입", 1600), hcell("제약", 1626), hcell("설명", 4000)] }),
          ...([
            ["stat_id", "INTEGER", "PK, AUTO", "통계 고유 ID"],
            ["stat_date", "DATE", "NOT NULL", "집계 날짜"],
            ["category_code", "VARCHAR(50)", "NOT NULL", "카테고리"],
            ["keyword", "VARCHAR(200)", "NOT NULL", "키워드 텍스트"],
            ["monthly_search_volume", "INTEGER", "DEFAULT 0", "월간 검색량 (API 수집)"],
            ["top40_appearance_count", "INTEGER", "DEFAULT 0", "상위 40개 중 등장 횟수"],
            ["top10_appearance_count", "INTEGER", "DEFAULT 0", "상위 10개 중 등장 횟수"],
            ["avg_position_in_name", "FLOAT", "NULL", "상품명 내 평균 위치 (토큰 인덱스)"],
            ["competition_score", "FLOAT", "NULL", "경쟁 강도 점수 (계산값)"],
          ].map(([col, type, constraint, desc], i) =>
            new TableRow({ children: [
              cell(col, 1800, i % 2 === 0 ? "EAF2FB" : "FFFFFF", true, "1B4F8A"),
              cell(type, 1600, i % 2 === 0 ? "F0F7FF" : "FFFFFF"),
              cell(constraint, 1626, i % 2 === 0 ? "F0F7FF" : "FFFFFF"),
              cell(desc, 4000, i % 2 === 0 ? "F0F7FF" : "FFFFFF"),
            ]})
          ))
        ]
      }),

      gap(120),
      h3("4.1.3 user_product_analysis (사용자 상품 분석 이력)"),
      new Table({
        width: { size: W, type: WidthType.DXA }, columnWidths: [1800, 1600, 1626, 4000],
        rows: [
          new TableRow({ children: [hcell("컬럼명", 1800), hcell("타입", 1600), hcell("제약", 1626), hcell("설명", 4000)] }),
          ...([
            ["analysis_id", "INTEGER", "PK, AUTO", "분석 고유 ID"],
            ["analysis_date", "TIMESTAMP", "NOT NULL", "분석 수행 시각"],
            ["input_product_name", "TEXT", "NOT NULL", "사용자 입력 상품명"],
            ["input_category", "VARCHAR(50)", "NOT NULL", "선택 카테고리"],
            ["input_price", "INTEGER", "NOT NULL", "입력 가격"],
            ["input_option_count", "INTEGER", "DEFAULT 0", "입력 옵션 수"],
            ["ios_score", "FLOAT", "NOT NULL", "즉시 최적화 점수 (Layer 1)"],
            ["keyword_position_score", "FLOAT", "NULL", "키워드 위치 점수"],
            ["keyword_diversity_score", "FLOAT", "NULL", "키워드 다양성 점수"],
            ["category_match_score", "FLOAT", "NULL", "카테고리 정합도 점수"],
            ["option_score", "FLOAT", "NULL", "옵션 충실도 점수"],
            ["price_score", "FLOAT", "NULL", "가격 경쟁력 점수"],
            ["regulation_score", "FLOAT", "NULL", "규제 준수 점수"],
            ["top40_gap_data", "TEXT", "NULL", "갭 분석 데이터 (JSON)"],
            ["recommendations", "TEXT", "NULL", "개선 권고사항 (JSON)"],
          ].map(([col, type, constraint, desc], i) =>
            new TableRow({ children: [
              cell(col, 1800, i % 2 === 0 ? "EAF2FB" : "FFFFFF", true, "1B4F8A"),
              cell(type, 1600, i % 2 === 0 ? "F0F7FF" : "FFFFFF"),
              cell(constraint, 1626, i % 2 === 0 ? "F0F7FF" : "FFFFFF"),
              cell(desc, 4000, i % 2 === 0 ? "F0F7FF" : "FFFFFF"),
            ]})
          ))
        ]
      }),

      pb(),

      // ──────────── SECTION 5: 전체 시스템 아키텍처 ────────────
      h1("5. 전체 시스템 아키텍처"),
      divider(),

      h2("5.1 Phase 1~3 MVP 아키텍처 (송대표님 전용)"),
      gap(),
      new Table({
        width: { size: W, type: WidthType.DXA }, columnWidths: [400, 2000, 2000, 4626],
        rows: [
          new TableRow({ children: [hcell("레이어", 400), hcell("컴포넌트", 2000), hcell("기술", 2000), hcell("역할", 4626)] }),
          new TableRow({ children: [
            cell("①", 400, "FFF3CD", true, "7B5E00", true),
            cell("데이터 수집기", 2000, "FFFEF0", true),
            cell("Python + Playwright", 2000, "FFFEF0"),
            cell("매일 새벽 3개 카테고리 크롤링. 상위 40개 상품 데이터 수집.", 4626, "FFFEF0"),
          ]}),
          new TableRow({ children: [
            cell("②", 400, "EAF2FB", true, "1B4F8A", true),
            cell("데이터 저장소", 2000, "F0F7FF", true),
            cell("SQLite", 2000, "F0F7FF"),
            cell("일일 스냅샷 저장. 분석 이력 저장. 로컬 파일 기반, 설치 불필요.", 4626, "F0F7FF"),
          ]}),
          new TableRow({ children: [
            cell("③", 400, "F0FFF0", true, "27AE60", true),
            cell("NLP 처리기", 2000, "F5FFF5", true),
            cell("Python + konlpy/kiwipiepy", 2000, "F5FFF5"),
            cell("상품명 한국어 형태소 분석 → 키워드 토큰 추출 → 위치/배열 계산.", 4626, "F5FFF5"),
          ]}),
          new TableRow({ children: [
            cell("④", 400, "F8F9FA", true, "555555", true),
            cell("스코어 엔진", 2000, "FFFFFF", true),
            cell("Python + pandas", 2000, "FFFFFF"),
            cell("IOS / APS 계산. 갭 분석. 개선 권고 생성. 규제 표현 필터링.", 4626, "FFFFFF"),
          ]}),
          new TableRow({ children: [
            cell("⑤", 400, "FFF3CD", true, "7B5E00", true),
            cell("대시보드 UI", 2000, "FFFEF0", true),
            cell("Streamlit", 2000, "FFFEF0"),
            cell("스코어카드(메인) + 체크리스트 + 갭 분석 시각화. 로컬 웹 브라우저에서 실행.", 4626, "FFFEF0"),
          ]}),
          new TableRow({ children: [
            cell("⑥", 400, "EAF2FB", true, "1B4F8A", true),
            cell("스케줄러", 2000, "F0F7FF", true),
            cell("Python schedule", 2000, "F0F7FF"),
            cell("새벽 자동 실행 관리. 수집 실패 시 재시도 로직. 오류 로그 생성.", 4626, "F0F7FF"),
          ]}),
        ]
      }),

      gap(180),
      h2("5.2 Phase 4 상용화 아키텍처 (셀러 판매)"),
      para("Phase 3 MVP 검증 완료 후 전환. 오성민(DevOps)이 Phase 3 후반부터 설계 착수."),
      gap(),
      new Table({
        width: { size: W, type: WidthType.DXA }, columnWidths: [2000, 2000, 5026],
        rows: [
          new TableRow({ children: [hcell("기존 (MVP)", 2000), hcell("전환 (SaaS)", 2000), hcell("변경 이유", 5026)] }),
          new TableRow({ children: [cell("Streamlit", 2000, "F8F9FA"), cell("Next.js (React)", 2000, "F8F9FA"), cell("구독 결제, 셀러 계정 관리, 모바일 대응 필요", 5026, "F8F9FA")] }),
          new TableRow({ children: [cell("SQLite", 2000, "FFFFFF"), cell("PostgreSQL", 2000, "FFFFFF"), cell("멀티 유저 동시 접속, 데이터 무결성 강화", 5026, "FFFFFF")] }),
          new TableRow({ children: [cell("로컬 Python 스크립트", 2000, "F8F9FA"), cell("FastAPI 백엔드", 2000, "F8F9FA"), cell("API화 → 다수 셀러 요청 처리, 인증 관리", 5026, "F8F9FA")] }),
          new TableRow({ children: [cell("로컬 실행", 2000, "FFFFFF"), cell("AWS/GCP 클라우드", 2000, "FFFFFF"), cell("24/7 크롤러 운영, 확장성 확보", 5026, "FFFFFF")] }),
        ]
      }),

      pb(),

      // ──────────── SECTION 6: 개발 로드맵 ────────────
      h1("6. 개발 로드맵 및 마일스톤"),
      divider(),

      new Table({
        width: { size: W, type: WidthType.DXA }, columnWidths: [1200, 1600, 2226, 2000, 2000],
        rows: [
          new TableRow({ children: [hcell("Phase", 1200), hcell("기간 (목표)", 1600), hcell("주요 산출물", 2226), hcell("완료 기준", 2000), hcell("담당팀", 2000)] }),
          new TableRow({ children: [
            cell("Phase 0", 1200, "EAF2FB", true, "1B4F8A"),
            cell("~현재", 1600, "F0F7FF"),
            cell("팀헌장, 기술아키텍처 문서 (현재 문서)", 2226, "F0F7FF"),
            cell("문서 3종 완성", 2000, "F0F7FF"),
            cell("도준혁, 박서연", 2000, "F0F7FF"),
          ]}),
          new TableRow({ children: [
            cell("Phase 1", 1200, "FFF3CD", true, "7B5E00"),
            cell("D+1 ~ D+14", 1600, "FFFEF0"),
            cell("크롤러 + DB + 일일 자동 수집 파이프라인", 2226, "FFFEF0"),
            cell("2주 연속 무중단 수집 성공", 2000, "FFFEF0"),
            cell("이민준, 한지아, 오성민", 2000, "FFFEF0"),
          ]}),
          new TableRow({ children: [
            cell("Phase 2", 1200, "EAF2FB", true, "1B4F8A"),
            cell("D+15 ~ D+28", 1600, "F0F7FF"),
            cell("스코어 엔진 + 가중치 보정 + 규제 필터 DB", 2226, "F0F7FF"),
            cell("IOS 점수가 상위40위 예측 정확도 70% 이상", 2000, "F0F7FF"),
            cell("정하은, 김도현", 2000, "F0F7FF"),
          ]}),
          new TableRow({ children: [
            cell("Phase 3", 1200, "F0FFF0", true, "27AE60"),
            cell("D+29 ~ D+42", 1600, "F5FFF5"),
            cell("Streamlit 대시보드 — 스코어카드+체크리스트+갭분석", 2226, "F5FFF5"),
            cell("송대표님 실제 사용 검증 완료", 2000, "F5FFF5"),
            cell("신예린, 류성훈, 임채원", 2000, "F5FFF5"),
          ]}),
          new TableRow({ children: [
            cell("Phase 4", 1200, "F8F9FA", true, "555555"),
            cell("D+43 이후", 1600, "F8F9FA"),
            cell("웹 서비스 전환 — FastAPI + PostgreSQL + Next.js", 2226, "F8F9FA"),
            cell("첫 번째 외부 셀러 구독 결제", 2000, "F8F9FA"),
            cell("전팀", 2000, "F8F9FA"),
          ]}),
        ]
      }),

      gap(240),
      h2("6.1 Phase 1 즉시 실행 태스크 (D+1 시작)"),
      gap(),
      nb("개발 환경 셋업: Python 3.11 + Playwright + SQLite + konlpy 설치 스크립트 작성 — 오성민"),
      nb("크롤러 프로토타입 v0.1 개발: 영양제 카테고리 단일 수집 테스트 — 이민준"),
      nb("DB 초기화 스크립트 작성: 4.1 스키마 기반 테이블 생성 — 한지아"),
      nb("네이버 쇼핑인사이트 API 키 신청 및 연동 테스트 — 이민준"),
      nb("규제 표현 초기 DB 구축 (식약처 공시 자료 수집) — 정하은"),
      nb("NLP 처리기 프로토타입: 상품명 토큰 추출 정확도 검증 — 김도현"),

      gap(360),
      divider("1B4F8A"),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 240, after: 120 },
        children: [new TextRun({ text: "3차 자체 검증 완료. 이 문서로 개발을 시작합니다.", size: 28, bold: true, font: "Arial", color: "1B4F8A" })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 60 },
        children: [new TextRun({ text: "공식 송대표 도우미 개발 TF팀 — 2026.04.16", size: 20, font: "Arial", color: "888888" })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60, after: 0 },
        children: [new TextRun({ text: "도준혁(메인 디렉터) 서명: 확인 및 승인", size: 22, bold: true, font: "Arial", color: "27AE60" })] }),
    ]
  }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync('/sessions/festive-amazing-cray/mnt/outputs/기술아키텍처_최종본_v1.0.docx', buffer);
  console.log('Technical Architecture Document created successfully!');
});
