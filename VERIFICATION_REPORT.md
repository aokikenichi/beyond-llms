# Beyond LLMs · Step 3 技術検証報告

研究基準日 2026-12-08 JST。監査日 2026-12-09 JST。対象はv1.0.0 Alpha公開候補。入力時の報告は [Step 2検証記録](validation/step2-verification.md)。

## Step 3B リリース準備の再検証

2026-12-09 JSTに登録用の版で再実行した。正規データと3つのCSV投影、自動テスト、候補の18ファイルと公開用の19ファイル、ライセンス文書のバイト一致を確認した。公開日が最終編集日の前後にある試験で、表示とsitemapに渡す最終編集日が維持されることを確認した。単体HTMLでは初回公開日未確定、`noindex`、同梱ライセンスの取得を確認した。URLと日付の不正な入力5件は拒否された。

研究データ、Step 1資料、図版、PagesワークフローのファイルはStep 3Aと一致。現環境ではChromiumを起動できず、今回のブラウザ再試験は未実施。以前の3エンジンの記録は以下を参照。GitHub ActionsでのChromiumテストおよび本番動作確認はデプロイ承認後に行う。

## 実地確認

| 検査 | 実施結果 |
| --- | --- |
| 入力 | ZIPのCRCと79ファイルを照合。添付HTMLと同梱プレビューが一致。Step 2の配布・スタンドアロンHTMLを再ビルドし、バイト単位で一致 |
| 正規データ | 8領域、24テーマ、25接続、51文献。ID・端点・出典・DOI等の一意性、状態、公開URL、日英フィールド、JSONとUTF-8 BOMのCSV投影3点の同一性 |
| 整合性と失敗 | 重複ID、未知の参照、翻訳欠落、無効な状態・根拠、列欠落、CSV差分、候補から公開までのステータス遷移を検査 |
| ブラウザ | Chromium 158.0.8127.0、Firefox 153.0、Linux WebKit 26.5でPlaywright一式。PCとタッチ模擬。6幅（320・390・768・1120・1280・1440 CSS px）で日英の横方向はみ出しを検査 |
| セクションと機能 | 全8セクション、検索、5種類のフィルター、俯瞰／関連探索／一覧、テーマと線・詳細・制約・文献、ズーム／パン、リンク、言語と表示状態の維持を確認 |
| URL・堅牢性 | 戻る／進む、E3を含む共有URLの再読込、矛盾するテーマの正規化、不正値、異なる2種の公開サブパス。データ取得失敗→再試行、JS無効時の3巻導線 |
| 画面の観察 | PCはマップと詳細を同時に閲覧可能。スマートフォンの俯瞰は文字が小さくなるため、領域別拡大ボタンと一覧を用意。カタログと詳細には同じテーマ間の関係種別を表示 |
| アクセシビリティ | キーボードによる検索・一覧・詳細・接続の制約、フォーカス、スキップリンクを確認。320pxで一覧の横方向はみ出しなし。日英の一覧・接続詳細をaxe-coreのWCAG 2.0〜2.2 A/AAタグで検査。言語ラベルの指摘を修正し再検査を通過。英語の200%文字サイズで発見したはみ出しを修正し、390／768／1440pxの日英で再検査 |
| 色・対象サイズ | テキスト18組と非テキスト2組の代表対比。測定範囲5.69〜16.78:1／3.09〜13.53:1。状態記号・ラベル・線種を併用。地図の小さなSVGタップ対象は拡大と一覧の同等経路を提供 |
| ローカル性能 | Chromiumの新規プロファイルで390／1440幅それぞれ3回。地図操作可までの時間、転送量・リクエスト、初期レイアウトシフトを記録。LANや公開CDNの性能は別途 |
| 拡張 | 一時的に120テーマに増やし、390／1440両幅で描画・選択・検索・横方向はみ出しを確認。接続も同じ倍率で増やした条件や長大な実データは未検証 |
| 文字と外部リンク | データのマークアップ風文字列がそのまま文字として見えることを確認。DOM生成にテキストノード、外部URLにはHTTPS検査を使用。認証情報・秘密鍵の典型パターンは収録ファイルから検出されず。ブラウザランタイムに外部CDN・Webフォント依存なし |
| キャッシュ | ビルドに固定時刻・乱数を使わずバイト一致。ローカルのHTTP静的ファイルで更新時刻条件の再取得を確認。Pages実運用のキャッシュは本番後に測定 |
| 配布 | 候補の `site/` は16ファイル。正規データ、ソース、資産と同一。候補のnoindexと公開用canonical・OG画像・sitemap・404・公開日を独立にテスト |
| 公開ゲート | ワークフローの手動・承認・既定ブランチ条件、ジョブごとの権限、競合制御、テスト失敗時の停止、配布パスを定義で確認。Actions上の動作とPages本番は承認後 |
| アーカイブ | SHA-256目録、CRC、展開後再ビルド・バイト比較を記録。外部の3巻のファイル本体や第三者の本文PDFは含めない |

キャプチャーは `validation/screenshots/`。機器別のログは `validation/browser.log`、`validation/firefox.log`、`validation/webkit.log`。計測の実測値は `validation/quality.log`。ビルドと展開は `validation/package.log`。書誌の到達性と原著確認は [別表](REFERENCE_AUDIT.csv)。

## 未検証

- Apple Safari、iOS／Android実機、スクリーンリーダー、多点タッチ。ブラウザのキーボードとタッチ模擬、Linux WebKitで確認できる範囲を記録した。WCAG適合性の全項目判定は未実施。
- Pages本番・Actionsの実行、公開後の配信URL、実ネットワークやキャッシュ、SNSカードのサービス別クロール、利用者側端末の表示。
- 全文精査、学術専門家レビュー、研究結果の独立再現。文献ごとの確認範囲と訂正は監査表に記載した。

## 再実行

```sh
python3 scripts/validate-data.py --check-v1
python3 scripts/build.py --preview validation/preview/beyond_llms_preview.html
python3 tests/test_data.py
python3 tests/test_release.py
python3 -m pip install -r tests/requirements.txt
python3 -m playwright install chromium --only-shell
python3 tests/test_browser.py --screenshots validation/screenshots --preview validation/preview/beyond_llms_preview.html
python3 tests/test_quality.py
```

Firefox／WebKitは対応ブラウザを導入し `tests/test_browser.py --engine firefox` または `--engine webkit` を使う。axe-coreによる検査では、取得したaxe-coreのスクリプトへのパスを `tests/test_quality.py --axe /path/to/axe.min.js` で指定する。[WCAG 2.2](https://www.w3.org/TR/WCAG22/)
