#!/usr/bin/env node
/*
 * Measures the Android Testify docs site against the audit rubric in README.md
 * (same folder), and writes a scorecard.
 *
 *   node docs/audit/measure.mjs --out docs/audit/results/<date> [--base <url>] [--search]
 *   node docs/audit/measure.mjs --out docs/audit/results/<date> --score-only
 *
 * --base        Site to measure. Default: http://127.0.0.1:3217/android-testify
 *               (a local `docusaurus serve`). Source checks always read this checkout.
 * --search      Also run the search probes (F5) against the published search index.
 * --score-only  Re-score an earlier run from its metrics.json and judgements.json,
 *               without the browser. Use it after filling in the judged criteria.
 * --chrome      Path to Chrome or Chromium. Default: CHROME_PATH, then the usual
 *               install locations.
 *
 * Needs Node 22 or later (built-in fetch and WebSocket) and Chrome. No npm packages.
 */

import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Bump this whenever a criterion, threshold or weight changes, and re-score the
// previous run so the history stays comparable. See README.md.
const RUBRIC_VERSION = 1;

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SITE = path.resolve(HERE, '..');
const REPO = path.resolve(SITE, '..');
const CONTENT = path.join(SITE, 'docs');

// ---------------------------------------------------------------------------
// Inputs that depend on where pages live. Update them when the docs are
// restructured, and note it in the README history table.
// ---------------------------------------------------------------------------
const CONFIG = {
  // URL of the overview page (O6, A1 in dark mode).
  overviewUrl: '/docs/intro',
  // Source files of the setup page (O3) and of the pages that should state requirements (O4).
  setupSources: ['get-started/install.md'],
  requirementSources: ['intro.md', 'get-started/install.md'],
  // The page that should list every Gradle extension property (T4).
  settingsSource: 'reference/settings.md',
  extensionSource: 'Plugins/Gradle/src/main/kotlin/dev/testify/TestifyExtension.kt',
  // Folders whose page titles are checked for one naming convention (C2).
  taskPageDirs: ['get-started/', 'guides/', 'troubleshooting/', 'extensions/'],
  // Pages left out of the prose and staleness checks (lists, mappings, history).
  excludeFromProse: [/(^|\/)changelog(-[\w-]+)?\.mdx?$/, /(^|\/)migrat(ion|e-to-\d+)\.mdx?$/],
  // Pages to screenshot at desktop size, in light mode.
  shots: ['/', '/docs/intro', '/docs/category/get-started', '/docs/category/guides', '/docs/reference/settings'],
};

// F5: each query should return the expected page in its top three results.
// The probes query Algolia's index of the live site, which keeps old URLs until the next
// deploy and crawl, so each pattern accepts a page's old and new paths.
const SEARCH_PROBES = [
  { query: 'exactness', expect: /tolerance|verify-tests|review-a-failure|how-comparison-works/ },
  { query: 'record a new baseline', expect: /update-baseline|record-a-baseline/ },
  { query: 'jetpack compose', expect: /compose/ },
  { query: 'sd card', expect: /sdcard|screenshot-storage/ },
  { query: 'ScreenshotIsDifferentException', expect: /errors|verify-tests|review-a-failure/ },
  { query: 'change the locale', expect: /locale|resource-wrapping/ },
];

// C1: the preferred term, then the variants to avoid, as [label, pattern]. Checked
// outside code blocks, and in navbar and footer labels. proseOnly terms are also
// skipped inside inline code, links and JSX. The changelog and migration guide are
// left out: they record names as they were.
const TERMS = [
  { preferred: 'ScreenshotRule', avoid: [['ScreenshotTestRule', /\bScreenshotTestRule\b/g]] },
  { preferred: 'SD card', avoid: [['SDCard', /\bSDCard\b/g], ['SDCARD', /\bSDCARD\b/g], ['SD Card', /\bSD Card\b/g]] },
  { preferred: 'Gradle Managed Device', avoid: [['Gradle managed device', /\b[Gg]radle managed devices?\b/g]] },
  { preferred: 'Changelog', avoid: [['Change Log', /\bChange Log\b/g]] },
  { preferred: 'IntelliJ', avoid: [['Intellij', /\bIntellij\b/g]] },
  { preferred: 'Gradle', avoid: [['gradle (lower case, in prose)', /(?<![\w./:-])gradle(?![\w./-])/g]], proseOnly: true },
];

// L3: languages treated as console output.
const CONSOLE_LANGS = ['shell-session', 'console', 'text', 'plaintext', 'log', 'output', ''];

