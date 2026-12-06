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

在仓库的 **Settings → Pages → Build and deployment** 中将 **Source** 切换为 **GitHub Actions**。站点工作流会验证拉取请求，并在 `main` 更新后发布 `dist/`。首次切换后，也可以从 **Actions → Build and deploy website** 在 `main` 上手动运行。
