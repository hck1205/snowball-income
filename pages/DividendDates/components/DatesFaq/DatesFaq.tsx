import { Section, SectionHead } from '../DatesLayout';
import { Answer, Question } from './DatesFaq.styled';

export type DatesFaqProps = {
  readonly id: string;
  readonly title: string;
  readonly items: readonly { readonly q: string; readonly a: string }[];
};

/** 자주 묻는 질문 — 크롤러 HTML 의 FAQPage 구조화 데이터와 같은 문장(문구 정본은 `shared/lib/dividendDates`). */
export default function DatesFaq({ id, title, items }: DatesFaqProps) {
  return (
    <Section aria-labelledby={id}>
      <SectionHead id={id}>{title}</SectionHead>
      {items.map((item) => (
        <div key={item.q}>
          <Question>{item.q}</Question>
          <Answer>{item.a}</Answer>
        </div>
      ))}
    </Section>
  );
}
