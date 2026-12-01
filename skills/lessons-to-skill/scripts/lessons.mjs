#!/usr/bin/env node
// lessons-to-skill の補助。vault の教訓を1件ずつに切り出す／前回以降に増えた・変わった教訓を出す。
//
//   node lessons.mjs list <vault>                      # 全教訓を JSON Lines で出す
//   node lessons.mjs diff <vault> --since <rev> [--state <file>] [--save]
//
// 対象: <vault>/_schema/Agent/**/*.md と <vault>/20_Projects/*/lessons.md
// 1件の見出し: 行頭が `## L12.` / `**L12.` / `### P3.` の形（_tools/lessons-hook.mjs の件数判定と同じ）。
// キー: グローバルは `L<n>`（ファイルをまたいで一意）、プロジェクトは `<プロジェクト名>:<番号>`。
//   → グローバル内の移設（rules/ → hooks/ 等）は、本文が同じなら「変化なし」になる。
//
// diff は <rev> の時点の教訓と**作業ツリー**の教訓を本文で比べる（mtime は使わない）。
// 作業ツリーと比べるのは、vault では教訓の追記が未コミットのまま残ることがあるため。
// そのぶん未コミットの教訓は次回も差分に出続けるので、--state のファイルに「報告済みの本文ハッシュ」を
// 持ち、同じ本文は二度出さない。--save を付けたときだけ state を書く（commit と報告済みハッシュ）。

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const HEAD_RE = /^(#{2,4} |\*\*)([LP][0-9]+)\./;
const SCOPE_RE = /適用範囲\**[:：]\**\s*(.*)/;

const isLessonPath = (rel) =>
  /^_schema\/Agent\/.+\.md$/.test(rel) || /^20_Projects\/[^/]+\/lessons\.md$/.test(rel);

function keyOf(rel, id) {
  const m = rel.match(/^20_Projects\/([^/]+)\/lessons\.md$/);
  return m ? `${m[1]}:${id}` : id;
}

/** 1ファイルの本文を教訓単位に切る。見出し・次の `## ` 見出し・`---` で区切る */
function split(rel, text) {
  const out = [];
  let cur = null;
  const flush = () => { if (cur) out.push(cur); cur = null; };
  for (const line of text.split('\n')) {
    const m = line.match(HEAD_RE);
    if (m) {
      flush();
      cur = { key: keyOf(rel, m[2]), id: m[2], file: rel, title: line.replace(/^#+ |\*\*/g, '').trim(), lines: [] };
      continue;
    }
    if (cur && (/^## /.test(line) || /^---\s*$/.test(line))) { flush(); continue; }
    if (cur) cur.lines.push(line);
  }
  flush();
  return out.map(({ lines, ...o }) => {
    const body = lines.join('\n').trim();
    const scope = (body.match(SCOPE_RE) || [, ''])[1];
    const hash = crypto.createHash('sha1').update((o.title + '\n' + body).replace(/\s+/g, ' ')).digest('hex').slice(0, 12);
    return { ...o, scope, hash, body };
  });
}

function walk(vault) {
  const files = [];
  const rec = (d) => {
    for (const e of fs.readdirSync(path.join(vault, d), { withFileTypes: true })) {
      const rel = path.posix.join(d, e.name);
      if (e.isDirectory()) rec(rel);
      else if (isLessonPath(rel)) files.push(rel);
    }
  };
  rec('_schema/Agent');
  for (const p of fs.readdirSync(path.join(vault, '20_Projects'))) {
    const rel = `20_Projects/${p}/lessons.md`;
    if (fs.existsSync(path.join(vault, rel))) files.push(rel);
  }
  return files;
}

const git = (vault, ...args) => execFileSync('git', ['-C', vault, ...args], { encoding: 'utf8', maxBuffer: 64 << 20 });

function lessonsInWorktree(vault) {
  return walk(vault).flatMap((rel) => split(rel, fs.readFileSync(path.join(vault, rel), 'utf8')));
}

function lessonsAtRev(vault, rev) {
  const files = git(vault, 'ls-tree', '-r', '--name-only', '-z', rev, '--', '_schema/Agent', '20_Projects')
    .split('\0').filter((f) => f && isLessonPath(f));
  return files.flatMap((rel) => split(rel, git(vault, 'show', `${rev}:${rel}`)));
}

// ---------- main ----------
const [cmd, vault, ...rest] = process.argv.slice(2);
const opt = (name) => { const i = rest.indexOf(name); return i >= 0 ? rest[i + 1] : undefined; };

if (!cmd || !vault || !fs.existsSync(path.join(vault, '_schema/Agent'))) {
  console.error('usage: lessons.mjs list <vault> | diff <vault> --since <rev> [--state <file>] [--save]');
  process.exit(2);
}

if (cmd === 'list') {
  for (const l of lessonsInWorktree(vault)) console.log(JSON.stringify(l));
} else if (cmd === 'diff') {
  const stateFile = opt('--state');
  const state = stateFile && fs.existsSync(stateFile) ? JSON.parse(fs.readFileSync(stateFile, 'utf8')) : {};
  const since = opt('--since') || state.commit;
  if (!since) { console.error('--since <rev> か、commit を持つ --state が要る'); process.exit(2); }
  const base = since === 'EMPTY' ? [] : lessonsAtRev(vault, since);   // 解決できない rev はここで git が落ちる
  const before = new Map(base.map((l) => [l.key, l.hash]));
  const seen = state.seen || {};
  const now = lessonsInWorktree(vault);
  const changes = [];
  for (const l of now) {
    if (before.get(l.key) === l.hash) continue;       // 本文が同じ（移設だけ・変化なし）
    if (seen[l.key] === l.hash) continue;             // 前回までに同じ本文で報告済み（未コミットの持ち越し）
    changes.push({ change: before.has(l.key) ? 'changed' : 'added', ...l });
  }
  for (const c of changes) console.log(JSON.stringify(c));
  console.error(`since ${since}: ${changes.length}件（追加 ${changes.filter((c) => c.change === 'added').length}・変更 ${changes.filter((c) => c.change === 'changed').length}）／全${now.length}件`);
  if (rest.includes('--save')) {
    if (!stateFile) { console.error('--save には --state が要る'); process.exit(2); }
    for (const l of now) seen[l.key] = l.hash;
    fs.mkdirSync(path.dirname(stateFile), { recursive: true });
    fs.writeFileSync(stateFile, JSON.stringify({ commit: git(vault, 'rev-parse', 'HEAD').trim(), savedAt: new Date().toISOString(), seen }, null, 2) + '\n');
  }
} else {
  console.error(`unknown command: ${cmd}`);
  process.exit(2);
}
