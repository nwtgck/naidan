export const FeatureFlagsSettings__move_chat_on_send = (): string => '送信時にチャットを移動';

export const FeatureFlagsSettings__moves_active_chat_after_send = (): string => 'メッセージ送信後にアクティブなチャットを移動します。';

export const FeatureFlagsSettings__saves_tool_settings = (): string => 'グローバル、チャットグループ、チャットのツール設定を保存します。';

export const FeatureFlagsSettings__shell_disabled_details = (): string => 'このブラウザプロファイルでは無効です。有効にするとチャットツールメニューにブラウザ内シェルを戻します。';

export const FeatureFlagsSettings__shell_enabled_details = (): string => 'このブラウザプロファイルでは有効です。無効にするとチャットツールメニューからブラウザ内シェルを非表示にします。';

export const FeatureFlagsSettings__shell_in_browser = (): string => 'ブラウザ内シェル';

export const FeatureFlagsSettings__shows_folders_tab = (): string => '設定にフォルダタブを表示します。';

export const FeatureFlagsSettings__shows_generation_speed_in_chat = (): string => "チャットのメッセージに生成速度を表示します。";

export const FeatureFlagsSettings__shows_shell_in_chat_tools = (): string => 'チャットツールメニューにブラウザ内シェルを表示します。';

export const FeatureFlagsSettings__tool_config_persistence = (): string => 'ツール設定の永続化';

export const FeatureFlagsSettings__tool_persistence_disabled_details = (): string => '保存済み設定は有効なままです。グローバルとチャットグループ設定は読み取り専用となり、新しいチャット変更は現在のブラウザセッション中だけ維持されます。';

export const FeatureFlagsSettings__tool_persistence_enabled_details = (): string => 'グローバル、チャットグループ、チャットの上書きを保存します。無効にすると保存済み設定を維持したまま、新しいチャット変更は実行中だけ有効になります。';

export const FeatureFlagsSettings__use_fake_lm_endpoint = ({ endpointUrl }: { endpointUrl: string }): string => `${endpointUrl} を OpenAI 互換または Ollama のエンドポイントとして使用します。`;

export const FeatureFlagsSettings__uses_bundled_fake_lm = (): string => '同梱の Fake LM をエンドポイントテストに使用します。';

export const FeatureFlagsSettings__view_token_counts_and_measurement_intervals = (): string => "出力トークン数や計測区間も確認できます。表示した計測値は再読み込みまで残ります。";

export const FileExplorerBinaryPreview__byte_offset = (): string => "バイト位置";

export const FileExplorerBinaryPreview__byte_range = ({ start, end }: { start: number, end: number }): string => `${start.toLocaleString("ja")}〜${end.toLocaleString("ja")} バイト目（0 始まり）`;

export const FileExplorerBinaryPreview__file_changed = (): string => "ファイルが変更されました。続きを表示するには開き直してください。";

export const FileExplorerBinaryPreview__first_bytes = ({ count }: { count: number }): string => `先頭 ${count.toLocaleString('ja')} バイトを表示`;

export const FileExplorerBinaryPreview__go_to_offset = (): string => "移動";

export const FileExplorerBinaryPreview__show_as_text = (): string => 'テキストとして表示';

export const FileExplorerBinaryPreview__show_more = (): string => "続きを表示";

export const FileExplorerDelimitedView__could_not_display_as_a_table = (): string => '表として表示できませんでした。';

export const FileExplorerDelimitedView__no_complete_rows_to_display = (): string => '表示できる完全な行がありません。';

export const FileExplorerDelimitedView__row_column = ({ row, column }: { row: number; column: number }): string => `${row} 行、${column} 列`;

export const FileExplorerDelimitedView__save_table_changes = (): string => '表の変更を保存';

export const FileExplorerDelimitedView__show_more_rows = (): string => 'さらに行を表示';

export const FileExplorerDelimitedView__showing_part_of_the_file = (): string => 'ファイルの一部を表示しています。';

export const FileExplorerFileContent__save_as_utf8 = (): string => '元のファイルを保持するには、UTF-8のコピーとして保存します。';

export const FileExplorerFileContent__use_one_of_these_file_extensions = ({ extensions }: { extensions: string }): string => (
  `ファイルの拡張子は ${extensions} のいずれかにしてください。`
);

export const FileExplorerFileView__resize_tree = (): string => 'フォルダーツリーの幅を変更';

export const FileExplorerImageView__could_not_load_image = (): string => '画像を読み込めませんでした。';

export const FileExplorerImageView__edit_image = (): string => '画像を編集';

