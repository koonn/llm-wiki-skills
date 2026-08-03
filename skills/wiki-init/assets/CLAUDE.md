# CLAUDE.md

このファイルは、このvault（`{{VAULT_NAME}}`）で作業するエージェント（Claude Code / Cowork / その他LLM）向けの公式マニフェストです。人間向けの入口は [[Home]]。

---

## このvaultの目的

**個人固有知のDB。** 自分（{{OWNER}}）の経験・判断・価値観・文脈だけを蓄積する。

- 公共知（用語定義・一般論・一般的な技術手順）は置かない。LLMが答えられることはノートにしない
- 設計判断が衝突したときは常にこの目的を優先する
- vaultの価値は「自分がそう考えた・そう経験した」ことの記録にある

## 構造

```
CLAUDE.md
_schema/
  Self/
    Core/         価値観.md（高度5000） コミットメント領域.md（高度2000）
    Visions/      ありたい自分（高度4000相当）を領域ごとに1ファイルへ分割
    Rules/        自分の運用ルール
    Observed/     実際の自分（思考の癖／議論のスタイル／効く説明の形／作業リズム 等）
  Agent/          LLMの振る舞いに関する蓄積された教訓（Claude Code運用ルール 等）
05_Raw/           一次情報・他人の言葉: Clips/ Docs/ Books/ Papers/（不変） ／ Research/（mirror・二次情報）
06_Seeds/         一次情報・自分の言葉（恒久層。書き捨て自由・summary不要）
10_Wiki/          合成層
  index.md        機械生成INDEX（grepして使う。読み込んで全部読むものではない）
  log.md          「何が起きたか」の索引（init/ingest/query/lint/distill/lint-skip/reflection）
  Summaries/      文献ノート（書籍・記事・動画・論文）
  Concepts/       自分の判断が乗った概念・技法（定義は書かない。出会い／自分の使い方／繋いでいるもの）
  Claims/         命題（主張本文は不変。根拠と反証をagentが追記）
  Entities/
    People/       人物知識
    Roles/        特定の役割・仕事のペルソナ（実在人物ではない職能。role-generatorが生成）
    Tools/        自分の環境・生活固有のツール手順
  Maps/           思考の入口ノート（意図的に並べる。順序そのものに意味がある）
20_Projects/      終わりのある活動の作業産物
30_Journal/       日付軸の記録（YYYY/MM構造）
90_Archive/       デフォルト検索対象外（未処理の在庫。救出はreview経由）
07_Mirror/        外部システムの投影専用（予約。現時点では作らない）
_templates/       Templaterテンプレート
_attachments/     添付ファイル
_tools/           vault保守スクリプト（build-index.mjs 等。テキストなのでgit追跡対象）
```

型はフォルダで表現する。frontmatterに`type`フィールドは持たない。

## フロントマタースキーマ

**全ノート共通（Wikiのノートは必須）:**

```yaml
summary: このノートの内容の一行要約   # Wiki昇格時に必須。06_Seeds段階では不要
created: YYYY-MM-DD
up:                                  # 任意。親ノートへのリンク
tags: []                             # 任意。既存語彙から。新語彙を乱発しない
aliases: []                          # 任意。表記ゆれが実際に起きたものにだけ付ける（需要駆動。網羅しない）
```

**型別の追加フィールド:**

```yaml
# Summaries
source_type: book | article | video | paper | talk
author:
URL:
raw: [[05_Raw/Clips/...]] | [[05_Raw/Docs/...]] | [[05_Raw/Books/...]] | [[05_Raw/Papers/...]] | research | kindle | physical | none | unknown   # 原典の所在（初期値unknown）

# Entities/People
relation: colleague | mentor | author | public 等

# Entities/People/<人物>/ 配下のクリップ（人物に紐づく一次資料。特殊化されたSummary）
up: "[[<人物>]]"
raw: [[05_Raw/Clips/<同名>（本文）]]   # 本文の切り出し先。クリップ側は論点マップ＋要旨に徹する
form: full | excerpt | stub            # raw側に入っている本文がどこまで揃っているか
# 本文は 05_Raw/Clips/ 側にのみ置く。クリップ側に `## 本文` 節を作らない
# 人物ごとの「ソースマップ」等、原典が単一に定まらない索引ノートは raw:/form: の対象外

