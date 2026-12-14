import { CalendarCheck, CalendarDays, CalendarRange, ChevronRight, Globe, Repeat } from 'lucide-react';
import { IconTile, SectionHeader, type IconTileTone } from '@/components/common';
import { DIVIDEND_EX_DATES_PATH, DIVIDEND_MONTHLY_PAY_PATH, MARKET_WEEK_GUIDE_PATH } from '@/shared/constants/routes';
import { ICON } from '@/shared/styles';
import { DIVIDEND_DATES_UI_COPY } from '../../copy';
import { LinkCard, LinkLabel, Links, Root } from './RelatedDates.styled';

export type RelatedDatesProps = {
  /** 지금 지면 — 자기 자신으로 가는 링크는 뺀다. */
  readonly currentPath: string;
};

const LINKS: readonly { readonly to: string; readonly label: string; readonly icon: JSX.Element; readonly tone: IconTileTone }[] = [
  { to: DIVIDEND_EX_DATES_PATH, label: '이번 달 배당락일', icon: <CalendarCheck />, tone: 'brand' },
  { to: DIVIDEND_MONTHLY_PAY_PATH, label: '월배당 ETF 지급일', icon: <Repeat />, tone: 'accent' },
  { to: '/dividend/calendar', label: '내 종목 배당 캘린더', icon: <CalendarDays />, tone: 'accentAlt' },
  { to: MARKET_WEEK_GUIDE_PATH, label: '이번 주 미국 증시 일정', icon: <CalendarRange />, tone: 'identity' },
  { to: '/market/us-calendar', label: '미국 증시 캘린더', icon: <Globe />, tone: 'neutral' }
];

/**
 * 관련 일정 링크 — 크롤러 HTML(`server/handlers/DividendDatesHtml`)의 관련 일정과 같은 목록.
 * 2026-12-14 개편: 밑줄 글줄 → 아이콘 타일 링크 카드(48px 이상 터치 칸).
 */
export default function RelatedDates({ currentPath }: RelatedDatesProps) {
  const ui = DIVIDEND_DATES_UI_COPY;
  return (
    <Root>
      <SectionHeader title={ui.relatedTitle} />
      <Links aria-label={ui.relatedAriaLabel}>
        {LINKS.filter((link) => link.to !== currentPath).map((link) => (
          <LinkCard key={link.to} to={link.to}>
            <IconTile tone={link.tone} size="sm">
              {link.icon}
            </IconTile>
            <LinkLabel>{link.label}</LinkLabel>
            <ChevronRight aria-hidden size={ICON.lg} strokeWidth={ICON.stroke} />
          </LinkCard>
        ))}
      </Links>
    </Root>
  );
}
