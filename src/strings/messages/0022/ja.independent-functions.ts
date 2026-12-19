export const translation__detect_language = (): string => "言語を検出";

export const translation__easy_japanese = (): string => "やさしい日本語";

export const translation__enter_source_text = (): string => "翻訳する文章を入力";

export const translation__find_translation_models = (): string => "翻訳モデルを見つける";

export const translation__glossary = (): string => "用語集";

export const translation__japanese_style = (): string => "日本語の文体";

export const translation__model_selection_help = (): string => "モデルを追加したら「翻訳に使う」を選んでください。チャットの既定モデルは変更されません。";

export const translation__model_unreadable = (): string => "モデルを読み取れませんでした。モデルファイルが利用できる状態か確認してください。";

export const translation__models_on_your_device = (): string => '手元のモデル';

export const translation__no_matching_languages = (): string => '一致する言語はありません';

export const translation__plain_style = (): string => "常体（だ・である）";

export const translation__polite_style = (): string => "敬体（です・ます）";

export const translation__preferences_not_saved = (): string => "設定を保存できませんでした。以前の選択は変更されていません。もう一度選んでください。";

export const translation__preparing_model = (): string => "モデルを準備中…";

export const translation__previous_translation = (): string => '前回の訳文';

export const translation__privacy_notice = (): string => "モデルと言語のみ保存します。原文・訳文・追加のオプションは保存しません。";

export const translation__processing_source = (): string => "原文を処理中…";

export const translation__reference_context = (): string => "参考にする文脈";

export const translation__remove_term = (): string => "用語を削除";

export const translation__reserved_tokens_not_allowed = (): string => "原文・文脈・用語集に、<|plamo:で始まる予約トークンは使用できません。";

export const translation__runtime_busy = (): string => "別の処理がモデルの実行環境を使用しています。";

export const translation__runtime_unavailable = (): string => "この環境では実行できません。翻訳モデルの設定を確認してください。";

export const translation__search_languages = (): string => '言語を検索';

export const translation__selected_model = (): string => "選択中";

export const translation__source_language = (): string => "翻訳元の言語";

export const translation__source_term = (): string => "原語";

export const translation__source_text = (): string => "原文";

export const translation__source_too_long = (): string => "入力と出力がモデルのコンテキスト長を超えています。原文を分割するか、モデル設定でコンテキスト長を調整してください。";

export const translation__stop = (): string => "停止";

export const translation__stopping = (): string => "停止中…";

export const translation__supported_models_help = (): string => "PLaMo 3 Translateに対応しています。選択時に翻訳用テンプレートを確認します。共有のモデル一覧には、他の用途のモデルも表示されます。";

export const translation__swap_languages = (): string => "言語を入れ替える（翻訳元の言語の指定が必要です）";

export const translation__target_language = (): string => "翻訳先の言語";

export const translation__translate = (): string => "翻訳する";

export const translation__translated_term = (): string => "訳語";

export const translation__translated_text = (): string => "訳文";

export const translation__translating = (): string => "翻訳中…";

export const translation__translation = (): string => "翻訳";

export const translation__translation_appears_here = (): string => "ここに訳文が表示されます";

export const translation__translation_complete = (): string => "翻訳が完了しました";

export const translation__translation_failed = (): string => "翻訳に失敗しました。モデルと実行環境の設定を確認して再試行してください。";

export const translation__translation_options = (): string => "翻訳のオプション";

export const translation__translation_stopped = (): string => "停止しました。表示されている訳文は途中までの結果です。";

export const translation__translation_truncated = (): string => "出力の上限に達しました。原文を分割して翻訳し直してください。";

export const translation__unexpected_model_output = (): string => "モデルが翻訳以外の未対応の応答を返しました。";

export const translation__unsupported_model = (): string => "対応する翻訳用テンプレートを確認できません。PLaMo 3 TranslateのGGUFモデルを選んでください。";