// T3: signs that a page has not kept up with the project. Counted by kind.
const STALE_MARKERS = [
  { label: 'Gradle 7 console output', re: /docs\.gradle\.org\/7\.|incompatible with Gradle 8\.0/g },
  { label: 'Testify 1.x version in sample output', re: /Version\s*=\s*1\.\d+\.\d+/g },
  { label: 'Device key below minSdk 26', re: /\b(?:1\d|2[0-5])-\d{3,4}x\d{3,4}@\d+dp/g },
  { label: 'Android Studio Flamingo', re: /\bFlamingo\b/g },
  { label: '"Apple M1" instead of Apple silicon', re: /\bApple M1\b/g },
  { label: 'Says tests extend ActivityTestRule', re: /tests extend \[?ActivityTestRule/gi },
];

// Y1: known misspellings. Add any new ones you find.
const MISSPELLINGS = [
  'accomodate', 'accross', 'acheive', 'adress', 'arguement', 'begining', 'beleive', 'calender',
  'commited', 'compatability', 'definately', 'dependancy', 'embarass', 'enviroment', 'existant',
  'existance', 'gralde', 'independant', 'instantiatiation', 'lenght', 'neccessary', 'occured',
  'occurence', 'paramater', 'paramaters', 'persistant', 'preferrable', 'publically', 'recieve',
  'reccomend', 'recomend', 'refered', 'retreive', 'scaneario', 'seperate', 'sucess', 'succesful',
  'successfull', 'teh', 'truely', 'untill', 'visable', 'wich', 'writting',
];

// Y2: filler words, counted per 1,000 words of prose.
const FILLER = /\b(easily|simply|seamless(?:ly)?|obviously|of course|just)\b/gi;

// C2: first words that make a title imperative.
const IMPERATIVE = new Set(('add apply avoid build capture change check choose clear compare configure create ' +
  'customize debug define diagnose disable enable exclude fix force generate get handle ignore increase inject ' +
  'install integrate keep learn limit match migrate mock pass perform place prepare provide pull read record ' +
  'remove replace review run select set share specify split start take test troubleshoot turn understand update ' +
  'use verify wait write').split(' '));

// ---------------------------------------------------------------------------
// The rubric. Keep names, anchors and weights in step with README.md.
// ---------------------------------------------------------------------------
const DIMENSIONS = [
  { id: 'S', name: 'Structure', weight: 12 },
  { id: 'N', name: 'Navigation', weight: 10 },
  { id: 'F', name: 'Findability', weight: 10 },
  { id: 'O', name: 'First-time experience', weight: 12 },
  { id: 'L', name: 'Layout and readability', weight: 10 },
  { id: 'V', name: 'Visual design', weight: 10 },
  { id: 'C', name: 'Consistency', weight: 10 },
  { id: 'Y', name: 'Style', weight: 8 },
  { id: 'T', name: 'Accuracy and trust', weight: 10 },
  { id: 'A', name: 'Accessibility', weight: 8 },
];

const band = (value, two, one) => (two(value) ? 2 : one(value) ? 1 : 0);
const ratio = (n, d) => (d ? n / d : 1);
const asPct = (r) => `${Math.round(r * 100)}%`;

const CRITERIA = [
  // Structure
  { id: 'S1', name: 'Sections match reader intent', anchors: '2: each top-level section holds one kind of content (overview, tutorial, guides, reference, extensions, releases) · 1: one or two sections mix kinds · 0: most do' },
  { id: 'S2', name: 'Largest flat sidebar group', anchors: '2: ≤ 12 items · 1: 13–20 · 0: > 20',
    auto: (M, D) => { const g = D.groups[0]; return [band(g.items, (v) => v <= 12, (v) => v <= 20), `${g.items} items in "${g.group}"`]; } },
  { id: 'S3', name: 'One home per topic', anchors: '2: no topic is explained in full on two pages · 1: one or two are · 0: three or more' },
  { id: 'S4', name: 'Meaningful order', anchors: '2: every group follows a clear logic (learning order, task area, A–Z) · 1: some groups do · 0: order mostly reflects when pages were written' },
  { id: 'S5', name: 'Legacy content placed out of the way', anchors: '2: pages about releases two or more majors old, or deprecated APIs, sit under Releases or Legacy · 1: one exception · 0: more' },

  // Navigation
  { id: 'N1', name: 'Short sidebar labels', anchors: '2: no label over 32 characters · 1: 1–5 · 0: > 5',
    auto: (M, D) => { const long = D.labels.filter((l) => l.length > 32); const max = Math.max(0, ...D.labels.map((l) => l.length)); return [band(long.length, (v) => v === 0, (v) => v <= 5), `${long.length} of ${D.labels.length} labels over 32 characters; longest ${max}`]; } },
  { id: 'N2', name: 'Versions in the version menu', anchors: '2: ≤ 3 · 1: 4–5 · 0: ≥ 6',
    auto: (M) => { const v = M.site.home.versions; return [band(v, (x) => x <= 3, (x) => x <= 5), `${v} versions`]; } },
  { id: 'N3', name: 'Top bar matches the structure', anchors: '2: reaches tutorial, guides and reference, in sidebar order, ≤ 6 items on the left · 1: one gap · 0: two or more' },
  { id: 'N4', name: 'No very long pages', anchors: '2: no doc page taller than 10,000 px at 1440 px wide · 1: 1–2 · 0: ≥ 3',
    auto: (M, D) => { const tall = D.pages.filter((p) => p.height > 10000); return [band(tall.length, (v) => v === 0, (v) => v <= 2), tall.length ? tall.map((p) => `${p.path} (${p.height} px)`).join(', ') : 'none'] ; } },
  { id: 'N5', name: 'Useful footer', anchors: '2: ≥ 8 links · 1: 4–7 · 0: ≤ 3',
    auto: (M) => { const n = M.site.home.footerLinks; return [band(n, (v) => v >= 8, (v) => v >= 4), `${n} links`]; } },
  { id: 'N6', name: 'Wayfinding on every page', anchors: '2: ≥ 95% of doc pages have breadcrumbs, previous/next, and a contents list when they have ≥ 3 H2s · 1: ≥ 80% · 0: less',
    auto: (M, D) => { const ok = D.pages.filter((p) => p.breadcrumbs.length && p.pager && (p.h2 < 3 || p.toc > 0)); const r = ratio(ok.length, D.pages.length); return [band(r, (v) => v >= 0.95, (v) => v >= 0.8), `${ok.length} of ${D.pages.length} pages (${asPct(r)})`]; } },

  // Findability
  { id: 'F1', name: 'Homepage description', anchors: '2: real text, 50–160 characters · 1: real but too short or long · 0: template text or missing',
    auto: (M) => { const d = M.site.home.description; if (!d || /will go into a meta tag/i.test(d)) return [0, `"${d}"`]; return [d.length >= 50 && d.length <= 160 ? 2 : 1, `${d.length} characters`]; } },
  { id: 'F2', name: 'Link-preview image', anchors: '2: og:image on the homepage and doc pages · 1: on one of them · 0: none',
    auto: (M, D) => { const home = M.site.home.ogImage; const docs = D.pages.every((p) => p.ogImage); return [home && docs ? 2 : home || docs ? 1 : 0, `homepage ${home ? 'yes' : 'no'}, doc pages ${docs ? 'yes' : 'no'}`]; } },
  { id: 'F3', name: 'Page descriptions', anchors: '2: ≥ 90% of doc pages have a description of ≥ 50 characters · 1: ≥ 70% · 0: less',
    auto: (M, D) => { const ok = D.pages.filter((p) => p.description.length >= 50); const r = ratio(ok.length, D.pages.length); return [band(r, (v) => v >= 0.9, (v) => v >= 0.7), `${ok.length} of ${D.pages.length} (${asPct(r)})`]; } },
  { id: 'F4', name: 'Readable index cards', anchors: '2: no card title cut off · 1: ≤ 20% cut off · 0: more',
    auto: (M, D) => { const total = D.pages.reduce((s, p) => s + p.cards, 0); const cut = D.pages.reduce((s, p) => s + p.cardsTruncated, 0); return [band(ratio(cut, total), (v) => v === 0, (v) => v <= 0.2), `${cut} of ${total} card titles cut off`]; } },
  { id: 'F5', name: 'Search finds the right page', anchors: '2: 6 of 6 probe queries have the expected page in the top 3 · 1: 4–5 · 0: ≤ 3',
    auto: (M) => { const s = M.site.search; if (!s || !s.results) return [null, 'not measured: run with --search']; return [band(s.passed, (v) => v >= 6, (v) => v >= 4), `${s.passed} of ${s.results.length}${s.unfiltered ? ' (all versions)' : ''}`]; } },

  // First-time experience
  { id: 'O1', name: 'Homepage shows the product', anchors: '2: a code sample and a real screenshot or diff image · 1: one of them · 0: neither',
    auto: (M) => { const h = M.site.home; const n = (h.hasCode ? 1 : 0) + (h.rasterImages > 0 ? 1 : 0); return [n, `code ${h.hasCode ? 'yes' : 'no'}, raster images ${h.rasterImages}`]; } },
  { id: 'O2', name: 'One quickstart path', anchors: '2: one linear path from nothing to a recorded and verified baseline in ≤ 6 pages, no reference detours · 1: a path with detours or gaps · 0: no clear path' },
  { id: 'O3', name: 'Current build setup', anchors: '2: setup shows the Kotlin DSL and a version catalog · 1: Kotlin DSL only · 0: Groovy only',
    auto: (M) => { const s = M.source.setup; return [s.kts && s.catalog ? 2 : s.kts ? 1 : 0, `Kotlin DSL ${s.kts ? 'yes' : 'no'}, version catalog ${s.catalog ? 'yes' : 'no'}`]; } },
  { id: 'O4', name: 'Requirements stated', anchors: '2: ≥ 3 of minSdk, AGP, JDK and Kotlin versions on the overview or setup page · 1: 1–2 · 0: none',
    auto: (M) => { const r = M.source.requirements; const found = Object.keys(r).filter((k) => r[k]); return [band(found.length, (v) => v >= 3, (v) => v >= 1), found.length ? found.join(', ') : 'none']; } },
  { id: 'O5', name: 'First test covers current toolkits', anchors: '2: Compose and Views both in the first test, current rule first · 1: one inline, the other linked · 0: deprecated API first' },
  { id: 'O6', name: 'Overview has a picture', anchors: '2: an image or diagram on the overview page · 0: none',
    auto: (M, D) => { const p = D.pages.find((x) => x.path === CONFIG.overviewUrl); if (!p) return [0, `${CONFIG.overviewUrl} not found`]; return [p.figures > 0 ? 2 : 0, `${p.figures} figures`]; } },
  { id: 'O7', name: 'Core loop explained', anchors: '2: recording, verifying and diagnosing a failure each covered with commands and expected results · 1: one or two · 0: none' },

  // Layout and readability
  { id: 'L1', name: 'Line length', anchors: '2: median 60–80 characters per line at 1440 px · 1: 45–59 or 81–95 · 0: otherwise',
    auto: (M, D) => { const m = median(D.pages.map((p) => p.cpl).filter(Boolean)); return [band(m, (v) => v >= 60 && v <= 80, (v) => v >= 45 && v <= 95), `${m} characters`]; } },
  { id: 'L2', name: 'Code blocks name their file', anchors: '2: code block titles used, no bold file-name lines above code · 1: titles used, some bold lines remain · 0: no titles',
    auto: (M) => { const f = M.source.fences; const bold = M.source.pseudoLabels.length; return [f.titled > 0 ? (bold === 0 ? 2 : 1) : 0, `${f.titled} titled blocks, ${bold} bold file-name lines`]; } },
  { id: 'L3', name: 'No long console dumps', anchors: '2: no console-output block over 40 lines (changelog excluded) · 1: 1–3 · 0: > 3',
    auto: (M) => { const n = M.source.fences.long.length; return [band(n, (v) => v === 0, (v) => v <= 3), `${n} blocks`]; } },
  { id: 'L4', name: 'Works on a phone', anchors: '2: at 390 px no page scrolls sideways and ≤ 2 pages have tables that do · 1: no page scrolls sideways · 0: some do',
    auto: (M, D) => { const over = D.pages.filter((p) => p.mobile?.overflow); const tables = D.pages.filter((p) => p.mobile?.wideTables > 0); return [over.length ? 0 : tables.length <= 2 ? 2 : 1, `${over.length} pages scroll sideways; ${tables.length} pages with wide tables`]; } },

  // Visual design
  { id: 'V1', name: 'One colour scale', anchors: '2: every shade of the main colour within 20° of its hue, in both modes · 1: one mode · 0: neither',
    auto: (M) => { const l = paletteSpread(M.site.home.palette); const d = paletteSpread(M.site.homeDark.palette); return [(l <= 20 ? 1 : 0) + (d <= 20 ? 1 : 0), `largest hue gap ${l}° light, ${d}° dark`]; } },
  { id: 'V2', name: 'Homepage design', anchors: '2: custom layout that shows the product · 1: starter layout with custom content and images · 0: starter layout and copy' },
  { id: 'V3', name: 'Dark mode', anchors: '2: all text and images legible and intended · 1: minor issues · 0: broken' },
  { id: 'V4', name: 'No visible template leftovers', anchors: '2: none · 1: one · 0: two or more (template pages reachable, default emoji card icons)',
    auto: (M, D) => { const found = []; if (M.site.markdownPageReachable) found.push('/markdown-page is live'); const emoji = D.pages.reduce((s, p) => s + p.emojiCards, 0); if (emoji) found.push(`${emoji} cards with emoji icons`); return [band(found.length, (v) => v === 0, (v) => v === 1), found.join('; ') || 'none']; } },
  { id: 'V5', name: 'Doc page polish', anchors: '2: typography, spacing and components tuned for the brand · 1: stock theme · 0: broken or inconsistent' },

  // Consistency
  { id: 'C1', name: 'Terminology', anchors: '2: no uses of avoided terms · 1: 1–10 · 0: > 10',
    auto: (M) => { const n = M.source.terms.reduce((s, t) => s + t.count, 0); return [band(n, (v) => v === 0, (v) => v <= 10), `${n} uses`]; } },
  { id: 'C2', name: 'One title convention', anchors: '2: ≥ 90% of task-page titles use the most common form (imperative, gerund or noun) · 1: ≥ 70% · 0: less',
    auto: (M) => { const t = M.source.titles; return [band(t.dominantShare, (v) => v >= 0.9, (v) => v >= 0.7), `${asPct(t.dominantShare)} ${t.dominant} (${Object.entries(t.counts).map(([k, v]) => `${k} ${v}`).join(', ')})`]; } },
  { id: 'C3', name: 'Linked tabs', anchors: '2: ≥ 90% of recurring tab sets use groupId (or none recur) · 1: some · 0: none',
    auto: (M) => { const t = M.source.tabs; const r = ratio(t.recurringWithGroupId, t.recurring); return [t.recurring === 0 ? 2 : band(r, (v) => v >= 0.9, (v) => v > 0), `${t.recurringWithGroupId} of ${t.recurring} recurring tab sets`]; } },
  { id: 'C4', name: 'Kotlin DSL alongside Groovy', anchors: '2: ≥ 90% of pages with Groovy build snippets also show the Kotlin DSL · 1: ≥ 50% · 0: less',
    auto: (M) => { const g = M.source.gradle; const r = ratio(g.withKts, g.groovyPages); return [band(r, (v) => v >= 0.9, (v) => v >= 0.5), `${g.withKts} of ${g.groovyPages} pages`]; } },
  { id: 'C5', name: 'External links marked one way', anchors: '2: ≥ 90% of pages with external links follow the majority style · 1: ≥ 70% · 0: less',
    auto: (M) => { const e = M.source.externalLinks; const r = ratio(e.marked, e.pages); const c = Math.max(r, 1 - r); return [band(c, (v) => v >= 0.9, (v) => v >= 0.7), `${e.marked} of ${e.pages} pages use the external-link icon`]; } },

  // Style
  { id: 'Y1', name: 'No known misspellings', anchors: '2: 0 · 1: 1–3 · 0: > 3',
    auto: (M) => { const n = M.source.misspellings.length; return [band(n, (v) => v === 0, (v) => v <= 3), `${n} found`]; } },
  { id: 'Y2', name: 'Little filler', anchors: '2: < 0.5 filler words per 1,000 words · 1: 0.5–1.5 · 0: > 1.5',
    auto: (M) => { const f = M.source.filler; return [band(f.per1000, (v) => v < 0.5, (v) => v <= 1.5), `${f.count} in ${f.words} words (${f.per1000} per 1,000)`]; } },
  { id: 'Y3', name: 'Pages open with the task', anchors: '2: on all 5 sample pages the first two sentences say what the reader will do or learn · 1: 3–4 · 0: ≤ 2' },
  { id: 'Y4', name: 'Sentence length', anchors: '2: average ≤ 20 words · 1: 21–25 · 0: > 25',
    auto: (M) => { const m = M.source.sentences.mean; return [band(m, (v) => v <= 20, (v) => v <= 25), `${m} words`]; } },

  // Accuracy and trust
  { id: 'T1', name: 'Edit links work', anchors: '2: the branch exists on origin and the file exists · 0: otherwise',
    auto: (M) => { const e = M.checks.editLink; if (!e) return [0, 'no edit link found']; return [e.branchExists && e.pathExists ? 2 : 0, `branch "${e.branch}" ${e.branchExists ? 'exists' : 'missing'}, file ${e.pathExists ? 'exists' : 'missing'}`]; } },
  { id: 'T2', name: 'No broken images', anchors: '2: none on any published page, old versions included · 1: 1–2 · 0: > 2',
    auto: (M) => { const n = M.site.images.broken.length; return [band(n, (v) => v === 0, (v) => v <= 2), `${n} broken on ${M.site.images.pages} pages`]; } },
  { id: 'T3', name: 'No stale content markers', anchors: '2: none of the listed markers · 1: 1–2 kinds · 0: ≥ 3 kinds',
    auto: (M) => { const n = M.source.stale.length; return [band(n, (v) => v === 0, (v) => v <= 2), n ? M.source.stale.map((s) => s.label).join('; ') : 'none'] ; } },
  { id: 'T4', name: 'Settings match the code', anchors: '2: every Gradle extension property is in the settings reference and every documented name exists · 1: 1–2 mismatches · 0: > 2',
    auto: (M) => { const s = M.source.settings; const n = s.missing.length + s.unknown.length; return [band(n, (v) => v === 0, (v) => v <= 2), n ? [...s.missing.map((x) => `missing ${x}`), ...s.unknown.map((x) => `unknown ${x}`)].join('; ') : 'all match']; } },
  { id: 'T5', name: 'Migration guides', anchors: '2: every major release with breaking changes among the last 3 has a guide · 1: some · 0: none' },
  { id: 'T6', name: 'Current Docusaurus', anchors: '2: latest major, stable release · 1: previous major, stable · 0: older or a pre-release',
    auto: (M) => { const d = M.checks.docusaurus; const major = parseInt(d.installed, 10); const latest = parseInt(d.latest || '0', 10); const pre = /-/.test(d.installed); return [pre ? 0 : major >= latest ? 2 : major === latest - 1 ? 1 : 0, `${d.installed} installed, ${d.latest || 'unknown'} latest`]; } },
  { id: 'T7', name: '"Last updated" dates', anchors: '2: shown on doc pages · 0: not shown',
    auto: (M) => [M.checks.lastUpdated ? 2 : 0, M.checks.lastUpdated ? 'on' : 'off'] },

  // Accessibility
  { id: 'A1', name: 'Link contrast', anchors: '2: body links ≥ 4.5:1 in light and dark mode · 1: one mode · 0: neither',
    auto: (M, D) => { const light = median(D.pages.map((p) => p.linkContrast).filter(Boolean)); const dark = M.site.overviewDark?.linkContrast; return [(light >= 4.5 ? 1 : 0) + (dark >= 4.5 ? 1 : 0), `${light}:1 light, ${dark}:1 dark`]; } },
  { id: 'A2', name: 'Homepage banner contrast', anchors: '2: banner text ≥ 4.5:1 (3:1 if large) in both modes · 1: one mode · 0: neither',
    auto: (M) => { const ok = (h) => h.heroText.length > 0 && h.heroText.every((t) => t.pass); const show = (h) => h.heroText.map((t) => `${t.contrast}:1`).join(' / '); return [(ok(M.site.home) ? 1 : 0) + (ok(M.site.homeDark) ? 1 : 0), `light ${show(M.site.home)}, dark ${show(M.site.homeDark)}`]; } },
  { id: 'A3', name: 'No skipped heading levels', anchors: '2: no page skips a level · 1: 1–3 pages · 0: > 3',
    auto: (M, D) => { const n = D.pages.filter((p) => p.headingSkips > 0); return [band(n.length, (v) => v === 0, (v) => v <= 3), `${n.length} pages`]; } },
  { id: 'A4', name: 'Images have alt text', anchors: '2: none missing on doc pages · 1: 1–2 · 0: > 2',
    auto: (M, D) => { const n = D.pages.reduce((s, p) => s + p.imgsNoAlt, 0); return [band(n, (v) => v === 0, (v) => v <= 2), `${n} missing`]; } },
];

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------
const args = parseArgs(process.argv.slice(2));
const BASE = String(args.base || 'http://127.0.0.1:3217/android-testify').replace(/\/$/, '');
const OUT = path.resolve(String(args.out || path.join(HERE, 'results', new Date().toISOString().slice(0, 10))));
const SHOTS = path.join(OUT, 'shots');

const configFile = ['docusaurus.config.js', 'docusaurus.config.ts', 'docusaurus.config.mjs'].map((f) => path.join(SITE, f)).find((f) => fs.existsSync(f));
const CONFIG_TEXT = fs.readFileSync(configFile, 'utf8');
const cfg = (re) => (CONFIG_TEXT.match(re) || [])[1];
const PROD_PREFIX = ((cfg(/\burl:\s*['"]([^'"]+)['"]/) || '').replace(/\/$/, '') + (cfg(/\bbaseUrl:\s*['"]([^'"]+)['"]/) || '/')).replace(/\/$/, '');
const VERSIONS = fs.existsSync(path.join(SITE, 'versions.json')) ? JSON.parse(fs.readFileSync(path.join(SITE, 'versions.json'), 'utf8')) : [];

async function main() {
  warnIfReadmeDiffers();
  fs.mkdirSync(OUT, { recursive: true });
  let metrics;
  if (args['score-only']) {
    metrics = JSON.parse(fs.readFileSync(path.join(OUT, 'metrics.json'), 'utf8'));
  } else {
    fs.mkdirSync(SHOTS, { recursive: true });
    metrics = {
      rubricVersion: RUBRIC_VERSION,
      measuredAt: new Date().toISOString(),
      base: BASE,
      git: gitInfo(),
      source: scanSource(),
      checks: await runChecks(),
    };
    metrics.site = await measureSite();
    metrics.checks.editLink = checkEditLink(metrics.site.pages.find((p) => p.editUrl)?.editUrl);
    fs.writeFileSync(path.join(OUT, 'metrics.json'), `${JSON.stringify(metrics, null, 2)}\n`);
  }

  const judgementsFile = path.join(OUT, 'judgements.json');
  if (!fs.existsSync(judgementsFile)) {
    const template = { _note: 'Score each judged criterion 0, 1 or 2 against its anchors in README.md, with the evidence you used.' };
    for (const c of CRITERIA.filter((x) => !x.auto)) template[c.id] = { score: null, evidence: '' };
    fs.writeFileSync(judgementsFile, `${JSON.stringify(template, null, 2)}\n`);
  }
  const judgements = JSON.parse(fs.readFileSync(judgementsFile, 'utf8'));
  const card = score(metrics, judgements);
  fs.writeFileSync(path.join(OUT, 'scorecard.md'), renderScorecard(metrics, card));
  console.log(`Total ${card.total}${card.complete ? '' : ' (incomplete: some criteria have no score)'} · scorecard written to ${path.relative(process.cwd(), path.join(OUT, 'scorecard.md'))}`);
}

// ---------------------------------------------------------------------------
// Scoring and the scorecard
// ---------------------------------------------------------------------------
function score(M, J) {
  const D = derive(M);
  const rows = CRITERIA.map((c) => {
    if (c.auto) { const [s, result] = c.auto(M, D); return { ...c, kind: 'auto', score: s, result }; }
    const j = J[c.id] || {};
    return { ...c, kind: 'judged', score: j.score ?? null, result: j.evidence || '' };
  });
  let total = 0; let complete = true;
  const dims = DIMENSIONS.map((d) => {
    const rs = rows.filter((r) => r.id[0] === d.id);
    const scored = rs.filter((r) => r.score !== null);
    if (scored.length < rs.length) complete = false;
    const points = scored.reduce((s, r) => s + r.score, 0);
    const max = 2 * scored.length;
    const weighted = max ? (d.weight * points) / max : 0;
    total += weighted;
    return { ...d, points, max, score: max ? round1((5 * points) / max) : null, weighted: round1(weighted), rows: rs };
  });
  return { dims, total: round1(total), complete };
}

// The rubric tables in README.md must match CRITERIA word for word.
function warnIfReadmeDiffers() {
  const readme = fs.readFileSync(path.join(HERE, 'README.md'), 'utf8');
  const rows = Object.fromEntries([...readme.matchAll(/^\| (\w\d) \| ([^|]+) \| [^|]+ \| ([^|]+) \|$/gm)].map((m) => [m[1], { name: m[2].trim(), anchors: m[3].trim() }]));
  const problems = [];
  for (const c of CRITERIA) {
    const r = rows[c.id];
    if (!r) problems.push(`${c.id} is not in README.md`);
    else if (r.name !== c.name || r.anchors !== c.anchors) problems.push(`${c.id} differs between README.md and measure.mjs`);
  }
  for (const id of Object.keys(rows)) if (!CRITERIA.some((c) => c.id === id)) problems.push(`${id} is in README.md but not in measure.mjs`);
  if (problems.length) console.warn(`Warning: the rubric in README.md and measure.mjs disagree:\n  ${problems.join('\n  ')}`);
}

function derive(M) {
  const pages = M.site.pages.filter((p) => !p.notFound);
  return { pages, labels: M.site.sidebarLabels, groups: groupSizes(pages) };
}

function groupSizes(pages) {
  const children = new Map();
  for (const p of pages) {
    const crumbs = p.breadcrumbs || [];
    crumbs.forEach((label, i) => {
      const parent = crumbs.slice(0, i).join(' › ') || 'top level';
      if (!children.has(parent)) children.set(parent, new Set());
      children.get(parent).add(label);
    });
  }
  return [...children].map(([group, set]) => ({ group, items: set.size })).sort((a, b) => b.items - a.items);
}

function renderScorecard(M, card) {
  const D = derive(M);
  const g = M.git;
  const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
  const lines = [
    `# Docs audit scorecard, ${M.measuredAt.slice(0, 10)}`,
    '',
    `Rubric v${M.rubricVersion} · commit \`${g.commit}\`${g.dirty ? ' (uncommitted changes)' : ''} on \`${g.branch}\` · site ${M.base} · Docusaurus ${M.checks.docusaurus.installed}`,
    '',
    `**Total: ${card.total} / 100**${card.complete ? '' : ' (incomplete: fill in judgements.json and re-run with --score-only)'}`,
    '',
    '| Dimension | Weight | Points | Score /5 | Weighted |',
    '|---|---|---|---|---|',
    ...card.dims.map((d) => `| ${d.name} | ${d.weight} | ${d.points}/${d.max} | ${d.score ?? '–'} | ${d.weighted} |`),
    `| **Total** | 100 | | | **${card.total}** |`,
    '',
  ];
  for (const d of card.dims) {
    lines.push(`## ${d.name} (weight ${d.weight})`, '', '| ID | Criterion | How | Result | Score |', '|---|---|---|---|---|');
    for (const r of d.rows) lines.push(`| ${r.id} | ${esc(r.name)} | ${r.kind} | ${esc(r.result)} | ${r.score ?? '–'} |`);
    lines.push('');
  }
  const s = M.source;
  const details = [
    ['Largest sidebar groups', D.groups.slice(0, 5).map((x) => `${x.group}: ${x.items}`)],
    ['Sidebar labels over 32 characters', D.labels.filter((l) => l.length > 32)],
    ['Avoided terms', s.terms.filter((t) => t.count).map((t) => `${t.variant} (${t.count}), use "${t.preferred}": ${t.pages.join(', ')}`)],
    ['Stale markers', s.stale.map((x) => `${x.label}: ${x.pages.join(', ')}`)],
    ['Misspellings', s.misspellings.map((m) => `${m.word} in ${m.page}`)],
    ['Settings mismatches', [...s.settings.missing.map((x) => `${x} is missing from ${CONFIG.settingsSource}`), ...s.settings.unknown.map((x) => `${x} is not a Gradle extension property`)]],
    ['Broken images', M.site.images.broken.map((b) => `${b.src} on ${b.page}`)],
    ['Console output over 40 lines', s.fences.long.map((b) => `${b.page} (${b.lang}, ${b.lines} lines)`)],
    ['Pages that skip a heading level', D.pages.filter((p) => p.headingSkips).map((p) => p.path)],
    ['Admonition titles rendered as headings (theme, not scored)', (() => { const n = D.pages.filter((p) => p.admonitionHeadings).length; return n ? [`${n} pages`] : []; })()],
    ['Search probes', M.site.search?.results?.map((r) => `${r.pass ? 'pass' : 'fail'} "${r.query}": ${r.urls.map((u) => u.replace(/^https?:\/\/[^/]+/, '')).join(', ') || 'no results'}`) || []],
    ['Housekeeping (not scored)', s.housekeeping],
  ];
  lines.push('## Details', '');
  for (const [title, items] of details) {
    lines.push(`### ${title}`, '', ...(items.length ? items.map((i) => `- ${i}`) : ['- none']), '');
  }
  lines.push('Screenshots are in `shots/` next to this file; they are not committed.', '');
  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// Source checks (this checkout)
// ---------------------------------------------------------------------------
function scanSource() {
  const pages = walk(CONTENT).map(parseDoc);
  const byRel = Object.fromEntries(pages.map((p) => [p.rel, p]));
  const proseOf = pages.filter((p) => !CONFIG.excludeFromProse.some((re) => re.test(p.rel)));

  // Code fences
  const fences = { total: 0, titled: 0, untagged: 0, long: [] };
  const pseudoLabels = [];
  for (const p of pages) {
    for (const b of p.blocks) {
      fences.total++;
      if (/\btitle=/.test(b.info)) fences.titled++;
      if (!b.lang) fences.untagged++;
      if (b.lines.length > 40 && CONSOLE_LANGS.includes(b.lang) && !/changelog/.test(p.rel)) fences.long.push({ page: p.rel, lang: b.lang || 'none', lines: b.lines.length });
    }
    for (const line of p.text.split('\n')) {
      if (/^\s*\*\*[^*]*\b(build\.gradle(\.kts)?|settings\.gradle(\.kts)?|AndroidManifest\.xml|libs\.versions\.toml|gradle\.properties)\b[^*]*\*\*\s*$/i.test(line)) pseudoLabels.push(`${p.rel}: ${line.trim()}`);
    }
  }

  // Tabs
  const tabSets = [];
  for (const p of pages) {
    for (const m of p.raw.matchAll(/<Tabs\b([^>]*)>([\s\S]*?)<\/Tabs>/g)) {
      const labels = [...m[2].matchAll(/<TabItem\b[^>]*\blabel="([^"]+)"/g)].map((x) => x[1]);
      tabSets.push({ page: p.rel, groupId: /\bgroupId=/.test(m[1]), signature: [...labels].sort().join(' | ') });
    }
  }
  const sigCount = {};
  for (const t of tabSets) sigCount[t.signature] = (sigCount[t.signature] || 0) + 1;
  const recurring = tabSets.filter((t) => sigCount[t.signature] > 1);
  const tabs = { total: tabSets.length, withGroupId: tabSets.filter((t) => t.groupId).length, recurring: recurring.length, recurringWithGroupId: recurring.filter((t) => t.groupId).length };

  // Groovy and Kotlin DSL build snippets
  const buildCode = /^\s*(plugins|dependencies|android|testify)\s*\{/m;
  const groovyPages = pages.filter((p) => p.blocks.some((b) => b.lang === 'groovy' && buildCode.test(b.lines.join('\n'))));
  const hasKts = (p) => /build\.gradle\.kts|```kts/.test(p.raw) || p.blocks.some((b) => b.lang === 'kts' || (b.lang === 'kotlin' && buildCode.test(b.lines.join('\n'))));
  const gradle = { groovyPages: groovyPages.length, withKts: groovyPages.filter(hasKts).length };

  // External links and the external-link icon
  const ext = pages.filter((p) => /\]\(https?:\/\/|href="https?:\/\//.test(p.text));
  const externalLinks = { pages: ext.length, marked: ext.filter((p) => /<OpenNew\b/.test(p.text)).length };

  // Terminology
  const terms = [];
  for (const t of TERMS) {
    for (const [label, re] of t.avoid) {
      let count = 0; const where = new Set();
      for (const p of proseOf) {
        const n = (t.proseOnly ? p.prose : p.text.replace(/https?:\/\/\S+/g, ' ')).match(re)?.length || 0;
        if (n) { count += n; where.add(p.rel); }
      }
      if (!t.proseOnly) { const n = CONFIG_TEXT.match(new RegExp(`label:\\s*['"][^'"]*${re.source}`, 'g'))?.length || 0; if (n) { count += n; where.add(path.basename(configFile)); } }
      terms.push({ preferred: t.preferred, variant: label, count, pages: [...where] });
    }
  }

  // Titles of task pages
  const counts = { imperative: 0, gerund: 0, noun: 0 };
  const titled = [];
  for (const p of pages.filter((x) => CONFIG.taskPageDirs.some((d) => x.rel.startsWith(d)) && x.h1 && !/overview|reference/i.test(x.h1))) {
    const first = p.h1.replace(/^[^A-Za-z@]+/, '').split(/\s+/)[0];
    const style = /ing$/i.test(first) ? 'gerund' : IMPERATIVE.has(first.toLowerCase()) ? 'imperative' : 'noun';
    counts[style]++; titled.push({ page: p.rel, title: p.h1, style });
  }
  const totalTitles = titled.length;
  const dominant = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  const titles = { counts, dominant: dominant[0], dominantShare: round2(ratio(dominant[1], totalTitles)), list: titled };

  // Style
  const misspellings = [];
  const missRe = new RegExp(`\\b(${MISSPELLINGS.join('|')})\\b`, 'gi');
  for (const p of pages) for (const m of p.prose.matchAll(missRe)) misspellings.push({ page: p.rel, word: m[1] });
  let words = 0; let fillerCount = 0; const lengths = [];
  for (const p of proseOf) {
    words += p.prose.split(/\s+/).filter((w) => /[A-Za-z]/.test(w)).length;
    fillerCount += p.prose.match(FILLER)?.length || 0;
    lengths.push(...sentenceLengths(p.prose));
  }
  const filler = { count: fillerCount, words, per1000: round2((1000 * fillerCount) / Math.max(words, 1)) };
  const sentences = { count: lengths.length, mean: round1(lengths.reduce((s, n) => s + n, 0) / Math.max(lengths.length, 1)) };

  // Staleness
  const stale = [];
  for (const m of STALE_MARKERS) {
    const where = proseOf.filter((p) => p.raw.match(m.re)).map((p) => p.rel);
    if (where.length) stale.push({ label: m.label, pages: where });
  }

  // Setup and requirements
  const setupText = CONFIG.setupSources.map((s) => byRel[s]?.raw || '').join('\n');
  const setup = { kts: /build\.gradle\.kts|```kts/.test(setupText) || (byRel[CONFIG.setupSources[0]] ? hasKts(byRel[CONFIG.setupSources[0]]) : false), catalog: /libs\.versions\.toml|\blibs\.plugins\./.test(setupText) };
  // Read table cells and inline code as plain text, so 'Java | 21' counts as 'Java 21'.
  const reqText = CONFIG.requirementSources.map((s) => byRel[s]?.raw || '').join('\n').replace(/[|`]/g, ' ');
  const requirements = {
    minSdk: /(minSdk(Version)?|min(imum)? SDK|minimum API level|API level)\D{0,15}\d{2}/i.test(reqText),
    AGP: /(AGP|Android Gradle Plugin)\D{0,15}\d/i.test(reqText),
    JDK: /\b(JDK|Java)\s*\d{2}\b/i.test(reqText),
    Kotlin: /\bKotlin\s*\d/i.test(reqText),
  };

  // Settings reference against the Gradle extension
  const extText = fs.readFileSync(path.join(REPO, CONFIG.extensionSource), 'utf8');
  const props = [...extText.matchAll(/^ {4}var (\w+)\s*:/gm)].map((m) => m[1]);
  const known = new Set(props);
  for (const p of props) if (/^is[A-Z]/.test(p)) known.add(p[2].toLowerCase() + p.slice(3));
  const settingsText = byRel[CONFIG.settingsSource]?.raw || '';
  const missing = props.filter((p) => !new RegExp(`\\b${p}\\b`).test(settingsText));
  const unknown = new Set();
  for (const p of pages) {
    for (const b of p.blocks) {
      for (const m of b.lines.join('\n').matchAll(/\btestify\s*\{([^}]*)\}/g)) {
        for (const a of m[1].matchAll(/^\s*(\w+)\s*=/gm)) if (!known.has(a[1])) unknown.add(`${a[1]} (${p.rel})`);
      }
    }
    const section = p.raw.split(/^#{2,4}\s+/m).find((s) => /^Gradle extension/i.test(s));
    if (section) for (const m of section.matchAll(/<dt>\s*(?:<b>)?\s*<code>(\w+)<\/code>/g)) if (!known.has(m[1])) unknown.add(`${m[1]} (${p.rel})`);
  }
  const settings = { properties: props, missing, unknown: [...unknown] };

  // Housekeeping: reported, not scored
  const housekeeping = [];
  const sidebars = path.join(SITE, 'versioned_sidebars');
  if (fs.existsSync(sidebars)) {
    for (const f of fs.readdirSync(sidebars)) { const v = f.replace(/^version-/, '').replace(/-sidebars\.json$/, ''); if (!VERSIONS.includes(v)) housekeeping.push(`versioned_sidebars/${f} has no entry in versions.json`); }
  }
  for (const f of walkAll(CONTENT)) if (/\.mdx?$/.test(f) && /Docusaurus in less than 5 minutes/.test(fs.readFileSync(f, 'utf8'))) housekeeping.push(`${path.relative(SITE, f)} is the Docusaurus tutorial page`);
  if (/Please change this to your repo/.test(CONFIG_TEXT)) housekeeping.push(`${path.basename(configFile)} still has the template's "Please change this to your repo" comments`);
  if (fences.untagged) housekeeping.push(`${fences.untagged} code blocks have no language`);

  return { pages: pages.length, withDescription: pages.filter((p) => p.fm.description).length, fences, pseudoLabels, tabs, gradle, externalLinks, terms, titles, misspellings, filler, sentences, stale, setup, requirements, settings, housekeeping };
}

function parseDoc(file) {
  const rel = path.relative(CONTENT, file).split(path.sep).join('/');
  const raw = fs.readFileSync(file, 'utf8');
  const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  const fm = {};
  if (fmMatch) for (const line of fmMatch[1].split(/\r?\n/)) { const kv = line.match(/^([\w-]+):\s*(.*)$/); if (kv) fm[kv[1]] = kv[2].trim(); }
  const body = fmMatch ? raw.slice(fmMatch[0].length) : raw;
  const blocks = []; const kept = []; const headings = [];
  let code = null; let skipping = false;
  for (const line of body.split(/\r?\n/)) {
    const fence = line.match(/^\s*(`{3,}|~{3,})\s*(.*)$/);
    if (code) {
      if (fence && fence[1][0] === code.marker[0] && fence[1].length >= code.marker.length && !fence[2].trim()) { blocks.push(code); code = null; } else code.lines.push(line);
      continue;
    }
    if (fence) { const info = fence[2].trim(); code = { marker: fence[1], info, lang: (info.split(/\s+/)[0] || '').toLowerCase(), lines: [] }; continue; }
    if (skipping) { if (!line.trim()) skipping = false; continue; }
    if (/^import\s/.test(line)) continue;
    if (/^export\s/.test(line)) { skipping = true; continue; }
    const h = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (h) headings.push({ level: h[1].length, text: h[2] });
    kept.push(line);
  }
  const text = kept.join('\n');
  const prose = kept.filter((l) => !/^#{1,6}\s/.test(l) && !/^\s*\|/.test(l) && !/^\s*:::/.test(l)).join('\n')
    .replace(/`[^`\n]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>\n]*>/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/&nbsp;/g, ' ');
  const h1 = fm.title || (headings.find((x) => x.level === 1) || {}).text || '';
  return { rel, raw, fm, blocks, text, prose, headings, h1 };
}

function sentenceLengths(prose) {
  const out = [];
  for (const para of prose.split(/\n\s*\n/)) {
    const isList = /^\s*([-*+]|\d+\.)\s/m.test(para);
    const units = isList ? para.split('\n') : [para.replace(/\s+/g, ' ')];
    for (const unit of units) {
      for (const s of unit.replace(/^\s*([-*+]|\d+\.)\s+/, '').split(/(?<=[.!?])\s+(?=[A-Z0-9"'(])/)) {
        const n = s.split(/\s+/).filter((w) => /[A-Za-z]/.test(w)).length;
        if (n >= 3) out.push(n);
      }
    }
  }
  return out;
}

async function runChecks() {
  const pkg = (p) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')).version; } catch { return null; } };
  const installed = pkg(path.join(SITE, 'node_modules/@docusaurus/core/package.json')) || JSON.parse(fs.readFileSync(path.join(SITE, 'package.json'), 'utf8')).dependencies['@docusaurus/core'];
  let latest = null;
  try { latest = execFileSync('npm', ['view', '@docusaurus/core', 'version'], { cwd: os.tmpdir(), encoding: 'utf8', timeout: 30000, stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { /* offline: T6 compares against an unknown latest */ }
  return { docusaurus: { installed, latest }, lastUpdated: /showLastUpdateTime:\s*true/.test(CONFIG_TEXT) };
}

function checkEditLink(url) {
  if (!url) return null;
  const m = url.match(/^https:\/\/github\.com\/[^/]+\/[^/]+\/(?:tree|edit|blob)\/([^/]+)\/(.+)$/);
  if (!m) return { url, branch: null, branchExists: false, pathExists: false };
  let branchExists = false;
  try { branchExists = execFileSync('git', ['ls-remote', '--heads', 'origin', m[1]], { cwd: REPO, encoding: 'utf8', timeout: 30000 }).trim().length > 0; } catch { /* unreachable remote counts as missing */ }
  return { url, branch: m[1], branchExists, pathExists: fs.existsSync(path.join(REPO, m[2])) };
}

function gitInfo() {
  const git = (...a) => { try { return execFileSync('git', a, { cwd: REPO, encoding: 'utf8' }).trim(); } catch { return ''; } };
  return { commit: git('rev-parse', '--short', 'HEAD'), branch: git('rev-parse', '--abbrev-ref', 'HEAD'), dirty: git('status', '--porcelain', '--', 'docs', ':(exclude)docs/audit').length > 0 };
}

// ---------------------------------------------------------------------------
// Site checks (the served site, in Chrome)
// ---------------------------------------------------------------------------
async function measureSite() {
  const res = await fetch(`${BASE}/sitemap.xml`).catch(() => null);
  if (!res?.ok) throw new Error(`Cannot read ${BASE}/sitemap.xml. Build and serve the site first (see README.md).`);
  const locs = [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const all = [...new Set(locs.map((l) => (l.startsWith(PROD_PREFIX) ? BASE + l.slice(PROD_PREFIX.length) : l)))];
  const rel = (u) => u.slice(BASE.length) || '/';
  const archived = (p) => VERSIONS.some((v) => p === `/docs/${v}` || p.startsWith(`/docs/${v}/`));
  const current = all.filter((u) => { const p = rel(u); return p.startsWith('/docs/') && !archived(p) && !p.startsWith('/docs/tags'); });

  const images = await checkImages(all);
  const markdownPageReachable = (await fetch(`${BASE}/markdown-page`).catch(() => null))?.ok || false;
  const search = args.search ? await searchProbes() : null;

  const chromePath = args.chrome || findChrome();
  if (!chromePath) throw new Error('Chrome not found. Pass --chrome <path> or set CHROME_PATH.');
  const browser = await launchChrome(chromePath);
  try {
    const desktop = await openPage(browser.cdp, { width: 1440, height: 900 });
    const pages = [];
    for (const u of current) {
      await desktop.goto(u);
      pages.push({ path: rel(u), ...(await desktop.run(docPageMetrics)) });
    }
    await desktop.goto(`${BASE}/`);
    const home = await desktop.run(homeMetrics);
    await desktop.screenshot(path.join(SHOTS, 'home-desktop-full.png'), true);
    for (const p of CONFIG.shots) { await desktop.goto(BASE + p); await desktop.screenshot(path.join(SHOTS, `${shotName(p)}-desktop.png`)); }

    const phone = await openPage(browser.cdp, { width: 390, height: 844, mobile: true, scale: 2 });
    for (const p of pages) { await phone.goto(BASE + p.path); p.mobile = await phone.run(mobileMetrics); }
    for (const p of ['/', CONFIG.overviewUrl]) { await phone.goto(BASE + p); await phone.screenshot(path.join(SHOTS, `${shotName(p)}-phone.png`)); }

    const dark = await openPage(browser.cdp, { width: 1440, height: 900, theme: 'dark' });
    await dark.goto(`${BASE}/`);
    const homeDark = await dark.run(homeMetrics);
    await dark.screenshot(path.join(SHOTS, 'home-desktop-dark.png'));
    await dark.goto(BASE + CONFIG.overviewUrl);
    const overviewDark = await dark.run(docPageMetrics);
    await dark.screenshot(path.join(SHOTS, `${shotName(CONFIG.overviewUrl)}-desktop-dark.png`));

    // Sidebar labels are the same on most pages: keep one sorted list per run.
    const sidebarLabels = [...new Set(pages.flatMap((p) => p.sidebarLabels))].sort();
    for (const p of pages) delete p.sidebarLabels;
    return { pagesCrawled: pages.length, pages, sidebarLabels, home, homeDark, overviewDark: { linkContrast: overviewDark.linkContrast }, images, markdownPageReachable, search };
  } finally {
    await browser.close();
  }
}

async function checkImages(urls) {
  const origin = new URL(BASE).origin;
  const status = new Map();
  const broken = []; let external = 0;
  const check = (abs) => { if (!status.has(abs)) status.set(abs, fetch(abs).then(async (r) => { await r.arrayBuffer(); return r.ok; }).catch(() => false)); return status.get(abs); };
  await pool(urls, 8, async (u) => {
    const html = await fetch(u).then((r) => r.text()).catch(() => '');
    for (const m of html.matchAll(/<img\b[^>]*?\ssrc="([^"]+)"/g)) {
      const src = m[1].replace(/&amp;/g, '&');
      if (src.startsWith('data:')) continue;
      const abs = new URL(src, u).href;
      if (!abs.startsWith(origin)) { external++; continue; }
      if (!(await check(abs))) broken.push({ page: u.slice(BASE.length), src });
    }
  });
  return { pages: urls.length, broken, externalNotChecked: external };
}

async function searchProbes() {
  const appId = cfg(/appId:\s*['"]([^'"]+)['"]/); const apiKey = cfg(/apiKey:\s*['"]([^'"]+)['"]/); const indexName = cfg(/indexName:\s*['"]([^'"]+)['"]/);
  if (!appId || !apiKey || !indexName) return { skipped: 'no Algolia settings in the config' };
  const query = async (q, facets) => {
    const body = { query: q, hitsPerPage: 3, attributesToRetrieve: ['url'], attributesToHighlight: [], attributesToSnippet: [] };
    if (facets) body.facetFilters = [['language:en'], ['docusaurus_tag:default', 'docusaurus_tag:docs-default-current']];
    const r = await fetch(`https://${appId}-dsn.algolia.net/1/indexes/${indexName}/query`, { method: 'POST', headers: { 'X-Algolia-API-Key': apiKey, 'X-Algolia-Application-Id': appId, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return ((await r.json()).hits || []).map((h) => h.url);
  };
  let unfiltered = false;
  const results = [];
  for (const probe of SEARCH_PROBES) results.push({ query: probe.query, urls: await query(probe.query, true), expect: probe.expect });
  if (results.every((r) => r.urls.length === 0)) { unfiltered = true; for (const r of results) r.urls = await query(r.query, false); }
  const out = results.map((r) => ({ query: r.query, expect: String(r.expect), urls: r.urls, pass: r.urls.some((u) => r.expect.test(u)) }));
  return { results: out, passed: out.filter((r) => r.pass).length, unfiltered };
}

// These run inside the page. They get the helpers from pageHelpers() as their first argument.
function pageHelpers() {
  const q = (s, r = document) => r.querySelector(s);
  const qa = (s, r = document) => [...r.querySelectorAll(s)];
  const parseColor = (s) => {
    const m = s && s.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const lum = ({ r, g, b }) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const background = (el) => {
    for (let e = el; e; e = e.parentElement) { const c = parseColor(getComputedStyle(e).backgroundColor); if (c && c.a > 0.5) return c; }
    return { r: 255, g: 255, b: 255, a: 1 };
  };
  const contrast = (el) => {
    if (!el) return null;
    const fg = lum(parseColor(getComputedStyle(el).color)); const bg = lum(background(el));
    return Math.round(((Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05)) * 100) / 100;
  };
  const isLarge = (el) => { const s = getComputedStyle(el); const px = parseFloat(s.fontSize); return px >= 24 || (px >= 18.66 && Number(s.fontWeight) >= 700); };
  return { q, qa, contrast, isLarge };
}

function docPageMetrics({ q, qa, contrast }) {
  const main = q('main') || document.body;
  const markdown = q('article .markdown') || q('.markdown');
  const md = markdown || main;
  // Characters per line: count the characters on each rendered line of the first
  // paragraph that spans at least three lines, and take the median of its full lines.
  let cpl = null;
  const para = qa('p', md).find((p) => p.getBoundingClientRect().height >= 3 * parseFloat(getComputedStyle(p).lineHeight));
  if (para) {
    const lineHeight = parseFloat(getComputedStyle(para).lineHeight);
    const top = para.getBoundingClientRect().top;
    const perLine = new Map();
    const range = document.createRange();
    const walker = document.createTreeWalker(para, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      for (let i = 0; i < node.length; i++) {
        range.setStart(node, i); range.setEnd(node, i + 1);
        const r = range.getClientRects()[0];
        if (!r) continue;
        const line = Math.floor((r.top + r.height / 2 - top) / lineHeight);
        perLine.set(line, (perLine.get(line) || 0) + 1);
      }
    }
    const full = [...perLine.entries()].sort((a, b) => a[0] - b[0]).slice(0, -1).map(([, n]) => n).sort((a, b) => a - b);
    if (full.length) cpl = full[Math.floor(full.length / 2)];
  }
  const link = qa('p a[href]', md).find((a) => !a.closest('[class*="admonition"], .alert'));
  // Authored headings only: Docusaurus 2 renders admonition titles as <h5>, which is a theme issue (T6).
  const headings = qa('h1, h2, h3, h4, h5, h6', main).filter((h) => !h.closest('nav, footer'));
  const admonitionHeadings = headings.filter((h) => h.closest('[class*="admonition"]')).length;
  const levels = headings.filter((h) => !h.closest('[class*="admonition"]')).map((h) => Number(h.tagName[1]));
  let headingSkips = 0; let prev = 1;
  for (const l of levels) { if (l > prev + 1) headingSkips++; prev = l; }
  const cards = qa('a.card', main);
  return {
    title: document.title,
    notFound: /page not found/i.test(document.title),
    description: q('meta[name="description"]')?.content || '',
    ogImage: !!q('meta[property="og:image"]'),
    height: document.documentElement.scrollHeight,
    cpl,
    linkContrast: contrast(link),
    headingSkips,
    admonitionHeadings,
    h2: markdown ? qa('h2', markdown).length : 0,
    toc: qa('.table-of-contents a').length,
    imgsNoAlt: qa('img', md).filter((i) => !i.hasAttribute('alt')).length,
    figures: qa('img', md).filter((i) => i.naturalWidth >= 200).length + qa('svg', md).filter((s) => s.getBoundingClientRect().width >= 200).length + qa('.docusaurus-mermaid-container', md).length,
    editUrl: q('a.theme-edit-this-page')?.href || null,
    breadcrumbs: qa('.breadcrumbs__item').map((li) => li.innerText.trim()).filter(Boolean),
    pager: !!q('.pagination-nav'),
    sidebarLabels: qa('.theme-doc-sidebar-menu a.menu__link').map((a) => a.innerText.trim()).filter(Boolean),
    cards: cards.length,
    // Docusaurus 2 puts the ellipsis on the card's <h2>; Docusaurus 3 puts it on a <span> inside it.
    cardsTruncated: cards.filter((c) => qa('h2, h2 *, [class*="cardTitle"]', c).some((t) => t.clientWidth > 0 && t.scrollWidth > t.clientWidth + 1)).length,
    emojiCards: cards.filter((c) => /^(📄|🗃|🔗)/u.test(c.innerText.trim())).length,
  };
}

function homeMetrics({ q, qa, contrast, isLarge }) {
  const hero = q('header.hero, .hero, header[class*="hero"]');
  const outsideChrome = (e) => !e.closest('nav, footer');
  const root = getComputedStyle(document.documentElement);
  return {
    description: q('meta[name="description"]')?.content || '',
    ogImage: !!q('meta[property="og:image"]'),
    hasCode: qa('pre, code').filter(outsideChrome).length > 0,
    rasterImages: qa('img, video, picture').filter(outsideChrome).filter((e) => !(e.tagName === 'IMG' && /\.svg(\?|$)/i.test(e.currentSrc || e.src))).length,
    heroText: hero ? qa('h1, p', hero).map((el) => { const c = contrast(el); const large = isLarge(el); return { text: el.innerText.trim().slice(0, 40), contrast: c, large, pass: c >= (large ? 3 : 4.5) }; }) : [],
    navLeft: qa('.navbar__items:not(.navbar__items--right) > .navbar__item').map((e) => e.innerText.trim()).filter(Boolean),
    versions: Math.max(0, ...qa('.navbar .dropdown').map((d) => qa('.dropdown__menu a', d).length)),
    footerLinks: qa('footer a').length,
    palette: Object.fromEntries(['', '-dark', '-darker', '-darkest', '-light', '-lighter', '-lightest'].map((s) => [`primary${s}`, root.getPropertyValue(`--ifm-color-primary${s}`).trim()])),
  };
}

function mobileMetrics({ q, qa }) {
  const md = q('article .markdown') || q('.markdown') || q('main') || document.body;
  return { overflow: document.documentElement.scrollWidth > window.innerWidth + 1, wideTables: qa('table', md).filter((t) => t.scrollWidth > t.clientWidth + 2).length };
}

// ---------------------------------------------------------------------------
// A minimal Chrome DevTools Protocol client
// ---------------------------------------------------------------------------
function findChrome() {
  return [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((c) => c && fs.existsSync(c));
}

async function launchChrome(chromePath) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'testify-docs-audit-'));
  const proc = spawn(chromePath, ['--headless', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check',
    '--hide-scrollbars', '--force-color-profile=srgb', '--mute-audio', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((resolve, reject) => {
    let log = '';
    const timer = setTimeout(() => reject(new Error(`Chrome did not start:\n${log}`)), 30000);
    proc.stderr.on('data', (d) => { log += d; const m = log.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(timer); resolve(m[1]); } });
    proc.on('exit', (code) => { clearTimeout(timer); reject(new Error(`Chrome exited with ${code}:\n${log}`)); });
  });
  const cdp = await Cdp.connect(wsUrl);
  return {
    cdp,
    close: async () => {
      await cdp.send('Browser.close').catch(() => {});
      proc.kill();
      await new Promise((r) => setTimeout(r, 500));
      fs.rmSync(profile, { recursive: true, force: true });
    },
  };
}

class Cdp {
  static async connect(url) {
    const ws = new WebSocket(url);
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = () => reject(new Error('Could not connect to Chrome')); });
    return new Cdp(ws);
  }

  constructor(ws) {
    this.ws = ws; this.nextId = 0; this.pending = new Map(); this.listeners = new Set();
    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id !== undefined) {
        const p = this.pending.get(msg.id);
        if (!p) return;
        this.pending.delete(msg.id);
        if (msg.error) p.reject(new Error(`${p.method}: ${msg.error.message}`)); else p.resolve(msg.result);
        return;
      }
      for (const l of this.listeners) l(msg);
    };
  }

  send(method, params = {}, sessionId) {
    const id = ++this.nextId;
    this.ws.send(JSON.stringify(sessionId ? { id, method, params, sessionId } : { id, method, params }));
    return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject, method }));
  }

  once(method, sessionId, timeoutMs = 30000) {
    return new Promise((resolve, reject) => {
      const listener = (msg) => { if (msg.method === method && msg.sessionId === sessionId) { clearTimeout(timer); this.listeners.delete(listener); resolve(msg.params); } };
      const timer = setTimeout(() => { this.listeners.delete(listener); reject(new Error(`Timed out waiting for ${method}`)); }, timeoutMs);
      this.listeners.add(listener);
    });
  }
}

