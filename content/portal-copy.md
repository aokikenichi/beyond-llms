# 公開用コピー（日本語・English）

## Hero

| UI | 日本語 | English |
| --- | --- | --- |
| ブランド | Beyond LLMs | Beyond LLMs |
| 見出し | 知能の未知なる領域を地図にする。 | Mapping the Uncharted Territory of Intelligence. |
| リード | 世界を表現し、未来を予測し、不確実な状況で行動する。知能のさまざまな働きを、数理、AI、脳・認知、ロボティクスの研究からたどります。 | How do we represent the world, predict what may happen, and act under uncertainty? Explore research across mathematics, AI, neuroscience, cognitive science, and robotics. |
| CTA | 地図を探索 | Explore the map |
| 副導線 | 公開済みの研究マップ | Published research maps |

## Intelligence Landscape Map

| UI | 日本語 | English |
| --- | --- | --- |
| 導入 | テーマを選ぶと、問い・関連する研究・出典をたどれます。 | Choose a topic to explore its question, connections, and sources. |
| 位置 | 位置は編集上の配置です。距離は研究の類似度を表しません。 | Positions are editorial. Distance does not measure research similarity. |
| モード | 俯瞰 ／ 関連探索 ／ 一覧 | Overview / Explore connections / List |
| 検索 | テーマ名・略称で検索 | Search by topic or abbreviation |
| フィルター | 研究領域 ／ 学問領域 ／ 公開状況 ／ 関係の種類 ／ 根拠 | Dimension / Research domain / Status / Relation type / Evidence |
| 操作 | 拡大 ／ 縮小 ／ 全体表示に戻す ／ 絞り込みを解除 | Zoom in / Zoom out / Fit map / Clear filters |
| 状態 | 公開済み ／ 制作中 ／ 候補 | Published / In progress / Candidate |
| 状態補足 | 公開状況は、このシリーズでの調査・制作状況です。候補には公開日を設定していません。 | Status describes work in this series. Candidates have no assigned publication date. |
| 空状態 | 一致するテーマがありません。絞り込みを解除できます。 | No topics match. You can clear the filters. |
| データ取得失敗 | 研究データを読み込めませんでした。もう一度読み込むか、公開済みの研究マップに進めます。 | Research data could not be loaded. Try again or explore the published maps. |
| 選択中テーマが対象外 | 選択中のテーマは現在の条件では地図に表示されません。 | The selected topic is outside the current map filters. |
| 関係と出典 | 関連研究と根拠 ／ この接続の範囲 ／ 原典を読む | Connections and evidence / Scope of this connection / Read the source |
| 個別巻 | 個別研究マップを開く | Open the research landscape |
| 候補 | 個別研究マップの候補 | Candidate for a dedicated landscape |

## 公開済みの研究マップ / Published Research Landscapes

| 巻 | 中心的な問い・紹介（日本語） | Question and introduction (English) |
| --- | --- | --- |
| Vol.01 JEPA | 世界のどの情報を予測すれば役に立つのか。画像や動画を潜在空間で予測する技術から、行動の結果を見積もるモデルまでをたどります。 | What information about the world is worth predicting? Trace latent prediction from image and video representations to models that can evaluate actions. |
| Vol.02 Successor Representation | 未来に訪れる状態から現在をどう表せるのか。方策に沿った予測表象を、強化学習と認知地図から学びます。 | How can future visits describe the current state? Explore policy-dependent predictive representations through reinforcement learning and cognitive maps. |
| Vol.03 Active Inference | 不確かな世界で、何を信じ、何を観測し、どう動くのか。生成モデル、信念更新、情報を取りに行く行動をつなぎます。 | In an uncertain world, what should an agent believe, observe next, and do? Connect generative models, belief updates, and actions that seek information. |

個別カードのテーマ詳細・リンクは `landscapes.json` のレコードを参照する。上記の紹介はサイト版数・収録件数と独立した文面。

## 知能の領域 / Dimensions of Intelligence

| 日本語 | English |
| --- | --- |
| 「何を予測するか」「どう記憶するか」など、知能についての問いから研究を探せます。ひとつのテーマが複数の領域にまたがることがあります。 | Start with a question such as what to predict or how to remember. A single topic can span several dimensions. |

各領域の名称と説明は `dimensions.json`、リンクは該当領域を地図で選択する。

## 研究をつなぐ / Connecting the Landscapes

