import { MessageCircleQuestionMark } from 'lucide-react';
import { IconTile } from '@/components/common';
import { Section, SectionHead } from '../DatesLayout';
import { Answer, FaqItem, FaqList, HeadRow, Question } from './DatesFaq.styled';

export type DatesFaqProps = {
  readonly id: string;
  readonly title: string;
  readonly items: readonly { readonly question: string; readonly answer: string }[];
};

/** 자주 묻는 질문 — 크롤러 HTML 의 FAQPage 구조화 데이터와 같은 문장(문구 정본은 `shared/lib/dividendDates`). */
export default function DatesFaq({ id, title, items }: DatesFaqProps) {
  return (
    <Section aria-labelledby={id}>
      <HeadRow>
        <IconTile tone="accentAlt" size="sm">
          <MessageCircleQuestionMark />
        </IconTile>
        <SectionHead id={id}>{title}</SectionHead>
      </HeadRow>
      <FaqList>
        {items.map((item) => (
          <FaqItem key={item.question}>
            <Question>{item.question}</Question>
            <Answer>{item.answer}</Answer>
          </FaqItem>
        ))}
      </FaqList>
    </Section>
  );
}
