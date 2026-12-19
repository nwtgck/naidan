export const ToolConfigHierarchySettings__choices = (): string => '選択肢';

export const ToolConfigHierarchySettings__choose_from_model_provided_options = (): string => 'モデルが提示した選択肢から選びます';

export const ToolConfigHierarchySettings__off = (): string => 'オフ';

export const ToolConfigHierarchySettings__on = (): string => 'オン';

export const ToolConfigHierarchySettings__reset_to_defaults = (): string => '既定値に戻す';

export const ToolConfigHierarchySettings__shell = (): string => 'シェル';

export const ToolConfigHierarchySettings__shell_in_browser = (): string => 'ブラウザ内シェル';

export const ToolConfigHierarchySettings__shell_settings = (): string => 'シェル設定';

export const ToolConfigHierarchySettings__solve_math_expressions = (): string => '数式を計算します';

export const ToolConfigHierarchySettings__tool_config_persistence_is_disabled_saved_settings_remain_active_but_changes_cannot_be_saved_here = (): string => 'ツール設定の永続化が無効です。保存済み設定は有効なままですが、ここでの変更は保存できません。';

export const ToolConfigHierarchySettings__turn_off_tool = ({ toolName }: { toolName: string }): string => `${toolName}をオフにする`;

export const ToolConfigHierarchySettings__turn_on_tool = ({ toolName }: { toolName: string }): string => `${toolName}をオンにする`;

export const ToolConfigHierarchySettings__use_global = (): string => 'グローバル設定を使用';

export const ToolConfigHierarchySettings__use_group = (): string => 'グループ設定を使用';

export const ToolConfigHierarchySettings__wikipedia = (): string => 'Wikipedia';

export const TransformersJsLoadingIndicator__downloading_model = ({ modelName }: { modelName: string }): string => `${modelName} をダウンロードしています...`;

export const TransformersJsLoadingIndicator__downloading_model_weights_from_hugging_face_this_only_happens_once_per_model = (): string => 'Hugging Face からモデルの重みをダウンロードしています。モデルごとに一度だけ行われます。';

export const TransformersJsLoadingIndicator__initializing_model = ({ modelName }: { modelName: string }): string => `${modelName} を初期化しています...`;

export const TransformersJsLoadingIndicator__loading_model_progress = ({ progress }: { progress: number }): string => `(${progress}%) モデルを読み込み中...`;

export const TransformersJsLoadingIndicator__loading_model_weights_into_browser_memory_for_local_inference = (): string => 'ローカル推論のため、モデルの重みをブラウザのメモリへ読み込んでいます。';

export const TransformersJsLoadingIndicator__model = (): string => 'モデル';

export const TransformersJsLoadingIndicator__on_device_execution = (): string => 'デバイス上で実行';

export const TransformersJsLoadingIndicator__transformers_js_error = (): string => 'Transformers.js エラー';

export const TransformersJsManager__about_time_remaining = ({ seconds }: { seconds: number }): string => {
  if (seconds >= 3600) {
    return `残り約${Math.ceil(seconds / 3600)}時間`;
  }
  if (seconds >= 60) {
    return `残り約${Math.ceil(seconds / 60)}分`;
  }
  return `残り約${Math.max(5, Math.ceil(seconds / 5) * 5)}秒`;
};

export const TransformersJsManager__active = (): string => '使用中';

export const TransformersJsManager__active_model = ({ modelId }: { modelId: string }): string => `使用中のモデル：${modelId}`;

export const TransformersJsManager__add_new_models = (): string => '新しいモデルを追加';

export const TransformersJsManager__ai_engine_worker_restarted_successfully = (): string => 'AI エンジンの Worker を再起動しました。';

export const TransformersJsManager__asset_details = (): string => 'アセットの詳細';

export const TransformersJsManager__browsers_often_disable_the = (): string => 'ブラウザではローカルファイル URL に対して';

