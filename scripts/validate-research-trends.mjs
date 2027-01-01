import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';

const root = path.resolve(import.meta.dirname, '..');
const languages = ['ko', 'en'];
const category = 'Research Trends';
const slugPattern = /^research-trends-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const read = file => fs.readFile(path.join(root, file), 'utf8');
const isDate = value => typeof value === 'string' && datePattern.test(value) &&
  !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
const groups = new Map();
const ids = new Map();

for (const lang of languages) {
  for (const filename of await fs.readdir(path.join(root, 'content', lang))) {
    if (!filename.endsWith('.md')) continue;
    const slug = filename.slice(0, -3);
    const { data, content } = matter(await read(`content/${lang}/${filename}`));
    if (data.category !== category && !slug.startsWith('research-trends-')) continue;
    const loc = `${lang}/${filename}`;
    assert.equal(data.category, category, loc);
    assert.match(slug, slugPattern, loc);
    assert.equal(data.translation_key, slug, loc);
    assert.ok(!data.page && typeof data.title === 'string' && typeof data.description === 'string' && data.title.trim() && data.description.trim(), loc);
    assert.ok(isDate(data.date) && isDate(data.research_verified_on) && isDate(data.research_source_date), loc);
    assert.ok(data.research_source_date <= data.research_verified_on && data.research_verified_on <= data.date, loc);
    assert.ok(['paper', 'report', 'weekly'].includes(data.research_kind), loc);
    assert.ok(typeof data.research_id === 'string' && data.research_id === data.research_id.trim().toLowerCase() && data.research_id.length > 0, loc);
    const sources = data.research_sources;
    assert.ok(Array.isArray(sources) && sources.length > 0 && new Set(sources).size === sources.length, loc);
    for (const source of sources) {
      const url = new URL(source);
      assert.equal(url.protocol, 'https:', loc);
      assert.ok(url.hostname && !url.username && !url.password, loc);
      assert.ok(content.includes(source), `${loc} missing source link: ${source}`);
    }
    assert.doesNotMatch(content, /<Cite\b|<MemoryCite\b|turn\d+(?:search|view|academia)\d+/, loc);
    const existing = ids.get(data.research_id);
    assert.ok(!existing || existing === slug, `Duplicate research ID: ${data.research_id}`);
    ids.set(data.research_id, slug);
    const group = groups.get(slug) || new Map();
    group.set(lang, data);
    groups.set(slug, group);
  }
}
assert.ok(groups.size > 0, 'Research Trends needs at least one bilingual post');
const sitemap = await read('docs/sitemap.xml');
for (const [slug, group] of groups) {
  assert.equal(group.size, 2, `Missing translation: ${slug}`);
  const [ko, en] = languages.map(lang => group.get(lang));
  for (const key of ['date','research_kind','research_id','research_source_date','research_verified_on','research_sources']) {
    assert.deepEqual(ko[key], en[key], `${slug}: inconsistent ${key}`);
  }
  for (const lang of languages) {
    const other = lang === 'ko' ? 'en' : 'ko';
    const route = `/${lang}/posts/${slug}/`;
    const article = await read(`docs${route}index.html`);
    assert.ok(article.includes(`/${other}/posts/${slug}/`), `Missing alternate language: ${route}`);
    const categoryPage = await read(`docs/${lang}/categories/research-trends/index.html`);
    const home = await read(`docs/${lang}/index.html`);
    const categoryIndex = await read(`docs/${lang}/categories/index.html`);
    const feed = await read(`docs/${lang}/feed.xml`);
    for (const page of [categoryPage, home, feed, sitemap]) assert.ok(page.includes(route), `Missing route: ${route}`);
    assert.ok(categoryIndex.includes(`/${lang}/categories/research-trends/`));
    assert.ok(home.includes('"dir":"research-trends"'), 'Missing terminal category');
  }
}
console.log(`Verified ${groups.size} bilingual research post(s), source metadata, category routes, RSS, sitemap and terminal navigation.`);
