# Step 1 → Step 2 → Step 3 対応表

元資料は添付 `beyond_llms_step1_v1.0.zip`。研究データは `data/`、原稿と設計は `content/`・`docs/step1/` に含む。最初の表はStep 2時点の要求対応と当時の件数。候補版での変更理由と再検証は末尾の表および [VERIFICATION_REPORT.md](VERIFICATION_REPORT.md) を参照。

| Step 1の要求／原典 | 実装場所 | 検証 |
| --- | --- | --- |
| 企画、知能研究の8領域、ポータルの主題 · `concept.md`, `research-taxonomy.md` | Hero、概要、領域カード、方法論、正規 `dimensions.json` | 初期件数8、各領域から絞り込み |
| 公開巻紹介、シリーズの連続性 · `existing-landscapes-review.md`, `portal-copy.md` | `#published`、正規 `landscapes.json`、静的フォールバック、フッター | 3巻の巻番号と正規URL、入口HTTP 200、JS無効時のリンク |
| 単一ページとアンカーの構成 · `portal-design.md` | `src/index.html`, `app.js` の全セクション | 全見出しのDOM表示、直接URL、ブラウザ戻る／進む |
| 24ノード・23接続・初期8本 · `landscape-map.svg`, `relations.json` | `graph.js` の固定配置、`app.js` の描画条件 | 24 SVGノード、8クラスタ、8初期SVG接続、23件のカタログ |
| 俯瞰の固定スロットと主領域色 · `portal-design.md`, `landscape-map.svg` | `overviewLayout`、正規 `map_slot` と色 | レイアウトと絞り込み、キャプチャー |
| 関連探索の順位、上限、孤立 · `portal-design.md` | `sortedNearby`, `focusLayout`、詳細の関連一覧 | JEPAの近傍・E3抑制、GWTの登録接続なし |
| 検索のNFKC、大小無視、複数語AND · `implementation-brief.md` | `topicMatches`, `normalize` | 和英・全角混在、複数語、一致なし |
| 主副領域、学問領域、状態の合成 · `portal-design.md` | `topicMatches`、チェックボックス | D04でSR一致、状態複数選択、領域とのAND |
| 関係型・根拠の合成、E3制御 · `portal-design.md` | `edgeMatches`, `drawable` | E3明示時に4本、E1で12本。ノード件数維持 |
| パン、ズーム、全体表示、絞り込み解除 · `implementation-brief.md` | `LandscapeGraph`、地図ツールバー | マウス・キーボード・ボタン。状態保持、ピンチ実機未検証 |
| 一覧と地図の詳細、絞り込み対象外 · `portal-design.md` | HTML一覧、`map-details` | 地図／一覧の同一内容、テーマを保持した絞り込み |
| 関係説明・方向・制約・文献 · `data-schema.md` | SVGの線、関連一覧、接続詳細とカタログ | E2・E3の詳細、E3の支持範囲、元／先と出典へのリンク |
| 横断分析、指定接続、研究案 · `cross-landscape-analysis.md` | `#connections`、接続詳細、デモ案の開閉 | 日英の14軸＋不確実性、公開3巻の接続、引用集約 |
| 有力6候補と21件 · `research-roadmap.md` | `#frontiers` と `#roadmap` | 第1候補の確認、Tier 6／11／4、状態表示 |
| 日英UI・原稿、閲覧状態 · `portal-copy.md` | `copy.js`, `content/`、`render` | 両言語で全幅、共有・切り替えの状態保持、補訳は編集資料に記録 |
| 48文献、書誌の記載範囲 · `verification-report.md` | `#references`、文献詳細カード、データ索引 | 文献数、領域・テーマ・接続フィルター、DOIリンク例、E0保留例 |
| AI利用、分類、根拠、限界 · `portal-copy.md` | `#methodology` | 日英、データとJSモジュールの導線、基準日・版 |
| PCとモバイルの配置 · 2ワイヤーフレーム | `site.css` と地図コントロール | 6画面幅、2言語、PC／モバイル実ブラウザ画像 |
| AA・キーボード・読み上げ · `portal-design.md` | セマンティックHTML、HTML一覧、focus-visible、状態通知、コントラスト | 代表色計測、Tab・Enter・Space・矢印とフォーカス復帰。支援技術の実機試験は未実施 |
| データ構造・CSV、失敗時・相対パス · `data-schema.md`, `implementation-brief.md` | 正規データ、検証スクリプト、静的フォールバック、`site/` | 原本との一致、構造検査、一時HTTPの2サブパス、失敗と復旧 |
| 納品・Step 3への移管 · `implementation-brief.md` | ルート運用資料、`validation/`、手動Pagesワークフロー | ZIP展開、ローカルで再ビルド・起動。公開環境への登録と配信は次工程 |

## Step 3の差分と追跡

| Step 1の判断 | Step 3での反映 | 再確認 |
| --- | --- | --- |
| SR–能動推論の一般化の可能性をE3で記録 | 元のIDを保持。離散SR-AIFと階層能動推論の報告範囲に限定したE1を追加 | 両原著の方法と実験。関連探索と出典 |
| JEPA–能動推論の観測モデル案をE3で記録 | 校正と部分観測の実験案を明示。別IDでSIGRegの条件付き数理E1を追加 | プレプリントの定理と仮定。共有URL、並行線、理論と実装の表示 |
| 23接続・48文献、地図は8本を初期表示 | 25接続・51文献。既定の8本と既存24テーマの識別子・状態を維持 | 版固有バリデーター、日英の地図、根拠フィルター、文献一覧 |
| 因果表現学習を次の個別巻第一候補とする | CITRISの識別条件と分布外実験の違いを明示。Vol.04は未確定 | 表示、Tier 1と既存巻の区分 |
| 研究分類・編集上の仮説という立場 | 8領域の配置理由と複数領域の境界を報告。数理・実装・仮説の範囲をサイトに表示 | 方法論、根拠凡例と分類・候補カード |
| AAを参考に一覧経路を提供 | キーボードで関連と制約を閲覧。言語ボタンのラベルと一覧見出しを修正 | 320pxの一覧、キーボード、axe-coreの日英検査 |
| ソース、配布物と公開検証 | 通常ビルドと公開用入力を分離。公開ゲート、再生成テストと配布ハッシュを追加 | 展開後のバイト比較、公開想定メタデータ、ブラウザ三系統 |
