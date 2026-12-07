export const SHARED__all_chats = (): string => 'すべてのチャット';

export const SHARED__assistant = (): string => 'アシスタント';

export const SHARED__browser_provided = (): string => 'ブラウザ提供';

export const SHARED__cancel = (): string => 'キャンセル';

export const SHARED__choose_which_chats_are_visible_to_the_shell = (): string => 'シェルから参照できるチャットを選択します。';

export const SHARED__configure_browser_based_shell_access = (): string => 'ブラウザ内シェルへのアクセスを設定します。';

export const SHARED__confirm = (): string => '確認';

export const SHARED__connection_failed_check_url_or_provider = (): string => '接続に失敗しました。URL またはプロバイダーを確認してください。';

export const SHARED__current_chat = (): string => '現在のチャット';

export const SHARED__current_chat_plus_chat_group = (): string => '現在のチャット＋チャットグループ';

export const SHARED__download_portable_html_edition = (): string => "ポータブルHTML版をダウンロード";

export const SHARED__expose_chat_discovery_paths = (): string => 'チャット探索用のパスを公開';

export const SHARED__extract_the_zip_and_open_index_html_no_http_server_required = (): string => "ZIPを展開して、index.htmlをブラウザで直接開けます（file://）。HTTPサーバーは不要です。";

export const SHARED__generated_image = (): string => '生成された画像';

export const SHARED__local_and_memory_storage_expose_wesh_as_read_only_without_tmp = (): string => 'ローカル／メモリストレージでは Wesh は読み取り専用で、/tmp はありません。';

export const SHARED__model_folders_choose_folder_above_owner = (): string => 'Hugging Faceの所有者フォルダをまとめた親フォルダを選びます。各リポジトリ内のファイル配置はそのまま使います。';

export const SHARED__model_folders_choose_one_parent_folder_not_a_file = (): string => "単体ファイルではなく、所有者・リポジトリのフォルダを含む親フォルダを1つ選んでください。";

export const SHARED__model_folders_folder_access = ({ access }: { access: 'readwrite' | 'read' | 'prompt' | 'missing' | 'error' | 'unsupported' }): string => ({
  readwrite: '読み取り・書き込み可能',
  read: '書き込みの許可が必要',
  prompt: 'アクセスの再許可が必要',
  missing: 'フォルダの再指定が必要',
  error: 'フォルダにアクセスできません',
  unsupported: 'このブラウザまたはビルドでは利用できません',
})[access];

export const SHARED__model_folders_linked_folders_unavailable = (): string => 'この環境では、端末のフォルダをリンクできません。';

export const SHARED__model_folders_reconnect = (): string => '再接続';

export const SHARED__model_folders_unlink = (): string => 'リンクを解除';

export const SHARED__model_folders_unlink_keeps_files = (): string => 'リンクを解除してもフォルダ内のファイルは削除されません。';

export const SHARED__model_folders_use_models_directly_from_your_device = (): string => '端末のフォルダからモデルを直接使います。ブラウザ内にコピーを保存しないため、ブラウザの保存容量を節約できます。';

export const SHARED__model_folders_use_the_folder_button_to_link_this_folder = (): string => "フォルダ選択ボタンからリンクしてください。継続してアクセスできるフォルダの参照が必要です。";

export const SHARED__model_import_how_to_use_files = (): string => "モデルファイルの利用方法";

export const SHARED__model_import_link_folder = (): string => 'フォルダをリンク';

export const SHARED__model_import_save_for_after_reload = (): string => "ブラウザにコピーを保存します。再読み込み後も利用できます。";

export const SHARED__model_import_save_in_browser = (): string => "ブラウザに保存";

export const SHARED__model_import_temporary_until_reload = (): string => "ファイルをコピーして保存せずに使用します。ブラウザでこのページを再読み込みするか、閉じるまで利用できます。";

export const SHARED__model_import_unavailable = (): string => '利用不可';

export const SHARED__model_import_use_temporarily = (): string => "一時的に使用";

export const SHARED__mount = (): string => 'マウント';

export const SHARED__no_models_found_at_this_endpoint = (): string => 'このエンドポイントではモデルが見つかりませんでした。';

export const SHARED__portable_html_edition = (): string => "ポータブルHTML版";

export const SHARED__run_in_your_browser = (): string => "ブラウザ内で動かす";

export const SHARED__unsupported_experimental_endpoint = (): string => '未対応の実験的endpoint';

export const SHARED__use_model_in_this_chat = (): string => "このチャットで使う";

export const SHARED__uses_a_language_model_provided_and_managed_by_the_browser = (): string => 'ブラウザが提供・管理する言語モデルを使用します。';

