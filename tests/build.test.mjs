import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { test } from 'node:test';

const base = '/Sites-Themis/';
const site = new URL('https://davidhlp.github.io');
const output = new URL('../dist/', import.meta.url);
const pages = [
  { file: 'index.html', lang: 'en', home: 'en/', other: 'zh/' },
  { file: 'en/index.html', lang: 'en', home: 'en/', other: 'zh/' },
  { file: 'zh/index.html', lang: 'zh-CN', home: 'zh/', other: 'en/' },
];

test('en.html redirects to the default English page', async () => {
  const html = await readFile(new URL('en.html', output), 'utf8');
  assert.ok(html.includes(`http-equiv="refresh" content="0;url=${base}en/"`));
  assert.ok(html.includes(`href="${base}en/"`));
});

for (const { file, lang, home, other } of pages) {
  test(`${file} renders the localized page and site assets directly`, async () => {
    const html = await readFile(new URL(file, output), 'utf8');
    assert.doesNotMatch(html, /<meta\b[^>]*\bhttp-equiv=["']refresh["']/i);
    assert.match(html, new RegExp(`<html lang="${lang}">`));
    assert.ok(html.includes(`<a href="${base + other}" hreflang=`));
    assert.ok(html.includes(`<a class="name" href="${base + home}"`));
    const favicon = html.match(/<link rel="icon" href="([^"]+)"/);
    const projectIcon = html.match(/<img class="project-icon" src="([^"]+)"/);
    assert.equal(favicon?.[1], `${base}ribbon-icon.png`);
    assert.equal(projectIcon?.[1], favicon[1]);
    assert.ok(html.includes(`rel="canonical" href="${new URL(base + home, site)}"`));
    assert.match(html, /<svg [^>]*class="tm-art"/);
    assert.doesNotMatch(html, /preview-tools|rule-etching/);

    for (const id of ['start', 'rules', 'workflow', 'rule-flow', 'setup-panel']) {
      assert.ok(html.includes(`id="${id}"`), `missing #${id}`);
    }

    for (const guide of [
      'SYSTEM.md',
      'rules/CODING.md',
      'rules/GIT.md',
      'rules/PERFORMANCE.md',
      'rules/DESIGN.md',
      'rules/AWS.md',
      'rules/CUSTOMER.md',
      'rules/TOOLS.md',
      'rules/SUBAGENTS.md',
      'docs/evaluation/README.md',
      'LICENSE',
    ]) {
      assert.ok(
        html.includes(`href="https://github.com/DavidHLP/Themis/blob/main/${guide}"`),
        `${file} is missing link to ${guide}`,
      );
    }
    const guides = html.match(/href="https:\/\/github\.com\/DavidHLP\/Themis\/blob\/main\/rules\/[^"]+"/g);
    assert.equal(new Set(guides).size, 8, file);
    assert.match(html, lang === 'en' ? /8 task guides/ : /8 份专项规则/);
    const personalRules = lang === 'en' ? 'README.md#personal-rules' : 'README.zh-CN.md#personal-rules';
    assert.ok(html.includes(`href="https://github.com/DavidHLP/Themis/blob/main/${personalRules}">USER.local.md`), file);
    assert.match(html, /id="setup-verify"[^>]*data-cmd="[^"]*USER\.local\.md[^"]*"/);
    const quickStart = lang === 'en' ? 'README.md#quick-start' : 'README.zh-CN.md#快速接入';
    assert.ok(html.includes(quickStart), file);
    assert.match(html, /once before acting/);
    assert.match(html, /id="setup-verify"[^>]*data-cmd="[^"]*rules\/GIT\.md[^"]*"/);

    const assets = [...html.matchAll(/(?:src|href)="([^"]+\.(?:css|js|png|txt))"/g)];
    assert.ok(assets.some(([, path]) => path.endsWith('.css')));
    assert.ok(
      /<script\b(?=[^>]*\stype="module")[^>]*\ssrc="[^"]+\.js"[^>]*>/.test(html),
      `${file} is missing its client-side module script`,
    );
    let localFonts = 0;
    for (const [, path] of assets) {
      assert.ok(path.startsWith(base), `asset is outside the Pages base: ${path}`);
      const asset = new URL(path.slice(base.length), output);
      assert.ok((await stat(asset)).size > 0);
      if (!path.endsWith('.css')) continue;

      const css = await readFile(asset, 'utf8');
      for (const [, , reference] of css.matchAll(/url\(\s*(['"]?)([^'"\s)]+\.woff2?(?:[?#][^'"\s)]*)?)\1\s*\)/gi)) {
        const font = new URL(reference, new URL(path, site));
        if (font.origin !== site.origin) continue;
        assert.ok(font.pathname.startsWith(base), `font is outside the Pages base: ${font.pathname}`);
        const bundled = await stat(new URL(font.pathname.slice(base.length), output));
        assert.ok(bundled.isFile() && bundled.size > 0, `font is empty or missing: ${font.pathname}`);
        localFonts++;
      }
    }
    assert.ok(localFonts > 0, `${file} is missing bundled font references`);
  });
}
