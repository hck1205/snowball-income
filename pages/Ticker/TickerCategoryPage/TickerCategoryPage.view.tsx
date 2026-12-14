import { ArrowRight, Calculator, ChevronRight, LayoutGrid, TriangleAlert } from 'lucide-react';
import { Fragment } from 'react';
import { Link } from 'react-router-dom';

import { IconTile, PageFooter, SectionHeader, splitEmphasis } from '@/components/common';
import { SIMULATOR_PATH } from '@/shared/constants/routes';
import { TICKER_CATEGORY_IDS } from '@/shared/constants/tickers';
import { ICON } from '@/shared/styles';

import { TICKER_CATEGORY_PAGE_COPY as COPY } from '../copy';
import * as S from './TickerCategoryPage.styled';
import type { TickerCategoryViewProps } from './TickerCategoryPage.types';
import { glyphForCategory, toneForCategory } from './TickerCategoryPage.utils';

/**
 * 카테고리 허브의 표시 전용 뷰.
 *
 * 서버 렌더러(`server/handlers/TickerHtml` 의 `injectCategoryBody`)와 **같은 순서·같은 문장**을 낸다 —
 * 제목 → 설명 → 주의 → 목록 → 시뮬레이터 CTA → 다른 묶음. 크롤러가 읽는 HTML 과 화면이 어긋나면
 * 색인된 내용과 실제 화면이 다른 말을 하게 된다.
 *
 * 2026-12-14 개편: 맨 글줄 목록을 **종목 카드 격자**로, 주의 문장을 경고 타일이 붙은 카드로, CTA 를
 * 48px 주 행동 카드로 올렸다(docs/redesign/BRIEF.md "카드가 위계다"). 순서와 문장은 그대로다.
 */
export default function TickerCategoryView({ categoryId, label, meta, entries, siblings }: TickerCategoryViewProps) {
  const Glyph = glyphForCategory(categoryId);

  return (
    <S.Wrapper>
      <S.Breadcrumb aria-label={COPY.breadcrumbLabel}>
        <Link to="/ticker/all">{COPY.breadcrumbHub}</Link>
        <ChevronRight size={ICON.xs} strokeWidth={ICON.stroke} aria-hidden />
        <span aria-current="page">{label}</span>
      </S.Breadcrumb>

      <S.Header>
        <S.TitleRow>
          <IconTile tone={toneForCategory(categoryId, TICKER_CATEGORY_IDS)} size="lg">
            <Glyph />
          </IconTile>
          <S.Title>{meta.metaTitle}</S.Title>
        </S.TitleRow>
        <S.Lede>{meta.description}</S.Lede>
        {/* 🔴 장점보다 먼저 온다. 이 자리가 초심자가 가장 먼저 닿는 곳이다.
            정본 문장의 **강조 표시(별표 두 쌍)**는 화면에서 굵은 글자로 읽힌다 — 문장 자체는 그대로다. */}
        <S.Caution>
          <IconTile tone="warning" size="sm">
            <TriangleAlert />
          </IconTile>
          <S.CautionText>
            {splitEmphasis(meta.caution).map((chunk, order) => (
              <Fragment key={order}>{chunk.strong ? <strong>{chunk.text}</strong> : chunk.text}</Fragment>
            ))}
          </S.CautionText>
        </S.Caution>
      </S.Header>

      <S.Section aria-labelledby="category-members">
        <SectionHeader titleId="category-members" title={`${label} ${entries.length}종`} />
        <S.List>
          {entries.map((entry) => (
            <S.Item key={entry.slug}>
              <S.ItemLink to={`/ticker/${entry.slug}`}>
                <S.Ticker>{entry.ticker}</S.Ticker>
                <S.ItemTitle>{entry.metaTitle}</S.ItemTitle>
              </S.ItemLink>
              <S.Tagline>{entry.heroTagline}</S.Tagline>
              <S.ItemArrow aria-hidden>
                <ArrowRight size={ICON.sm} strokeWidth={ICON.stroke} />
              </S.ItemArrow>
            </S.Item>
          ))}
        </S.List>
      </S.Section>

      <S.Cta>
        <IconTile tone="accent">
          <Calculator />
        </IconTile>
        <S.CtaText>{COPY.ctaDescription}</S.CtaText>
        <S.CtaLink to={SIMULATOR_PATH}>
          이 묶음으로 배당 재투자 계산해 보기
          <ArrowRight size={ICON.sm} strokeWidth={ICON.stroke} aria-hidden />
        </S.CtaLink>
      </S.Cta>

      {siblings.length > 0 && (
        <S.Section as="nav" aria-labelledby="category-siblings">
          <SectionHeader titleId="category-siblings" title="다른 묶음" />
          <S.SiblingList>
            {siblings.map((sibling) => {
              const SiblingGlyph = glyphForCategory(sibling.id);
              return (
                <li key={sibling.id}>
                  <Link to={sibling.to}>
                    <SiblingGlyph size={ICON.sm} strokeWidth={ICON.stroke} aria-hidden />
                    {sibling.label}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link to="/ticker/all">
                <LayoutGrid size={ICON.sm} strokeWidth={ICON.stroke} aria-hidden />
                전체 목록 보기
              </Link>
            </li>
          </S.SiblingList>
        </S.Section>
      )}

      {/* 다른 티커 화면(허브·상세)과 같은 자리의 공용 푸터 — 법무 링크의 상시 진입점이다. */}
      <PageFooter />
    </S.Wrapper>
  );
}