| 日本語 | English |
| --- | --- |
| JEPAは対象の潜在表現を、SRは方策に沿った将来の訪問を予測します。能動推論は、隠れた状態についての信念を更新し、将来の選好や情報獲得を考えて方策を評価します。 | JEPA predicts target embeddings, and SR predicts visitation under a policy. Active inference updates beliefs about hidden states and evaluates policies with future preferences and information gain in view. |
| 重なる問いがあります。研究地図の線を選ぶと、共有する問題設定、数理や実装の報告、次に検証できる仮説をたどれます。 | The questions overlap. Follow a connection to see a shared problem, a specific result, or an idea to test. |

## 次の研究候補 / Future Research Frontiers

下記の順。問い・概要はテーマデータから取得し、候補理由には下記を使用する。

| ID | 日本語 | English |
| --- | --- | --- |
| T-CAUSAL | 予測に役立つ特徴を、介入で確かめられる変数へ。表現の識別性を考えます。 | Move from predictive features to variables that can be tested through interventions. Explore when latent factors are identifiable. |
| T-WORLD | 行動の結果を先に試せるモデルを調べ、計画と方策学習を比較します。 | Compare planning and policy learning with models that predict the consequences of actions. |
| T-PROGRAM | 少数の例から実行できる規則をつくり、反例で検証します。 | Infer executable rules from a few examples and test them with counterexamples. |
| T-CLS | 一度の経験を覚える仕組みと、一般的な知識をゆっくり学ぶ仕組みを結びます。 | Examine how rapid memory for experiences can work with slower learning of general knowledge. |
| T-OBJECT | 観測の中で物体を分け、時間がたっても同じ物体を追えるか調べます。 | Separate a scene into entities and test whether their identities persist over time. |
| T-EMBODIED | 身体や感覚器を変えたとき、同じ制御器の振る舞いがどう変わるか調べます。 | Change the body or sensors and see how the same controller behaves. |

## 今後の探索 / Research Roadmap

| UI | 日本語 | English |
| --- | --- | --- |
| 導入 | 次のマップ候補は、既存巻との接点、数理と原典、教育デモへの展開、新しい問いを開く価値から選びます。 | We select candidates based on links to published maps, mathematical and source foundations, potential for demos, and the questions they open. |
| Tier 1 | 次の個別マップの有力候補 | Strong candidates for the next landscape |
| Tier 2 | 既存領域からの発展候補 | Extensions of existing areas |
| Tier 3 | 長期の探索候補 | Longer-term exploration |
| 補足 | 優先度は調査の目安です。制作状況は個別のテーマに表示します。 | Priority guides research. Production status appears on each topic. |

## このサイトについて / About & Methodology

| 項目 | 日本語 | English |
| --- | --- | --- |
| 目的 | Beyond LLMsは、知能の構成原理を横断的に学ぶ独立した研究・学習活動です。言語モデルを、他の仕組みと比較し、組み合わせる可能性も調べます。 | Beyond LLMs is an independent research and learning project on the principles of intelligence. It explores how language models compare and combine with other approaches. |
| 選定 | 公開済みの3巻を起点に、研究上の問い、数理、原論文、次の研究へのつながりからテーマを選びます。主領域はテーマを読む入口です。 | Starting from three published landscapes, we select topics by their questions, methods, primary sources, and links to future work. The primary dimension is a starting point for reading. |
| 根拠 | 根拠ラベルは、研究間の接続をどう裏付けたかを示します。研究の重要度や証拠の強さを順位づけするものではありません。 | Evidence labels say what supports a connection. They do not rank fields or measure the strength of a finding. |
| E1 | 原典が直接扱う関係。数理の導出・実装・実験の範囲は各接続に記載 | A direct connection in a primary source. Each entry states the scope of the derivation, implementation or experiment. |
| E2 | 文献に基づく解釈 | Literature-supported interpretation |
| E3 | 編集上の仮説 | Editorial hypothesis |
| E0 | 未確認 | Unverified |
| 制作と検証 | 調査、文章作成、翻訳、データ設計に生成AIを使いました。各接続に出典と適用範囲を添えています。 | Generative AI assisted the research, writing, translation, and data design. Connections include sources and scope. |
| 限界 | 収録は調査時点の選集です。神経・行動の仮説、数学の関係、実装結果は、引用先の方法と適用範囲を確認してください。 | Coverage is selective as of the research date. Check each source for methods and scope when interpreting neural, behavioral, mathematical, or engineering claims. |
| 更新 | 新しいマップや接続が加わると、公開状況と根拠を更新します。分類や出典を修正した場合も更新履歴に残します。 | We update status and evidence as maps and connections are added. Changes to categories or sources are recorded in the changelog. |
