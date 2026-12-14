/**
 * `/ticker/compare/:pair`(미국 상장 vs 국내 상장) 화면 크롬 문구.
 *
 * 🔴 본문(제목·리드·표·절·FAQ·각주)의 정본은 `shared/lib/listingVersus` 다 — 크롤러 HTML 과 같은 모델을 읽는다.
 * 여기에는 그 모델을 **감싸는** 화면 조각의 문구만 둔다(요약 카드 머리·관련 링크 머리). 숫자는 쓰지 않는다.
 */
export const TICKER_VERSUS_COPY = {
  summary: {
    ariaLabel: '두 상품 한눈에',
    /** 요약 카드에 올릴 표의 행 — 모델의 `VersusRow.label` 과 같은 글자여야 한다(없으면 그 줄을 건너뛴다). */
    keyRowLabels: ['분배율(세전)', '총보수', '분배 주기'] as readonly string[],
    sideLabel: { us: '미국 상장', kr: '국내 상장' },
    detailLink: '종목 소개 보기',
    detailAria: (name: string) => `${name} 소개 보기`
  },
  links: {
    title: '함께 볼 페이지',
    detail: (name: string) => `${name} 소개`,
    koreaListed: '국내 상장 배당 ETF 모음'
  }
} as const;
