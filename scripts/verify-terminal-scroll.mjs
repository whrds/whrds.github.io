import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const origin = process.env.PREVIEW_URL || 'http://127.0.0.1:4173';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const viewport = '[data-terminal-viewport]';
const errors = [];

async function command(page, value) {
  const input = page.locator('[data-terminal-input]');
  await input.fill(value);
  await input.press('Enter');
}

async function position(page) {
  return page.locator(viewport).evaluate(el => ({
    top: el.scrollTop,
    limit: el.scrollHeight - el.clientHeight,
    pageY: window.scrollY,
  }));
}

async function waitForMovement(page, from, direction) {
  await page.waitForFunction(({ viewport, from, direction }) =>
    (document.querySelector(viewport).scrollTop - from) * direction > 12,
    { viewport, from, direction }, { timeout: 3500 });
}

async function swipeUp(page) {
  const box = await page.locator(viewport).boundingBox();
  const x = Math.round(box.x + box.width / 2);
  const y = Math.round(box.y + box.height * .72);
  const distance = Math.min(100, box.height * .42);
  const session = await page.context().newCDPSession(page);
  try {
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let step = 1; step <= 8; step++) {
      await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - distance * step / 8 }] });
      await page.waitForTimeout(20);
    }
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } finally {
    await session.detach();
  }
}

async function checkTerminal(mobile) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 900 },
    reducedMotion: 'reduce', isMobile: mobile, hasTouch: mobile,
  });
  page.setDefaultTimeout(7000);
  page.on('pageerror', error => errors.push(error.message));
  try {
    const home = origin + (mobile ? '/en/' : '/ko/');
    await page.goto(home);
    const terminal = page.locator('[data-terminal]');
    const gui = page.locator('#gui');
    const checkMode = async (showGui) => {
      await gui.waitFor({ state: showGui ? 'visible' : 'hidden' });
      await terminal.waitFor({ state: showGui ? 'hidden' : 'visible' });
    };
    await checkMode(false);
    const log = page.locator('[data-terminal-log]');
    assert.equal((await log.textContent()).trim(), '', 'fresh terminal has no command history');
    const index = JSON.parse(await page.locator('[data-terminal-index]').textContent());
    const entry = index[0];
    assert.ok(entry, 'one real post is available');

    const input = page.locator('[data-terminal-input]');
    const complete = page.locator('[data-terminal-complete]');
    await input.fill('hos');
    await complete.click();
    assert.equal((await input.inputValue()).trimEnd(), 'hostname');
    await input.fill('cd ~/');
    if (mobile) await complete.click();
    else await input.press('Tab');
    const choices = page.locator('[data-terminal-suggestions] button');
    await choices.first().waitFor();
    assert.ok(await choices.count() > 1, 'directory completion offers several choices');
    await choices.first().click();
    const path = (await input.inputValue()).trimEnd().replace(/\/$/u, '');
    assert.ok(index.some(post => path === 'cd ~/' + post.dir), 'choice fills a real directory');
    assert.equal(await log.locator('.terminal-command').count(), 0, 'completion never runs a command');

    await command(page, 'help');
    await log.locator('.terminal-help').waitFor();
    await command(page, 'id -u');
    assert.equal(await log.locator('.terminal-result').last().textContent(), '1000');
    await command(page, 'fortune');
    assert.ok((await log.locator(':scope > :last-child').textContent()).trim().length > 10);
    assert.equal(await log.locator('.terminal-error').count(), 0, 'both commands succeed');
    await command(page, `cat ~/${entry.dir}/${entry.slug}.md`);
    await log.locator('.terminal-body').waitFor({ state: 'attached' });
    assert.equal(await log.locator('.terminal-article-title').textContent(), entry.title);
    await command(page, 'echo scroll-test');
    assert.equal(await log.locator('.terminal-result').last().textContent(), 'scroll-test');
    const area = page.locator(viewport);
    await area.scrollIntoViewIfNeeded();
    const pos = await position(page);
    assert.ok(pos.limit > 200, 'real output overflows the terminal viewport');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'page fits viewport');

    // Start inside the transcript so a single gesture cannot reach either boundary.
    await area.evaluate(el => { el.scrollTop = Math.floor((el.scrollHeight - el.clientHeight) / 2); });
    const middle = await position(page);
    if (mobile) {
      await swipeUp(page);
    } else {
      await area.hover();
      await page.mouse.wheel(0, 105);
    }
    await waitForMovement(page, middle.top, 1);
    assert.ok(Math.abs((await position(page)).pageY - middle.pageY) < 3, 'gesture scrolls only the transcript');

    if (!mobile) {
      await input.focus();
      let start = await position(page);
      await input.press('PageUp');
      await waitForMovement(page, start.top, -1);
      assert.ok(Math.abs((await position(page)).pageY - start.pageY) < 3);
      start = await position(page);
      await input.press('PageDown');
      await waitForMovement(page, start.top, 1);
      assert.ok(Math.abs((await position(page)).pageY - start.pageY) < 3);

    }
    await area.evaluate(el => { el.scrollTop = el.scrollHeight; });
    const boundary = await position(page);
    assert.ok(Math.abs(boundary.top - boundary.limit) < 2);
    if (mobile) {
      await swipeUp(page);
    } else {
      await area.hover();
      await page.mouse.wheel(0, 750);
    }
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    assert.equal(new URL(page.url()).hash, '', 'scrolling to the boundary does not navigate');
    await checkMode(false);

    const browse = page.locator('.terminal-scroll');
    await command(page, 'gui');
    await checkMode(false);
    assert.ok(await browse.evaluate(link => link === document.activeElement), 'gui focuses the switch without opening it');
    const transcript = await log.textContent();
    if (mobile) await browse.tap();
    else await browse.click();
    await checkMode(true);
    assert.equal(new URL(page.url()).hash, '#gui');
    const returnLink = page.locator('a[href="#terminal"]:visible').first();
    if (mobile) await returnLink.tap();
    else await returnLink.click();
    await checkMode(false);
    assert.equal(new URL(page.url()).hash, '#terminal');
    assert.equal(await log.textContent(), transcript, 'returning from GUI preserves the transcript');
    await page.goBack();
    await checkMode(true);
    assert.equal(new URL(page.url()).hash, '#gui');
    await page.goForward();
    await checkMode(false);
    assert.equal(new URL(page.url()).hash, '#terminal');
    assert.equal(await log.textContent(), transcript, 'browser history preserves the transcript');
    await command(page, 'clear');
    assert.equal((await log.textContent()).trim(), '');
    assert.equal((await position(page)).top, 0);
    for (const hash of ['#gui', '#notes']) {
      await page.goto('about:blank');
      await page.goto(home + hash);
      await checkMode(true);
      assert.equal(new URL(page.url()).hash, hash, 'direct link retains its destination');
    }
  } finally {
    await page.close();
  }
}

try {
  await checkTerminal(false);
  await checkTerminal(true);
  assert.deepEqual(errors, []);
  console.log('Terminal scroll checks passed on desktop (KO) and touch mobile (EN).');
} finally {
  await browser.close();
}
