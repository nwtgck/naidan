export const DeveloperCspDiagnostics__none = (): string => 'なし';

export const DeveloperCspDiagnostics__observed_headers = (): string => '配信元のHTTPヘッダー';

export const DeveloperCspDiagnostics__only_for_development_never_for_security = (): string => 'Naidanの開発時の動作確認専用です。セキュリティを高める機能ではなく、セキュリティ目的で使用してはいけません。';

export const DeveloperCspDiagnostics__only_meta_added_through_naidan_is_listed = (): string => 'ページ本体へNaidanの管理APIから追加できたmeta CSPの記録です。開発者ツールなどから手動で追加したmetaは対象外です。';

export const DeveloperCspDiagnostics__only_part_of_the_policy_was_added = (): string => 'ポリシーの一部だけを追加できました。再読み込みしてからやり直してください。';

export const DeveloperCspDiagnostics__original_value_length = (): string => '元の値の長さ:';

export const DeveloperCspDiagnostics__parse_result = (): string => 'パース結果';

export const DeveloperCspDiagnostics__policy_could_not_be_observed = (): string => 'ポリシーを確認できませんでした。通常画面にはヒントを追加しません。';

export const DeveloperCspDiagnostics__policy_has_not_been_fetched = (): string => 'ポリシーは未取得です。';

export const DeveloperCspDiagnostics__privacy_fetch_additions_confirmed = (): string => '追加を確認';

export const DeveloperCspDiagnostics__privacy_fetch_confirmation_pending = (): string => '確認待ち';

export const DeveloperCspDiagnostics__privacy_fetch_confirmation_pending_description = (): string => '追加結果は未確認です。送信しただけでは追加済みと扱いません。';

export const DeveloperCspDiagnostics__privacy_fetch_confirmation_unavailable = (): string => '確認不可';

export const DeveloperCspDiagnostics__privacy_fetch_confirmation_unavailable_description = (): string => '確認できたのは表示した件数までです。後続の追加状況は確認できていません。';

export const DeveloperCspDiagnostics__privacy_fetch_confirmed_meta_prefix = ({ confirmed, requested }: { confirmed: number, requested: number }): string => `追加確認済みのmeta: ${confirmed} / ${requested}件（先頭から）`;

export const DeveloperCspDiagnostics__privacy_fetch_meta_application = (): string => 'privacy-fetchへのmeta追加';

export const DeveloperCspDiagnostics__privacy_fetch_meta_confirmation_limits = (): string => '確認しているのはmetaの追加結果だけです。文書の初期読み込み前の制限、独立したワーカー、metaで使えないディレクティブまでは再現しません。';

export const DeveloperCspDiagnostics__privacy_fetch_not_ready = (): string => '未準備';

export const DeveloperCspDiagnostics__privacy_fetch_not_ready_description = (): string => '文書が未作成、または準備中です。設定の追加だけでは作成しません。';

export const DeveloperCspDiagnostics__report_only_does_not_block = (): string => 'Report-Only のポリシーは、接続をブロックしません。';

export const DeveloperCspDiagnostics__save_and_add_meta_csp = (): string => '保存してmetaに設定する';

export const DeveloperCspDiagnostics__saved_development_meta_csp_value = (): string => '保存されている開発用meta CSP';

export const DeveloperCspDiagnostics__saved_meta_csp_display_is_truncated = (): string => '保存値が長いため、先頭65,536文字だけを表示しています。';

export const DeveloperCspDiagnostics__saved_meta_is_added_now_and_on_future_loads = (): string => '保存すると、このページにmeta CSPを追加します。次回以降の読み込み時には、最新の保存値を適用します。';

export const DeveloperCspDiagnostics__saving_meta_csp = (): string => '保存しています…';

export const DeveloperCspDiagnostics__setting_saved = (): string => '設定を保存しました。';

export const DeveloperOpenStateLinks__choose_data_to_omit = (): string => '生成するURLから除外するデータを選択します。';

export const DeveloperOpenStateLinks__copied_url_for_host = ({ host }: { host: string }): string => `${host}のURLをコピーしました`;

export const DeveloperOpenStateLinks__copy_url_for_host = ({ host }: { host: string }): string => `${host}のURLをコピー`;

export const DeveloperOpenStateLinks__curated = (): string => '厳選版';

export const DeveloperOpenStateLinks__develop_branch = (): string => 'developブランチ';

export const DeveloperOpenStateLinks__exclude_attachments = (): string => '添付ファイルを除外';

