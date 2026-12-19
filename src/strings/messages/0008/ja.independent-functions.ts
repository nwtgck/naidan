export const ImageInfoDisplay__size = (): string => 'サイズ';

export const ImageInfoDisplay__steps = (): string => 'ステップ';

export const ImageInputControls__add_reference_images = (): string => "参照画像を追加";

export const ImageInputControls__change_strength = (): string => "変更の強さ";

export const ImageInputControls__choose_image = (): string => "画像を選ぶ";

export const ImageInputControls__choose_png_jpeg_or_webp = (): string => "PNG・JPEG・WebPの画像を選んでください。";

export const ImageInputControls__clipboard_failed = (): string => "クリップボードを読み取れませんでした。ブラウザの許可を確認するか、この領域を選択して Ctrl+V または ⌘V で貼り付けてください。";

export const ImageInputControls__clipboard_no_image = (): string => "クリップボードに PNG、JPEG、WebP の画像がありません。";

export const ImageInputControls__clipboard_unavailable = (): string => "クリップボードを直接読み取れません。この領域を選択して Ctrl+V または ⌘V で貼り付けてください。";

export const ImageInputControls__drop_image_here = (): string => "ここに画像をドロップするか、画像を選んでください";

export const ImageInputControls__expand_image = (): string => "画像を拡大";

export const ImageInputControls__image_count = ({ count }: { count: number }): string => `${count}枚`;

export const ImageInputControls__initial_image = (): string => "初期画像（画像から生成）";

export const ImageInputControls__initial_image_help = (): string => "初期画像は出力サイズに合わせて変形されます。強さを上げるほど変化が大きくなります。透明部分は白になります。";

export const ImageInputControls__input_images = (): string => "入力画像";

export const ImageInputControls__model_support_required = (): string => "参照画像には画像を条件にできるモデルが必要です。生成に成功しても、画像が反映されたとは限りません。初期画像と参照画像は併用できます。";

export const ImageInputControls__move_earlier = (): string => "前へ";

export const ImageInputControls__move_later = (): string => "後ろへ";

export const ImageInputControls__paste_help = (): string => "この領域を選択して Ctrl+V または ⌘V で画像を貼り付けられます。テキストは取り込みません。";

export const ImageInputControls__paste_image = (): string => "画像を貼り付け";

export const ImageInputControls__preview_unavailable = (): string => "この画像のプレビューを表示できません。別の画像を選んでください。";

export const ImageInputControls__reading_clipboard = (): string => "クリップボードを読み取り中…";

export const ImageInputControls__reference_images = (): string => "参照画像（生成の条件）";

export const ImageInputControls__reference_images_help = (): string => "参照画像はこの順番でモデルに渡されます。画像への対応はモデルによって異なります。";

export const ImageInputControls__remove = (): string => "削除";

export const ImageInputControls__replace_image = (): string => "差し替え";

export const ImageLoraControls__add_adapter = (): string => "LoRAを追加";

export const ImageLoraControls__choose_adapters_for_selected_model = (): string => '選択中のモデル用のLoRAを指定してください。画像の生成に成功しても、LoRAの適用は確認できません。デバッグモードで実行ログを確認できます。選択内容は保存されません。';

export const ImageLoraControls__choose_files = (): string => 'ファイルを選択';

export const ImageLoraControls__choose_saved_adapter = (): string => "保存済みLoRAを選択";

export const ImageLoraControls__choose_up_to_16_gguf_or_safetensors_files = (): string => '空ではないGGUFまたはsafetensorsファイルを16個まで選択してください。';

export const ImageLoraControls__enabled = (): string => '有効';

export const ImageLoraControls__lora_adapters = (): string => 'LoRA';

export const ImageLoraControls__remove = (): string => '削除';

export const ImageLoraControls__saved_adapter_compatibility_unverified = (): string => "選択中のモデルとの互換性は未確認です。LoRAは選んで追加したものだけを使用します。";

export const ImageLoraControls__saved_adapters = (): string => "保存済みLoRA";

export const ImageLoraControls__selected_adapters = ({ count }: { count: number }): string => `${count}件有効`;

export const ImageLoraControls__strength = (): string => '強度';

export const ImageModelCatalog__checking_saved_models = (): string => '保存済みモデルを確認しています。確認が終わるとダウンロードできます。';