export const FileExplorerImageView__fit_image = (): string => '全体を表示';

export const FileExplorerImageView__zoom_in = (): string => '拡大';

export const FileExplorerImageView__zoom_out = (): string => '縮小';

export const FileExplorerModelView__architecture = (): string => 'アーキテクチャ';

export const FileExplorerModelView__copied = (): string => 'コピーしました';

export const FileExplorerModelView__copy_value = (): string => '値をコピー';

export const FileExplorerModelView__edit_value = (): string => '値を編集';

export const FileExplorerModelView__failed_to_copy_value = (): string => '値をコピーできませんでした';

export const FileExplorerModelView__failed_to_prepare_metadata_changes = (): string => 'メタデータの変更を保存する準備ができませんでした';

export const FileExplorerModelView__failed_to_read_metadata_value = (): string => 'メタデータの値を読み取れませんでした';

export const FileExplorerModelView__failed_to_read_model = (): string => 'モデルの詳細を読み取れませんでした';

export const FileExplorerModelView__file_offset = (): string => 'ファイル内の位置';

export const FileExplorerModelView__gguf_version = (): string => 'GGUFバージョン';

export const FileExplorerModelView__metadata = (): string => 'メタデータ';

export const FileExplorerModelView__next_page = (): string => '次のページ';

export const FileExplorerModelView__original_shape = (): string => '元の形状';

export const FileExplorerModelView__original_value = (): string => '元の値';

export const FileExplorerModelView__overview = (): string => '概要';

export const FileExplorerModelView__previous_page = (): string => '前のページ';

export const FileExplorerModelView__review_and_save = (): string => '確認して保存';

export const FileExplorerModelView__shard = (): string => '分割ファイル';

export const FileExplorerModelView__tensor_shape = (): string => '形状';

export const FileExplorerModelView__tensors = (): string => 'テンソル';

export const FileExplorerModelView__tokenizer = (): string => 'トークナイザー';

export const FileExplorerModelView__value = (): string => '値';

export const FileExplorerModelView__value_is_not_set = (): string => '値が設定されていません';

export const FileExplorerNewFileDialog__an_empty_file_with_this_name_exists = (): string => 'このフォルダーには同じ名前の空ファイルがあります。別の名前で作成できます。';

export const FileExplorerNewFileDialog__paste_one_file_at_a_time = (): string => 'ファイルは1つずつ貼り付けてください。';

export const FileExplorerNewFileDialog__paste_text_or_a_file = (): string => 'テキストやファイルをここに貼り付け';

export const FileExplorerNewFileDialog__remove_attachment = (): string => '添付ファイルを削除';

export const FileExplorerPatchView__change = (): string => '変更内容';

export const FileExplorerPatchView__new_line = (): string => '変更後の行';

export const FileExplorerPatchView__no_newline_at_end_of_file = (): string => 'ファイル末尾に改行がありません';

export const FileExplorerPatchView__old_line = (): string => '変更前の行';

export const FileExplorerPatchView__showing_source = (): string => 'パッチの原文を表示しています';

export const FileExplorerPreviewPanel__resize_preview = (): string => 'プレビューの幅を変更';

export const FileExplorerPreviewPanel__showing_the_beginning_of_this_file = (): string => "ファイルの先頭部分を表示しています。";

export const FileExplorerTextWrapButton__wrap_text = (): string => '行の折り返し';

export const GenerationSpeed__always_show_token_count_and_interval = (): string => "出力トークン数と計測区間を常時表示";

export const GenerationSpeed__could_not_save_display_settings = (): string => "表示設定を保存できませんでした。もう一度お試しください。";

export const GenerationSpeed__enable_again_in_developer_settings = (): string => "「設定 > 開発者向け > 実験的機能」から再び表示できます。";

export const GenerationSpeed__generation_details = (): string => "生成情報";

export const GenerationSpeed__generation_number = ({ n }: { n: number }): string => `${n}回目の生成`;

export const GenerationSpeed__input_tokens = (): string => "入力トークン数";

export const GenerationSpeed__llama_cpp_server_timings = (): string => "llama.cpp serverの生成中計測";

export const GenerationSpeed__llama_cpp_server_timings_help = (): string => "生成速度の表示が有効な場合に、次の応答から適用するグローバル設定です。自動検出は/propsを確認し、確認できなければ従来の計測を使います。";

