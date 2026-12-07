export const audioGeneration__copy_text = (): string => "本文をコピー";

export const audioGeneration__cpu_audio = (): string => "CPU（最初の検証向け）";

export const audioGeneration__decoding_audio = (): string => "生成した音声を波形に変換しています…";

export const audioGeneration__delete_all_audio = (): string => "音声をすべて削除";

export const audioGeneration__delete_all_references = (): string => "参照音声をすべて削除";

export const audioGeneration__delete_audio = (): string => "この音声を削除";

export const audioGeneration__delete_reference = (): string => "参照音声を削除";

export const audioGeneration__deselect_all_references = (): string => "参照音声を使わない";

export const audioGeneration__discard_recording = (): string => "録音を破棄";

export const audioGeneration__drop_reference_audio = (): string => "音声ファイルをここにドロップ、またはファイルを選択";

export const audioGeneration__empty_audio = (): string => "モデルから音声が出力されませんでした。モデルの組み合わせを確認し、短い文章と別のシードで再試行してください。";

export const audioGeneration__finish_and_keep_audio = (): string => "生成を終了して取得";

export const audioGeneration__finish_audio_help = (): string => "「生成を終了して取得」はステップを打ち切って音声を残します。「中止して破棄」は今回の未取得の音声を破棄します。既に履歴へ追加した音声は残ります。";

export const audioGeneration__finished_early = (): string => "指定したところで生成を打ち切りました。音声が単語の途中で終わる場合があります。";

export const audioGeneration__finishing_current_step = (): string => "現在のステップを終えてから、音声を波形に変換します…";

export const audioGeneration__generate_audio = (): string => "音声を生成";

export const audioGeneration__generated_audio = (): string => "生成された音声";

export const audioGeneration__generation_failed = (): string => "音声生成に失敗しました。下のコードとコンソールの[llama-cpp-browser]診断ログを確認してください。GPUで失敗する場合は、CPUを選択して再試行してください。";

export const audioGeneration__generation_settings = (): string => "生成時の設定";

export const audioGeneration__generation_stopped = (): string => "生成を停止しました。途中の音声は出力しません。";

export const audioGeneration__history_memory_usage = ({ count, mebibytes }: { count: number, mebibytes: string }): string => `${count}件 · 音声データ ${mebibytes} MiB（再生用のメモリは別途使用）`;

export const audioGeneration__input_placeholder = (): string => "最初の確認には短い文章を入力してください。";

export const audioGeneration__input_text = (): string => "読み上げるテキスト";

export const audioGeneration__integer_range = ({ minimum, maximum }: { minimum: number; maximum: number }): string => `${minimum}〜${maximum}の整数を入力してください。`;

export const audioGeneration__introduction = (): string => "音声はブラウザ内でオフライン生成され、テキストや参照音声はサーバーに送信されません。";

export const audioGeneration__invalid_reference = (): string => "参照ファイルを音声として読み込めないか、30秒を超えています。短いWAV・MP3・FLACの録音を使用してください。";

export const audioGeneration__invalid_text = (): string => "空白だけではない本文を1〜8192文字で入力してください。ヌル文字は使用できません。";

export const audioGeneration__invalid_top_p = (): string => "0より大きく1以下の数値を入力してください。";

export const audioGeneration__language = (): string => "言語";

export const audioGeneration__language_help = (): string => "初期値は、対応していればアプリの表示言語に合わせます。読み上げる言語を指定してください。「モデルの既定」はQwenでは英語で、自動検出ではありません。Pocketではこの設定にかかわらず、モデルが学習した言語で生成します。";

export const audioGeneration__limit_reached = (): string => "ステップ数またはコンテキストの上限に達したため停止しました。文章の途中で音声が終わっている場合があります。上限を増やすか、文章を短くして再試行してください。";

export const audioGeneration__manage_models_and_runtime = (): string => "モデルと実行環境";

export const audioGeneration__maximum_steps = (): string => "生成ステップ数の上限";