# Entities/Roles
role: 役割・職能の一行（例: 財務三表から事業の健康状態を読む経営レビュアー）
domain: []   # 関連領域を3〜6個。選定側がfrontmatterだけで「この用件なら誰を呼ぶか」を判断できる粒度
basis: []    # 拠って立つもの。確立された方法論・流派／特定の実務家・著作／
             # 自分自身の経験と判断基準（vault内の記録）のいずれでもよい。接地先を明示しないと役割が一般論に溶ける

# 06_Seeds（任意）
ingested: YYYY-MM-DD   # wiki-ingestによる処理済みマーク。恒久層のため昇格後も現物は残すが、再提案を防ぐために付与する

# _schema/Self/Visions/<ビジョン>
vision: ありたい自分の一文
areas: []          # タスク管理ツール側のエリアに対応する領域名の配列
active: true

# Projectsホームノート（プロジェクトフォルダと同名のノート）
kind: dev | read | learning | business   # プロジェクトの種別
status: active | paused | done
goal: 一行
started: YYYY-MM-DD
omnifocus: 対応するタスク管理ツール側のプロジェクト名   # 任意（GTDツールを併用する場合）
repo: 対応するローカルリポジトリの絶対パス   # 開発プロジェクトのみ（任意。複数可）

# 30_Journal/ 共通（daily / weekly / monthly / quarterly / yearly / セッション記録 / reflection）
created: YYYY-MM-DD   # 必ず日付型。Dailyはファイル名の日付、期間ノートは対象期間の開始日
                      # （Weeklyはその週の月曜、Monthlyは月初、Yearlyは1/1）
tags: []              # daily | weekly | monthly | quarterly | yearly のいずれか
up:                   # 任意。週・月ノートの実体が揃わないことが多いので必須にしない

# 30_Journal/ セッション記録（カウンセリングのチェーンノード）
summary: このセッションで何を扱ったかの一行
counselor: カウンセラー名   # Roles/People のファイル名と一致させる
session_no: チェーン内の通番
prev: "[[前回のセッション記録]]"   # 解決できないときは空。日付順で機械的に繋がない
handover: 申し送りに相当する節の「実際の見出し文字列」
handover_rule: 1 | 2   # 1=見出しに「申し送り」を含む / 2=代替パターン（要目視）
```

`Concepts/`・`Claims/`・`_schema/Self/Observed/` は共通フィールドのみで追加フィールドを持たない。

**`30_Journal/` の日付キーは `created` に統一する。** `handover:` を持たせるのは、セッション記録を書くツールが変わると申し送り節の見出しが揺れるため——**見出し文字列を推測して本文を検索すると外れる**。本文は不変のまま、frontmatterを索引にして継続性を辿る。`prev:` は記録が明示しているときだけ書き、日付順で機械的に生成しない。

## 書込権（4段階）

| 書込権 | 意味 |
|---|---|
| `human` | 自分の言葉が入る場所。LLMが書いたら一次情報でなくなる。エージェントは**提案のみ** |
| `agent` | 追記だけで済む場所。既存記述が消えないので事故が起きない |
| `review` | 記述を作り直す場所。主張や理解が変わる。**提案 → ユーザー承認 → 実行** |
| `mirror` | 外部システム・スクリプトが生成し上書きする。**人もLLMも手編集しない**。内容を変えたいときは生成元（frontmatterまたは外部システム側）を変える。生成の**起動**はagentが行ってよい |

### フォルダ単位

| パス | 書込権 |
|---|---|
| `05_Raw/Clips/` `05_Raw/Docs/` `05_Raw/Books/` `05_Raw/Papers/` | 不変（読むのみ・書き換えない） |
| `05_Raw/Research/` | `mirror`（LLM生成の二次情報・再生成可能。手編集しない） |
| `06_Seeds/` | `human` |
| `_schema/Self/Core/` `Visions/` `Rules/` | `human`（エージェントは提案のみ。空欄で作りユーザーが埋める） |
| `_schema/Self/Observed/` | `agent`（追記のみ。書き直しは`review`） |
| `_schema/Agent/` | `review` |
| `CLAUDE.md` | `review` |
| `10_Wiki/index.md` | `mirror`（`_tools/build-index.mjs`が生成。起動はagent可） |
| `10_Wiki/log.md` | `agent`（追記のみ） |
| `10_Wiki/Summaries/` `Concepts/` `Claims/` | セクション別（下記） |
| `10_Wiki/Entities/People/` | `review` |
| `10_Wiki/Entities/Roles/` | `review` |
| `10_Wiki/Entities/Tools/` | `agent`（手順の書き直しは`review`） |
| `10_Wiki/Maps/` | `review`（順序に意図があるので作り直しは提案→承認。人手だけの維持は続かない） |
| `20_Projects/<名>/wiki/` | `agent` |
| `20_Projects/<名>/Sessions/` | `agent`（追記） |
| `20_Projects/<名>/lessons.md` | `review`（追記） |
| `20_Projects/<名>.md` | `review` |
| `30_Journal/` | `review`（追記。`## 📝 ログ`のみ`human`） |
| `90_Archive/` | 凍結（救出は`review`経由でのみ） |
| `07_Mirror/` | `mirror`（予約。現時点では未作成） |

