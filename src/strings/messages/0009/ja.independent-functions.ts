export const LlamaCppBrowserErrorDetails__error_details = (): string => "エラーの詳細";

export const LlamaCppBrowserFirefoxWebGpuWarning__firefox_webgpu_can_slow_model_execution = (): string => 'Firefox の WebGPU では、既知の問題によりモデルの実行が大幅に遅くなることがあります。';

export const LlamaCppBrowserFirefoxWebGpuWarning__gpu_completion_timer_polling = (): string => 'タイマーによる定期的な確認が、GPU の処理完了通知を遅らせる問題。';

export const LlamaCppBrowserFirefoxWebGpuWarning__gpu_readback_latency_report = (): string => 'mapAsync() による GPU からの読み戻しが遅い問題の再現報告。';

export const LlamaCppBrowserFirefoxWebGpuWarning__mozilla_bug_reports_in_english = (): string => 'Mozilla のバグ報告（英語）';

export const LlamaCppBrowserFirefoxWebGpuWarning__recommend_chromium_for_faster_performance = (): string => (
  '高速な実行には、Chrome、Edge、Brave などの Chromium 系ブラウザを推奨します。'
);

export const LlamaCppBrowserFirefoxWebGpuWarning__technical_details = (): string => '技術的な詳細';

export const LlamaCppBrowserHuggingFaceManager__about_hours_and_minutes_remaining = ({ hours, minutes }: { hours: number, minutes: number }): string => `残り約${hours}時間${minutes}分`;

export const LlamaCppBrowserHuggingFaceManager__about_hours_remaining = ({ hours }: { hours: number }): string => `残り約${hours}時間`;

export const LlamaCppBrowserHuggingFaceManager__about_minutes_remaining = ({ minutes }: { minutes: number }): string => `残り約${minutes}分`;

export const LlamaCppBrowserHuggingFaceManager__about_seconds_remaining = ({ seconds }: { seconds: number }): string => `残り約${seconds}秒`;

export const LlamaCppBrowserHuggingFaceManager__another_download_already_exists = (): string => "このリポジトリには別のダウンロードが残っています。新しくダウンロードするには、先に「キャンセルして削除」を選んでください。";

export const LlamaCppBrowserHuggingFaceManager__cancel_and_delete = (): string => "キャンセルして削除";

export const LlamaCppBrowserHuggingFaceManager__check_model = (): string => "モデルを確認";

export const LlamaCppBrowserHuggingFaceManager__checking_model = (): string => "モデルを確認中";

export const LlamaCppBrowserHuggingFaceManager__choose_between_variants_in_download_details = (): string => "複数の候補があります。ダウンロードの詳細で選択してください。";

export const LlamaCppBrowserHuggingFaceManager__choose_companion_file = (): string => "追加ファイルを選択";

export const LlamaCppBrowserHuggingFaceManager__choose_model_files = (): string => "モデルファイルを選択";

export const LlamaCppBrowserHuggingFaceManager__companion_file = (): string => "追加ファイル";

export const LlamaCppBrowserHuggingFaceManager__copy_failed = (): string => "コピーできませんでした。URLを選択してコピーしてください。";

export const LlamaCppBrowserHuggingFaceManager__copy_url = (): string => "URLをコピー";

export const LlamaCppBrowserHuggingFaceManager__download = (): string => "ダウンロード";

export const LlamaCppBrowserHuggingFaceManager__download_companion_files_for_supported_models = (): string => "マルチモーダルモデルの追加ファイルを含めます。利用できる入力はモデルとアプリによって異なります。";

export const LlamaCppBrowserHuggingFaceManager__download_details = (): string => "ダウンロードの詳細";

export const LlamaCppBrowserHuggingFaceManager__download_failed_retry_or_resume = (): string => "操作に失敗しました。再試行するかダウンロードを再開してください。";

export const LlamaCppBrowserHuggingFaceManager__download_paused = (): string => "ダウンロード一時停止中";

export const LlamaCppBrowserHuggingFaceManager__downloaded = (): string => "ダウンロード済み";

export const LlamaCppBrowserHuggingFaceManager__downloading_model = (): string => "モデルをダウンロード中";