export const audioGeneration__microphone_permission_denied = (): string => "マイクの使用が許可されませんでした。ブラウザのマイク権限を確認するか、音声ファイルを追加してください。";

export const audioGeneration__microphone_unavailable = (): string => "マイクを開けませんでした。接続や、他のアプリで使用中でないかを確認してください。";

export const audioGeneration__model_default = (): string => "モデルの既定値";

export const audioGeneration__model_detection_help = (): string => "本体と選択される音声用の補助モデルのメタデータから候補を絞ります。動作や音質を保証するものではありません。この確認でモデルを推論用に読み込んだり、ダウンロードしたりすることはありません。";

export const audioGeneration__model_setup_help = (): string => "対応する本体のGGUFと音声用mmprojを、1つのモデルフォルダとして一緒に取り込んでください。下のリポジトリ検索からペアをダウンロードすることもできます。フォルダには本体1種類（分割ファイルを含む）と対応するmmproj1つだけを入れてください。ここにはチャット用モデルの候補は表示しません。";

export const audioGeneration__model_support_help = (): string => "対象はQwen3-TTS BaseとPocket TTSのネイティブ生成経路です。この画面はCustomVoiceとVoiceDesignには対応していません。対応可否はファイル名から推測せず、読み込み後に確認します。実行プロファイルの設定はブラウザ内のチャット推論と共通です。";

export const audioGeneration__models_for_audio_generation = (): string => "音声生成向け";

export const audioGeneration__native_diagnostics = (): string => "コンソールに詳細なネイティブ診断ログを出力";

export const audioGeneration__no_audio_models_detected = (): string => "音声生成の候補を検出できませんでした。";

export const audioGeneration__no_reference_selected = (): string => "参照音声は選択されていません。参照音声が必須のモデルでは選択が必要です。";

export const audioGeneration__not_detected_as_audio = (): string => "音声生成として未検出";

export const audioGeneration__number_range = ({ minimum, maximum }: { minimum: number; maximum: number }): string => `${minimum}〜${maximum}の数値を入力してください。`;

export const audioGeneration__output_lifetime = (): string => "完成した音声と設定は、次の生成中も、このページを開いている間はメモリ上に残ります。個別または一括で削除できます。自動保存はしないため、画面を離れたり再読み込みしたりする前に、必要なWAVを保存してください。自動再生は行いません。";

export const audioGeneration__preparing_model = (): string => "モデルを準備中…";

export const audioGeneration__preparing_recording = (): string => "録音した音声を準備しています…";

export const audioGeneration__preparing_references = (): string => "選択した参照音声を準備しています…";

export const audioGeneration__preview_help = (): string => "生成を終了せず、ここまでの音声を履歴に追加します。Qwenは波形化済みの区切りまで待つため、短い文章では先に生成が完了する場合があります。自動再生はしません。";

export const audioGeneration__preview_pending = (): string => "音声を取得できる安全な区切りを待っています。生成は続きます。";

export const audioGeneration__preview_result = (): string => "途中の音声です。この取得後も生成を続けています。";

export const audioGeneration__processor_help = (): string => "この設定は音声用の補助モデルだけに適用し、本体は共通の実行プロファイルに従います。プロファイルに従う場合、利用可能ならWebGPUを使いますが、一部の演算はCPUで処理される場合があります。CPU固定は比較や切り分け用で、時間がかかる場合があります。";

export const audioGeneration__random_seed = (): string => "ランダム（実際の値は未記録）";

export const audioGeneration__record_reference = (): string => "マイクで録音";

export const audioGeneration__recorded_settings_help = (): string => "生成開始時に指定した設定です。実際に確保したコンテキスト容量や、自動選択されたプロファイルとは異なる場合があります。参照音声は履歴に保持しません。ランダムなシードの実際の値は、この記録からは再現できません。";

export const audioGeneration__recording_audio = (): string => "録音中";

export const audioGeneration__recording_failed = (): string => "録音できませんでした。マイクは解放しました。もう一度録音するか、音声ファイルを追加してください。";

