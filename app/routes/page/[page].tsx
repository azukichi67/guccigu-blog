import { ssgParams } from "hono/ssg";
import { createRoute } from "honox/factory";
import ArticleCardList from "@/components/ArticleCardList";
import PageNavigation from "@/components/PageNavigation";
import Title from "@/components/Title";
import { findPage, listPageNumbersAfterFirst } from "@/libs/pagination";
import { getPosts } from "@/libs/posts";

export default createRoute(
  ssgParams(() =>
    listPageNumbersAfterFirst(getPosts().length).map((pageNumber) => ({
      page: String(pageNumber),
    }))
  ),
  (c) => {
    // SSG はパラメータを集めるために `/page/:page` のリテラルでも 1 回呼ぶ。
    // そのとき Number(":page") は NaN になり findPage が null を返すので、例外にせず 404 にする。
    const page = findPage(getPosts(), Number(c.req.param("page")));
    if (!page) {
      return c.notFound();
    }

    return c.render(
      <>
        <Title>Blog</Title>
        <ArticleCardList articles={[...page.items]} />
        <PageNavigation page={page} />
      </>,
      {
        title: `Blog - ${page.number} ページ目 | guccigu blog`,
        description: "技術や日々についてをぼちぼち書いてくブログ",
      }
    );
  }
);