export const SHARED__visibility = (): string => '表示範囲';

export const SHARED__writable_tmp_is_available_with_opfs_storage = (): string => 'OPFS ストレージでは書き込み可能な /tmp を利用できます。';

export const AboutPortableEditionHelp__how_to_use_the_portable_html_edition = (): string => 'ポータブルHTML版の使い方';

export const AboutTab__about_naidan = (): string => 'Naidanについて';

export const AboutTab__built_with_open_source_software = (): string => 'Naidanは優れたオープンソースソフトウェアによって支えられています。コミュニティの貢献に感謝します。';

export const AboutTab__documentation = (): string => 'ドキュメント';

export const AboutTab__download_zip = (): string => 'ZIPをダウンロード';

export const AboutTab__github_repository = (): string => 'GitHubリポジトリ';

export const AboutTab__learn_how_to_use_naidan = (): string => 'Naidanの使い方を確認';

export const AboutTab__loading_licenses = (): string => 'ライセンスを読み込んでいます...';

export const AboutTab__open_source_licenses = (): string => 'オープンソースライセンス';

export const AboutTab__privacy_focused_local_lm_interface = (): string => 'ポータブルディレクトリから直接実行できる、ローカル利用向けのプライバシーを重視した LM インターフェースです。';

export const AboutTab__unknown_package = (): string => '不明なパッケージ';

export const AboutTab__version = ({ version }: { version: string }): string => (
  `バージョン ${version}`
);

export const AboutTab__view_license_text = (): string => 'ライセンス本文を表示';

export const AboutTab__view_source_code = (): string => 'ソースコードを確認';

export const AppCommandRuntime__could_not_create_chat = (): string => 'チャットを作成できませんでした。';

export const AppCommandRuntime__retry = (): string => '再試行';

export const AppEntrySurface__could_not_open_local_model = (): string => '選択したモデルを開けませんでした。GGUFファイルを確認して、もう一度試してください。';

export const AppEntrySurface__drop_gguf_files_or_model_folders = (): string => 'GGUFファイルやモデルのフォルダをドロップ';

export const AppSidebar__back_to_chats = (): string => "チャットに戻る";

export const AppSidebar__could_not_load_sidebar = (): string => "サイドバーを読み込めませんでした。";

export const AppSidebar__model_preview = (): string => "モデルの確認";

export const AppSidebar__preparing_sidebar = (): string => "準備中…";

export const AppSidebar__retry = (): string => "再試行";

export const AssistantProcessSequence__and_more = ({ count }: { count: number }): string => `ほか ${count} 件`;

export const AssistantProcessSequence__less = (): string => '折りたたむ';

export const AssistantProcessSequence__process_details = (): string => 'プロセスの詳細';

export const AssistantProcessSequence__show = (): string => '表示';

export const AssistantProcessSequence__thinking_steps = ({ count }: { count: number }): string => `思考 ${count} ステップ`;

export const AssistantProcessSequence__tool_executions = ({ count }: { count: number }): string => `ツール実行 ${count} 件`;

export const AssistantProcessSequence__used_tools = ({ toolNames }: { toolNames: string }): string => `使用したツール：${toolNames}`;

export const AssistantWaitingIndicator__waiting_for_response = (): string => '応答を待っています…';

export const AudioTranscriptionModelSelector__compatibility_unconfirmed = (): string => "対応未確認";

export const AudioTranscriptionModelSelector__could_not_get_quantizations = (): string => "量子化の一覧を取得できませんでした。";

export const AudioTranscriptionModelSelector__for_transcription = (): string => "文字起こし向け";

export const AudioTranscriptionModelSelector__model_groups = (): string => "モデルの表示範囲";

export const AudioTranscriptionModelSelector__models_to_download = (): string => "ダウンロードして使う";

export const AudioTranscriptionModelSelector__more_matching_models = ({ count }: { count: number }): string => `ほかの保存済みモデルに ${count} 件`;

export const AudioTranscriptionModelSelector__no_gguf_choices = (): string => "選べるGGUFファイルがありません。";

export const AudioTranscriptionModelSelector__no_saved_models = (): string => "保存済みのモデルはありません";

export const AudioTranscriptionModelSelector__other_saved_models = (): string => "その他の保存済み";

export const AudioTranscriptionModelSelector__supports_transcription = (): string => "文字起こし対応";

export const AudioTranscriptionModelSources__checking_repository = (): string => "リポジトリを確認中…";

export const AudioTranscriptionModelSources__choose_a_file = (): string => "ファイルを選択";