export const ImageModelCatalog__download_queue = (): string => "ダウンロード待ち";

export const ImageModelCatalog__int8_convrot_download_and_use_are_unavailable = (): string => '現在の画像生成エンジンは INT8 ConvRot に対応していないため、この構成をアプリ内でダウンロード・使用できません。';

export const ImageModelCatalog__optional_lora = (): string => "任意のLoRA";

export const ImageModelCatalog__queued = (): string => "待機中";

export const ImageModelCatalog__recommended = (): string => '推奨';

export const ImageModelCatalog__reference_style_lora_help = (): string => "Krea 2 Turboで参照画像のスタイルを使う編集用LoRAです。参照画像が必要です。ダウンロード後、LoRA欄で選んで追加してください。実行時の適用は未確認です。";

export const ImageModelCatalog__saved_choose_in_lora_controls = (): string => "保存済み・LoRA欄で選択";

export const ImageModelCatalog__update_the_image_engine_to_use_this_quantization = (): string => 'この量子化をアプリ内でダウンロード・使用するには、画像生成エンジンの更新が必要です。';

export const ImageModelLocalFileRecovery__add_image_model_files_then_select_the_model = (): string => '端末にある画像モデルのファイルを追加するか、フォルダをリンクして、画像生成のモデル一覧から選択できます。';

export const ImageModelLocalFileRecovery__could_not_open_local_image_model_files = (): string => 'ローカルの画像モデルファイルを開けませんでした。';

export const ImageModelNumberInput__automatic = (): string => '自動';

export const ImageModelNumberInput__fixed = (): string => '固定';

export const ImageModelNumberInput__model_recommended_value = (): string => 'モデルの推奨値';

export const ImageModelNumberInput__naidan_standard_value = (): string => 'Naidanの標準値';

export const ImageModelPicker__choose_a_model = (): string => "モデルを選択";

export const ImageModelPicker__search_choices = (): string => "候補を検索";

export const ImageModelPicker__use_built_in_component = (): string => 'モデルに含まれるものを使用';

export const ImageNumberPreferenceMenu__change_with_model = (): string => 'モデルに合わせて変更';

export const ImageNumberPreferenceMenu__keep_using_this_number = (): string => 'この数値を使い続ける';

export const ImagePendingHistory__discard = (): string => "未保存のデータを破棄";

export const ImagePendingHistory__discard_warning = (): string => "この未保存の画像を破棄しますか？保存済みの画像は削除されません。";

export const ImagePendingHistory__download_image = (): string => "画像をダウンロード";

export const ImagePendingHistory__save_without_generating_again = (): string => "元の画像を再生成せずに保存し直します。未保存の画像は、このブラウザタブを閉じると失われます。";

export const ImagePendingHistory__unsaved_images = (): string => "未保存の画像";

export const ImagePendingRuns__completion_unconfirmed = (): string => "生成の完了は未確認です。保存しても、この生成を成功として扱いません。";

export const ImagePendingRuns__discard_pending_save = (): string => "未保存のデータを破棄";

export const ImagePendingRuns__discard_warning = (): string => "未保存のデータを破棄しますか？未保存の画像や生成の状態は失われます。保存済みの画像は削除しません。";

export const ImagePendingRuns__download_image = (): string => "画像をダウンロード";

export const ImagePendingRuns__run_information_pending = (): string => "生成の状態を保存できていません。画像データは保存済みの場合があります。";

export const ImagePendingRuns__save_without_generating_again = (): string => "再生成せず、元の保存先への保存だけを再試行します。タブを閉じると未保存のデータは失われます。";

export const ImagePendingRuns__unsaved_runs = (): string => "未保存の生成結果";

export const ImageRecoveredOutputs__discard_image = (): string => "回収した画像を破棄";

export const ImageRecoveredOutputs__discard_warning = (): string => "メモリ上の回収画像を破棄しますか？ 保存済みの画像は削除しません。処理中の保存がある場合は、完了を待ってください。";

export const ImageRecoveredOutputs__download_image = (): string => "画像をダウンロード";

export const ImageRecoveredOutputs__managed_by_pending_run = (): string => "この画像は未保存の生成に含まれています。保存の再試行や破棄は、未保存の生成一覧から操作してください。";

