export const LmParametersEditor__presence_penalty = (): string => 'Presence Penalty';

export const LmParametersEditor__reset_all = (): string => 'すべてリセット';

export const LmParametersEditor__reset_to_default = (): string => '既定値に戻す';

export const LmParametersEditor__stop_sequences_json_array = (): string => '停止シーケンス（JSON配列）';

export const LmParametersEditor__temperature = (): string => 'Temperature';

export const LmParametersEditor__top_p = (): string => 'Top P';

export const LmToolsSettings__changes_apply_to_this_browser_session_only_while_tool_config_persistence_is_disabled = (): string => 'ツール設定の永続化が無効な間、変更はこのブラウザセッションにのみ適用されます。';

export const LmToolsSettings__failed_to_save_chat_tool_settings = (): string => 'チャットのツール設定を保存できませんでした。';

export const LocalModelPreparation__local_files = (): string => "ローカルファイル";

export const LocalModelSelectionDialog__cancel = (): string => 'キャンセル';

export const LocalModelSelectionDialog__choose_a_model_configuration = (): string => 'モデル構成を選択';

export const LocalModelSelectionDialog__could_not_start_the_model_try_again = (): string => 'モデルを開始できませんでした。もう一度お試しください。';

export const LocalModelSelectionDialog__start = (): string => '開始';

export const LocalModelSelectionDialog__these_files_contain_multiple_model_configurations = (): string => 'これらのファイルから使用するモデル構成を選んでください。';

export const Logo__naidan_logo = (): string => 'Naidan ロゴ';

export const MessageActions__compare_versions = (): string => 'バージョンを比較';

export const MessageActions__copied = (): string => 'コピーしました';

export const MessageActions__copy_link = (): string => 'リンクをコピー';

export const MessageActions__copy_message = (): string => 'メッセージをコピー';

export const MessageActions__copy_raw = (): string => '未加工データをコピー';

export const MessageActions__edit_message = (): string => 'メッセージを編集';

export const MessageActions__failed_to_copy_message_link = (): string => 'メッセージへのリンクをコピーできませんでした。';

export const MessageActions__fork_chat = (): string => 'チャットを分岐';

export const MessageActions__message_link_copied = (): string => 'メッセージへのリンクをクリップボードにコピーしました。';

export const MessageActions__more_actions = (): string => 'その他の操作';

export const MessageActions__more_message_tools = (): string => 'その他のメッセージツール';

export const MessageActions__regenerate_response = (): string => '応答を再生成';

export const MessageActions__resend_message = (): string => 'メッセージを再送信';

export const MessageDiffModal__base = (): string => '基準';

export const MessageDiffModal__comparing_base_version = ({ version }: { version: number }): string => `基準 v${version} と比較`;

export const MessageDiffModal__copied = (): string => 'コピーしました';

export const MessageDiffModal__copy_result = (): string => '結果をコピー';

export const MessageDiffModal__copy_this_version = (): string => 'このバージョンをコピー';

export const MessageDiffModal__diff_on = (): string => '差分表示オン';

export const MessageDiffModal__exclude_from_diff = (): string => '差分から除外';

export const MessageDiffModal__include = (): string => '含める';

export const MessageDiffModal__include_in_diff = (): string => '差分に含める';

export const MessageDiffModal__loading_more_versions = (): string => 'さらにバージョンを読み込み中...';

export const MessageDiffModal__message_history_and_compare = (): string => 'メッセージ履歴と比較';

export const MessageDiffModal__off = (): string => 'オフ';

export const MessageDiffModal__reset_selection = (): string => '選択をリセット';

export const MessageDiffModal__select_versions_to_compare_differences = (): string => '差分を比較するバージョンを選択してください';

export const MessageDiffModal__skip = (): string => '除外';

export const MessageDiffModal__target = (): string => '比較先';

export const MessageDiffModal__target_version = ({ version }: { version: number }): string => `比較先 v${version}`;

export const MessageEditBranchAction__choose_how_to_branch = (): string => "分岐方法を選択";

export const MessageEditBranchAction__generate_a_reply_after_saving = (): string => "保存して回答を生成します。";

export const MessageEditBranchAction__save_and_branch = (): string => "保存して分岐";

