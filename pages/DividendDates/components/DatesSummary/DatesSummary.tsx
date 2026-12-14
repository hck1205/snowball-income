import { IconTile, type IconTileTone } from '@/components/common';
import { DIVIDEND_DATES_UI_COPY } from '../../copy';
import { SummaryButton, SummaryCount, SummaryGrid, SummaryJump, SummaryTitle } from './DatesSummary.styled';
import type { DatesSummaryProps } from './DatesSummary.types';

const TONES: readonly IconTileTone[] = ['brand', 'accent', 'accentAlt', 'identity'];

/**
 * 맨 위 요약 카드(2026-12-14 개편 — 정보형 지면의 "핵심 숫자 먼저"). 절마다 공시가 몇 건인지를 보여 주고,
 * 누르면 그 절의 표로 내려간다. 숫자는 표가 그리는 행 수 그대로다(새로 계산하지 않는다).
 * 주소에 `#` 을 붙이지 않는다(해시 상태 전달 자제) — 버튼이 그 자리로 스크롤만 한다.
 */
export default function DatesSummary({ items }: DatesSummaryProps) {
  const ui = DIVIDEND_DATES_UI_COPY;
  const jump = (targetId: string) => document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return (
    <SummaryGrid role="group" aria-label={ui.summaryAriaLabel}>
      {items.map((item, index) => (
        <SummaryButton key={item.targetId} type="button" aria-controls={item.targetId} onClick={() => jump(item.targetId)}>
          <IconTile tone={TONES[index % TONES.length]} size="sm">
            {item.icon}
          </IconTile>
          <SummaryTitle>{item.title}</SummaryTitle>
          <SummaryCount>{item.count > 0 ? ui.summaryCount(item.count) : ui.summaryEmpty}</SummaryCount>
          <SummaryJump>{ui.summaryJump}</SummaryJump>
        </SummaryButton>
      ))}
    </SummaryGrid>
  );
}
