export const ChatInput__remove_folder = (): string => 'フォルダを削除';

export const ChatInput__send_message_with_shortcut = ({ shortcut }: { shortcut: string }): string => `メッセージを送信（${shortcut}）`;

export const ChatInput__show_input = (): string => '入力欄を表示';

export const ChatInput__stop_generating_with_shortcut = ({ shortcut }: { shortcut: string }): string => `生成を停止（${shortcut}）`;

export const ChatInput__stop_using_folder = (): string => (
  'このチャットでこのフォルダを使用するのをやめますか？フォルダ内のファイルは削除されません。'
);

export const ChatInput__type_a_message = (): string => 'メッセージを入力...';

export const ChatInput__unlink = (): string => 'リンクを解除';

export const ChatInput__unlink_folder = (): string => 'フォルダのリンクを解除';

export const ChatLocalModelInput__checking_files = (): string => "ファイルを確認しています";

export const ChatLocalModelInput__files = (): string => "ファイル";

export const ChatLocalModelInput__find_a_model_on_hugging_face = (): string => "Hugging Faceでモデルを見つける";

export const ChatLocalModelInput__load_model = (): string => 'モデルを読み込む';

export const ChatLocalModelInput__model_source = (): string => "モデルの入手元";

export const ChatLocalModelInput__pause_download = (): string => "取得を一時停止";

export const ChatLocalModelInput__saved_models = (): string => "取得済み";

export const ChatLocalModelInput__this_chat_already_has_messages = (): string => "このチャットにはメッセージがあります。";

export const ChatLocalModelInput__use_a_saved_model = (): string => "取得済みのモデルを使う";

export const ChatLocalModelInput__use_local_model_files = (): string => "手元のモデルファイルを使う";

export const ChatLocalModelInput__write_your_first_message_while_the_model_downloads = (): string => "下の入力欄で、最初のメッセージを書いておけます。";

export const ChatMediaShelf__click_to_copy_prompt = (): string => 'クリックしてプロンプトをコピー';

export const ChatMediaShelf__close_shelf = (): string => 'シェルフを閉じる';

export const ChatMediaShelf__copied = (): string => 'コピーしました';

export const ChatMediaShelf__currently_forward_1_n_first = (): string => '現在は順方向（1/N が先頭）';

export const ChatMediaShelf__currently_reverse_n_n_first = (): string => '現在は逆方向（N/N が先頭）';

export const ChatMediaShelf__failed_to_embed_metadata_in_image = (): string => '画像にメタデータを埋め込めませんでした。';

export const ChatMediaShelf__forward = (): string => '順方向';

export const ChatMediaShelf__generated_image = (): string => '生成画像';

export const ChatMediaShelf__jump = (): string => '移動';

export const ChatMediaShelf__jump_to_this_message_in_chat = (): string => 'チャット内のこのメッセージへ移動';

export const ChatMediaShelf__manual_attachment = (): string => '手動添付';

export const ChatMediaShelf__media_shelf = (): string => 'メディアシェルフ';

export const ChatMediaShelf__model = (): string => 'モデル';

export const ChatMediaShelf__no_images_in_this_chat_yet = (): string => 'このチャットにはまだ画像がありません';

export const ChatMediaShelf__not_available = (): string => '該当なし';

export const ChatMediaShelf__parameters = (): string => 'パラメータ';

export const ChatMediaShelf__reverse = (): string => '逆方向';

export const ChatMediaShelf__seed = (): string => 'シード';

export const ChatMediaShelf__steps = (): string => 'ステップ';

export const ChatMediaShelf__view_details_and_copy_parameters = (): string => '詳細を表示してパラメータをコピー';

export const ChatModelRecovery__check_again = (): string => "もう一度確認";

export const ChatModelRecovery__check_storage_or_choose_another_model = (): string => "保存先を確認するか、別のモデルを選べます。";

export const ChatModelRecovery__choose_model = (): string => "モデルを選ぶ";

export const ChatModelRecovery__close = (): string => "閉じる";

export const ChatModelRecovery__could_not_check_model = (): string => "モデルを確認できません";

export const ChatModelRecovery__model_for_this_chat = (): string => "このチャットで使うモデル";

export const ChatModelRecovery__model_not_found = (): string => "モデルが見つかりません";

export const ChatModelRecovery__open_original_files_or_choose_another_model = (): string => "元のファイルを開き直すか、別のモデルを選べます。";

export const ChatModelRecovery__preparing_the_model = (): string => "モデルを準備しています";

export const ChatPage__failed_to_load_chat = (): string => 'チャットを読み込めませんでした。保存済みのデータは変更されていません。';

export const ChatPage__loading_chat = (): string => 'チャットを読み込み中…';

