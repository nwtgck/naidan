export const workflow__connection_permission = (): string => "このモデルへの接続を許可しますか？";

export const workflow__connections_notice = (): string => "接続設定は定義とともに保存します。アプリの設定を変えても自動では置き換えません。";

export const workflow__content = (): string => "内容";

export const workflow__continue = (): string => "続行";

export const workflow__continue_in_chat = (): string => "新しいチャットにコピー";

export const workflow__continue_with_error_output = (): string => "ok = falseとして続行";

export const workflow__continue_without_history_save = (): string => "終了記録の保存を中止しますか？ 保存済みの開始時スナップショットは残りますが、未完了の履歴として表示されます。";

export const workflow__conversation = (): string => "会話";

export const workflow__copy_conversation_notice = (): string => "ツール結果を含む完了済みの会話を、新しいチャットへコピーしますか？新しいチャットには現在のアプリ全体のモデル設定を使い、ツールと自動タイトル生成は無効にします。元の結果は変更せず、コピー時にモデルやツールは実行しません。";

export const workflow__copy_snapshot_to_edit = (): string => "スナップショットをコピーして編集";

export const workflow__count = (): string => "繰り返し回数";

export const workflow__definition_name = (): string => "ワークフローまたはパーツの名前";

export const workflow__delete = (): string => "削除";

export const workflow__delete_run_history = (): string => "この実行履歴を削除しますか？ ワークフローや保存済みファイルは削除されません。";

export const workflow__deny = (): string => "拒否";

export const workflow__discard = (): string => "破棄";

export const workflow__divide_numbers = (): string => '除算 (÷)';

export const workflow__download_zip = (): string => "ZIPをダウンロード";

export const workflow__drag_step = (): string => "ドラッグしてステップを移動";

export const workflow__drop_here = (): string => "ここにステップを移動";

export const workflow__duplicate = (): string => "複製";

export const workflow__dynamic_connection_review_scope = (): string => "この接続先またはモデルは、モデルの回答、ファイル、実行中の入力、または不明な出所から得られました。この実行に限り、同じ接続先とモデルを許可します。次の実行では再確認します。";

export const workflow__edit_base_json = (): string => "固定部分のJSONを編集";

export const workflow__edit_reference = (): string => "参照を編集";

export const workflow__else = (): string => "それ以外の場合";

export const workflow__empty_steps = (): string => "ステップを追加するか、JSONでワークフロー定義を貼り付けてください。";

export const workflow__end_exclusive = (): string => "終了値（含まない）";

export const workflow__endpoint = (): string => "接続先";

export const workflow__equals = (): string => "等しいか比較";

export const workflow__error = (): string => "エラーで停止";

export const workflow__execution_limits = (): string => '実行上限';

export const workflow__execution_limits_hint = (): string => '上限は入れ子のループを含む実行全体に適用されます。上限に達すると実行は失敗します。正常に終了するにはループの終了条件を使ってください。';

export const workflow__experimental_notice = (): string => "この機能は実験的です。今後のNaidanの更新で、保存したワークフローが読み込めなくなる可能性があります。重要な生成結果は別途ファイルに保存してください。";

export const workflow__export_definition = (): string => "定義をエクスポート";

export const workflow__export_secret_warning = (): string => "定義には接続先、認証ヘッダー、プロンプト、ファイル参照が含まれる場合があります。信頼できる場所にのみエクスポートしてください。";

export const workflow__expression = (): string => "計算式";

export const workflow__fail_on_incomplete_audio = (): string => "途中音声を出力せずに失敗にする";

export const workflow__failed = (): string => "失敗";

export const workflow__file_name = (): string => "ファイル名";

export const workflow__finalizing_history = (): string => "結果と履歴を保存中…";

export const workflow__fixed_choices = (): string => "選択肢から回答";

export const workflow__fixed_connection_review_scope = (): string => "この固定接続は、現在の編集画面ではまだ確認されていません。許可すると、同じ接続先とモデルを固定値から使う場合の確認を省略します。別のワークフローやJSON定義を開く、確認済みの接続を解除する、ページを再読み込みすると無効になります。動的に得た接続先の許可にはなりません。";

export const workflow__fixed_value = (): string => "固定値";

export const workflow__folder = (): string => "フォルダ";

export const workflow__folder_permission = (): string => "このフォルダへのアクセスを許可しますか？";

export const workflow__for_each = (): string => "各項目について繰り返す";

export const workflow__forget_model_connection_reviews = (): string => "確認済みのモデル接続を解除";

export const workflow__format = (): string => "形式";

export const workflow__format_number = (): string => "数値を整形";

