import { render, screen } from '@testing-library/react';
import SectionHeader from './SectionHeader';

describe('SectionHeader', () => {
  it('제목을 기본 h2 헤딩으로, 설명과 행동을 함께 보여 준다', () => {
    render(<SectionHeader title="이번 주 배당 일정" description="지급일 기준입니다." action={<a href="/dividend/calendar">전체 보기</a>} />);

    expect(screen.getByRole('heading', { level: 2, name: '이번 주 배당 일정' })).toBeInTheDocument();
    expect(screen.getByText('지급일 기준입니다.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '전체 보기' })).toHaveAttribute('href', '/dividend/calendar');
  });

  it('titleAs 로 헤딩 레벨을 낮출 수 있고, titleId 로 섹션에 이름을 묶을 수 있다', () => {
    render(
      <section aria-labelledby="tools-title">
        <SectionHeader title="도구" titleAs="h3" titleId="tools-title" />
      </section>
    );

    expect(screen.getByRole('heading', { level: 3, name: '도구' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: '도구' })).toBeInTheDocument();
  });

  it('설명·행동이 없으면 그 자리를 그리지 않는다', () => {
    render(<SectionHeader title="커뮤니티" />);

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