export const audioGeneration__recording_help = (): string => "「マイクで録音」を押して使用を許可したときだけ録音します。約30秒で自動終了します。録音データをサーバーに送信しません。";

export const audioGeneration__recording_limited_to_thirty_seconds = (): string => "録音の終了までに30秒を超えたため、先頭の30秒を追加しました。";

export const audioGeneration__recording_unavailable = (): string => "この環境ではマイク録音、またはブラウザでの音声変換を利用できません。対応ブラウザでHTTPSやlocalhostを使うか、WAV、MP3、FLACファイルを追加してください。";

export const audioGeneration__reference_collection_help = (): string => "参照音声はこのページのメモリ内だけに残ります。最後に追加した音声が選択されます。複数選ぶと、一覧の上から順に連結して使います（重ねて再生する混合ではなく、合計30秒まで）。同じ話者の音声を使ってください。異なる話者を選んでも、声が意図どおりに混ざるとは限りません。";

export const audioGeneration__reference_decode_failed = (): string => "このブラウザでは音声を読み取れませんでした。WAV、MP3、FLACを使ってください。これらの形式を1件だけ選ぶ場合は、実行環境側で読み取れます。";

export const audioGeneration__reference_empty = (): string => "音声が空です。別のファイルを選ぶか、もう一度録音してください。";

export const audioGeneration__reference_help = (): string => "Qwen Baseでは省略でき、Pocketでは必須です。1ファイル16 MiB以下、選択した音声は合計30秒以下で使用してください。WAV・MP3・FLACは1件なら直接使用でき、それ以外の形式や複数音声の連結にはブラウザのデコード機能が必要です。使用する権利のある声だけを指定してください。";

export const audioGeneration__reference_library_full = (): string => "参照音声の保持上限（32件、合計64 MiB）に達しました。不要な参照音声を削除してから追加してください。";

export const audioGeneration__reference_required = (): string => "Pocketには参照音声が必要です。音声ファイルを選んで再試行してください。";

export const audioGeneration__reference_too_large = (): string => "入力ファイルや録音は、1件につき16 MiB以下にしてください。";

export const audioGeneration__reference_too_long = (): string => "選択した参照音声が合計30秒を超えています。選択を減らすか、短いファイルを使ってください。音声を自動で切り詰めることはしません。";

export const audioGeneration__reference_usage_notes = (): string => "参照音声の選択・連結について";

export const audioGeneration__reference_voice = (): string => "参照音声";

export const audioGeneration__reinitialize_runtime = (): string => "実行環境を再初期化";

export const audioGeneration__reinitialize_runtime_help = (): string => "実行環境のエラー後は、ページを再読み込みせずに再初期化できます。保存済みモデル、本文、生成履歴は残ります。他の実行中の処理は中断しません。";

export const audioGeneration__reinitializing_runtime = (): string => "実行環境を再初期化しています…";

export const audioGeneration__requested_profile = (): string => "指定した実行プロファイル";

export const audioGeneration__requesting_microphone = (): string => "マイクの使用許可を待っています…";

export const audioGeneration__runtime_audio = (): string => "選択した実行プロファイルに従う（実験的）";

export const audioGeneration__runtime_settings = (): string => "実行環境";

export const audioGeneration__runtime_unavailable = (): string => "「モデルと実行環境」を開き、利用可能な実行環境を選択してモデルのペアを取り込んでください。";

export const audioGeneration__sampling_help = (): string => "トークンのサンプリング設定はQwenの本体に適用します。top K・top P・シードはネイティブの音声処理にも渡します。Pocketはトークンのサンプリング設定を使用せず、ネイティブの既定値で動作します。temperatureを0にしても音声の完全な再現性は保証されません。ステップ数は完了までの割合や固定の秒数ではありません。";

export const audioGeneration__save_wav = (): string => "WAVを保存";

export const audioGeneration__seed = (): string => "シード（4294967295でランダム）";

