export const RecipeImportTab__paste_recipe_json_concatenated_json_objects_supported = (): string => 'レシピJSONを貼り付け（連結されたJSONオブジェクトにも対応）';

export const RecipeImportTab__recipes = (): string => 'レシピ';

export const RecipeImportTab__system_prompt = ({ behavior }: { behavior: string }): string => (
  `システムプロンプト（${behavior}）`
);

export const RecipeImportTab__use_default_model = (): string => '既定のモデルを使用';

export const RelativeTime__days_ago = ({ days }: { days: number }): string => `${days}日前`;

export const RelativeTime__hours_ago = ({ hours }: { hours: number }): string => `${hours}時間前`;

export const RelativeTime__just_now = (): string => 'たった今';

export const RelativeTime__minutes_ago = ({ minutes }: { minutes: number }): string => `${minutes}分前`;

export const RelativeTime__seconds_ago = ({ seconds }: { seconds: number }): string => `${seconds}秒前`;

export const RpcPeerProvision__available_from_peer = (): string => "相手から利用できる機能";

export const RpcPeerProvision__chat_inference = (): string => "チャット推論";

export const RpcPeerProvision__checking_provided_functions = (): string => "提供状況を確認中…";

export const RpcPeerProvision__connect_to_check = (): string => "接続すると相手が提供する機能を確認できます";

export const RpcPeerProvision__could_not_check = (): string => "提供状況を確認できませんでした。更新して再確認してください。";

export const RpcPeerProvision__image_generation = (): string => "画像生成";

export const RpcPeerProvision__not_provided = (): string => "提供なし";

export const RpcPeerProvision__partially_provided = (): string => "一部のみ提供";

export const RpcPeerProvision__provided = (): string => "提供中";

export const ScopedMountSettings__files = (): string => "ファイル";

export const ScopedMountSettings__folder_operation_failed = (): string => "フォルダの操作に失敗しました";

export const ScopedMountSettings__folder_permissions = ({ path }: { path: string }): string => `${path}のアクセス権`;

export const ScopedMountSettings__folder_unavailable = (): string => "このフォルダは利用できません";

export const ScopedMountSettings__folders = (): string => "フォルダ";

export const ScopedMountSettings__inherited_folders = (): string => "上位設定のフォルダ";

export const ScopedMountSettings__overridden_here = (): string => "この設定に同じパスがあります";

export const ScopedMountSettings__read_and_write = (): string => "読み書き";

export const ScopedMountSettings__read_only = (): string => "読み取り専用";

export const ScopedMountSettings__remove = (): string => "解除";

export const ScopedMountSettings__remove_folder = ({ path }: { path: string }): string => `この設定から${path}を解除`;

export const ScopedMountSettings__remove_from_this_chat = (): string => "このチャット固有のフォルダ設定から外します。フォルダの登録とファイルは削除されません。上位設定のフォルダは変更しません。";

export const ScopedMountSettings__remove_from_this_chat_group = (): string => "このチャットグループのフォルダ設定から外します。フォルダの登録とファイルは削除されません。上位設定のフォルダは変更しません。";

export const ScopedMountSettings__removing_a_folder_does_not_delete_files = (): string => "ここから解除してもファイルは削除されません。上位設定のフォルダはこの画面では変更できません。";

export const SearchPreview__alt_branch = (): string => '別ブランチ';

export const SearchPreview__conversation_match = (): string => '会話内の一致';

export const SearchPreview__following_messages = (): string => '…後続のメッセージ…';

export const SearchPreview__message_count = ({ count }: { count: number }): string => `${count}件のメッセージ`;

export const SearchPreview__previous_messages = (): string => '…以前のメッセージ…';

export const SearchPreview__recent_history = (): string => '最近の履歴';

export const SearchPreview__select_an_item_to_preview = (): string => 'プレビューする項目を選択してください';

export const ServerSetupGuide__download_the_installer_from_the_official_website = (): string => '公式サイトからインストーラーをダウンロードしてください。';