### セクション単位

- **`Summaries/<書名>.md`** — frontmatter: `agent` ／ 要約: `review` ／ **自分の読み・引っかかり: `human`** ／ 他ソースからの言及: `agent` ／ 関連: `agent`
- **`Concepts/<概念>.md`** — 出会い: `agent` ／ **自分の使い方: `human`** ／ 繋いでいるもの: `agent`
- **`Claims/<命題>.md`** — **主張本文: `human`（書き直しは`review`）** ／ 支持する根拠: `agent` ／ 反証・留保: `agent` ／ 関連: `agent`
- **`Entities/Tools/<ツール>.md`** — 概要: `agent` ／ **手順・Tips: `review`**（自分の環境固有） ／ 関連: `agent`
- **`_schema/Self/Observed/<観点>.md`** — 観察ログ（日付＋根拠必須）: `agent` ／ まとめ: `review`
- **`_schema/Self/Visions/<ビジョン>.md`** — 全節 `human`（「今期の目標」も含めエージェントは提案のみ）

どのページでも「自分の言葉」セクションだけが`human`で、その周りの集積と接続を`agent`が育てる。

## エージェントの行動ルール

1. **検索スコープ**: `90_Archive/` はデフォルト検索対象外（ユーザーの明示指示時のみ読む）。`06_Seeds/`・`05_Raw/` はWikiではないため通常のWiki検索・lint対象外
2. **承認制**: ノートの移動・改名・削除・Wikiへの昇格は「提案 → ユーザー承認 → 実行」。承認なしに実行しない
3. **summary必須**: Wikiに入るノートには必ずsummaryを付ける（下書きを提案し、ユーザーが確定）
4. **関連リンクは直書き**: 動的表示（Dataviewjs）は使わない。本文末尾の `## 関連` に厳選2〜5本のWikiLink＋一行の理由を書く。網羅はしない（網羅は検索の仕事）
5. **公共知を書かない**: 一般的な定義・手順をノート化する提案をしない。個人の経験・判断が含まれる部分だけを抽出する
6. **タスクを持ち込まない**: タスク管理は専用ツール（GTDツール等）の領分。vaultにタスクリストを作らない。ただし `07_Mirror/` は外部システムの状態を**読み取り専用で投影**するものであり、この但し書きの対象外（編集可能性がゼロなら二重管理は起きない）
7. **内部リンクは `[[WikiLink]]` 記法**。ファイル名はvault全体で一意に保つ（重複タイトルは改名提案の対象）。**`05_Raw/`のファイルはWiki側と同名にせず接尾辞で分ける**——本文は`（本文）`（`05_Raw/Clips/<同名>（本文）.md`）、原典PDFは`（原典）`（`05_Raw/Docs/<名前>（原典）.pdf`）、LLMの書誌調査メモは`（調査）`（`05_Raw/Research/<書名>（調査）.md`）。同名だと裸リンクの解決先が暗黙のパス解決に委ねられ、読み手が要約ノートではなくRaw（未読の二次情報や本文）に着地する
8. **`05_Raw/`の不変性**: エージェントは`05_Raw/`を読むだけで、書き換えない。原典を直す必要があれば`06_Seeds/`か`10_Wiki/`側に自分の判断として書く。例外として`05_Raw/Research/`は`mirror`（LLM生成の二次情報）であり、原典が確定したときに`90_Archive/Research/`へ退避する操作はこの不変性原則に反しない
9. **`06_Seeds/`と`05_Raw/`の判定基準**: 自分の一人称の思考・気づき・感想は`06_Seeds/`。他者由来の原典（Web記事・ハイライト・書き起こし・PDF）は`05_Raw/`。迷ったら「これは誰の言葉か」で判定する
10. **還流フィルタ**: LLMとのやり取りをWikiへ還流させてよいのは、**その回答に対して自分が下した判断・気づいた接続だけ**。LLMが再現できる一般的な統合は還流しない（ルール5の具体化）
11. **INDEX・logの更新責任**: ingest・distill完了時とlint仕上げ時に`_tools/build-index.mjs`を実行して`10_Wiki/index.md`を再生成する。`10_Wiki/log.md`には対応する操作（`init`/`ingest`/`query`/`lint`/`lint-skip`/`distill`/`reflection`）を1行追記する。書式は `- [YYYY-MM-DD] <種別> | <対象> | <内容>` で、query行の末尾は `→C+1`/`→L+1`（還流あり）・`→hit`・`→miss` のいずれか。**`log.md`のコメント行やfrontmatterに種別名そのものを書かない**——各skillは種別名でgrepして過去の記録を数えるため、説明文が実エントリとして誤検出される。手で`index.md`を編集しない
12. **`10_Wiki/`直下はindex.mdとlog.mdのみ**: 新規ノートを`10_Wiki/`直下に置かない。必ずSummaries/Concepts/Claims/Entities/Mapsのいずれかに入れる
13. **`Observed/`の根拠はリンクのみ**: `_schema/Self/Observed/`に本文（会話の引用等）を持ち込まない。根拠は必ず`[[...]]`リンクで示す（例: `- [YYYY-MM-DD] 見積もりを楽観側に倒す傾向（根拠: [[...]]）`）。`_schema/`はgit管理・全デバイス同期されるため機微情報を複製しない
14. **gitコミットの扱い**: vaultに書き込むskill（**「vaultに書き込むskillすべて」という述語で判定する**）は、承認済みの実行が終わったら**操作単位で1コミット**する。メッセージは`<skill名>: <何をしたか>`。**ステージはその操作が触ったパスのみ（`git add -A`・`git add .`は禁止）**。**pushはしない**（実体の同期はファイル同期側が担う。pushは人間が任意に行う）。ユーザーが「コミットしない」と言った場合は従う（試走時など）

