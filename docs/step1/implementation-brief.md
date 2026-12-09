# Step 2 · Codex実装指示書

## 目標

Beyond LLMs v1.0を、GitHub Pagesの `/beyond_llms/` で動作する独立した静的サイトとして実装する。公開済み3巻を入口に、24テーマと23件の接続を探索できるようにする。公開・リポジトリへの反映はStep 3の作業。

## 実装に必要な入力

1. `dimensions.json`、`landscapes.json`、`relations.json`、`references.json` がデータの正本。
2. [portal-design.md](portal-design.md) が画面・動作仕様、[portal-copy.md](portal-copy.md) がUI文言、[data-schema.md](data-schema.md) が列挙値と整合性ルール。
3. `landscape-map.svg` は配置・色・密度の参考。 `desktop-wireframe.svg` と `mobile-wireframe.svg` は操作と詳細の配置例。機能状態、文面、全ノードは上記仕様とデータで実装する。
4. [cross-landscape-analysis.md](cross-landscape-analysis.md) と [research-roadmap.md](research-roadmap.md) は編集本文の根拠。E区分・出典の範囲はデータを用いる。

## 推奨構成

```text
beyond_llms/
  README.md
  CHANGELOG.md
  docs/
  validation/
  site/
    index.html
    .nojekyll
    css/site.css
    js/app.js
    js/graph.js
    js/copy.js
    assets/
    data/
      dimensions.json
      landscapes.json
      relations.json
      references.json
```

サイトは配布する `site/` 内で完結。Pagesの artifact root に `site/` の中身を置く。内部リンクと全資産は `./` から解決し、`/assets` のようなドメインルート依存を置かない。JavaScriptはES Modules。構築にnpmやサーバーを必須としない。依存を採用する場合は固定・同梱し、配布ライセンスを保持。プレビューは配信ルートに `beyond_llms/` を作って `site/` の中身を配信する。

## 建て方

- まずHero、公開3巻へのリンク、セクション見出し、言語切替、一覧から詳細を実装。スクリプト取得失敗・無効時は静的な公開3巻への導線を出す。
- データを並列で取得し、順番やDOM表示と独立したID索引を構築する。取得失敗時は原文のエラーを転載せず、利用者向けコピーと再試行ボタンを出す。
- 俯瞰は固定グリッドとmap_slot、関連探索は選択＋一次近傍。ノードタップ、パンとズーム、フィルター、一覧とグラフの選択同期を実装。文献リストと関係詳細に出典リンクを置く。
- `document.documentElement.lang` と表示を同期。深いリンクはURLパラメーターで読み、切替時に選択とモードを維持する。同一サイト内ナビゲーションはリンクを使う。
- 初期の候補21件は情報必要量に合わせた濃度で表示。主領域をカラー、公開状態を形と文字で示す。既存サイトのURLや手元のデータの意味は改変しない。
- 参照文献は本文・書誌の説明を区別。空のDOIやプレプリント識別子の表示場所を残さない。地図上の公開状態とは別に編集優先度を表示。

## 受け入れ条件

| 試験 | 合格条件 |
| --- | --- |
| 起動・配信 | HTTPでサブパスに配信。全4 JSONと静的資産が取得できる。JS無効でも公開3巻に進める |
| 初期地図 | 8領域に24ノード。公開済み3、候補21、制作中0。既定の線は8本。E3は初期描画しない |
| 基本操作 | 地図クリックと一覧で同一詳細が開く。ズーム・パン・表示リセットは選択やフィルターを消さない |
| フィルター | テーマ名の大小文字・全半角、主副領域、Domain、公開状態、関係とEvidenceの組合せが仕様どおり |
| 関係の説明 | 選択すると両端・方向・根拠の説明・制約・文献が表示される。存在しないIDのリンクがない |
| 例外 | 該当0件・取得失敗・参照不明・空URL・近傍なしを確認。グラフ切替の途中で選択を失わない |
| URL | `?lang=en&mode=focus&topic=T-JEPA#map` のロード、更新、ブラウザ戻る、存在しないIDを検査 |
| レスポンシブ | 320、390、768、1280、1440 CSS px。PCで地図と詳細を同時に確認。スマートフォンでページに横スクロールを生じさせない |
| アクセシビリティ | キーボードで検索→一覧→詳細→出典が完結。フォーカス、スキップ、状態読み上げ、AAコントラスト、モーション制御を確認 |
| 日英 | 全主要領域・ボタン・状態・空表示・根拠・詳細・論文タイトルの使い分けを両言語で確認 |
| 整合性 | `python3 validate-data.py --check-v1`。JSONのNode・Relation・Referenceを1対1で確認 |
| 納品 | ローカルで動く静的サイト一式、起動方法、変更点、検証結果。公開作業はStep 3へ引き継ぐ |

各SVGのスクリーンショットだけで動作判定しない。実装の結果はデスクトップとモバイルで確認する。
