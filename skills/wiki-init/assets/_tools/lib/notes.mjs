// vault保守スクリプト共通ロジック。build-index.mjs / verify-migration.mjs から利用する。
// wikilink抽出はlessons.md L1（3形式すべてを扱う）に従う。

import { readdirSync } from 'node:fs';
import path from 'node:path';

export function walkMarkdown(dir, { skipDirs = new Set() } = {}) {
  let results = [];
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return results;
  }
  for (const entry of entries) {
    if (skipDirs.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(walkMarkdown(full, { skipDirs }));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      results.push(full);
    }
  }
  return results;
}

export function walkAllFiles(dir, { skipDirs = new Set() } = {}) {
  let results = [];
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return results;
  }
  for (const entry of entries) {
    if (skipDirs.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(walkAllFiles(full, { skipDirs }));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

// 壊れたfrontmatter判定: 冒頭が `---` で始まらない、または閉じの `---` が見つからない
export function parseFrontmatter(raw) {
  if (!raw.startsWith('---\n') && raw.trim() !== '---') {
    return { ok: false };
  }
  const end = raw.indexOf('\n---', 4);
  if (end === -1) {
    return { ok: false };
  }
  const block = raw.slice(4, end);
  const body = raw.slice(end + 4).replace(/^\r?\n/, '');
  const fm = {};
  const lines = block.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!m) continue;
    const key = m[1];
    const value = m[2].trim();
    if (value === '') {
      const list = [];
      let j = i + 1;
      while (j < lines.length && /^\s+-\s*(.*)$/.test(lines[j])) {
        list.push(lines[j].match(/^\s+-\s*(.*)$/)[1].trim().replace(/^"(.*)"$/, '$1'));
        j++;
      }
      if (list.length > 0) {
        fm[key] = list;
        i = j - 1;
      } else {
        fm[key] = '';
      }
    } else if (value.startsWith('[') && value.endsWith(']')) {
      fm[key] = value
        .slice(1, -1)
        .split(',')
        .map((s) => s.trim().replace(/^"(.*)"$/, '$1'))
        .filter(Boolean);
    } else {
      fm[key] = value.replace(/^"(.*)"$/, '$1');
    }
  }
  return { ok: true, fm, body };
}

// 3形式（[[名]] / ![[名]] / [[名|表示]]）のwikilink抽出。#見出しアンカーも許容する
export function extractWikilinks(body) {
  const links = [];
  const re = /!?\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|[^\]]*)?\]\]/g;
  let m;
  while ((m = re.exec(body)) !== null) {
    links.push(m[1].trim());
  }
  return links;
}
