import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import Module, { createRequire } from 'node:module';
import ts from 'typescript';
import { segmentDestination, validateRedirectSources } from './normalize-static-export.mjs';

const root = process.cwd();
assert.equal(segmentDestination('tools/word-counter/__next.tools/word-counter/__PAGE__.txt'), 'tools/word-counter/__next.tools.word-counter.__PAGE__.txt');
assert.equal(segmentDestination('tools\\__next.tools\\__PAGE__.txt'), 'tools/__next.tools.__PAGE__.txt');
assert.equal(segmentDestination('tools/__next._tree.txt'), null);
const require = createRequire(import.meta.url);
const cache = new Map();
function load(file) {
  if (cache.has(file)) return cache.get(file).exports;
  const mod = new Module(file);
  cache.set(file, mod);
  mod.filename = file;
  mod.paths = Module._nodeModulePaths(path.dirname(file));
  const nativeRequire = createRequire(file);
  mod.require = (id) => {
    if (!id.startsWith('@/') && !id.startsWith('.')) return nativeRequire(id);
    const base = id.startsWith('@/') ? path.resolve(root, 'src', id.slice(2)) : path.resolve(path.dirname(file), id);
    const target = [base, `${base}.ts`, `${base}.tsx`, path.join(base, 'index.ts'), path.join(base, 'index.tsx')].find(candidate => fs.existsSync(candidate) && fs.statSync(candidate).isFile());
    return target && /\.tsx?$/.test(target) ? load(target) : nativeRequire(id);
  };
  mod._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2022 } }).outputText, file);
  return mod.exports;
}
const { PUBLIC_TOOLS, isAdSenseEligiblePath } = load(path.join(root, 'src/lib/tools.ts'));
const { TOOL_ALIASES, PAUSED_TOOL_PATHS, WITHHELD_TOOL_PATHS, CHANGING_RULES_NOINDEX_PATHS, canonicalToolPath } = load(path.join(root, 'src/lib/tool-routes.ts'));
const { buildPageMetadata } = load(path.join(root, 'src/lib/seo.ts'));
const {
  englishPagePath, languageAlternates, legacyEnglishPath, locales, localizedLocation, localizedPath, pageIds,
} = load(path.join(root, 'src/lib/localized-routes.ts'));
const { NEW_DEV_TOOLS, NEW_PDF_TOOLS } = load(path.join(root, 'src/lib/new-tool-catalog.ts'));
const { isPdfRoute, pdfStandaloneCopy } = load(path.join(root, 'src/lib/localized-pdf-routes.ts'));
const { developerImageRouteCopy, developerRouteCopy, isDeveloperRoute } = load(path.join(root, 'src/lib/localized-developer-routes.ts'));
const { financeRoutes, isFinanceRoute } = load(path.join(root, 'src/lib/localized-finance-routes.ts'));
const { navigationText, pageCopy } = load(path.join(root, 'src/lib/localized-copy.ts'));
const { WORKBENCH_GUIDES } = load(path.join(root, 'src/lib/tool-workbench-guides.ts'));
const redirectContents = fs.readFileSync('public/_redirects', 'utf8');
validateRedirectSources(redirectContents, 'public/_redirects');
assert.doesNotThrow(() => validateRedirectSources('/legacy https://toolioz.com/new 301', '_redirects'));
assert.throws(
  () => validateRedirectSources('# host redirect\nhttps://www.toolioz.com/* https://toolioz.com/:splat 301', '_redirects'),
  /_redirects:2 Cloudflare redirect sources must be relative paths/,
);
const redirects = new Map(redirectContents.split(/\r?\n/).filter(line => line.trim() && !line.trim().startsWith('#')).map(line => { const [from, to, code] = line.trim().split(/\s+/); return [from, { to, code }]; }));
for (const slug of [...NEW_PDF_TOOLS.map((tool) => tool.slug), ...Object.keys(pdfStandaloneCopy)]) {
  assert(pageIds.includes(slug), `PDF tool missing from localization registry: ${slug}`);
  assert.deepEqual(redirects.get(legacyEnglishPath(slug)), { to: localizedPath('en', slug), code: '301' });
}
const canonicalDeveloperTools = NEW_DEV_TOOLS.filter((tool) => !TOOL_ALIASES[tool.path]);
assert.deepEqual(new Set(Object.keys(developerRouteCopy)), new Set(canonicalDeveloperTools.map((tool) => tool.slug)));
for (const { slug, mode } of canonicalDeveloperTools) {
  assert.deepEqual(redirects.get(legacyEnglishPath(slug)), { to: localizedPath('en', slug), code: '301' });
  const guide = WORKBENCH_GUIDES[mode];
  for (const locale of Object.keys(locales).filter((locale) => locale !== 'en')) {
    for (const message of [...guide.steps, guide.example, guide.limitation]) {
      assert.notEqual(navigationText(locale, message), message, `Missing ${locale} guide copy for ${slug}: ${message}`);
    }
  }
}
const paths = new Set(PUBLIC_TOOLS.map(tool => tool.href));
for (const page of Object.keys(financeRoutes)) {
  assert.deepEqual(redirects.get(legacyEnglishPath(page)), { to: localizedPath('en', page), code: '301' });
}
assert.equal(paths.size, PUBLIC_TOOLS.length, 'Duplicate tool URLs');
assert.equal(new Set(PUBLIC_TOOLS.map(tool => tool.id)).size, PUBLIC_TOOLS.length, 'Duplicate IDs');
for (const [from, to] of Object.entries(TOOL_ALIASES)) {
  if (CHANGING_RULES_NOINDEX_PATHS?.has(to)) {
    assert(!paths.has(from), `Alias still listed: ${from}`);
    assert(!TOOL_ALIASES[to], `Redirect chain: ${from}`);
    assert.deepEqual(redirects.get(from), { to: englishPagePath(to), code: '301' });
    assert.equal(canonicalToolPath(`${from}/`), to);
    continue;
  }
  assert(paths.has(to), `Missing canonical target ${to}`);
  assert(!paths.has(from), `Alias still listed: ${from}`);
  assert(!TOOL_ALIASES[to], `Redirect chain: ${from}`);
  assert.deepEqual(redirects.get(from), { to: englishPagePath(to), code: '301' });
  assert.equal(buildPageMetadata({ title: 'Example | Toolioz', description: 'Example', path: from }).alternates.canonical, `https://toolioz.com${englishPagePath(to)}`);
  assert.equal(canonicalToolPath(`${from}/`), to);
}
for (const url of ['/finance/lumpsum-calculator', '/finance/fd-calculator', '/finance/car-loan', '/finance/retirement-corpus', '/finance/percentage-change-calculator', '/pdftools/split-pdf', '/pdftools/pdf-to-image', '/design/background-remover', '/devtools/html-encoder-decoder', '/devtools/slug-generator', '/devtools/chmod-calculator', '/devtools/color-contrast-checker', '/devtools/csv-json-converter']) {
  assert(paths.has(url), `Distinct tool missing: ${url}`);
  const localized = englishPagePath(url);
  if (localized === url) assert(!redirects.has(url), `Distinct tool redirected: ${url}`);
  else assert.deepEqual(redirects.get(url), { to: localized, code: '301' });
}
for (const url of ['/finance/grade-percentage-calculator', '/finance/win-percentage-calculator', '/finance/weight-loss-percentage-calculator', '/finance/body-fat-percentage-calculator', '/finance/average-percentage-calculator']) {
  assert(!paths.has(url), `Duplicate percentage variant still listed: ${url}`);
}
for (const url of [...PAUSED_TOOL_PATHS, ...WITHHELD_TOOL_PATHS, ...(CHANGING_RULES_NOINDEX_PATHS ?? [])]) {
  assert(!paths.has(url));
  assert.equal(buildPageMetadata({ title: 'Paused', description: 'Paused', path: url }).robots.index, false);
  assert.equal(isAdSenseEligiblePath(url), false);
}
assert.equal(isAdSenseEligiblePath('/tools/word-counter'), false);
assert.equal(isAdSenseEligiblePath('/devtools/json-schema-validator'), false);
const { minify } = require('terser');
const source = 'const text = "/* keep */ https://example.com/a = b"; function test() { return\n{ value: 1 }; }';
const result = await minify(source, { compress: false, mangle: false });
assert(result.code.includes('/* keep */ https://example.com/a = b'));
assert.match(result.code, /return;/, 'Automatic semicolon insertion must be preserved');
await assert.rejects(minify('const = broken'));
const students = load(path.join(root, 'src/lib/students.ts'));
assert.deepEqual(students.creditWeightedGpa([{ credits: 3, points: 4 }, { credits: 1, points: 2 }], 4), { gpa: 3.5, credits: 4, qualityPoints: 14 });
assert.equal(students.creditWeightedGpa([{ credits: 3, points: 5 }], 4), null);
assert.equal(students.creditWeightedGpa([{ credits: 3, points: 0 }], 4).gpa, 0);
assert.equal(students.finalGrade(82, 85, 25).required, 94);
assert.equal(students.finalGrade(80, 90, 30).required, 113.34);
assert.equal(students.finalGrade(80, 90, 30).reachable, false);
assert.equal(students.finalGrade(99, 75, 10).required, 0);
assert.equal(students.finalGrade(80, 95, 0), null);
assert.deepEqual(students.attendancePlan(28, 40, 20, 75), { current: 70, required: 17, canMiss: 3, bestPossible: 80, catchUp: 8 });
assert.equal(students.attendancePlan(39, 40, 20, 100).canMiss, null);
assert.equal(students.attendancePlan(0, 0, 20, 75).current, null);
assert.equal(students.attendancePlan(0, 0, 0, 75), null);
assert.equal(students.attendancePlan(41, 40, 5, 75), null);
const parsedTopics = students.parseStudyTopics('Algebra | 90\nPractice | 40');
const examPlan = students.studySchedule('2024-02-28', '2024-03-01', 60, 15, parsedTopics.topics);
assert.equal(examPlan.days.length, 2);
assert.equal(examPlan.days[1].date, '2024-02-29');
assert.equal(examPlan.days[1].review, 15);
assert.equal(examPlan.prepared, 105);
assert.deepEqual(examPlan.unscheduled, [{ name: 'Practice', minutes: 25 }]);
assert.equal(students.parseStudyTopics('Algebra | 0').error.includes('Line 1'), true);
assert.deepEqual(students.parseFlashcards('Term | Definition\r\nWho?\tAnswer').cards, [{ question: 'Term', answer: 'Definition' }, { question: 'Who?', answer: 'Answer' }]);
assert.equal(students.parseFlashcards('Term |').error.includes('Line 1'), true);

