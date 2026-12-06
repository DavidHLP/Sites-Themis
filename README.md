# Sites-Themis

Themis 的中英文官网，使用 Astro 静态构建。

## 本地开发

使用 Node.js 24 LTS。

```sh
npm ci
npm run dev
```

中文首页为 `http://localhost:4321/Sites-Themis/`，英文首页为 `http://localhost:4321/Sites-Themis/en.html`。

```sh
npm run build
npm test
npm run preview
```

## GitHub Pages

站点工作流会在拉取请求中构建并测试站点。

1. 合并 Astro 迁移的拉取请求前，在仓库的 **Settings → Pages → Build and deployment** 中将 **Source** 切换为 **GitHub Actions**。
2. 合并到 `main` 后，确认 **Actions → Build and deploy website** 在 `main` 上运行成功。该工作流会构建并测试站点，然后发布 `dist/`。如需重试，可在该工作流中选择 `main` 手动运行。
