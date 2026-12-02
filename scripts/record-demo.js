#!/usr/bin/env node
// BooRoute demo video recorder (Kiroween 2026)
// Follows docs/demo-video-script.md shot list. Records the LIVE site (BASE_URL),
// produces 3 page videos (desktop segments 0:00-2:33, mobile 2:35-2:55, landing close),
// burns captions as in-page DOM overlays (rendered by Chrome fonts, captured in video),
// concatenates into demo-video.mp4 (target ~2:45, max 3:00).
// Env: BASE_URL, OUTDIR, FFMPEG, CHROME_PATH, HEADLESS(=1 default), MAX_SECONDS(=178), SKIP_GITHUB
const { chromium } = (() => { try { return require('playwright'); } catch (e) { return require('playwright-core'); } })();
const fs = require('fs');
const path = require('path');

const BASE = (process.env.BASE_URL || 'https://trick-or-treat-route-planner.vercel.app').replace(/\/+$/, '');
const OUTDIR = process.env.OUTDIR || process.cwd();
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const HEADLESS = process.env.HEADLESS !== '0';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (s) => console.log('[record] ' + s);

const REPO = 'https://github.com/lxh888668/trick-or-treat-route-planner';

// ---------- caption overlay (in-page, recorded by the video) ----------
async function setCaption(page, text) {
  await page.evaluate((t) => {
    let cap = document.getElementById('demo-caption');
    if (!cap) {
      cap = document.createElement('div');
      cap.id = 'demo-caption';
      cap.style.cssText = 'position:fixed;left:0;right:0;bottom:20px;display:flex;justify-content:center;z-index:2147483647;pointer-events:none;';
      const inner = document.createElement('div');
      inner.id = 'demo-caption-inner';
      inner.style.cssText = 'background:rgba(10,7,22,0.78);color:#fff;padding:12px 26px;border-radius:14px;font:600 24px/1.4 system-ui,-apple-system,Segoe UI,sans-serif;max-width:86%;text-align:center;box-shadow:0 4px 22px rgba(0,0,0,0.35);';
      cap.appendChild(inner);
      document.body.appendChild(cap);
    }
    cap.firstChild.textContent = t || '';
    cap.style.display = t ? 'flex' : 'none';
  }, text || '').catch(() => log('caption inject skipped'));
}

// ---------- generic helpers ----------
async function smoothScrollRail(page, top, durationMs) {
  await page.evaluate(([top, dur]) => {
    const rail = document.querySelector('div.scroll-thin.order-2');
    if (!rail) return;
    const from = rail.scrollTop;
    const t0 = performance.now();
    return new Promise((resolve) => {
      const step = (now) => {
        const k = Math.min(1, (now - t0) / dur);
        rail.scrollTop = from + (top - from) * (0.5 - 0.5 * Math.cos(Math.PI * k));
        if (k < 1) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });
  }, [top, durationMs]);
}

async function scrollToCard(page, titleText) {
  await page.evaluate((title) => {
    const rail = document.querySelector('div.scroll-thin.order-2');
    if (!rail) return;
    const els = Array.from(rail.querySelectorAll('h3'));
    const h = els.find((e) => e.textContent.includes(title));
    const card = h ? h.closest('section') : null;
    if (card) {
      const railRect = rail.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      const target = rail.scrollTop + (cardRect.top - railRect.top) - 14;
      rail.scrollTo({ top: target, behavior: 'smooth' });
    }
  }, titleText);
}

async function hoverText(page, text, settleMs = 1600) {
  try {
    const el = page.locator('span:has-text("' + text + '")').first();
    await el.hover({ timeout: 4000 });
  } catch (e) { log('hover miss: ' + text); }
  await sleep(settleMs);
}

async function gotoRetry(page, url, tries = 3) {
  for (let i = 1; i <= tries; i++) {
    try { await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }); return true; }
    catch (e) { log('goto retry ' + i + '/' + tries + ' failed: ' + url); await sleep(3000); }
  }
  return false;
}