export const audioGeneration__selected_references = (): string => "選択中の参照音声";

export const audioGeneration__settings = (): string => "設定";

export const audioGeneration__show_all_llama_cpp_browser_models = (): string => "ブラウザ内のllama.cpp用の保存済みモデルをすべて表示";

export const audioGeneration__show_all_models = (): string => "すべてのモデルから選ぶ";

export const audioGeneration__step_limit_help = (): string => "ステップ数は目標の長さではなく、安全のための上限です。モデルが終了を返せば、その前でも停止します。増やすと長い音声を生成できますが、モデルが終了しない場合の待ち時間も増えます。";

export const audioGeneration__steps_completed = ({ completed, maximum }: { completed: number; maximum: number }): string => `${completed} / ${maximum} ステップ（上限）`;

export const audioGeneration__stop_and_use_recording = (): string => "録音を終了して追加";

export const audioGeneration__stop_generation = (): string => "停止";

export const audioGeneration__stopping = (): string => "停止してモデルを解放しています…";

export const audioGeneration__text_copied = (): string => "本文をコピーしました";

export const audioGeneration__unsupported_model = (): string => "このモデルの組み合わせには対応する音声生成経路がありません。チャット用モデルや画像用projectorではなく、対応するQwen3-TTS BaseまたはPocketのペアを選んでください。";

export const audioGeneration__waiting = (): string => "推論の実行待ちです…";

export const binaryObjects__binary_objects = (): string => 'バイナリオブジェクト';

export const binaryObjects__close_with_escape = (): string => '閉じる（Esc）';

export const binaryObjects__copy_name = (): string => '名前をコピー';

export const binaryObjects__date = (): string => '日時';

export const binaryObjects__delete = (): string => '削除';

export const binaryObjects__download = (): string => 'ダウンロード';

export const binaryObjects__file_type_cannot_be_previewed = (): string => 'このファイル形式は直接プレビューできません。';

export const binaryObjects__loading = (): string => '読み込み中...';

export const binaryObjects__loading_more = (): string => 'さらに読み込んでいます...（クリックして手動で読み込み）';

export const binaryObjects__loading_objects = (): string => 'オブジェクトを読み込んでいます...';

export const binaryObjects__manage_persisted_files = (): string => '保存されたファイルを管理・閲覧します';

export const binaryObjects__name = (): string => '名前';

export const binaryObjects__no_objects_found = (): string => 'オブジェクトが見つかりません';

export const binaryObjects__preview_unavailable = (): string => 'プレビューできません';

export const binaryObjects__reset_zoom = (): string => 'ズームをリセット';

export const binaryObjects__search_by_name_id_or_type = (): string => '名前、ID、種類で検索...';

export const binaryObjects__size = (): string => 'サイズ';

export const binaryObjects__unnamed = (): string => '名称なし';

export const binaryObjects__zoom_in = (): string => '拡大';

export const binaryObjects__zoom_out = (): string => '縮小';

export const blockMarkdown__allow_all_external_images_in_this_session = (): string => 'このセッションですべての外部画像を許可';

export const blockMarkdown__code = (): string => 'コード';

export const blockMarkdown__copied = (): string => 'コピーしました';

export const blockMarkdown__copy_code = (): string => 'コードをコピー';

export const blockMarkdown__copy_source = (): string => 'ソースをコピー';

export const blockMarkdown__external_image = (): string => '外部画像';

export const blockMarkdown__failed_to_embed_metadata_in_image = (): string => '画像にメタデータを埋め込めませんでした。';

export const blockMarkdown__failed_to_load_image = (): string => '画像を読み込めませんでした。';

export const blockMarkdown__failed_to_render_mermaid_diagram = (): string => 'Mermaid図を描画できませんでした';

export const blockMarkdown__image_not_found_in_storage = (): string => 'ストレージに画像が見つかりません。';

export const blockMarkdown__invalid_image_block_data = (): string => '画像ブロックのデータが無効です';

