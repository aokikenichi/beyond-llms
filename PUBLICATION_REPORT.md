# Beyond LLMs · 初回公開報告

**本番公開・主要機能確認済み。** Research Landscapeシリーズの総合ポータル Beyond LLMs v1.0.0 Alphaを2026-12-10 JSTに公開した。

| 項目 | 記録 |
| --- | --- |
| 公開URL | [Beyond LLMs](https://aokikenichi.github.io/beyond-llms/) |
| 元コミット | [6469278cfe57ddac4b3019e310c9106a1c14c3a8](https://github.com/aokikenichi/beyond-llms/commit/6469278cfe57ddac4b3019e310c9106a1c14c3a8) |
| 版とタグ | [v1.0.0 Alpha · v1.0.0-alpha](https://github.com/aokikenichi/beyond-llms/releases/tag/v1.0.0-alpha)。GitHub上の区分はPre-release |
| 日付 | 調査基準日 2026-12-08、最終編集日 2026-12-09、初回公開日 2026-12-10（JST） |
| 許諾 | 対象コードはMIT、オリジナル原稿・図版はCC BY 4.0。[適用範囲](LICENSE-CONTENT.md) |
| Actions | [手動実行 #48330901235](https://github.com/aokikenichi/beyond-llms/actions/runs/48330901235)。承認済みの完全SHA、URL、公開日を指定 |
| 配布artifact | `github-pages`、ID `16298231828`、276,537 bytes |
| artifactのSHA-256 | `be4bddfaf518c15bba6286e6bde76983e9a99baa7edb3a1e38b7da08402653c5`（GitHub記録） |

## 公開後の確認

1. **Actions。** 承認SHA照合、正規データ・CSV検証、候補の再生成と差分比較、自動テスト、Chromium、公開メタデータ、artifact登録、Pagesへのデプロイが成功した。収録数は8領域、24テーマ、25接続、51文献。
2. **本番URL。** HTTPSでトップ、CSSを適用した画面、SVG・OG画像、編集メタデータJSON、サイトマップを表示した。canonicalとOG URLは公開URL、OG画像は1200×630px。noindexは解除済み。存在しないパスで専用404とトップへのリンクを確認した。
3. **本番機能。** 俯瞰・関連探索・一覧、テーマ選択と詳細、接続・根拠・文献、検索、領域と根拠のフィルター、ズームとキーボードパン、日英切り替え、共有URL復元を操作した。390×844pxでは横方向のはみ出しがなく、領域拡大と一覧選択が動作した。既存3巻へのリンクはすべて到達した。
4. **保存。** タグは本番ソースのSHAと一致。リポジトリのWebsite欄を公開済みPagesに設定した。テストの結果は[本番検証ログ](validation/production/2026-12-10.log)、タグから再現した19ファイルのハッシュは[ローカル再生成の配布目録](validation/production/2026-12-10-site.SHA256SUMS)に記録した。

数値のHTTPステータスと全CDN応答のバイト照合、物理スマートフォン、Apple環境のSafari、マルチタッチ、支援技術は未計測。原著の全文精査、専門家によるレビュー、研究結果の独立再現、研究データの更新を継続する。

個人トップおよび既存3巻へのハブ導線は差分案をレビュー中。既存4サイトの反映には個別の承認を得る。[導線方針](CROSS_SITE_LINK_PLAN.md)
