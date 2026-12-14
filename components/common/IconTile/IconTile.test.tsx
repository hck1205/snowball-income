import { render, screen } from '@testing-library/react';
import IconTile from './IconTile';

describe('IconTile', () => {
  it('아이콘은 장식이다 — 보조기기에 노출하지 않고 이름을 갖지 않는다', () => {
    render(
      <div>
        <IconTile>
          <svg data-testid="glyph" />
        </IconTile>
        <span>배당 캘린더</span>
      </div>
    );

    // 타일은 접근성 트리에서 빠지고, 뜻은 옆의 글자가 전한다(색·그림 단독 채널 금지).
    expect(screen.getByTestId('glyph').closest('[aria-hidden="true"]')).not.toBeNull();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByText('배당 캘린더')).toBeInTheDocument();
  });

  it('톤·크기를 바꿔도 아이콘을 그대로 그린다', () => {
    render(
      <IconTile tone="accent" size="lg">
        <svg data-testid="glyph" />
      </IconTile>
    );

    expect(screen.getByTestId('glyph')).toBeInTheDocument();
  });
});
