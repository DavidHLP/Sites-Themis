import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { test } from 'node:test';

const base = '/Sites-Themis/';
const output = new URL('../dist/', import.meta.url);
const pages = [
  { file: 'index.html', lang: 'zh-CN', other: 'en.html' },
  { file: 'en.html', lang: 'en', other: '' },
];

for (const { file, lang, other } of pages) {
  test(`${file} preserves the localized route and site assets`, async () => {
    const html = await readFile(new URL(file, output), 'utf8');
    assert.match(html, new RegExp(`<html lang="${lang}">`));
    assert.ok(html.includes(`<a href="${base + other}" hreflang=`));
    assert.match(html, /<svg [^>]*class="tm-art"/);
    assert.doesNotMatch(html, /preview-tools|rule-etching/);

    for (const id of ['start', 'workflow', 'rule-flow', 'setup-panel']) {
      assert.ok(html.includes(`id="${id}"`), `missing #${id}`);
    }

    const assets = [...html.matchAll(/(?:src|href)="([^"]+\.(?:css|js|png|txt))"/g)];
    assert.ok(assets.some(([, path]) => path.endsWith('.css')));
    assert.ok(
      /<script\b(?=[^>]*\stype="module")[^>]*\ssrc="[^"]+\.js"[^>]*>/.test(html),
      `${file} is missing its client-side module script`,
    );
    for (const [, path] of assets) {
      assert.ok(path.startsWith(base), `asset is outside the Pages base: ${path}`);
      assert.ok((await stat(new URL(path.slice(base.length), output))).size > 0);
    }
  });
}
