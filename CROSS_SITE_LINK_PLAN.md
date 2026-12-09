# Beyond LLMs · 既存サイトからの導線案

候補時点では観察と案の作成まで。Hubの本番URLで主要機能を確認した後に、各サイトへの変更範囲について承認を得る。記録日 2026-12-09 JST。

| 対象 | 公開入口の確認 | 公開中の導線とブランド | リポジトリの確認 |
| --- | --- | --- | --- |
| 個人トップ | HTTP 200。Kenichi Aoki \| Index。Think. Model. Act. | Featured Projects、Projects & GitHub、What's Newが3巻にリンク。新着5件を12/06、12/05、12/03、12/01、11/30の降順で確認 | `aokikenichi.github.io` main `2013074d` |
| Vol.01 JEPA | HTTP 200。JEPA Research Landscape — From First Encounters to Research Frontiers | 公開HTMLのJSで共通ナビとフッターを生成。公開JSの `seriesLinks()` に個人、研究シリーズラベル、JEPA、SR、能動推論の日英リンク | 専用 repo main `56a85abc` はREADMEが入口。現行サイトの修正対象は個人repo内の `jepa-research-landscape/`。変更時に配信元を再確認 |
| Vol.02 SR | HTTP 200。Successor Representation Research Landscape | ホームのシリーズ欄がJEPA・能動推論へ、フッターがJEPAと個人トップへ導線を持つ。表現・予測地図と原典、Labが入口。共通動的ナビは配布JSの生成元を再確認 | 専用 repo main `4985d76f`、配布 `site/` |
| Vol.03 能動推論 | HTTP 200。Active Inference Research Landscape | 公開HTMLで共通ナビ・フッターを確認。相対リンク `./beyond-llms/` は200の個別巻内比較コンテンツ | 専用 repo main `fcef312b`、生成型・配布 `dist/` |
| Hub | 予定URLの未認証HTTPは404 | 各巻の正式公開URLにリンク | 予定repoの未認証HTTPは404。既存非公開repoの有無は所有者権限で確認 |

確認先は [個人トップ](https://aokikenichi.github.io/)、[JEPA](https://aokikenichi.github.io/jepa-research-landscape/)、[SR](https://aokikenichi.github.io/successor-representation-landscape/)、[能動推論](https://aokikenichi.github.io/active-inference-research-landscape/)。HTTP取得と公開コードの確認を行った。この環境のChromiumから公開先への直接ナビゲーションは通信エラーで、4サイト全部の操作検証は未実施。公開GitHub上で管理ポリシー案の正本URLは404。保管済みの `GITHUB_POLICY.md` v1.0 Draft と引き継ぎのルールを参照した。

## 変更案

| 対象 | 変更候補 | 検証 |
| --- | --- | --- |
| JEPA | 現行配信元の `seriesLinks()` の研究シリーズラベルをHubリンクへ。表示言語と `aria-current` を維持 | 日本語・英語、ヘッダー・フッター、現行相対パス |
| SR | 共通シリーズナビまたはホームの既存シリーズ欄へHubリンクを挿入。配布目録を生成し直す | ホームと子ページ、既存JS、正規URL、`site/` のSHA目録 |
| 能動推論 | 共通レイアウト生成側の研究シリーズラベルを外部Hubに結ぶ。現在の巻内比較ページとその導線を維持 | `dist/` を再生成、全ルートの相対リンクと新しい外部リンク |
| 個人トップ | Featured ProjectsにHubカード、Projects & GitHubに簡易リンク、What's Newに実際の公開日を追加 | What's Newは公開日降順、最新5件。6件目になった場合は一覧の最古1件だけを除く。日付同一時は実際の公開順 |

作業直前に対象の最新SHA、README、AGENTSが存在する場合の内容、実配信元を確認する。差分はシリーズ導線だけに絞り、承認を経て各repoで配信する。Hubは3巻のソースや配布物を収録せず、各巻が個別に育てられる構成を維持する。

提案文は「Beyond LLMs — JEPA、サクセサ表象、能動推論から、表現・予測・行動・記憶へ広がる知能研究の地図」。
