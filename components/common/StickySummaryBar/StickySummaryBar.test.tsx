import { fireEvent, render, screen, within } from '@testing-library/react';
import StickySummaryBar from './StickySummaryBar';

/*
 * jsdom 은 미디어 쿼리를 평가하지 않는다 — 기본값(compact)은 넓은 폭 기준인 `display: none` 으로 읽혀
 * 접근성 트리에서 빠진다(PC 에서 실제로 그렇게 동작한다). 그래서 내용 검증은 `visibility="always"` 로 한다.
 */
describe('StickySummaryBar', () => {
  it('이름 붙은 영역 안에 숫자 이름·대표 숫자·보조 줄을 보여 준다', () => {
    render(<StickySummaryBar visibility="always" ariaLabel="계산 결과 요약" label="20년 뒤 월 배당" value="126만원" hint="월 50만원 · 20년" />);

    const bar = screen.getByRole('region', { name: '계산 결과 요약' });

    expect(within(bar).getByText('20년 뒤 월 배당')).toBeInTheDocument();
    expect(within(bar).getByText('126만원')).toBeInTheDocument();
    expect(within(bar).getByText('월 50만원 · 20년')).toBeInTheDocument();
  });

  it('주 행동을 바 안에 두고, 누르면 호출된다', () => {
    const onEdit = vi.fn();

    render(
      <StickySummaryBar
        visibility="always"
        ariaLabel="계산 결과 요약"
        label="월 배당"
        value="126만원"
        action={
          <button type="button" onClick={onEdit}>
            조건 바꾸기
          </button>
        }
      />
    );

    fireEvent.click(within(screen.getByRole('region', { name: '계산 결과 요약' })).getByRole('button', { name: '조건 바꾸기' }));

    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  it('기본(compact)은 넓은 폭에서 숨는다 — PC 는 결과가 옆 단에 늘 보인다', () => {
    render(<StickySummaryBar ariaLabel="계산 결과 요약" label="월 배당" value="126만원" />);

    expect(screen.queryByRole('region', { name: '계산 결과 요약' })).not.toBeInTheDocument();
  });

  it('보조 줄·행동이 없으면 그리지 않는다', () => {
    render(<StickySummaryBar visibility="always" ariaLabel="요약" label="필요 원금" value="3.5억 원" />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByText('3.5억 원')).toBeInTheDocument();
  });
});
