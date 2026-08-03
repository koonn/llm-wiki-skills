---
name: wiki-init
description: >
  空のディレクトリを、LLM Wiki仕様のObsidian vault（3層 05_Raw / 10_Wiki / _schema ＋
  4操作 ingest / query / lint / distill）として初期化する。フォルダ構造・正典となるCLAUDE.md・
  テンプレート・INDEX生成スクリプト・logを一式作り、`wiki-ingest`/`wiki-query`/`wiki-lint`/
  `wiki-distill` がそのまま動く状態にして引き渡す。
  以下のいずれかを言われたら必ずこのスキルを使う:
  「wiki-init」「vaultを新規作成」「新しいvaultを作って」「LLM Wiki仕様で初期化」
  「空のディレクトリからvaultを作って」「second brainを立ち上げたい」。
  既存vaultの健全性チェックは`wiki-lint`、ノートの取り込みは`wiki-ingest`の領分。
---

# wiki-init（vaultの初期化）

**空のディレクトリ**を対象に、LLM Wiki仕様のvaultを1から作る。既存vaultの改修・移行はこのスキルの対象外。

生成物のひな型は**このSKILL.mdと同じディレクトリの `assets/`** にある。vaultの実体をコピー元にしない（コピー元のvaultが存在しない環境でも動く必要があるため）。

> **このスキルが作るのは「器」だけ。** 中身（自分の言葉）はユーザーが後から入れる。`_schema/Self/`の`human`領域は**空欄のまま作る**のが正しい完了状態で、埋めるのはユーザーの仕事。エージェントが先回りして書くと、その時点でvaultの目的（個人固有知のDB）が壊れる。

## フェーズ0: 対象ディレクトリの検証（安全弁）

対象パスを確認し、**次のいずれかでなければ中止する**:
- 存在しない（このスキルが作る）
- 存在して空
- 存在して、中身が `.git` ・ `.obsidian` ・ `.DS_Store` だけ

```
ls -a <対象パス>
```

**空でなかったら実行しない。** 中止したうえで、read-onlyの診断として「LLM Wiki仕様に照らして何が足りないか」を報告する（`CLAUDE.md`の有無、`10_Wiki/`以下7カテゴリ、`_tools/build-index.mjs`、`10_Wiki/log.md`）。既存vaultへの追補が必要なら、それは別途ユーザーの指示を受けてから行う——**初期化スクリプトが既存の中身を踏むのが、この種のツールで最悪の事故**だからである。

## フェーズ1: ボードを1枚で提示

項目ごとに聞かない。Claudeが既定値を仮決めして1枚で出し、**違うところだけ**番号で直してもらう。

```
📋 vault初期化ボード

1. パス:        <対象パス>
2. vault名:     <ディレクトリ名>          ← CLAUDE.md冒頭と _tools/package.json の name に入る
3. 所有者の呼び名: <ユーザーの呼び名>       ← CLAUDE.md「自分（◯◯）の経験・判断」に入る
4. git:         git init して初回コミット / 既にrepoなのでコミットのみ / 何もしない
5. 任意コンポーネント（今回は入れない。あとから追加できる）:
   - 原典取得ツール（clip.mjs / x-clip.mjs）… 行動ルール15〜19とセット
   - Obsidianプラグイン（Templater / Periodic Notes）

このままでよければ『OK』、直したい行だけ番号で教えてください
```

`{{VAULT_NAME}}`・`{{OWNER}}`・`{{TODAY}}` の3つが、この後の置換に使う値のすべて。

## フェーズ2: 一括実行

### 1. ディレクトリを作る

```
10_Wiki/{Summaries,Concepts,Claims,Entities/People,Entities/Roles,Entities/Tools,Maps}
05_Raw/{Clips,Docs,Books,Papers,Research}
06_Seeds
20_Projects
30_Journal
90_Archive/Projects
_schema/Self/{Core,Visions,Rules,Observed}
_schema/Agent
_templates
_attachments
_tools/lib
```

空のままになるディレクトリには `.gitkeep` を置く（gitが空ディレクトリを追跡しないため）。`07_Mirror/` は**作らない**（CLAUDE.mdで予約と定義されているだけの層）。

### 2. assets を配置して置換する

