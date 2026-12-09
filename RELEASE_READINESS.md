# Beyond LLMs · 公開判定

**CONDITIONAL GO。** 初回Alphaの候補はローカル検証済み。研究内容と配布候補にCritical／Highの未解決項目はない。

Step 3BのPhase Aレビュー後に、オーナーはPublicリポジトリの登録範囲、名称、版およびライセンス案を承認した。正式な許諾範囲は [LICENSE-CONTENT.md](LICENSE-CONTENT.md)。デプロイの承認と実績は [PUBLICATION_CHECKLIST.md](PUBLICATION_CHECKLIST.md) に記録する。

| 承認対象 | 提案 |
| --- | --- |
| 表示名 | Beyond LLMs |
| シリーズ | Research Landscape |
| リポジトリ | `aokikenichi/beyond-llms` |
| 正規URL | [https://aokikenichi.github.io/beyond-llms/](https://aokikenichi.github.io/beyond-llms/) |
| 版 | v1.0.0 Alpha。Gitタグ案は `v1.0.0-alpha` |
| 研究基準日 | 2026-12-08 JST |
| 最終編集日 | 2026-12-09 JST。初回公開時点までに追加修正があれば更新 |
| 初回公開日 | 実際の公開日をJSTで記録。リリースの承認入力に明示 |
| Pages配信 | `site/` のみ |
| リポジトリ可視性 | Publicを提案。リポジトリ公開でソース・正規データ・Step 1・監査ログ等も見える |
| ライセンス案 | 権利を確認したコードにMIT、許諾可能な原稿・編集データとオリジナル図版にCC BY 4.0。分離して明記 |

## 公開前に必要な条件

1. オーナーが表示名、リポジトリ名、正規URL、版、可視性、対象別の利用条件を承認する。
2. Publicの閲覧対象に含まれる履歴・資料と、コード・原稿・図版・データの公開権限を確認する。登録用ファイルでは、合意した対象についてMIT本文とCC BY 4.0の適用範囲を配布物と単体プレビューに含める。
3. 承認済みコミットから、GitHub ActionsをPagesの配布元として手動実行する。承認入力と完全なURL・公開日がそろって初めて配布用メタデータが生成される。
4. ワークフロー成功、公開URL、配信された版と公開日、本番機能を順に確認する。確認後に公開版を記録する。

コードはPython標準ライブラリとブラウザ標準機能で動く。Playwrightは検証環境のみ。ページにフォントバイナリ、論文PDF、第三者の図表、既存3巻の実体は同梱していない。元のSVG・掲載画像はポータル用に制作した素材として扱い、権利者の承認対象にする。書誌の事実と第三者の原文、データベース等に独立の権利がある場合は、ポータル自身が付与する許諾の対象から除く。引用先サイトの利用条件は各提供元を参照する。[MIT](https://opensource.org/license/mit) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

## Alpha公開後も継続する課題

- 全原著の全文精査、学術専門家レビュー、研究結果・導出の独立再現。
- Safari、iOS・Androidの実機、ピンチ、スクリーンリーダー、支援技術。Linux WebKit、ブラウザのタッチ模擬と分けて記録する。
- 本番Pagesでのキャッシュ、SNSクローラー、実ネットワーク性能、外部文献リンクの地域差と長期変化。
- 既存サイトからHubへのリンク追加。公開済みHubを確認し、別途承認を得てから作業する。

配信と切り戻しは [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)。
