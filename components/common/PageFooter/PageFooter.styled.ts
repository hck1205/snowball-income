import styled from '@emotion/styled';
import { color, font, space } from '@/shared/styles';

/**
 * 공용 페이지 푸터 — **본문과 같은 캔버스 위의 조용한 푸터**(2026-12-13 전면 개편).
 *
 * ## 이력
 * - 2026-07-28: 네 벌로 흩어져 있던 고지(시뮬레이터 `LandingDisclaimer`, 포트폴리오·캘린더의
 *   `FootNoteCard`, 티커 허브는 없음)를 한 벌로 합쳤다.
 * - 2026-08-03: 네이비 **브랜드 패널**(금색 링크·헤어라인)로 바꿨다. 근거는 "금색이 설 수 있는 유일한
 *   면이 네이비 패널"이었다.
 * - 2026-12-13: 패널을 걷었다(`docs/redesign/BRIEF.md` §3 "푸터: 간결하게"). 개편 뒤 화면은 옅은
 *   캔버스 위 흰 카드인데, 맨 아래에 어두운 남색 띠가 서면 본문과 동떨어진 다른 사이트처럼 읽혔다.
 *   금색은 개편 원칙에서 아예 빠졌다(노랑/골드 금지) — 패널이 지키던 전제가 사라졌다.
 *
 * 🔴 **문구·링크·DOM 은 그대로다.** 바뀐 것은 면과 색뿐이다 — 고지 문장은 법적 성격이 있고
 * `/privacy`·`/terms` 는 OAuth 심사가 여는 주소다(`PageFooter.test.ts` 가 잠근다).
 *
 * ## 기하
 * 면이 없으므로 본문과의 경계는 **위쪽 선 하나**다. 글의 폭은 본문과 맞춘다 —
 * padding-inline: max(게터, calc(50% - 580px)). 580 = 1160/2 이고 1160 은 앱 공통 콘텐츠 폭 1200 에서
 * 셸 좌우 패딩 20 을 뺀 값이다. 안쪽 래퍼를 두지 않는 이유는 DOM 계약(매스트헤드·각주·고지의 형제
 * 관계)을 `PageFooter.test.ts` 가 잠그고 있기 때문이다.
 *
 * ⚠ 좁은 폭에서는 이 아래에 하단 탭바가 선다. 탭바 높이만큼의 여백은 탭바가 body 에 직접 준다
 *   (`components/BottomTabBar`) — 여기서 따로 더하지 않는다(두 번 더해진다).
 */
export const FooterRoot = styled.footer`
  display: grid;
  gap: ${space[3]};
  /* 본문과 붙지 않게 띄운다(2026-08-03 사용자 지적: "Footer가 너무 content랑 붙어있다"). */
  margin: clamp(32px, 5vw, 56px) 0 0;
  padding: ${space[6]} max(clamp(12px, 2vw, 20px), calc(50% - 580px)) ${space[8]};
  border-top: 1px solid ${color.border};
  background: transparent;
  color: ${color.textSecondary};
`;

/**
 * 브랜드 줄 — 워드마크 | 법무 링크.
 *
 * 법무 링크가 각주·고지보다 **위**에 있다. 아래에 두면 텍스트가 길어질수록 밀려 화면 밖으로 나간다.
 * 개인정보처리방침·이용약관은 구글 OAuth 심사가 실제로 여는 주소이자 이 앱의 **유일한 상시 진입점**이다.
 */
export const FooterMasthead = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${space[2]} ${space[4]};
`;

/**
 * 워드마크. 🔴 **링크가 아니다** — 브랜드 링크는 헤더 워드마크 하나뿐이라는 계약이 있고
 * (`test/community/PrimaryNav.test.tsx`), 같은 이름의 링크가 둘이 되면 그 계약이 모호해진다.
 * 여기서는 "이 사이트가 누구인가"만 말한다. 디스플레이 서체는 워드마크에만 쓴다(개편 원칙).
 */
export const BrandMark = styled.p`
  display: inline-flex;
  align-items: center;
  gap: ${space[2]};
  margin: 0;
  font-family: ${font.display};
  font-size: ${font.size.lg};
  font-weight: ${font.weight.bold};
  letter-spacing: -0.01em;
  color: ${color.text};
`;

/**
 * 브랜드 줄과 본문(각주·고지) 사이 간격을 잡는 자리.
 *
 * 종전에는 금색 헤어라인이었다. 푸터 위쪽 경계선이 이미 선 하나를 긋고 있어서, 여기 또 그으면
 * 짧은 푸터가 줄 두 개로 잘린다 — DOM 계약 때문에 요소는 남기고 **그리지 않는다.**
 */
export const PanelRule = styled.div`
  display: none;
`;

export const NotesGroup = styled.div`
  display: grid;
  gap: ${space[1]};
`;

export const NotesTitle = styled.p`
  margin: 0;
  font-size: ${font.size.sm};
  font-weight: ${font.weight.semibold};
  color: ${color.text};
`;

export const Note = styled.p`
  margin: 0;
  font-size: ${font.size.sm};
  line-height: ${font.leading.normal};
  color: ${color.textSecondary};
`;

/**
 * 전 화면 공통 고지. 접힘·닫기 없이 항상 읽힌다(aria-hidden 금지).
 * 🔴 textMuted 로 내리지 마라 — 법적 성격이 있는 문장이라 본문 보조색(AA)으로 읽혀야 한다.
 */
export const SiteNotice = styled.p`
  margin: 0;
  max-width: 78ch;
  font-size: ${font.size.sm};
  line-height: ${font.leading.relaxed};
  color: ${color.textSecondary};
`;

/**
 * 법무 문서 링크 줄(개인정보처리방침·이용약관).
 *
 * 🔴 href 는 계약이다 — `PageFooter.test.ts` 가 /privacy · /terms 를 잠근다.
 *
 * 링크 밑줄은 남긴다. 색만으로 링크를 구분하면 색각 이상 사용자가 구분하지 못한다(WCAG 1.4.1).
 */
export const LegalLinks = styled.nav`
  display: flex;
  flex-wrap: wrap;
  gap: ${space[1]} ${space[4]};
`;

export const LegalLink = styled.a`
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  font-size: ${font.size.sm};
  font-weight: ${font.weight.semibold};
  color: ${color.textSecondary};
  text-decoration: underline;
  text-underline-offset: 3px;

  &:hover {
    color: ${color.text};
  }

  &:focus-visible {
    outline: 2px solid ${color.focusRing};
    outline-offset: 2px;
  }
`;
