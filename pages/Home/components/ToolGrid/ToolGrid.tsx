import { useMemo } from 'react';
import { IconTile, SectionHeader } from '@/components/common';
import { ICON } from '@/shared/styles';
import { HOME_COPY } from '../../copy';
import { buildHomeTools } from './ToolGrid.utils';
import { ToolCard, ToolDescription, ToolList, ToolName, ToolSection, ToolText } from './ToolGrid.styled';
import type { ToolGridProps } from './ToolGrid.types';

/**
 * 첫 화면 **도구 바로가기 격자**(2026-12-14 개편) — 아이콘 타일 + 이름 + 한 줄 설명.
 *
 * 이 앱에는 시뮬레이터 말고도 계산기·캘린더·종목 화면이 많은데, 개편 전 첫 화면에서는 하나도 보이지 않았다
 * (내비를 열어야만 닿았다). 이 격자가 그 입구다. 목적지·순서는 `ToolGrid.utils` 가, 이름·아이콘은 내비 정본이 정한다.
 *
 * ⚠ 타일은 `Link` 다 — 가운데 클릭·새 탭이 살아 있어야 한다. 콜백은 계측만 한다.
 */
export default function ToolGrid({ onSelectTool }: ToolGridProps) {
  const tools = useMemo(() => buildHomeTools(), []);

  if (tools.length === 0) return null;

  return (
    <ToolSection aria-labelledby="home-tools-title">
      <SectionHeader title={HOME_COPY.tools.title} titleId="home-tools-title" description={HOME_COPY.tools.description} />
      <ToolList>
        {tools.map(({ to, label, Icon, tone, description }) => (
          <li key={to}>
            <ToolCard to={to} data-home-tool={to} onClick={() => onSelectTool?.(to)}>
              <IconTile tone={tone}>
                <Icon size={ICON.xl} strokeWidth={ICON.stroke} aria-hidden focusable={false} />
              </IconTile>
              <ToolText>
                <ToolName>{label}</ToolName>
                <ToolDescription>{description}</ToolDescription>
              </ToolText>
            </ToolCard>
          </li>
        ))}
      </ToolList>
    </ToolSection>
  );
}
