# データ仕様と更新方法

v1.0の正本は4つのUTF-8 JSON配列。ノード・エッジ・文献のCSVは同じ配列を可逆に投影する。DimensionsはWeb表示用のJSON。JSONは改行で整形し、CSVは表計算アプリでの日本語表示に配慮してUTF-8 BOM、CRLF、カンマ区切りを使う。引用符と改行は標準CSVのエスケープに従う。

## 共通規則

- 文字列はトリム後非空。必須の日英コピーは各言語で非空。凡例とエラー文も両言語で提供する。
- 配列はJSON配列。リスト型のCSVセルはJSON配列を文字列として格納する。空配列は `[]`。nullはCSVで空セル、真偽値は `true`／`false`、整数は10進。
- IDは大文字ASCIIの固定名。配列順、優先度、巻番号、テーマ名の変更にかかわらず維持し、廃止したIDを再発行しない。
- URLは公開HTTPSで、論文・対象ページのURLを格納する。DOIは `10.…/…` 形式で、`https://doi.org/` を格納しない。未確認の識別子はnull。
- ISO日付の `verified_on` は書誌・調査範囲の確認日。公開予定日とは独立。
- IDをセレクターやHTMLに挿入する場合はDOM APIを使用。データの文章やURLをHTMLとして解釈させない。
- 下記でnull可とした項目以外は必須。状態と優先度の条件はv1.0の収録条件。既存URLの変更は管理者の作業と同期する。

## dimensions.json

| 項目 | 型と制約 |
| --- | --- |
| dimension_id | 一意。D01〜D08 |
| name_en, name_ja, description_en, description_ja | 文字列 |
| color | `#RRGGBB`。暗色面のアクセント用 |
| display_order | 正の整数、重複なし。凡例・一覧用。俯瞰のグリッド順は画面仕様 |

## landscapes.json / research-topics.csv

| 項目 | 型と制約 |
| --- | --- |
| topic_id | 一意の `T-…` |
| title_en, title_ja, short_name, map_label_en, map_label_ja | 文字列。short_nameは略称・検索語 |
| research_type | 下記の列挙値を1つ |
| topic_role | `topic`、`subtopic`、`related_framework` |
| research_family_id | 下記の `F-…` を1つ。一覧用 |
| primary_dimension | Dimensionsに存在するID |
| secondary_dimensions, research_domains | 重複なしの文字列配列。同じ主領域の重複を含まない |
| parent_topic_id | null可。subtopicのみ必須。別テーマのID。巡回を禁止 |
| map_slot | 主領域内の0以上の一意整数。別テーマの追加で変更しない |
| central_question_en, central_question_ja, summary_en, summary_ja | 文字列 |
| technical_summary_en, technical_summary_ja | 技術概要 |
| mathematical_foundations, key_researchers | 非空配列。主要数理の項目名は日英併記 |
| reference_ids | 既存の参照IDの非空配列 |
| historical_background_ja, current_questions_ja, ai_applications_ja, brain_cognition_ja | 調査用の日本語記録。v1.0の両言語のWeb必須コピーには含めない |
| llm_comparison_en, llm_comparison_ja | LLMと比較する対象量・設定 |
| llm_relationship_en, llm_relationship_ja | 接続の例や仮説 |
| llm_evidence | `reported_example`、`editorial`、`mixed`。混在は文中で区別。エッジのE分類とは別 |
| map_independence_ja | 独立巻としての可否や範囲の説明 |
| frontier_rank, frontier_reason_en, frontier_reason_ja | Tier 1だけ必須。連続した1始まりの順位と日英理由。他はnull |
| status | `published`、`in_progress`、`candidate` |
| volume, published_url | publishedは一意の正整数と公開URL、他はnull |
| research_priority | 候補に1/2/3。publishedはnull、in_progressは1/2/3またはnull |
| verification_status, verified_on | `bounded_source_review`、確認日 |

関連テーマと根拠は `relations.json` の両端を検索して取得する。親参照はナビゲーション用であり、それ自体をグラフの証拠付きエッジとして描画しない。

### Research Type

`Mathematical Framework` 数理枠組み、`Computational Theory` 計算理論、`Learning Paradigm` 学習パラダイム、`Model Architecture` モデル構成、`Research Field` 研究分野、`Neuroscientific Theory` 神経科学理論、`Cognitive Theory` 認知理論。

### Research Domain