export const ServerSetupGuide__download_the_latest_binary_or_build_from_source = (): string => 'llama.cppのリリースページから最新のバイナリをダウンロードするか、ソースからビルドしてください。';

export const ServerSetupGuide__external = (): string => '外部';

export const ServerSetupGuide__install_using_homebrew = (): string => 'Homebrewを使ってインストールします:';

export const ServerSetupGuide__releases = (): string => 'リリース';

export const ServerSetupGuide__run_gemma_3n = (): string => 'Gemma 3n を実行:';

export const ServerSetupGuide__run_the_installation_script = (): string => 'インストールスクリプトを実行します:';

export const ServerSetupGuide__start_server = (): string => 'サーバーを起動:';

export const SettingsModal__about = (): string => 'このアプリについて';

export const SettingsModal__connection = (): string => '接続';

export const SettingsModal__developer = (): string => '開発者向け';

export const SettingsModal__discard = (): string => '破棄';

export const SettingsModal__discard_unsaved_changes = (): string => '未保存の変更を破棄しますか？';

export const SettingsModal__discard_unsaved_connection_changes = (): string => '接続設定に未保存の変更があります。破棄しますか？';

export const SettingsModal__failed_to_import_recipes = ({ errorMessage }: { errorMessage: string }): string => (
  `レシピのインポートに失敗しました: ${errorMessage}`
);

export const SettingsModal__files = (): string => 'ファイル';

export const SettingsModal__folders = (): string => 'フォルダ';

export const SettingsModal__keep_editing = (): string => '編集を続ける';

export const SettingsModal__llama_cpp_browser = (): string => "ブラウザ内のllama.cpp";

export const SettingsModal__provider_profiles = (): string => 'プロバイダープロファイル';

export const SettingsModal__recipes = (): string => 'レシピ';

export const SettingsModal__settings = (): string => '設定';

export const SettingsModal__storage = (): string => 'ストレージ';

export const SettingsModal__successfully_imported_recipes_as_chat_groups = ({ recipeCount }: { recipeCount: number }): string => (
  `${recipeCount}件のレシピをチャットグループとしてインポートしました`
);

export const SettingsModal__tools = (): string => 'ツール';

export const SettingsModal__transformers_js = (): string => 'Transformers.js';

export const SettingsSourceBadge__chat_group = (): string => "チャットグループ";

export const SettingsSourceBadge__follows_changes_to_source = ({ source }: { source: string | undefined }): string => `${source}の変更に追従`;

export const SettingsSourceBadge__global = (): string => "グローバル";

export const SettingsSourceBadge__same_chat = (): string => "このチャットと同じ";

export const SidebarDebugControls__debug_events = (): string => 'デバッグイベント';

export const SidebarDebugControls__file_explorer = (): string => 'ファイルエクスプローラー';

export const SidebarDebugControls__more_actions = (): string => 'その他の操作';

export const SidebarDebugControls__quick_access = (): string => 'クイックアクセス';

export const SidebarDebugControls__recent_chats = (): string => '最近のチャット';

export const SidebarDebugControls__wesh_terminal = (): string => 'Wesh ターミナル';

export const Sidebar__add_chat = (): string => 'チャットを追加';

export const Sidebar__cancel = (): string => 'キャンセル';

export const Sidebar__close_sidebar = (): string => 'サイドバーを閉じる';

export const Sidebar__create_chat_group = (): string => 'チャットグループを作成';

export const Sidebar__current_group = (): string => '現在のグループ';

export const Sidebar__default_model = (): string => 'デフォルトモデル';

export const Sidebar__delete_group = (): string => 'グループを削除';

export const Sidebar__delete_group_question = (): string => 'グループを削除しますか？';

export const Sidebar__delete_group_warning = ({ groupName, chatCount }: { groupName: string; chatCount: number }): string => (
  `「${groupName}」を削除しますか？中にある${chatCount}件のチャットはすべて完全に削除されます。`
);

export const Sidebar__ephemeral_session = (): string => '一時セッション';

export const Sidebar__failed_to_save_reasoning = (): string => "デフォルトの推論設定を保存できませんでした。もう一度お試しください。";