const planning = load(path.join(root, 'src/lib/makers/planning.ts'));
assert.deepEqual(planning.dateDifference('2024-02-28', '2024-03-01', false), { days: 2, weekdays: 2, weekendDays: 0 });
assert.deepEqual(planning.dateDifference('2024-03-01', '2024-03-04', true), { days: 4, weekdays: 2, weekendDays: 2 });
assert.deepEqual(planning.dateDifference('2024-03-02', '2024-03-02', true), { days: 1, weekdays: 0, weekendDays: 1 });
assert.equal(planning.dateDifference('2023-02-29', '2023-03-01', false), null);
assert.equal(planning.dateDifference('2024-03-02', '2024-03-01', false), null);
assert.equal(planning.runningPace(5, 'km', 0, 25, 0).secondsPerKm, 300);
assert.equal(Math.round(planning.runningPace(1.609344, 'km', 0, 8, 0).secondsPerMile), 480);
assert.equal(planning.runningPace(5, 'km', 0, 60, 0), null);
assert.equal(planning.runningPace(5, 'mi', 0, 0, 0), null);
const metricTrip = planning.tripFuelCost(300, 7, 1.6, 2, 'metric', false);
assert.equal(metricTrip.totalDistance, 300);
assert.equal(metricTrip.fuel.toFixed(2), '21.00');
assert.equal(metricTrip.total.toFixed(2), '33.60');
assert.equal(metricTrip.perPerson.toFixed(2), '16.80');
assert.deepEqual(planning.tripFuelCost(300, 30, 3.5, 4, 'us', true), { totalDistance: 600, fuel: 20, total: 70, perPerson: 17.5 });
assert.equal(planning.tripFuelCost(300, 0, 3.5, 1, 'us', false), null);
assert.equal(planning.tripFuelCost(300, 30, 3.5, 1.5, 'us', false), null);