export const TransformersJsManager__cache_api = (): string => 'Cache API';

export const TransformersJsManager__cached = (): string => "キャッシュ済み";

export const TransformersJsManager__candidate_number = ({ number, count }: { number: number; count: number }): string => `候補 ${number} / ${count}`;

export const TransformersJsManager__checking_cache = (): string => "キャッシュを確認中";

export const TransformersJsManager__checking_required_files = (): string => "必要なファイルを確認中";

export const TransformersJsManager__checking_runtime = (): string => "モデルの利用可否を確認中";

export const TransformersJsManager__close_error_details = (): string => "エラーの詳細を閉じる";

export const TransformersJsManager__complete = (): string => "完了";

export const TransformersJsManager__could_not_determine_a_valid_model_name_from_folder_structure = (): string => 'フォルダ構造から有効なモデル名を特定できませんでした。';

export const TransformersJsManager__current_candidate_download_time_remaining = ({ seconds }: { seconds: number }): string => {
  if (seconds >= 3600) {
    return `現在の候補のダウンロード残り約${Math.ceil(seconds / 3600)}時間`;
  }
  if (seconds >= 60) {
    return `現在の候補のダウンロード残り約${Math.ceil(seconds / 60)}分`;
  }
  return `現在の候補のダウンロード残り約${Math.max(5, Math.ceil(seconds / 5) * 5)}秒`;
};

export const TransformersJsManager__current_candidate_preparation_includes_cached_files = (): string => "現在の候補の準備状況です。ダウンロード済みファイルの再利用を含みます。";

export const TransformersJsManager__current_candidate_received_and_cached_bytes = ({ received, cached }: { received: string; cached: string }): string => `現在の候補 — 受信済み: ${received}・キャッシュ済み: ${cached}`;

export const TransformersJsManager__delete = (): string => '削除';

export const TransformersJsManager__delete_downloaded_model = (): string => 'ダウンロード済みモデルを削除';

export const TransformersJsManager__delete_failed = ({ errorMessage }: { errorMessage: string }): string => `削除に失敗しました：${errorMessage}`;

export const TransformersJsManager__delete_model = (): string => 'モデルを削除';

export const TransformersJsManager__delete_model_warning = ({ modelId }: { modelId: string }): string => `"${modelId}" を削除しますか？関連ファイルはすべてブラウザのローカルストレージから削除されます。`;

export const TransformersJsManager__deleted_model = ({ modelId }: { modelId: string }): string => `モデルを削除しました：${modelId}`;

export const TransformersJsManager__download_complete = (): string => "ダウンロード完了";

export const TransformersJsManager__download_failed = (): string => 'ダウンロードできませんでした';

export const TransformersJsManager__download_failed_check_details_in_the_section_below = (): string => 'ダウンロードに失敗しました。下のセクションで詳細を確認してください。';

export const TransformersJsManager__download_from_hugging_face = (): string => 'Hugging Face からダウンロード';

export const TransformersJsManager__download_model = (): string => 'モデルをダウンロード';

export const TransformersJsManager__downloaded_models = (): string => 'ダウンロード済みモデル';

export const TransformersJsManager__downloading_and_compiling = ({ progress }: { progress: number }): string => `ダウンロードしてコンパイル中... ${progress}%`;

export const TransformersJsManager__engine_control = (): string => 'エンジン操作';

export const TransformersJsManager__engine_idle = (): string => 'エンジン待機中';

export const TransformersJsManager__engine_ready = (): string => 'エンジン準備完了';

export const TransformersJsManager__engine_unloaded_and_resources_released = (): string => 'エンジンをアンロードし、リソースを解放しました。';

export const TransformersJsManager__enter_hugging_face_model_id_e_g_onnx_community_phi_4 = (): string => 'Hugging Face のモデル ID を入力（例：onnx-community/phi-4）';

export const TransformersJsManager__error = (): string => 'エラー';

