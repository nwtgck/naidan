export const ImageEditor__discard = (): string => '破棄';

export const ImageEditor__discard_changes = (): string => '変更を破棄しますか？';

export const ImageEditor__elliptical_selection = (): string => '楕円選択';

export const ImageEditor__fill_everything_outside_selection = (): string => '選択範囲の外側を塗りつぶす';

export const ImageEditor__fill_selection_area = (): string => '選択範囲を塗りつぶす';

export const ImageEditor__finish = (): string => '完了';

export const ImageEditor__flip_horizontal = (): string => '左右反転';

export const ImageEditor__flip_vertical = (): string => '上下反転';

export const ImageEditor__free_resizing = (): string => '自由にサイズ変更';

export const ImageEditor__image_editor = (): string => '画像エディタ';

export const ImageEditor__maintain_aspect_ratio = (): string => '縦横比を維持';

export const ImageEditor__mask_in = (): string => '内側をマスク';

export const ImageEditor__mask_out = (): string => '外側をマスク';

export const ImageEditor__original = (): string => '元の形式';

export const ImageEditor__output_format = (): string => '出力形式';

export const ImageEditor__pick_color_from_canvas = (): string => 'キャンバスから色を選択';

export const ImageEditor__recent = (): string => '最近使った色';

export const ImageEditor__rectangular_selection = (): string => '長方形選択';

export const ImageEditor__redo = (): string => 'やり直す';

export const ImageEditor__reset = (): string => 'リセット';

export const ImageEditor__reset_image = (): string => '画像をリセット';

export const ImageEditor__reset_zoom = (): string => 'ズームをリセット';

export const ImageEditor__resize_px = (): string => 'サイズ変更（px）';

export const ImageEditor__rotate_left = (): string => '左に回転';

export const ImageEditor__rotate_right = (): string => '右に回転';

export const ImageEditor__selection = (): string => '選択';

export const ImageEditor__toggle_tools_sidebar = (): string => 'ツールサイドバーを切り替える';

export const ImageEditor__tools = (): string => 'ツール';

export const ImageEditor__transform = (): string => '変形';

export const ImageEditor__transparent = (): string => '透明';

export const ImageEditor__undo = (): string => '元に戻す';

export const ImageEditor__wheel_to_zoom_middle_click_or_alt_plus_drag_to_pan = (): string => 'ホイールでズームします。中クリックまたは Alt＋ドラッグで移動します。';

export const ImageEditor__white = (): string => '白';

export const ImageEditor__zoom = (): string => 'ズーム';

export const ImageEditor__zoom_in = (): string => '拡大';

export const ImageEditor__zoom_out = (): string => '縮小';

export const ImageEngineState__busy_during_generation = ({ phase }: { phase: string }): string => `画像を生成中（${phase}）です。エンジンが待機状態に戻るまで、値を更新できません。`;

export const ImageEngineState__could_not_read_state = (): string => "エンジンの状態を取得できませんでした。";

export const ImageEngineState__detail_label = ({ detail }: { detail: "model" | "profile" | "source" | "threads" }): string => {
  switch (detail) {
  case "model": return "モデルのバージョン";
  case "profile": return "実行プロファイル";
  case "source": return "アーティファクトのソース";
  case "threads": return "CPUスレッド数（実効値）";
  default: {
    const exhaustive: never = detail;
    throw new Error(String(exhaustive));
  }
  }
};

export const ImageEngineState__engine_busy_until_idle = (): string => "エンジンが処理中です。待機状態に戻ってから更新してください。";

export const ImageEngineState__engine_state = (): string => "エンジンの状態";

export const ImageEngineState__memory_label = ({ measure }: { measure: "wasm" | "file-cache" | "model-tensors" | "host-buffers" | "non-host-buffers" | "last-cpu-buffers" | "last-non-cpu-buffers" | "last-unknown-buffers" }): string => {
  switch (measure) {
  case "wasm": return "Wasmメモリの確保容量";
  case "file-cache": return "モデルファイルの読取キャッシュ";
  case "model-tensors": return "モデルテンソルの論理サイズ";
  case "host-buffers": return "管理中のホスト側バッファ";
  case "non-host-buffers": return "管理中の非ホスト側バッファ";
  case "last-cpu-buffers": return "直近報告のCPU実行用バッファ";
  case "last-non-cpu-buffers": return "直近報告の非CPU実行用バッファ";
  case "last-unknown-buffers": return "直近報告の実行用バッファ（デバイス不明）";
  default: {
    const exhaustive: never = measure;
    throw new Error(String(exhaustive));
  }
  }
};

