import * as R from "remeda";

export const PAGE_SIZE = 10;

const FIRST_PAGE_NUMBER = 1;

export type Page<T> = {
  readonly number: number;
  readonly totalPages: number;
  readonly items: readonly T[];
};

// 0 件でも 1 ページ目（空の一覧）は存在させる。`/` を常に表示できるようにするため。
export const countPages = (itemCount: number): number =>
  Math.max(FIRST_PAGE_NUMBER, Math.ceil(itemCount / PAGE_SIZE));

const sliceIntoPage = <T>(
  items: readonly T[],
  pageNumber: number,
  totalPages: number
): Page<T> => {
  const startIndex = (pageNumber - 1) * PAGE_SIZE;
  return {
    number: pageNumber,
    totalPages,
    items: items.slice(startIndex, startIndex + PAGE_SIZE),
  };
};

export const firstPageOf = <T>(items: readonly T[]): Page<T> =>
  sliceIntoPage(items, FIRST_PAGE_NUMBER, countPages(items.length));

export const findPage = <T>(
  items: readonly T[],
  pageNumber: number
): Page<T> | null => {
  const totalPages = countPages(items.length);
  const isExistingPageNumber =
    Number.isInteger(pageNumber) &&
    pageNumber >= FIRST_PAGE_NUMBER &&
    pageNumber <= totalPages;
  if (!isExistingPageNumber) {
    return null;
  }
  return sliceIntoPage(items, pageNumber, totalPages);
};

export const hasPreviousPage = (page: Page<unknown>): boolean =>
  page.number > FIRST_PAGE_NUMBER;

export const hasNextPage = (page: Page<unknown>): boolean =>
  page.number < page.totalPages;

export const hasMultiplePages = (page: Page<unknown>): boolean =>
  page.totalPages > FIRST_PAGE_NUMBER;

export const listPageNumbers = (page: Page<unknown>): number[] =>
  R.range(FIRST_PAGE_NUMBER, page.totalPages + 1);

// 1 ページ目を `/page/1` にしないのは、Issue #4 で 1 ページ目の URL を `/` に決めたため。
// `/page/1` への直接アクセスは public/_redirects で `/` へ転送している。
export const pagePathOf = (pageNumber: number): string =>
  pageNumber === FIRST_PAGE_NUMBER ? "/" : `/page/${pageNumber}`;

export const listPageNumbersAfterFirst = (itemCount: number): number[] =>
  R.range(FIRST_PAGE_NUMBER + 1, countPages(itemCount) + 1);