export const TransformersJsManager__estimating_download_time = (): string => "ダウンロードの残り時間を計算中…";

export const TransformersJsManager__files_complete = ({ completed, total }: { completed: number; total: number }): string => `${total}ファイル中${completed}ファイル完了`;

export const TransformersJsManager__filter_downloaded_models = (): string => 'ダウンロード済みモデルを絞り込む...';

export const TransformersJsManager__find_more_models = (): string => '他のモデルを見つける';

export const TransformersJsManager__for_local_file_urls_to_avoid_downloading_models_on_every_reload_use_a_local_web_server_or_the_hosted_version = (): string => 'が無効になることがあります。再読み込みのたびにモデルをダウンロードしないよう、ローカル Web サーバーまたは Hosted 版を使用してください。';

export const TransformersJsManager__get_hosted_version_github = (): string => 'Hosted 版を入手（GitHub）';

export const TransformersJsManager__hard_restart_ai_worker_engine = (): string => 'AI Worker エンジンを強制再起動';

export const TransformersJsManager__import_failed = ({ errorMessage }: { errorMessage: string }): string => `インポートに失敗しました：${errorMessage}`;

export const TransformersJsManager__import_from_local_files = (): string => 'ローカルファイルからインポート';

export const TransformersJsManager__importing_local_model = ({ progress }: { progress: number }): string => `ローカルモデルをインポート中... ${progress}%`;

export const TransformersJsManager__in_browser_ai_transformers_js_is_not_available_because_the_browser_does_not_support_or_allow_access_to = (): string => 'ブラウザが次の機能をサポートしていないか、アクセスを許可していないため、ブラウザ内 AI（Transformers.js）を利用できません：';

export const TransformersJsManager__in_browser_ai_transformers_js_is_not_available_in_the_standalone_build_due_to_browser_restrictions_on_web_workers_and_webassembly_when_running_from_a_local_file = (): string => 'ローカルファイルから実行する場合は Web Worker と WebAssembly にブラウザの制限があるため、Standalone 版ではブラウザ内 AI（Transformers.js）を利用できません。';

export const TransformersJsManager__incomplete = (): string => '未完了';

export const TransformersJsManager__initializing_engine = (): string => 'エンジンを初期化中...';

export const TransformersJsManager__investigate = (): string => '調査';

export const TransformersJsManager__load = (): string => '読み込む';

export const TransformersJsManager__load_a_model_from_the_list_below_to_start_in_browser_inference = (): string => '下の一覧からモデルを読み込むと、ブラウザ内推論を開始できます。';

export const TransformersJsManager__loading_from_local_storage = ({ progress }: { progress: number }): string => `ローカルストレージから読み込み中... ${progress > 0 ? `${progress}%` : ''}`;

export const TransformersJsManager__local_cache = (): string => 'ローカルキャッシュ';

export const TransformersJsManager__model_is_already_downloaded = (): string => 'モデルはすでにダウンロードされています。';

export const TransformersJsManager__models_are_cached_locally_in_the_browser_opfs_for_offline_use = (): string => 'モデルはオフライン利用のためブラウザ内（OPFS）にキャッシュされます。';

export const TransformersJsManager__no_models_downloaded_yet = (): string => 'ダウンロード済みモデルはまだありません。';

export const TransformersJsManager__no_models_match_your_filter = (): string => '条件に一致するモデルはありません。';

export const TransformersJsManager__note = (): string => '注意：';

export const TransformersJsManager__origin_private_file_system_opfs = (): string => 'Origin Private File System（OPFS）';

export const TransformersJsManager__overall_progress = (): string => '全体の進捗';

export const TransformersJsManager__preparing_metadata = (): string => "メタデータを準備中";

export const TransformersJsManager__preset_model_paths = (): string => 'プリセットのモデルパス';

export const TransformersJsManager__queued = (): string => "未着手";

export const TransformersJsManager__recalculated_after_download_restart = (): string => "ファイルの再ダウンロードにより進捗を再計算しました。";

