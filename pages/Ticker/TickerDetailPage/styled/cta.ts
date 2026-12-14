import styled from '@emotion/styled';
import { Link } from 'react-router-dom';
import { CONTROL_HEIGHT, color, font, motion, pressTransition, pressable, radius, space } from '@/shared/styles';

/* -------------------------------------------------------------------------- */
/* CTA 버튼(링크)                                                               */
/* -------------------------------------------------------------------------- */

export const CtaRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${space[2]};
  align-items: center;
`;

/* 2026-12-13 개편: 공용 Button 과 같은 문법 — 높이 48px · 컨트롤 반경 12px · primary 채움 / secondary 틴트 면. */
const ctaBase = `
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${space[2]};
  min-height: ${CONTROL_HEIGHT.lg};
  padding: 0 ${space[5]};
  border-radius: ${radius.md};
  font-size: ${font.size.base};
  font-weight: ${font.weight.bold};
  text-decoration: none;
  white-space: nowrap;
  ${pressable}
`;

/**
 * 이 페이지의 **최종 목적지** — 시뮬레이터로 넘어가는 링크.
 *
 * 🔴 솔리드 채움은 **brand 축 하나만** 합법이다 — 티커 액센트를 솔리드로 채우고 흰 글자를 얹으면
 * 티커마다 색이 달라 대비를 보장할 수 없다(그 값들은 비텍스트 3:1 로만 검증돼 있다).
 * 그래서 이 버튼만은 티커 색이 아니라 brand + onBrand 고정이다.
 */
export const PrimaryCta = styled(Link)`
  ${ctaBase}
  background: ${color.brand};
  color: ${color.onBrand};
  transition: background ${motion.fast} ${motion.ease}, ${pressTransition};

  &:hover {
    background: ${color.brandHover};
  }
`;

/** 보조 액션(다른 티커 보기) — 테두리 대신 티커 잉크를 옅게 섞은 틴트 면(캔버스 위라 투명 혼합). */
export const SecondaryCta = styled(Link)`
  ${ctaBase}
  background: color-mix(in srgb, var(--tk-text) 10%, transparent);
  color: var(--tk-text);
  transition: background ${motion.fast} ${motion.ease}, ${pressTransition};

  &:hover {
    background: color-mix(in srgb, var(--tk-text) 16%, transparent);
  }
`;

/**
 * 모바일 하단 고정 요약 바의 주 행동 — "이 종목으로 계산". 탭바 위 엄지 자리라 40px 높이(바 안 여백 포함 48px+).
 * 🔴 brand 채움 고정(위 PrimaryCta 와 같은 대비 근거).
 */
export const StickyCta = styled(Link)`
  ${ctaBase}
  min-height: ${CONTROL_HEIGHT.md};
  padding: 0 ${space[4]};
  font-size: ${font.size.sm};
  background: ${color.brand};
  color: ${color.onBrand};
  transition: background ${motion.fast} ${motion.ease}, ${pressTransition};

  &:hover {
    background: ${color.brandHover};
  }
`;
