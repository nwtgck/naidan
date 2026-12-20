export const NotFoundPage__returning_to_home = (): string => "トップへ移動しています…";

export const OllamaManagementView__ollama_runtime = (): string => 'Ollama ランタイム';

export const OllamaManagementView__view_and_unload_models_currently_held_in_memory_by_this_ollama_server = (): string => 'この Ollama サーバーがメモリに保持しているモデルを確認し、アンロードできます。';

export const OllamaPsView__checking = (): string => '確認中…';

export const OllamaPsView__context_length = ({ length }: { length: string }): string => `コンテキスト ${length}`;

export const OllamaPsView__could_not_load_running_models = (): string => '実行中のモデルを読み込めませんでした。';

export const OllamaPsView__digest = (): string => 'ダイジェスト';

export const OllamaPsView__enter_an_ollama_endpoint_url_to_view_running_models = (): string => '実行中のモデルを表示するには Ollama エンドポイント URL を入力してください。';

export const OllamaPsView__expires_at = ({ dateTime }: { dateTime: string }): string => `${dateTime} に期限切れ`;

export const OllamaPsView__expires_in_minutes = ({ minutes }: { minutes: number }): string => `${minutes} 分後に期限切れ`;

export const OllamaPsView__expires_soon = (): string => 'まもなく期限切れ';

export const OllamaPsView__families = (): string => 'ファミリー';

export const OllamaPsView__family = (): string => 'ファミリー';

export const OllamaPsView__format = (): string => '形式';

export const OllamaPsView__kept_indefinitely = (): string => '無期限に保持';

export const OllamaPsView__loaded_count = ({ count }: { count: number }): string => `${count} 件をロード済み`;

export const OllamaPsView__loaded_models = (): string => '読み込み済みモデル';

export const OllamaPsView__loaded_models_remain_available_until_their_keep_alive_period_expires = (): string => 'ロード済みモデルは keep-alive 期間が終了するまで利用できます。';

export const OllamaPsView__loading_models = (): string => 'モデルを読み込み中…';

export const OllamaPsView__memory_size = ({ size }: { size: string }): string => `メモリ ${size}`;

export const OllamaPsView__model = (): string => 'モデル';

export const OllamaPsView__model_details = (): string => 'モデルの詳細';

export const OllamaPsView__model_details_aria = ({ modelName }: { modelName: string }): string => `${modelName} の詳細`;

export const OllamaPsView__model_unload_requested = ({ modelName }: { modelName: string }): string => `${modelName} のアンロードを要求しました`;

export const OllamaPsView__model_unloaded = ({ modelName }: { modelName: string }): string => `${modelName} をアンロードしました`;

export const OllamaPsView__models_appear_here_after_ollama_loads_them_for_a_request = (): string => 'Ollama がリクエストのためにモデルをロードすると、ここに表示されます。';

export const OllamaPsView__models_currently_using_system_or_video_memory = (): string => '現在システムメモリまたはビデオメモリを使用しているモデルです。';

export const OllamaPsView__no_models_are_currently_loaded = (): string => '現在ロードされているモデルはありません。';

export const OllamaPsView__not_checked = (): string => '未確認';

export const OllamaPsView__parent_model = (): string => '親モデル';

export const OllamaPsView__refresh = (): string => '更新';

export const OllamaPsView__refresh_to_check_this_ollama_server = (): string => 'この Ollama サーバーを確認するには更新してください。';

export const OllamaPsView__refreshing = (): string => '更新中…';

export const OllamaPsView__running_models = (): string => '実行中のモデル';

export const OllamaPsView__running_ollama_models = (): string => '実行中の Ollama モデル';

export const OllamaPsView__try_again = (): string => '再試行';

export const OllamaPsView__unavailable = (): string => '利用不可';

export const OllamaPsView__unload = (): string => 'アンロード';

export const OllamaPsView__unload_requested = (): string => 'アンロードを要求しました';

export const OllamaPsView__unload_requested_ollama_may_keep_showing_this_model_until_active_requests_finish_refresh_to_check_again = (): string => 'アンロードを要求しました。実行中のリクエストが完了するまで Ollama にモデルが表示され続ける場合があります。更新して再確認してください。';

export const OllamaPsView__unloading = (): string => 'アンロード中…';

export const OllamaPsView__vram_size = ({ size }: { size: string }): string => `VRAM ${size}`;