export const LlamaCppBrowserHuggingFaceManager__estimating_remaining_time = (): string => "残り時間を推定中…";

export const LlamaCppBrowserHuggingFaceManager__link_to_open_in_naidan = (): string => "Naidanで開くリンク";

export const LlamaCppBrowserHuggingFaceManager__model_files_already_exist = (): string => "このモデルの保存先には既にファイルがあります。ダウンロードし直す場合は、先に既存のモデルを削除してください。";

export const LlamaCppBrowserHuggingFaceManager__model_size = ({ size }: { size: string }): string => `本体 ${size}`;

export const LlamaCppBrowserHuggingFaceManager__model_size_choose_an_additional_file_to_see_the_total = (): string => "モデル本体の容量です。追加ファイルを選択すると合計を表示します。";

export const LlamaCppBrowserHuggingFaceManager__model_variant = (): string => "モデルの候補";

export const LlamaCppBrowserHuggingFaceManager__multimodal_quantization = (): string => "マルチモーダル用の量子化";

export const LlamaCppBrowserHuggingFaceManager__multimodal_support = (): string => "マルチモーダル対応";

export const LlamaCppBrowserHuggingFaceManager__no_companion_files_available = (): string => "このリポジトリにはマルチモーダル用の追加ファイルがありません。";

export const LlamaCppBrowserHuggingFaceManager__no_complete_gguf_models_found = (): string => "完全な GGUF モデルが見つかりません";

export const LlamaCppBrowserHuggingFaceManager__pause = (): string => "一時停止";

export const LlamaCppBrowserHuggingFaceManager__performing_final_checks = (): string => "最終確認中…";

export const LlamaCppBrowserHuggingFaceManager__quantization = (): string => "量子化";

export const LlamaCppBrowserHuggingFaceManager__requested_variant_needs_selection = (): string => "指定されたバリエーションを特定できませんでした。モデルのバリエーションを選択してください。";

export const LlamaCppBrowserHuggingFaceManager__resume = (): string => "再開";

export const LlamaCppBrowserHuggingFaceManager__shared_multimodal_file_conflict = (): string => "異なるマルチモーダル用ファイルが既にあります。既存のファイルを使用するか、削除してから別のファイルを選んでください。";

export const LlamaCppBrowserHuggingFaceManager__total_download_size = (): string => "ダウンロードの合計サイズ";

export const LlamaCppBrowserHuggingFaceManager__unspecified_quantization = (): string => "量子化方式不明";

export const LlamaCppBrowserHuggingFaceManager__url_copied = (): string => "URLをコピーしました。";

export const LlamaCppBrowserHuggingFaceSearch__architecture = (): string => "アーキテクチャ";

export const LlamaCppBrowserHuggingFaceSearch__check_model = (): string => "モデルを確認";

export const LlamaCppBrowserHuggingFaceSearch__choose = (): string => "選ぶ";

export const LlamaCppBrowserHuggingFaceSearch__could_not_load_more_models_try_again = (): string => "追加のモデルを取得できませんでした。もう一度お試しください。";

export const LlamaCppBrowserHuggingFaceSearch__could_not_search_models_try_again = (): string => "モデルを検索できませんでした。もう一度お試しください。";

export const LlamaCppBrowserHuggingFaceSearch__downloads = (): string => "ダウンロード数";

export const LlamaCppBrowserHuggingFaceSearch__enter_a_valid_parameter_range = (): string => "0以上の数値で、最小値が最大値以下になるように入力してください。";

export const LlamaCppBrowserHuggingFaceSearch__filters = (): string => "検索フィルター";

export const LlamaCppBrowserHuggingFaceSearch__find_or_open_models_on_hugging_face = (): string => "Hugging Faceのモデルを検索・指定";

export const LlamaCppBrowserHuggingFaceSearch__likes = (): string => "いいね数";

export const LlamaCppBrowserHuggingFaceSearch__loading_more_models = (): string => "追加のモデルを取得中…";

export const LlamaCppBrowserHuggingFaceSearch__new_results_start_here = (): string => "ここから追加した結果";

export const LlamaCppBrowserHuggingFaceSearch__no_models_found = (): string => "モデルが見つかりませんでした。";