export const Sidebar__find_models = (): string => "モデルを見つける";

export const Sidebar__group_name = (): string => 'グループ名…';

export const Sidebar__model_selection_is_unavailable_for_this_connection = (): string => 'この接続ではモデルを変更できません。思考設定は変更できます。';

export const Sidebar__new_chat_in_group = ({ groupName }: { groupName: string }): string => `${groupName}で新しいチャット`;

export const Sidebar__none = (): string => 'なし';

export const Sidebar__open_sidebar = (): string => 'サイドバーを開く';

export const Sidebar__rename_group = (): string => 'グループ名を変更';

export const Sidebar__search_cmd_k = (): string => '検索（Cmd+K）';

export const Sidebar__select_default_model = (): string => 'デフォルトモデルを選択';

export const Sidebar__settings = (): string => '設定';

export const Sidebar__show_less = (): string => '表示を減らす';

export const Sidebar__show_more = ({ count }: { count: number }): string => `さらに${count}件表示`;

export const SpeechControl__pause = (): string => '一時停止';

export const SpeechControl__read_aloud = (): string => '読み上げ';

export const SpeechControl__restart = (): string => '最初から再生';

export const SpeechControl__resume = (): string => '再開';

export const SpeechControl__stop = (): string => '停止';

export const SpeechLanguageSelector__auto = (): string => '自動';

export const SpeechLanguageSelector__auto_detect = (): string => '自動検出';

export const SpeechLanguageSelector__auto_detect_with_language = ({ language }: { language: string }): string => `自動検出（${language}）`;

export const SpeechLanguageSelector__english = (): string => '英語';

export const SpeechLanguageSelector__language = (): string => '言語';

export const SpeechLanguageSelector__redetect_language = (): string => '言語を再検出';

export const StandaloneVerificationPage__checks_file_protocol_startup_routing_styles_lazy_chunks_systemjs_and_repeated_worker_creation_without_changing_chats_or_settings = (): string => 'チャットや設定を変更せずに、file プロトコルでの起動、ルーティング、スタイル、遅延チャンク、SystemJS、Worker の繰り返し作成を確認します。';

export const StandaloneVerificationPage__copied_diagnostics_may_contain_local_file_paths_in_browser_provided_error_stacks_or_resource_timing_entries = (): string => 'コピーされる診断情報には、ブラウザが提供するエラースタックやリソースタイミングに含まれるローカルファイルパスが記録される場合があります。';

export const StandaloneVerificationPage__copy_json = (): string => 'JSON をコピー';

export const StandaloneVerificationPage__failed_to_copy_verification_json = ({ errorMessage }: { errorMessage: string }): string => `スタンドアロン検証 JSON をコピーできませんでした: ${errorMessage}`;

export const StandaloneVerificationPage__run_standalone_verification = (): string => 'スタンドアロン検証を実行';

export const StandaloneVerificationPage__running = (): string => '実行中…';

export const StandaloneVerificationPage__standalone_verification = (): string => 'スタンドアロン検証';

export const StandaloneVerificationPage__standalone_verification_json_copied = (): string => 'スタンドアロン検証 JSON をコピーしました';

export const StandaloneVerificationPage__these_checks_require_a_standalone_build_opened_through_file = (): string => 'この確認には file:// で開いたスタンドアロンビルドが必要です。';

export const StandaloneVerificationPage__verification_failed_to_run = ({ errorMessage }: { errorMessage: string }): string => `スタンドアロン検証を実行できませんでした: ${errorMessage}`;

export const StandaloneVerificationPage__verification_summary = ({ status, passed, failed }: { status: string; passed: number; failed: number }): string => (
  `${status} — 成功 ${passed} 件 / 失敗 ${failed} 件`
);

export const StorageService__an_error_occurred_during_a_storage_operation = (): string => 'ストレージ処理中にエラーが発生しました。';

export const StorageTab__active = (): string => '有効';

export const StorageTab__active_storage_provider = (): string => '現在の保存先';

export const StorageTab__attachments_will_be_inaccessible = (): string => '添付ファイルへアクセスできなくなります';

