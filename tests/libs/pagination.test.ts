import * as fc from "fast-check";
import * as R from "remeda";
import { describe, expect, it } from "vitest";
import {
  findPage,
  firstPageOf,
  hasMultiplePages,
  hasNextPage,
  hasPreviousPage,
  listPageNumbers,
  listPageNumbersAfterFirst,
  pagePathOf,
} from "@/libs/pagination";

const findExistingPage = (items: readonly number[], pageNumber: number) => {
  const page = findPage(items, pageNumber);
  if (!page) {
    throw new Error(
      `テストの前提として ${items.length} 件の記事に ${pageNumber} ページ目が存在するはずだが、見つからなかった。件数とページ番号を見直す`
    );
  }
  return page;
};

const collectAllPages = (items: readonly number[]) =>
  R.range(1, firstPageOf(items).totalPages + 1).map((pageNumber) =>
    findExistingPage(items, pageNumber)
  );

describe("記事一覧のページ分割", () => {
  it("どの件数の記事でも、1 ページ目から最後のページまでの記事を順につなぐと元の一覧と一致する", async () => {
    await fc.assert(
      fc.property(fc.nat({ max: 100 }), (itemCount) => {
        // Arrange
        const items = R.range(0, itemCount);

        // Act
        const pages = collectAllPages(items);

        // Assert
        expect(pages.flatMap((page) => page.items)).toEqual(items);
      })
    );
  });

  it("記事が 1 件以上あれば、最後のページ以外は 10 件ちょうどで、最後のページは 1〜10 件になる", async () => {
    await fc.assert(
      fc.property(fc.integer({ min: 1, max: 100 }), (itemCount) => {
        // Arrange
        const items = R.range(0, itemCount);

        // Act
        const itemCounts = collectAllPages(items).map(
          (page) => page.items.length
        );

        // Assert
        expect(itemCounts.slice(0, -1).every((count) => count === 10)).toBe(
          true
        );
        expect(itemCounts.at(-1)).toBeGreaterThanOrEqual(1);
        expect(itemCounts.at(-1)).toBeLessThanOrEqual(10);
      })
    );
  });

  it("記事が 0 件でも 1 ページ目は存在し、記事は空で総ページ数は 1 になる", () => {
    // Act
    const page = firstPageOf([]);

    // Assert
    expect(page).toEqual({ number: 1, totalPages: 1, items: [] });
  });

  it.each([0, 4, 1.5, NaN, -1])(
    "存在しないページ番号 %s を指定すると、ページは見つからない",
    (pageNumber) => {
      // Arrange
      const items = R.range(0, 21);

      // Act
      const page = findPage(items, pageNumber);

      // Assert
      expect(page).toBeNull();
    }
  );
});

describe("ページ送りの表示判定", () => {
  it.each([
    { itemCount: 5, totalPages: 1, pageNumber: 1, previous: false, next: false, multiple: false },
    { itemCount: 25, totalPages: 3, pageNumber: 1, previous: false, next: true, multiple: true },
    { itemCount: 25, totalPages: 3, pageNumber: 2, previous: true, next: true, multiple: true },
    { itemCount: 25, totalPages: 3, pageNumber: 3, previous: true, next: false, multiple: true },
  ])(
    "$totalPages ページ中 $pageNumber ページ目では、前へ=$previous・次へ=$next・ページ送り表示=$multiple",
    ({ itemCount, pageNumber, previous, next, multiple }) => {
      // Arrange
      const page = findExistingPage(R.range(0, itemCount), pageNumber);

      // Act
      const visibility = {
        previous: hasPreviousPage(page),
        next: hasNextPage(page),
        multiple: hasMultiplePages(page),
      };

      // Assert
      expect(visibility).toEqual({ previous, next, multiple });
    }
  );

  it("ページ番号は 1 から総ページ数まで並ぶ", () => {
    // Arrange
    const page = firstPageOf(R.range(0, 25));

    // Act
    const pageNumbers = listPageNumbers(page);

    // Assert
    expect(pageNumbers).toEqual([1, 2, 3]);
  });
});

describe("ページの URL", () => {
  it.each([
    { pageNumber: 1, expected: "/" },
    { pageNumber: 2, expected: "/page/2" },
    { pageNumber: 10, expected: "/page/10" },
  ])(
    "1 ページ目の URL はトップ、2 ページ目以降は /page/番号 になる（$pageNumber → $expected）",
    ({ pageNumber, expected }) => {
      // Act
      const path = pagePathOf(pageNumber);

      // Assert
      expect(path).toBe(expected);
    }
  );

  it.each([
    { itemCount: 0, expected: [] },
    { itemCount: 10, expected: [] },
    { itemCount: 11, expected: [2] },
    { itemCount: 25, expected: [2, 3] },
  ])(
    "記事 $itemCount 件のとき、/page/番号 として生成するのは $expected",
    ({ itemCount, expected }) => {
      // Act
      const pageNumbers = listPageNumbersAfterFirst(itemCount);

      // Assert
      expect(pageNumbers).toEqual(expected);
    }
  );
});