export const DeveloperOpenStateLinks__exclude_chat_history = (): string => 'チャット履歴を除外';

export const DeveloperOpenStateLinks__exclude_chats = (): string => 'チャットを除外';

export const DeveloperOpenStateLinks__excluded_data = (): string => '除外するデータ';

export const DeveloperOpenStateLinks__failed_to_copy_state_url = ({ errorMessage }: { errorMessage: string }): string => `現在の状態URLをコピーできませんでした: ${errorMessage}`;

export const DeveloperOpenStateLinks__failed_to_open_state_url = ({ errorMessage }: { errorMessage: string }): string => `現在の状態URLを開けませんでした: ${errorMessage}`;

export const DeveloperOpenStateLinks__local_only = (): string => 'ローカルのみ';

export const DeveloperOpenStateLinks__open_current_state = (): string => '現在の状態を開く';

export const DeveloperOpenStateLinks__open_host = ({ host }: { host: string }): string => `${host}を開く`;

export const DeveloperOpenStateLinks__open_state_description = (): string => 'URL共有と同じインポート形式を使って、この保存状態を別の環境で開きます。';

export const DeveloperOpenStateLinks__production = (): string => '本番';

export const DeveloperOpenStateLinks__standard = (): string => '標準';

export const DeveloperOpenStateLinks__state_contents = (): string => '状態に含める内容';

export const DeveloperTab__clear_all = (): string => 'すべて消去';

export const DeveloperTab__clear_all_cache_storage = (): string => 'Cache Storage をすべて消去';

export const DeveloperTab__clear_cache_storage_warning = (): string => 'ブラウザの Cache Storage API にあるすべての項目を削除しますか？次回の再読み込み時に、アプリはすべてのアセットを再ダウンロードします。';

export const DeveloperTab__confirm_data_reset = (): string => 'データのリセットを確認';

export const DeveloperTab__could_not_save_offline_files = (): string => "オフライン用ファイルを保存できませんでした。アプリを更新するか、オンラインで再試行してください。";

export const DeveloperTab__create_long_sample_chat = (): string => '長いサンプルチャットを作成';

export const DeveloperTab__create_sample_chat = (): string => 'サンプルチャットを作成';

export const DeveloperTab__danger_zone = (): string => '危険な操作';

export const DeveloperTab__debug_and_testing = (): string => 'デバッグとテスト';

export const DeveloperTab__deletes_cache_storage_entries = (): string => 'ブラウザの Cache Storage API にあるすべての項目を削除します';

export const DeveloperTab__developer_tools = (): string => '開発者ツール';

export const DeveloperTab__execute_reset = (): string => 'リセットを実行';

export const DeveloperTab__experimental_features = (): string => '実験的機能';

export const DeveloperTab__offline_files_saved = (): string => "オフライン用ファイルを保存しました";

export const DeveloperTab__perform_window_reload = (): string => '通常のウィンドウ再読み込みを実行します';

export const DeveloperTab__reload_application = (): string => 'アプリを再読み込み';

export const DeveloperTab__reset = (): string => 'リセット';

export const DeveloperTab__reset_all_app_data_warning = (): string => 'すべてのアプリデータをリセットしますか？現在の保存先にあるチャット、チャットグループ、設定がすべて削除されます。';

export const DeveloperTab__reset_all_application_data = (): string => 'すべてのアプリデータをリセット';

export const DeveloperTab__reset_data_provider_warning = ({ storageType }: { storageType: string }): string => `この操作は取り消せません。${storageType}プロバイダーに保存されたすべてのチャット履歴、チャットグループ、設定を完全に削除します。`;

export const DeveloperTab__sample_conversations_description = (): string => '表示確認と長いスレッドの移動テスト用にサンプル会話を追加します。';

export const DeveloperTab__save_remaining_app_files_for_offline_use = (): string => "残りのアプリ用ファイルをオフライン用に保存";

export const DeveloperTab__saving_offline_files = (): string => "オフライン用ファイルを保存しています…";

export const DeveloperTab__simulate_pwa_update = (): string => 'PWA更新をシミュレート';

export const DeveloperTab__toggle_update_notification = (): string => 'テスト用の更新通知を切り替えます';

export const DeveloperToolsPanel__audio_response_investigation = (): string => "音声応答の調査";

export const DeveloperToolsPanel__check_the_standalone_runtime = (): string => "スタンドアロン版の動作を確認します。";

