# 公開済み3巻の調査

2026-12-08 JST時点で、3つの公開URLの入口HTMLを直接取得し、HTTP 200を確認した。JEPAはモジュールと配布JSON・CSVから、SRと能動推論はトップと個別ページのHTMLから構成を確認した。掲載数はサイト表示または配布データの収録値。

| 巻 | 公開版・収録値 | 確認した配信情報 |
| --- | --- | --- |
| Vol.01 JEPA | `v1.1 Alpha`。522文献、主要46件、書誌引用リンク2,292件。収録期間2022-06-27〜2026-11-28 | 専用リポはPages無効。READMEは旧個人サイトからの配信と移行準備を記載。旧リポの対応ディレクトリを確認 |
| Vol.02 SR | `v1.0.1 Alpha`。49文献、7領域、28数式、15 Claims、5 Labs | 専用リポのPages有効。READMEは短い。公開ワークフローは承認付き手動起動、配布先は `site/` |
| Vol.03 Active Inference | `v1.0.0`。調査基準日2026-12-05。Aboutの収録表に104文献、38 Evidence | 専用リポのPages有効。READMEに正規JSONと配信HTMLを生成する構成、配布先 `dist/` を掲載 |

日付はこのポータルの調査日と、各サイト自身の調査基準日を区別した。記事数や文献別ステータスは各サイトで更新され得る。日英の範囲にも違いがあり、JEPAはソースの切替を確認した。SRと能動推論の公開版の閲覧導線は日本語を中心としていた。Beyond LLMsの日英カードは外部サイトの言語を切り替えない。

## Vol.01 · JEPA Research Landscape

- **目的**　潜在表現としての予測を起点に、画像・映像学習から行動条件付き世界モデルまでを初学者・実装者・研究者向けにたどる。
- **構成**　入門5記事、研究進展（4時代）、技術解説、応用領域9分類、専門コラム、動向と課題、Paper Explorer、用語集、調査方法。研究マップは本線・改善提案・応用への広がりを切り分ける。技術コラムには崩壊防止、複数未来、階層予測、予測と介入、設計比較がある。
- **数理と代表研究**　文脈・対象エンコーダと潜在予測器、マスク設計、および目的関数や学習手順による表現崩壊の抑制。LeCunの構想、I-JEPAの画像内予測、V-JEPA 2の動画事前学習とV-JEPA 2-ACの行動条件付き後学習が基準点。後者のロボット計画の実験と、LLMを接続した動画質問応答は別の評価。
- **接点と位置づけ**　主領域D02予測、副領域D01表現・D03行動。世界モデルとの接点はV-JEPA 2-ACの実装例に基づく。因果変数の識別や物体単位の潜在予測は別途検討する。

[公開サイト](https://aokikenichi.github.io/jepa-research-landscape/) · [配布JSON](https://aokikenichi.github.io/jepa-research-landscape/data/site.json) · [配布CSV](https://aokikenichi.github.io/jepa-research-landscape/data/papers.csv) · [専用リポ](https://github.com/aokikenichi/jepa-research-landscape) · [旧配布元](https://github.com/aokikenichi/aokikenichi.github.io/tree/main/jepa-research-landscape) · [I-JEPA](https://openaccess.thecvf.com/content/CVPR2023/html/Assran_Self-Supervised_Learning_From_Images_With_a_Joint-Embedding_Predictive_Architecture_CVPR_2023_paper.html) · [V-JEPA 2](https://arxiv.org/abs/2506.09985)

## Vol.02 · Successor Representation Research Landscape

- **目的**　「脳とAIは未来をどう表すか」を、強化学習の予測的表象と神経・認知の研究の両面から学ぶ。
- **構成**　入門、7領域の研究マップ、Mathematics & AI、Brain & Mind、文献、Evidence、読書経路、年表、Lab、Momennejadらの原著特集。7領域は数理・強化学習、転移・汎化、神経科学、認知・意思決定、グラフ・スペクトル・時間抽象化、Zero-shot等、応用・統合。
- **数理と代表研究**　割引占有行列、TD更新、サクセサ特徴、報酬分解、スペクトル構造。DayanのTD一般化、Barretoらのサクセサ特徴と方策改善、Stachenfeldらの予測地図、Momennejadらの人間の再評価課題が入口。
- **接点と位置づけ**　主領域D01表現、副領域D02予測・D03行動・D04記憶。認知地図には計算モデルと実験がある。方策や遷移が変わると占有の再評価が要る。TEMとの比較は構造一般化と神経予測を軸に置く。

[公開サイト](https://aokikenichi.github.io/successor-representation-landscape/) · [数理](https://aokikenichi.github.io/successor-representation-landscape/mathematics-ai/) · [原著特集](https://aokikenichi.github.io/successor-representation-landscape/featured-paper/momennejad-2017/) · [専用リポ](https://github.com/aokikenichi/successor-representation-landscape) · [配信ワークフロー](https://github.com/aokikenichi/successor-representation-landscape/blob/main/.github/workflows/pages.yml) · [Dayan 1993](https://doi.org/10.1162/neco.1993.5.4.613) · [Stachenfeld et al. 2017](https://doi.org/10.1038/nn.4650) · [Barreto et al. 2017](https://proceedings.neurips.cc/paper/2017/hash/350db081a661525235354dd3e19b8c05-Abstract.html)

## Vol.03 · Active Inference Research Landscape

- **目的**　「世界をどう理解し行動を決めるか」を、生成モデル、知覚、方策選択、認知科学、ロボティクスの接点から学ぶ。
- **構成**　30秒・5分・30分入門、10研究領域、数学、AI & Robotics、Brain & Mind、Artificial Reasoning、年表、文献、Labs、Evidence & Critiques、Beyond LLMs、用語集、読書経路、About & Data。研究領域は起源、FEP、数理、知覚・行動・学習、AI、神経・認知、ロボ、人工的推論、集合・社会、批判・代替。
- **数理と代表研究**　生成モデル、変分自由エネルギー（VFE）、期待自由エネルギー（EFE）、事前選好、認識的価値。離散モデルでは観測尤度・行動付き遷移・選好・初期信念・方策事前分布を指定する。Fristonらの過程理論、Da Costaらの離散定式化、三球課題の構造学習を入口とする。
- **接点と位置づけ**　主領域D03行動、副領域D02予測・D05推論・D06学習・D07身体。予測符号化、推論としての制御、探索目的、世界モデルに別々の接点を持つ。FEPの一般性、認知を説明する仮説、工学ベンチマークの結果は異なる主張として扱う。

[公開サイト](https://aokikenichi.github.io/active-inference-research-landscape/) · [数学](https://aokikenichi.github.io/active-inference-research-landscape/mathematics/) · [人工的推論](https://aokikenichi.github.io/active-inference-research-landscape/artificial-reasoning/) · [About & Data](https://aokikenichi.github.io/active-inference-research-landscape/about/) · [専用リポ](https://github.com/aokikenichi/active-inference-research-landscape) · [配信ワークフロー](https://github.com/aokikenichi/active-inference-research-landscape/blob/main/.github/workflows/pages.yml) · [離散定式化](https://doi.org/10.1016/j.jmp.2020.102447) · [三球課題](https://doi.org/10.1038/s41467-026-77209-5)

## ハブへの引き継ぎ

3巻とも他巻への導線がある。JEPAは配布JS、SRと能動推論は公開HTMLのリンクを確認した。総合ポータルでは各巻の公開URLと日英の短い紹介を使う。論文数や版は時間とともに変わるため、トップカードの固定コピーには入れない。詳細な監査範囲は [verification-report.md](verification-report.md) を参照。