async function openPage(cdp, { width, height, mobile = false, scale = 1, theme = 'light' }) {
  const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
  const send = (method, params) => cdp.send(method, params, sessionId);
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `try { localStorage.setItem('theme', ${JSON.stringify(theme)}); } catch (e) {}` });
  const page = {
    async goto(url) {
      const loaded = cdp.once('Page.loadEventFired', sessionId);
      const nav = await send('Page.navigate', { url });
      if (nav.errorText) throw new Error(`${url}: ${nav.errorText}`);
      await loaded;
      await new Promise((r) => setTimeout(r, 300));
    },
    async run(fn) {
      const expression = `(async () => { const helpers = (${pageHelpers.toString()})(); return await (${fn.toString()})(helpers); })()`;
      const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    },
    async screenshot(file, fullPage = false) {
      const params = { format: 'png' };
      if (fullPage) {
        const h = await page.run(() => document.documentElement.scrollHeight);
        Object.assign(params, { captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: Math.min(h, 16000), scale: 1 } });
      }
      const { data } = await send('Page.captureScreenshot', params);
      fs.writeFileSync(file, Buffer.from(data, 'base64'));
    },
  };
  return page;
}

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------
function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) continue;
    const key = argv[i].slice(2); const next = argv[i + 1];
    if (next === undefined || next.startsWith('--')) out[key] = true; else { out[key] = next; i++; }
  }
  return out;
}