export const ImageRecoveredOutputs__recovery_explanation = (): string => "画像データは受信しましたが、生成の完了を確認できませんでした。保存・ダウンロードしても、生成を成功扱いにはしません。画像は画面を閉じても保持しますが、ブラウザのタブを閉じると失われます。";

export const ImageRecoveredOutputs__unconfirmed = (): string => "完了未確認";

export const ImageRecoveredOutputs__unconfirmed_images = (): string => "回収した画像 — 完了未確認";

export const ImageRemoteModelConfiguration__select_automatically = (): string => "自動で選択";

export const ImageRepositoryImport__choose_files = (): string => "モデルファイルを選択";

export const ImageRepositoryImport__drop_help = (): string => "モデルフォルダまたはGGUF・safetensorsファイルをドロップするか、この端末から選択してください。";

export const ImageSamplingReceipt__name_not_reported = (): string => '名前の記録なし';

export const ImageSamplingReceipt__used_for_generation = (): string => '生成に使用した設定';

export const ImageVaeTileSizeInput__automatic = (): string => '自動';

export const ImageVaeTileSizeInput__fixed = (): string => '固定';

export const ImportExportModal__add_new = (): string => '新規追加';

export const ImportExportModal__also_in_this_zip = (): string => "このZIPに含まれるその他のデータ";

export const ImportExportModal__analyzing_file = (): string => 'ファイルを解析しています...';

export const ImportExportModal__append_keeps_current_data = (): string => '現在のデータを維持したまま、ZIPファイルから新しい項目を追加します。';

export const ImportExportModal__append_merge = (): string => '追加（統合）';

export const ImportExportModal__append_preset = (): string => '追加プリセット';

export const ImportExportModal__append_restores_initial_settings = (): string => '設定が初期状態の場合は、追加でも ZIP の設定を復元します。';

export const ImportExportModal__back = (): string => '戻る';

export const ImportExportModal__back_to_menu = (): string => '← メニューに戻る';

export const ImportExportModal__base64_contains_the_same_zip_data_without_a_url = (): string => 'エクスポートするZIPをBase64文字列にしてコピーできます。データをURLに含めません。';

export const ImportExportModal__base64_copied = (): string => "コピーしました。";

export const ImportExportModal__base64_string = (): string => "Base64文字列";

export const ImportExportModal__cancel = (): string => 'キャンセル';

export const ImportExportModal__chat_count = ({ count }: { count: number }): string => `${count}件のチャット`;

export const ImportExportModal__chat_title_prefix = (): string => 'チャットタイトルの接頭辞';

export const ImportExportModal__chats = (): string => 'チャット';

export const ImportExportModal__compressing_data = (): string => 'データを圧縮しています...';

export const ImportExportModal__content_preview = (): string => '内容のプレビュー';

export const ImportExportModal__copy_base64 = (): string => "Base64文字列をコピー";

export const ImportExportModal__copy_zip_as_base64 = (): string => "ZIPをBase64でコピー";

export const ImportExportModal__could_not_copy_base64 = (): string => "コピーできませんでした。";

export const ImportExportModal__could_not_prepare_base64 = (): string => "Base64文字列を作成できませんでした。";

export const ImportExportModal__could_not_read_base64_zip = (): string => "Base64からZIPを読み込めませんでした。";

export const ImportExportModal__custom_click_to_reset = (): string => 'カスタム（クリックしてリセット）';

export const ImportExportModal__default_marker = (): string => '（デフォルト）';

export const ImportExportModal__default_model = (): string => 'デフォルトモデル';

export const ImportExportModal__download_full_backup = (): string => "NaidanのデータをZIPでダウンロードします。";

export const ImportExportModal__download_zip = (): string => 'ZIP をダウンロード';

export const ImportExportModal__drop_one_zip_at_a_time = (): string => 'ZIP ファイルは 1 つずつドロップしてください。';

export const ImportExportModal__error = (): string => 'エラー';

export const ImportExportModal__exclude_chat_files = (): string => "チャットのファイルを除外";

export const ImportExportModal__exclude_chat_history = (): string => 'チャット履歴を除外';

export const ImportExportModal__exclude_chats = (): string => 'チャットを除外';

export const ImportExportModal__experimental = (): string => '実験的';

