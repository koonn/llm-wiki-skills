# ノートテンプレート

## 本ノート — `10_Wiki/Summaries/<書名>.md`

vaultの `_templates/Summary.md`（共通＋Summaries型の必須フィールド）に、ゼミ運用のフィールドを足したもの:

```markdown
---
summary: <この本が何を扱い何を主張する本かの一行>   # 必須。初回セットアップで下書きを提案し確定する
created: <YYYY-MM-DD>
up:                    # 任意
source_type: book      # 必須。book / article / video / paper / talk
author: <著者>          # 必須。訳書は「原著者（訳者 訳）」
URL:                   # 任意。出版社ページ・オンライン版があれば
tags:
  - source/book
aliases:               # 任意。表記ゆれが実際に起きたときだけ付ける（需要駆動。網羅しない）
status: reading        # reading / finished
mode: text             # text（PDF/EPUBあり）/ physical（物理本）
role: peer             # peer / socratic / guide
current_position: 第◯章
source_file: <ファイル名.pdf>   # textモードのみ。セッション開始時にこのファイルの添付を促す
started: <YYYY-MM-DD>
finished:
raw: unknown           # 原典の所在（<vault>/CLAUDE.mdのraw:参照。SKILL.mdフェーズ0で判定・更新）
---
# <書名>

## この本を読む目的・問い
- （初回セットアップで聞いた内容）

## 論点の蓄積
<!-- セッションごとに追記。未決の問いには ❓ を付け、解消したら消す -->
- ❓ …

## 蒸留された知識
<!-- 蒸留ノートへのリンク集。読了時の総括を兼ねる -->
- [[<命題タイトル>]]

## セッション索引
- [[YYYY-MM-DD 第1回]] — 範囲: … / 要点1行
```

## セッションノート — `20_Projects/<書名>/Sessions/YYYY-MM-DD 第N回.md`

```markdown
---
summary: <この回で何を扱い、どこに到達したかの一行>   # 必須。`20_Projects/`もwiki-lint①の対象
created: <YYYY-MM-DD>
tags:
  - seminar-session
book: '[[<書名>]]'
range: <今回の範囲>
---
# <書名> 第N回

## 論点と議論
### 論点1: <論点>
- （往復の要旨。結論だけでなく、対立した点・立場が動いた点を残す）

## 蒸留
- [[<命題タイトル>]]（この回から切り出したもの）

## 未決の問い
- ❓ …

## 次回
- 範囲: …
```

## 蒸留ノート — `10_Wiki/Claims/<命題タイトル>.md`

vaultの `_templates/Claim.md` に準拠する:

```markdown
---
summary: <命題タイトルの1行要約>
created: <YYYY-MM-DD>
up: "[[<書名>]]"
tags: []
aliases:
---
# <命題タイトル>

（主張の本文。数行〜十数行。未来の自分が単体で読んで立つように書く）

## 支持する根拠

[[<書名>]] 第N回（[[YYYY-MM-DD 第N回]]）の議論から。<具体的な由来>

## 反証・留保

## 関連

- [[<関連する既存の蒸留ノート>]] — 一致/対立する点を一行で
```

## 運用ルール

- **`summary` は空のまま作らない。** 本ノート（`10_Wiki/`）とセッションノート（`20_Projects/`）はどちらもwiki-lintの①summary欠落・④スキーマ違反の対象。本ノートのsummaryはフェーズ0の初回セットアップで、セッションノートのsummaryはフェーズ3の書き出し案で、いずれも下書きを提案してユーザーに確定させる（CLAUDE.md 行動ルール3）。
- **`created` はテンプレートが付与する。** 後から推定して埋めるものではない（wiki-lintは欠落を違反として数えないが、それは過去分の在庫のための扱い。新規ノートで欠かす理由にはならない）。セッションノートの日付はファイル名（`YYYY-MM-DD 第N回.md`）が持つので、`created` とは別に `date:` を置かない。
- **Summariesの型別必須は `source_type` と `author`。** 読書ゼミの本ノートは常に `source_type: book`。`up` / `URL` / `aliases` は任意で、埋まらなければ空のままでよい。
- 蒸留ノートのfrontmatter・本文構成はvaultの `_templates/Claim.md` に従う。「支持する根拠」に由来（第N回・具体的な文脈）を、「関連」に接続する既存ノートを書く。「反証・留保」は無理に埋めず、無ければ見出しだけ残す。
- Weekly Noteへの追記は `## 👀 Reading` セクションの末尾に1行のみ。他セクションは触らない。