const converters = load(path.join(root, 'src/lib/makers/converters.ts'));
assert.equal(converters.estimateTransferSeconds(10, 'GB', 100, 'Mbps'), 800);
assert.equal(converters.estimateTransferSeconds(1, 'MiB', 1, 'MiB/s'), 1);
assert.equal(converters.estimateTransferSeconds(1, 'MiB', 1, 'MB/s'), 1.048576);
assert.equal(converters.estimateTransferSeconds(1, 'GB', 0, 'Mbps'), null);
assert.equal(converters.estimateTransferSeconds(Infinity, 'GB', 5, 'Mbps'), null);
assert.equal(converters.elapsedClockMinutes('22:30', '06:15', true), 465);
assert.equal(converters.elapsedClockMinutes('22:30', '06:15', false), null);
assert.equal(converters.elapsedClockMinutes('09:30', '09:30', true), 1440);
assert.equal(converters.elapsedClockMinutes('09:30', '09:30', false), 0);
assert.equal(converters.elapsedClockMinutes('24:00', '12:00', true), null);
assert.equal(converters.parseIntegerBase('-0XFF', 16), -255n);
assert.equal(converters.parseIntegerBase('9007199254740993', 10).toString(), '9007199254740993');
assert.equal(converters.parseIntegerBase('102', 2), null);
assert.equal(converters.parseIntegerBase('777', 8), 511n);
assert.equal(converters.parseIntegerBase('1'.repeat(1025), 2), null);

