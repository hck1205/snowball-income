import { HeartPulse, Landmark, Wallet } from 'lucide-react';
import { CalculatorNote, IconTile, type IconTileTone } from '@/components/common';
import type { DividendTaxResult } from '@/shared/lib/dividendTax';
import { BigValue, CardHead, Eyebrow, ResultCard, ResultGrid, StatusBadge } from './TaxResultCards.styled';
import { buildResultCards } from './TaxResultCards.utils';

/* 카드 순서(원천징수 뒤 · 종합과세 · 건강보험)와 같은 순서의 표식. 장식이다 — 이름은 옆 글자가 말한다. */
const CARD_MARKS: readonly { readonly icon: JSX.Element; readonly tone: IconTileTone }[] = [
  { icon: <Wallet />, tone: 'brand' },
  { icon: <Landmark />, tone: 'accent' },
  { icon: <HeartPulse />, tone: 'accentAlt' }
];

/**
 * 결과 카드 3장 — 원천징수 뒤 배당 · 금융소득종합과세 · 건강보험. 모두 같은 해부(표식 + 작은 제목 → 큰 값 → 상태 배지 → 설명)이고,
 * 상태는 바탕색이 아니라 배지가 말한다. 결과 칸이 넓으면 3열, 좁으면 세로로 쌓는다(2026-12-14 개편: 테두리 없는 흰 카드).
 */
export default function TaxResultCards({ result }: { readonly result: DividendTaxResult }) {
  return (
    <ResultGrid aria-live="polite">
      {buildResultCards(result).map((card, index) => (
        <ResultCard key={card.eyebrow}>
          <CardHead>
            {CARD_MARKS[index] ? (
              <IconTile tone={CARD_MARKS[index].tone} size="sm">
                {CARD_MARKS[index].icon}
              </IconTile>
            ) : null}
            <Eyebrow>{card.eyebrow}</Eyebrow>
          </CardHead>
          <BigValue>{card.value}</BigValue>
          <StatusBadge tone={card.tone}>{card.badge}</StatusBadge>
          <CalculatorNote>{card.note}</CalculatorNote>
        </ResultCard>
      ))}
    </ResultGrid>
  );
}