export const StorageTab__backup_and_restore = (): string => 'バックアップと復元';

export const StorageTab__backup_restore_description = (): string => 'チャット履歴と設定全体をZIPへバックアップするか、以前のエクスポートから復元します。';

export const StorageTab__best_effort = (): string => 'ベストエフォート';

export const StorageTab__browser_declined_persistence = (): string => 'ブラウザが永続ストレージの要求を拒否しました。サイトの使用実績が少ない場合や、ブラウザ設定で許可されていない場合に発生します。';

export const StorageTab__checking = (): string => '確認中...';

export const StorageTab__clear_all = (): string => 'すべて消去';

export const StorageTab__clear_all_conversation_history = (): string => 'すべての会話履歴を消去';

export const StorageTab__clear_conversation_history = (): string => '会話履歴を消去';

export const StorageTab__clear_history = (): string => '履歴を消去';

export const StorageTab__clear_history_description = (): string => 'すべてのチャットとチャットグループを完全に削除します。設定とプロバイダープロファイルは保持されます。';

export const StorageTab__confirm_storage_switch = (): string => '保存先の切り替えを確認';

export const StorageTab__confirm_switch_to_storage = ({ storageName }: { storageName: string }): string => `${storageName}へ切り替えますか？すべてのデータを移行し、アプリを再読み込みします。`;

export const StorageTab__copy_link = (): string => 'リンクをコピー';

export const StorageTab__data_cleanup = (): string => 'データの消去';

export const StorageTab__data_durability = (): string => 'データの耐久性';

export const StorageTab__delete_all_chats_warning = (): string => 'すべてのチャットとチャットグループを削除しますか？この操作は取り消せません。';

export const StorageTab__enable = (): string => '有効にする';

export const StorageTab__ephemeral = (): string => '一時保存';

export const StorageTab__ephemeral_description = (): string => 'メモリ内だけに保存します。ページの再読み込みやタブを閉じるとすべてのデータが失われ、永続データは残りません。';

export const StorageTab__error = (): string => 'エラー';

export const StorageTab__exclude_attachments = (): string => '添付ファイルを除外';

export const StorageTab__exclude_chat_history = (): string => 'チャット履歴を除外';

export const StorageTab__exclude_chats = (): string => 'チャットを除外';

export const StorageTab__experimental = (): string => '実験的';

export const StorageTab__export_import = (): string => 'エクスポート / インポート';

export const StorageTab__export_url_copied = (): string => 'エクスポートURLをクリップボードにコピーしました';

export const StorageTab__failed_to_enable_persistence = ({ errorMessage }: { errorMessage: string }): string => `永続ストレージを有効にする際にエラーが発生しました: ${errorMessage}`;

export const StorageTab__failed_to_generate_export_url = ({ errorMessage }: { errorMessage: string }): string => `エクスポートURLを生成できませんでした: ${errorMessage}`;

export const StorageTab__failed_to_migrate_data = ({ errorMessage }: { errorMessage: string }): string => `データを移行できませんでした。${errorMessage}`;

export const StorageTab__generating = (): string => '生成中...';

export const StorageTab__large_storage_link_warning = (): string => '注: 保存データが大きすぎる場合、リンクのコピーや表示に失敗することがあります。';

export const StorageTab__local_storage = (): string => 'Local Storage';

export const StorageTab__local_storage_description = (): string => '標準的なブラウザストレージへ保存します。容量は5〜10MB程度に制限され、送信画像は永続化されません。';

export const StorageTab__local_storage_loses_attachments = (): string => 'Local Storageは永続的なファイル保存に対応していないため、切り替え後は現在の添付ファイルへアクセスできません。続行しますか？';

export const StorageTab__manage_data = (): string => 'データを管理';

export const StorageTab__migration_failed = (): string => '移行に失敗しました';

export const StorageTab__not_supported = (): string => 'サポートされていません';

export const StorageTab__opfs_description = (): string => 'ブラウザの大容量ファイルシステムへ保存します。大きなデータと添付ファイルに適しています。';

export const StorageTab__origin_private_file_system = (): string => 'Origin Private File System（OPFS）';

