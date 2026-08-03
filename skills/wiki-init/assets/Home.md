---
summary: このvaultの人間向けの入口。層の役割と、どこに何を書くかの案内
created: '{{TODAY}}'
up:
tags: []
aliases:
---
# Home

エージェント向けの正典は [[CLAUDE.md]]。ここは人間が最初に開くページ。

## どこに書くか

| 書きたいもの | 置き場 |
|---|---|
| 思いつき・気づき・感想（自分の言葉） | `06_Seeds/` — 書き捨て自由。summary不要 |
| Web記事・PDF・書き起こし（他人の言葉） | `05_Raw/` — 不変。読むだけで書き換えない |
| 読んだものの要約と自分の読み | `10_Wiki/Summaries/` |
| 自分の判断が乗った概念・技法 | `10_Wiki/Concepts/` — 定義は書かない |
| 主張・命題 | `10_Wiki/Claims/` |
| 人物・役割・ツール手順 | `10_Wiki/Entities/{People,Roles,Tools}/` |
| 思考の入口（並べる順序に意味がある） | `10_Wiki/Maps/` |
| 終わりのある活動の作業産物 | `20_Projects/<名>/` |
| 日付軸の記録 | `30_Journal/YYYY/MM/` |
| ありたい自分・価値観・運用ルール | `_schema/Self/` |

迷ったら **「これは誰の言葉か」** で判定する（自分＝`06_Seeds/`、他者＝`05_Raw/`）。

## 4つの操作

| 操作 | skill | 何をするか |
|---|---|---|
| 捕捉 | （随時） | `06_Seeds/`・`05_Raw/Clips/` に負担ゼロで放り込む |
| Ingest | `wiki-ingest` | 溜まったSeeds・Rawクリップを型判定してWikiへ合成する |
| Query | `wiki-query` | vaultに問い、出典付きで答える。自分の判断だけを還流させる |
| Lint | `wiki-lint` | summary欠落・リンク切れ・矛盾・陳腐化を検出して直す |
| Distill | `wiki-distill` | 終わった活動をWikiへ蒸留し、`90_Archive/Projects/` へ送る |

## Maps

<!-- 思考の入口ノートができたらここに並べる。順序そのものに意味を持たせる -->

## 進行中のプロジェクト

<!-- `20_Projects/<名>/<名>.md` の status: active なものを手で並べる。
     動的表示（Dataviewjs）は使わない（CLAUDE.md 行動ルール4） -->