| ID | English | 日本語 |
| --- | --- | --- |
| ML | Machine Learning | 機械学習 |
| RL | Reinforcement Learning | 強化学習 |
| CN | Computational Neuroscience | 計算論的神経科学 |
| CS | Cognitive Science | 認知科学 |
| ROB | Robotics | ロボティクス |
| MATH | Mathematics | 数学 |
| COMPLEX | Complex Systems | 複雑系 |
| MAS | Multi-Agent Systems | マルチエージェントシステム |

### Research Family

| ID | English | 日本語 |
| --- | --- | --- |
| F-STRUCTURE | Structure & Representation | 構造と表現 |
| F-WORLD | Predictive Models | 予測モデル |
| F-ACTION | Planning & Control | 計画と制御 |
| F-MEMORY | Memory Systems | 記憶システム |
| F-REASON | Reasoning & Cognitive Integration | 推論と認知的統合 |
| F-LEARNING | Learning & Exploration | 学習と探索 |
| F-BODY | Embodied Systems | 身体化システム |
| F-COLLECTIVE | Collective Systems | 集合システム |

## relations.json / research-relations.csv

| 項目 | 型と制約 |
| --- | --- |
| relation_id | 一意の `L-…` |
| source_id, target_id | 異なる有効なT-ID |
| relation_type | R01〜R10 |
| directed | 真偽値。trueはsource→target、falseは無向。逆順の無向重複を禁止 |
| evidence_level | E0 / E1 / E2 / E3。根拠の由来 |
| description_en, description_ja | この線が主張する関係を1〜2文 |
| reference_ids | P-ID配列。E1〜E3は非空。E3の出典は仮説を構成する部品の根拠 |
| limitations_ja, limitations_en | 適用範囲と検証上の制約 |
| default_visible | 真偽値。初期描画はE1・E2のみを指定可 |

| ID | English | 日本語 |
| --- | --- | --- |
| R01 | Mathematical Relationship | 数学的関係 |
| R02 | Historical Influence | 歴史的影響 |
| R03 | Shared Foundation | 共通基盤 |
| R04 | Functional Similarity | 機能の類似 |
| R05 | Extension / Generalization | 拡張・一般化 |
| R06 | Complementarity | 相補関係 |
| R07 | Empirical Connection | 観測・実装・実験による接続 |
| R08 | Potential Integration | 統合の可能性 |
| R09 | Contrast / Alternative | 対照・代替 |
| R10 | Conceptual Association | 概念上の接点 |

E1は特定の出典が直接示す、または比較する関係。E2は複数の原典や解説を組み合わせて説明した解釈。E3は実証が残る仮説。E0は検討ログに置き、v1.0の公開関係データへは収録しない。方向は線が説明する関係の向きであり、因果を示すには別途の識別根拠が要る。

## references.json / references.csv

| 項目 | 型と制約 |
| --- | --- |
| reference_id | 一意の `P-…` |
| title, authors, publication_year, venue | 非空文字列、著者順を保持した非空文字列配列、西暦整数、非空文字列 |
| doi, arxiv_id | null可の文字列。arXiv番号はバージョン接尾辞なし |
| url, metadata_url | HTTPS。urlは公開導線、metadata_urlは書誌・原典確認に使ったページ |
| source_type | `journal`、`conference`、`preprint`、`position`、`review`、`tutorial`、`book` |
| type_note | null可。プレプリントと会議年の違いなど |
| checked_scope | 照合した書誌または本文の範囲。本文全体を意味しない |
| verification_status, verified_on | `bibliography_verified`、確認日 |

公開済み版がある場合は原則として正式な年と会場を採用。無料本文にプレプリントを用いる場合は別版であることを記録する。年が異なる例はC-SWM、Emergent Communication、ReAct、SayCan。POET・V-JEPA 2は参照したarXiv版の年。

## 更新手順

1. 4つのJSONのうち該当する配列を編集する。テーマを追加するときは新IDと主領域の空き `map_slot` を割り当てる。テーマ状態の公開更新と外部公開URLを同時に反映する。
2. 文献の版・メタデータ・本文の確認範囲を記録する。エッジを追加するときは説明、根拠区分、制約、出典を一緒に記載。Tier 1の順位と理由もデータに格納する。
3. `python3 validate-data.py --write-csv` でCSV再生成。 `python3 validate-data.py` で往復一致と参照を確認する。公開巻数や候補数を変更した場合は、v1.0リリース固有スナップショット検査 `--check-v1` の更新要否を検討する。
4. 新しい分類や主張は変更履歴へ。位置仕様、日英UI、スマートフォン、キーボードの回帰も確認する。
