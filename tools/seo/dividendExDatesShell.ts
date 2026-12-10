import { MARKET_WEEK_GUIDE_PATH } from '../../shared/constants/routes';
import { EX_DATE_GUIDE_COPY, buildExDateGuide, type ExDateGuide } from '../../shared/lib/dividendExDates';
import { escapeHtmlText } from '../../shared/lib/og';

/**
 * 이번 달 배당락일(`/dividend/ex-dates`, 2026-12-11)의 **크롤러용 본문**. 화면과 같은 모델(`buildExDateGuide`)에서 굽는다.
 *
 * ⚠ "이번 달"·구분(배당락 전/지급 전…)은 **빌드 시각** 기준이다. 배당 공시는 매주 갱신 PR 로 재배포되므로
 *   주 단위로 따라간다(화면은 방문 시각 기준으로 다시 그린다).
 */
const copy = EX_DATE_GUIDE_COPY;

const sectionHtml = (guide: ExDateGuide): string =>
  guide.sections
    .map((section) => {
      const title = escapeHtmlText(copy.sectionTitle(section.key, guide));
      if (section.rows.length === 0) return `<h2>${title}</h2><p>${escapeHtmlText(copy.empty(section.key))}</p>`;
      const head = copy.tableHead.map((cell) => `<th scope="col">${escapeHtmlText(cell)}</th>`).join('');
      const body = section.rows
        .map(
          (row) =>
            '<tr>' +
            `<td>${escapeHtmlText(row.view.exLabel)}</td>` +
            `<td><a href="${row.path}">${escapeHtmlText(copy.tickerLabel(row))}</a></td>` +
            `<td>${escapeHtmlText(row.view.amountLabel)}</td>` +
            `<td>${escapeHtmlText(row.view.payLabel)}</td>` +
            `<td>${escapeHtmlText(row.statusLabel)}</td>` +
            '</tr>'
        )
        .join('');
      return `<h2>${title}</h2><table><caption>${title}</caption><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
    })
    .join('');

const RELATED = [
  { href: '/dividend/calendar', label: '내 종목 배당 캘린더' },
  { href: MARKET_WEEK_GUIDE_PATH, label: '이번 주 미국 증시 일정' },
  { href: '/market/us-calendar', label: '미국 증시 캘린더' }
] as const;

export const renderDividendExDatesShellBody = (guide: ExDateGuide = buildExDateGuide()): string =>
  '<div class="app-shell-fallback">' +
  `<h1>${escapeHtmlText(copy.heroTitle(guide))}</h1>` +
  `<p>${escapeHtmlText(copy.lede(guide))}</p>` +
  sectionHtml(guide) +
  `<p>${escapeHtmlText(copy.note(guide.generatedAt))}</p>` +
  `<nav aria-label="관련 일정"><h2>관련 일정</h2><ul>` +
  RELATED.map((link) => `<li><a href="${link.href}">${escapeHtmlText(link.label)}</a></li>`)
    .join('') +
  '</ul></nav></div>';
