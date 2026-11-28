import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const rootDir = path.resolve(import.meta.dirname, '..');
const htmlPath = path.join(rootDir, 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');

function extractPortfolioLogic() {
  const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(scriptMatch, 'index.html must contain an inline <script> block');

  // Strip DOM bindings at the bottom so pure data & functions can run in Node VM
  const scriptBody = scriptMatch[1].replace(/\/\/ Event bindings[\s\S]*$/, '');
  const sandbox = {
    exports: {},
    document: { getElementById: () => ({ innerHTML: '', addEventListener: () => {} }), querySelectorAll: () => [] }
  };
  vm.createContext(sandbox);
  vm.runInContext(
    `${scriptBody}\nexports.PROJECTS = PROJECTS;\nexports.STATUS_META = STATUS_META;\nexports.escapeHtml = escapeHtml;\nexports.formatDateRange = formatDateRange;\nexports.sortProjects = sortProjects;\nexports.filterProjects = filterProjects;`,
    sandbox
  );
  return sandbox.exports;
}

const { PROJECTS, STATUS_META, escapeHtml, formatDateRange, sortProjects, filterProjects } = extractPortfolioLogic();

test('index.html is a single self-contained HTML file with responsive mobile CSS', () => {
  assert.match(html, /<!DOCTYPE html>/i);
  assert.match(html, /https:\/\/t\.me\/guru_niki/);
  assert.match(html, /@media \(max-width:\s*680px\)/);
  assert.match(html, /@media \(max-width:\s*480px\)/);
  assert.match(html, /overflow-x:\s*clip/);
  assert.doesNotMatch(html, /<script[^>]+src=/i);
  assert.doesNotMatch(html, /<link[^>]+rel="stylesheet"[^>]+href="(?!https:\/\/fonts\.googleapis\.com)/i);
});

test('all 50 curated projects have valid metadata, unique IDs/titles, and valid date ranges', () => {
  assert.equal(PROJECTS.length, 50);
  const ids = new Set();
  const titles = new Set();
  const isoRegex = /^\d{4}-\d{2}-\d{2}$/;

  for (const p of PROJECTS) {
    assert.ok(p.id && !ids.has(p.id), `Duplicate or empty id: ${p.id}`);
    assert.ok(p.title && !titles.has(p.title), `Duplicate or empty title: ${p.title}`);
    ids.add(p.id);
    titles.add(p.title);

    assert.ok(STATUS_META[p.status], `Invalid status "${p.status}" on ${p.id}`);
    assert.ok(p.statusText.length > 0, `Missing statusText on ${p.id}`);
    assert.ok(p.description.length >= 20, `Description too short on ${p.id}`);
    assert.ok(Array.isArray(p.tags) && p.tags.length > 0, `Missing tags on ${p.id}`);
    assert.ok(Array.isArray(p.stack) && p.stack.length > 0, `Missing stack on ${p.id}`);
    assert.match(p.startDate, isoRegex, `Invalid startDate on ${p.id}`);
    assert.match(p.endDate, isoRegex, `Invalid endDate on ${p.id}`);
    assert.ok(p.startDate <= p.endDate, `startDate > endDate on ${p.id}`);

    if (p.repoUrl) {
      assert.match(p.repoUrl, /^https:\/\/github\.com\/Ainz-Oul-Gown\//, `Unexpected repoUrl on ${p.id}`);
    }
    if (p.demoUrl) {
      assert.match(p.demoUrl, /^https:\/\/ainz-oul-gown\.github\.io\//, `Unexpected demoUrl on ${p.id}`);
    }
    if (p.releaseUrl) {
      assert.match(p.releaseUrl, /^https:\/\/github\.com\/Ainz-Oul-Gown\/[^/]+\/releases/, `Unexpected releaseUrl on ${p.id}`);
    }
  }

  const demoCount = PROJECTS.filter((p) => Boolean(p.demoUrl)).length;
  assert.ok(demoCount >= 13, `Expected at least 13 Live Demo links, got ${demoCount}`);

  const cats = PROJECTS.find((p) => p.id === 'cats-vs-mice');
  assert.ok(cats && cats.openSource && cats.repoUrl && cats.demoUrl, 'Expected cats-vs-mice to have repoUrl and demoUrl');

  const releaseCount = PROJECTS.filter((p) => Boolean(p.releaseUrl)).length;
  assert.ok(releaseCount >= 2, `Expected at least 2 Release links, got ${releaseCount}`);

  const expectedOpenIds = [
    'jarvis', 'local-dream-web-ui', 'hunter4bug', 'hton-novel', 'v-bank',
    'loyalty-tg-bot', 'tg-qr-experiment', 'antimat-bot', 'bot-telegram-admin',
    'load-test-py', 'konkurs-auth-api', 'bitget-api-proxy', 'proreg', 'registr'
  ];
  for (const openId of expectedOpenIds) {
    const item = PROJECTS.find((p) => p.id === openId);
    assert.ok(item && item.openSource && item.repoUrl, `Expected ${openId} to be open-source with repoUrl`);
  }
});

test('excluded projects are not present in PROJECTS', () => {
  const fullText = JSON.stringify(PROJECTS);
  const forbidden = [
    'Orifice Dynamics',
    'intelligent-salk',
    'DemoExam',
    'Kvalification',
    'ConsoleApp22',
    '7263379',
    'For_Irinka',
    'serega-press-f',
    'Сайт распределения',
    'Ainz-Oul-Gown/ai"'
  ];
  for (const item of forbidden) {
    assert.equal(fullText.includes(item), false, `Forbidden project found: ${item}`);
  }
});

test('escapeHtml escapes HTML special characters and formatDateRange formats dates', () => {
  assert.equal(escapeHtml('<script>"test"&\'</script>'), '&lt;script&gt;&quot;test&quot;&amp;&#39;&lt;/script&gt;');
  assert.equal(formatDateRange('2024-02-24', '2026-11-01'), '24.02.2024 — 01.11.2026');
  assert.equal(formatDateRange('2023-03-19', '2023-03-19'), '19.03.2023');
});

test('sortProjects sorts by endDate, startDate, featured, and title', () => {
  const byEndDesc = sortProjects(PROJECTS, 'end_desc');
  assert.ok(byEndDesc[0].endDate >= byEndDesc[byEndDesc.length - 1].endDate);

  const byStartAsc = sortProjects(PROJECTS, 'start_asc');
  assert.equal(byStartAsc[0].id, 'my-first-game');

  const byTitle = sortProjects(PROJECTS, 'title_asc');
  assert.ok(byTitle[0].title.localeCompare(byTitle[1].title, 'ru') <= 0);
});

test('filterProjects filters by status, tag, stackTag, and search query', () => {
  const onlyFeatured = filterProjects(PROJECTS, { query: '', status: 'featured', tag: 'all', stackTag: null });
  assert.ok(onlyFeatured.length > 0 && onlyFeatured.every((p) => p.featured));

  const onlyWebRTC = filterProjects(PROJECTS, { query: '', status: 'all', tag: 'all', stackTag: 'WebRTC DataChannel' });
  assert.equal(onlyWebRTC.length, 1);
  assert.equal(onlyWebRTC[0].id, 'cs-offline');

  const searchHton = filterProjects(PROJECTS, { query: 'хтонь', status: 'all', tag: 'all', stackTag: null });
  assert.equal(searchHton.length, 1);
  assert.equal(searchHton[0].id, 'hton-novel');
});