export const ChatPage__retry = (): string => '再試行';

export const ChatPaneHeader__chat_inspector = (): string => 'チャットインスペクター';

export const ChatPaneHeader__chat_settings = (): string => 'チャット設定';

export const ChatPaneHeader__chat_settings_and_model_override = (): string => 'チャット設定とモデル上書き';

export const ChatPaneHeader__conversation_outline = (): string => '会話のアウトライン';

export const ChatPaneHeader__copy_shareable_chat_url = (): string => 'このチャットを含む共有URLをコピー';

export const ChatPaneHeader__custom_overrides_active = (): string => 'カスタム上書きが有効です';

export const ChatPaneHeader__debug_mode = (): string => 'デバッグモード';

export const ChatPaneHeader__delete_chat = (): string => 'チャットを削除';

export const ChatPaneHeader__edit_chat_title = (): string => 'チャットタイトルを編集';

export const ChatPaneHeader__export_as_markdown = (): string => 'Markdownとしてエクスポート';

export const ChatPaneHeader__export_as_url = (): string => 'URLとしてエクスポート';

export const ChatPaneHeader__export_markdown = (): string => 'Markdownをエクスポート';

export const ChatPaneHeader__file_explorer = (): string => 'ファイルエクスプローラー';

export const ChatPaneHeader__fork_chat_from_last_message = (): string => '最後のメッセージからチャットを分岐';

export const ChatPaneHeader__group_name = ({ groupName }: { groupName: string }): string => `グループ: ${groupName}`;

export const ChatPaneHeader__jump_to_original_chat = (): string => '元のチャットへ移動';

export const ChatPaneHeader__media_gallery = (): string => 'メディアギャラリー';

export const ChatPaneHeader__model_and_chat_settings = (): string => "モデル・チャット設定";

export const ChatPaneHeader__more_actions = (): string => 'その他の操作';

export const ChatPaneHeader__move_to_group = (): string => 'グループへ移動';

export const ChatPaneHeader__open_print_dialog = (): string => '印刷ダイアログを開く（PDFとして保存できます）';

export const ChatPaneHeader__print = (): string => '印刷';

export const ChatPaneHeader__search_in_chat = (): string => 'チャット内を検索';

export const ChatPaneHeader__super_edit = (): string => 'スーパー編集';

export const ChatPaneHeader__super_edit_full_history = (): string => 'スーパー編集（履歴全体を操作）';

export const ChatPaneHeader__top_level = (): string => '最上位';

export const ChatPaneHeader__wesh_terminal = (): string => 'Wesh ターミナル';

export const ChatPane__ai = (): string => 'AI';

export const ChatPane__arguments = (): string => '引数';

export const ChatPane__binary_error_detail_missing = (): string => 'バイナリエラーの詳細が見つかりません';

export const ChatPane__binary_object_missing = (): string => '［エラー：バイナリオブジェクトが見つかりません］';

export const ChatPane__cancelling_model_preparation = (): string => "モデルの準備を中止しています";

export const ChatPane__chat = (): string => 'チャット';

export const ChatPane__choose_model_files_again = (): string => "ファイルを選び直す";

export const ChatPane__drop_files_or_folders_to_attach = (): string => 'ファイルまたはフォルダをドロップして添付';

export const ChatPane__failed_to_generate_share_url = ({ errorMessage }: { errorMessage: string }): string => `共有 URL を生成できませんでした：${errorMessage}`;

export const ChatPane__fake_lm_enabled_for_this_chat_via = ({ endpointUrl }: { endpointUrl: string }): string => `このチャットで ${endpointUrl} 経由の Fake LM を有効にしました`;

export const ChatPane__process_sequence = (): string => '処理シーケンス';

export const ChatPane__result = (): string => '結果';

export const ChatPane__share_url_copied_to_clipboard = (): string => '共有 URL をクリップボードにコピーしました。';

export const ChatPane__system = (): string => 'システム';

export const ChatPane__thought = (): string => '思考';

export const ChatPane__tool = (): string => 'ツール';

export const ChatPane__tool_executions = (): string => 'ツール実行';

export const ChatPane__tool_still_executing = (): string => '［ツールを実行中］';

export const ChatPane__user = (): string => 'ユーザー';

export const ChatPane__write_a_message_while_the_model_prepares = (): string => '準備している間に、メッセージを書いておけます。';

export const ChatPrintContent__chat_history = (): string => 'チャット履歴';

export const ChatPrintContent__chat_id = (): string => 'チャット ID:';

export const ChatSettingsPanel__active_overrides = (): string => '有効な上書き';

export const ChatSettingsPanel__add_header = (): string => 'ヘッダーを追加';

