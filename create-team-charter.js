const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, HeadingLevel, BorderStyle, WidthType,
  ShadingType, VerticalAlign, PageNumber, PageBreak, LevelFormat,
  TableOfContents
} = require('docx');
const fs = require('fs');

const border = { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" };
const borders = { top: border, bottom: border, left: border, right: border };
const noBorders = {
  top: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  bottom: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  left: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  right: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
};
const cellMargins = { top: 100, bottom: 100, left: 150, right: 150 };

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
    spacing: { before: 240, after: 120 },
    children: [new TextRun({ text, bold: true, size: 26, font: "Arial", color: "2E75B6" })]
  });
}

function h3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 180, after: 80 },
    children: [new TextRun({ text, bold: true, size: 24, font: "Arial", color: "333333" })]
  });
}

function para(text, options = {}) {
  return new Paragraph({
    spacing: { before: 60, after: 60 },
    children: [new TextRun({ text, size: 22, font: "Arial", ...options })]
  });
}

function bullet(text, bold = false) {
  return new Paragraph({
    numbering: { reference: "bullets", level: 0 },
    spacing: { before: 40, after: 40 },
    children: [new TextRun({ text, size: 22, font: "Arial", bold })]
  });
}

function divider(color = "2E75B6") {
  return new Paragraph({
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color, space: 1 } },
    spacing: { before: 120, after: 120 },
    children: [new TextRun("")]
  });
}

function pageBreak() {
  return new Paragraph({ children: [new PageBreak()] });
}

function teamMemberRow(name, role, desc, color) {
  return new TableRow({
    children: [
      new TableCell({
        borders,
        width: { size: 2000, type: WidthType.DXA },
        shading: { fill: color, type: ShadingType.CLEAR },
        margins: cellMargins,
        children: [new Paragraph({ children: [new TextRun({ text: name, bold: true, size: 22, font: "Arial" })] })]
      }),
      new TableCell({
        borders,
        width: { size: 2500, type: WidthType.DXA },
        shading: { fill: "F8F9FA", type: ShadingType.CLEAR },
        margins: cellMargins,
        children: [new Paragraph({ children: [new TextRun({ text: role, size: 22, font: "Arial", bold: true, color: "1B4F8A" })] })]
      }),
      new TableCell({
        borders,
        width: { size: 4860, type: WidthType.DXA },
        shading: { fill: "FFFFFF", type: ShadingType.CLEAR },
        margins: cellMargins,
        children: [new Paragraph({ children: [new TextRun({ text: desc, size: 20, font: "Arial" })] })]
      }),
    ]
  });
}

function sectionHeader(text, color = "EAF2FB") {
  return new TableRow({
    children: [
      new TableCell({
        borders,
        width: { size: 9360, type: WidthType.DXA },
        columnSpan: 3,
        shading: { fill: color, type: ShadingType.CLEAR },
        margins: cellMargins,
        children: [new Paragraph({ children: [new TextRun({ text, bold: true, size: 24, font: "Arial", color: "1B4F8A" })] })]
      })
    ]
  });
}