export const OnBoardingModalV2LocalModelInput__could_not_open_local_model_files = (): string => '手元のモデルファイルを開けませんでした。';

export const OnBoardingModalV2LocalModelInput__load_model = (): string => 'モデルを読み込む';

export const OnBoardingModalV2ModelSources__download_a_model = (): string => "モデルをダウンロードする";

export const OnBoardingModalV2ModelSources__download_and_run_models_in_these_naidan_sites = (): string => "以下のNaidanでは、モデルのダウンロードから実行までアプリ内で進められます。";

export const OnBoardingModalV2ModelSources__download_and_use_in_naidan = (): string => "Naidan内でダウンロードして使う";

export const OnBoardingModalV2ModelSources__download_from_hugging_face = (): string => "Hugging Faceからダウンロード";

export const OnBoardingModalV2ModelSources__enter_a_valid_parameter_range = (): string => "パラメータ数の範囲を確認してください。";

export const OnBoardingModalV2ModelSources__find_models_on_hugging_face = (): string => "Hugging Faceでモデルを見つける";

export const OnBoardingModalV2ModelSources__find_models_with_a_parameter_range_on_hugging_face = ({ minimum, maximum }: { minimum: string, maximum: string }): string => `Hugging Faceで${minimum}〜${maximum}Bのモデルを見つける`;

export const OnBoardingModalV2ModelSources__find_models_with_at_least_billion_parameters_on_hugging_face = ({ count }: { count: string }): string => `Hugging Faceで${count}B以上のモデルを見つける`;

export const OnBoardingModalV2ModelSources__find_models_with_up_to_billion_parameters_on_hugging_face = ({ count }: { count: string }): string => `Hugging Faceで${count}B以下のモデルを見つける`;

export const OnBoardingModalV2ModelSources__load_the_downloaded_gguf_files_here = (): string => 'Naidan外でダウンロードしたGGUFファイルを上の領域に読み込めます。';

export const OnBoardingModalV2__could_not_open_connection_settings = (): string => "接続先の設定を開けませんでした。もう一度お試しください。";

export const OnBoardingModalV2__could_not_open_model_files_view = (): string => "モデルファイルの画面を開けませんでした。もう一度お試しください。";

export const OnBoardingModalV2__download_and_run_in_naidan = (): string => "ダウンロードから実行までNaidan内で進められます。";

export const OnBoardingModalV2__model_files = (): string => "手元のモデル";

export const OnBoardingModalV2__model_source = (): string => "モデルの選び方";

export const OnBoardingModalV2__try_a_model = (): string => "選んで試す";

export const OnBoardingModalV2__use_downloaded_model_files = (): string => "ダウンロード済みのモデルファイルを使う";

export const OnboardingModal__add_header = (): string => 'ヘッダーを追加';

export const OnboardingModal__back = (): string => '戻る';

export const OnboardingModal__cancel = (): string => 'キャンセル';

export const OnboardingModal__check_connection = (): string => '接続を確認';

export const OnboardingModal__connecting = (): string => '接続中…';

export const OnboardingModal__connection_attempt_cancelled = (): string => '接続をキャンセルしました。';

export const OnboardingModal__custom_http_headers = (): string => 'カスタム HTTP ヘッダー';

export const OnboardingModal__default_model = (): string => 'デフォルトモデル';

export const OnboardingModal__do_not_have_a_server = (): string => 'まだサーバーがありませんか？';

export const OnboardingModal__endpoint_configuration = (): string => 'エンドポイント設定';

export const OnboardingModal__enter_existing_server_url = (): string => '※ Ollama または llama-server をすでに実行している場合は、左側に URL を入力してください。';

export const OnboardingModal__enter_valid_url = (): string => '有効なURLを入力してください（例: localhost:11434）';

export const OnboardingModal__experimental = (): string => '実験的';

export const OnboardingModal__failed_to_connect = (): string => 'エンドポイントに接続できませんでした。';

export const OnboardingModal__failed_to_save_settings = (): string => '設定を保存できませんでした。';

export const OnboardingModal__get_started = (): string => '始める';

export const OnboardingModal__help_and_guide = (): string => 'ヘルプとガイド';

export const OnboardingModal__in_browser_ai = (): string => 'ブラウザ内AI';

export const OnboardingModal__llama_cpp_browser = (): string => "llama.cpp";

export const OnboardingModal__name = (): string => '名前';

export const OnboardingModal__ollama = (): string => 'Ollama';

