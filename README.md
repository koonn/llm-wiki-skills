# llm-wiki-skills

Claude Code skills for running an **LLM Wiki vault** — a personal knowledge base built as
3 layers (`05_Raw` / `10_Wiki` / `_schema`) and 4 operations (ingest / query / lint / distill).

The vault is plain markdown in a plain directory. Obsidian is optional — nothing here depends
on the app, its plugins, or its sync.

## Install

```sh
npx github:koonn/llm-wiki-skills
```

Copies every skill into `~/.claude/skills/`. Then open Claude Code in the directory you want
to use as your vault and run:

```
/wiki-init
```

That creates the folder structure, the `CLAUDE.md` manifest, the templates and the INDEX
generator, then verifies the result. The other skills locate the vault by finding that
`CLAUDE.md`, so there are no paths to configure.

### Options

```sh
npx github:koonn/llm-wiki-skills --list             # show what would be installed
npx github:koonn/llm-wiki-skills --only wiki-init,wiki-ingest
node bin/install.mjs --link                          # symlink instead of copy (see below)
CLAUDE_DIR=/tmp/scratch node bin/install.mjs         # install somewhere else (testing)
```

**Copy is the default, deliberately.** Under `npx github:...` the installer runs from a
throwaway clone in `~/.npm/_npx/<hash>/`; a symlink into that clone dangles as soon as the
npx cache is pruned. Use `--link` only from a persistent clone, when you want edits under
`~/.claude/skills/<name>/` to land in the repo working tree.

Anything already at the destination that isn't ours is moved aside to `<name>.bak-<timestamp>`
rather than overwritten.

## The skills

| Skill | What it does |
| --- | --- |
| `wiki-init` | Initialize an empty directory as a vault. Start here. |
| `wiki-ingest` | Process `06_Seeds/` scratch notes and `05_Raw/Clips/` into the Wiki layer |
| `wiki-query` | 3-stage search (Concepts → INDEX → full-text) answering with citations |
| `wiki-lint` | 18-category health check: missing summaries, broken links, orphans, staleness |
| `wiki-distill` | Close a finished project/book and promote what's worth keeping |
| `handover` | Write a session handover note into the right project folder |
| `lessons-distill` | Rework accumulated lessons into places that actually load at the right time |
| `lessons-to-skill` | Pick the lessons relevant to one skill and weave them into its procedure (the reverse of `lessons-distill`) |
| `consult` | Think out loud against a role or person persona |
| `counseling` | Counseling sessions with continuity across sessions |
| `self-reflection` | Dig into the gap between declared self (`_schema/Self/`) and observed self |
| `design-review` | Multi-reviewer design doc review with severity ratings |
| `book-seminar` | Read a book seminar-style across sessions, distilling as you go |
| `book-seminar-panel` | Same, with several personas as fellow participants |
| `book-tutor` | Read a book or paper you can't get through alone, with an expert walking you through it |
| `article-to-action` | Read one `05_Raw/Clips/` article in depth and turn it into if-then rules, habits, and lessons of your own |
| `newsletter-clipper` | Index paid newsletters from Gmail as per-issue topic maps, without copying the body into the vault |
| `persona-generator` | Build a persona prompt for a real person from web research |
| `persona-updator` | Refresh an existing persona with what happened since |
| `persona-clipper` | Collect a person's primary sources into their persona folder |
| `role-generator` | Build a role/profession prompt grounded in a methodology |

## Design notes

- **Personal knowledge stays in the vault, not in the skills.** Role prompts are two-part:
  part 1 is the general craft of the role (portable), part 2 is what has been established
  about *you* specifically. Part 2 lives in your vault at `10_Wiki/Entities/Roles/<role>.md`.
  The skills only carry the machinery.
- **The vault manifest is the source of truth.** `<vault>/CLAUDE.md` defines the folder
  types, frontmatter schema, write permissions and agent rules. Skills reference it rather
  than restating it, so your vault's conventions can evolve without editing skills.
- **Write permissions are graded** — `human` (your words; agents propose only), `agent`
  (append-only), `review` (propose → approve → execute), `mirror` (generated; edit the
  generator instead). `wiki-init` writes the table into your manifest.

## Requirements

Node 18+. No dependencies.

## License

MIT