export const workflow__get_field = (): string => "フィールドを取り出す";

export const workflow__graph = (): string => "依存関係";

export const workflow__graph_add = (): string => "この範囲にステップを追加";

export const workflow__graph_body = (): string => "反復の内部";

export const workflow__graph_connect = (): string => "入力を接続";

export const workflow__graph_current = (): string => "現在の式";

export const workflow__graph_destination = (): string => "移動先の範囲";

export const workflow__graph_drag = (): string => "ドラッグしてこのステップを移動";

export const workflow__graph_drop = (): string => "ここにドロップして末尾へ移動";

export const workflow__graph_edit_notice = (): string => "上から順に実行します。実線はデータ参照、破線は実行順です。反復や分岐を開くと、その内部を編集できます。";

export const workflow__graph_else = (): string => "条件が成立しない場合";

export const workflow__graph_empty = (): string => "この範囲にはステップがありません。ここにステップを追加できます。";

export const workflow__graph_input = (): string => "入力の式";

export const workflow__graph_move = (): string => "選択したステップを移動";

export const workflow__graph_move_notice = (): string => "順序と参照を維持して移動します。不正な参照や型を新たに生じさせる移動は拒否します。";

export const workflow__graph_next = (): string => "次のページ";

export const workflow__graph_no_inputs = (): string => "このステップには接続できる式がまだありません。設定欄で入力を追加してください。";

export const workflow__graph_no_sources = (): string => "この位置で参照できる適合する出力はありません。先行するステップを追加するか、設定欄で式を編集してください。";

export const workflow__graph_page_notice = (): string => "図は1ページにつき最大40ステップ・200本の参照線を表示します。ページ外への参照を含むすべての入力は、接続欄で確認・編集できます。";

export const workflow__graph_position = (): string => "挿入位置（1は先頭、その位置の直前へ挿入）";

export const workflow__graph_previous = (): string => "前のページ";

export const workflow__graph_replace_notice = (): string => "適用すると、ステップ全体ではなく選択した式を置き換えます。「元に戻す」で復元できます。固定値に戻す場合は設定欄で式を編集してください。";

export const workflow__graph_root = (): string => "ワークフロー全体";

export const workflow__graph_scope = (): string => "表示する範囲";

export const workflow__graph_source = (): string => "参照可能な出力";

export const workflow__graph_then = (): string => "条件が成立した場合";

export const workflow__graph_unknown_type = (): string => "この出力の型は動的です。実行時にも入力を検証します。";

export const workflow__greater_than = (): string => 'より大きい（>）';

export const workflow__header_names_values_hidden = (): string => "ヘッダー名（値は非表示）";

export const workflow__historical_tool_call = (): string => "過去のツール呼び出し";

export const workflow__historical_tool_result = (): string => "過去のツール結果";

export const workflow__history_contains_private_data = (): string => "このローカルのスナップショットにはプロンプトや接続設定が含まれることがあります。共有前に内容を確認してください。";

export const workflow__history_preview_notice = (): string => "ここには直近200件のステップ実行と、各プレビューの最大4,096文字を記録します。書き出された出力の全文は結果フォルダにあります。";

export const workflow__history_save_failed = (): string => "実行履歴を保存できませんでした。次の実行を開始する前に再試行してください。";

export const workflow__if = (): string => "条件分岐";

export const workflow__image_connection_permission = (): string => "このローカル画像モデルを使用しますか？";

export const workflow__image_generation = (): string => "画像生成";

export const workflow__image_inputs = (): string => "画像入力";

export const workflow__image_inputs_help = (): string => "PNG・JPEG・WebPのバイナリ出力を接続します。参照画像は8枚まで、1ファイル16 MiB・合計64 MiB、最大辺8,192px・合計16,777,216画素までです。アニメーション画像は使えません。モデル側の対応も必要です。";

export const workflow__image_model_selection_help = (): string => "更新ではローカルファイルの候補を表示します。選択を適用すると、モデル本体、各構成ファイル、アダプターが固定されます。実行時に不足したファイルを置き換えたり、モデルをダウンロードしたりはしません。";

export const workflow__image_outputs_help = (): string => "imageはPNG形式のバイナリ出力です。metadataには画像サイズと指定したシードを記録します。画像をJSONへまとめず、反復の中で1枚ずつ保存できます。停止した回の未完了画像は残しません。";

export const workflow__image_strength = (): string => "変換の強さ";

export const workflow__incompatible_value = (): string => "この値はここでは使えません。適合する値を選んでください。";

export const workflow__increment = (): string => "増分";

export const workflow__initial_image = (): string => "初期画像";