export const GenerationSpeed__llama_cpp_server_timings_mode = ({ mode }: { mode: 'auto' | 'enabled' | 'disabled' }): string => {
  switch (mode) {
  case 'auto': return "自動検出";
  case 'enabled': return "常に要求";
  case 'disabled': return "要求しない";
  default: {
    const exhaustive: never = mode;
    throw new Error(`Unhandled timings mode: ${exhaustive}`);
  }
  }
};

export const GenerationSpeed__llama_cpp_server_timings_warning = (): string => "「常に要求」はチャットに使うすべてのOpenAI互換接続にtimings_per_tokenを送ります。非対応サーバーでは生成が拒否される場合があります。";

export const GenerationSpeed__measured_interval = ({ value }: { value: string }): string => `計測 ${value} 秒`;

export const GenerationSpeed__measured_units = ({ unit }: { unit: 'tokens' | 'characters' }): string => ({ tokens: "計測対象のトークン数", characters: "計測対象の受信文字数" }[unit]);

export const GenerationSpeed__measurement_description = ({ measurement }: { measurement: 'ollama_eval' | 'llama_cpp_predicted' | 'worker_sample_interval' | 'client_request' | 'received_text' }): string => ({
  ollama_eval: "Ollamaが返した出力数と生成時間から算出しています。ツール実行と入力処理の時間は含みません。",
  llama_cpp_predicted: "llama.cpp serverの生成処理の計測値です。ツール実行と入力処理の時間は含みません。",
  worker_sample_interval: "Worker内のトークン採取間隔から算出しています。最初のトークンと生成終了トークンは除外します。実行環境や配送の待ち時間も含み、ネイティブ処理だけの速度ではありません。",
  client_request: "返されたトークン数とリクエスト時間から算出した概算の実効速度です。待機・入力処理・通信・クライアント処理を含み、生成処理だけの速度ではありません。",
  received_text: "受信テキストのUnicodeコードポイント数による概算です。取得できる思考やツール引数も数えます。通信やクライアントの遅延を含み、トークン生成速度ではありません。",
}[measurement]);

export const GenerationSpeed__measurement_interval = (): string => "計測区間";

export const GenerationSpeed__not_measured = (): string => "計測なし";

export const GenerationSpeed__output_token_count = ({ value }: { value: string }): string => `出力 ${value} tok`;

export const GenerationSpeed__output_tokens = (): string => "出力トークン数";

export const GenerationSpeed__rate = ({ value, unit, approximate }: { value: string, unit: 'tokens' | 'characters', approximate: boolean }): string => `${approximate ? '≈' : ''}${value} ${{ tokens: 'tok/s', characters: "文字/s" }[unit]}`;

export const GenerationSpeed__scope = ({ scope, live, nCalls }: { scope: 'current' | 'turn' | 'last' | 'last_sample', live: boolean, nCalls: number }): string  => {
  if (live) {
    return "計測中・現在の生成";
  }
  switch (scope) {
  case 'last_sample': return "生成完了・最後に計測した値";
  case 'turn': return "生成完了・一連のモデル生成";
  case 'current': case 'last': return nCalls === 1 ? "生成完了" : "生成完了・最後のモデル生成";
  default: {
    const exhaustive: never = scope;
    throw new Error(`Unhandled scope: ${exhaustive}`);
  }
  }
};

export const GenerationSpeed__seconds = ({ value }: { value: string }): string => `${value} 秒`;

export const GenerationSpeed__show_generation_speed = (): string => "生成速度を表示";

export const GenerationSpeed__speed = (): string => "速度";

export const GenerationSpeed__token_count_and_measurement_interval = (): string => "トークン数と計測区間";

export const GlobalSearchModal__all = (): string => 'すべて';

export const GlobalSearchModal__alt_branch = (): string => '別ブランチ';

export const GlobalSearchModal__assistant = (): string => 'アシスタント';

export const GlobalSearchModal__chat = (): string => 'チャット';

export const GlobalSearchModal__chat_count = ({ count }: { count: number }): string => `${count}件のチャット`;

export const GlobalSearchModal__chats_found = ({ count }: { count: number }): string => `${count}件のチャット`;

export const GlobalSearchModal__clear_all_filters = (): string => 'すべてのフィルターを解除';

export const GlobalSearchModal__context = (): string => 'コンテキスト';

export const GlobalSearchModal__current_thread = (): string => '現在のスレッド';

export const GlobalSearchModal__filter_by_group = (): string => 'グループで絞り込む';

export const GlobalSearchModal__filtered_chat = (): string => '絞り込み対象のチャット';

export const GlobalSearchModal__full = (): string => 'すべて';

export const GlobalSearchModal__groups = (): string => 'グループ';