export const ImportExportModal__export = (): string => 'エクスポート';

export const ImportExportModal__export_failed = (): string => 'エクスポートに失敗しました';

export const ImportExportModal__export_now = (): string => '今すぐエクスポート';

export const ImportExportModal__export_options = (): string => 'エクスポートのオプション';

export const ImportExportModal__export_successful = (): string => 'エクスポートしました。';

export const ImportExportModal__failed_to_analyze_file = (): string => 'ファイルの解析に失敗しました';

export const ImportExportModal__filename_tag_example = (): string => '例: before-update';

export const ImportExportModal__filename_tag_optional = (): string => 'ファイル名タグ（任意）';

export const ImportExportModal__files = (): string => 'ファイル';

export const ImportExportModal__folders = (): string => "フォルダ";

export const ImportExportModal__global_system_prompt = (): string => 'グローバルシステムプロンプト';

export const ImportExportModal__group_name_prefix = (): string => 'グループ名の接頭辞';

export const ImportExportModal__groups = (): string => 'グループ';

export const ImportExportModal__ignore = (): string => '無視';

export const ImportExportModal__image_generation_data = (): string => "画像生成データ";

export const ImportExportModal__image_generation_files_are_still_included = (): string => "保存済みの画像生成で使われるファイルはZIPに含まれます。";

export const ImportExportModal__import = (): string => 'インポート';

export const ImportExportModal__import_export = (): string => 'インポート / エクスポート';

export const ImportExportModal__import_failed = (): string => 'インポートに失敗しました';

export const ImportExportModal__import_successful = (): string => 'インポートしました。';

export const ImportExportModal__importing_data = (): string => 'データをインポートしています...';

export const ImportExportModal__keep_current = (): string => '現在の値を維持';

export const ImportExportModal__linked_folders_need_access_on_this_device = (): string => "リンクしたフォルダのファイルは元のフォルダに残ります。復元したリンクを使うには、この端末からフォルダにアクセスできる必要があります。";

export const ImportExportModal__lm_parameters = (): string => 'LMパラメータ（温度など）';

export const ImportExportModal__mode_and_data_strategy = (): string => 'モードとデータ方針';

export const ImportExportModal__model_graph_definitions = (): string => "モデル構造定義";

export const ImportExportModal__next = (): string => '次へ';

export const ImportExportModal__no_settings_or_profiles = (): string => 'このバックアップには設定またはプロファイルがありません。';

export const ImportExportModal__output_filename = (): string => '出力ファイル名';

export const ImportExportModal__overwrite = (): string => '上書き';

export const ImportExportModal__paste_base64_to_import = (): string => "Base64を貼り付けて読み込む";

export const ImportExportModal__paste_the_base64_zip_to_review_before_importing = (): string => "コピーしたBase64文字列を貼り付けます。ZIPを復元した後、内容と設定を確認してからインポートできます。";

export const ImportExportModal__portable_data = (): string => 'ポータブルデータ';

export const ImportExportModal__prepare_base64 = (): string => "Base64文字列を作成";

export const ImportExportModal__preparing_base64 = (): string => "Base64文字列を作成しています…";

export const ImportExportModal__profiles = (): string => 'プロファイル';

export const ImportExportModal__provider_profiles = (): string => 'プロバイダープロファイル';

export const ImportExportModal__read_base64 = (): string => "読み込む";

export const ImportExportModal__ready_to_export = (): string => 'エクスポートの準備完了';

export const ImportExportModal__replace_clears_current_data = (): string => "現在のチャット、設定、ワークフロー、画像生成データ、ブラウザ内のフォルダ、フォルダへのリンク、モデル構造定義、RPC接続を消去してから、ZIP内のデータを復元します。ZIPに含まれない項目は削除されます。";

export const ImportExportModal__replace_restore = (): string => '置換（復元）';

export const ImportExportModal__restore_if_initial = (): string => '初期状態なら復元';

export const ImportExportModal__restore_preset = (): string => '復元プリセット';

export const ImportExportModal__rpc_connections = (): string => "RPC接続";

export const ImportExportModal__rpc_private_keys_stay_in_the_original_browser = (): string => "RPCの秘密鍵は、作成元のブラウザに残ります。";

export const ImportExportModal__settings_and_profiles = (): string => '設定とプロファイル';