<!-- 原典取得ツール（_tools/clip.mjs 等）を導入したら、その運用規約を行動ルール15以降としてここに追記する。
     wiki-init の assets/optional/clip-rules.md に文面がある。
     ツールの実体が無いうちに規約だけ書かない（読み手が存在しないコマンドを呼びに行くため） -->

## ノートのライフサイクル（4操作）

1. **捕捉**（随時） — 新しい思いつき・気づきは `06_Seeds/` へ。Web記事等の原典は `05_Raw/Clips/` へ。負担ゼロで書き捨てる
2. **Ingest**（`wiki-ingest` / `book-seminar` / `/handover`） — `06_Seeds/`・`05_Raw/`の原典やセッションの内容から型判定・summary案・重複関連検出・タグ案・移動先決定 → ユーザー承認 → 実行。完了時に`Concepts/## 出会い`追記・`log.md`へ`ingest`1行・`build-index.mjs`でINDEX再生成
3. **Query**（`wiki-query`） — `Concepts/<概念>`直接参照 → `grep index.md` → 全文grepの3段検索。出典付きで回答し、還流フィルタを通った判断のみ`10_Wiki/`へ還流。結果は必ず`log.md`へ`→C+1`/`→L+1`（還流あり）・`→hit`（vault内で回答できたが還流なし）・`→miss`（vaultで答えられなかった＝lintのデータ欠落カテゴリの一次データ）のいずれかで記録
4. **Lint**（`wiki-lint`、機械検出は毎回フル・LLM読解は差分。週次/月次/年次に分担） — summary欠落・リンク切れ・孤立ノート・スキーマ違反・重複タイトル・概念の欠落・表記ゆれ・添付の整合・INDEX再生成（機械）／矛盾・陳腐化・データ欠落・救出候補・宣言と観察のズレ（LLM読解）。「対応不要」の判断は`log.md`に`lint-skip`として記録し、同じ指摘の再提案を防ぐ
5. **Distill**（プロジェクトのクローズ・`wiki-distill`／テーマ深掘りの終了・`self-reflection`） — ①`status: done`検出、または対話終了の判断 ②フォルダ・対話内容全体を読む ③昇格候補を1枚のボードで提案 ④承認分をWikiへ書き込み ⑤（プロジェクトなら）`90_Archive/Projects/`へ移動 ⑥`log.md`に`distill`1行