const doc = new Document({
  numbering: {
    config: [
      {
        reference: "bullets",
        levels: [{
          level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } }
        }]
      },
      {
        reference: "numbers",
        levels: [{
          level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } }
        }]
      },
      {
        reference: "numbers2",
        levels: [{
          level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } }
        }]
      },
    ]
  },
  styles: {
    default: { document: { run: { font: "Arial", size: 22 } } },
    paragraphStyles: [
      {
        id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 32, bold: true, font: "Arial", color: "1B4F8A" },
        paragraph: { spacing: { before: 360, after: 180 }, outlineLevel: 0 }
      },
      {
        id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 26, bold: true, font: "Arial", color: "2E75B6" },
        paragraph: { spacing: { before: 240, after: 120 }, outlineLevel: 1 }
      },
      {
        id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 24, bold: true, font: "Arial", color: "333333" },
        paragraph: { spacing: { before: 180, after: 80 }, outlineLevel: 2 }
      },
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
      default: new Header({
        children: [new Paragraph({
          border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "2E75B6", space: 1 } },
          spacing: { after: 120 },
          children: [
            new TextRun({ text: "공식 송대표 도우미 개발 TF팀 — 기밀 문서", size: 18, font: "Arial", color: "888888" }),
          ]
        })]
      })
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          border: { top: { style: BorderStyle.SINGLE, size: 4, color: "2E75B6", space: 1 } },
          alignment: AlignmentType.CENTER,
          spacing: { before: 120 },
          children: [
            new TextRun({ text: "Page ", size: 18, font: "Arial", color: "888888" }),
            new TextRun({ children: [PageNumber.CURRENT], size: 18, font: "Arial", color: "888888" }),
            new TextRun({ text: " / ", size: 18, font: "Arial", color: "888888" }),
            new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 18, font: "Arial", color: "888888" }),
          ]
        })]
      })
    },
    children: [

      // ─────────────── COVER ───────────────
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 1440, after: 240 },
        children: [new TextRun({ text: "🔒 CONFIDENTIAL", size: 20, font: "Arial", color: "E74C3C", bold: true })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 120 },
        children: [new TextRun({ text: "공식 송대표 도우미 개발 TF팀", size: 48, bold: true, font: "Arial", color: "1B4F8A" })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 480 },
        children: [new TextRun({ text: "팀 헌장 (Team Charter) v1.0", size: 32, font: "Arial", color: "2E75B6" })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 120 },
        children: [new TextRun({ text: "프로젝트: 네이버 스마트스토어 상품 상위 노출 최적화 공식 제안기", size: 24, font: "Arial", color: "555555" })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 1440 },
        children: [new TextRun({ text: "작성일: 2026년 4월 16일  |  버전: 1.0  |  상태: 확정", size: 20, font: "Arial", color: "888888" })]
      }),
      divider("2E75B6"),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 240, after: 60 },
        children: [new TextRun({ text: "\"네이버 스마트스토어의 알고리즘을 해독하고,", size: 24, font: "Arial", color: "333333", italics: true })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 60 },
        children: [new TextRun({ text: "모든 셀러가 공정하게 경쟁할 수 있는 환경을 만든다.\"", size: 24, font: "Arial", color: "333333", italics: true })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 60, after: 0 },
        children: [new TextRun({ text: "— 도준혁, 메인 디렉터", size: 20, font: "Arial", color: "888888" })]
      }),

      pageBreak(),

      // ─────────────── TOC ───────────────
      h1("목차"),
      divider(),
      new TableOfContents("목차", { hyperlink: true, headingStyleRange: "1-3" }),

      pageBreak(),

      // ─────────────── SECTION 1 ───────────────
      h1("1. 프로젝트 개요"),
      divider(),

      h2("1.1 프로젝트 배경 및 목적"),
      para("네이버 스마트스토어의 검색 노출 알고리즘은 공식적으로 공개되지 않는다. 상위 노출을 위한 가이드는 존재하지만, 각 변수의 실제 가중치와 조합 공식은 셀러들이 경험과 시행착오를 통해 추정해왔다. 이 프로젝트는 데이터 기반 역공학 접근을 통해 상위 노출 최적화 공식을 도출하고, 이를 셀러에게 제공하는 SaaS 제품을 개발한다."),

      h2("1.2 핵심 목표 (North Star)"),
      bullet("신규 상품 등록 시 즉시 1페이지(상위 40위) 진입 가능한 최적화 가이드 제공"),
      bullet("현재 상품 세팅의 상위 노출 가능성을 0~100점 스코어로 정량화"),
      bullet("건강식품 3개 카테고리(영양제/비타민제/효소) 기준 공식 도출 후 전체 카테고리 확장"),

      h2("1.3 제품명 (가칭)"),
      para("네이버 스토어 상위 노출 최적화 공식 제안기", { bold: true }),
      para("(영문 가칭: NaviRank Optimizer)"),

      h2("1.4 개발 단계 (Phases)"),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [1800, 2000, 3560, 2000],
        rows: [
          new TableRow({
            children: [
              new TableCell({ borders, width: { size: 1800, type: WidthType.DXA }, shading: { fill: "1B4F8A", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "단계", bold: true, size: 22, font: "Arial", color: "FFFFFF" })] })] }),
              new TableCell({ borders, width: { size: 2000, type: WidthType.DXA }, shading: { fill: "1B4F8A", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "명칭", bold: true, size: 22, font: "Arial", color: "FFFFFF" })] })] }),
              new TableCell({ borders, width: { size: 3560, type: WidthType.DXA }, shading: { fill: "1B4F8A", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "목표", bold: true, size: 22, font: "Arial", color: "FFFFFF" })] })] }),
              new TableCell({ borders, width: { size: 2000, type: WidthType.DXA }, shading: { fill: "1B4F8A", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "산출물", bold: true, size: 22, font: "Arial", color: "FFFFFF" })] })] }),
            ]
          }),
          new TableRow({
            children: [
              new TableCell({ borders, width: { size: 1800, type: WidthType.DXA }, shading: { fill: "EAF2FB", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "Phase 0", bold: true, size: 22, font: "Arial", color: "1B4F8A" })] })] }),
              new TableCell({ borders, width: { size: 2000, type: WidthType.DXA }, shading: { fill: "F8F9FA", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "기반 구축", size: 22, font: "Arial" })] })] }),
              new TableCell({ borders, width: { size: 3560, type: WidthType.DXA }, shading: { fill: "FFFFFF", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "문서화, 팀 셋업, 배경지식 분석, 설계 확정", size: 22, font: "Arial" })] })] }),
              new TableCell({ borders, width: { size: 2000, type: WidthType.DXA }, shading: { fill: "FFFFFF", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "팀 헌장, PRD, 아키텍처 문서", size: 22, font: "Arial" })] })] }),
            ]
          }),
          new TableRow({
            children: [
              new TableCell({ borders, width: { size: 1800, type: WidthType.DXA }, shading: { fill: "EAF2FB", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "Phase 1", bold: true, size: 22, font: "Arial", color: "1B4F8A" })] })] }),
              new TableCell({ borders, width: { size: 2000, type: WidthType.DXA }, shading: { fill: "F8F9FA", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "데이터 수집 엔진", size: 22, font: "Arial" })] })] }),
              new TableCell({ borders, width: { size: 3560, type: WidthType.DXA }, shading: { fill: "FFFFFF", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "3개 카테고리 일일 크롤러 + DB 구축", size: 22, font: "Arial" })] })] }),
              new TableCell({ borders, width: { size: 2000, type: WidthType.DXA }, shading: { fill: "FFFFFF", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "작동하는 크롤러 + 데이터 저장", size: 22, font: "Arial" })] })] }),
            ]
          }),
          new TableRow({
            children: [
              new TableCell({ borders, width: { size: 1800, type: WidthType.DXA }, shading: { fill: "EAF2FB", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "Phase 2", bold: true, size: 22, font: "Arial", color: "1B4F8A" })] })] }),
              new TableCell({ borders, width: { size: 2000, type: WidthType.DXA }, shading: { fill: "F8F9FA", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "패턴 분석 + 스코어 엔진", size: 22, font: "Arial" })] })] }),
              new TableCell({ borders, width: { size: 3560, type: WidthType.DXA }, shading: { fill: "FFFFFF", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "2주치 데이터로 공식 도출, 스코어 알고리즘 구현", size: 22, font: "Arial" })] })] }),
              new TableCell({ borders, width: { size: 2000, type: WidthType.DXA }, shading: { fill: "FFFFFF", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "스코어 계산 모듈", size: 22, font: "Arial" })] })] }),
            ]
          }),
          new TableRow({
            children: [
              new TableCell({ borders, width: { size: 1800, type: WidthType.DXA }, shading: { fill: "EAF2FB", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "Phase 3", bold: true, size: 22, font: "Arial", color: "1B4F8A" })] })] }),
              new TableCell({ borders, width: { size: 2000, type: WidthType.DXA }, shading: { fill: "F8F9FA", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "MVP 대시보드", size: 22, font: "Arial" })] })] }),
              new TableCell({ borders, width: { size: 3560, type: WidthType.DXA }, shading: { fill: "FFFFFF", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "Streamlit 기반 스코어카드 + 체크리스트 + 갭 분석 UI", size: 22, font: "Arial" })] })] }),
              new TableCell({ borders, width: { size: 2000, type: WidthType.DXA }, shading: { fill: "FFFFFF", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "송대표님 전용 MVP", size: 22, font: "Arial" })] })] }),
            ]
          }),
          new TableRow({
            children: [
              new TableCell({ borders, width: { size: 1800, type: WidthType.DXA }, shading: { fill: "EAF2FB", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "Phase 4", bold: true, size: 22, font: "Arial", color: "1B4F8A" })] })] }),
              new TableCell({ borders, width: { size: 2000, type: WidthType.DXA }, shading: { fill: "F8F9FA", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "상용화 SaaS", size: 22, font: "Arial" })] })] }),
              new TableCell({ borders, width: { size: 3560, type: WidthType.DXA }, shading: { fill: "FFFFFF", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "웹 서비스 전환, 셀러 대상 구독 모델 런칭", size: 22, font: "Arial" })] })] }),
              new TableCell({ borders, width: { size: 2000, type: WidthType.DXA }, shading: { fill: "FFFFFF", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "상용 웹 서비스", size: 22, font: "Arial" })] })] }),
            ]
          }),
        ]
      }),

      pageBreak(),

      // ─────────────── SECTION 2 ───────────────
      h1("2. TF팀 구성 및 역할"),
      divider(),

      h2("2.1 리더십"),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [2000, 2500, 4860],
        rows: [
          new TableRow({
            children: [
              new TableCell({ borders, width: { size: 2000, type: WidthType.DXA }, shading: { fill: "1B4F8A", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "이름", bold: true, size: 22, font: "Arial", color: "FFFFFF" })] })] }),
              new TableCell({ borders, width: { size: 2500, type: WidthType.DXA }, shading: { fill: "1B4F8A", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "직책", bold: true, size: 22, font: "Arial", color: "FFFFFF" })] })] }),
              new TableCell({ borders, width: { size: 4860, type: WidthType.DXA }, shading: { fill: "1B4F8A", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "역할 및 철학", bold: true, size: 22, font: "Arial", color: "FFFFFF" })] })] }),
            ]
          }),
          teamMemberRow("도준혁", "메인 디렉터 (The Architect)", "천재적 직관과 비선형적 사고로 전체 방향을 설정. 일반적이지 않은 접근법으로 경쟁자가 보지 못하는 기회를 포착. 모토: \"정답은 항상 생각 밖에 있다\"", "FFF3CD"),
          teamMemberRow("박서연", "부디렉터 (The Engine)", "냉철한 데이터주의자. 도 디렉터의 직관을 현실로 만드는 실행 머신. 모든 리스크를 숫자로 관리. 모토: \"측정할 수 없으면 관리할 수 없다\"", "D1ECF1"),
        ]
      }),

      new Paragraph({ spacing: { before: 240, after: 0 }, children: [new TextRun("")] }),
      h2("2.2 팀 1 — 데이터 인텔리전스 팀"),
      para("임무: 네이버 스마트스토어 데이터 수집, 통계 분석, 상위 노출 공식 역공학"),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [2000, 2500, 4860],
        rows: [
          sectionHeader("팀 1 — 데이터 인텔리전스 (Data Intelligence)", "DDEEFF"),
          teamMemberRow("이민준", "크롤링 엔지니어 (리드)", "Python + Playwright 기반 크롤러 설계/구축. 네이버 차단 우회 전략 수립. 3개 카테고리 일일 자동 수집 파이프라인 운영.", "EAF2FB"),
          teamMemberRow("정하은", "데이터 분석가", "수집 데이터 정제 및 통계 분석. 상위 노출 상품의 공통 변수 패턴 추출. 상관관계 분석 및 가중치 추정.", "F8F9FA"),
          teamMemberRow("김도현", "알고리즘 설계자", "정하은의 분석 결과를 수학적 공식으로 모델링. 스코어 계산 알고리즘 설계. 공식의 정확도 검증 및 고도화.", "F8F9FA"),
        ]
      }),

      new Paragraph({ spacing: { before: 240, after: 0 }, children: [new TextRun("")] }),
      h2("2.3 팀 2 — 백엔드·인프라 팀"),
      para("임무: 데이터 저장, API 설계, 서버 인프라, 자동화 스케줄링"),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [2000, 2500, 4860],
        rows: [
          sectionHeader("팀 2 — 백엔드·인프라 (Backend & Infrastructure)", "DDEEFF"),
          teamMemberRow("최우진", "백엔드 리드", "FastAPI 기반 백엔드 설계/구축 (Phase 4). Phase 1~3에서는 SQLite + Python 스크립트 관리. 데이터 입출력 API 설계.", "EAF2FB"),
          teamMemberRow("한지아", "DB 아키텍트", "SQLite (Phase 1~3) → PostgreSQL (Phase 4) 스키마 설계. 일일 스냅샷 저장 구조 및 이력 관리. 데이터 무결성 보장.", "F8F9FA"),
          teamMemberRow("오성민", "DevOps 엔지니어", "크롤러 자동 스케줄링(새벽 3~4시). 로컬 환경 셋업 자동화. Phase 4 클라우드 인프라 전환 준비.", "F8F9FA"),
        ]
      }),

      new Paragraph({ spacing: { before: 240, after: 0 }, children: [new TextRun("")] }),
      h2("2.4 팀 3 — 프론트엔드·UX 팀"),
      para("임무: 스코어카드 대시보드 UI/UX, 사용자 경험 설계, 품질 보증"),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [2000, 2500, 4860],
        rows: [
          sectionHeader("팀 3 — 프론트엔드·UX (Frontend & UX)", "DDEEFF"),
          teamMemberRow("신예린", "UX 리드", "사용자 여정 설계 및 와이어프레임. 스코어카드(메인) + 체크리스트 + 갭 분석(보조) UI 구조 설계. Streamlit → Next.js 전환 시 UX 일관성 유지.", "EAF2FB"),
          teamMemberRow("류성훈", "프론트엔드 개발자", "Streamlit 대시보드 구현 (Phase 3). Phase 4 Next.js 웹 앱 개발. 데이터 시각화(차트, 그래프) 구현.", "F8F9FA"),
          teamMemberRow("임채원", "QA 엔지니어", "각 Phase 산출물 품질 검증. 크롤러 데이터 정확도 검증. 스코어 알고리즘 실제 순위와 비교 검증.", "F8F9FA"),
        ]
      }),

      pageBreak(),

      // ─────────────── SECTION 3 ───────────────
      h1("3. 협업 프로토콜 및 작업 방식"),
      divider(),

      h2("3.1 의사결정 원칙"),
      bullet("메인 디렉터(도준혁)는 방향성 결정에 최종 권한을 가진다", true),
      bullet("부디렉터(박서연)는 실행 계획과 리스크 관리에 거부권을 행사할 수 있다"),
      bullet("기술적 결정은 각 팀 리드가 제안하고, 양 디렉터가 승인한다"),
      bullet("송대표님의 피드백은 모든 결정보다 최우선한다"),

      h2("3.2 문서화 규칙"),
      bullet("모든 설계 결정은 문서로 남긴다 (결정 이유 포함)"),
      bullet("코드는 주석을 한국어로 작성한다 (송대표님이 이해할 수 있도록)"),
      bullet("변경사항은 버전 번호를 명시한다 (v1.0, v1.1...)"),

      h2("3.3 배경지식 문서 처리 프로세스"),
      para("송대표님이 제공하는 상위 노출 가이드 문서는 다음 순서로 처리한다:"),
      new Paragraph({
        numbering: { reference: "numbers", level: 0 },
        spacing: { before: 40, after: 40 },
        children: [new TextRun({ text: "정하은(데이터 분석가)이 문서 내 언급된 모든 변수를 추출하여 목록화", size: 22, font: "Arial" })]
      }),
      new Paragraph({
        numbering: { reference: "numbers", level: 0 },
        spacing: { before: 40, after: 40 },
        children: [new TextRun({ text: "김도현(알고리즘 설계자)이 변수별 가중치 가설을 수립", size: 22, font: "Arial" })]
      }),
      new Paragraph({
        numbering: { reference: "numbers", level: 0 },
        spacing: { before: 40, after: 40 },
        children: [new TextRun({ text: "도준혁(메인 디렉터)이 크롤링 수집 대상 변수 최종 확정", size: 22, font: "Arial" })]
      }),
      new Paragraph({
        numbering: { reference: "numbers", level: 0 },
        spacing: { before: 40, after: 40 },
        children: [new TextRun({ text: "한지아(DB 아키텍트)가 변수 목록 기반으로 DB 스키마 설계 착수", size: 22, font: "Arial" })]
      }),

      pageBreak(),

      // ─────────────── SECTION 4 ───────────────
      h1("4. 제품 스펙 개요"),
      divider(),

      h2("4.1 핵심 기능 정의"),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [2500, 1800, 5060],
        rows: [
          new TableRow({
            children: [
              new TableCell({ borders, width: { size: 2500, type: WidthType.DXA }, shading: { fill: "1B4F8A", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "기능", bold: true, size: 22, font: "Arial", color: "FFFFFF" })] })] }),
              new TableCell({ borders, width: { size: 1800, type: WidthType.DXA }, shading: { fill: "1B4F8A", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "우선순위", bold: true, size: 22, font: "Arial", color: "FFFFFF" })] })] }),
              new TableCell({ borders, width: { size: 5060, type: WidthType.DXA }, shading: { fill: "1B4F8A", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "설명", bold: true, size: 22, font: "Arial", color: "FFFFFF" })] })] }),
            ]
          }),
          new TableRow({ children: [
            new TableCell({ borders, width: { size: 2500, type: WidthType.DXA }, shading: { fill: "FFF3CD", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "최적화 스코어카드", bold: true, size: 22, font: "Arial" })] })] }),
            new TableCell({ borders, width: { size: 1800, type: WidthType.DXA }, shading: { fill: "FFF3CD", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "★★★ MAIN", bold: true, size: 22, font: "Arial", color: "E74C3C" })] })] }),
            new TableCell({ borders, width: { size: 5060, type: WidthType.DXA }, shading: { fill: "FFFEF5", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "내 상품 세팅 입력 시 0~100점 스코어 산출. 세팅 최적화 점수(즉시 개선 가능)와 성과 누적 점수(시간 필요) 분리 표시.", size: 22, font: "Arial" })] })] }),
          ]}),
          new TableRow({ children: [
            new TableCell({ borders, width: { size: 2500, type: WidthType.DXA }, shading: { fill: "F8F9FA", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "최적화 체크리스트", bold: true, size: 22, font: "Arial" })] })] }),
            new TableCell({ borders, width: { size: 1800, type: WidthType.DXA }, shading: { fill: "F8F9FA", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "★★ 보조", bold: true, size: 22, font: "Arial", color: "2E75B6" })] })] }),
            new TableCell({ borders, width: { size: 5060, type: WidthType.DXA }, shading: { fill: "FFFFFF", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "스코어를 구성하는 각 항목별 현재 상태와 권장 세팅값 제시. 상품명/가격/카테고리/태그/식약처 규제 등 포함.", size: 22, font: "Arial" })] })] }),
          ]}),
          new TableRow({ children: [
            new TableCell({ borders, width: { size: 2500, type: WidthType.DXA }, shading: { fill: "F8F9FA", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "갭 분석", bold: true, size: 22, font: "Arial" })] })] }),
            new TableCell({ borders, width: { size: 1800, type: WidthType.DXA }, shading: { fill: "F8F9FA", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "★★ 보조", bold: true, size: 22, font: "Arial", color: "2E75B6" })] })] }),
            new TableCell({ borders, width: { size: 5060, type: WidthType.DXA }, shading: { fill: "FFFFFF", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "상위 노출 상품들의 평균값과 내 상품의 차이를 시각적으로 표시. 어떤 변수가 가장 큰 갭인지 우선순위 제시.", size: 22, font: "Arial" })] })] }),
          ]}),
          new TableRow({ children: [
            new TableCell({ borders, width: { size: 2500, type: WidthType.DXA }, shading: { fill: "F8F9FA", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "일일 크롤링 대시보드", bold: true, size: 22, font: "Arial" })] })] }),
            new TableCell({ borders, width: { size: 1800, type: WidthType.DXA }, shading: { fill: "F8F9FA", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "★★ 보조", bold: true, size: 22, font: "Arial", color: "2E75B6" })] })] }),
            new TableCell({ borders, width: { size: 5060, type: WidthType.DXA }, shading: { fill: "FFFFFF", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "3개 카테고리 상위 40개 상품의 일별 변화 추적. 알고리즘 변화 감지. 순위 변동 이력 시각화.", size: 22, font: "Arial" })] })] }),
          ]}),
        ]
      }),

      h2("4.2 스코어 구성 변수 (가설)"),
      para("배경지식 문서 수령 후 확정 예정. 현재 가설 기반 초안:"),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [3000, 1800, 2160, 2400],
        rows: [
          new TableRow({ children: [
            new TableCell({ borders, width: { size: 3000, type: WidthType.DXA }, shading: { fill: "1B4F8A", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "변수", bold: true, size: 22, font: "Arial", color: "FFFFFF" })] })] }),
            new TableCell({ borders, width: { size: 1800, type: WidthType.DXA }, shading: { fill: "1B4F8A", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "구분", bold: true, size: 22, font: "Arial", color: "FFFFFF" })] })] }),
            new TableCell({ borders, width: { size: 2160, type: WidthType.DXA }, shading: { fill: "1B4F8A", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "통제 가능 여부", bold: true, size: 22, font: "Arial", color: "FFFFFF" })] })] }),
            new TableCell({ borders, width: { size: 2400, type: WidthType.DXA }, shading: { fill: "1B4F8A", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "가중치 (가설)", bold: true, size: 22, font: "Arial", color: "FFFFFF" })] })] }),
          ]}),
          ...([
            ["상품명 키워드 구조", "세팅 변수", "즉시 통제", "높음"],
            ["카테고리 적합도", "세팅 변수", "즉시 통제", "높음"],
            ["가격 포지셔닝", "세팅 변수", "즉시 통제", "중간"],
            ["태그 최적화", "세팅 변수", "즉시 통제", "중간"],
            ["식약처 규제 준수", "세팅 변수", "즉시 통제", "매우 높음(리스크)"],
            ["상세페이지 품질", "세팅 변수", "즉시 통제", "중간"],
            ["판매량", "성과 변수", "시간 필요", "매우 높음"],
            ["리뷰 수/평점", "성과 변수", "시간 필요", "높음"],
            ["찜 수", "성과 변수", "시간 필요", "중간"],
            ["스토어 등급", "성과 변수", "시간 필요", "중간"],
          ].map(([name, type, ctrl, weight], i) =>
            new TableRow({ children: [
              new TableCell({ borders, width: { size: 3000, type: WidthType.DXA }, shading: { fill: i % 2 === 0 ? "F8F9FA" : "FFFFFF", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: name, size: 22, font: "Arial" })] })] }),
              new TableCell({ borders, width: { size: 1800, type: WidthType.DXA }, shading: { fill: i % 2 === 0 ? "F8F9FA" : "FFFFFF", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: type, size: 22, font: "Arial", color: type === "세팅 변수" ? "1B4F8A" : "E67E22" })] })] }),
              new TableCell({ borders, width: { size: 2160, type: WidthType.DXA }, shading: { fill: i % 2 === 0 ? "F8F9FA" : "FFFFFF", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: ctrl, size: 22, font: "Arial" })] })] }),
              new TableCell({ borders, width: { size: 2400, type: WidthType.DXA }, shading: { fill: i % 2 === 0 ? "F8F9FA" : "FFFFFF", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: weight, size: 22, font: "Arial", bold: weight === "매우 높음" || weight === "매우 높음(리스크)" })] })] }),
            ]})
          ))
        ]
      }),

      pageBreak(),

      // ─────────────── SECTION 5 ───────────────
      h1("5. 기술 스택 결정"),
      divider(),

      h2("5.1 Phase 1~3 (MVP)"),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [2500, 3000, 3860],
        rows: [
          new TableRow({ children: [
            new TableCell({ borders, width: { size: 2500, type: WidthType.DXA }, shading: { fill: "1B4F8A", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "레이어", bold: true, size: 22, font: "Arial", color: "FFFFFF" })] })] }),
            new TableCell({ borders, width: { size: 3000, type: WidthType.DXA }, shading: { fill: "1B4F8A", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "기술", bold: true, size: 22, font: "Arial", color: "FFFFFF" })] })] }),
            new TableCell({ borders, width: { size: 3860, type: WidthType.DXA }, shading: { fill: "1B4F8A", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "선택 이유", bold: true, size: 22, font: "Arial", color: "FFFFFF" })] })] }),
          ]}),
          ...([
            ["크롤링", "Python + Playwright", "브라우저처럼 동작, 네이버 차단 우회에 최적"],
            ["데이터 저장", "SQLite", "설치 불필요, 로컬 파일, 빠른 셋업"],
            ["데이터 분석", "Python + pandas", "통계 분석 및 패턴 추출 표준 도구"],
            ["대시보드 UI", "Streamlit", "코드 몇 줄로 데이터 시각화 UI 즉시 구현"],
            ["스케줄링", "Python schedule 라이브러리", "새벽 자동 실행 간단 구현"],
          ].map(([layer, tech, reason], i) =>
            new TableRow({ children: [
              new TableCell({ borders, width: { size: 2500, type: WidthType.DXA }, shading: { fill: "EAF2FB", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: layer, bold: true, size: 22, font: "Arial", color: "1B4F8A" })] })] }),
              new TableCell({ borders, width: { size: 3000, type: WidthType.DXA }, shading: { fill: i % 2 === 0 ? "F8F9FA" : "FFFFFF", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: tech, size: 22, font: "Arial", bold: true })] })] }),
              new TableCell({ borders, width: { size: 3860, type: WidthType.DXA }, shading: { fill: i % 2 === 0 ? "F8F9FA" : "FFFFFF", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: reason, size: 22, font: "Arial" })] })] }),
            ]})
          ))
        ]
      }),

      h2("5.2 Phase 4 (상용화)"),
      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [2500, 3000, 3860],
        rows: [
          new TableRow({ children: [
            new TableCell({ borders, width: { size: 2500, type: WidthType.DXA }, shading: { fill: "1B4F8A", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "레이어", bold: true, size: 22, font: "Arial", color: "FFFFFF" })] })] }),
            new TableCell({ borders, width: { size: 3000, type: WidthType.DXA }, shading: { fill: "1B4F8A", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "기술", bold: true, size: 22, font: "Arial", color: "FFFFFF" })] })] }),
            new TableCell({ borders, width: { size: 3860, type: WidthType.DXA }, shading: { fill: "1B4F8A", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: "비고", bold: true, size: 22, font: "Arial", color: "FFFFFF" })] })] }),
          ]}),
          ...([
            ["백엔드", "FastAPI (Python)", "고성능 API, 데이터 처리에 최적"],
            ["데이터베이스", "PostgreSQL", "SQLite에서 무중단 마이그레이션"],
            ["프론트엔드", "Next.js (React)", "Streamlit에서 전환, 구독 서비스 UI"],
            ["인프라", "AWS 또는 GCP", "오성민 팀장이 Phase 3 후반 설계 착수"],
          ].map(([layer, tech, reason], i) =>
            new TableRow({ children: [
              new TableCell({ borders, width: { size: 2500, type: WidthType.DXA }, shading: { fill: "EAF2FB", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: layer, bold: true, size: 22, font: "Arial", color: "1B4F8A" })] })] }),
              new TableCell({ borders, width: { size: 3000, type: WidthType.DXA }, shading: { fill: i % 2 === 0 ? "F8F9FA" : "FFFFFF", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: tech, size: 22, font: "Arial", bold: true })] })] }),
              new TableCell({ borders, width: { size: 3860, type: WidthType.DXA }, shading: { fill: i % 2 === 0 ? "F8F9FA" : "FFFFFF", type: ShadingType.CLEAR }, margins: cellMargins, children: [new Paragraph({ children: [new TextRun({ text: reason, size: 22, font: "Arial" })] })] }),
            ]})
          ))
        ]
      }),

      pageBreak(),

      // ─────────────── SECTION 6 ───────────────
      h1("6. 다음 단계 (Phase 0 액션 플랜)"),
      divider(),

      h2("6.1 즉시 해야 할 일 (배경지식 문서 수령 전)"),
      new Paragraph({ numbering: { reference: "numbers2", level: 0 }, spacing: { before: 40, after: 40 }, children: [new TextRun({ text: "[완료] 팀 헌장 문서 작성 (현재 문서)", size: 22, font: "Arial", color: "27AE60", bold: true })] }),
      new Paragraph({ numbering: { reference: "numbers2", level: 0 }, spacing: { before: 40, after: 40 }, children: [new TextRun({ text: "[진행 예정] 기술 아키텍처 초안 문서 작성 — 한지아, 이민준", size: 22, font: "Arial" })] }),
      new Paragraph({ numbering: { reference: "numbers2", level: 0 }, spacing: { before: 40, after: 40 }, children: [new TextRun({ text: "[진행 예정] 네이버 공식 API 목록 정리 및 접근 방법 문서화 — 이민준", size: 22, font: "Arial" })] }),

      h2("6.2 배경지식 문서 수령 후 즉시"),
      new Paragraph({ numbering: { reference: "numbers2", level: 0 }, spacing: { before: 40, after: 40 }, children: [new TextRun({ text: "변수 목록 추출 및 가중치 가설 수립 — 정하은, 김도현", size: 22, font: "Arial" })] }),
      new Paragraph({ numbering: { reference: "numbers2", level: 0 }, spacing: { before: 40, after: 40 }, children: [new TextRun({ text: "크롤링 대상 변수 최종 확정 — 도준혁 승인", size: 22, font: "Arial" })] }),
      new Paragraph({ numbering: { reference: "numbers2", level: 0 }, spacing: { before: 40, after: 40 }, children: [new TextRun({ text: "DB 스키마 설계 착수 — 한지아", size: 22, font: "Arial" })] }),
      new Paragraph({ numbering: { reference: "numbers2", level: 0 }, spacing: { before: 40, after: 40 }, children: [new TextRun({ text: "크롤러 프로토타입 개발 착수 — 이민준", size: 22, font: "Arial" })] }),
      new Paragraph({ numbering: { reference: "numbers2", level: 0 }, spacing: { before: 40, after: 40 }, children: [new TextRun({ text: "PRD (제품 요구사항 문서) 작성 — 박서연 주도", size: 22, font: "Arial" })] }),

      new Paragraph({ spacing: { before: 480, after: 120 }, children: [new TextRun("")] }),
      divider("1B4F8A"),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 240, after: 120 },
        children: [new TextRun({ text: "이 프로젝트는 반향을 일으킬 것이다.", size: 28, bold: true, font: "Arial", color: "1B4F8A" })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 60 },
        children: [new TextRun({ text: "공식 송대표 도우미 개발 TF팀 — 2026.04.16", size: 20, font: "Arial", color: "888888" })]
      }),
    ]
  }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync('/sessions/festive-amazing-cray/mnt/outputs/TF팀_헌장_v1.0.docx', buffer);
  console.log('Document created successfully!');
});
