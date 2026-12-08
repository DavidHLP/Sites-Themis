# Sites-Themis

Themis 的中英文官网，使用 Astro 静态构建。

## 线上站点

- 英文首页：<https://davidhlp.github.io/Sites-Themis/>
- 中文页：<https://davidhlp.github.io/Sites-Themis/zh/>
- `/Sites-Themis/en/` 也可直接访问英文页，旧地址 `/Sites-Themis/en.html` 会跳转到该英文页。

## 本地开发

使用 Node.js 24 LTS。

```sh
npm ci
npm run dev
```

访问 `http://localhost:4321/Sites-Themis/` 会直接显示英文首页，中文页位于 `/Sites-Themis/zh/`。

```sh
npm run build
npm test
npm run preview
```

## GitHub Pages

站点工作流会在拉取请求中构建并测试站点。合并到 `main` 后，确认 **Actions → Build and deploy website** 在 `main` 上成功完成，并发布 `dist/`。如需重试，可在该工作流中选择 `main` 手动运行。