export const GlobalSearchModal__navigate = (): string => '移動';

export const GlobalSearchModal__no_groups_available = (): string => '利用できるグループがありません';

export const GlobalSearchModal__no_results_for = ({ query }: { query: string }): string => `「${query}」に一致する結果はありません`;

export const GlobalSearchModal__off = (): string => 'オフ';

export const GlobalSearchModal__on = (): string => 'オン';

export const GlobalSearchModal__peek = (): string => '一時表示';

export const GlobalSearchModal__preview = (): string => 'プレビュー';

export const GlobalSearchModal__role = (): string => 'ロール';

export const GlobalSearchModal__scanning_content = (): string => '内容を検索中…';

export const GlobalSearchModal__search = (): string => '検索';

export const GlobalSearchModal__search_chats_and_messages = (): string => 'チャットとメッセージを検索…';

export const GlobalSearchModal__select = (): string => '選択';

export const GlobalSearchModal__title_only = (): string => 'タイトルのみ';

export const GlobalSearchModal__total_matches = ({ count }: { count: number }): string => `合計${count}件一致`;

export const GlobalSearchModal__type_to_search = (): string => '検索語を入力してください…';

export const GlobalSearchModal__user = (): string => 'ユーザー';

export const GlobalToolsSettings__global_settings = (): string => 'グローバル設定';

export const GlobalToolsSettings__tool_defaults_can_be_overridden = (): string => 'すべてのチャットに適用する既定値を設定します。チャットグループや個別のチャットでは、各ツールを個別に上書きできます。';

export const GlobalToolsSettings__tool_settings_may_reset_after_updates = (): string => 'ツール設定は実験的な機能です。Naidanの更新により、設定が既定値に戻ることがあります。';

export const GlobalToolsSettings__tools = (): string => 'ツール';

export const HistoryManipulationModal__add_first_message = (): string => '最初のメッセージを追加';

export const HistoryManipulationModal__add_message_after = (): string => '後にメッセージを追加';

export const HistoryManipulationModal__append_message = (): string => 'メッセージを末尾に追加';

export const HistoryManipulationModal__apply_changes = (): string => '変更を適用';

export const HistoryManipulationModal__applying_changes_creates_a = (): string => '変更を適用するとルートから';

export const HistoryManipulationModal__attach_media = (): string => 'メディアを添付';

export const HistoryManipulationModal__branch_saved_retry_system_prompt = (): string => "分岐は保存されました。システムプロンプトをもう一度適用できます。";

export const HistoryManipulationModal__chat_changed_your_edits_are_kept = (): string => 'チャットが変更されたか更新中のため、編集内容を保存できませんでした。編集内容はこの画面に残っています。必要な内容をコピーしてから閉じ、編集画面を開き直してください。';

export const HistoryManipulationModal__chat_system_prompt = (): string => 'チャットのシステムプロンプト';

export const HistoryManipulationModal__copy_message = (): string => 'メッセージをコピー';

export const HistoryManipulationModal__discard = (): string => '破棄';

export const HistoryManipulationModal__enter_system_prompt_content = (): string => 'システムプロンプトの内容を入力...';

export const HistoryManipulationModal__forge_empty_history = (): string => '空の履歴を作成';

export const HistoryManipulationModal__from_the_root_the_original_conversation_remains_preserved = (): string => 'が作成されます。元の会話は保持されます。';

export const HistoryManipulationModal__inherited = (): string => '継承';

export const HistoryManipulationModal__manipulate_full_chat_history_a_new_branch_will_be_created = (): string => 'チャット履歴全体を編集します。新しいブランチが作成されます。';

export const HistoryManipulationModal__message_list = (): string => 'メッセージ一覧';

export const HistoryManipulationModal__new_branch = (): string => '新しいブランチ';

export const HistoryManipulationModal__no_system_prompt_inherited = (): string => '継承されたシステムプロンプトはありません。';

export const HistoryManipulationModal__parent_prompt_cleared = (): string => '親プロンプトを消去済み';

export const HistoryManipulationModal__remove_message = (): string => 'メッセージを削除';

export const HistoryManipulationModal__retry_system_prompt = (): string => "システムプロンプトを再適用";

export const HistoryManipulationModal__super_edit = (): string => 'スーパー編集';

export const HistoryManipulationModal__switch_role = (): string => 'ロールを切り替える';

export const HistoryManipulationModal__system_prompt_changes_apply_to_all_branches = (): string => "システムプロンプトの変更は、このチャットのすべての分岐に適用されます。";

