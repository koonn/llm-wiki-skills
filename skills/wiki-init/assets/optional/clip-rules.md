# 任意コンポーネント: 原典取得ツール

`_tools/clip.mjs`（Web記事・PDF・YouTube）と `_tools/x-clip.mjs`（Xポスト）を導入したときに、
**CLAUDE.md の行動ルール15以降として追記する文面**。

導入していないうちは追記しない。実体の無いコマンドを規約が指していると、読み手（エージェント）が
存在しないコマンドを呼びに行く。**規約はツールが入った後に足す。**

## 導入手順

1. `_tools/` に `clip.mjs` ／ `lib/{youtube,x}.mjs` ／（Xを使うなら）`x-clip.mjs` を配置する
2. `_tools/package.json` の `dependencies` に `"defuddle": "^0.19.2"` を足して `npm install`
3. 外部依存を入れる（使う経路の分だけでよい）:
   - Web記事: `curl`
   - PDF: `poppler`（`pdftotext` / `pdfinfo`）
   - YouTube: `yt-dlp` ・ `ffmpeg` ・ `whisper-cli`（whisper.cpp）＋ ggmlモデル
   - X: `_tools/.env` にCookie（`X_AUTH_TOKEN` / `X_CT0`）
4. `.gitignore` に `_tools/node_modules/` `_tools/.env` `_tools/.cache/` があることを確認する（初期の`.gitignore`には既に入っている）
5. 下の文面を CLAUDE.md の「エージェントの行動ルール」末尾へ追記し、「ツール環境」表の該当行を埋める

---

## 追記する文面

15. **原典の取得は`_tools/clip.mjs`**: URLから原典（Web記事・PDF・YouTube）を`05_Raw/`に取り込むときは `node _tools/clip.mjs <URL>` を使う（Obsidian Web Clipperと同じ抽出エンジンをローカルで叩く。本文がモデルを経由しないので逐語の全文が残り、会話のコンテキストも消費しない）。WebFetch・組み込みの取得ツールは**下見**（読む価値があるかの判断）に留め、vaultに保存する本文の生成には使わない。本文が取れなかったとき（exit 2）は**本文ファイルを作らない**——ブラウザで保存したHTMLを`--html`で渡すか、`raw: none` / `form: stub`に留める。「取得ツールの制約で全文が取れなかった」を抜粋の理由にしない
16. **PDF原典の扱い**: 原典がPDFのときも `clip.mjs` が扱う（自動でPDF経路に入る）。原典PDFは `05_Raw/Docs/<名前>（原典）.pdf` に保存し、`raw:` はそのPDFを指してよい（`form:` は**raw側の完全性**で判定するので、原典PDFを指すなら `full`）。抽出テキストの `.md` を併置するかは**原典の条件で決める**——通常は両方（PDFはgit管理外なので、gitに内容を残すのは`.md`の側）。ただし**原典が全文の複製を禁じている場合は `.md` を作らず `--pdf-only` でPDFだけ保存する**。これは「取得できなかった」のではなく実体のある制約であり、抜粋・原典参照に留めてよい正当な理由になる
17. **長い原典は写さず索引を作る**: 数百ページの書籍・教科書のように全文の書き出しが現実的でない原典、および複製が許されない原典では、**本文を写す代わりに論点マップへページ番号を付ける**。`10_Wiki/Entities/People/<人物>/` のクリップや `Summaries/` の論点マップの各項目に `[[05_Raw/Docs/<名前>（原典）.pdf#page=N|p.N–M]]` を添えると、人はObsidianからそのページへ飛べ、エージェントは Read のページ指定で必要な数ページだけ読める（`extractWikilinks` は `#page=` を除いた実体パスで判定するのでlintのリンク切れにはならない）。**索引が本文の代わりになる**——全文がvaultに無くても、どの資料のどこを読むかは決まる
18. **YouTubeの書き起こし**: 動画の原典も `clip.mjs` が扱う（自動でYouTube経路に入る）。**手動字幕があればそれを使い、無ければWhisper（`whisper-cli`）で音声から起こす**。**自動字幕は既定では使わない**——日本語の自動字幕は句読点を持ちながら固有名詞が崩れるため、見た目の整い方から品質を判定できず、「読めるが間違っている本文」が原典として残る。必要なときだけ `--captions auto` で明示的に許可し、その素性は frontmatter の `transcript:` に残る（`captions-manual` / `captions-auto` / `whisper` とモデル名）。本文は60秒ごとのブロックに束ね、各ブロックの頭に `[00:12:34](https://www.youtube.com/watch?v=ID&t=754s)` を置く——**行動ルール17の時間軸版**で、全文がvaultにあっても原典の「どこ」かへ常に戻れる。ブロック内は1セグメント1行のまま残す（日本語の書き起こしは句点が入らないことが多く、連結すると読めない壁になる）
19. **Xポストの取り込み**: Xのポストを`05_Raw/`に取り込むときは、単発URLなら`clip.mjs`（自動でX経路に入る）、特定ユーザーをまとめてなら`node _tools/x-clip.mjs @handle`を使う。ファイルは「1ユーザー×1期間」で割り（既定は年。`--shard quarter|month`）、再実行は前回の最新ID（frontmatterの`x_newest_id`）より後だけを本文の末尾に足す——**過去の期間のシャードは書き換えない**。`05_Raw/`の不変性は「過去を封印し、育つのは現在の窓だけ」という形で保つ。各ポストの見出しは原典へのパーマリンク（**行動ルール18の投稿単位版**）で、連投は1セクションに束ねつつ続きにも個別リンクを残す。既定では他人へのリプライとリツイートを除くが、**自己スレッド（本人の連投）は本人の発言なので常に含む**。認証は`_tools/.env`のCookie（git管理外）で、Cookieが無い環境では認証なしの経路に落ちて長文が280字で切れる——そのときは`form: excerpt`になるので、切り詰めの有無は常にfrontmatterから分かる

---

## ツール環境表の埋め方

| 情報の種類 | ツール |
|---|---|
| Web記事のクリップ | 人はObsidian Web Clipper（Chrome拡張）／エージェントは`_tools/clip.mjs`（同じdefuddleエンジンのCLI。行動ルール15） |
| 動画（YouTube）の書き起こし | `_tools/clip.mjs`（手動字幕→無ければWhisper。行動ルール18） |
| Xポストの取り込み | 単発URLは`_tools/clip.mjs`／ユーザー単位は`_tools/x-clip.mjs`（行動ルール19） |