export const workflow__initial_value = (): string => "初期値";

export const workflow__input = (): string => "入力";

export const workflow__input_preview = (): string => "モデルに渡した入力";

export const workflow__input_response = (): string => "応答";

export const workflow__insert_part = (): string => "パーツを挿入";

export const workflow__interrupted = (): string => "中断";

export const workflow__interrupted_run_notice = (): string => "この履歴は中断として記録されています。プレビューは最後に保存された進捗であり、最後に完了した操作を必ずしも示しません。Stepの再開や一時ファイルの復元は行っていません。";

export const workflow__interruption_recorded_at = (): string => "中断として記録した時刻";

export const workflow__iterable_hint = (): string => "リストや数列を選びます。各項目を順番に処理します。";

export const workflow__join_text = (): string => "テキストをつなぐ";

export const workflow__json = (): string => "JSON";

export const workflow__json_notice = (): string => "保存時の管理情報ではなく、ワークフロー定義を編集します。適用するとフォームに反映されます。";

export const workflow__keep_incomplete_audio = (): string => "途中音声を保持し、未完了として記録する";

export const workflow__key = (): string => "キー";

export const workflow__language_code = (): string => "言語コード";

export const workflow__last_saved_progress = (): string => "最後に保存された進捗";

export const workflow__latest_run = (): string => "直近の実行";

export const workflow__less_than = (): string => 'より小さい（<）';

export const workflow__limits_apply_next_run = (): string => '変更は次の実行に適用されます。実行中の処理には影響しません。';

export const workflow__literal_json = (): string => "固定JSON値";

export const workflow__literal_text = (): string => "固定テキスト";

export const workflow__live_image_preview = (): string => "生成中の画像プレビュー";

export const workflow__loading = (): string => "読み込み中…";

export const workflow__local_audio_help = (): string => "保存済みのllama.cpp browserモデルで音声を生成します。候補の検索ではローカルのメタデータだけを読み、モデルのダウンロードや推論用の読み込みは行いません。";

export const workflow__local_image_help = (): string => "stable-diffusion.cpp browserで画像を1枚生成します。複数のプロンプトやシードで生成する場合は反復を使います。モデルは事前にローカルのモデルライブラリへ用意してください。";

export const workflow__local_image_unavailable = (): string => "このビルドではローカル画像生成を利用できません。ステップの編集は可能です。";

export const workflow__loop_index = (): string => "反復番号（0から）";

export const workflow__loop_item = (): string => "現在の反復項目";

export const workflow__loop_state = (): string => "反復の状態";

export const workflow__loop_stop_hint = (): string => 'この反復の出力や更新前の状態を使えます。条件を満たした場合も、この回の結果と次の状態を保存してから、このループを正常に終了します。';

export const workflow__mark_interrupted = (): string => "中断として記録";

export const workflow__mark_interrupted_notice = (): string => "この実行を中断として記録しますか？最後に保存された進捗だけを保持します。Stepの再開・再実行、一時ファイルの復元、操作の取り消しは行いません。記録する時刻はこの操作の時刻であり、不明な停止時刻ではありません。";

export const workflow__max_tokens = (): string => "最大生成トークン数";

export const workflow__model = (): string => "モデル接続";

export const workflow__model_candidates_failed = (): string => "モデル候補を取得できませんでした。モデルIDは直接入力できます。";

export const workflow__model_id = (): string => "モデルID";

export const workflow__model_tools = (): string => "モデルが選択するツール";

export const workflow__model_tools_folder_help = (): string => "シェルが使えるのは、このフォルダーを接続した /workspace だけです。チャットのデータや全体設定のマウントは共有しません。";

export const workflow__model_tools_notice = (): string => "有効にしたツールをモデルが呼び出せます。Wikipediaへの通信とシェルのスクリプトは毎回確認します。過去の呼び出し履歴を再実行することはありません。";

export const workflow__more_results = (): string => "結果をさらに表示";

export const workflow__move_down = (): string => "下へ移動";

export const workflow__move_up = (): string => "上へ移動";

export const workflow__multiply_numbers = (): string => '乗算 (×)';

export const workflow__name = (): string => "名前";

export const workflow__negate_condition = (): string => '条件を反転';

export const workflow__new_part = (): string => "新しいパーツ";

export const workflow__new_sample = (): string => "例：複数の質問を順次実行";

export const workflow__new_workflow = (): string => "新しいワークフロー";

export const workflow__next_value = (): string => "次の反復に渡す値";

export const workflow__no_documents = (): string => "保存したワークフローやパーツはありません。";

export const workflow__no_end = (): string => "終了値を指定しない";