export const StorageTab__persistence_denied = (): string => '永続化が拒否されました';

export const StorageTab__persistent_storage = (): string => '永続ストレージ';

export const StorageTab__persistent_storage_description = (): string => 'ストレージ容量が逼迫した際に、ブラウザがチャット履歴や設定を自動削除しないよう永続ストレージを有効にします。';

export const StorageTab__persistent_storage_not_supported = (): string => 'このブラウザは永続ストレージをサポートしていません。';

export const StorageTab__protected = (): string => '保護済み';

export const StorageTab__recommended = (): string => '推奨';

export const StorageTab__share_url_description = (): string => 'チャット履歴全体を Base64 でエンコードして含むリンクを生成し、クリップボードにコピーします。';

export const StorageTab__share_via_url = (): string => 'URLで共有';

export const StorageTab__storage_management = (): string => '保存先の管理';

export const StorageTab__storage_migration_description = (): string => '保存先を切り替えると、すべてのチャット、チャットグループ、設定を新しい場所へ移行します。確認後に自動で開始します。';

export const StorageTab__switch_and_lose_attachments = (): string => '添付ファイルを失って切り替える';

export const StorageTab__switch_and_migrate = (): string => '切り替えて移行';

export const StorageTab__understand = (): string => '確認';

export const StorageTab__unsupported = (): string => '非対応';

export const TemporaryModelFolders__help = (): string => "このページのテキスト生成と画像生成で共有するフォルダです。登録を解除すると両方の一覧から外れます。元のファイルやブラウザに保存したコピーは削除されません。";

export const TemporaryModelFolders__title = (): string => "このページで開いているモデルフォルダ";

export const TemporaryModelFolders__unregister = (): string => "フォルダの登録を解除";

export const TemporaryModelSaveNotice__available_after_page_reload = (): string => "保存すると、このページを再読み込みしても使えます。";

export const TemporaryModelSaveNotice__close_save_notice = (): string => "保存の案内を閉じる";

export const TemporaryModelSaveNotice__could_not_save_model = (): string => "モデルの保存を完了できませんでした。";

export const TemporaryModelSaveNotice__finishing_model_settings = (): string => "モデルの設定を反映しています";

export const TemporaryModelSaveNotice__keep_chatting_while_saving = (): string => "会話はそのまま続けられます。";

export const TemporaryModelSaveNotice__model_storage = (): string => "モデルの保存";

export const TemporaryModelSaveNotice__save_in_browser = (): string => "ブラウザに保存";

export const TemporaryModelSaveNotice__save_this_model_in_your_browser = (): string => "このモデルをブラウザ内に保存しますか";

export const TemporaryModelSaveNotice__saved_in_your_browser = (): string => "ブラウザに保存しました";

export const TemporaryModelSaveNotice__saved_model_available_after_page_reload = (): string => "このページを再読み込みしても、保存したモデルを使えます。";

export const TemporaryModelSaveNotice__saving_in_your_browser = (): string => "ブラウザに保存しています";

export const TemporaryModelSaveNotice__saving_to_browser = (): string => "ブラウザへの保存";

export const TemporaryModelSaveNotice__use_until_page_reload = (): string => "ページの再読み込みまで使う";

export const ThemeToggle__dark_mode = (): string => 'ダークモード';

export const ThemeToggle__light_mode = (): string => 'ライトモード';

export const ThemeToggle__system_mode = (): string => 'システム設定';

export const ToolCallDraftItem__generating_tool_call = (): string => 'ツール呼び出しを生成中…';

export const ToolCallGroupItem__used_tools = ({ toolNames, remainingCount }: { toolNames: readonly string[]; remainingCount: number }): string => {
  const displayedNames = toolNames.join('、');
  return remainingCount > 0 ? `${displayedNames} ほか${remainingCount}件を使用` : `${displayedNames}を使用`;
};

export const ToolConfigHierarchySettings__access_global_knowledge = (): string => '一般知識にアクセスします';

export const ToolConfigHierarchySettings__calculator = (): string => '計算機';
