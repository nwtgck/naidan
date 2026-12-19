export const workflow__runtime_type_check = (): string => "値を取得したときに型を確認します。";

export const workflow__save = (): string => "保存";

export const workflow__save_as_part = (): string => "選択したステップをパーツとして保存";

export const workflow__save_copy = (): string => "コピーを保存";

export const workflow__save_error = (): string => "操作を完了できませんでした。";

export const workflow__saved = (): string => "保存済み";

export const workflow__saving_unavailable = (): string => "ワークフローの保存にはOPFSストレージとWeb Locksが必要です。定義の編集とエクスポートはできます。";

export const workflow__search_query = (): string => "検索語";

export const workflow__select_models = (): string => "モデルを選択";

export const workflow__select_step = (): string => "入力を設定するステップを選択してください。";

export const workflow__selected = (): string => "選択中";

export const workflow__settings = (): string => "ステップの設定";

export const workflow__share_structure = (): string => "構造だけをエクスポート";

export const workflow__share_structure_notice = (): string => "入力した内容・名前・モデル接続・フォルダー参照・ツール引数を取り除きます。参照関係と制御構造は、新しい識別子で保持します。実行可能なバックアップではなく、再設定用のテンプレートです。共有前に内容を確認してください。";

export const workflow__shell_mount_notice = (): string => "呼び出すたびに新しいシェルを作り、選択したフォルダーだけを /workspace に接続します。他のNaidanフォルダーやチャットのファイルは接続しません。";

export const workflow__shell_script = (): string => "シェルスクリプト";

export const workflow__shell_timeout_milliseconds = (): string => "シェルの時間上限（ミリ秒）";

export const workflow__source = (): string => "参照元";

export const workflow__start_value = (): string => "開始値";

export const workflow__state_notice = (): string => "反復間の状態、収集する項目、分岐の公開出力はステップのJSONで設定できます。";

export const workflow__stderr_limit_bytes = (): string => "標準エラー出力の上限（バイト）";

export const workflow__stdout_limit_bytes = (): string => "標準出力の上限（バイト）";

export const workflow__step_executions = (): string => 'ステップの実行回数';

export const workflow__step_reference = (): string => "ステップの出力";

export const workflow__steps = (): string => "ステップ";

export const workflow__stop = (): string => "生成を停止";

export const workflow__stop_after_iteration = (): string => 'この反復の後に終了する条件';

export const workflow__stop_on_tool_failure = (): string => "エラーとして停止";

export const workflow__structured_input = (): string => "構造化した入力（JSON）";

export const workflow__subtract_numbers = (): string => '減算 (−)';

export const workflow__system_prompt = (): string => "システムプロンプトの上書き";

export const workflow__temperature = (): string => "温度";

export const workflow__temporary_results_notice = (): string => "結果ファイルは一時保存のため、削除されることがあります。ファイルがなくなっても、このスナップショットはコピーできます。";

export const workflow__text_generation = (): string => "テキスト生成";

export const workflow__text_preview_unavailable = (): string => "UTF-8のテキストとして表示できません。バイナリ出力を使用してください。";

export const workflow__then = (): string => "条件に一致する場合";

export const workflow__time_limit = (): string => '制限時間';

export const workflow__timeout_includes_waiting = (): string => '入力や承認を待つ時間も含みます。時間切れになっても確定済みの結果は残ります。';

export const workflow__timeout_seconds = (): string => '制限時間（秒）';

export const workflow__tool = (): string => "ツール";

export const workflow__tool_arguments = (): string => "ツールの引数";

export const workflow__tool_call_id = (): string => "ツール呼び出しの識別子";

export const workflow__tool_call_limit = (): string => "ツール呼び出しの上限";

export const workflow__tool_failure_policy = (): string => "ツールが失敗したとき";

export const workflow__tool_history_notice = (): string => "過去の呼び出しと結果を表すパーツです。識別子を対応させてください。これらから権限を付与したり、ツールを実行したりはしません。";

export const workflow__tool_name = (): string => "ツール名";

export const workflow__tool_permission = (): string => "このツール呼び出しを許可しますか？";

export const workflow__tool_permission_notice = (): string => "以下の引数を確認してください。許可は今回の呼び出しだけに適用します。シェルが行った変更は、停止しても元に戻りません。";