export const MessageEditBranchAction__save_without_generating_a_reply = (): string => "回答を生成せずに保存します。";

export const MessageItem__cancel = (): string => 'キャンセル';

export const MessageItem__clear = (): string => '消去';

export const MessageItem__clear_all_text = (): string => 'すべてのテキストを消去';

export const MessageItem__download_image = (): string => '画像をダウンロード';

export const MessageItem__generation_failed = (): string => '生成に失敗しました';

export const MessageItem__high = (): string => '高';

export const MessageItem__image_generated = (): string => '画像を生成しました。';

export const MessageItem__image_missing = ({ fileName, fileSize }: { fileName: string; fileSize: string }): string => (
  `画像が見つかりません（${fileName}）- ${fileSize}`
);

export const MessageItem__low = (): string => '低';

export const MessageItem__medium = (): string => '中';

export const MessageItem__more_message_tools = (): string => 'その他のメッセージツール';

export const MessageItem__off = (): string => 'オフ';

export const MessageItem__open_advanced_editor = (): string => '高度なエディタを開く';

export const MessageItem__options_tools = (): string => 'オプション／ツール';

export const MessageItem__retry = (): string => '再試行';

export const MessageItem__send_and_branch = (): string => '送信して分岐';

export const MessageItem__stop_generation = (): string => '生成を停止';

export const MessageItem__think = (): string => '思考';

export const MessageItem__think_disabled = (): string => '思考：無効';

export const MessageItem__think_effort_note = ({ effortLabel }: { effortLabel: string }): string => `思考：${effortLabel}\n（モデルによっては指定した思考レベルが無視される場合があります）`;

export const MessageItem__tools = (): string => 'ツール';

export const MessageItem__update_and_branch = (): string => '更新して分岐';

export const MessageItem__you = (): string => 'あなた';

export const MessagePartsEditor__add_part = (): string => "パートを追加";

export const MessagePartsEditor__arguments_are_not_valid_json = (): string => "引数は有効な JSON ではありません。";

export const MessagePartsEditor__arguments_json = (): string => "引数（JSON）";

export const MessagePartsEditor__attachment = (): string => "添付ファイル";

export const MessagePartsEditor__call_id = (): string => "呼び出し ID";

export const MessagePartsEditor__cancelled = (): string => "キャンセル";

export const MessagePartsEditor__complete = (): string => "完了";

export const MessagePartsEditor__could_not_apply_the_edit_your_draft_is_kept = (): string => "編集内容を反映できませんでした。下書きは残っています。";

export const MessagePartsEditor__created_at = (): string => "作成日時";

export const MessagePartsEditor__duplicate_part = (): string => "複製";

export const MessagePartsEditor__error_code = (): string => "エラーコード";

export const MessagePartsEditor__executing = (): string => "実行中";

export const MessagePartsEditor__failed = (): string => "失敗";

export const MessagePartsEditor__file_name = (): string => "ファイル名";

export const MessagePartsEditor__file_unavailable = (): string => "ファイルを利用できません";

export const MessagePartsEditor__interruption = (): string => "生成の中断";

export const MessagePartsEditor__message_details = (): string => "メッセージ詳細";

export const MessagePartsEditor__move_part_down = (): string => "パートを下へ移動";

export const MessagePartsEditor__move_part_up = (): string => "パートを上へ移動";

export const MessagePartsEditor__next_version = (): string => "次のバージョン";

export const MessagePartsEditor__no_matching_tool_call_in_this_branch = (): string => "この分岐に対応するツール呼び出しがありません。";

export const MessagePartsEditor__no_recorded_model = (): string => "記録なし";

export const MessagePartsEditor__part_actions = (): string => "パートの操作";

export const MessagePartsEditor__partial = (): string => "途中";

export const MessagePartsEditor__previous_version = (): string => "前のバージョン";

export const MessagePartsEditor__reading_file = (): string => "ファイルを読み込み中…";

export const MessagePartsEditor__recorded_model = (): string => "記録上のモデル";

export const MessagePartsEditor__remove_part = (): string => "パートを削除";

export const MessagePartsEditor__replace_file = (): string => "ファイルを差し替え";

export const MessagePartsEditor__role = (): string => "ロール";

