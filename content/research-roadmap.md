# Research Roadmap

## 判断方法

21候補を、既存3巻との接続、新しい知能側面、数理・原典、脳・認知との橋渡し、工学的応用、Entry〜Middle向けの説明、動くデモ、単独マップとしての範囲で評価した。新しい側面を開く価値と、読者が実験で区別を体験できることを重視した。Tierは編集上の投資優先度で、研究分野の成熟度や公開時期を表すものではない。

以下の短評は各候補の順位を決めた要因。数理と研究者、背景、限界、LLMとの関係は [research-topics.csv](../data/research-topics.csv) を参照する。

## Tier 1 · 次の個別マップ候補（優先順）

| 順位 | テーマ | 推奨理由とスコープ | 最初の学習デモと評価 |
| --- | --- | --- | --- |
| 1 | **Causal Representation Learning** | JEPA・世界モデルの予測表現と因果変数の識別をつなぐ。構造因果モデル、不変性、対象が既知の時系列介入を扱い、分布外汎化は別途検証する | 外見と因果変数が偶然相関する動画。環境変更後の予測と、介入下での潜在同定を別評価 |
| 2 | **World Models** | 3巻を横断する基盤。潜在遷移を学習した後にどう使うかが独立した問い。PlaNet・Dreamer・V-JEPA 2-ACを比較 | 同一の小制御環境でオンライン計画と想像上の方策学習。長期誤差・成功率・予算を比較 |
| 3 | **Program Induction** | 推論する知能を広げ、言語による候補生成・実行による検証・反例による識別を体験できる | 小DSLで複数の整合ルールを表示。観測を1件追加したときの候補集合と未知例精度 |
| 4 | **Complementary Learning Systems** | 記憶の新領域。海馬・皮質の理論、リプレイ、継続学習を根拠の種類ごとにつなげられる | 単一学習器と高速・低速器を同じ容量で比較。保持率・統合・誤った再生の影響 |
| 5 | **Object-Centric Learning** | 物体・関係という具体的な表現単位。因果表現と接続するが、分解と追跡の評価を独立に設計できる | 遮蔽のある移動物体をスロットで追跡。対応付け、同一性維持、相互作用の外挿 |
| 6 | **Embodied Intelligence** | 予測・行動に身体の因果的寄与を加える。理論・工学の接点があり、範囲はセンサ運動結合と形態介入に絞る | 制御器を固定して身体やセンサーだけ変更。観測可能性、転移、到達率を比較 |

初手の因果表現学習では、識別性の仮定を1つずつ変えられる合成デモを優先する。既存のJEPAコラムで扱う「予測と介入」の違いを導入に使い、独立巻は因果変数の同定と反証可能な評価へ進む。世界モデルは第2候補として接続性が高い一方、既存巻と重なるため、制御への利用を中心に範囲を固定する。

[Schölkopf et al. 2021](https://doi.org/10.1109/JPROC.2021.3058954) · [CITRIS](https://proceedings.mlr.press/v162/lippe22a.html) · [PlaNet](https://proceedings.mlr.press/v97/hafner19a.html) · [DreamCoder](https://doi.org/10.1145/3453483.3454080) · [CLS](https://doi.org/10.1016/j.tics.2016.05.004) · [Slot Attention](https://proceedings.neurips.cc/paper/2020/hash/8511df98c02ab60aea1b2356c013bc0f-Abstract.html) · [身体化ロボティクス](https://doi.org/10.1126/science.1145803)

## Tier 2 · 既存領域からの発展（11件）

| 候補 | 先に深める論点 |
| --- | --- |
| Cognitive Maps | 空間・抽象の関係構造を主軸にしてSR巻と分担する。比較デモは縮約グラフや経路変更 |
| TEM | 具体モデルとして数理・神経予測が深い。認知地図内の柱とし、事後比較・拡張文献の蓄積で独立巻を再評価 |
| Global Workspace Theory | 独立性と新規性は高い。GWTとGNW、意識アクセスと報告、競合理論との予測差をレビューしてから構成 |
| Predictive Coding | 定式化・視覚実験に蓄積あり。能動推論巻との重複を避け、神経予測と工学実装の比較を中心にする |
| Hierarchical RL | OptionsのSMDPと長期技能のデモは明快。学習した技能と人手設計の技能の比較が独立の入口 |
| Intrinsic Motivation | 情報利得・予測誤差・学習進捗を比較。ノイズで選択が変わる探索デモを先に設計 |
| Continual Learning | 評価設定と保持予算が重要。CLSを生物学的な橋にし、独立巻は逐次学習のベンチマークに絞る |
| Neuro-Symbolic AI | 推論器の形式と検査保証を扱う。Program Inductionへの事例リンクで初期の重複を抑える |
| Control as Inference | 数理の比較価値が高く、能動推論の補助線として優先。支援教材で確率的遷移と最適性を対比 |
| Relational Learning | グラフ帰納バイアスとサイズ外の一般化を柱にする。物体スロット・TEMとは評価単位を分ける |
| Model-Based Planning | 計画手続き側の重要テーマ。最初はWorld Modelsからの子導線として、ロールアウト・再計画を解説 |

[認知地図と抽象関係](https://doi.org/10.7554/eLife.17086) · [TEM](https://doi.org/10.1016/j.cell.2020.10.024) · [GNWとIITの対抗的共同研究](https://doi.org/10.1038/s41586-025-08888-1) · [Options](https://doi.org/10.1016/S0004-3702(99)00052-1)

## Tier 3 · 長期探索（4件）

| 候補 | 次の調査で確認すること |
| --- | --- |
| Meta-Learning | Few-shot、逐次学習、文脈内学習を同一タスク分割で比較。どの条件で新タスク適応の説明に独自の価値が出るか |
| Open-Ended Learning | 多様性・新規性・課題生成の評価。持続的な開放性をどう測るかが単独マップの中心 |
| Emergent Communication | 信号の因果的利用と相手・環境変更での一般化。小さな参照ゲームを教育の入口に |
| Collective Intelligence | 人間集団と人工エージェントの評価対象を区別。通信の介入と予算整合を含む共同タスクへ |

## 追加候補の扱い

Control as Inference、Relational Learningに加え、Cognitive Maps、Model-Based Planningを採用した。Causal RL、Compositional Generalization、Probabilistic Programming、Developmental Robotics、Morphological Computationは、それぞれ因果表現、関係学習・プログラム帰納、ニューラル・シンボリックAI、内発的動機づけ、身体化知能の読書導線で扱える。Energy-Based Modelsは数理上の横断基盤として、独立ノード化を保留。Cognitive Architectures、Metacognition、Dynamical Systems Approaches to Cognitionは概念範囲と比較対象の定義に追加調査が要る。IITはまずGNWとの比較で扱う。Artificial LifeとEvolutionary Computationはオープンエンド学習の出典導線から再検討。Neuromorphic Computingは実装媒体が中心で、本版の機能軸に対応する問いの絞り込みが先。

公開済み3巻、制作中0件、候補21件。採択時に個別巻の範囲を確定し、制作開始が確認できたものから状態を更新する。固定の日程や仮巻番号は付けない。