export const OnboardingModal__openai_compatible = (): string => 'OpenAI 互換';

export const OnboardingModal__quick_presets = (): string => 'クイックプリセット';

export const OnboardingModal__run_models_in_browser = (): string => 'Transformers.jsを使ってブラウザ内でモデルをローカル実行します。サーバーは不要です。';

export const OnboardingModal__select_a_model = (): string => 'モデルを選択';

export const OnboardingModal__settings_can_be_changed_later = (): string => 'これらの設定は後から設定メニューで変更できます。';

export const OnboardingModal__settings_saved_for_local_inference = (): string => 'ローカル推論用の設定として保存されます。';

export const OnboardingModal__setup_endpoint = (): string => 'エンドポイントを設定';

export const OnboardingModal__setup_endpoint_description = (): string => 'チャットを始めるには、ローカルまたはリモートの LM エンドポイントを設定します。';

export const OnboardingModal__successfully_connected = (): string => '接続に成功しました！';

export const OnboardingModal__transformers_js = (): string => 'Transformers.js';

export const OnboardingModal__value = (): string => '値';

export const OpenSourceLicenseFilter__clear_search = (): string => '検索欄をクリア';

export const OpenSourceLicenseFilter__filter_by_name = (): string => '名前などで絞り込み';

export const OpenSourceLicenseFilter__filter_licenses = (): string => 'ライセンスを絞り込む';

export const OpenSourceLicenses__matching_packages = ({ count, total }: { count: number; total: number }): string => `${total}件中${count}件`;

export const OpenSourceLicenses__no_matching_packages = (): string => '一致するパッケージはありません。';

export const PWAManager__app_ready_to_work_offline = (): string => 'オフラインで使用する準備ができました';

export const PWAManager__reopen_to_use_offline = (): string => "オフライン用ファイルの準備ができました。アプリを開き直すとオフラインで使用できます。";

export const PWAUpdateNotification__applying_update = (): string => '更新を適用中…';

export const PWAUpdateNotification__preparing_update = (): string => '更新が見つかりました・準備中…';

export const PWAUpdateNotification__reload_to_update = (): string => 'Naidan の全タブを再読み込みして更新';

export const PWAUpdateNotification__temporary_online_update = (): string => "ネットワーク経由で新版に切り替えます。一時的にオフラインで使えなくなる場合があります。";

export const PromptApiPreparationProgress__downloading_browser_provided_model = (): string => 'ブラウザ提供モデルをダウンロードしています…';

export const PromptApiPreparationProgress__downloading_browser_provided_model_progress = ({ progress }: { progress: number }): string => `ブラウザ提供モデルをダウンロードしています: ${progress}%`;

export const PromptApiPreparationProgress__preparing_browser_provided_model = (): string => 'ブラウザ提供モデルを準備しています…';

export const PromptApiStatus__browser_provided_language_models_are_not_available_in_this_browser = (): string => 'このブラウザではブラウザ提供の言語モデルを利用できません。';

export const PromptApiStatus__browser_provided_model_is_not_available_on_this_device = (): string => 'この端末ではブラウザ提供モデルを利用できません。';

export const PromptApiStatus__browser_provided_model_is_ready = (): string => 'ブラウザ提供モデルを利用できます。';

export const PromptApiStatus__browser_reported_model_unavailable = (): string => 'このブラウザはLanguageModel APIに対応していますが、現在は言語モデルを提供できません。ブラウザから正確な理由は報告されません。';

export const PromptApiStatus__browser_returned_an_error_while_checking_availability = (): string => 'モデルを利用できるか確認している間に、ブラウザからエラーが返されました。';

export const PromptApiStatus__browser_returned_an_error_while_preparing_model = (): string => 'モデルをダウンロードまたは準備している間に、ブラウザからエラーが返されました。';

export const PromptApiStatus__checking_browser_provided_language_model_availability = (): string => 'ブラウザ提供の言語モデルを確認しています…';

export const PromptApiStatus__chrome_148_or_later_desktop = (): string => 'Google Chrome 148以降（デスクトップ）';

export const PromptApiStatus__chrome_gpu_with_4_gb_vram_or_less = (): string => 'GPUのVRAMが4 GB以下です。';

export const PromptApiStatus__common_reasons_include = (): string => 'よくある原因:';

export const PromptApiStatus__could_not_check_browser_provided_model_availability = (): string => 'ブラウザ提供モデルの利用可否を確認できませんでした。';