export const translation__use_for_translation = (): string => "翻訳に使う";

export const translation__waiting_for_translation = (): string => "最初の訳文を待っています…";

export const useAppEntry__could_not_open_model_browser = () => "モデルの一覧を開けませんでした。";

export const useAudioTranscriptionPreferences__could_not_save_auto_copy = (): string => '自動コピーの設定を保存できませんでした。もう一度お試しください。';

export const useAudioTranscriptionPreferences__could_not_save_microphone_segment_length = (): string => "マイク認識区間の上限を保存できませんでした。";

export const useAudioTranscriptionPreferences__could_not_save_model_auto_load = (): string => "モデルの自動読み込み設定を保存できませんでした。";

export const useAudioTranscriptionPreferences__could_not_save_model_selection = (): string => "選択した文字起こしモデルを保存できませんでした。";

export const useAudioTranscriptionPreferences__could_not_save_recognition_language = (): string => "音声の言語を保存できませんでした。";

export const useBinaryActions__delete_binary_object = (): string => 'バイナリオブジェクトを削除しますか？';

export const useBinaryActions__delete_binary_object_warning = ({ name }: { name: string }): string => (
  `「${name}」を削除しますか？この操作は取り消せません。このファイルを参照するチャットメッセージでは、ファイルが見つからない状態になります。`
);

export const useBinaryActions__delete_permanently = (): string => '完全に削除';

export const useChatLifecycle__chat_was_deleted = ({ chatTitle }: {
  readonly chatTitle:
    | { readonly type: 'titled', readonly value: string }
    | { readonly type: 'untitled' },
}): string => {
  switch (chatTitle.type) {
  case 'titled':
    return `「${chatTitle.value}」を削除しました`;
  case 'untitled':
    return '「無題」を削除しました';
  default: {
    const _ex: never = chatTitle;
    return _ex;
  }
  }
};

export const useChatLifecycle__undo = (): string => '元に戻す';

export const useChatOrganization__copy_of_chat_group = ({ groupName }: { groupName: string }): string => `「${groupName}」のコピー`;

export const useImageGeneration__failed_to_generate_image = (): string => '画像を生成できませんでした。';

export const useImageGeneration__failed_to_reencode_image = ({ format }: { format: string }): string => `画像を ${format} に再エンコードできなかったため、元の形式を使用します`;

export const useImageGeneration__no_suitable_image_generation_model_found = (): string => '適切な画像生成モデルが見つかりません（x/z-image-turbo: で始まるモデル）';

export const useLocalModelStart__could_not_save_the_default_model_your_chat_is_ready = (): string => 'デフォルトモデルを保存できませんでした。チャットは使用できます。';

export const usePrompt__prompt = (): string => '入力';

export const useSettings__data_successfully_imported_from_url = (): string => 'URLからデータをインポートしました。';

export const useSettings__failed_to_fetch_models_for_settings = (): string => '設定用のモデル一覧を取得できませんでした';

export const useSettings__failed_to_import_data_from_url = (): string => 'URLからデータをインポートできませんでした。';

export const useSettings__invalid_storage_type_falling_back_to_default_detection = (): string => 'localStorageに無効なストレージ種別が見つかりました。既定の検出処理へ切り替えます。';

export const useSettings__ok = (): string => 'OK';

export const useSettings__request_to_use_storage_type_was_ignored = ({ savedStorageType, requestedStorageType }: { savedStorageType: string; requestedStorageType: string }): string => (
  `ストレージ種別はすでに「${savedStorageType}」に設定されています。クエリパラメータによる「${requestedStorageType}」の使用要求は無視されました。`
);

export const useSettings__storage_already_initialized = (): string => 'ストレージは初期化済みです';

export const useSettings__storage_type_is_already_set_and_requested_type_was_ignored = ({ savedStorageType, requestedStorageType }: { savedStorageType: string; requestedStorageType: string }): string => (
  `ストレージ種別はすでに「${savedStorageType}」に設定されています。クエリパラメータで要求された「${requestedStorageType}」は無視されました。`
);