export const AudioTranscriptionModelSources__could_not_check_repository = (): string => "リポジトリを確認できませんでした。もう一度お試しください。";

export const AudioTranscriptionModelSources__could_not_prepare_model = (): string => "モデルを準備できませんでした。完全な音声認識用GGUFを選ぶか、もう一度お試しください。";

export const AudioTranscriptionModelSources__model_file = (): string => "モデルファイル";

export const AudioTranscriptionModelSources__no_single_file_models = (): string => "このリポジトリに単一ファイルのGGUFモデルが見つかりませんでした。";

export const AudioTranscriptionModelSources__preparing_model = (): string => "モデルを準備中…";

export const AudioTranscriptionModelSources__select_model = (): string => "モデルを選択";

export const AudioTranscriptionSidebar__transcribe_a_file = (): string => 'ファイルから文字起こし';

export const AudioTranscriptionSidebar__voice_input = (): string => '音声入力';

export const AudioTranscriptionWorkspace__about_automatic_copy = (): string => '自動コピーについて';

export const AudioTranscriptionWorkspace__audio_language = (): string => '音声の言語';

export const AudioTranscriptionWorkspace__audio_source = (): string => '音声の入力元';

export const AudioTranscriptionWorkspace__automatic_copy = (): string => '自動コピー';

export const AudioTranscriptionWorkspace__automatic_detection = (): string => '自動判定';

export const AudioTranscriptionWorkspace__automatically_copy_recognized_text = (): string => '認識した文章を自動でクリップボードにコピーします。ほかのアプリで貼り付けて使えます。ブラウザや画面のフォーカスによっては自動コピーが制限されます。';

export const AudioTranscriptionWorkspace__cancel = (): string => "中止";

export const AudioTranscriptionWorkspace__change_file = (): string => 'ファイルを変更';

export const AudioTranscriptionWorkspace__characters = ({ count }: { count: number }): string => `${count.toLocaleString('ja')}文字`;

export const AudioTranscriptionWorkspace__choose_audio_or_video_file = (): string => '音声・動画ファイルを選択';

export const AudioTranscriptionWorkspace__choose_file = (): string => 'ファイルを選択';

export const AudioTranscriptionWorkspace__clear_text = (): string => "テキストを消去";

export const AudioTranscriptionWorkspace__copied = (): string => 'コピーしました';

export const AudioTranscriptionWorkspace__copy = (): string => 'コピー';

export const AudioTranscriptionWorkspace__could_not_auto_copy = (): string => "自動コピーできませんでした。コピーボタンからコピーできます。";

export const AudioTranscriptionWorkspace__could_not_copy_select_the_text = (): string => 'コピーできませんでした。文章を選択してコピーしてください。';

export const AudioTranscriptionWorkspace__could_not_open_floating_window = (): string => "小窓を開けませんでした。";

export const AudioTranscriptionWorkspace__could_not_save_the_transcript = (): string => '文字起こし結果を保存できませんでした。';

export const AudioTranscriptionWorkspace__drop_audio_or_video_file = (): string => '音声・動画ファイルをドロップ';

export const AudioTranscriptionWorkspace__edit_transcribed_text = (): string => '文字起こしの文章を編集';

export const AudioTranscriptionWorkspace__end_voice_input = (): string => '入力を終了';

export const AudioTranscriptionWorkspace__english = (): string => '英語';

export const AudioTranscriptionWorkspace__file = (): string => 'ファイル';

export const AudioTranscriptionWorkspace__finishing_input = (): string => "入力を処理中…";

export const AudioTranscriptionWorkspace__floating_window_unavailable = (): string => "このブラウザでは小窓を利用できません。";

export const AudioTranscriptionWorkspace__full_transcription_copied = ({ count }: { count: number }): string => `${count.toLocaleString('ja')}文字、全文コピー済み`;

export const AudioTranscriptionWorkspace__full_transcription_not_copied = ({ count }: { count: number }): string => `${count.toLocaleString('ja')}文字、全文は未コピー`;

export const AudioTranscriptionWorkspace__input_stopped_backpressure = (): string => "処理待ちの音声が増えたため、音声入力を停止しました。";

export const AudioTranscriptionWorkspace__input_stopped_text_limit = (): string => "文章量の上限に達したため、音声入力を停止しました。";

export const AudioTranscriptionWorkspace__japanese = (): string => '日本語';

export const AudioTranscriptionWorkspace__load_local_model_automatically = (): string => "保存済みのモデルを自動で読み込む";

export const AudioTranscriptionWorkspace__microphone = (): string => 'マイク';