export const DeveloperToolsPanel__check_transformers_model_compatibility = (): string => "モデル全体を取得せず、対応状況を調べます。";

export const DeveloperToolsPanel__compare_audio_responses = (): string => "同じ音声から生成した応答を比較します。";

export const DeveloperToolsPanel__developer_settings = (): string => "開発者設定";

export const DeveloperToolsPanel__hosted_version_only = (): string => "ホスト版でのみ利用できます。";

export const DeveloperToolsPanel__image_generation_investigation = (): string => "画像生成の調査";

export const DeveloperToolsPanel__investigations = (): string => "調査";

export const DeveloperToolsPanel__llama_cpp_inference_diagnostics = (): string => "llama.cppの推論診断";

export const DeveloperToolsPanel__measure_audio_transcription = (): string => "音声ファイルや録音の認識結果と処理時間を確認します。";

export const DeveloperToolsPanel__measure_image_generation = (): string => "生成速度や実行状態を調べます。";

export const DeveloperToolsPanel__measure_saved_lm_models = (): string => "保存済みモデルの性能や実行状態を調べます。";

export const DeveloperToolsPanel__open_advanced_settings = (): string => "詳細設定や開発用の機能を開きます。";

export const DeveloperToolsPanel__settings = (): string => "設定";

export const DeveloperToolsPanel__standalone_verification = (): string => "スタンドアロン検証";

export const DeveloperToolsPanel__standalone_version_only = (): string => "スタンドアロン版でのみ利用できます。";

export const DeveloperToolsPanel__transcription_investigation = (): string => "文字起こしの調査";

export const DeveloperToolsPanel__transformers_model_support_investigation = (): string => "Transformers.jsのモデル対応調査";

export const DevelopmentMetaCspRecovery__clear_saved_meta_csp_setting = (): string => '保存設定を解除する';

export const DevelopmentMetaCspRecovery__clearing_saved_meta_csp = (): string => '解除しています…';

export const DevelopmentMetaCspRecovery__close_notice = (): string => '案内を閉じる';

export const DevelopmentMetaCspRecovery__could_not_clear_saved_setting = (): string => '保存設定を解除できませんでした。もう一度お試しください。';

export const DevelopmentMetaCspRecovery__development_meta_csp = (): string => '開発用CSP';

export const DevelopmentMetaCspRecovery__development_only_never_for_security = (): string => 'セキュリティ用途不可';

export const DevelopmentMetaCspRecovery__setting_cleared_current_meta_remains = (): string => '保存設定なし・このページのmetaは有効';

export const DevelopmentMetaCspRecovery__storage_changed_try_again = (): string => '保存先が変わりました。もう一度お試しください。';

export const EditorV4__close_find = (): string => '検索を閉じる';

export const EditorV4__document_counts = ({ lines, characters, words }: { lines: number, characters: number, words: number }): string => (
  `${lines} 行 · ${characters} 文字 · ${words} 単語`
);

export const EditorV4__document_statistics = (): string => 'ファイルの統計情報';

export const EditorV4__editor_options = (): string => 'エディタの設定';

export const EditorV4__emacs_key_bindings = (): string => 'Emacsのキーバインド';

export const EditorV4__find_in_document = (): string => 'ファイル内を検索';

export const EditorV4__find_match_position = ({ index, count }: { index: number, count: number }): string => (
  `${count} 件中 ${index} 件目`
);

export const EditorV4__find_next = (): string => '次の一致箇所';

export const EditorV4__find_previous = (): string => '前の一致箇所';

export const EditorV4__invalid_regular_expression = (): string => '正規表現が無効です';

export const EditorV4__line_and_column = ({ line, column }: { line: number, column: number }): string => (
  `${line} 行 ${column} 列`
);

export const EditorV4__line_numbers = (): string => '行番号';

export const EditorV4__match_case = (): string => '大文字と小文字を区別';

export const EditorV4__redo = (): string => 'やり直す';

export const EditorV4__replace_all = (): string => 'すべて置換';

export const EditorV4__replace_current = (): string => '現在の一致箇所を置換';

export const EditorV4__replace_with = (): string => '置換後の文字列';

export const EditorV4__replacement_too_large = (): string => '一度に置換できる文字数の上限を超えました';

export const EditorV4__search_timed_out = (): string => '検索がタイムアウトしました';

export const EditorV4__search_unavailable = (): string => '検索機能を利用できません';

export const EditorV4__select_all_occurrences = (): string => 'すべての一致箇所を選択';

export const EditorV4__select_next_occurrence = (): string => '次の一致箇所を選択に追加';