export const volumes__access_mode = (): string => 'アクセスモード';

export const volumes__active_count = ({ count }: { count: number }): string => `${count}件使用中`;

export const volumes__add_folder = (): string => 'フォルダを追加';

export const volumes__add_folder_requires_chromium = (): string => 'フォルダの追加にはChromium系ブラウザが必要です';

export const volumes__add_or_copy_folder_into_browser_storage = (): string => 'フォルダを追加するか、ブラウザのストレージにコピーしてください。';

export const volumes__ai_can_read_and_modify_files = (): string => 'AIはファイルを読み取り、変更できます';

export const volumes__ai_can_read_not_write = (): string => 'AIはファイルを読み取れますが、書き込めません';

export const volumes__cancel = (): string => 'キャンセル';

export const volumes__change_access_later = (): string => 'フォルダ設定で後から変更できます。';

export const volumes__choose_access_level = (): string => 'アクセスレベルを選択';

export const volumes__chromium_browser_over_https = (): string => 'Chrome、Edge、Brave、Opera、Vivaldi、Arc のいずれかを HTTPS 接続で使用してください。';

export const volumes__configure = (): string => '設定';

export const volumes__copied = (): string => 'コピー済み';

export const volumes__copied_folder = (): string => 'コピーしたフォルダ';

export const volumes__copy_does_not_change_disk_files = (): string => 'コピーを作成するため、ディスク上のファイルはそのまま維持されます。';

export const volumes__copy_folder = (): string => 'フォルダをコピー';

export const volumes__copy_is_stored_in_browser_opfs = (): string => (
  'コピーはブラウザのオリジン分離されたプライベートストレージ（OPFS）に保存され、セッションをまたいで維持され、オフラインでも利用できます。'
);

export const volumes__copy_single_file_instead = (): string => '代わりに単一ファイルをコピー';

export const volumes__copying_file_to_browser = (): string => 'ファイルをブラウザにコピーしています...';

export const volumes__copying_folder_to_browser = (): string => 'フォルダをブラウザにコピーしています...';

export const volumes__delete = (): string => '削除';

export const volumes__delete_folder = (): string => 'フォルダを削除';

export const volumes__delete_folder_warning = ({ name }: { name: string }): string => (
  `「${name}」を削除しますか？ブラウザにコピーされたデータは完全に削除されます。`
);

export const volumes__drop_to_copy_to_browser = (): string => 'ドロップしてブラウザにコピー';

export const volumes__failed_to_add_folder = (): string => 'フォルダの追加に失敗しました';

export const volumes__failed_to_add_folder_with_error = ({ errorMessage }: { errorMessage: string }): string => `フォルダの追加に失敗しました: ${errorMessage}`;

export const volumes__failed_to_copy = ({ errorMessage }: { errorMessage: string }): string => `コピーに失敗しました: ${errorMessage}`;

export const volumes__failed_to_copy_file = ({ errorMessage }: { errorMessage: string }): string => `ファイルのコピーに失敗しました: ${errorMessage}`;

export const volumes__failed_to_copy_folder = ({ errorMessage }: { errorMessage: string }): string => `フォルダのコピーに失敗しました: ${errorMessage}`;

export const volumes__failed_to_delete_folder = (): string => 'フォルダの削除に失敗しました';

export const volumes__failed_to_load_folders = (): string => 'フォルダの読み込みに失敗しました';

export const volumes__failed_to_remove_folder = (): string => 'フォルダの削除に失敗しました';

export const volumes__failed_to_rename_folder = (): string => 'フォルダ名の変更に失敗しました';

export const volumes__failed_to_update_path_settings = (): string => 'パス設定の更新に失敗しました';

export const volumes__file_copied_to_your_folders = ({ name }: { name: string }): string => `「${name}」をフォルダにコピーしました`;

