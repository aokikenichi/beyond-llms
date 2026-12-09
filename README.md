# Beyond LLMs

知能の未知なる領域を地図にする。JEPA、Successor Representation、Active Inferenceの3巻から、表現・予測・行動・記憶・推論と統合・学習と適応・身体・集合と創発をたどる、Research Landscapeシリーズのハブです。

**[Beyond LLMs v1.0.0 Alpha](https://aokikenichi.github.io/beyond-llms/)** · 初回公開日 2026-12-10 JST · 調査基準日 2026-12-08 JST · 最終編集日 2026-12-09 JST

8領域、24テーマ、25接続、51文献。公開済み3巻・制作中0件・候補21件。

## 閲覧する

ZIP内の `validation/preview/beyond_llms_preview.html` をブラウザで直接開くと、オフラインでも地図・日英切り替え・検索を試せます。外部の個別巻や文献を開くには接続が必要です。

GitHub Pages用と同じファイルセットを確認する場合は、展開した `beyond-llms` ディレクトリで実行します。

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory site
```

[http://127.0.0.1:8000/](http://127.0.0.1:8000/) を開きます。データをHTTPで取得するため、配布ディレクトリの `index.html` はローカルHTTP経由でお使いください。

## 更新・検証する

```sh
python3 scripts/validate-data.py --check-v1
python3 scripts/build.py --preview validation/preview/beyond_llms_preview.html
python3 tests/test_data.py
python3 tests/test_release.py
```

データ更新中は `--check-v1` を外して一般検証します。次版を確定するときに件数・状態のテストを更新します。データ編集とCSV再生成は [CONTENT_GUIDE.md](CONTENT_GUIDE.md) を参照してください。

ブラウザテストを再現する場合は、Python環境にPlaywrightとChromiumを用意します。

```sh
python3 -m pip install -r tests/requirements.txt
python3 -m playwright install chromium --only-shell
python3 tests/test_browser.py --screenshots validation/screenshots --preview validation/preview/beyond_llms_preview.html
```

実行環境にChrome/Chromiumがある場合は `--chromium /path/to/browser` でも起動できます。サイトの閲覧とビルドにPlaywrightは不要です。

## ファイル構成

| パス | 収録内容 |
| --- | --- |
| `src/`, `assets/` | HTML、CSS、ES Modules、SVG |
| `data/` | Step 1の正規JSON 4点と、対応するCSV 3点 |
| `content/` | Step 1本文および画面向けの補完訳 |
| `site/` | ビルド済みのPages配布物 |
| `tests/`, `validation/` | テスト、結果ログ、画面キャプチャー、単体HTMLプレビュー |
| `docs/step1/` | 入力ZIPの内容一式。実装中の編集対象は `data/` と `content/` |

## ライセンス

許諾権のあるコードは [MIT](LICENSE)、オリジナル原稿・図版は [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) です。著者のクレジット、独自解説文、配布物および第三者資料の扱いは [ライセンスの適用範囲](LICENSE-CONTENT.md) を参照してください。両文書は `site/` と単体プレビューからも取得できます。

- [ARCHITECTURE.md](ARCHITECTURE.md) · [CONTENT_GUIDE.md](CONTENT_GUIDE.md) · [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)
- [IMPLEMENTATION_REPORT.md](IMPLEMENTATION_REPORT.md) · [VERIFICATION_REPORT.md](VERIFICATION_REPORT.md) · [STEP1_TRACEABILITY.md](STEP1_TRACEABILITY.md)
- [CHANGELOG.md](CHANGELOG.md)

## 監査と公開

- [最終監査報告](FINAL_AUDIT_REPORT.md) · [書誌監査](REFERENCE_AUDIT.csv) · [接続監査](RELATIONSHIP_AUDIT.csv) · [問題台帳](ISSUE_REGISTER.csv)
- [公開判定](RELEASE_READINESS.md) · [リリースノート](RELEASE_NOTES.md) · [公開チェックリスト](PUBLICATION_CHECKLIST.md)
- [運用](MAINTENANCE_GUIDE.md) · [既存サイトからの導線案](CROSS_SITE_LINK_PLAN.md)

リポジトリ登録用のファイルは `sha256sum -c SHA256SUMS` で照合できます。macOSでは `shasum -a 256 -c SHA256SUMS` を使用できます。初回公開のコミット、Actions実行、本番確認は [PUBLICATION_REPORT.md](PUBLICATION_REPORT.md) に記録しています。以後の更新も、オーナーが完全なコミットSHA・URL・日付を承認した後、GitHub Actionsでデプロイします。