export const TransformersJsManager__recalculated_after_size_update = (): string => "サイズ情報の更新により進捗を再計算しました。";

export const TransformersJsManager__recalculating_download_time = (): string => "ダウンロードの残り時間を再計算中…";

export const TransformersJsManager__received_and_reused_bytes = ({ received, reused }: { received: string; reused: string }): string => `今回受信: ${received} · ダウンロード済みを再利用: ${reused}`;

export const TransformersJsManager__refresh = (): string => '更新';

export const TransformersJsManager__resolving_revision = (): string => "リビジョンを確認中";

export const TransformersJsManager__restart = (): string => '再起動';

export const TransformersJsManager__restart_ai_engine = (): string => 'AI エンジンを再起動';

export const TransformersJsManager__resume = (): string => '再開';

export const TransformersJsManager__retrying_with_another_candidate = (): string => "別の候補で再試行中";

export const TransformersJsManager__reusing_downloaded_file = (): string => "ダウンロード済みを再利用";

export const TransformersJsManager__saving = (): string => "保存中";

export const TransformersJsManager__saving_and_checks_not_included = (): string => "保存・利用可否の確認にかかる時間は含みません。";

export const TransformersJsManager__select_a_folder_containing_onnx_model_files_to_import_it_into_the_browsers_storage = (): string => 'ONNX モデルファイルを含むフォルダを選択し、ブラウザのストレージへインポートします。';

export const TransformersJsManager__select_model_folder = (): string => 'モデルフォルダを選択';

export const TransformersJsManager__successfully_downloaded_model = ({ modelId }: { modelId: string }): string => `ダウンロードしました：${modelId}`;

export const TransformersJsManager__successfully_imported_model = ({ modelId }: { modelId: string }): string => `モデルをインポートしました：${modelId}`;

export const TransformersJsManager__this_will_terminate_the_current_background_worker_and_start_a_fresh_one_use_this_if_the_engine_becomes_unresponsive_or_shows_fatal_errors = (): string => '現在のバックグラウンド Worker を終了して新しく起動します。エンジンが応答しない場合や致命的なエラーが表示された場合に使用してください。';

export const TransformersJsManager__total_size_unknown = (): string => "合計サイズ不明";

export const TransformersJsManager__transferring = (): string => "ダウンロード中";

export const TransformersJsManager__unknown = (): string => '不明';

export const TransformersJsManager__unload_model_and_release_resources = (): string => 'モデルをアンロードしてリソースを解放';

export const TransformersJsManager__use_custom_id = ({ modelId }: { modelId: string }): string => `カスタム ID を使用："${modelId}"`;

export const TransformersJsManager__which_is_required_for_storing_model_files_this_often_happens_in_private_browsing_modes_or_insecure_contexts = (): string => '。これはモデルファイルの保存に必要です。プライベートブラウジングや安全でないコンテキストで発生することがあります。';

export const TransformersJsManager__writing_model_files_to_browser_local_storage_opfs = (): string => 'モデルファイルをブラウザ内ストレージ（OPFS）へ書き込み中...';

export const TransformersJsUpsell__add_manage_models = (): string => 'モデルを追加／管理';

export const TransformersJsUpsell__local_browser_models = (): string => 'ブラウザ内のローカルモデル';

export const TransformersJsUpsell__need_more_models_you_can_download_and_manage_local_llms_to_run_directly_in_your_browser = (): string => 'モデルを追加できます。ローカル LM をダウンロードして管理し、ブラウザ内で直接実行できます。';

export const UnselectedChatPane__select_or_create_a_chat_to_start = (): string => 'チャットを選択するか作成してください';

export const VolumeCopyProgress__copy_paused_name = ({ name }: { name: string }): string => `「${name}」のコピーを一時停止`;

export const VolumeCopyProgress__copying_name_to_browser = ({ name }: { name: string }): string => `「${name}」をブラウザ内にコピー中`;