export const volumes__file_progress = ({ processed, total }: { processed: number; total: number }): string => `${processed} / ${total} ファイル`;

export const volumes__folder_added_to_your_folders = ({ name }: { name: string }): string => `「${name}」をフォルダに追加しました`;

export const volumes__folder_deleted = (): string => 'フォルダを削除しました';

export const volumes__folder_is_no_longer_in_use = ({ name }: { name: string }): string => `「${name}」の使用を停止しました`;

export const volumes__folder_is_now_in_use = ({ name }: { name: string }): string => `「${name}」を使用しています`;

export const volumes__folder_or_file = (): string => 'フォルダまたはファイル';

export const volumes__folder_removed = (): string => 'フォルダを解除しました';

export const volumes__folders = (): string => 'フォルダ';

export const volumes__give_ai_access_to_files_in_your_folders = (): string => 'AIにフォルダ内のファイルへのアクセスを許可します';

export const volumes__imported_folder = (): string => 'インポートしたフォルダ';

export const volumes__in_use = (): string => '使用中';

export const volumes__in_use_globally = (): string => '全体で使用中';

export const volumes__linked = (): string => 'リンク済み';

export const volumes__linked_folder = (): string => 'リンクしたフォルダ';

export const volumes__linking_external_folders_not_supported = (): string => 'このブラウザでは外部フォルダのリンクはサポートされていません。';

export const volumes__more_actions = (): string => 'その他の操作';

export const volumes__mount_path_already_in_use = (): string => 'マウントパスはすでに使用されています';

export const volumes__name_cannot_be_empty = (): string => '名前を空にはできません';

export const volumes__no_folders_configured = (): string => 'フォルダが設定されていません';

export const volumes__not_in_use = (): string => '未使用';

export const volumes__not_in_use_globally = (): string => '全体では未使用';

export const volumes__not_supported_in_browser_or_context = (): string => 'このブラウザまたは実行環境ではサポートされていません。';

export const volumes__opfs_not_supported = (): string => 'このブラウザではOPFSがサポートされていません。';

export const volumes__original_folder_is_never_touched = (): string => '元のフォルダは変更されません';

export const volumes__path = (): string => 'パス';

export const volumes__path_settings_updated = (): string => 'パス設定を更新しました';

export const volumes__permission_denied_folder_may_not_be_accessible = (): string => 'アクセスが拒否されました。フォルダを利用できない可能性があります。';

export const volumes__read_only = (): string => '読み取り専用';

export const volumes__read_write = (): string => '読み書き';

export const volumes__remove = (): string => '解除';

export const volumes__remove_folder = (): string => 'フォルダを解除';

export const volumes__remove_folder_warning = ({ name }: { name: string }): string => (
  `「${name}」を解除しますか？このフォルダの使用を停止しますが、元のファイルには影響しません。`
);

export const volumes__rename = (): string => '名前を変更';

export const volumes__save = (): string => '保存';

export const volumes__save_changes = (): string => '変更を保存';

export const volumes__stop_using = (): string => '使用を停止';

export const volumes__use = (): string => '使用';

export const volumes__what_is_copy_folder = (): string => 'フォルダのコピーとは？';

export const volumes__why_add_folder_disabled = (): string => 'フォルダを追加できない理由';

export const weshTerminal__cancel = (): string => 'キャンセル';

export const weshTerminal__close_session = (): string => 'セッションを閉じる';

export const weshTerminal__close_session_aria = (): string => 'セッションを閉じる';

export const weshTerminal__close_session_question = (): string => 'セッションを閉じますか？';

export const weshTerminal__close_terminal = (): string => 'ターミナルを閉じる';

export const weshTerminal__debug_terminal = (): string => 'デバッグターミナル';

export const weshTerminal__initializing_worker = (): string => 'Worker を初期化しています…';

export const weshTerminal__new = (): string => '新規';