function runFfmpeg(args) {
  const { execFileSync } = require('child_process');
  execFileSync(FFMPEG, args, { cwd: OUTDIR, stdio: ['ignore', 'ignore', 'pipe'] });
}

function durationOf(file) {
  const { execFileSync } = require('child_process');
  try {
    execFileSync(FFMPEG, ['-hide_banner', '-i', file], { cwd: OUTDIR, stdio: ['ignore', 'ignore', 'pipe'] });
    return null;
  } catch (e) {
    const s = e.stderr ? e.stderr.toString() : '';
    const m = s.match(/Duration:\s*(\d+):(\d+):(\d+\.\d+)/);
    if (m) return (+m[1]) * 3600 + (+m[2]) * 60 + parseFloat(m[3]);
    return null;
  }
}

const numbers = (p) => p ? {
  doors: p.totals.stops,
  km: (p.totals.distanceM / 1000).toFixed(1),
  safety: Math.round(p.totals.safety),
  candy: Math.round(p.totals.candy),
} : null;

// ---------- video 1: desktop segments s1-s7 ----------
async function recordDesktop(browser) {
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir: OUTDIR, size: { width: 1440, height: 900 } },
  });
  const page = await ctx.newPage();
  const video = page.video();

  // capture /api/generate responses for real numbers in captions
  let planDefault = null;
  let planRegen = null;
  page.on('response', async (resp) => {
    if (resp.url().includes('/api/generate') && resp.status() === 200) {
      try {
        const d = await resp.json();
        if (d && d.plan) { if (!planDefault) planDefault = d.plan; else planRegen = d.plan; }
      } catch (e) {}
    }
  });

  log('desktop: goto /planner');
  await page.goto(BASE + '/planner', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForSelector('text=Tonight\'s plan', { timeout: 90000 });
  await sleep(2000);

  // s1 (0:00-0:15) Hook - default route, slight slow zoom
  await setCaption(page, 'Every Halloween, the same argument: which street first?');
  await page.evaluate(() => {
    const main = document.querySelector('main');
    if (main) {
      main.style.transition = 'transform 11s ease-in-out';
      main.style.transformOrigin = '42% 40%';
      main.style.transform = 'scale(1.05)';
    }
  });
  await sleep(11500);
  await page.evaluate(() => {
    const main = document.querySelector('main');
    if (main) { main.style.transition = 'transform 0.5s'; main.style.transform = 'scale(1)'; }
  });
  await sleep(600);

  // s2 (0:15-0:40) The plan appears - scroll left rail once
  const d = numbers(planDefault);
  await setCaption(page, d ? (d.doors + ' doors · ' + d.km + ' km · safety ' + d.safety + ' · ~' + d.candy + ' candies') : 'Doors · km · safety · candies — all computed');
  await smoothScrollRail(page, 620, 5000);
  await sleep(4000);
  await smoothScrollRail(page, 0, 3200);
  await sleep(2800);

  // s3 (0:40-1:05) Safety you can argue with - Why this score, hover rows
  await setCaption(page, '6 factors · weakest link counts');
  await scrollToCard(page, 'Why this score');
  await sleep(1500);
  await hoverText(page, 'Sidewalk', 1900);
  await hoverText(page, 'Traffic', 1900);
  await sleep(2600);

  // s4 (1:05-1:25) Change the night - 90m + Max candy + Generate
  await setCaption(page, 'Change the budget and priority — it re-plans');
  await smoothScrollRail(page, 0, 2500);
  await sleep(700);
  await page.click('button:has-text("90m")', { timeout: 8000 });
  await sleep(900);
  await page.click('button:has-text("Max candy")', { timeout: 8000 });
  await sleep(1000);
  await page.click('button:has-text("Generate route")', { timeout: 8000 });
  await sleep(1500);
  try { await page.waitForSelector('text=Re-routing the candy trail', { state: 'detached', timeout: 45000 }); }
  catch (e) { log('generate overlay wait timed out (continuing)'); }
  const r = numbers(planRegen);
  await setCaption(page, r ? (r.doors + ' doors · max candy · still budget-safe') : 'Max candy · still budget-safe');
  await sleep(9000);

  // s5 (1:25-1:45) Candy + crowd
  await setCaption(page, 'Range, not a promise · crowd is simulated');
  await scrollToCard(page, 'Candy forecast');
  await sleep(4500);
  await scrollToCard(page, 'Crowd radar');
  await sleep(1300);
  await hoverText(page, 'simulated', 2200);
  await hoverText(page, 'Packed', 2200);
  await sleep(3500);

  // s6 (1:45-2:05) Share - modal, copy, open shared view
  await setCaption(page, 'One link · same doors · no login');
  await page.click('button:has-text("Share route")', { timeout: 8000 });
  await page.waitForSelector('#share-link', { timeout: 10000 });
  await sleep(1800);
  let shareUrl = '';
  try { shareUrl = await page.inputValue('#share-link'); } catch (e) { log('share url read failed'); }
  await page.click('button:has-text("Copy link")', { timeout: 8000 });
  await sleep(2200);
  await page.keyboard.press('Escape');
  await sleep(700);
  if (shareUrl) {
    await page.goto(shareUrl, { waitUntil: 'domcontentloaded', timeout: 90000 });
    await page.waitForSelector('h1:has-text("Someone saved you a candy route")', { timeout: 60000 });
    await setCaption(page, 'One link · same doors · no login');
    await sleep(2500);
    await smoothScrollRail(page, 400, 2500).catch(() => {});
    await sleep(1800);
  } else {
    log('WARN: no share url; holding planner view');
    await sleep(8000);
  }

  // s7 (2:05-2:35) Built with Kiro - repo, .kiro tree, MCP server file
  if (process.env.SKIP_GITHUB === '1') {
    await setCaption(page, 'Specs → code · MCP reads the real dataset');
    await sleep(22000);
  } else if (!(await gotoRetry(page, REPO))) {
    throw new Error('github repo unreachable');
  } else {
    await setCaption(page, 'Specs → code · MCP reads the real dataset');
    await sleep(7000);
    if (await gotoRetry(page, REPO + '/tree/main/.kiro')) {
      await setCaption(page, 'Specs → code · MCP reads the real dataset');
      await sleep(7000);
    }
    if (await gotoRetry(page, REPO + '/blob/main/tools/mcp-candy-server.mjs')) {
      await setCaption(page, 'Specs → code · MCP reads the real dataset');
      await sleep(8000);
    }
  }

  await ctx.close();
  const raw = await video.path();
  const target = path.join(OUTDIR, 'video1-desktop.webm');
  fs.renameSync(path.resolve(raw), target);
  log('video1 saved: ' + target);
  return { file: 'video1-desktop.webm', planDefault: numbers(planDefault), planRegen: numbers(planRegen) };
}