export const PromptApiStatus__edge_canary_or_dev_138_or_later_with_prompt_api_flag = (): string => 'Microsoft Edge CanaryまたはDev 138.0.3309.2以降（Prompt APIの試験的フラグを有効化）';

export const PromptApiStatus__edge_gpu_with_less_than_5_5_gb_vram_for_phi_4_mini = (): string => '既定のPhi-4-miniモデルを使用する場合、GPUのVRAMが5.5 GB未満です。';

export const PromptApiStatus__if_unavailable_in_a_supported_browser = (): string => '対応ブラウザでも利用できない場合';

export const PromptApiStatus__language_model_api_was_not_detected = (): string => 'このブラウザではLanguageModel APIを確認できませんでした。';

export const PromptApiStatus__less_than_16_gb_ram_or_fewer_than_4_cpu_cores_for_cpu_inference = (): string => 'CPU推論を使用する場合、RAMが16 GB未満またはCPUコアが4個未満です。';

export const PromptApiStatus__less_than_required_free_space_on_browser_profile_volume = ({ browser, gigabytes }: { browser: string; gigabytes: number }): string => `${browser}プロファイルがあるボリュームの空き容量が${gigabytes} GB未満です。`;

export const PromptApiStatus__metered_or_unavailable_network_during_initial_download = (): string => '初回ダウンロード時に従量制接続を使用しているか、ネットワークを利用できません。';

export const PromptApiStatus__model_download_may_require_an_unmetered_network = (): string => '現在のネットワーク接続ではモデルをダウンロードできない可能性があります。';

export const PromptApiStatus__model_download_may_require_more_free_space = (): string => 'モデルのダウンロードと保持に必要な空き容量が不足している可能性があります。';

export const PromptApiStatus__model_preparation_failed = (): string => 'ブラウザ提供モデルの準備に失敗しました。';

export const PromptApiStatus__operating_system_or_hardware_requirements_may_not_be_met = (): string => 'OSまたはハードウェア要件を満たしていない可能性があります。';

export const PromptApiStatus__prepare_browser_provided_model = (): string => 'ブラウザ提供モデルを準備';

export const PromptApiStatus__prompt_api_may_be_disabled_by_browser_settings_flags_or_policy = (): string => 'ブラウザ設定、試験的フラグ、または組織のポリシーでPrompt APIが無効になっている可能性があります。';

export const PromptApiStatus__required_edge_experimental_flags_are_not_enabled = (): string => '必要なEdgeの試験的フラグが有効になっていません。';

export const PromptApiStatus__supported_browsers = (): string => '以下のブラウザが対応しています。';

export const PromptApiStatus__supported_browsers_and_requirements = (): string => '対応ブラウザと要件';

export const PromptApiStatus__technical_details = (): string => '技術的な詳細';

export const PromptApiStatus__try_again = (): string => '再試行';

export const PromptApiStatus__unsupported_operating_system_or_device = (): string => '対応していないOSまたは端末です。';

export const PromptApiStatus__unsupported_operating_system_or_device_performance_class = (): string => '対応していないOSまたは端末パフォーマンスクラスです。';

export const ProviderProfilePreview__configuration_preview = (): string => '設定プレビュー';

export const ProviderProfilePreview__endpoint_url = (): string => 'エンドポイント URL';

export const ProviderProfilePreview__headers = (): string => 'ヘッダー';

export const ProviderProfilePreview__lm_params = (): string => 'LMパラメータ';

export const ProviderProfilePreview__none = (): string => 'なし';

export const ProviderProfilePreview__provider_and_model = (): string => 'プロバイダーとモデル';

export const ProviderProfilePreview__system_prompt = (): string => 'システムプロンプト';

export const ProviderProfilesTab__delete_profile = (): string => 'プロファイルを削除';

export const ProviderProfilesTab__go_to_connection_to_create_one = (): string => '接続設定で作成する';

export const ProviderProfilesTab__no_default_model = (): string => '既定のモデルなし';

export const ProviderProfilesTab__no_profiles_saved_yet = (): string => '保存済みのプロファイルはありません。';

export const ProviderProfilesTab__profile_was_deleted = ({ profileName }: { profileName: string }): string => (
  `プロファイル「${profileName}」を削除しました`
);

export const ProviderProfilesTab__provider_profiles = (): string => 'プロバイダープロファイル';

export const ProviderProfilesTab__rename_profile = (): string => 'プロファイル名を変更';