export const workflow__no_results = (): string => "実行結果はまだありません。";

export const workflow__no_run_history = (): string => "実行履歴はありません。ワークフローを実行すると、その時点の定義が記録されます。";

export const workflow__not_empty = (): string => "空ではないか確認";

export const workflow__not_selected = (): string => "未選択";

export const workflow__number = (): string => "数値";

export const workflow__number_range = (): string => "数列";

export const workflow__object = (): string => "オブジェクト";

export const workflow__on_conflict = (): string => "同名ファイルがある場合";

export const workflow__open_folder = (): string => "フォルダを開く";

export const workflow__open_results = (): string => "結果フォルダを開く";

export const workflow__operation = (): string => '演算';

export const workflow__output = (): string => "出力名";

export const workflow__output_preview = (): string => "出力";

export const workflow__overwrite = (): string => "上書き";

export const workflow__page_id = (): string => "ページID";

export const workflow__parameters = (): string => "生成設定";

export const workflow__parse_json = (): string => "JSONを解析";

export const workflow__part_copy_notice = (): string => "パーツはコピーして挿入します。外部参照は挿入先のワークフローで割り当ててください。";

export const workflow__partial_json = (): string => "部分JSONでこのステップを設定";

export const workflow__partial_notice = (): string => "指定した項目だけを合成し、配列は置き換えます。ステップのIDと種類は変えません。";

export const workflow__parts = (): string => "保存したパーツ";

export const workflow__path = (): string => "相対パス";

export const workflow__preview_interval = (): string => "プレビューの間隔（ステップ数）";

export const workflow__preview_limit = (): string => "ログは直近200ステップと短いプレビューを表示します。結果全体はファイル出力ステップで保存してください。";

export const workflow__preview_max_edge = (): string => "プレビューの最大辺";

export const workflow__preview_notice = (): string => "生成途中の一時的なプレビューです。完成した結果ではなく、保存やエクスポートの対象にもなりません。";

export const workflow__preview_start = (): string => "プレビューを開始するステップ";

export const workflow__range_limits_hint = (): string => "終端のない数列は、停止操作または実行上限で終了します。";

export const workflow__read_file = (): string => "ファイルを読み込む";

export const workflow__read_only = (): string => "読み取り専用";

export const workflow__read_write = (): string => "読み取りと書き込み";

export const workflow__reasoning_part = (): string => "推論過程";

export const workflow__redo = (): string => "やり直す";

export const workflow__reference_images = (): string => "参照画像";

export const workflow__refresh = (): string => "一覧を更新";

export const workflow__refresh_image_models = (): string => "ローカル画像モデルを更新";

export const workflow__remainder = (): string => '余り (%)';

export const workflow__remove_reference = (): string => "固定値に戻す";

export const workflow__repeat = (): string => "回数を指定して繰り返す";

export const workflow__request_input = (): string => "入力を求める";

export const workflow__result_files_unavailable = (): string => "結果ファイルは利用できません。ワークフローのスナップショットと記録済みのプレビューは残っています。";

export const workflow__result_unavailable = (): string => "この結果は利用できないか、表示の上限を超えています。";

export const workflow__result_view_limit = (): string => "開いたときだけ読み込みます。画像は16 MiB、音声は64 MiB、テキストと会話は2 MiBまで表示できます。大きい結果はファイルやZIPから取り出してください。";

export const workflow__results = (): string => "実行結果";

export const workflow__retry_history_save = (): string => "履歴の保存を再試行";

export const workflow__role = (): string => "ロール";

export const workflow__run = (): string => "順次実行";

export const workflow__run_activity_cannot_be_verified = (): string => "この実行の所有者を確認できません。別タブや旧バージョンで動作中の可能性があります。履歴を開くだけでは再開しません。";

export const workflow__run_has_no_active_owner = (): string => "この保存済み実行の所有者は見つかりませんでした。中断として記録できます。保存前に所有者を再確認します。";

export const workflow__run_history = (): string => "実行履歴";

export const workflow__run_is_active_or_awaiting_save = (): string => "実行中、または履歴保存待ち";

export const workflow__run_notice = (): string => "実行には開始時の定義のコピーを使います。OPFS保存では、そのスナップショットと一部のプレビューを履歴に残します。結果ファイルは明示的に保存・ダウンロードしない限り一時的なものです。再読み込みすると実行は終了し、自動再開しません。";

export const workflow__run_part_notice = (): string => "パーツは再利用するステップの集まりです。実行するにはワークフローへ挿入してください。";

export const workflow__run_snapshot = (): string => "実行開始時のワークフロー";

export const workflow__running = (): string => "実行中";
