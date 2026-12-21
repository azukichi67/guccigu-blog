import {
  hasMultiplePages,
  hasNextPage,
  hasPreviousPage,
  listPageNumbers,
  Page,
  pagePathOf,
} from "@/libs/pagination";
import { cn } from "@/utils/tailwind.util";

type Props = {
  page: Page<unknown>;
};

const linkClass = "px-2 hover:text-gray-500";

export default function PageNavigation({ page }: Props) {
  if (!hasMultiplePages(page)) {
    return null;
  }

  return (
    <nav
      aria-label="ページ送り"
      class="flex justify-center items-center gap-4 mt-8 text-lg"
    >
      {hasPreviousPage(page) ? (
        <a class={linkClass} href={pagePathOf(page.number - 1)}>
          ← 前へ
        </a>
      ) : null}
      <ol class="flex items-center gap-2">
        {listPageNumbers(page).map((pageNumber) => (
          <li key={pageNumber}>
            {pageNumber === page.number ? (
              <span
                aria-current="page"
                class={cn("px-2 font-bold", "border-b-2 border-current")}
              >
                {pageNumber}
              </span>
            ) : (
              <a class={linkClass} href={pagePathOf(pageNumber)}>
                {pageNumber}
              </a>
            )}
          </li>
        ))}
      </ol>
      {hasNextPage(page) ? (
        <a class={linkClass} href={pagePathOf(page.number + 1)}>
          次へ →
        </a>
      ) : null}
    </nav>
  );
}