// ---------- video 2: mobile segment s8 ----------
async function recordMobile(browser) {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    recordVideo: { dir: OUTDIR, size: { width: 390, height: 844 } },
  });
  const page = await ctx.newPage();
  const video = page.video();
  log('mobile: goto /planner');
  await page.goto(BASE + '/planner', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForSelector('text=Tonight\'s plan', { timeout: 90000 });
  await sleep(3500);
  await setCaption(page, 'Map first · one-thumb actions');
  // tap a pin (SVG door pins are g.cursor-pointer)
  try {
    await page.locator('g.cursor-pointer').nth(2).tap({ timeout: 6000 });
    await sleep(2500);
  } catch (e) {
    log('pin tap failed, using door card');
    await page.locator('section:has-text("Door by door") button').first().tap({ timeout: 6000 }).catch(() => {});
    await sleep(2000);
  }
  // scroll to door list and tap a door card
  try {
    await page.evaluate(() => window.scrollBy({ top: 520, behavior: 'smooth' }));
    await sleep(1200);
    await page.locator('section:has-text("Door by door") button').nth(1).tap({ timeout: 6000 });
    await sleep(2500);
  } catch (e) { log('door card tap failed'); }
  await sleep(2500);
  await ctx.close();
  const raw = await video.path();
  const target = path.join(OUTDIR, 'video2-mobile.webm');
  fs.renameSync(path.resolve(raw), target);
  log('video2 saved: ' + target);
  return { file: 'video2-mobile.webm' };
}