export const LlamaCppBrowserHuggingFaceSearch__open_repository_on_hugging_face = ({ repository }: { repository: string }): string => `${repository}をHugging Faceで開く`;

export const LlamaCppBrowserHuggingFaceSearch__parameters = (): string => "パラメータ数";

export const LlamaCppBrowserHuggingFaceSearch__results_for = ({ query }: { query: string }): string => `「${query}」の検索結果`;

export const LlamaCppBrowserHuggingFaceSearch__search = (): string => "検索";

export const LlamaCppBrowserHuggingFaceSearch__search_by_model_name_or_paste_a_url = (): string => "モデル名で検索、またはURLを貼り付け";

export const LlamaCppBrowserHuggingFaceSearch__searching_models = (): string => "モデルを検索中…";

export const LlamaCppBrowserHuggingFaceSearch__select_a_repository_to_check_model_files = (): string => "リポジトリを選択すると、モデルファイルを確認できます。";

export const LlamaCppBrowserHuggingFaceSearch__show_more = (): string => "さらに表示";

export const LlamaCppBrowserHuggingFaceSearch__show_trending_models = (): string => "トレンドを表示";

export const LlamaCppBrowserHuggingFaceSearch__task = (): string => "タスク";

export const LlamaCppBrowserHuggingFaceSearch__updated = ({ time }: { time: string }): string => `${time}更新`;

export const LlamaCppBrowserImportedModelRow__details = (): string => "詳細";

export const LlamaCppBrowserImportedModelRow__file = (): string => "ファイル";

export const LlamaCppBrowserImportedModelRow__folder = (): string => "フォルダ";

export const LlamaCppBrowserImportedModelRow__model_id = (): string => 'モデル ID';

export const LlamaCppBrowserImportedModelRow__remove_temporary_model = (): string => "一時モデルの登録を解除";

export const LlamaCppBrowserImportedModelRow__repository = (): string => "リポジトリ";

export const LlamaCppBrowserImportedModelRow__temporary = (): string => "一時利用";

export const LlamaCppBrowserLocalFileRecovery__choose_the_added_model_from_the_model_list = (): string => 'ファイルの追加やフォルダのリンク後、モデル一覧から使うモデルを選んでください。';

export const LlamaCppBrowserLocalFileRecovery__could_not_open_local_model_files = (): string => '手元のモデルファイルを開けませんでした。';

export const LlamaCppBrowserLocalFileRecovery__use_downloaded_gguf_files_or_link_a_model_folder = (): string => 'ダウンロード済みのGGUFファイルを読み込むか、モデルのフォルダをリンクできます。';

export const LlamaCppBrowserLocalFileRecovery__use_local_model_files = (): string => '手元のモデルファイルを使う';

export const LlamaCppBrowserLocalFiles__copy_model_files_into_the_browser = (): string => "モデルファイルをブラウザ内にコピー";

export const LlamaCppBrowserLocalFiles__no_gguf_files = (): string => "追加できる GGUF が見つかりませんでした。";

export const LlamaCppBrowserLocalFiles__save_in_browser = (): string => "追加したファイルをブラウザに保存します。";

export const LlamaCppBrowserLocalFiles__start_now_and_save_in_background = (): string => "元のファイルから使い始めながら、ブラウザ内にコピーを作成します。";

export const LlamaCppBrowserLocalFiles__start_without_copying_and_save_later = (): string => "コピーせずに使い始め、後からブラウザ内に保存できます。";

export const LlamaCppBrowserLocalFiles__use_until_page_closes = (): string => "このページを開いている間、追加したファイルを使えます。";

export const LlamaCppBrowserMemorySettings__applies_when_a_model_loads = (): string => 'モデルの読み込み時に適用されます。効果はモデルと端末によって異なります。すぐに適用するには、モデルを解放して読み込み直してください。';

export const LlamaCppBrowserMemorySettings__balanced = (): string => 'バランス';

export const LlamaCppBrowserMemorySettings__could_not_save_memory_preference = (): string => 'モデルのメモリ使用方針を保存できませんでした。';

export const LlamaCppBrowserMemorySettings__memory_saving = (): string => '省メモリ';

export const LlamaCppBrowserMemorySettings__model_memory_preference = (): string => 'モデルのメモリ使用方針';

