import { Link } from 'react-router-dom';
import { DIVIDEND_EX_DATES_PATH, DIVIDEND_MONTHLY_PAY_PATH, MARKET_WEEK_GUIDE_PATH } from '@/shared/constants/routes';
import { Links } from './RelatedDates.styled';

export type RelatedDatesProps = {
  /** 지금 지면 — 자기 자신으로 가는 링크는 뺀다. */
  readonly currentPath: string;
};

const LINKS = [
  { to: DIVIDEND_EX_DATES_PATH, label: '이번 달 배당락일' },
  { to: DIVIDEND_MONTHLY_PAY_PATH, label: '월배당 ETF 지급일' },
  { to: '/dividend/calendar', label: '내 종목 배당 캘린더' },
  { to: MARKET_WEEK_GUIDE_PATH, label: '이번 주 미국 증시 일정' },
  { to: '/market/us-calendar', label: '미국 증시 캘린더' }
] as const;

/** 관련 일정 링크 — 크롤러 HTML(`server/handlers/DividendDatesHtml`)의 관련 일정과 같은 목록. */
export default function RelatedDates({ currentPath }: RelatedDatesProps) {
  return (
    <Links aria-label="관련 일정">
      {LINKS.filter((link) => link.to !== currentPath).map((link) => (
        <Link key={link.to} to={link.to}>
          {link.label}
        </Link>
      ))}
    </Links>
  );
}