export const blockMarkdown__preview = (): string => 'プレビュー';

export const blockMarkdown__split_view = (): string => '分割表示';

export const blockMarkdown__toggle_line_wrap = (): string => '行の折り返しを切り替え';

export const blockMarkdown__unknown_token_type = ({ tokenType }: { tokenType: string }): string => `不明なトークン種別: ${tokenType}`;

export const chatApproval__allow_action = ({ actionLabel }: { actionLabel: string }): string => `${actionLabel}を許可しますか？`;

export const chatApproval__allow_for_this_chat = (): string => 'このチャットで許可';

export const chatApproval__allow_globally = (): string => '全体で許可';

export const chatApproval__allow_once = (): string => '今回のみ許可';

export const chatApproval__deny = (): string => '拒否';

export const chatApproval__get_wikipedia_page = (): string => 'Wikipediaページを取得';

export const chatApproval__keyword_label = (): string => 'キーワード:';

export const chatApproval__page_id_label = (): string => 'ページID:';

export const chatApproval__search_wikipedia = (): string => 'Wikipediaを検索';

export const chatGenerationFlow__attachments_cannot_be_saved = (): string => '添付ファイルを保存できません';

export const chatGenerationFlow__cancel = (): string => 'キャンセル';

export const chatGenerationFlow__continue_anyway = (): string => 'このまま続ける';

export const chatGenerationFlow__generation_failed_in_chat = ({ chatTitle }: { chatTitle: string }): string => `「${chatTitle}」で生成に失敗しました`;

export const chatGenerationFlow__local_storage_attachments_are_only_available_during_this_session = (): string => '現在使用しているローカルストレージには5MBの上限があります。添付ファイルはこのセッション中のみ利用でき、履歴には保存されません。永続的に保存するには、設定でストレージをOPFSへ切り替えてください。';

export const chatGenerationFlow__no_image_generation_model_was_found = (): string => '画像生成モデルが見つかりませんでした（x/z-image-turbo: で始まるモデル）。';

export const chatGenerationFlow__view = (): string => '表示';

export const chatHistoryFlow__fork_of_chat = ({ chatTitle }: { chatTitle: string }): string => `${chatTitle} のフォーク`;

export const chatModelFetch__failed_to_fetch_models_for_resolution = (): string => '設定の解決に使用するモデル一覧を取得できませんでした';

export const contextCompact__aborted = (): string => '中止しました。';

export const contextCompact__applying_compact_branch = (): string => '圧縮したブランチを適用しています。';

export const contextCompact__balanced = (): string => 'バランス';

export const contextCompact__building_compact_request = (): string => '圧縮リクエストを作成しています。';

export const contextCompact__cancel = (): string => 'キャンセル';

export const contextCompact__compact = (): string => '圧縮';

export const contextCompact__compact_context = (): string => 'コンテキストを圧縮';

export const contextCompact__compact_now = (): string => '今すぐ圧縮';

export const contextCompact__compact_prompt = (): string => '圧縮プロンプト';

export const contextCompact__compacting_context = (): string => 'コンテキストを圧縮しています';

export const contextCompact__compacting_context_failed = (): string => 'コンテキストの圧縮に失敗しました';

export const contextCompact__compacting_will_condense_messages_into_a_single_summary = ({ count }: { count: number }): string => (
  `圧縮すると、最初の ${count} 件のメッセージが1つの要約にまとめられます。重要なコンテキストを保ちながらトークン使用量を削減します。`
);

export const contextCompact__complete = (): string => '完了しました。';

export const contextCompact__deep = (): string => '詳細';

export const contextCompact__editable_prompt = (): string => '編集可能なプロンプト';

export const contextCompact__generating_compact_context_with_characters_received = ({ outputChars }: { outputChars: number }): string => (
  `圧縮コンテキストを生成しています。${outputChars}文字を受信しました。`
);

export const contextCompact__memory_reconfiguration = (): string => 'メモリ再構成';

