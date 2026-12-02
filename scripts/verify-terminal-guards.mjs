import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = new URL(process.env.PREVIEW_URL || 'http://127.0.0.1:4173');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname), 'use a local preview');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const context = await browser.newContext({ reducedMotion: 'reduce', serviceWorkers: 'block' });
await context.route('**/*', route => new URL(route.request().url()).origin === base.origin
  ? route.continue() : route.abort());
await context.addInitScript(() => {
  window.policyViolations = [];
  document.addEventListener('securitypolicyviolation', event => {
    if (event.disposition === 'enforce') window.policyViolations.push(event.effectiveDirective);
  });
});

async function command(page, value) {
  const input = page.locator('[data-terminal-input]');
  await input.fill(value);
  await input.press('Enter');
}

async function checkHistory(page) {
  const log = page.locator('[data-terminal-log]');
  const lines = Array.from({ length: 102 }, (_, i) => 'echo history-' + String(i + 1).padStart(3, '0'));
  for (const line of lines) await command(page, line);
  await command(page, 'history');
  const history = await log.locator('.terminal-result').last().textContent();
  assert.deepEqual(history.trim().split('\n').map(line => line.replace(/^\s*\d+\s+/u, '')), [...lines.slice(-99), 'history']);
  assert.ok(await log.locator('.terminal-command').count() <= 100);
  await command(page, 'clear');
  assert.equal(await log.textContent(), '');
}

async function checkPostReads(page) {
  const [post] = JSON.parse(await page.locator('[data-terminal-index]').textContent());
  const url = new URL(post.url, base).href;
  const cat = `cat ~/${post.dir}/${post.slug}.md`;
  const log = page.locator('[data-terminal-log]');
  for (const [label, contentType, body] of [
    ['empty', 'text/html', ''],
    ['plain text', 'text/plain', '<p class="prose">ordinary note</p>'],
    ['large', 'text/html', '<p class="prose">' + 'n'.repeat(1024 * 1024 + 1) + '</p>'],
  ]) {
    await command(page, 'clear');
    await page.route(url, route => route.fulfill({ contentType, body }), { times: 1 });
    await command(page, cat);
    await log.locator('.terminal-error').waitFor();
    assert.equal(await log.locator('.terminal-body').count(), 0, label + ' response was rejected');
  }

  // Hold one local response until the reader has cleared the transcript.
  const release = Promise.withResolvers();
  await page.route(url, async route => {
    await release.promise;
    await route.fulfill({ contentType: 'text/html', body: '<p class="prose">Earlier edition</p>' });
  }, { times: 1 });
  await command(page, 'clear');
  const started = page.waitForRequest(url);
  try {
    await command(page, cat);
    await started;
    await command(page, 'clear');
  } finally {
    release.resolve();
    await page.unrouteAll({ behavior: 'wait' });
  }
  assert.equal(await log.textContent(), '');
  await command(page, cat);
  const article = log.locator('.terminal-body');
  await article.waitFor({ state: 'attached' });
  assert.equal(await log.locator('.terminal-article-title').textContent(), post.title);
  assert.ok((await article.textContent()).trim().length > 0);
  assert.doesNotMatch(await log.textContent(), /Earlier edition/u);
}

try {
  for (const lang of ['ko', 'en']) {
    const page = await context.newPage();
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(new URL('/' + lang + '/', base).href, { waitUntil: 'networkidle' });
    const policy = await page.locator('meta[http-equiv="Content-Security-Policy" i]').getAttribute('content');
    assert.match(policy, /(?:^|;)\s*script-src\s/u);
    const previousTheme = await page.locator('html').getAttribute('data-theme');
    await page.locator('[data-theme-toggle]').click();
    assert.notEqual(await page.locator('html').getAttribute('data-theme'), previousTheme);

    const log = page.locator('[data-terminal-log]');
    const phrase = '1 < 2 & <b>label</b>';
    await command(page, 'echo ' + phrase);
    const result = log.locator('.terminal-result').last();
    assert.equal(await result.textContent(), phrase);
    assert.equal(await result.locator('*').count(), 0, 'output is plain text');
    const requests = [];
    const observe = request => requests.push(request.url());
    const home = page.url();
    page.on('request', observe);
    await command(page, 'unlisted-command');
    await log.locator('.terminal-error').waitFor();
    page.off('request', observe);
    assert.deepEqual(requests, []);
    assert.equal(page.url(), home);

    if (lang === 'ko') {
      const input = page.locator('[data-terminal-input]');
      assert.equal(await input.evaluate(el => el.maxLength), 1024);
      const boundary = 'echo ' + 'a'.repeat(1019);
      await input.fill(boundary);
      await input.press('End');
      await page.keyboard.insertText('b');
      assert.equal(await input.inputValue(), boundary);
      await input.press('Enter');
      assert.equal(await result.textContent(), boundary.slice(5));
      await checkHistory(page);
      await checkPostReads(page);
    }
    assert.deepEqual(await page.evaluate(() => window.policyViolations), []);
    assert.deepEqual(errors, []);
    await page.close();
  }
  console.log('Terminal guard checks passed for the local Korean and English pages.');
} finally {
  await browser.close();
}