export const ImageEngineState__memory_observations = (): string => "メモリの観測値";

export const ImageEngineState__memory_values_are_not_total_gpu_memory = (): string => "これらの値は重複する場合があります。合計使用量、GPUメモリの実使用量、空き容量ではありません。";

export const ImageEngineState__no_model_loaded = (): string => "エンジンにモデルは読み込まれていません。";

export const ImageEngineState__not_observed_yet = (): string => "エンジンの状態はまだ取得していません。";

export const ImageEngineState__observed_at = ({ time }: { time: string }): string => `取得時刻: ${time}`;

export const ImageEngineState__refresh_state = (): string => "状態を更新";

export const ImageEngineState__refreshing = (): string => "更新中…";

export const ImageEngineState__released = (): string => "エンジンのリソースは解放されました。";

export const ImageEngineState__runtime_and_model = (): string => "実行環境とモデル";

export const ImageEngineState__runtime_buffer_reports_may_be_missing = (): string => "実行用バッファの値は既存の報告に基づくため、古い場合があります。0 B は未報告の場合もあります。";

export const ImageEngineState__some_counters_saturated = (): string => "一部の内部カウンターが上限に達しました。";

export const ImageEngineState__unavailable = (): string => "このビルドではエンジンの状態を取得できません。";

export const ImageEngineState__unknown_model = (): string => "不明なモデル";

export const ImageGenerationEditor__choose_model_to_begin = (): string => '保存済みのモデルを選ぶか、「モデル」で準備してください。下のファイル選択からも使えます。';

export const ImageGenerationEditor__custom_size = (): string => "自由入力";

export const ImageGenerationEditor__edits_apply_to_next_generation = (): string => "編集内容は次の生成から適用されます。";

export const ImageGenerationEditor__fixed_seed = (): string => "シードを固定";

export const ImageGenerationEditor__image_size = (): string => "画像サイズ";

export const ImageGenerationEditor__model_configuration = (): string => "構成";

export const ImageGenerationEditor__new_seed_each_time = (): string => "毎回ランダム";

export const ImageGenerationEditor__pick_new_seed = (): string => "新しいシードを選んで固定";

export const ImageGenerationEditor__prepare_model = (): string => "モデルを用意";

export const ImageGenerationEditor__remote_catalog_is_out_of_date = (): string => "相手側のモデル一覧は最新ではありません。自動選択を使う前に一覧を再読み込みしてください。";

export const ImageGenerationEditor__remote_catalog_requires_manual_selection = (): string => "この相手側のモデル一覧は自動選択に対応していません。モデルと構成ファイルを手動で選択してください。";

export const ImageGenerationEditor__remote_presets_only_apply_shared_settings = (): string => "相手側での生成には、画像生成RPCが対応する設定だけを適用します。端末固有の設定は相手側で管理されます。";

export const ImageGenerationEditor__resolution_must_use_supported_dimensions = (): string => "幅と高さは128〜2048ピクセルの範囲で、64の倍数にしてください。";

export const ImageGenerationEditor__sampling_settings = (): string => 'サンプリング設定';

export const ImageGenerationEditor__selected_remote_files_are_unavailable_or_changed = (): string => "選択した相手側のファイルの一部が見つからないか、変更されているか、互換性がありません。モデル構成を確認してください。固定したファイルは置き換えていません。";

export const ImageGenerationEditor__swap_width_and_height = (): string => "縦横を入れ替え";

export const ImageGenerationEditor__view_result = (): string => "結果を見る";

export const ImageGenerationHistory__close_details = (): string => '詳細を閉じる';

export const ImageGenerationHistory__delete_image_file = (): string => '画像ファイルを削除';

export const ImageGenerationHistory__deleting_image_file_affects_other_records = (): string => '生成された画像ファイルだけを削除します。履歴の記録・途中画像・入力画像は残ります。このファイルを参照するほかの記録では画像を表示できなくなります。';

export const ImageGenerationHistory__experimental_history_notice = (): string => '生成履歴の保存は実験的な機能です。Naidanの更新によって、保存された画像や生成情報が失われる場合があります。残しておきたい画像は、ダウンロードして保管してください。';

export const ImageGenerationHistory__first_page = (): string => '最初のページ';