| assets | 配置先 |
|---|---|
| `CLAUDE.md` | `CLAUDE.md` |
| `Home.md` | `Home.md` |
| `gitignore` | `.gitignore`（**先頭のドットに注意**。assets側は`git`が無視しないよう名前を変えてある） |
| `log.md` | `10_Wiki/log.md` |
| `_templates/*.md`（10枚） | `_templates/` |
| `_tools/build-index.mjs` `_tools/lib/notes.mjs` `_tools/package.json` | `_tools/` |
| `_schema/Self/Core/価値観.md` `コミットメント領域.md` | `_schema/Self/Core/` |
| `_schema/Agent/Claude Code運用ルール.md` | `_schema/Agent/` |

配置後、**全ファイルの `{{VAULT_NAME}}` `{{OWNER}}` `{{TODAY}}` を置換する**（`{{TODAY}}` は `YYYY-MM-DD`）。置換漏れが無いことは、フェーズ3で `{{` のgrepが0件になることで確認する。

`assets/optional/` は**コピーしない**（導入手順であって生成物ではない）。

`_tools/package.json` の `dependencies` は空なので `npm install` は不要。`build-index.mjs` は依存ゼロで動く。

### 3. INDEXを初回生成する

```
cd <対象パス> && node _tools/build-index.mjs .
```

`10_Wiki/index.md` は書込権 `mirror` なので**手書きしない**。0件でもヘッダ行だけの正常なファイルが生成される。

### 4. logへ1行

`10_Wiki/log.md` の `init` 行の日付を実行日に合わせる（assets側は `{{TODAY}}` の置換で埋まる）。

### 5. git

フェーズ1の選択に従う。`git init` する場合は初回コミット `wiki-init: LLM Wiki仕様でvaultを初期化`。**pushはしない**（CLAUDE.md 行動ルール14）。

## フェーズ3: 検証（ここを通らないと完了と言わない）

4項目すべてを実際に走らせ、結果を報告に載せる。

1. **INDEXが生成される**: `node _tools/build-index.mjs .` が exit 0 で `INDEX生成: 0件` を出し、`10_Wiki/index.md` が存在する
2. **配線のスモークテスト**: `10_Wiki/Concepts/` にsummary付きのダミーノートを1枚置く → 再生成して **1件** になる → ダミーを削除 → 再生成して **0件** に戻る。（INDEXが本当に本文を拾っているかは、0件のままでは証明できない）
3. **置換漏れ・汚染チェック**: 生成物全体を grep して以下が **0件**
   - `{{`（プレースホルダの残り）
   - コピー元のvault名・個人名・外部システム名（`konnote` / `hyperresearch` など）
4. **必須要素が揃っている**: `CLAUDE.md` に6節（構造／フロントマタースキーマ／書込権（4段階）／エージェントの行動ルール／ノートのライフサイクル／開発プロジェクトの規約）、`_templates/` に10枚、`10_Wiki/` に7カテゴリ
5. **`log.md` に誤検出の種がない**: `lint-skip` / `→miss` / `→hit` / `lint |` / `ingest |` を `10_Wiki/log.md` にgrepして、**実エントリ以外のヒットが0件**。skillは種別名でgrepして過去の記録を数えるため、frontmatterや説明コメントに種別名が入っていると説明文が実エントリとして数えられる（初期化直後は`init`行1本だけが実エントリ）

## フェーズ4: 完了報告

1枚で出す。作成したディレクトリ数・ファイル数、検証4項目の結果、そして**次にやること**:

- `_schema/Self/Core/価値観.md` を埋める（`human`領域。空のままだと `self-reflection` が材料を探しにいく）
- Obsidianでvaultとして開く（Templaterを入れると`_templates/`が人手でも使える）
- 最初のノートを `06_Seeds/` に書き捨ててから `wiki-ingest` を回すと、4操作の一周が確認できる
- 原典取得ツールが要るなら `assets/optional/clip-rules.md` の手順に従う（**ツールを入れてから**行動ルール15〜19を追記する。順序が逆だと、実体の無いコマンドを指す規約が残る）

## 教訓（LLM Wiki化プロジェクトより）

- **実体の無い規約を先に書かない。** 台帳にはあるが実装が無い状態を2度作り（R8・R9）、いずれも「次に読んだエージェントが存在しない機能を前提に動く」形で表面化した。ツールを同梱しないなら、その運用ルールも書かない。
- **フィールドを増やすときは読む側の走査スコープもセットで見る。** 書き手側だけ直して読み手側が古いままだと、次回実行時に全件誤検出する。
- **想定件数を鵜呑みにしない。** 実行前に必ず自分でGlob/Grepして実数を数える。
