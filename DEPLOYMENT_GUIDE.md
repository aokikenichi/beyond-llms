# Beyond LLMs · GitHub Pages公開と切り戻し

初回公開は2026-12-10 JST。公開したタグ、Actions実行、本番確認の記録は [PUBLICATION_REPORT.md](PUBLICATION_REPORT.md)、確認項目は [PUBLICATION_CHECKLIST.md](PUBLICATION_CHECKLIST.md)。

## 承認済みの版を登録する

1. ZIPを展開し `sha256sum -c SHA256SUMS` を実行する。GitHubの所有者権限で `aokikenichi/beyond-llms` の有無を確認する。既存の履歴があれば現在のリポジトリをクローンして差分を取り込む。
2. 名称、URL、版、ライセンス、可視性について承認済みの内容をソース・文書に反映する。配信対象は `site/`。リポジトリがPublicの場合、登録する各ファイルと履歴はリポジトリから閲覧できる。承認済み版のハッシュを作り直し、テストする。
3. 新規作成の場合だけ、以下の例で承認済みコミットを登録する。例の `--public` はPublicとして承認された場合。既存repoを置き換えるための強制pushは不要。

```sh
gh auth status
git init -b main
git add .
git commit -m "Prepare Beyond LLMs v1.0.0 Alpha"
gh repo create aokikenichi/beyond-llms --public --source=. --remote=origin --push
git rev-parse HEAD
```

## Pagesを有効にする

リポジトリの Settings → Pages → Build and deployment → Source で GitHub Actions を選ぶ。利用可能なら `github-pages` 環境に既定ブランチ限定のデプロイとレビュー要件を設定する。リポジトリの契約・組織ルールで利用できる設定を使う。[GitHub Pages公開元](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [カスタムワークフロー](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

Actionsから `Deploy Beyond LLMs to GitHub Pages` を選び、承認済み `main`、`approved=true`、承認済みコミットの完全なSHA、承認済みの末尾スラッシュ付きHTTPS URLと、JST初回公開日を指定する。CLIの例は次のとおり。

```sh
gh workflow run pages.yml --repo aokikenichi/beyond-llms --ref main \
  -f approved=true -f approved_commit="$BEYOND_LLMS_APPROVED_SHA" \
  -f public_url=https://aokikenichi.github.io/beyond-llms/ \
  -f publication_date="$BEYOND_LLMS_APPROVED_PUBLICATION_DATE"
gh run list --repo aokikenichi/beyond-llms --workflow pages.yml --limit 4
gh run watch "$BEYOND_LLMS_ACTIONS_RUN_ID" --repo aokikenichi/beyond-llms --exit-status
```

初回公開で承認した日付が未来の場合、そのJST日付に入ってから手動実行する。実際のPages公開日をJSTで記録し、日付をまたいで差が生じた場合は実日付で再ビルド・再配信する。後続の修正や再配信では初回公開日を維持する。

`content/editorial.json` の `researchDate` は調査対象の基準日、`updatedOn` は最終編集日。デプロイ時の `publication_date` は配布用の `publicationDate` に設定する。公開日が後日でも `updatedOn` を保持し、sitemapの `lastmod` に使う。登録用の `site/` と単体HTMLには未確定の公開日と `noindex` を保持する。

## 配信・本番の照合

- `build` が検証・ソースからの再現・Chromiumブラウザテストを通過したこと、承認したドメイン・パス・日付で `site/` だけがアップロードされたことを確認する。deployはbuild成功時のみ開始する。
- `deploy` 成功とPagesの実URLを確認する。トップ、JSON、画像とサイトマップが取得でき、HTMLのcanonical・版・日付が承認値と一致することを確かめる。
- 共有URL、日英切替、検索、一覧、関係選択、3巻へのリンクをブラウザで再確認する。デプロイ成功、HTTP到達、本番機能確認を個別に記録する。不存在パスの404と、表示上のHubリンクも確認する。
- 確認したコミットに合意したタグを付ける。既存サイトの改修は別承認後に進める。

## 切り戻し

公開済みの健全な版のタグ・公開日・ハッシュを特定する。既定ブランチで問題コミットを `git revert` するか、承認済みの復元コミットを作成し、復元したソースと候補配布物を整合させる。ワークフローを承認付きで再実行し、最初の公開日を再使用する。Actions、URL、本番機能を再確認する。初回公開で復元先がない重大問題は、所有者の承認を得てPagesの配信停止を選択する。Gitの履歴と検証結果は保存する。

`robots.txt` はドメインルートで制御される。このプロジェクトの候補にはHTMLの `noindex` を出力し、公開ビルドで除去して正規URL・OG・sitemapを生成する。親サイトの索引設定が必要な場合は親サイト側の別作業として扱う。