export const ImageGenerationHistory__generation_details = (): string => '生成の詳細';

export const ImageGenerationHistory__include_settings_in_png = (): string => 'PNGに生成設定を含める';

export const ImageGenerationHistory__last_page = (): string => '最後のページ';

export const ImageGenerationHistory__load_more = (): string => 'さらに表示';

export const ImageGenerationHistory__loading_history = (): string => '履歴を読み込んでいます…';

export const ImageGenerationHistory__next_page = (): string => '次のページ';

export const ImageGenerationHistory__no_history_found = (): string => '保存された生成履歴はありません。';

export const ImageGenerationHistory__opfs_required = (): string => '生成履歴はNaidanの保存先がOPFSのときに使えます。それ以外でも画像の生成とダウンロードはできます。';

export const ImageGenerationHistory__page_of_total = ({ page, total }: { page: number; total: number }): string => `${total} ページ中 ${page} ページ`;

export const ImageGenerationHistory__previous_page = (): string => '前のページ';

export const ImageGenerationHistory__read_warnings = ({ shown, total }: { shown: number; total: number }): string => `読み取り時の警告（${shown} / ${total} 件）`;

export const ImageGenerationHistory__readable_matches = ({ shown, total }: { shown: number; total: number }): string => `読み取れた検索結果: ${shown} / ${total} 件`;

export const ImageGenerationHistory__refresh = (): string => '更新';

export const ImageGenerationHistory__remove_from_history = (): string => '履歴から削除';

export const ImageGenerationHistory__removing_keeps_image_files = (): string => 'この履歴の記録だけを削除します。ほかの記録から使われる可能性があるため、画像ファイルは残ります。';

export const ImageGenerationHistory__requested_seed = (): string => '指定したシード';

export const ImageGenerationHistory__requested_settings = (): string => '指定した設定';

export const ImageGenerationHistory__reuse_does_not_download_models = (): string => '設定の再利用ではモデルをダウンロードしません。見つからないファイルは再選択してください。シードの指定が-1の場合、実際に使われた乱数シードは記録されていません。';

export const ImageGenerationHistory__reuse_settings = (): string => '設定を再利用';

export const ImageGenerationHistory__search_history = (): string => 'プロンプトやモデルを検索';

export const ImageGenerationHistory__some_history_files_could_not_be_read = (): string => "一部の履歴ファイルを読み取れませんでした。読み取れた履歴だけを表示しています。元のファイルは変更していません。";

export const ImageGenerationHistory__use_as_initial_image = (): string => '初期画像に使う';

export const ImageGenerationHistory__use_as_reference_image = (): string => '参照画像に使う';

export const ImageGenerationHistory__zip_backups_include_saved_history = (): string => "新しく作成したZIPバックアップには、保存済みの生成履歴と利用可能な画像ファイルが含まれます。履歴を復元するには「置換（復元）」を選んでください。";

export const ImageGenerationLab__back_to_generation = (): string => '生成に戻る';

export const ImageGenerationLab__continue_without_missing_files = (): string => '不足ファイルを使わずに続ける';

export const ImageGenerationLab__debug = (): string => 'デバッグ';

export const ImageGenerationLab__disabled_loras_not_restored = (): string => "無効だった次のLoRAは見つからないため復元されませんでした。生成は続行できます。";

export const ImageGenerationLab__history = (): string => "作った画像";

export const ImageGenerationLab__image_generation_entirely_in_browser = (): string => 'ブラウザ完結の画像生成';

export const ImageGenerationLab__models = (): string => 'モデル';

export const ImageGenerationLab__prepare_models_help = (): string => 'モデルをダウンロードするかフォルダを追加して、生成画面で設定を選びます。';

export const ImageGenerationLab__record_detailed_logs = (): string => '詳細ログを記録';

export const ImageGenerationLab__saved_models = (): string => "保存済みモデル";

export const ImageGenerationLab__select_missing_files = (): string => '復元できないファイルがあります。生成する前に再選択するか、不足ファイルを使わずに続けることを選んでください。';

export const ImageGenerationMonitor__images_generated = ({ completed, total }: { completed: number, total: number }): string => `${completed} / ${total} 枚生成済み`;

export const ImageGenerationMonitor__preparing_generation = (): string => "生成を準備中…";

export const ImageGenerationMonitor__request_position = ({ current, total, image, images }: { current: number, total: number, image: number, images: number }): string => `プロンプト ${current} / ${total} · このプロンプトの ${image} / ${images} 枚目`;

