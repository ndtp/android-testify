/**
 * The docs style rules that can be checked by a script, shared by `yarn lint`
 * (scripts/lint-docs.mjs) and the docs audit (audit/measure.mjs), so the two can't drift.
 * STYLE.md explains each rule. Change both together.
 */

// Folders of task pages, whose titles start with a verb. Relative to docs/.
export const TASK_PAGE_DIRS = ['get-started/', 'guides/', 'troubleshooting/', 'extensions/'];

// Pages left out of the terminology and filler checks: they record names as they were.
export const EXCLUDE_FROM_PROSE = [/(^|\/)changelog(-[\w-]+)?\.mdx?$/, /(^|\/)migrat(ion|e-to-\d+)\.mdx?$/];

// The preferred term, then the variants to avoid, as [label, pattern]. Checked outside
// code blocks. proseOnly terms are also skipped inside inline code, links and JSX.
export const TERMS = [
  { preferred: 'ScreenshotRule', avoid: [['ScreenshotTestRule', /\bScreenshotTestRule\b/g]] },
  { preferred: 'SD card', avoid: [['SDCard', /\bSDCard\b/g], ['SDCARD', /\bSDCARD\b/g], ['SD Card', /\bSD Card\b/g]] },
  { preferred: 'Gradle Managed Device', avoid: [['Gradle managed device', /\b[Gg]radle managed devices?\b/g]] },
  { preferred: 'Changelog', avoid: [['Change Log', /\bChange Log\b/g]] },
  { preferred: 'IntelliJ', avoid: [['Intellij', /\bIntellij\b/g]] },
  { preferred: 'Gradle', avoid: [['gradle (lower case, in prose)', /(?<![\w./:-])gradle(?![\w./-])/g]], proseOnly: true },
];

// Known misspellings. Add any new ones you find.
export const MISSPELLINGS = [
  'accomodate', 'accross', 'acheive', 'adress', 'arguement', 'begining', 'beleive', 'calender',
  'commited', 'compatability', 'definately', 'dependancy', 'embarass', 'enviroment', 'existant',
  'existance', 'gralde', 'independant', 'instantiatiation', 'lenght', 'neccessary', 'occured',
  'occurence', 'paramater', 'paramaters', 'persistant', 'preferrable', 'publically', 'recieve',
  'reccomend', 'recomend', 'refered', 'retreive', 'scaneario', 'seperate', 'sucess', 'succesful',
  'successfull', 'teh', 'truely', 'untill', 'visable', 'wich', 'writting',
];

// Filler words.
export const FILLER = /\b(easily|simply|seamless(?:ly)?|obviously|of course|just)\b/gi;

// First words that make a title imperative. Add a verb here when a new title needs one.
export const IMPERATIVE = new Set(('add apply avoid build capture change check choose clear compare configure create ' +
  'customize debug define diagnose disable enable exclude fix force generate get handle ignore increase inject ' +
  'install integrate keep learn limit match migrate mock pass perform place prepare provide pull read record ' +
  'remove replace review run select set share specify split start take test troubleshoot turn understand update ' +
  'use verify wait write').split(' '));

// Code block languages treated as console output, and the longest a console block may be.
export const CONSOLE_LANGS = ['shell-session', 'console', 'text', 'plaintext', 'log', 'output', ''];
export const MAX_CONSOLE_LINES = 40;

// A bold line naming a build file, used instead of a code block title.
export const PSEUDO_LABEL = /^\s*\*\*[^*]*\b(build\.gradle(\.kts)?|settings\.gradle(\.kts)?|AndroidManifest\.xml|libs\.versions\.toml|gradle\.properties)\b[^*]*\*\*\s*$/i;

// The longest sidebar label, in characters.
export const MAX_SIDEBAR_LABEL = 32;

// Admonition types to use. Docusaurus 3 keeps `caution` only as a legacy alias for `warning`.
export const ADMONITIONS = ['note', 'tip', 'warning', 'danger'];

// Tab groups: a tab set whose values all belong to one group must use that groupId,
// in this order.
export const TAB_GROUPS = {
  'gradle-dsl': ['kotlin', 'groovy', 'catalog'],
  rule: ['scenario', 'rule'],
  toolkit: ['compose', 'views'],
  cpu: ['x86_64', 'arm64'],
};

/**
 * Splits a Markdown or MDX document into front matter, code blocks, and the lines
 * outside code blocks (`kept`, with 1-based line numbers), leaving out import and
 * export statements.
 */
export function splitMarkdown(raw) {
  const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  const fm = {};
  if (fmMatch) for (const line of fmMatch[1].split(/\r?\n/)) { const kv = line.match(/^([\w-]+):\s*(.*)$/); if (kv) fm[kv[1]] = kv[2].trim(); }
  const offset = fmMatch ? fmMatch[0].split(/\r?\n/).length - 1 : 0;
  const body = fmMatch ? raw.slice(fmMatch[0].length) : raw;
  const blocks = []; const kept = []; const headings = [];
  let code = null; let skipping = false;
  body.split(/\r?\n/).forEach((line, i) => {
    const n = i + 1 + offset;
    const fence = line.match(/^\s*(`{3,}|~{3,})\s*(.*)$/);
    if (code) {
      if (fence && fence[1][0] === code.marker[0] && fence[1].length >= code.marker.length && !fence[2].trim()) { blocks.push(code); code = null; } else code.lines.push(line);
      return;
    }
    if (fence) { const info = fence[2].trim(); code = { marker: fence[1], info, lang: (info.split(/\s+/)[0] || '').toLowerCase(), lines: [], line: n }; return; }
    if (skipping) { if (!line.trim()) skipping = false; return; }
    if (/^import\s/.test(line)) return;
    if (/^export\s/.test(line)) { skipping = true; return; }
    const h = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (h) headings.push({ level: h[1].length, text: h[2], line: n });
    kept.push({ line: n, text: line });
  });
  return { fm, blocks, kept, headings };
}

/** Prose only: no headings, tables, admonition fences, inline code, link targets, JSX or URLs. */
export function cleanProse(lines) {
  return lines.filter((l) => !/^#{1,6}\s/.test(l) && !/^\s*\|/.test(l) && !/^\s*:::/.test(l)).join('\n')
    .replace(/`[^`\n]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>\n]*>/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/&nbsp;/g, ' ');
}