export const contextCompact__messages_to_keep = (): string => '保持するメッセージ数';

export const contextCompact__more_context = (): string => 'コンテキストを多く';

export const contextCompact__more_history = (): string => '履歴を多く';

export const contextCompact__preparing_messages_and_keeping_recent_messages = ({ compactedMessageCount, suffixMessageCount }: { compactedMessageCount: number; suffixMessageCount: number }): string => (
  `${compactedMessageCount}件のメッセージを準備し、直近${suffixMessageCount}件を残します。`
);

export const contextCompact__requires_a_configured_model_and_endpoint = (): string => 'コンテキストを圧縮するには、モデルとエンドポイントの設定が必要です。';

export const contextCompact__response_was_empty = (): string => 'コンテキスト圧縮の応答が空でした。';

export const contextCompact__to_compact = ({ count }: { count: number }): string => `圧縮対象 ${count} 件`;

export const contextCompact__to_keep = ({ count }: { count: number }): string => `保持 ${count} 件`;

export const contextCompact__waiting_for_the_model = (): string => 'モデルの応答を待っています。';

export const dataDeletion__advanced_mode = (): string => 'Advanced mode';

export const dataDeletion__checked_selectors_matching_entries = (): string => 'チェック済みselectorに一致した削除候補を表示します。';

export const dataDeletion__choose_a_preset_or_select_items_individually = (): string => 'プリセットを使うか項目を個別に選び、削除前にプレビューを確認してください。';

export const dataDeletion__clear_all_selections = (): string => 'すべての選択を解除';

export const dataDeletion__delete_application_data = (): string => 'アプリデータを削除';

export const dataDeletion__delete_data_matched_by_selected_selectors = ({ selectedCount, storageType }: { selectedCount: number; storageType: string }): string => (
  `このoriginで${selectedCount}個のselectorに一致するデータを削除します。現在のstorage provider: ${storageType}.`
);

export const dataDeletion__delete_selected_data = (): string => '選択したデータを削除';

export const dataDeletion__delete_selected_data_and_reload = (): string => '選択したデータを削除してreload';

export const dataDeletion__delete_selected_data_question = (): string => '選択したデータを削除しますか？';

export const dataDeletion__deletion_preview = (): string => '削除preview';

export const dataDeletion__developer_focused_deletion_controls_for_naidan_storage_selectors = (): string => '開発者向けに、Naidanのストレージselectorに一致するデータを削除します。';

export const dataDeletion__factory_reset = (): string => 'Factory Reset';

export const dataDeletion__no_matching_entries = (): string => '一致する項目はありません。';

export const dataDeletion__not_available_in_this_runtime = (): string => 'このruntimeでは利用できません';

export const dataDeletion__preview_entries = (): string => 'Preview entries';

export const dataDeletion__scanning_storage = (): string => 'Storageをscan中...';

export const dataDeletion__select_all = (): string => 'すべて選択';

export const dataDeletion__select_at_least_one_deletion_selector = (): string => '少なくとも1つの削除selectorを選択してください。';

export const dataDeletion__select_factory_reset_items = (): string => '初期化の対象を選択';

export const dataDeletion__selection_presets = (): string => '選択プリセット';

export const endpointTypeDescription__connect_to_an_ollama_server = (): string => 'Ollamaサーバーへ接続';

export const endpointTypeDescription__connect_to_an_openai_compatible_api = (): string => 'OpenAI互換APIへ接続';

export const endpointTypeDescription__run_gguf_models_in_this_browser = (): string => 'GGUFモデルをブラウザ内で実行';

export const endpointTypeDescription__run_onnx_models_in_this_browser = (): string => 'ONNXモデルをブラウザ内で実行';

export const endpointTypeDescription__use_models_built_into_your_browser = (): string => 'ブラウザ内蔵のモデルを使用';

export const endpointTypeDescription__use_models_from_a_registered_connection = (): string => '登録した接続先のモデルを使用';

export const fileExplorer__add = (): string => '追加';
