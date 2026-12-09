# 知能研究の分類体系

8領域を維持し、領域名3件を更新した。これは中心的な問いから入る閲覧軸である。表現・記憶・推論のような機能、身体・複数主体のような成立条件が混在する。D07とD08を明示することで、身体の介入や集団を分析単位とする問いに読者が直接たどり着ける。

| ID | Dimension | 初学者への入口 | 境界・使い分け |
| --- | --- | --- | --- |
| D01 | Representation / 表現する知能 | 何を変数や構造として扱うか | D02は予測量と時間・遮蔽、D01は表現の単位・構造 |
| D02 | Prediction / 予測する知能 | 見えない部分や次に起きることをどう見積もるか | 時系列と同一観測内のマスク予測の双方を含む |
| D03 | Agency / 行動する知能 | 次に何を観測し、どう動くか | D07は身体と環境の結合、D03は方策・制御・計画 |
| D04 | Memory / 記憶する知能 | 何を保持し、どう取り出して再利用するか | D06は継続更新や技能獲得、D04は記憶の仕組み |
| D05 | Reasoning & Integration / 推論・統合する知能 | 手がかりが揃うと何を推論できるか | 規則発見に加え、GWTのような認知機能間の情報共有も扱う |
| D06 | Learning & Adaptation / 学習・適応する知能 | 経験に応じて能力をどう更新するか | 「成長」を継続学習、探索、適応など観察可能な問いに分ける |
| D07 | Embodiment / 身体を持つ知能 | 体と環境を変えると何が変わるか | 身体・センサー・形態が説明変数に入る場合を中心にする |
| D08 | Collective & Emergent Intelligence / 集合・創発する知能 | 複数の主体から協調や通信がどう生じるか | 初版は多主体の相互作用に限定。内部表現の創発一般は各主領域で記述 |

各テーマに主領域1件と副領域0件以上を付ける。主領域はそのテーマを最初に読む理由に基づく。JEPAは予測という学習原理、SRは表現する量、能動推論は観測・方策という問いを入口にする。例として「記憶」で絞ると、D04主領域のCLS・認知地図に加え、D04を副領域に持つSRなども一致する。グラフの色・座標は主領域で固定する。

## 研究の種類・学問領域

| Research Type | 判定の目安 | 例 |
| --- | --- | --- |
| Mathematical Framework / 数理枠組み | 目的量や方程式が中核 | SR、Active Inferenceの計算的定式化 |
| Computational Theory / 計算理論 | 実行手順・計算原理が中核 | Predictive Coding、Model-Based Planning |
| Learning Paradigm / 学習パラダイム | 学習条件・手順・評価の設定が中核 | Continual Learning、Meta-Learning |
| Model Architecture / モデル構成 | 具体的な構成と計算過程が中核 | JEPA、TEM |
| Research Field / 研究分野 | 複数の手法・仮説を含む | World Models、Object-Centric Learning |
| Neuroscientific Theory / 神経科学理論 | 神経系の分業・機構についての説明が中核 | CLS |
| Cognitive Theory / 認知理論 | 認知機能・行動の説明が中核 | GWT、Cognitive Maps |

Research Typeはこのポータルで強調する切り口を1件付ける。Research Domainは複数可の学問タグで、Machine Learning、Reinforcement Learning、Computational Neuroscience、Cognitive Science、Robotics、Mathematics、Complex Systems、Multi-Agent Systemsを扱う。用語の識別子と翻訳は [data-schema.md](data-schema.md) に収録した。

## テーマの粒度

Research Familyは一覧用の編集グループ。機能の主領域と独立に付け、研究上の派生関係を含意しない。Topicは地図ノード、Subtopicは親を持つノード、Related Frameworkは比較用ノード。TEMは認知地図のSubtopicで、研究タイプはModel Architecture、主領域はD01。Related FrameworkのControl as Inferenceは独立ノードとして扱い、能動推論に対する包含関係を置かない。

World Modelsは学習したダイナミクスの利用に範囲を絞り、Model-Based Planningにはモデル利用側の手続きを置く。JEPAの個別巻・主領域はこの編集上の区別に合わせて再編成する必要がない。GWTのカードでは理論とGNWの神経モデルを区別する。オープンエンド学習は課題・技能が増える仕組みを主題とし、集団相互作用はD08の副領域で扱う。

| 確認観点 | 運用 |
| --- | --- |
| 理解しやすさ | 各領域は動詞と1文の説明。分野名と識別子を凡例の二次情報に置く |
| 重複 | 主副領域と複数学問タグ。エッジは接続について個別に根拠を示す |
| 粒度 | Research TypeとTopic Roleを表示する。親子関係とエッジは別フィールド |
| 成長 | IDは命名時に固定。テーマの追加が主領域の再配置を引き起こさない |
| 分類の限界 | PerceptionはD01・D02、制御はD03・D07にまたがる。意識理論は説明対象を併記する |
