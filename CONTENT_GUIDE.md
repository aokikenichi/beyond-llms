# Content guide

## 編集先

研究事実は `data/` の4 JSONから編集します。項目、意味、列挙値は [データ仕様](docs/step1/data-schema.md) を参照してください。フィールドは [構造検査](scripts/validate-data.py) が型、必須値、ID、参照関係と併せて検証します。CSVはJSONから再生成します。 `site/` はビルド出力です。

| 変更 | 編集先 |
| --- | --- |
| テーマの説明、公開状況、巻番号、URL | `data/landscapes.json` |
| 領域名・色・説明 | `data/dimensions.json` |
| 研究間接続と根拠、適用範囲、文献 | `data/relations.json` |
| 文献、書誌確認範囲、確認日 | `data/references.json` |
| UI、ラベル、列挙値の和英 | `src/js/copy.js` |
| 掲載原稿、横断表、候補デモ、書誌補訳 | `content/`。編集対象の表と対応する `editorial.json` |
| 公開日・外部リポジトリ導線の管理 | `content/editorial.json` の研究基準日・最終編集日、公開ワークフローの承認済み公開日とURL |

## 新しい個別マップを本ポータルへ追加する

1. 既存候補を進める場合は `topic_id` を再利用します。新規テーマでは重複のない `T-…`、主領域の末尾スロット、主・副領域、研究の種類、学問タグ、問い・概要・技術・LLM接続の日英を記入します。初期の候補は `status: "candidate"`、公開情報は `null`、編集上の優先度は1〜3です。
2. 文献を追加する場合は `references.json` に `P-…`、書誌、原典URLと書誌URL、確認日・確認範囲を登録し、テーマまたは接続から引用します。新しい書誌確認範囲や版の補足を日本語でも表示するときは `content/editorial.json` の `checksJa` と `noteJa` に訳を追加します。
3. 接続は `relations.json` に新しい `L-…` と両端の既存IDを登録します。関係型、方向、主張と適用範囲の日英、根拠区分、引用を記録します。既定表示として指定できるのはE1・E2です。Tier 1候補には連続順位と日英理由を追加します。表示で追加デモが必要なら `research-roadmap.md` と `editorial.json` の対応行を追加します。
4. 調査・制作開始時は `status` を `in_progress` に更新します。候補の優先度を引き継げます。個別サイト公開時は同じIDで `status: "published"`、一意の整数 `volume`、確認済みのHTTPS `published_url` を一緒に設定します。候補から公開へ移す際は `research_priority`、`frontier_rank` と `frontier_reason_ja/en` を `null` にし、他候補のTier 1順位を詰めます。公開巻カード、件数、地図、静的フォールバックがビルド後に更新されます。紹介文は `portal-copy.md` に日英を追加できます。省略時はテーマ概要を表示します。
5. CSVを再生成し、構造と参照を検証してビルドします。

   ```sh
   python3 scripts/validate-data.py --write-csv
   python3 scripts/validate-data.py
   python3 scripts/build.py --preview validation/preview/beyond_llms_preview.html
   ```

6. 変更履歴に研究上の変更・根拠・確認日を記録します。新しい巻の表示、リンク、共有URL、日英、モバイル、キーボードを確認し、版固有の受け入れ件数を更新します。

`site/` に各巻の本体は含めず、各巻の公開URLを保持します。公開される接続の範囲はStep 1のデータ仕様を起点に判断します。

次の版ではE1が直接支える範囲を本文・制約と一緒に書き、数理結果、特定課題での実装、経験的実験を区別します。引用した著者稿が掲載版と異なるときは会議・誌版の識別子と版の補足を付けます。訂正・撤回・代替URLは書誌監査と変更履歴に記録します。[運用](MAINTENANCE_GUIDE.md)
