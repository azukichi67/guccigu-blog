import tsconfigPaths from "vite-tsconfig-paths";
import { defineConfig } from "vitest/config";

// vite.config.ts を流用しないのは、honox / ssg / mdx / cloudflare-pages ビルドの
// プラグインがテスト実行時にも動いてしまうため。テストに必要なのは `@/` の解決だけ。
export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    include: ["tests/**/*.test.ts"],
  },
});