export const MessagePartsEditor__some_parts_need_the_current_role = (): string => "現在のロールでのみ使えるパートがあります。";

export const MessagePartsEditor__status = (): string => "状態";

export const MessagePartsEditor__succeeded = (): string => "成功";

export const MessagePartsEditor__text = (): string => "本文";

export const MessagePartsEditor__tool_call = (): string => "ツール呼び出し";

export const MessagePartsEditor__tool_name = (): string => "ツール名";

export const MessagePartsEditor__tool_result = (): string => "ツール実行結果";

export const MessagePartsEditor__use_super_edit_for_other_roles = (): string => "別のロールのパートは Super Edit で追加できます。";

export const MessageThinking__hide_thought_process = (): string => '思考過程を隠す';

export const MessageThinking__show_thought_process = (): string => '思考過程を表示';

export const MessageThinking__thinking = (): string => '思考中...';

export const MessageThinking__thought_process = (): string => '思考過程';

export const ModelDiscoveryPanel__back_to_model_list = (): string => "モデル一覧に戻る";

export const ModelDiscoveryPanel__candidate_models = (): string => "候補モデル";

export const ModelDiscoveryPanel__close = (): string => "閉じる";

export const ModelDiscoveryPanel__could_not_load_models = (): string => "モデルの操作を読み込めませんでした。";

export const ModelDiscoveryPanel__enter_a_model_page_url = (): string => "Hugging FaceのモデルページのURLを入力してください。";

export const ModelDiscoveryPanel__filter_by_model_or_developer = (): string => "モデル名・提供元で絞り込み";

export const ModelDiscoveryPanel__filter_candidate_models = (): string => "候補モデルを絞り込む";

export const ModelDiscoveryPanel__find_models = (): string => "モデルを見つける";

export const ModelDiscoveryPanel__find_on_hugging_face = (): string => "Hugging Faceで見つける";

export const ModelDiscoveryPanel__find_other_models_on_hugging_face = (): string => "Hugging Faceでほかのモデルを見つける";

export const ModelDiscoveryPanel__in_use_in_this_chat = (): string => 'このチャットで使用中';

export const ModelDiscoveryPanel__memory_depends_on_context_and_settings = (): string => "必要なメモリは、会話の長さや設定によって変わります。";

export const ModelDiscoveryPanel__memory_hint = (): string => "メモリ目安";

export const ModelDiscoveryPanel__model_size = (): string => "モデル容量";

export const ModelDiscoveryPanel__models_on_your_device = (): string => "手元のモデル";

export const ModelDiscoveryPanel__no_matching_candidates = (): string => "一致する候補はありません。";

export const ModelDiscoveryPanel__prepare_this_model_in_a_new_chat = (): string => "新しいチャットで、このモデルの準備を始めます。";

export const ModelDiscoveryPanel__saved = (): string => '保存済み';

export const ModelDiscoveryPanel__start_a_new_chat_with_the_saved_model = (): string => '保存済みのモデルで、新しいチャットを始めます。';

export const ModelDiscoveryPanel__ways_to_find_models = (): string => "モデルの見つけ方";

export const ModelDownloads__activity = ({ active, queued }: { active: number; queued: number }): string => `${active}件ダウンロード中 · ${queued}件待機中`;

export const ModelDownloads__back_to_list = (): string => "一覧に戻る";

export const ModelDownloads__cancel = (): string => "取り消す";

export const ModelDownloads__cancelling = (): string => "取り消しています";

export const ModelDownloads__checking = (): string => "保存済みファイルを確認中";

export const ModelDownloads__clear_completed = (): string => "完了履歴を消去";

export const ModelDownloads__close = (): string => "閉じる";

export const ModelDownloads__complete = (): string => "完了";

export const ModelDownloads__completed_count = ({ count }: { count: number }): string => `完了 ${count}件`;

export const ModelDownloads__destination = (): string => "保存先";

export const ModelDownloads__details = (): string => "詳細";

export const ModelDownloads__download_status = (): string => "ダウンロード状況";

export const ModelDownloads__download_url = (): string => "ダウンロードURL";

export const ModelDownloads__downloading = (): string => "ダウンロード中";

export const ModelDownloads__downloads = (): string => "ダウンロード";

export const ModelDownloads__failed = (): string => "ダウンロードに失敗しました";