export const AudioTranscriptionWorkspace__microphone_input_active = (): string => "マイク入力中";

export const AudioTranscriptionWorkspace__microphone_segment_max_seconds = (): string => "マイク認識区間の上限（秒）";

export const AudioTranscriptionWorkspace__open_floating_window = (): string => "小窓で表示";

export const AudioTranscriptionWorkspace__or = (): string => 'または';

export const AudioTranscriptionWorkspace__partial_transcription = (): string => "認識中の文章";

export const AudioTranscriptionWorkspace__pause = (): string => '一時停止';

export const AudioTranscriptionWorkspace__pause_voice_input = (): string => '音声入力を一時停止';

export const AudioTranscriptionWorkspace__preparing_model = (): string => "モデルを準備中…";

export const AudioTranscriptionWorkspace__remove_file = (): string => 'ファイルを取り除く';

export const AudioTranscriptionWorkspace__resume = (): string => '再開';

export const AudioTranscriptionWorkspace__resume_voice_input = (): string => '音声入力を再開';

export const AudioTranscriptionWorkspace__save_as_text_file = (): string => 'テキストファイルとして保存';

export const AudioTranscriptionWorkspace__start_voice_input = (): string => '音声入力を開始';

export const AudioTranscriptionWorkspace__tap_to_resume_auto_copy = (): string => "クリック・タップで自動コピーを再試行";

export const AudioTranscriptionWorkspace__text = (): string => 'テキスト';

export const AudioTranscriptionWorkspace__transcribe = (): string => '文字起こし';

export const AudioTranscriptionWorkspace__transcribed_text = (): string => '文字起こしの文章';

export const AudioTranscriptionWorkspace__transcription_result = (): string => '文字起こし結果';

export const AudioTranscriptionWorkspace__use_audio_from_video = (): string => '動画の音声を使用';

export const BrowserConnectionSelection__api_key = (): string => 'APIキー';

export const BrowserConnectionSelection__api_url = (): string => 'APIのURL';

export const BrowserConnectionSelection__available_in_this_browser = (): string => 'このブラウザで利用できます';

export const BrowserConnectionSelection__browser_managed_models = (): string => 'ブラウザが管理するモデル';

export const BrowserConnectionSelection__browser_provided_model = (): string => 'ブラウザ提供モデル';

export const BrowserConnectionSelection__checking_browser_model = (): string => 'このブラウザで利用できるか確認しています';

export const BrowserConnectionSelection__choose_model = (): string => 'モデルを選ぶ';

export const BrowserConnectionSelection__configure_api_key = (): string => 'APIキーを設定';

export const BrowserConnectionSelection__configured = (): string => '設定済み';

export const BrowserConnectionSelection__connect_to_ai_outside_the_browser_or_browser_provided_models = (): string => "Webブラウザ外のAIや、ブラウザ提供モデルに接続できます。";

export const BrowserConnectionSelection__connection = (): string => '接続先';

export const BrowserConnectionSelection__could_not_check_browser_model = (): string => 'ブラウザ提供モデルを確認できませんでした。もう一度お試しください。';

export const BrowserConnectionSelection__could_not_fetch_models = (): string => 'モデル一覧を取得できませんでした。URLと認証設定を確認して、もう一度お試しください。';

export const BrowserConnectionSelection__could_not_prepare_browser_model = (): string => 'ブラウザ提供モデルを準備できませんでした。もう一度お試しください。';

export const BrowserConnectionSelection__could_not_save_connection = (): string => '接続先を保存できませんでした。入力内容は保持されています。もう一度お試しください。';

export const BrowserConnectionSelection__enter_api_key = (): string => 'APIキーを入力';

export const BrowserConnectionSelection__fetch_models = (): string => 'モデル一覧を取得';

export const BrowserConnectionSelection__first_preparation_required = (): string => '初回の準備が必要です';

export const BrowserConnectionSelection__header_name_example = (): string => 'Authorization、X-API-Keyなど';

export const BrowserConnectionSelection__hide_api_key = (): string => 'APIキーを隠す';

export const BrowserConnectionSelection__http_headers_optional = (): string => 'HTTPヘッダー（任意）';

export const BrowserConnectionSelection__invalid_api_url = (): string => '有効なHTTPまたはHTTPSのURLを入力してください。';

export const BrowserConnectionSelection__localhost_models_are_fetched_automatically = (): string => 'モデル一覧は localhost の URL に対してのみ自動的に取得します。';

export const BrowserConnectionSelection__model = (): string => 'モデル';

export const BrowserConnectionSelection__model_selection = (): string => 'モデル選択';