export const ImageGenerationMonitor__saving_results = (): string => "生成結果を保存中…";

export const ImageGenerationMonitor__unsaved_images = ({ count }: { count: number }): string => `未保存の画像 ${count} 枚`;

export const ImageGenerationOperationActions__no_completed_images = (): string => "保存できる完成画像はまだありません。";

export const ImageGenerationOperationActions__saving_results = (): string => "結果を保存中…";

export const ImageGenerationPreview__preview_from_cancelled_generation = (): string => '中止した生成の途中プレビュー（未完成）';

export const ImageGenerationPreview__preview_from_failed_generation = (): string => '生成に失敗した画像の途中プレビュー（未完成）';

export const ImageGenerationProgress__processing_step = ({ current, total }: { current: number; total: number }): string => `ステップ ${current} / ${total} を処理中`;

export const ImageGenerationProgress__steps_completed = ({ current, total }: { current: number; total: number }): string => `${current} / ${total} ステップ完了`;

export const ImageGenerationResults__about_saved_history = (): string => '履歴の保存について';

export const ImageGenerationResults__current_images_are_temporary = (): string => "この画面の画像は一時的なものです。保存された生成結果は「作った画像」に残ります。";

export const ImageGenerationResults__display_settings = (): string => "表示設定";

export const ImageGenerationResults__history_save_failed_download_image = (): string => '画像は生成できましたが、履歴を保存できませんでした。下の画像はダウンロードできます。';

export const ImageGenerationResults__history_setting_applies_to_next_generation = (): string => "変更は次の生成から適用されます。";

export const ImageGenerationResults__image_generation_failed = (): string => '画像を生成できませんでした';

export const ImageGenerationResults__images_kept_on_screen = (): string => "この画面に残す枚数";

export const ImageGenerationResults__latest_generation = (): string => '直近の生成';

export const ImageGenerationResults__no_final_image_was_created = (): string => '今回の生成では完成画像を作成できませんでした。';

export const ImageGenerationResults__previous_results = (): string => '以前の生成結果';

export const ImageGenerationResults__retry_saving = (): string => '保存を再試行';

export const ImageGenerationResults__return_to_opfs_to_retry = (): string => "保存先をOPFSに戻すと、これらの生成履歴の保存を再試行できます。";

export const ImageGenerationResults__save_generation_history = (): string => '生成履歴を保存する';

export const ImageGenerationResults__saved_to_history = (): string => "「作った画像」に保存しました";

export const ImageGenerationResults__saving_history = (): string => '履歴を保存しています…';

export const ImageGenerationResults__unsaved_generations = (): string => '未保存の生成';

export const ImageGenerationResults__view_diagnostics = (): string => '診断情報を見る';

export const ImageGenerationResults__view_in_my_images = (): string => "作った画像で見る";

export const ImageGenerationSettings__auto = (): string => '自動';

export const ImageGenerationSettings__click_to_enter_specific_seed = (): string => 'クリックして特定のシードを入力';

export const ImageGenerationSettings__create_image_experimental = (): string => '画像を作成（試験的）';

export const ImageGenerationSettings__explicitly_generate_random_seed_in_browser_for_each_image = (): string => '画像ごとにブラウザでランダムなシードを生成する';

export const ImageGenerationSettings__height = (): string => '高さ';

export const ImageGenerationSettings__image_model = (): string => '画像モデル';

export const ImageGenerationSettings__jpeg = (): string => 'JPEG';

export const ImageGenerationSettings__no_tools_available_for_this_provider = (): string => 'このプロバイダーで利用できるツールはありません';

export const ImageGenerationSettings__number_of_images = (): string => '画像の枚数';

export const ImageGenerationSettings__original = (): string => '元の形式';

export const ImageGenerationSettings__png = (): string => 'PNG';

export const ImageGenerationSettings__qty = (): string => '枚数';

export const ImageGenerationSettings__resolution = (): string => '解像度';

export const ImageGenerationSettings__save_format = (): string => '保存形式';

export const ImageGenerationSettings__seed = (): string => 'シード';

export const ImageGenerationSettings__select_image_model = (): string => '画像モデルを選択';

export const ImageGenerationSettings__steps = (): string => 'ステップ';

export const ImageGenerationSettings__swap_width_and_height = (): string => '幅と高さを入れ替える';