export const LlamaCppBrowserMemorySettings__speed_priority = (): string => '速度優先';

export const LlamaCppBrowserModelAction__create_a_chat_close_settings_and_open_it = (): string => "チャットも1つ作成し、設定を閉じてそのチャットへ移動します。";

export const LlamaCppBrowserModelAction__create_chat_group = (): string => "チャットグループを作成";

export const LlamaCppBrowserModelAction__model_actions = (): string => "モデルの操作";

export const LlamaCppBrowserModelAction__set_this_model_as_the_global_default = (): string => "このモデルをグローバルのデフォルトに設定します。";

export const LlamaCppBrowserModelLaunchEntry__check_the_model_link = (): string => "モデルリンクを確認";

export const LlamaCppBrowserModelLaunchEntry__enter_owner_model_or_a_model_page_url = (): string => "owner/model またはモデルページのURLを入力";

export const LlamaCppBrowserModelLaunchEntry__repository_or_hugging_face_model_url = (): string => "リポジトリまたは Hugging Face のモデルURL";

export const LlamaCppBrowserModelLaunchPrivacy__browser_not_cloud_or_native_server = (): string => "ネイティブアプリのインストールや、ローカル推論サーバーの起動は必要ありません。";

export const LlamaCppBrowserModelLaunchPrivacy__inference_in_this_browser = (): string => "クラウドではなく、このブラウザ内で推論します。";

export const LlamaCppBrowserModelLaunchPrivacy__model_files_are_downloaded = (): string => "モデルファイルは、この端末のブラウザ内に保存されます。ダウンロード時には通信します。";

export const LlamaCppBrowserModelLaunchPrivacy__model_files_from_hugging_face = (): string => "モデルはHugging Faceから取得";

export const LlamaCppBrowserModelLaunchPrivacy__no_apps_or_servers = (): string => "アプリのインストールもサーバーも不要";

export const LlamaCppBrowserModelLaunchPrivacy__runs_on_your_device = (): string => "あなたの端末で、ブラウザの中で実行";

export const LlamaCppBrowserModelLaunchPrivacy__tools_and_other_connections = (): string => "この説明はこのモデルの推論に関するものです。ツールや別の接続先では通信が発生する場合があります。";

export const LlamaCppBrowserModelLaunch__chat_settings_changed = (): string => "このチャットの設定が変更されています。モデルリンクで上書きはしません。";

export const LlamaCppBrowserModelLaunch__checking_model = (): string => "モデルを確認中…";

export const LlamaCppBrowserModelLaunch__companion_needs_selection = (): string => "補助ファイルの選択が必要です。設定画面でファイルを確認してください。";

export const LlamaCppBrowserModelLaunch__could_not_prepare_model = (): string => "モデルを準備できませんでした。再試行するか、設定画面でファイルを確認してください。";

export const LlamaCppBrowserModelLaunch__global_defaults_not_saved = (): string => "このチャットグループで会話できますが、グローバルのデフォルト設定を保存できませんでした。";

export const LlamaCppBrowserModelLaunch__initializing_runtime_and_context = ({ stage }: { stage: 'runtime' | 'model-files' | 'projector' | 'context' | 'context-retry' | 'context-check' | 'lookahead' | undefined }): string => {
  switch (stage) {
  case 'runtime': return "実行環境を準備中…";
  case 'model-files': return "モデルファイルを開いています…";
  case 'projector': return "補助モデルを読み込み中…";
  case 'context': return "推論コンテキストを初期化中…";
  case 'context-retry': return "コンテキストの初期化を再試行中…";
  case 'context-check': return "コンテキストのキャッシュを確認中…";
  case 'lookahead': return "先読みを準備中…";
  case undefined: return "実行環境・モデルのコンテキストを初期化中…";
  }
};

export const LlamaCppBrowserModelLaunch__loading_model = (): string => "モデルをロード中…";

export const LlamaCppBrowserModelLaunch__loading_model_weights = (): string => "モデルの重みを読み込み中";

export const LlamaCppBrowserModelLaunch__model_link_could_not_be_opened = (): string => "モデルリンクを開けませんでした。リポジトリと量子化の指定を確認して、再試行してください。";