export const ChatSettingsPanel__added_after_global_instructions = (): string => 'グローバル指示の後に追加...';

export const ChatSettingsPanel__append = (): string => '追加';

export const ChatSettingsPanel__appending = (): string => '追加';

export const ChatSettingsPanel__auto_check = (): string => '自動チェック';

export const ChatSettingsPanel__automatic_title = (): string => '自動タイトル';

export const ChatSettingsPanel__chat_group = (): string => 'チャットグループ';

export const ChatSettingsPanel__chat_overrides = (): string => 'チャットの上書き';

export const ChatSettingsPanel__chat_settings_take_precedence_over_provider_profiles_which_take_precedence_over_group_settings_which_take_precedence_over_global_settings = (): string => 'チャット設定、プロバイダープロファイル、グループ設定、グローバル設定の順に優先されます。';

export const ChatSettingsPanel__chat_specific_overrides = (): string => 'チャット固有の上書き';

export const ChatSettingsPanel__chat_system_prompt = (): string => 'チャットのシステムプロンプト';

export const ChatSettingsPanel__clear = (): string => '消去';

export const ChatSettingsPanel__cleared = (): string => '消去済み';

export const ChatSettingsPanel__close = (): string => "閉じる";

export const ChatSettingsPanel__completely_replaces_global_instructions = (): string => 'グローバル指示を完全に置換...';

export const ChatSettingsPanel__configure_how_this_chat_is_automatically_named = (): string => 'このチャットを自動命名する方法を設定します。';

export const ChatSettingsPanel__connection_check_is_automatically_performed_only_for_localhost_urls = (): string => '接続確認は localhost の URL に対してのみ自動的に行われます。';

export const ChatSettingsPanel__custom_http_headers = (): string => 'カスタム HTTP ヘッダー';

export const ChatSettingsPanel__disabled = (): string => '無効';

export const ChatSettingsPanel__editing_connection_creates_a_local_title_override = (): string => "接続を編集すると、この対象のタイトル設定として保存されます。";

export const ChatSettingsPanel__enabled = (): string => '有効';

export const ChatSettingsPanel__enabled_tool_count = ({ count }: { count: number }): string => `${count}件有効`;

export const ChatSettingsPanel__endpoint_type = (): string => 'エンドポイント種別';

export const ChatSettingsPanel__endpoint_url = (): string => 'エンドポイント URL';

export const ChatSettingsPanel__enter_instructions_for_this_chat = (): string => 'このチャットで使う指示を入力...';

export const ChatSettingsPanel__enter_instructions_that_replace_the_parent_setting = (): string => '上位設定を置き換える指示を入力...';

export const ChatSettingsPanel__enter_instructions_to_append = (): string => '追加する指示を入力...';

export const ChatSettingsPanel__failed_to_save_chat_settings = (): string => 'チャット設定を保存できませんでした。';

export const ChatSettingsPanel__folder_counts = ({ own, inherited }: { own: number, inherited: number }): string => `追加 ${own}件・上位 ${inherited}件`;

export const ChatSettingsPanel__folders = (): string => "フォルダ";

export const ChatSettingsPanel__group_global_default = (): string => 'グループ／グローバル既定値';

export const ChatSettingsPanel__inherit = (): string => '継承';

export const ChatSettingsPanel__inherited = (): string => '継承';

export const ChatSettingsPanel__inherited_instructions = (): string => '継承された指示';

export const ChatSettingsPanel__instructions_for_this_chat = (): string => 'このチャットで使うシステムプロンプト';

export const ChatSettingsPanel__instructions_to_append = (): string => '上位設定に追加する指示';

export const ChatSettingsPanel__load_from_saved_profiles = (): string => '保存済みプロファイルから読み込む...';

export const ChatSettingsPanel__local_overrides = (): string => 'ローカル上書き';

export const ChatSettingsPanel__model_management = (): string => "モデル管理";

export const ChatSettingsPanel__model_override = (): string => 'モデルの上書き';

export const ChatSettingsPanel__name = (): string => '名前';

export const ChatSettingsPanel__no_custom_headers = (): string => 'カスタムヘッダーはありません。';

export const ChatSettingsPanel__no_instructions_inherited = (): string => '継承された指示はありません。';

export const ChatSettingsPanel__no_prompt = (): string => 'プロンプトなし';

export const ChatSettingsPanel__ollama = (): string => 'Ollama';

export const ChatSettingsPanel__openai_compatible = (): string => 'OpenAI 互換';

export const ChatSettingsPanel__override = (): string => '上書き';

export const ChatSettingsPanel__overriding = (): string => '上書き';

export const ChatSettingsPanel__parameters = (): string => 'パラメータ';

export const ChatSettingsPanel__parent_prompt_cleared = (): string => '親プロンプトを消去済み';