export const VolumeCopyProgress__could_not_copy_name = ({ name }: { name: string }): string => `「${name}」をコピーできませんでした`;

export const VolumeCopyProgress__current_file_finishes_before_pausing = (): string => "処理中のファイルのコピーが終わってから一時停止します。";

export const VolumeCopyProgress__pause = (): string => "一時停止";

export const VolumeCopyProgress__resume = (): string => "再開";

export const VolumeCopyProgress__retry = (): string => "再試行";

export const VolumeCopyProgress__use_now_copy_is_not_finished = (): string => "フォルダは利用できます。ブラウザ内へのコピーはまだ完了していません。";

export const WelcomeScreen__all_conversations_are_stored_locally = (): string => 'すべての会話はローカルに保存されます。';

export const WelcomeScreen__brainstorm = (): string => 'アイデア出し';

export const WelcomeScreen__code_help = (): string => 'コードの相談';

export const WelcomeScreen__conversations_are_stored_in_memory = (): string => '会話はメモリ内に保存されます。';

export const WelcomeScreen__data_is_cleared_on_reload = (): string => '再読み込みするとデータは消去されます。';

export const WelcomeScreen__explain_vue_composition_api = (): string => 'TypeScriptでVue 3のComposition APIを使う方法を、小さな例とともに説明してください。';

export const WelcomeScreen__home_automation_project_ideas = (): string => 'ホームオートメーションを使った週末プロジェクトの創造的なアイデアを5つ挙げてください。';

export const WelcomeScreen__summarize = (): string => '要約する';

export const WelcomeScreen__summarize_local_lm_architectures = (): string => 'さまざまなローカル LM アーキテクチャの主な違いを要約してください。';

export const WelcomeScreen__write_a_story = (): string => '物語を書く';

export const WelcomeScreen__write_a_time_travel_detective_story = (): string => 'サイバーパンク都市を舞台に、タイムトラベルする探偵についての短編を書いてください。';

export const WelcomeScreen__your_data_stays_on_your_device = (): string => 'データは端末内に保持されます。';

export const WeshToolSettings__shell = (): string => 'シェル';

export const WeshToolSettings__shell_in_browser = (): string => 'ブラウザ内シェル';

export const WeshToolSettings__shell_settings = (): string => 'シェル設定';

export const advancedTextEditor__aa = (): string => 'Aa';

export const advancedTextEditor__cancel_esc = (): string => 'キャンセル（Esc）';

export const advancedTextEditor__chars = (): string => '文字';

export const advancedTextEditor__clear_all = (): string => 'すべて消去';

export const advancedTextEditor__close_editor_esc = (): string => 'エディタを閉じる（Esc）';

export const advancedTextEditor__confirm_enter = (): string => '確定（Enter）';

export const advancedTextEditor__copy_all = (): string => 'すべてコピー';

export const advancedTextEditor__enter = (): string => 'Enter';

export const advancedTextEditor__enter_to_find_next = (): string => 'Enter で次を検索';

export const advancedTextEditor__esc = (): string => 'Esc';

export const advancedTextEditor__find_and_replace_with_shortcut = ({ shortcut }: { shortcut: string }): string => `検索と置換（${shortcut}）`;

export const advancedTextEditor__instance_count = ({ count }: { count: number }): string => `${count} 件`;

export const advancedTextEditor__lines = (): string => '行';

export const advancedTextEditor__match_case = (): string => '大文字と小文字を区別';

export const advancedTextEditor__multi_edit_mode = (): string => '複数編集モード';

export const advancedTextEditor__multi_edit_occurrence_with_shortcut = ({ shortcut }: { shortcut: string }): string => `同じ箇所を複数編集（${shortcut}）`;

export const advancedTextEditor__redo_with_shortcut = ({ shortcut }: { shortcut: string }): string => `やり直す（${shortcut}）`;