export const LlamaCppBrowserModelLaunch__model_not_ready = (): string => "リンクで指定されたモデルの準備ができていません。送信前にファイルをダウンロードするか、修復してください。";

export const LlamaCppBrowserModelLaunch__no_installation_or_environment_setup = (): string => "インストールも、環境設定も不要。";

export const LlamaCppBrowserModelLaunch__quantization = (): string => "量子化";

export const LlamaCppBrowserModelLaunch__ready_when_you_are = (): string => "チャットの準備ができました。";

export const LlamaCppBrowserModelLaunch__refresh_choices = (): string => "量子化の候補を確認";

export const LlamaCppBrowserModelLaunch__retry = (): string => "再試行";

export const LlamaCppBrowserModelLaunch__runs_privately_in_your_browser = (): string => "ブラウザの中で、プライベートに";

export const LlamaCppBrowserModelLaunch__unavailable_here = (): string => "この環境では実行できません。設定画面で詳細を確認してください。";

export const LlamaCppBrowserModelLaunch__variant_not_found = (): string => "指定した量子化が見つからないか、候補を一つに特定できません。別のモデルは選択していません。";

export const LlamaCppBrowserModelLibrary__could_not_create_or_open_chat_group = (): string => "チャットグループを作成または開けませんでした。もう一度お試しください。";

export const LlamaCppBrowserModelLibrary__dismiss_just_added_models = (): string => 'この表示を閉じる';

export const LlamaCppBrowserModelLibrary__just_added_models = (): string => '今追加したモデル';

export const LlamaCppBrowserModelLibrary__search_models = (): string => 'モデルを検索';

export const LlamaCppBrowserModelParameterFilter__at_least = (): string => "以上";

export const LlamaCppBrowserModelParameterFilter__at_least_parameters = ({ count }: { count: string }): string => `${count}B以上`;

export const LlamaCppBrowserModelParameterFilter__at_most = (): string => "以下";

export const LlamaCppBrowserModelParameterFilter__maximum_parameters_in_billions = (): string => "最大パラメータ数（B）";

export const LlamaCppBrowserModelParameterFilter__minimum_parameters_in_billions = (): string => "最小パラメータ数（B）";

export const LlamaCppBrowserModelParameterFilter__no_maximum = (): string => "上限なし";

export const LlamaCppBrowserModelParameterFilter__no_minimum = (): string => "下限なし";

export const LlamaCppBrowserModelParameterFilter__no_parameter_limit = (): string => "指定なし";

export const LlamaCppBrowserModelParameterFilter__parameter_count_in_billions = (): string => "パラメータ数（B）";

export const LlamaCppBrowserModelParameterFilter__parameters_between = ({ minimum, maximum }: { minimum: string, maximum: string }): string => `${minimum}〜${maximum}B`;

export const LlamaCppBrowserModelParameterFilter__up_to_parameters = ({ count }: { count: string }): string => `${count}B以下`;

export const LlamaCppBrowserNgramTableSelect__ngram_table = (): string => 'n-gram テーブル';

export const LlamaCppBrowserQuantizationPicker__could_not_fetch_options = (): string => "候補を取得できませんでした。もう一度お試しください。";

export const LlamaCppBrowserQuantizationPicker__fetch_options = (): string => "候補を取得";

export const LlamaCppBrowserQuantizationPicker__fetching_options = (): string => "候補を取得しています…";

export const LlamaCppBrowserRepositoryLayout__confirm_folder_layout = (): string => "フォルダの構成を確認";

export const LlamaCppBrowserRepositoryLayout__keep_models_and_companion_files_in_the_same_repository = (): string => "モデルと付属ファイルは、同じリポジトリ内のものだけを組み合わせます。";

export const LlamaCppBrowserRepositoryLayout__open_each_child_folder_as_a_repository = (): string => "直下のフォルダごとに開く";

export const LlamaCppBrowserRepositoryLayout__open_repositories_inside_owner_folders = (): string => "所有者フォルダ内のリポジトリごとに開く";

export const LlamaCppBrowserRepositoryLayout__open_this_folder_as_one_repository = (): string => "このフォルダを1つのリポジトリとして開く";

export const LlamaCppBrowserRepositoryPicker__back_to_search = (): string => "検索に戻る";