export const ModelDownloads__file = (): string => "ファイル";

export const ModelDownloads__file_details = (): string => "ファイルの詳細";

export const ModelDownloads__files = ({ count }: { count: number }): string => `${count}ファイル`;

export const ModelDownloads__history_is_session_only = (): string => "履歴は再読み込みで消えます。ファイルは残ります。";

export const ModelDownloads__image_model = (): string => "画像モデル";

export const ModelDownloads__language_model = (): string => "言語モデル";

export const ModelDownloads__linked_folder = (): string => "リンクしたフォルダー";

export const ModelDownloads__no_pending_downloads = (): string => "未完了のダウンロードはありません";

export const ModelDownloads__pause = (): string => "一時停止";

export const ModelDownloads__paused = (): string => "一時停止中";

export const ModelDownloads__pausing = (): string => "一時停止しています";

export const ModelDownloads__preparing = (): string => "準備中";

export const ModelDownloads__queue_position = ({ position }: { position: number }): string => `順番待ち ${position}`;

export const ModelDownloads__resume = (): string => "再開";

export const ModelDownloads__retry = (): string => "再試行";

export const ModelDownloads__unknown_size = (): string => "サイズ未確定";

export const ModelDownloads__verifying = (): string => "検証中";

export const ModelDownloads__waiting = (): string => "待機中";

export function ModelExecutionBadge__execution_not_observed() {
  return '実行方式の記録なし';
}

export function ModelExecutionBadge__native_architecture() {
  return '標準実装';
}

export function ModelExecutionBadge__registered_model_graph() {
  return '登録したモデル構造';
}

export const ModelSelectorConfigurationSummary__change = (): string => "変更";

export const ModelSelectorConfigurationSummary__change_configuration = (): string => "構成を変更";

export const ModelSelectorConfigurationSummary__choose = (): string => "構成を選択";

export const ModelSelectorConfigurationSummary__multimodal_excluded = (): string => "マルチモーダルなし";

export const ModelSelectorConfigurationSummary__multimodal_included = (): string => "マルチモーダルあり";

export const ModelSelectorConfigurationSummary__selected = (): string => "選択中の構成";

export const ModelSelectorConfigurationSummary__standard = (): string => "標準の構成";

export const ModelSelectorConfiguration__collapse = (): string => "モデル構成を折りたたむ";

export const ModelSelectorDownloadAction__complete = (): string => "ダウンロード完了";

export const ModelSelectorDownloadAction__download = (): string => "先にダウンロード";

export const ModelSelectorDownloadAction__download_model = ({ model }: { model: string }): string => `${model}をダウンロード`;

export const ModelSelectorDownloadAction__downloaded = (): string => "ダウンロード済み";

export const ModelSelectorDownloadAction__downloading = (): string => "ダウンロード中";

export const ModelSelectorDownloadAction__failed = (): string => "取得できませんでした";

export const ModelSelectorDownloadAction__paused = (): string => "一時停止中";

export const ModelSelectorDownloadAction__preparing = (): string => "準備中";

export const ModelSelectorDownloadAction__progress_for_model = ({ model }: { model: string }): string => `${model}のダウンロード`;

export const ModelSelectorDownloadAction__queued = (): string => "待機中";

export const ModelSelectorDownloadAction__resume = (): string => "ダウンロードを再開";

export const ModelSelectorDownloadAction__retry = (): string => "ダウンロードをやり直す";

export const ModelSelectorDownloadAction__stop = (): string => "ダウンロードを停止";

export const ModelSelectorDownloadAction__stop_for_model = ({ model }: { model: string }): string => `${model}のダウンロードを停止`;

export const ModelSelectorDownloadAction__stopping = (): string => "停止処理中";

export const ModelSelectorDownloadAction__verifying = (): string => "確認中";

export const ModelSelectorFileImport__add_model_options = (): string => "モデルの追加方法";

export const ModelSelectorFileImport__added_models = (): string => "追加したモデル";

export const ModelSelectorFileImport__cancel_import = (): string => "中止";

export const ModelSelectorFileImport__checking_files = (): string => "モデルファイルを確認中…";

export const ModelSelectorFileImport__choose_files = (): string => "ファイルを選ぶ";