const engines = load(path.join(root, 'src/lib/workbench-engines.ts'));
assert.equal(engines.encodeHtmlEntities('Tom & Jerry <b>'), 'Tom &amp; Jerry &lt;b&gt;');
assert.equal(engines.decodeHtmlEntities('Tom &amp; Jerry &lt;b&gt;'), 'Tom & Jerry <b>');
assert.equal(engines.slugify('Café Menu 2026'), 'cafe-menu-2026');
assert.equal(engines.chmodFromBits(engines.DEFAULT_CHMOD_BITS).octal, '755');
assert.equal(engines.chmodFromBits(engines.bitsFromOctal('644')).symbolic, 'rw-r--r--');
assert.ok(engines.contrastRatio('#111111', '#ffffff').aaaNormal);
assert.equal(JSON.parse(engines.csvToJson('name,active\nToolioz,true'))[0].name, 'Toolioz');
assert.match(engines.jsonToCsv('[{"name":"Toolioz","active":true}]'), /name,active/);
console.log(`Catalog passed: ${PUBLIC_TOOLS.length} distinct tools, ${Object.keys(TOOL_ALIASES).length} permanent aliases; parser regressions passed.`);

const localizedPages = pageIds.flatMap((page) => Object.entries(locales).map(([locale, config]) => ({
  page, locale, config, route: localizedPath(locale, page),
})));
assert.equal(new Set(localizedPages.map(({ route }) => route)).size, localizedPages.length, 'Duplicate localized routes');
for (const { page, locale, route } of localizedPages) {
  for (const address of [route, encodeURI(route)]) {
    assert.deepEqual(localizedLocation(address), { locale, prefixed: true, page });
  }
}
assert.equal(localizedLocation('/hi/%2F').page, undefined);
assert.equal(localizedLocation('/ar/%E0').page, undefined);