export const advancedTextEditor__renaming_text = ({ text }: { text: string }): string => `変更対象："${text}"`;

export const advancedTextEditor__replace = (): string => '置換';

export const advancedTextEditor__replace_all = (): string => 'すべて置換';

export const advancedTextEditor__replace_with = (): string => '置換後の文字列...';

export const advancedTextEditor__search = (): string => '検索...';

export const advancedTextEditor__selection = (): string => '選択範囲：';

export const advancedTextEditor__steps = (): string => '履歴';

export const advancedTextEditor__switch_to_advanced_editor = (): string => '高度なエディタに切り替える';

export const advancedTextEditor__switch_to_normal_textarea = (): string => '通常のテキストエリアに切り替える';

export const advancedTextEditor__to_apply = (): string => 'で適用、';

export const advancedTextEditor__to_cancel = (): string => 'でキャンセル。';

export const advancedTextEditor__toggle_stats = (): string => '統計表示を切り替える';

export const advancedTextEditor__toggle_word_wrap = (): string => '折り返しを切り替える';

export const advancedTextEditor__type_to_rename_all = (): string => 'すべての変更内容を入力。';

export const advancedTextEditor__type_to_replace_all = (): string => 'すべての置換内容を入力...';

export const advancedTextEditor__undo_with_shortcut = ({ shortcut }: { shortcut: string }): string => `元に戻す（${shortcut}）`;

export const advancedTextEditor__updating = (): string => '更新中...';

export const advancedTextEditor__use_regex = (): string => '正規表現を使用';

export const advancedTextEditor__words = (): string => '単語';

export const audioGeneration__add_reference_files = (): string => "音声ファイルを追加";

export const audioGeneration__advanced_model_selection = (): string => "モデル選択の詳細設定";

export const audioGeneration__advanced_settings = (): string => "生成の設定";

export const audioGeneration__all_models_help = (): string => "メタデータがない、未知の形式、読み取り失敗などの場合はこちらを使えます。未検出のモデルも選べますが、生成時の検証で未対応と表示される場合があります。";

export const audioGeneration__audio_generation = (): string => "音声生成";

export const audioGeneration__audio_model = (): string => "音声生成モデル";

export const audioGeneration__audio_processor = (): string => "音声用mmprojの処理先";

export const audioGeneration__automatic_profile = (): string => "自動";

export const audioGeneration__backbone_temperature = (): string => "本体のtemperature";

export const audioGeneration__backbone_top_k = (): string => "本体のtop K";

export const audioGeneration__backbone_top_p = (): string => "本体のtop P";

export const audioGeneration__cancel_and_discard = (): string => "中止して破棄";

export const audioGeneration__capture_preview = (): string => "ここまでの音声を取得";

export const audioGeneration__captured_steps = (): string => "この音声の生成済みステップ数";

export const audioGeneration__check_parameters = (): string => "モデル、テキスト、参照音声、数値の入力範囲を確認してください。";

export const audioGeneration__checking_local_model_metadata = (): string => "保存済みモデルのメタデータを確認しています…";

export const audioGeneration__choose_model = (): string => "取り込み済みのモデルを選択";

export const audioGeneration__clear_reference = (): string => "参照音声を解除";

export const audioGeneration__context_full = (): string => "入力に対してコンテキストが不足しています。テキストや参照音声を短くするか、コンテキストのサイズを増やしてください。";

export const audioGeneration__context_help = (): string => "希望するコンテキスト容量を指定します。実際の確保量はモデルの学習時の容量を上限とし、メモリ不足時には小さくなる場合があります。大きくするとメモリ使用量が増えますが、生成が速くなるわけではありません。音声の生成ステップ上限とは別の設定です。";

export const audioGeneration__context_tokens = (): string => "コンテキストのトークン数";

export const audioGeneration__copy_failed_select_text = (): string => "コピーできませんでした。本文を選択して手動でコピーしてください。";