export const EditorV4__selected_characters = ({ count }: { count: number }): string => (
  `${count} 文字選択中`
);

export const EditorV4__text_editor = (): string => 'テキストエディタ';

export const EditorV4__toggle_replace_field = (): string => '置換欄を表示・非表示';

export const EditorV4__undo = (): string => '元に戻す';

export const EditorV4__use_regular_expression = (): string => '正規表現を使う';

export const EditorV4__word_wrap = (): string => '行の折り返し';

export const EndpointPresetButtons__connection_presets = (): string => '接続のプリセット';

export const EngineResourcesPanel__about_memory_sampling = (): string => '計測について';

export const EngineResourcesPanel__by_engine = (): string => 'エンジン別';

export const EngineResourcesPanel__compute_buffers = (): string => '計算用バッファ';

export const EngineResourcesPanel__could_not_release_engine = (): string => "エンジンのリソースを解放できませんでした。";

export const EngineResourcesPanel__could_not_release_model = (): string => 'このモデルを解放できませんでした。';

export const EngineResourcesPanel__could_not_stop_engine_yet = (): string => "エンジンを停止できませんでした。もう一度試してください。";

export const EngineResourcesPanel__dedicated_worker = (): string => "専用 Worker";

export const EngineResourcesPanel__engine_wide_webgpu_buffers = (): string => 'エンジン共通の WebGPU バッファ';

export const EngineResourcesPanel__image_model = (): string => '画像生成モデル';

export const EngineResourcesPanel__inference_running = (): string => "推論中";

export const EngineResourcesPanel__inference_state = (): string => '推論状態';

export const EngineResourcesPanel__kv_cache = (): string => 'KV キャッシュ';

export const EngineResourcesPanel__kv_cache_within_state = (): string => '推論状態のうち KV キャッシュ';

export const EngineResourcesPanel__loaded_models = ({ count }: { count: number }): string => `読み込み済みモデル ${count} 件`;

export const EngineResourcesPanel__loading_model = (): string => '読み込み中';

export const EngineResourcesPanel__memory_data_unavailable = (): string => 'メモリ情報を取得できません';

export const EngineResourcesPanel__memory_details = (): string => 'メモリの内訳';

export const EngineResourcesPanel__memory_not_measured = (): string => '未計測';

export const EngineResourcesPanel__memory_sample_note = (): string => "このタブが接続しているリソースを表示します。メモリ情報は処理が止まっているときに取得します。画像モデルの管理用デバイスバッファは、同じモデルを最後に手動で計測したときの値です。";

export const EngineResourcesPanel__model_list_unavailable = (): string => 'モデル一覧を確認できません';

export const EngineResourcesPanel__model_manager_device_buffers = (): string => 'モデル管理用デバイスバッファ';

export const EngineResourcesPanel__model_projector = (): string => 'モデルの投影器';

export const EngineResourcesPanel__model_webgpu_buffers = (): string => 'モデルの WebGPU バッファ';

export const EngineResourcesPanel__model_weights = (): string => 'モデルの重み';

export const EngineResourcesPanel__no_loaded_models = (): string => '読み込み済みのモデルはありません';

export const EngineResourcesPanel__nothing_loaded = (): string => "未読み込み";

export const EngineResourcesPanel__other_loaded_models = ({ count }: { count: number }): string => `ほかの読み込み済みモデル ${count} 件`;

export const EngineResourcesPanel__partial_memory_capacity = ({ capacity }: { capacity: string }): string => `${capacity}（計測分）`;

export const EngineResourcesPanel__processing = (): string => "処理中";

export const EngineResourcesPanel__refresh_information = (): string => '情報を更新';

export const EngineResourcesPanel__release = (): string => "解放";

export const EngineResourcesPanel__release_all = (): string => "すべて解放";

export const EngineResourcesPanel__releasing = (): string => "解放中…";

export const EngineResourcesPanel__resources_loaded = (): string => "読み込み済み";

export const EngineResourcesPanel__shared_and_dedicated_workers = (): string => "共有・専用 Worker";

export const EngineResourcesPanel__shared_worker = (): string => "共有 Worker";

export const EngineResourcesPanel__speech_recognition_model = (): string => '音声認識モデル';

export const EngineResourcesPanel__stop_and_release = (): string => "停止して解放";

export const EngineResourcesPanel__stop_and_release_all = (): string => "停止してすべて解放";

export const EngineResourcesPanel__stop_inference_and_release = (): string => "推論を停止して解放";

