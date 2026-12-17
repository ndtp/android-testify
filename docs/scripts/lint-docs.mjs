#!/usr/bin/env node
/**
 * Checks the current docs (docs/docs) against the rules in STYLE.md that a script can check.
 * Reads files only: it doesn't build or deploy the site.
 *
 *   node scripts/lint-docs.mjs [files...]    (or: yarn lint)
 *
 * With no files, checks every page. Prints one line per problem and exits 1 if there are any.
 * To allow one exception, put {/* style-ignore: <rule> *\/} on the line before it.
 * Needs Node 20 or later. No npm packages.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  TASK_PAGE_DIRS, EXCLUDE_FROM_PROSE, TERMS, MISSPELLINGS, FILLER, IMPERATIVE, CONSOLE_LANGS, MAX_CONSOLE_LINES,
  PSEUDO_LABEL, MAX_SIDEBAR_LABEL, ADMONITIONS, TAB_GROUPS, splitMarkdown, cleanProse,
} from './style-rules.mjs';

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = path.join(SITE, 'docs');

const RULES = {
  'front-matter': 'every page has a description, and a sidebar_label of at most 32 characters',
  title: 'task page titles start with a verb',
  heading: 'headings go down one level at a time',
  term: 'use the preferred term',
  filler: 'no filler words',
  spelling: 'no known misspellings',
  'code-language': 'every code block names its language',
  'code-title': 'name a file with a code block title, not a bold line',
  console: `console output is at most ${MAX_CONSOLE_LINES} lines`,
  tabs: 'recurring tab sets use their groupId, in the standard order',
  'external-link': 'external links are plain links: the site adds the icon',
  'link-text': 'link text says where the link goes',
  'image-alt': 'every image has alt text',
  admonition: `admonitions are ${ADMONITIONS.join(', ')}`,
  version: 'snippets install the version in TESTIFY_VERSION',
};

// The release the docs describe, from docusaurus.config.js.
const TESTIFY_VERSION = fs.readFileSync(path.join(SITE, 'docusaurus.config.js'), 'utf8').match(/const TESTIFY_VERSION = '([^']+)'/)[1];
// Ways a snippet names the Testify version to install.
const VERSION_PATTERNS = [
  /\bdev\.testify:[\w-]+:(\d+\.\d+\.\d+[\w.-]*)/g,
  /\bid\s*\(?\s*["']dev\.testify["']\s*\)?\s+version\s+["'](\d+\.\d+\.\d+[\w.-]*)["']/g,
  /^\s*testify\s*=\s*["'](\d+\.\d+\.\d+[\w.-]*)["']/g,
];
// Release notes and upgrade guides name old versions on purpose.
const VERSION_EXEMPT = /^releases\//;

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const f = path.join(dir, e.name);
    return e.isDirectory() ? walk(f) : /\.mdx?$/.test(e.name) ? [f] : [];
  });
}

function lintFile(file) {
  const rel = path.relative(CONTENT, file).split(path.sep).join('/');
  const raw = fs.readFileSync(file, 'utf8');
  const lines = raw.split(/\r?\n/);
  const { fm, blocks, kept, headings } = splitMarkdown(raw);
  const problems = [];
  const report = (line, rule, message) => {
    const before = lines[line - 2] || '';
    const ignored = before.match(/\{\/\*\s*style-ignore:\s*([\w\s,-]+?)\s*\*\/\}/);
    if (ignored && ignored[1].split(/[\s,]+/).includes(rule)) return;
    problems.push({ file: path.relative(SITE, file), line, rule, message });
  };
  const prose = !EXCLUDE_FROM_PROSE.some((re) => re.test(rel));

  // Front matter
  if (!fm.description) report(1, 'front-matter', 'add a description to the front matter');
  const label = (fm.sidebar_label || '').replace(/^["']|["']$/g, '');
  if (label.length > MAX_SIDEBAR_LABEL) report(1, 'front-matter', `sidebar_label is ${label.length} characters; keep it to ${MAX_SIDEBAR_LABEL}`);

  // Title
  const h1 = headings.find((h) => h.level === 1);
  const title = (fm.title || h1?.text || '').replace(/^["']|["']$/g, '');
  if (TASK_PAGE_DIRS.some((d) => rel.startsWith(d)) && title && !/overview|reference/i.test(title)) {
    const first = title.replace(/^[^A-Za-z@]+/, '').split(/\s+/)[0];
    if (!IMPERATIVE.has(first.toLowerCase())) report(h1?.line || 1, 'title', `"${title}" doesn't start with a verb. Use the imperative, such as "Record a baseline". If it does, add "${first.toLowerCase()}" to IMPERATIVE in scripts/style-rules.mjs`);
  }

  // Headings
  let previous = 1;
  for (const h of headings) {
    if (h.level > previous + 1) report(h.line, 'heading', `"${h.text}" is H${h.level} after H${previous}; use H${previous + 1}`);
    previous = h.level;
  }

  // Lines outside code blocks
  const missRe = new RegExp(`\\b(${MISSPELLINGS.join('|')})\\b`, 'gi');
  for (const { line, text } of kept) {
    const clean = cleanProse([text]);
    if (prose) {
      for (const t of TERMS) {
        for (const [variant, re] of t.avoid) {
          const target = t.proseOnly ? clean : text.replace(/https?:\/\/\S+/g, ' ');
          if (target.match(re)) report(line, 'term', `use "${t.preferred}", not "${variant}"`);
        }
      }
      for (const m of clean.matchAll(FILLER)) report(line, 'filler', `cut "${m[1]}"`);
    }
    for (const m of clean.matchAll(missRe)) report(line, 'spelling', `"${m[1]}" is misspelled`);
    if (PSEUDO_LABEL.test(text)) report(line, 'code-title', 'put the file name in the code block\'s title="…" instead');
    if (/<OpenNew\b/.test(text)) report(line, 'external-link', 'remove <OpenNew />: the site marks external links itself');
    for (const m of text.matchAll(/\[(here|click here|this|this page|link|more)\]\(/gi)) report(line, 'link-text', `"${m[1]}" as link text: use the page or section title`);
    if (/<img\b(?![^>]*\balt=)[^>]*>/i.test(text) || /!\[\s*\]\(/.test(text)) report(line, 'image-alt', 'add alt text that says what the image shows');
    const adm = text.match(/^\s*:::(\w+)/);
    if (adm && !ADMONITIONS.includes(adm[1])) report(line, 'admonition', `:::${adm[1]} isn't one of ${ADMONITIONS.join(', ')}`);
  }

  // Code blocks
  for (const b of blocks) {
    if (!b.lang) report(b.line, 'code-language', 'name the language, for example ```kotlin or ```shell-session');
    if (b.lang && CONSOLE_LANGS.includes(b.lang) && b.lines.length > MAX_CONSOLE_LINES && !/changelog/.test(rel)) {
      report(b.line, 'console', `${b.lines.length} lines of output; keep the lines that matter, at most ${MAX_CONSOLE_LINES}`);
    }
  }

  // Versions in snippets
  if (!VERSION_EXEMPT.test(rel)) {
    lines.forEach((text, i) => {
      for (const re of VERSION_PATTERNS) {
        for (const m of text.matchAll(re)) {
          if (m[1] !== TESTIFY_VERSION) report(i + 1, 'version', `${m[1]} isn't the current release, ${TESTIFY_VERSION} (TESTIFY_VERSION in docusaurus.config.js)`);
        }
      }
    });
  }

  // Tab sets
  const body = lines.map((l, i) => ({ l, n: i + 1 }));
  for (let i = 0; i < body.length; i++) {
    const open = body[i].l.match(/^\s*<Tabs\b([^>]*)>/);
    if (!open) continue;
    const values = [];
    let j = i + 1;
    for (; j < body.length && !/^\s*<\/Tabs>/.test(body[j].l); j++) {
      const v = body[j].l.match(/^\s*<TabItem\b[^>]*\bvalue="([^"]+)"/);
      if (v) values.push(v[1]);
    }
    const groupId = (open[1].match(/groupId="([^"]+)"/) || [])[1];
    for (const [group, order] of Object.entries(TAB_GROUPS)) {
      if (values.length < 2 || !values.every((v) => order.includes(v))) continue;
      if (groupId !== group) report(body[i].n, 'tabs', `tabs ${values.join(', ')} need groupId="${group}"`);
      const sorted = [...values].sort((a, b) => order.indexOf(a) - order.indexOf(b));
      if (sorted.join() !== values.join()) report(body[i].n, 'tabs', `order the tabs ${sorted.join(', ')}`);
    }
    i = j;
  }
  return problems;
}

const args = process.argv.slice(2);
const files = args.length ? args.map((f) => path.resolve(f)).filter((f) => f.startsWith(CONTENT + path.sep) && /\.mdx?$/.test(f)) : walk(CONTENT);
const problems = files.flatMap(lintFile);
for (const p of problems) console.log(`${p.file}:${p.line}  ${p.rule}  ${p.message}`);
if (problems.length) {
  const n = new Set(problems.map((p) => p.file)).size;
  console.log(`\n${problems.length} problem${problems.length === 1 ? '' : 's'} in ${n} file${n === 1 ? '' : 's'}. See STYLE.md.`);
  process.exit(1);
}
console.log(`${files.length} pages checked: no problems.`);