export const BrowserConnectionSelection__model_type_depends_on_browser = (): string => 'モデルの種類や準備方法はブラウザによって異なります。';

export const BrowserConnectionSelection__models_on_your_device_or_server = (): string => '端末やサーバーで動かすモデル';

export const BrowserConnectionSelection__no_models_returned = (): string => 'モデルが見つかりませんでした。接続先を確認して、もう一度お試しください。';

export const BrowserConnectionSelection__ollama_url = (): string => 'OllamaのURL';

export const BrowserConnectionSelection__openai_and_other_api_services = (): string => 'OpenAI・各種APIサービス';

export const BrowserConnectionSelection__openai_compatible_api = (): string => 'OpenAI互換API';

export const BrowserConnectionSelection__optional = (): string => '（任意）';

export const BrowserConnectionSelection__retry_check = (): string => 'もう一度確認';

export const BrowserConnectionSelection__run_on_your_device = (): string => 'デバイス内で実行';

export const BrowserConnectionSelection__show_api_key = (): string => 'APIキーを表示';

export const BrowserConnectionSelection__unavailable_in_this_environment = (): string => 'この環境では利用できません';

export const BrowserConnectionSelection__use_browser_managed_model = (): string => 'ブラウザが提供・管理するモデルを、この端末内で使います。';

export const BrowserConnectionSelection__use_openai_ollama_and_more = (): string => 'OpenAI・Ollamaなどを使う';

export const BrowserConnectionSelection__use_this_connection = (): string => 'この接続先を使う';

export const BrowserInferenceWorkerSettings__could_not_save_inference_settings = (): string => '推論設定を保存できませんでした。';

export const BrowserInferenceWorkerSettings__could_not_start_sharing_across_tabs = (): string => 'タブ間での共有を開始できませんでした。';

export const BrowserInferenceWorkerSettings__currently_using_inference_mode = ({ engine, mode }: { engine: string, mode: string }): string => `${engine} は現在「${mode}」で動作しています。`;

export const BrowserInferenceWorkerSettings__dedicatedworker_and_sharedworker = (): string => '「タブごとに実行」は DedicatedWorker、「タブ間で共有」は SharedWorker を使用します。';

export const BrowserInferenceWorkerSettings__default_model_limit = ({ count }: { count: number }): string => `既定（${count}）`;

export const BrowserInferenceWorkerSettings__how_browser_inference_runs = (): string => 'ブラウザ内推論の実行方法';

export const BrowserInferenceWorkerSettings__how_to_use_llama_cpp_models = (): string => 'llama.cpp のモデルの使い方';

export const BrowserInferenceWorkerSettings__inference_settings_differ_by_engine = (): string => 'エンジンごとに実行方法が異なります。';

export const BrowserInferenceWorkerSettings__keep_loaded_models_or_use_them_together = (): string => '切り替えて使う場合は、メモリに余裕があれば読み込み済みのモデルを再利用し、リクエストを一つずつ処理します。別のモデルを同時に使う場合は、メモリの使用量が増えることがあります。';

export const BrowserInferenceWorkerSettings__maximum_models_in_one_worker = (): string => "ワーカーに保持するモデル数の上限";

export const BrowserInferenceWorkerSettings__model_limit_applies_when_models_use_one_worker = (): string => "同じワーカーに新しいモデルを読み込むとき、空きが足りなければ最後に使った時点が最も古いモデルを解放します。";

export const BrowserInferenceWorkerSettings__no_model_limit = (): string => "無制限";

export const BrowserInferenceWorkerSettings__preset_applies_to_engines_that_can_share = (): string => '一括設定は、タブ間でモデルを共有できるエンジンに適用されます。';

export const BrowserInferenceWorkerSettings__reuse_loaded_models_across_tabs = (): string => 'タブ間で共有すると、同じ版の Naidan を開いたタブ間で読み込み済みのモデルを再利用し、メモリの使用量を抑えられます。実行中の処理が終わると切り替わります。';

export const BrowserInferenceWorkerSettings__run_in_each_tab = (): string => 'タブごとに実行';

export const BrowserInferenceWorkerSettings__share_across_tabs = (): string => 'タブ間で共有';

export const BrowserInferenceWorkerSettings__switch_between_models = (): string => 'モデルを切り替えて使う';

export const BrowserInferenceWorkerSettings__tab_sharing_unavailable = (): string => 'この環境ではタブ間で共有できません。';

export const BrowserInferenceWorkerSettings__tab_sharing_unavailable_in_standalone = (): string => 'スタンドアロン版ではタブ間で共有できません。';