export const ChatSettingsPanel__quick_endpoint_presets = (): string => 'クイックエンドポイントプリセット';

export const ChatSettingsPanel__quick_profile_switcher = (): string => 'クイックプロファイル切り替え';

export const ChatSettingsPanel__replace = (): string => '置き換え';

export const ChatSettingsPanel__restore_defaults = (): string => '既定値に戻す';

export const ChatSettingsPanel__runs_in_this_browser = (): string => "このブラウザ内で実行";

export const ChatSettingsPanel__same_as_chat_endpoint = ({ endpointType }: { endpointType: string }): string => `チャット: ${endpointType}`;

export const ChatSettingsPanel__saving = (): string => "保存中…";

export const ChatSettingsPanel__settings_resolution = (): string => '設定の解決結果';

export const ChatSettingsPanel__start_typing_to_override = (): string => '入力すると上書きに切り替わります。';

export const ChatSettingsPanel__start_typing_to_replace = (): string => '入力すると置き換えに切り替わります。';

export const ChatSettingsPanel__system_prompt = (): string => 'システムプロンプト';

export const ChatSettingsPanel__system_prompt_chat_group_not_set = (): string => 'チャットグループ: 未定義';

export const ChatSettingsPanel__system_prompt_chat_group_set = (): string => 'チャットグループ: 設定あり';

export const ChatSettingsPanel__system_prompt_no_prompt = (): string => 'システムプロンプトなし';

export const ChatSettingsPanel__these_settings_only_apply_to_this_chat = (): string => 'この設定はこのチャットにのみ適用されます。';

export const ChatSettingsPanel__this_chat_will_not_use_any_system_instructions = (): string => 'このチャットではシステム指示を使用しません。';

export const ChatSettingsPanel__title_endpoint_type = (): string => 'タイトル生成エンドポイント種別';

export const ChatSettingsPanel__title_model_override = (): string => 'タイトルモデルの上書き';

export const ChatSettingsPanel__title_reasoning = (): string => 'タイトル推論';

export const ChatSettingsPanel__tools = (): string => "ツール";

export const ChatSettingsPanel__transformers_js = (): string => 'Transformers.js';

export const ChatSettingsPanel__transformers_js_experimental = (): string => 'Transformers.js（試験的）';

export const ChatSettingsPanel__use_chat_group_setting = (): string => 'チャットグループ設定を使用';

export const ChatSettingsPanel__value = (): string => '値';

export const ChatSettingsPanel__working = (): string => "処理中…";

export const ChatTitleDialog__chat_override = (): string => 'チャットの上書き';

export const ChatTitleDialog__chat_title = (): string => 'チャットタイトル';

export const ChatTitleDialog__close = (): string => '閉じる';

export const ChatTitleDialog__edit_the_title_directly_or_generate_a_new_one_from_the_conversation = (): string => 'タイトルを直接編集するか、会話から新しいタイトルを生成できます。';

export const ChatTitleDialog__editing_source_because_that_is_the_active_source_for_this_chat = ({ sourceLabel }: { sourceLabel: string }): string => (
  `このチャットで現在有効な設定元である「${sourceLabel}」を編集しています。`
);

export const ChatTitleDialog__generate = (): string => '生成';

export const ChatTitleDialog__generated_in_this_dialog = (): string => 'このダイアログで生成したタイトル';

export const ChatTitleDialog__generated_titles_will_appear_here = (): string => '生成したタイトルがここに表示されます。';

export const ChatTitleDialog__global_default = (): string => 'グローバル既定値';

export const ChatTitleDialog__group_override = (): string => 'グループの上書き';

export const ChatTitleDialog__hide = (): string => '非表示';

export const ChatTitleDialog__options_and_history = (): string => 'オプションと履歴';

export const ChatTitleDialog__show = (): string => '表示';

export const ChatTitleDialog__stop = (): string => '停止';

export const ChatTitleDialog__title = (): string => 'タイトル';

export const ChatTitleDialog__title_model = (): string => 'タイトルモデル';

export const ChatTitleDialog__use = (): string => '使用';

export const ChatTitleDialog__use_chat_model = (): string => 'チャットモデルを使用';

export const ChatToolsMenu__close_menu = (): string => 'メニューを閉じる';

export const ChatToolsMenu__options_tools = (): string => 'オプション／ツール';

export const ChatToolsMenu__tools = (): string => 'ツール';

export const ConnectionTab__add_header = (): string => 'ヘッダーを追加';

export const ConnectionTab__api_provider = (): string => 'API プロバイダー';

export const ConnectionTab__applied_to_all_new_chats = (): string => 'この指示は、すべての新しいチャットに基本設定として適用されます。';