export const LlamaCppBrowserRepositoryPicker__back_to_suggestions = (): string => "候補に戻る";

export const LlamaCppBrowserRepositoryPicker__companion_files = (): string => "画像・音声用の補助ファイル";

export const LlamaCppBrowserRepositoryPicker__could_not_check_repository = (): string => "リポジトリを確認できませんでした。";

export const LlamaCppBrowserRepositoryPicker__download_companion_files = (): string => "補助ファイルもダウンロード";

export const LlamaCppBrowserRepositoryPicker__fetching_configuration = (): string => "モデル構成を取得中…";

export const LlamaCppBrowserRepositoryPicker__saved = (): string => "取得済み";

export const LlamaCppBrowserRepositoryPicker__this_model_will_be_saved_in_your_browser = (): string => "このモデルを取得して、ブラウザ内に保存します。";

export const LlamaCppBrowserRepositoryPreview__not_estimated = (): string => '未算定';

export const LlamaCppBrowserRuntimeSettings__automatic_bf16_storage = (): string => '自動';

export const LlamaCppBrowserRuntimeSettings__context_size_applies_to_all_chats = (): string => "すべてのllama.cppチャットで、次の生成から適用されます。大きくするとメモリ使用量が増えます。モデルやメモリの制約により、実際のサイズが小さくなる場合があります。";

export const LlamaCppBrowserRuntimeSettings__context_size_tokens = (): string => "コンテキストのトークン数";

export const LlamaCppBrowserRuntimeSettings__could_not_save_context_size = (): string => "コンテキストのトークン数を保存できませんでした。もう一度お試しください。";

export const LlamaCppBrowserRuntimeSettings__could_not_save_vision_storage = (): string => '画像の保持設定を保存できませんでした。';

export const LlamaCppBrowserRuntimeSettings__enter_a_whole_number_from_minimum_to_maximum = ({ minimum, maximum }: { minimum: number; maximum: number }): string => `${minimum}〜${maximum}の整数を入力してください。`;

export const LlamaCppBrowserRuntimeSettings__image_projector_bf16_storage = (): string => '画像用projectorのBF16保持';

export const LlamaCppBrowserRuntimeSettings__legacy_expand = (): string => 'legacy-expand — 従来の保存方式';

export const LlamaCppBrowserRuntimeSettings__reset_to_default = (): string => "既定値に戻す";

export const LlamaCppBrowserRuntimeSettings__retain_checked = (): string => 'retain-checked — 検査付きのBF16保持を要求';

export const LlamaCppBrowserRuntimeSettings__save = (): string => "保存";

export const LlamaCppBrowserRuntimeSettings__vision_storage_applies_on_next_image_load = (): string => '次に画像用プロジェクターを読み込むときに適用されます。自動では、重みを確保する前にBF16保持が拒否された場合に限り、従来方式で一度だけ読み込みをやり直せます。';

export function LlamaCppBrowserRuntimeSettings__vision_storage_status({ capability, preference }: { capability: 'available' | 'absent' | 'incompatible' | undefined, preference: 'legacy-expand' | 'retain-checked' | undefined }): string {
  switch (capability) {
  case undefined: return 'ランタイムの保持機能を確認中です。';
  case 'incompatible': return 'このランタイムの保持APIには互換性がありません。別の方式へ自動で切り替えません。';
  case 'absent':
    switch (preference) {
    case undefined: return '自動：このランタイムは保持APIに未対応のため、従来方式を使います。';
    case 'legacy-expand': return '選択：legacy-expand。このランタイムの従来方式を使います。';
    case 'retain-checked': return 'retain-checkedが選択されていますが、このランタイムでは利用できません。従来方式を選ぶか、既定に戻してください。';
    default: {
      const exhaustive: never = preference;
      throw new Error(String(exhaustive));
    }
    }
  case 'available':
    switch (preference) {
    case 'retain-checked': return '選択：retain-checked。BF16の保持を要求し、保持方式での読み込みに失敗した場合はエラーを表示します。';
    case 'legacy-expand': return '選択：legacy-expand。次の画像読み込みで従来方式を使います。';
    case undefined: return '自動：プロジェクターとランタイムに合わせて方式を選びます。';
    default: {
      const exhaustive: never = preference;
      throw new Error(String(exhaustive));
    }
    }
  default: {
    const exhaustive: never = capability;
    throw new Error(String(exhaustive));
  }
  }
}