function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('_') || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p)); else if (/\.mdx?$/.test(e.name)) out.push(p);
  }
  return out.sort();
}

function walkAll(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walkAll(path.join(dir, e.name)) : [path.join(dir, e.name)]));
}

async function pool(items, size, fn) {
  const queue = [...items];
  await Promise.all(Array.from({ length: size }, async () => { while (queue.length) await fn(queue.shift()); }));
}

function paletteSpread(palette) {
  const hues = Object.values(palette || {}).map(hue).filter((h) => h !== null);
  if (!hues.length) return 0;
  const base = hues[0];
  return Math.round(Math.max(...hues.map((h) => { const d = Math.abs(h - base) % 360; return d > 180 ? 360 - d : d; })));
}

function hue(color) {
  let r; let g; let b;
  const hex = color.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const h = hex[1].length === 3 ? hex[1].split('').map((c) => c + c).join('') : hex[1];
    [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  } else {
    const m = color.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    [r, g, b] = m[1].split(/[\s,/]+/).slice(0, 3).map((v) => Number(v) / 255);
  }
  const max = Math.max(r, g, b); const min = Math.min(r, g, b); const d = max - min;
  if (d === 0) return null;
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}

function median(values) {
  const s = [...values].sort((a, b) => a - b);
  if (!s.length) return null;
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
}

function shotName(p) { return p === '/' ? 'home' : p.replace(/^\/+/, '').replace(/[/]+/g, '-'); }
function round1(n) { return Math.round(n * 10) / 10; }
function round2(n) { return Math.round(n * 100) / 100; }

await main();