export const workflow__tool_raw_arguments = (): string => "元の引数の文字列";

export const workflow__tool_result_code = (): string => "ツールのエラーコード";

export const workflow__tool_result_status = (): string => "ツール結果の状態";

export const workflow__tool_round_limit = (): string => "生成ラウンドの上限";

export const workflow__tools_notice = (): string => "ツール呼び出し、画像生成、音声生成、Assistantの続き生成は、このエディタにはまだ統合していません。";

export const workflow__total_loop_iterations = (): string => '反復回数の合計';

export const workflow__undo = (): string => "元に戻す";

export const workflow__unfinished_run = (): string => "完了が記録されていません";

export const workflow__unreadable_history = (): string => "読み込めない実行履歴があります。元のファイルは保持しています。";

export const workflow__unsaved = (): string => "未保存の変更";

export const workflow__untitled = (): string => "名称未設定のワークフロー";

export const workflow__use_current_model = (): string => "現在の接続設定を使う";

export const workflow__use_default_limits = (): string => '既定の上限に戻す';

export const workflow__validation = (): string => "実行前の確認";

export const workflow__value = (): string => "値";

export const workflow__value_evaluations = (): string => '値の評価回数';

export function workflow__value_sources({ sources }: { sources: readonly ('definition' | 'tool_output' | 'model_output' | 'file_input' | 'interactive_input' | 'unknown')[] }): string {
  const labels = {
    tool_output: 'ツールの結果',
    definition: "定義内の固定値",
    model_output: "モデルの回答",
    file_input: "ファイル",
    interactive_input: "実行中の入力",
    unknown: "出所不明",
  };
  return "値の出所：" + sources.map(source => labels[source]).join(', ');
}

export const workflow__view_result = (): string => "結果を表示";

export const workflow__waiting = (): string => "入力待ち";

export const workflow__workflows = (): string => "ワークフロー";

export const workflow__write_file = (): string => "ファイルに保存";

export const workflow__written_files = (): string => "この実行で保存したファイルです。ダウンロードには、結果を最初に開いた時点の内容が含まれます。";

export const LlamaCppBrowserGenerationPreferences__disabled = (): string => "無効";

export const LlamaCppBrowserGenerationPreferences__image_input = (): string => "画像入力";

export const LlamaCppBrowserGenerationPreferences__inherit = ({ value }: { value: string | undefined }): string => value === undefined ? "継承" : "継承: " + value;

export const LlamaCppBrowserGenerationPreferences__mtp_support_is_pending = (): string => "チャットでの MTP 対応は準備中です。設定は保存されます。";

export const LlamaCppBrowserGenerationPreferences__multi_token_prediction = (): string => "複数トークン予測（MTP）";

export const LlamaCppBrowserGenerationPreferences__when_available = (): string => "利用できる場合に使う";

export const LlamaCppBrowserGlobalGenerationPreferences__could_not_save = (): string => "設定を保存できませんでした。";

export const llamaCppBrowserChatPreferences__image_disabled_input = (): string => "このチャットでは画像入力が無効です。画像を外すか、チャット設定で画像入力を許可してください。";

export const llamaCppDiagnostics__checking_shared_worker = (): string => "SharedWorker を確認しています…";

export const llamaCppDiagnostics__diagnostics_worker = (): string => "診断用 Worker";

export const llamaCppDiagnostics__latest_completed_result = (): string => "直近の完了結果";

export const llamaCppDiagnostics__partial_results = (): string => "途中結果";

export const llamaCppDiagnostics__results_by_model = (): string => "モデル別の結果";

export const llamaCppDiagnostics__shared_worker_could_not_start = (): string => "SharedWorker を起動できませんでした。再試行するにはモデル一覧を更新してください。";

export const llamaCppDiagnostics__shared_worker_unavailable = (): string => "この環境では SharedWorker を利用できません。";

export const llamaCppDiagnostics__streaming_zip_unavailable = (): string => "この環境ではモデル別 ZIP をストリーム保存できません。すべての結果は画面下部のボタンから保存できます。";

export const llamaCppDiagnostics__whole_model = (): string => "モデル全体";

export const llamaCppDiagnostics__zips_available = ({ count }: { count: number }): string => `保存可能な ZIP ${count} 件`;