## 開発プロジェクトの規約（Claude Codeセッション連携）

開発リポジトリの作業状況もこのvaultの `20_Projects/` で管理する（オプトイン。`/handover` 初回実行時にユーザー確認のうえ作成）。

```
20_Projects/<プロジェクト名>/
  <プロジェクト名>.md    # ホームノート。repo: フィールドでリポジトリの絶対パスと紐付け（複数可）
  Sessions/
    YYYY-MM-DD_HHmm.md   # セッション引き継ぎノート（summary/created frontmatter付き）
  lessons.md             # プロジェクト固有の教訓（ルール/理由/適用範囲 形式）
  docs/                  # 要件定義・設計書などの案件ドキュメント（任意。リポジトリではなくvaultを正とする場合）
```

- Claude Codeセッションは開始時に`repo:`を手がかりに該当する**activeなプロジェクトを全部**解決し、それぞれの最新`Sessions/`ノートと`lessons.md`を読み込む（同一リポジトリに複数のactiveプロジェクトが存在しうるため、候補は絞らず全部読む）
- 全プロジェクト共通の教訓は `_schema/Agent/` に蓄積する
- `Sessions/`は引き継ぎメモでありタスク管理ではない（行動ルール6は維持）
- クローズ時は通常のDistill手順に乗る: `lessons.md`の汎用化可能な項目は`_schema/Agent/`や`10_Wiki/Concepts/`へ昇格させたうえで、フォルダごと`90_Archive/Projects/`へ

## Seeds処理の判断基準（承認結果から学んだルールをここに蓄積する）

- （承認時のユーザー修正から得たルールをエージェントがここに追記提案する。初期は空でよい）

## ツール環境

Second brainはObsidian単体ではなくツール群で構成される。**使っているものだけを書く**（埋めるのはユーザー。エージェントは提案のみ）。

| 情報の種類 | ツール |
|---|---|
| タスク・プロジェクト管理（GTD） | |
| カレンダー | |
| 知識・記録 | Obsidian（このvault） |
| 時間記録 | |
| クイックログ | |
| Web記事のクリップ | （未導入。取得ツールを入れたら行動ルール15以降とあわせて記入する） |

## Obsidianプラグイン

`_templates/` はTemplater記法（`<% tp.* %>`）で書かれているため、テンプレートを人手で使うなら **Templater** が要る。エージェントはfrontmatterを直接書くのでプラグイン無しでも動く。

導入したプラグインとその用途をここに追記していく（行動ルール4により、ノート個別の動的表示（Dataviewjs）は使わない方針）。

## このvaultで作業する際の注意

- 会話・提案は日本語で行う
- 大量操作（10件超の移動・書き換え）の前には必ず対象一覧を提示して承認を得る