export const HistoryManipulationModal__system_prompt_resolution = (): string => 'システムプロンプトの解決結果';

export const HistoryManipulationModal__this_chat_will_not_use_any_system_instructions = (): string => 'このチャットではシステム指示を使用しません。';

export const HistoryManipulationModal__thoughts = (): string => '思考';

export const HistoryManipulationModal__type_message_content = (): string => 'メッセージ内容を入力...';

export const HomeWelcome__chat_groups = (): string => "チャットグループ";

export const HomeWelcome__conversations_are_stored_on_this_device = (): string => "会話はこの端末に保存されます。";

export const HomeWelcome__conversations_in_memory_are_cleared_on_reload = (): string => "会話はメモリ内に保存され、ページの再読み込みで消去されます。";

export const HomeWelcome__could_not_create_chat_try_again = (): string => "チャットを作成できませんでした。もう一度お試しください。";

export const HomeWelcome__could_not_open_chat_try_again = (): string => "チャットを開けませんでした。もう一度お試しください。";

export const HomeWelcome__extract_zip_and_open_index_html_in_your_browser = (): string => "ZIPを展開して、index.htmlをブラウザで直接開く（file://）";

export const HomeWelcome__how_to_open_the_portable_html_edition = (): string => "ポータブルHTML版の開き方";

export const HomeWelcome__most_recently_updated = (): string => "更新順";

export const HomeWelcome__no_http_server_setup_required = (): string => "HTTPサーバーの準備は不要";

export const HomeWelcome__recent_chats = (): string => "最近のチャット";

export const HomeWelcome__start_a_new_chat = (): string => "新しいチャットを始める";

export const HttpHeadersEditor__add_header = (): string => "ヘッダーを追加";

export const HttpHeadersEditor__http_headers = (): string => "HTTPヘッダー";

export const HttpHeadersEditor__name = (): string => "名前";

export const HttpHeadersEditor__remove_header = (): string => "ヘッダーを削除";

export const HttpHeadersEditor__value = (): string => "値";

export const HuggingFaceDownloadFailureHint__hints_for_resolving_this_error = (): string => 'エラーを解決するヒント';

export const ImageBenchmarkResult__generated_image = (): string => '生成された画像';

export const ImageBenchmarkResult__image_memory_limit_reached = (): string => '画像の保持容量の上限に達したため、この画像は保持されていません。';

export const ImageBenchmarkResult__image_not_retained = (): string => 'この実行の最終画像は保持されていません。';

export const ImageBenchmarkResult__no_image = (): string => 'この実行の最終画像はありません。';

export const ImageCompositionFields__model_configuration_slot = (): string => "モデル構成のスロット";

export const ImageCompositionFields__shared = (): string => "共通";

export const ImageCompositionModeSelect__input_mode = (): string => "入力方法";

export const ImageConjuringLoader__generating_image = (): string => '画像を生成中...';

export const ImageConjuringLoader__generating_images = (): string => '画像を生成中...';

export const ImageConjuringLoader__image_count = ({ current, total }: { current: number; total: number }): string => `画像 ${current} / ${total}`;

export const ImageConjuringLoader__steps = (): string => 'ステップ';

export const ImageDownloadButton__download_image = (): string => '画像をダウンロード';

export const ImageDownloadButton__embed_prompt_seed_etc = (): string => 'プロンプトやシードなどを埋め込みます。';

export const ImageDownloadButton__more_options = (): string => 'その他のオプション';

export const ImageDownloadButton__not_supported_for_this_format = (): string => 'この形式ではサポートされていません';

export const ImageDownloadButton__with_metadata = (): string => 'メタデータ付き';

export const ImageDownloadMenu__download = (): string => "ダウンロード";

export const ImageDownloadMenu__download_options = (): string => "ダウンロードの設定";

export const ImageDownloadMenu__downloaded_copy_only = (): string => "ダウンロードする画像にだけ適用します。保存済みの画像は変わりません。";

export const ImageDownloadMenu__image_format = (): string => "画像形式";

export const ImageDownloadMenu__include_generation_settings = (): string => "生成設定を埋め込む";

export const ImageEditor__apply_resize = (): string => 'サイズ変更を適用';

export const ImageEditor__black = (): string => '黒';

export const ImageEditor__close = (): string => '閉じる';

export const ImageEditor__close_and_discard_unsaved_changes = (): string => '未保存の変更があります。閉じて破棄しますか？';

export const ImageEditor__crop = (): string => '切り抜き';

export const ImageEditor__crop_to_selection = (): string => '選択範囲に切り抜く';