if (process.argv.includes('--export')) {
  const xml = fs.readFileSync('out/sitemap.xml', 'utf8');
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
  assert.equal(new Set(urls).size, urls.length, 'Duplicate sitemap URLs');
  for (const toolPath of paths) assert(urls.includes(`https://toolioz.com${englishPagePath(toolPath)}`), `Tool missing from sitemap: ${toolPath}`);
  for (const toolPath of [...Object.keys(TOOL_ALIASES), ...PAUSED_TOOL_PATHS, ...pageIds.map(legacyEnglishPath)]) {
    const url = `https://toolioz.com${toolPath}`.replace(/\/$/, '');
    assert(!urls.includes(url) && !urls.includes(`${url}/`), `Noncanonical sitemap URL: ${toolPath}`);
  }
  const titles = new Set();
  let schemaCount = 0;
  let linkCount = 0;
  const failures = [];
  function exportedFile(urlPath) {
    const safe = decodeURIComponent(urlPath).replace(/\/$/, '');
    return [path.join(root, 'out', `${safe || '/index'}.html`), path.join(root, 'out', safe, 'index.html')].find(file => fs.existsSync(file));
  }
  for (const [from, to] of Object.entries(TOOL_ALIASES)) {
    const file = exportedFile(from);
    assert(file, `Missing alias fallback page: ${from}`);
    const canonical = fs.readFileSync(file, 'utf8').match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    assert.equal(canonical, `https://toolioz.com${englishPagePath(to)}`, `Alias fallback canonical mismatch: ${from}`);
  }
  function checkSegments(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const file = path.join(directory, entry.name);
      if (entry.isDirectory()) checkSegments(file);
      else {
        const destination = segmentDestination(path.relative(path.join(root, 'out'), file));
        if (destination) assert(fs.readFileSync(file).equals(fs.readFileSync(path.join(root, 'out', destination))), `Missing normalized navigation asset: ${destination}`);
      }
    }
  }
  checkSegments(path.join(root, 'out'));
  for (const url of urls) {
    try {
    const urlPath = new URL(url).pathname;
    const file = exportedFile(urlPath);
    assert(file, `No exported page: ${url}`);
    const html = fs.readFileSync(file, 'utf8');
    const title = html.match(/<title>(.*?)<\/title>/s)?.[1];
    assert(title, `No title: ${url}`);
    assert(!titles.has(title), `Duplicate title: ${title}`);
    titles.add(title);
    assert.equal((title.match(/Toolioz/g) ?? []).length, 1, `Repeated brand: ${url}`);
    assert.match(html, /<meta name="description" content="[^"]+"/, `Missing description: ${url}`);
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    assert.equal(canonical?.replace(/\/$/, ''), url.replace(/\/$/, ''), `Canonical mismatch: ${url}`);
    assert(!/<meta name="robots" content="[^"]*noindex/.test(html), `Sitemap page has noindex: ${url}`);
    const body = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '');
    assert((body.match(/<h1\b/g) ?? []).length >= 1, `Missing main heading: ${url}`);
    if (paths.has(urlPath) && urlPath !== '/biodata' && urlPath !== '/resume-builder') assert.match(body, /<footer\b/, `Missing footer: ${url}`);
    for (const match of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)) { JSON.parse(match[1]); schemaCount++; }
    for (const match of body.matchAll(/<a\b[^>]*href="(\/[^"?#]*)[^"]*"/g)) {
      const href = match[1];
      if (href.startsWith('//') || /\.[a-z\d]+$/i.test(href)) continue;
      assert(exportedFile(href) || redirects.has(href), `Broken local link ${href} from ${url}`);
      linkCount++;
    }
    } catch (error) { failures.push(error.message); }
  }
  assert.equal(failures.length, 0, failures.join('\n'));
  console.log(`Export passed: ${urls.length} sitemap pages, unique titles/canonicals, ${schemaCount} valid JSON-LD blocks, ${linkCount} local links checked.`);
  for (const { page, locale, config, route } of localizedPages) {
    const url = `https://toolioz.com${encodeURI(route)}`;
    assert(urls.includes(url), `Localized page missing from sitemap: ${route}`);
    const html = fs.readFileSync(exportedFile(route), 'utf8');
    assert(html.startsWith(`<!DOCTYPE html><html lang="${config.lang}" dir="${config.dir}"`), `Incorrect document locale: ${route}`);
    assert.match(html, /<aside id="desktop-tool-sidebar"/, `Missing shared tool sidebar: ${route}`);
    if (page !== 'directory') assert.match(html, /<footer\b/, `Missing shared footer: ${route}`);
    if (page === 'home') assert.match(html, /id="tool-search"/, `Missing homepage search: ${route}`);
    if (page === 'json') assert.match(html, /<textarea id="json-input" dir="ltr"/, `Missing formatter editor: ${route}`);
    if (isFinanceRoute(page)) {
      assert.match(html, /<input\b[^>]*type="number"/, `Missing calculator input: ${route}`);
      if (locale !== 'en') {
        const heading = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '';
        const writingSystem = { hi: /\p{Script=Devanagari}/u, 'zh-hans': /\p{Script=Han}/u, ar: /\p{Script=Arabic}/u }[locale];
        assert.match(heading, writingSystem, `Untranslated finance heading: ${route}`);
      }
    }
    if (page !== 'audio' && page.startsWith('audio')) assert.match(html, /<input id="audio-file-input" type="file"/, `Missing shared audio workflow: ${route}`);
    if (isPdfRoute(page)) {
      assert.match(html, /<input\b[^>]*type="file"/, `Missing PDF file input: ${route}`);
      if (locale !== 'en') assert(html.includes(pageCopy(locale, page).title), `Missing translated PDF title: ${route}`);
    }
    if (isDeveloperRoute(page)) {
      const workspace = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '');
      if (Object.hasOwn(developerImageRouteCopy, page)) {
        assert.match(workspace, /<input\b[^>]*type="file"[^>]*accept="image\/jpeg,image\/png,image\/webp"/, `Missing image workbench: ${route}`);
      } else if (page === 'http-status-code-lookup' || page === 'mime-type-lookup') {
        assert.match(workspace, /<table\b/, `Missing reference table: ${route}`);
      } else if (page === 'chmod-calculator') {
        assert.match(workspace, /<input\b[^>]*type="checkbox"/, `Missing permission controls: ${route}`);
      } else if (page === 'color-contrast-checker') {
        assert.match(workspace, /<input\b[^>]*type="color"/, `Missing contrast color controls: ${route}`);
      } else {
        const action = navigationText(locale, page === 'json-schema-validator' ? 'Validate JSON' : 'Generate result');
        assert(workspace.includes(action), `Missing developer workbench action: ${route}`);
      }
      if (locale !== 'en') assert(workspace.includes(pageCopy(locale, page).title), `Missing translated developer tool title: ${route}`);
    }
    for (const [language, alternate] of Object.entries(languageAlternates(page))) {
      assert(html.includes(`<link rel="alternate" hrefLang="${language}" href="https://toolioz.com${encodeURI(alternate)}"`),
        `Missing ${language} alternate for ${route}`);
    }
  }
  console.log(`Localization export passed: ${localizedPages.length} translated URLs, document languages, directions, and reciprocal alternates.`);
}