// ---------- video 3: landing close ----------
async function recordLanding(browser) {
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir: OUTDIR, size: { width: 1440, height: 900 } },
  });
  const page = await ctx.newPage();
  const video = page.video();
  log('landing: goto /');
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForSelector('text=Plan the perfect', { timeout: 60000 });
  await setCaption(page, 'BooRoute — plan the run, get home safe.');
  await sleep(4500);
  await ctx.close();
  const raw = await video.path();
  const target = path.join(OUTDIR, 'video3-landing.webm');
  fs.renameSync(path.resolve(raw), target);
  log('video3 saved: ' + target);
  return { file: 'video3-landing.webm' };
}

// ---------- ffmpeg assembly (scale/pad/encode + concat) ----------
async function assemble(v1, v2, v3) {
  log('assembling final mp4...');
  const MAX_SECONDS = parseFloat(process.env.MAX_SECONDS || '178');
  const enc = ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', '-an'];
  runFfmpeg(['-y', '-i', v1.file, '-vf', 'fps=30,scale=1440:900', ...enc, 'seg1.mp4']);
  log('seg1.mp4 done  duration=' + durationOf('seg1.mp4'));
  runFfmpeg(['-y', '-i', v2.file, '-vf', 'fps=30,scale=416:900,pad=1440:900:624:0:black', ...enc, 'seg2.mp4']);
  log('seg2.mp4 done  duration=' + durationOf('seg2.mp4'));
  runFfmpeg(['-y', '-i', v3.file, '-vf', 'fps=30,scale=1440:900', ...enc, 'seg3.mp4']);
  log('seg3.mp4 done  duration=' + durationOf('seg3.mp4'));
  fs.writeFileSync(path.join(OUTDIR, 'concat.txt'), ["file 'seg1.mp4'", "file 'seg2.mp4'", "file 'seg3.mp4'"].join('\n'), 'utf8');
  runFfmpeg(['-y', '-f', 'concat', '-safe', '0', '-i', 'concat.txt', '-c', 'copy', 'demo-video.mp4']);
  const dur = durationOf('demo-video.mp4');
  const finalPath = path.join(OUTDIR, 'demo-video.mp4');
  log('FINAL: ' + finalPath + '  duration=' + (dur ? dur.toFixed(1) + 's' : 'unknown') + '  size=' + (fs.statSync(finalPath).size / 1048576).toFixed(1) + 'MB');
  if (!dur || dur > MAX_SECONDS) { throw new Error('final duration invalid or over limit: ' + dur + ' (limit ' + MAX_SECONDS + ')'); }
  return { finalPath, dur };
}

(async () => {
  log('BASE=' + BASE + '  OUTDIR=' + OUTDIR + '  FFMPEG=' + FFMPEG);
  const EXEC = process.env.CHROME_PATH || undefined;
  const browser = await chromium.launch({ headless: HEADLESS, ...(EXEC ? { executablePath: EXEC } : {}) });
  try {
    const v1 = await recordDesktop(browser);
    const v2 = await recordMobile(browser);
    const v3 = await recordLanding(browser);
    const res = await assemble(v1, v2, v3);
    console.log('RESULT=OK duration=' + res.dur.toFixed(1) + 's file=' + res.finalPath);
    process.exit(0);
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