export const weshTerminal__no_sessions_press_new_to_start_a_worker_backed_shell = (): string => 'セッションがありません。「新規」を押して Worker ベースのシェルを開始してください。';

export const weshTerminal__session = ({ sessionNumber }: { sessionNumber: number }): string => `セッション ${sessionNumber}`;

export const weshTerminal__this_will_dispose_the_worker_and_lose_the_session_history_continue = (): string => 'Worker を破棄し、セッション履歴が失われます。続行しますか？';

export const weshTerminal__wesh_terminal = (): string => 'Wesh ターミナル';

export const workflow__add_field = (): string => "フィールドを追加";

export const workflow__add_item = (): string => "項目を追加";

export const workflow__add_message = (): string => "メッセージを追加";

export const workflow__add_numbers = (): string => '加算 (+)';

export const workflow__add_reference_image = (): string => "参照画像を追加";

export const workflow__add_step = (): string => "ステップを追加";

export const workflow__add_text_part = (): string => "テキストを追加";

export const workflow__all_conditions = (): string => 'すべての条件を満たす';

export const workflow__allow = (): string => "この実行で許可";

export const workflow__any_condition = (): string => 'いずれかの条件を満たす';

export const workflow__append_messages = (): string => "生成前に追加するメッセージ";

export const workflow__apply = (): string => "適用";

export const workflow__apply_image_model_selection = (): string => "このモデル選択を適用";

export const workflow__arithmetic = (): string => '数値を計算';

export const workflow__array = (): string => "リスト";

export const workflow__at_least = (): string => '以上（≥）';

export const workflow__at_most = (): string => '以下（≤）';

export const workflow__audio_connection_permission = (): string => "ローカルでの音声生成を許可しますか？";

export const workflow__audio_generation_limit = (): string => "音声生成が上限に達したとき";

export const workflow__audio_outputs_help = (): string => "出力はaudio（WAVファイル）、metadata（実際の形式と終了理由）、complete（正常に生成を終えたか）です。ワークフローを停止した場合、生成中の音声は常に破棄します。";

export const workflow__audio_reference_help = (): string => "ファイル読み取りや前の音声生成Stepのバイナリ出力を接続します。参照音声は16 MiB以下・30秒以下にしてください。自動では切り詰めません。";

export const workflow__back_to_chats = (): string => "チャットへ戻る";

export const workflow__back_to_editor = (): string => "編集画面に戻る";

export const workflow__backup_contains_content = (): string => "全内容のエクスポートには、入力内容・接続設定・認証情報が含まれる可能性があります。共有する前に確認してください。";

export const workflow__body = (): string => "繰り返すステップ";

export const workflow__boolean = (): string => "真偽値";

export const workflow__call_tool = (): string => "ツール呼び出し";

export const workflow__cancel = (): string => "キャンセル";

export const workflow__cancelled = (): string => "停止";

export const workflow__choices_help = (): string => "異なる選択肢を2～10個、各1行の文字列で指定します。選択した文字列が出力になります。";

export const workflow__choose_value = (): string => "値を選択";

export const workflow__clear_results = (): string => "結果表示を閉じる";

export const workflow__close_result = (): string => "結果を閉じる";

export const workflow__collect_results = (): string => "各回の結果を収集";

export const workflow__compare_numbers = (): string => '数値を比較';

export const workflow__completed = (): string => "完了";

export const workflow__compose_json = (): string => "JSONを組み立てる";

export const workflow__condition = (): string => "条件";

export const workflow__confirm_clear = (): string => "現在の結果表示を閉じますか？保存済みの実行履歴とフォルダへ書き出したファイルは残ります。一時ファイルは通常のライフサイクルに従います。";

export const workflow__confirm_delete = (): string => "保存した定義を削除しますか？生成済みのファイルは削除しません。";

export const workflow__confirm_discard = (): string => "未適用のJSONや未保存の変更を破棄しますか？";