export const EngineResourcesPanel__stop_inference_and_release_all = (): string => "推論を停止してすべて解放";

export const EngineResourcesPanel__unavailable = (): string => "利用不可";

export const EngineResourcesPanel__voice_conversation_model = (): string => '音声対話モデル';

export const EngineResourcesPanel__wasm_bar_scale = ({ capacity }: { capacity: string }): string => `Wasm バーの目盛り 0–${capacity}`;

export const EngineResourcesPanel__wasm_linear_memory = (): string => "Wasm 線形メモリ";

export const EngineResourcesPanel__webgpu_buffer_capacity_note = (): string => 'WebGPU の値は計測対象のバッファ容量です。実際に解放される物理メモリの容量は異なる場合があります。';

export const EngineResourcesPanel__webgpu_buffers_to_release = ({ capacity }: { capacity: string }): string => `解放対象の WebGPU バッファ · ${capacity}`;

export const EngineResourcesPanel__webgpu_measurement_unsupported = (): string => 'WebGPU の計測に未対応';

export const EngineResourcesPanel__webgpu_not_in_use = (): string => 'WebGPU 未使用';

export const ExperimentalFeatureRow__details = (): string => '詳細';

export const ExperimentalFeatureRow__details_for = ({ title }: { title: string }): string => `${title}の詳細`;

export const ExperimentalFeatureRow__disabled = (): string => '無効';

export const ExperimentalFeatureRow__enabled = (): string => '有効';

export const FeatureFlagsSettings__cancel = (): string => 'キャンセル';

export const FeatureFlagsSettings__disable_fake_lm = (): string => 'Fake LM デバッグモードを無効にする';

export const FeatureFlagsSettings__disable_folders = (): string => 'フォルダを無効にする';

export const FeatureFlagsSettings__disable_move_chat_on_send = (): string => '送信時のチャット移動を無効にする';

export const FeatureFlagsSettings__disable_shell = (): string => 'ブラウザ内シェルを無効にする';

export const FeatureFlagsSettings__disable_tool_config_persistence = (): string => 'ツール設定の永続化を無効にする';

export const FeatureFlagsSettings__enable = (): string => '有効にする';

export const FeatureFlagsSettings__enable_experimental_feature = (): string => '実験的機能を有効にしますか？';

export const FeatureFlagsSettings__enable_fake_lm = (): string => 'Fake LM デバッグモードを有効にする';

export const FeatureFlagsSettings__enable_folders = (): string => 'フォルダを有効にする';

export const FeatureFlagsSettings__enable_move_chat_on_send = (): string => '送信時のチャット移動を有効にする';

export const FeatureFlagsSettings__enable_shell = (): string => 'ブラウザ内シェルを有効にする';

export const FeatureFlagsSettings__enable_tool_config_persistence = (): string => 'ツール設定の永続化を有効にする';

export const FeatureFlagsSettings__experimental_feature_warning = (): string => 'この機能は実験的です。今後の更新で互換性のない変更が加わり、このフラグで作成されたデータや動作との互換性が失われる場合があります。';

export const FeatureFlagsSettings__fake_lm_debug_mode = (): string => 'Fake LM デバッグモード';

export const FeatureFlagsSettings__features_may_change = (): string => '実験的機能は今後のバージョンで変更または削除される場合があります。有効にする前に詳細を確認してください。';

export const FeatureFlagsSettings__folders = (): string => 'フォルダ';

export const FeatureFlagsSettings__folders_disabled_details = (): string => 'このブラウザプロファイルでは無効です。有効にするとフォルダタブが戻り、保存済みフォルダへ再びアクセスできます。';

export const FeatureFlagsSettings__folders_enabled_details = (): string => 'このブラウザプロファイルでは有効です。保存済みフォルダデータを変更せず、フォルダタブだけを非表示にできます。';

export const FeatureFlagsSettings__generation_speed = (): string => "生成速度";

export const FeatureFlagsSettings__hosted_build_only = (): string => 'hosted ビルド専用です。standalone ビルドには Fake LM が含まれません。';

export const FeatureFlagsSettings__move_chat_disabled_details = (): string => 'デフォルトでは無効です。長いチャット一覧で会話を見つけにくい場合に有効にしてください。';

export const FeatureFlagsSettings__move_chat_enabled_details = (): string => 'メッセージ送信時、チャットをグループの先頭へ移動します。トップレベルのチャットはチャットグループの直下へ移動します。';