if (process.argv.includes('--http')) {
  const englishMoves = pageIds.map((page) => [legacyEnglishPath(page), localizedPath('en', page)]);
  const aliases = Object.entries(TOOL_ALIASES).map(([from, to]) => [from, englishPagePath(to)]);
  for (const [from, to] of [...aliases, ...englishMoves]) {
    const response = await fetch(`http://127.0.0.1:8787${from}`, { redirect: 'manual' });
    assert.equal(response.status, 301, `Expected 301: ${from}`);
    assert.equal(new URL(response.headers.get('location'), 'http://127.0.0.1:8787').pathname, to);
    const target = await fetch(`http://127.0.0.1:8787${to}`);
    assert.equal(target.status, 200, `Redirect destination unavailable: ${to}`);
  }
  for (const { config, route } of localizedPages) {
    const response = await fetch(`http://127.0.0.1:8787${encodeURI(route)}`, { redirect: 'manual' });
    assert.equal(response.status, 200, `Localized deep link failed: ${route}`);
    assert((await response.text()).startsWith(`<!DOCTYPE html><html lang="${config.lang}" dir="${config.dir}"`));
  }
  const notFound = await fetch('http://127.0.0.1:8787/hi/unpublished-slug');
  assert.equal(notFound.status, 404, 'Unknown localized route should return 404');
  console.log(`HTTP passed: ${aliases.length + englishMoves.length} redirects and ${localizedPages.length} localized deep links.`);
}
