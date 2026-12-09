# Beyond LLMs · Step 1 v1.0

Research Integration & Portal Design。2026-12-08 JST。

公開済みのJEPA、Successor Representation、Active Inferenceを起点にした、日英の研究ポータルの設計とデータ。8領域、24テーマ、23接続、48文献を収録。次の個別巻の第一候補は因果表現学習。

## 最初に読む

1. [concept.md](concept.md) で企画の目的と対象を確認する。
2. [landscape-map-preview.png](landscape-map-preview.png) で初期の24テーマと既定8接続を俯瞰する。
3. [cross-landscape-analysis.md](cross-landscape-analysis.md) と [research-roadmap.md](research-roadmap.md) で、接続の根拠と次のテーマを読む。
4. 実装担当は [implementation-brief.md](implementation-brief.md) から着手する。

## 成果物

| 分類 | ファイル |
| --- | --- |
| 企画・既存巻 | [concept.md](concept.md)、[existing-landscapes-review.md](existing-landscapes-review.md) |
| 分類・横断・候補 | [research-taxonomy.md](research-taxonomy.md)、[cross-landscape-analysis.md](cross-landscape-analysis.md)、[research-roadmap.md](research-roadmap.md) |
| 調査データ | [research-topics.csv](research-topics.csv)、[research-relations.csv](research-relations.csv)、[references.csv](references.csv) |
| Webデータ | [dimensions.json](dimensions.json)、[landscapes.json](landscapes.json)、[relations.json](relations.json)、[references.json](references.json)、[data-schema.md](data-schema.md) |
| 画面・原稿 | [portal-design.md](portal-design.md)、[portal-copy.md](portal-copy.md)、[landscape-map.svg](landscape-map.svg)、[desktop-wireframe.svg](desktop-wireframe.svg)、[mobile-wireframe.svg](mobile-wireframe.svg) |
| 実装引き継ぎ | [implementation-brief.md](implementation-brief.md) |
| 品質確認 | [verification-report.md](verification-report.md)、README.md、[validate-data.py](validate-data.py) |
| 表示用画像 | [landscape-map-preview.png](landscape-map-preview.png) |

## データを更新する

JSONが正本。展開したフォルダで `python3 validate-data.py --check-v1` を実行すると、初版の件数・公開状態と参照整合性を検査する。再生成は `python3 validate-data.py --write-csv`。スクリプトはPython標準ライブラリで実行できる。更新時に各IDを維持する。

## Step 2へ

調査データ、画面設計、日英コピー、実装判断、受け入れ条件を収録した。Pagesのサブパスを想定してローカルで静的サイトを構築し、地図と一覧、証拠付きの関連表示、日英切り替えを検証する。公開・外部サイト編集・GitHubへの反映は別工程。
