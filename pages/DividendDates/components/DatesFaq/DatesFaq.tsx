import { Section, SectionHead } from '../DatesLayout';
import { Answer, Question } from './DatesFaq.styled';

export type DatesFaqProps = {
  readonly id: string;
  readonly title: string;
  readonly items: readonly { readonly question: string; readonly answer: string }[];
};

/** 자주 묻는 질문 — 크롤러 HTML 의 FAQPage 구조화 데이터와 같은 문장(문구 정본은 `shared/lib/dividendDates`). */
export default function DatesFaq({ id, title, items }: DatesFaqProps) {
  return (
    <Section aria-labelledby={id}>
      <SectionHead id={id}>{title}</SectionHead>
      {items.map((item) => (
        <div key={item.question}>
          <Question>{item.question}</Question>
          <Answer>{item.answer}</Answer>
        </div>
      ))}
    </Section>
  );
}