export const ProviderProfilesTab__save_and_switch_provider_configurations = (): string => '複数の AI プロバイダー設定を保存し、簡単に切り替えられます。';

export const ProviderProfilesTab__title_model = ({ modelId }: { modelId: string }): string => (
  `タイトル: ${modelId}`
);

export const ProviderProfilesTab__undo = (): string => '元に戻す';

export const ReasoningSettings__default = (): string => '既定';

export const ReasoningSettings__effort_levels_may_be_ignored_by_some_models = (): string => '※ 一部のモデルでは思考レベルが無視される場合があります。';

export const ReasoningSettings__high = (): string => '高';

export const ReasoningSettings__low = (): string => '低';

export const ReasoningSettings__med = (): string => '中';

export const ReasoningSettings__medium = (): string => '中';

export const ReasoningSettings__off = (): string => 'オフ';

export const ReasoningSettings__think = (): string => '思考';

export const RecentChatsModal__filter = (): string => '絞り込み';

export const RecentChatsModal__filter_recent_chats = (): string => '最近のチャットを絞り込む…';

export const RecentChatsModal__navigate = (): string => '移動';

export const RecentChatsModal__no_chats_match_filter = (): string => '条件に一致するチャットはありません。';

export const RecentChatsModal__no_recent_chats = (): string => '最近のチャットはありません。';

export const RecentChatsModal__off = (): string => 'オフ';

export const RecentChatsModal__on = (): string => 'オン';

export const RecentChatsModal__peek = (): string => '一時表示';

export const RecentChatsModal__preview = (): string => 'プレビュー';

export const RecentChatsModal__select = (): string => '選択';

export const RecipeExportModal__aa = (): string => 'Aa';

export const RecipeExportModal__add_rule = (): string => 'ルールを追加';

export const RecipeExportModal__append = (): string => '追加';

export const RecipeExportModal__clear = (): string => '消去';

export const RecipeExportModal__copied_to_clipboard = (): string => 'クリップボードにコピーしました！';

export const RecipeExportModal__copy_recipe_json = (): string => 'レシピ JSON をコピー';

export const RecipeExportModal__description = (): string => '説明';

export const RecipeExportModal__include_custom_instructions_in_the_recipe = (): string => 'レシピに含めるカスタム指示を入力...';

export const RecipeExportModal__invalid_regular_expression = (): string => '無効な正規表現';

export const RecipeExportModal__live_recipe_preview = (): string => 'レシピのライブプレビュー';

export const RecipeExportModal__model_matching_rules_regex = (): string => 'モデル照合ルール（正規表現）';

export const RecipeExportModal__no_matching_rules_recipe_will_use_the_default_model = (): string => '照合ルールはありません。レシピは既定のモデルを使用します。';

export const RecipeExportModal__override = (): string => '上書き';

export const RecipeExportModal__parent_prompt_cleared = (): string => '親プロンプトを消去済み';

export const RecipeExportModal__recipe_editor = (): string => 'レシピエディタ';

export const RecipeExportModal__recipe_name = (): string => 'レシピ名';

export const RecipeExportModal__recipe_system_prompt = (): string => 'レシピのシステムプロンプト';

export const RecipeExportModal__regex = (): string => '正規表現';

export const RecipeExportModal__temperature_top_p_and_other_lm_parameters_are_automatically_included_from_your_current_group_overrides = (): string => 'Temperature、Top-P などの LM パラメータは、現在のグループ上書きから自動的に含まれます。';

export const RecipeExportModal__this_recipe_will_explicitly_clear_any_inherited_system_instructions = (): string => 'このレシピは継承されたシステム指示を明示的に消去します。';

export const RecipeExportModal__toggle_case_sensitivity = (): string => '大文字と小文字の区別を切り替える';

export const RecipeExportModal__what_makes_this_recipe_special = (): string => 'このレシピの特徴を入力してください';

export const RecipeImportTab__chat_group_name = (): string => 'チャットグループ名';

export const RecipeImportTab__detected_recipes = ({ recipeCount }: { recipeCount: number }): string => (
  `検出したレシピ（${recipeCount}件）`
);

export const RecipeImportTab__import_chat_group_recipes = (): string => '事前定義されたチャットグループ設定（プロンプト、パラメータ、モデルルール）をJSONからインポートします。';

export const RecipeImportTab__import_selected = (): string => '選択項目をインポート';

export const RecipeImportTab__model_selection = (): string => 'モデル選択';