export const ImageGenerationSettings__webp = (): string => 'WebP';

export const ImageGenerationSettings__width = (): string => '幅';

export const ImageGenerationViewer__close_preview = (): string => 'プレビューを閉じる';

export const ImageGenerationViewer__details = (): string => "詳細と操作";

export const ImageGenerationViewer__image_preview = (): string => '画像を拡大表示';

export const ImageGenerationViewer__next_image = (): string => '次の画像';

export const ImageGenerationViewer__previous_image = (): string => '前の画像';

export const ImageGenerationViewer__reset_view = (): string => '全体を表示';

export const ImageGenerationViewer__zoom_in = (): string => '拡大';

export const ImageGenerationViewer__zoom_out = (): string => '縮小';

export const ImageGenerationWorkspace__generate_without_saving = (): string => "この画面では保存せずに生成";

export const ImageHistoryImage__could_not_load_image = (): string => '画像を読み込めませんでした。';

export const ImageHistoryImage__image_unavailable = (): string => 'この画像ファイルは見つかりません。';

export const ImageHistoryImage__loading_image = (): string => '画像を読み込んでいます…';

export const ImageHostModelDirectories__browser_storage = (): string => 'ブラウザ内の保存領域（OPFS）';

export const ImageHostModelDirectories__browser_storage_unavailable = (): string => 'このブラウザでは、ブラウザ内の保存領域（OPFS）にモデルをダウンロードできません。';

export const ImageHostModelDirectories__choose_folder_above_owner = (): string => 'Hugging Faceの所有者フォルダをまとめた親フォルダを選びます。各リポジトリ内のファイル配置はそのまま使います。';

export const ImageHostModelDirectories__download_to = (): string => 'ダウンロード先';

export const ImageHostModelDirectories__example_folder_layout = (): string => 'フォルダ名・ファイル名は例です';

export const ImageHostModelDirectories__folder_access = ({ access }: { access: 'readwrite' | 'read' | 'prompt' | 'missing' | 'error' | 'unsupported' }): string => ({
  readwrite: '読み取り・書き込み可能',
  read: '書き込みの許可が必要',
  prompt: 'アクセスの許可が必要',
  missing: 'フォルダの再指定が必要',
  error: 'フォルダにアクセスできません',
  unsupported: 'このブラウザまたはビルドでは利用できません',
})[access];

export const ImageHostModelDirectories__link_folder = (): string => 'フォルダをリンク';

export const ImageHostModelDirectories__linked_folder = (): string => 'リンクしたフォルダ';

export const ImageHostModelDirectories__linked_folders = ({ count }: { count: number }): string => `リンクしたフォルダ (${count})`;

export const ImageHostModelDirectories__linked_folders_unavailable = (): string => 'このブラウザまたはビルドではフォルダをリンクできません。';

export const ImageHostModelDirectories__reconnect = (): string => '再接続';

export const ImageHostModelDirectories__unlink = (): string => 'リンクを解除';

export const ImageHostModelDirectories__unlink_keeps_files = (): string => 'リンクを解除してもフォルダ内のファイルは削除されません。';

export const ImageInferenceLocation__compute_with = (): string => "計算先";

export const ImageInferenceLocation__connect_in_rpc_settings = (): string => "生成する前に、Naidan RPC設定で接続してください。";

export const ImageInferenceLocation__explicit_model_configuration = (): string => "モデル構成を明示的に指定";

export const ImageInferenceLocation__list_remote_models = (): string => "相手のモデル一覧を取得";

export const ImageInferenceLocation__refresh_connections = (): string => "接続一覧を更新";

export const ImageInferenceLocation__remote_model = (): string => "相手のモデル";

export const ImageInferenceLocation__remote_models_are_read_only = (): string => "相手側にあるモデルファイルだけを選択できます。モデルのダウンロード・取り込み・相手側の設定変更は、意図的に提供していません。";

export const ImageInferenceLocation__this_device = (): string => "この端末";

export const ImageInferenceLocation__use_configuration = (): string => "この構成を使う";

export const ImageInfoDisplay__copy_prompt = (): string => 'プロンプトをコピー';

export const ImageInfoDisplay__copy_seed = (): string => 'シードをコピー';

export const ImageInfoDisplay__image_info = (): string => '画像情報';

export const ImageInfoDisplay__prompt = (): string => 'プロンプト';

export const ImageInfoDisplay__seed = (): string => 'シード';
