import styled from '@emotion/styled';
import { Link } from 'react-router-dom';
import {
  PICK_RADIUS,
  cardElevation,
  color,
  font,
  media,
  motion,
  radius,
  space
} from '@/shared/styles';

/* ── 콘솔 셸(좌 레일 + 우 작업 영역) ───────────────────────────────────────── */

export const ConsoleRoot = styled.div`
  max-width: 1040px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: clamp(${space[5]}, 3vw, ${space[8]});
  align-items: start;

  ${media.up('layout')} {
    grid-template-columns: minmax(240px, 300px) minmax(0, 1fr);
  }
`;

/** 상단 바("← 목록")는 콘솔 전체 폭을 쓴다 — 레일 안에 들어가면 되돌아가기가 숨는다. */
export const TopBarSlot = styled.div`
  ${media.up('layout')} {
    grid-column: 1 / -1;
  }
`;

/* ── 아이덴티티 레일 (흰 카드 · 2026-12-14 개편으로 네이비 반전 면을 걷었다) ─────────────────── */

export const IdentityRail = styled.aside`
  ${cardElevation('base')}
  border-radius: ${PICK_RADIUS};
  padding: clamp(${space[5]}, 2.4vw, ${space[7]});
  display: grid;
  gap: ${space[4]};
`;

/** 하마 글리프 자리 — 브랜드 알파 틴트 타일. 노랑·골드 금지(BRIEF 5장)로 옛 금색 링을 걷었다. */
export const RailGlyph = styled.span`
  display: inline-grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: ${radius.lg};
  color: ${color.brandText};
  background: color-mix(in srgb, ${color.brand} 12%, transparent);
`;

export const RailEyebrow = styled.p`
  margin: 0;
  color: ${color.brandText};
  font-size: ${font.size.xs};
  font-weight: ${font.weight.bold};
  letter-spacing: 0.14em;
  text-transform: uppercase;
`;

/** 화면 이름 = h1. 레일이 제목을 진다 — 작업 영역은 곧바로 내용으로 시작한다. */
export const RailTitle = styled.h1`
  margin: ${space[1]} 0 0;
  color: ${color.text};
  font-size: ${font.size['3xl']};
  font-weight: ${font.weight.bold};
  line-height: ${font.leading.tight};
  letter-spacing: -0.02em;
  word-break: keep-all;
`;

export const RailLead = styled.p`
  margin: ${space[2]} 0 0;
  color: ${color.textSecondary};
  font-size: ${font.size.sm};
  line-height: ${font.leading.relaxed};
  word-break: keep-all;
`;

/** 레일 안 구분선(헤어라인). */
export const RailDivider = styled.hr`
  height: 1px;
  margin: 0;
  border: 0;
  background: ${color.border};
`;

export const RailNav = styled.nav`
  display: grid;
  gap: ${space[1]};
`;

/**
 * 두 자매 화면(프로필 설정 ↔ 내가 쓴 글)의 전환. 현재 화면은 aria-current 로 말하고,
 * 시각적으로도 브랜드 좌측 표식 + 틴트 면 + 굵기로 말한다(색 단독 채널 금지).
 */
export const RailNavLink = styled(Link)`
  display: flex;
  align-items: center;
  gap: ${space[2]};
  min-height: 44px;
  padding: 0 ${space[3]};
  border-radius: ${radius.md};
  border-left: 3px solid transparent;
  color: ${color.textSecondary};
  font-size: ${font.size.sm};
  font-weight: ${font.weight.semibold};
  text-decoration: none;
  transition:
    background-color ${motion.fast} ${motion.ease},
    color ${motion.fast} ${motion.ease};

  &:hover {
    background: ${color.surfaceHover};
    color: ${color.text};
  }

  &:focus-visible {
    outline: 2px solid ${color.focusRing};
    outline-offset: 2px;
  }

  &[aria-current='page'] {
    background: color-mix(in srgb, ${color.brand} 10%, transparent);
    border-left-color: ${color.brand};
    color: ${color.text};
    font-weight: ${font.weight.bold};
  }
`;
