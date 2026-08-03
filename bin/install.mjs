#!/usr/bin/env node
// llm-wiki-skills — install the LLM Wiki vault skills into ~/.claude/skills.
//
//   npx github:koonn/llm-wiki-skills            # copy every skill (default)
//   npx github:koonn/llm-wiki-skills --list     # show what would be installed
//   npx github:koonn/llm-wiki-skills --only wiki-init,wiki-ingest
//   node bin/install.mjs --link                 # symlink instead of copy (development)
//
// Design:
//   - COPY is the default, deliberately. Under `npx github:...` this script runs from a
//     throwaway clone in ~/.npm/_npx/<hash>/; a symlink into that clone dangles as soon as
//     the npx cache is pruned. Copies survive. (This is why `claude-config sync`, which
//     symlinks into its own repo, must NOT be run via npx.)
//   - --link is for a persistent clone on your own machine, where you want edits under
//     ~/.claude/skills/<name>/ to land in the repo working tree directly.
//   - Anything already sitting at the destination that isn't ours is moved aside to
//     <name>.bak-<timestamp> rather than overwritten. The installer never silently destroys.
//   - No path rewriting happens here. The skills locate the vault by looking for a
//     directory whose CLAUDE.md is an LLM Wiki manifest, so there is nothing to patch.

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(REPO, 'skills');
const CLAUDE = process.env.CLAUDE_DIR || path.join(os.homedir(), '.claude');
const DEST = path.join(CLAUDE, 'skills');

const log = (msg) => console.log(msg);
const exists = (p) => fs.existsSync(p);
const isSymlink = (p) => fs.lstatSync(p, { throwIfNoEntry: false })?.isSymbolicLink() ?? false;
const isDotfile = (entry) => entry.startsWith('.');
const stamp = () => new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);

function listSkills() {
  if (!exists(SRC)) return [];
  return fs
    .readdirSync(SRC)
    .filter((e) => !isDotfile(e) && exists(path.join(SRC, e, 'SKILL.md')))
    .sort();
}

// Move a pre-existing destination entry aside instead of clobbering it.
function backupAside(p) {
  const bak = `${p}.bak-${stamp()}`;
  fs.renameSync(p, bak);
  return path.basename(bak);
}

function install(name, { link }) {
  const src = path.join(SRC, name);
  const dst = path.join(DEST, name);

  if (isSymlink(dst)) {
    // Already pointing at this repo? Then --link is a no-op and a copy is a deliberate switch.
    // exists() is false for a dangling symlink, which short-circuits realpathSync — it has no
    // throwIfNoEntry option and would throw ENOENT on exactly the link we most need to replace.
    if (link && exists(dst) && fs.realpathSync(dst) === fs.realpathSync(src)) {
      log(`  ✓ ${name} already linked`);
      return 'unchanged';
    }
    fs.unlinkSync(dst); // a stale/foreign symlink carries no content worth preserving
  } else if (exists(dst)) {
    const bak = backupAside(dst);
    log(`  ⚠ ${name} existed — moved aside to ${bak}`);
  }

  if (link) {
    fs.symlinkSync(src, dst);
    log(`  ✓ ${name} → linked`);
  } else {
    fs.cpSync(src, dst, { recursive: true, dereference: true });
    log(`  ✓ ${name} → copied`);
  }
  return 'installed';
}

// ---------- main ----------

const argv = process.argv.slice(2);
const has = (f) => argv.includes(f);
const valueOf = (f) => {
  const i = argv.indexOf(f);
  return i >= 0 ? argv[i + 1] : undefined;
};

const available = listSkills();

if (has('--help') || has('-h')) {
  log(`llm-wiki-skills — install LLM Wiki vault skills into ~/.claude/skills

  npx github:koonn/llm-wiki-skills                 copy all skills (default)
  npx github:koonn/llm-wiki-skills --only a,b      copy only these
  npx github:koonn/llm-wiki-skills --list          list available skills, install nothing
  node bin/install.mjs --link                      symlink instead of copy (dev, persistent clone)

Env:
  CLAUDE_DIR   override ~/.claude (useful for testing against a scratch directory)

${available.length} skills available.`);
  process.exit(0);
}

if (has('--list')) {
  log(`${available.length} skills in ${SRC}:\n`);
  for (const n of available) log(`  ${n}`);
  process.exit(0);
}

if (!available.length) {
  console.error(`✗ no skills found in ${SRC}`);
  process.exit(1);
}

const only = valueOf('--only');
let selected = available;
if (only) {
  const want = only.split(',').map((s) => s.trim()).filter(Boolean);
  const unknown = want.filter((w) => !available.includes(w));
  if (unknown.length) {
    console.error(`✗ unknown skill(s): ${unknown.join(', ')}`);
    console.error(`  available: ${available.join(', ')}`);
    process.exit(1);
  }
  selected = want;
}

const link = has('--link');
fs.mkdirSync(DEST, { recursive: true });

log(`Installing ${selected.length} skill(s) into ${DEST} (${link ? 'symlink' : 'copy'})\n`);
let installed = 0;
for (const name of selected) {
  if (install(name, { link }) === 'installed') installed++;
}

log(`
Done — ${installed} installed, ${selected.length - installed} already current.

Next: open Claude Code in the directory you want to use as your vault and run

  /wiki-init

It creates the folder structure, the CLAUDE.md manifest, templates and the INDEX
generator, then verifies the result. The other skills locate the vault by finding
that CLAUDE.md, so no paths need configuring.`);
