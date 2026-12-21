import { createRoute } from "honox/factory";
import ArticleCardList from "@/components/ArticleCardList";
import PageNavigation from "@/components/PageNavigation";
import Title from "@/components/Title";
import { firstPageOf } from "@/libs/pagination";
import { getPosts } from "@/libs/posts";

export default createRoute((c) => {
  const page = firstPageOf(getPosts());

  return c.render(
    <>
      <Title>Blog</Title>
      <ArticleCardList articles={[...page.items]} />
      <PageNavigation page={page} />
    </>,
    {
      title: "guccigu blog",
      description: "技術や日々についてをぼちぼち書いてくブログ",
    }
  );
});