export const LlamaCppBrowserSavedModelPicker__available_models = (): string => "利用可能なモデル";

export const LlamaCppBrowserSavedModelPicker__could_not_read_models = (): string => "モデル一覧を取得できませんでした。";

export const LlamaCppBrowserSavedModelPicker__filter_models = (): string => "モデル名で絞り込み";

export const LlamaCppBrowserSavedModelPicker__find_on_hugging_face = (): string => "Hugging Faceで見つける";

export const LlamaCppBrowserSavedModelPicker__no_saved_models_yet = (): string => "取得済みのモデルはありません。";

export const LlamaCppBrowserSavedModelPicker__refresh = (): string => "更新";

export const LlamaCppBrowserSavedModelPicker__use_files = (): string => "ファイルから使う";

export const LlamaCppBrowserSuggestedModelRows__filter = (): string => "候補モデルを絞り込む";

export const LlamaCppBrowserSuggestedModelRows__placeholder = (): string => "モデル名・開発元";

export const LlamaCppMemoryPanel__active_history = (): string => "既存のランタイム（計測の節目で更新）";

export const LlamaCppMemoryPanel__change_since_latest_load_started = (): string => "直近のロード開始前からの容量増加";

export const LlamaCppMemoryPanel__ended_history = (): string => "終了済み（過去の計測値）";

export const LlamaCppMemoryPanel__gpu_request_note = (): string => 'このランタイムのGPU APIへの累計要求です。現在のメモリ使用量、物理RAM、VRAM、転送完了量、確保成功量ではありません。バッファ解放後も累計値は減りません。4 MiBは要求サイズの分類であり、ブラウザの転送方式を検出した値ではありません。';

export const LlamaCppMemoryPanel__gpu_request_totals = ({ bufferBytes, bufferCount, writeBytes, writeCount, largestWrite, largeWrites }: { bufferBytes: string, bufferCount: number, writeBytes: string, writeCount: number, largestWrite: string, largeWrites: number }): string => `GPU累計要求: createBuffer ${bufferBytes} / ${bufferCount}回; writeBuffer ${writeBytes} / ${writeCount}回; 最大write ${largestWrite}; 4 MiB以上 ${largeWrites}回`;

export const LlamaCppMemoryPanel__gpu_requests_since_load_started = ({ bufferBytes, bufferCount, writeBytes, writeCount }: { bufferBytes: string, bufferCount: number, writeBytes: string, writeCount: number }): string => `直近のロード開始からの要求: createBuffer ${bufferBytes} / ${bufferCount}回; writeBuffer ${writeBytes} / ${writeCount}回`;

export const LlamaCppMemoryPanel__last_sample = (): string => "最終計測値";

export const LlamaCppMemoryPanel__linear_memory_capacity = (): string => "Wasm リニアメモリ容量";

export const LlamaCppMemoryPanel__llama_cpp_browser = (): string => "ブラウザ内のllama.cpp";

export const LlamaCppMemoryPanel__no_samples = (): string => "まだ計測値はありません。モデルをロードすると計測が始まります。";

export const LlamaCppMemoryPanel__observation_note = (): string => "パネルを閉じていてもロード・推論の節目で計測します。容量はヒープの使用量や物理 RAM・GPU メモリ使用量ではありません。観測最大値は実際のピークを捉えない場合があります。このパネルからワーカーは起動しません。";

export const LlamaCppMemoryPanel__observed_maximum = (): string => "観測最大値";

export const LmParametersEditor__default = (): string => '既定値';

export const LmParametersEditor__empty_fields_use_parent_settings = (): string => "未指定の項目は上位設定を使用";

export const LmParametersEditor__empty_fields_use_provider_defaults = (): string => '空欄ではプロバイダーの既定値を使用';

export const LmParametersEditor__invalid_json = (): string => '無効なJSONです';

export const LmParametersEditor__lm_parameters = (): string => 'LMパラメータ';

export const LmParametersEditor__max_tokens = (): string => '最大トークン数';

export const LmParametersEditor__must_be_an_array_of_strings = (): string => '文字列の配列である必要があります';
