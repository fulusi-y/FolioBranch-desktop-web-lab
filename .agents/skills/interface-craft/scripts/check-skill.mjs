#!/usr/bin/env node
/**
 * Portable self-check for the unified interface-craft skill.
 * Validates frontmatter, budget, links, code fences, indexes, evals, and portability.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const skillDir = path.resolve(__dirname, '..');

const errors = [];
const fail = (msg) => errors.push(msg);
const read = (p) => fs.readFileSync(p, 'utf8');
const rel = (p) => path.relative(skillDir, p).replaceAll('\\', '/');

function walk(dir, filter) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full, filter));
    else if (!filter || filter(full)) out.push(full);
  }
  return out;
}

// 1. SKILL.md frontmatter and size budget
const skillPath = path.join(skillDir, 'SKILL.md');
if (!fs.existsSync(skillPath)) {
  fail('SKILL.md missing');
} else {
  const skill = read(skillPath).replace(/\r\n/g, '\n');
  const fmMatch = skill.match(/^---\n([\s\S]*?)\n---\n/);
  if (!fmMatch) {
    fail('SKILL.md frontmatter missing');
  } else {
    const block = fmMatch[1];
    const nameMatch = block.match(/^name:\s*(.+)$/m);
    const name = nameMatch ? nameMatch[1].trim().replace(/^["']|["']$/g, '') : '';
    if (name !== 'interface-craft') fail(`unexpected name: ${name}`);

    const descMatch = block.match(/^description:\s*>-?\s*\n((?:\s{2,}.+\n?)+)/m);
    const desc = descMatch
      ? descMatch[1]
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean)
          .join(' ')
      : '';
    if (!desc) fail('description missing');
    if (desc.length > 1024) fail(`description too long: ${desc.length} > 1024`);
    if (!/Use when/.test(desc)) fail('description missing "Use when"');
    if (!/Not for/.test(desc)) fail('description missing "Not for"');
    if (!/^metadata:\s*$/m.test(block) || !/^\s{2}version:\s*"\d+\.\d+\.\d+"/m.test(block)) {
      fail('metadata.version missing or not semver');
    }
  }

  const lines = skill.split('\n').length;
  const nonWsChars = skill.replace(/\s+/g, '').length;
  if (lines >= 500) fail(`SKILL.md too long: ${lines} lines (budget <500)`);
  if (nonWsChars > 12000) fail(`SKILL.md body too long: ${nonWsChars} non-whitespace chars (budget <12000)`);
}

// 2. Markdown links and code fences
const mdFiles = walk(skillDir, (file) => file.endsWith('.md'));
for (const file of mdFiles) {
  const text = read(file).replace(/\r\n/g, '\n');
  if (((text.match(/^```/gm) || []).length % 2) !== 0) fail(`unbalanced code fences: ${rel(file)}`);
  const linkRe = /\[[^\]]*\]\(([^)]+)\)/g;
  let match;
  while ((match = linkRe.exec(text))) {
    const target = match[1].trim();
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    const clean = target.split('#')[0];
    if (!clean) continue;
    const resolved = path.resolve(path.dirname(file), clean);
    if (!fs.existsSync(resolved)) fail(`broken link in ${rel(file)}: ${target}`);
  }
}

// 3. References / templates indexes cover every file
for (const sub of ['references', 'templates']) {
  const dir = path.join(skillDir, sub);
  const index = path.join(dir, 'README.md');
  if (!fs.existsSync(index)) {
    fail(`missing ${sub}/README.md index`);
    continue;
  }
  const indexText = read(index);
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.md') && f !== 'README.md')) {
    if (!indexText.includes(file)) fail(`${sub}/${file} not listed in ${sub}/README.md`);
  }
}

const resourceTable = fs.existsSync(skillPath) ? read(skillPath) : '';
for (const sub of ['references', 'templates', 'scripts']) {
  const dir = path.join(skillDir, sub);
  if (!fs.existsSync(dir)) continue;
  for (const file of fs.readdirSync(dir).filter((f) => fs.statSync(path.join(dir, f)).isFile())) {
    if (file === 'README.md') continue;
    if (!resourceTable.includes(`${sub}/${file}`)) {
      fail(`${sub}/${file} not referenced in SKILL.md resource table`);
    }
  }
}

// 4. Evals structure
const evalPath = path.join(skillDir, 'evals', 'trigger_queries.json');
if (!fs.existsSync(evalPath)) {
  fail('evals/trigger_queries.json missing');
} else {
  try {
    const items = JSON.parse(read(evalPath));
    if (!Array.isArray(items)) fail('evals must be a JSON array');
    else {
      if (!items.some((x) => x.should_trigger === true)) fail('evals missing positive query');
      if (!items.some((x) => x.should_trigger === false)) fail('evals missing negative query');
      items.forEach((item, i) => {
        if (typeof item.query !== 'string' || !item.query.trim()) fail(`eval[${i}] missing query`);
        if (typeof item.should_trigger !== 'boolean') fail(`eval[${i}] should_trigger not boolean`);
        if (typeof item.rationale !== 'string' || !item.rationale.trim()) fail(`eval[${i}] missing rationale`);
      });
    }
  } catch (err) {
    fail(`evals JSON parse error: ${err.message}`);
  }
}

// 5. Portability check: ensure no host-project hardcoding leaks back in
const forbiddenTokens = ['FolioBranch', 'foliobranch', 'MarketingPage', 'BrowserClipper', 'ui-modernization'];
for (const file of [...mdFiles, evalPath]) {
  if (!fs.existsSync(file)) continue;
  const content = read(file);
  for (const token of forbiddenTokens) {
    if (content.includes(token)) {
      fail(`non-portable reference "${token}" found in ${rel(file)}`);
    }
  }
}

const result = {
  ok: errors.length === 0,
  skill: 'interface-craft',
  markdownFiles: mdFiles.length,
  errors,
};

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(result, null, 2));
} else if (result.ok) {
  console.log(`[interface-craft] check passed (${mdFiles.length} markdown files)`);
} else {
  console.error(`[interface-craft] ${errors.length} error(s):`);
  for (const e of errors) console.error(`  - ${e}`);
}

process.exit(result.ok ? 0 : 1);