export const ImportExportModal__title_generation_model = (): string => 'タイトル生成モデル';

export const ImportExportModal__untitled_chat = (): string => '無題のチャット';

export const ImportExportModal__upload_backup_to_restore_or_merge = (): string => 'データを復元または統合するには、バックアップ ZIP を選択するか、ここにドロップします。';

export const ImportExportModal__url_and_http_headers = (): string => 'URLとHTTPヘッダー';

export const ImportExportModal__verifying_integrity = (): string => '整合性を検証しています...';

export const ImportExportModal__view_in_file_explorer = (): string => 'ファイルエクスプローラーで表示';

export const ImportExportModal__workflow_run_history = (): string => "ワークフローの実行履歴";

export const ImportExportModal__workflows = (): string => "ワークフロー";

export const ImportExportModal__zip_may_include_connection_credentials = (): string => "ZIPファイルには、接続設定に保存した認証情報が含まれることがあります。";

export const ImportExportService__export_dump_failed = (): string => 'エクスポートデータの出力に失敗しました';

export const ImportExportService__invalid_zip_file = (): string => '無効なZIPファイルです';

export const LanguageSelector__language = (): string => '言語';

export const LauncherSettings__could_not_save_display_settings = (): string => '表示設定を保存できませんでした。もう一度お試しください。';

export const LauncherSettings__only_changes_visibility_on_home_and_in_the_launcher = (): string => 'ホームとランチャーでの表示だけを切り替えます。';

export const LauncherSettings__show_unimplemented_launcher_entries = (): string => '未実装の項目を表示';

export const LlamaCppBrowserArchitectureSettings__applies_on_next_qwen4_use = (): string => '対応する Qwen4 モデルを次に利用するときに適用されます。生成が大幅に遅くなる場合は、この設定をオフにしてお試しください。';

export const LlamaCppBrowserArchitectureSettings__could_not_save_optimization_settings = (): string => '推論の最適化設定を保存できませんでした。';

export const LlamaCppBrowserArchitectureSettings__optimize_qwen4_inference = (): string => 'Qwen4 の推論を最適化';

export const LlamaCppBrowserDeletionDialog__also_delete_shared_multimodal_files = (): string => "共有のマルチモーダル用ファイルも削除する";

export const LlamaCppBrowserDeletionDialog__other_variants_will_lose_multimodal_support = (): string => "このリポジトリの他のモデルも同じファイルを使用しています。削除すると、それらのマルチモーダル機能も使えなくなります。";

export const LlamaCppBrowserDownloadDestination__browser_storage = (): string => 'ブラウザ内の保存領域（OPFS）';

export const LlamaCppBrowserDownloadDestination__download_to = (): string => 'ダウンロード先';

export const LlamaCppBrowserDownloadDestination__linked_folder = (): string => 'リンクしたフォルダ';

export const LlamaCppBrowserDownloadDestination__not_linked = (): string => '未設定';

export const LlamaCppBrowserDownloadDestination__reconnect_in_folder_settings = (): string => 'ダウンロード先の「フォルダをリンク」からアクセスを再許可してください。';

export const LlamaCppBrowserDownloadSources__copy_failed = (): string => "コピーできませんでした。URLを選択してコピーしてください。";

export const LlamaCppBrowserDownloadSources__copy_url = (): string => "URLをコピー";

export const LlamaCppBrowserDownloadSources__current_file = (): string => "現在処理中のファイル";

export const LlamaCppBrowserDownloadSources__files_and_sources = (): string => "ファイルと取得元";

export const LlamaCppBrowserDownloadSources__request_urls_help = (): string => "Naidanが取得に使うファイルのURLです。";

export const LlamaCppBrowserDownloadSources__revision = (): string => "リビジョン";

export const LlamaCppBrowserDownloadSources__url_copied = (): string => "URLをコピーしました。";

export const LlamaCppBrowserErrorDetails__copied = (): string => "コピーしました";

export const LlamaCppBrowserErrorDetails__copy_details = (): string => "詳細をコピー";

export const LlamaCppBrowserErrorDetails__copy_failed_select_the_text = (): string => "コピーできませんでした。テキストを選択してコピーしてください。";

export const LlamaCppBrowserErrorDetails__details = (): string => "詳細";
