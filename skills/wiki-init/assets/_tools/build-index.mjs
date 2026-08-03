#!/usr/bin/env node
// vault CLAUDE.md 書込権: mirror（このスクリプトが生成・上書きする。10_Wiki/index.md を手編集しない）
//
// 使い方: node _tools/build-index.mjs [vaultルート]
//   引数省略時は process.cwd() をvaultルートとみなす。
//
// 仕様（20_Projects/LLM Wiki化/docs/skill-migration.md SM-A2）:
//   1. wikilink抽出は [[名]] / ![[名]] / [[名|表示]] の3形式を扱う
//   2. 壊れたfrontmatterはスキップして警告行を出す
//   3. summary欠落ノートはINDEXに載せない
//   4. 一時ファイル→アトミックrenameで生成する
//   5. index先頭に生成時刻と件数を持たせる

import { readFileSync, writeFileSync, renameSync } from 'node:fs';
import path from 'node:path';
import { walkMarkdown, parseFrontmatter, extractWikilinks } from './lib/notes.mjs';

const CATEGORY_DIRS = [
  'Summaries',
  'Concepts',
  'Claims',
  'Entities/People',
  'Entities/Roles',
  'Entities/Tools',
  'Maps',
];

export function buildIndex(root, { now = new Date().toISOString() } = {}) {
  const wikiDir = path.join(root, '10_Wiki');
  const files = CATEGORY_DIRS.flatMap((category) =>
    walkMarkdown(path.join(wikiDir, category)).map((file) => ({ file, category }))
  );

  const notes = [];
  const titleIndex = new Map();
  const warnings = [];
  let skippedNoSummary = 0;

  for (const { file, category } of files) {
    const raw = readFileSync(file, 'utf8');
    const parsed = parseFrontmatter(raw);
    if (!parsed.ok) {
      warnings.push(`壊れたfrontmatter: ${path.relative(root, file)}`);
      continue;
    }
    const { fm, body } = parsed;
    const title = path.basename(file, '.md');
    const summary = (fm.summary || '').trim();
    if (!summary) {
      skippedNoSummary++;
      continue;
    }
    const aliases = Array.isArray(fm.aliases) ? fm.aliases : fm.aliases ? [fm.aliases] : [];
    const links = extractWikilinks(body);
    const note = { title, category, summary, links, s: 0, l: 0 };
    notes.push(note);
    titleIndex.set(title.toLowerCase(), note);
    for (const a of aliases) {
      if (a) titleIndex.set(a.toLowerCase(), note);
    }
  }

  for (const note of notes) {
    for (const linkName of note.links) {
      const target = titleIndex.get(linkName.toLowerCase());
      if (!target || target === note) continue;
      target.l += 1;
      if (target.category === 'Summaries') note.s += 1;
    }
  }

  notes.sort((a, b) => a.title.localeCompare(b.title, 'ja'));

  const lines = [];
  lines.push(`<!-- 生成: ${now} / 件数: ${notes.length} / 書込権: mirror（手編集しない。build-index.mjsが再生成する） -->`);
  lines.push('');
  for (const note of notes) {
    lines.push(`- [[${note.title}]] | ${note.category} | ${note.summary} | s=${note.s} l=${note.l}`);
  }
  lines.push('');

  const outPath = path.join(wikiDir, 'index.md');
  const tmpPath = `${outPath}.tmp`;
  writeFileSync(tmpPath, lines.join('\n'), 'utf8');
  renameSync(tmpPath, outPath);

  return { notes, warnings, skippedNoSummary, outPath };
}

function main() {
  const root = process.argv[2] ? path.resolve(process.argv[2]) : process.cwd();
  const { notes, warnings, skippedNoSummary, outPath } = buildIndex(root);
  for (const w of warnings) console.warn(`⚠ ${w}`);
  console.log(
    `INDEX生成: ${notes.length}件（summary欠落によるスキップ ${skippedNoSummary}件／壊れfrontmatterによるスキップ ${warnings.length}件） → ${path.relative(root, outPath)}`
  );
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
