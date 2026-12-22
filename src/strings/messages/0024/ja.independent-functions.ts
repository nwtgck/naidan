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

export const AppSidebar__new_studio_session = (): string => '新しいセッション';

export const AudioDrama__acting_direction = (): string => '演技の指示';

export const AudioDrama__add = (): string => '追加';

export const AudioDrama__add_line = (): string => '台詞を追加';

export const AudioDrama__calmly = (): string => '落ち着いて';

export const AudioDrama__cast = (): string => '登場人物';

export const AudioDrama__character = (): string => '登場人物';

export const AudioDrama__character_number = ({ number }: { number: number }): string => `登場人物 ${number}`;

export const AudioDrama__cheerfully = (): string => '明るく';

export const AudioDrama__choose_a_new_voice = (): string => '声を決め直す';

export const AudioDrama__choose_automatically = (): string => '自動で決める';

export const AudioDrama__choose_matching_model = (): string => 'まとめて生成する場合は Drama 3、台詞ごとに生成する場合は音声合成モデルを選択してください。';

export const AudioDrama__choose_voices_for = ({ names }: { names: string }): string => `${names} に保存した声を割り当ててください。`;

export const AudioDrama__confused = (): string => '戸惑って';

export const AudioDrama__could_not_mix_lines = (): string => '台詞をつなげませんでした。音声と台本の長さをご確認ください。';

export const AudioDrama__delete_line = (): string => '台詞を削除';

export const AudioDrama__direction = (): string => '演出';

export const AudioDrama__direction_for_line = ({ number }: { number: number }): string => `台詞 ${number} の演技の指示`;

export const AudioDrama__download_and_generate = (): string => 'ダウンロードして生成';

export const AudioDrama__edited = (): string => '変更あり';

export const AudioDrama__enter_a_line = (): string => '台詞を入力…';

export const AudioDrama__first_sixteen_characters = (): string => 'Drama 3 で使えるのは最初の16人までです。台詞の登場人物を変更してください。';

export const AudioDrama__forcefully = (): string => '力強く';

export const AudioDrama__generate_all = (): string => '全体を生成';

export const AudioDrama__generate_line = (): string => 'この台詞を生成';

export const AudioDrama__generating = (): string => '生成中…';

export const AudioDrama__generating_audio = (): string => '音声を生成中';

export const AudioDrama__go_to_line = (): string => '台詞の位置へ移動';

export const AudioDrama__last_generated_audio = (): string => '再生・保存には前回生成した音声を使います。新しい台詞や変更はまだ反映されていません。';

export const AudioDrama__laughing = (): string => '笑いながら';

export const AudioDrama__line = ({ number }: { number: number }): string => `台詞 ${number}`;

export const AudioDrama__line_by_line = (): string => '台詞ごとに生成';

export const AudioDrama__line_count = ({ count }: { count: number }): string => `${count} 台詞`;

export const AudioDrama__loading_session = (): string => 'セッションを読み込み中…';

export const AudioDrama__model_selects_the_voice = (): string => 'モデルが声を選択';

export const AudioDrama__move_down = (): string => '下へ移動';

export const AudioDrama__move_up = (): string => '上へ移動';

export const AudioDrama__name = (): string => '名前';

export const AudioDrama__new_script = (): string => '新しい台本';

export const AudioDrama__no_reference = (): string => '参照音声なし';

export const AudioDrama__pause_after_line = ({ number }: { number: number }): string => `台詞 ${number} の後の間`;

export const AudioDrama__play_line = (): string => 'この台詞を再生';

export const AudioDrama__preparing_voice = (): string => '声を準備中…';

export const AudioDrama__preview_voice = (): string => '声を試聴';

export const AudioDrama__regenerate = (): string => '再生成';

export const AudioDrama__save_a_voice_first = (): string => '「音声生成」で声を保存してから、登場人物に割り当ててください。';

export const AudioDrama__save_audio = (): string => '音声を保存';

export const AudioDrama__script = (): string => '台本';

export const AudioDrama__script_voice = (): string => 'この台本の声';

export const AudioDrama__seconds = ({ seconds }: { seconds: string }): string => `${seconds} 秒`;

export const AudioDrama__select_a_speech_model = (): string => '対応する音声モデルを選択してください。';

export const AudioDrama__select_voice = (): string => '声を選択';

export const AudioDrama__slowly = (): string => 'ゆっくりと';

export const AudioDrama__stop_preview = (): string => '試聴を停止';

export const AudioDrama__surprised = (): string => '驚いて';

export const AudioDrama__timeline = (): string => 'タイムライン';

export const AudioDrama__use_a_line_or_sample = (): string => '台詞を参照音声に使います。適した台詞がない場合は、例文で声を作ります。';

export const AudioDrama__use_this_voice = (): string => 'この台詞の声を登場人物に設定';

export const AudioDrama__voice_for = ({ name }: { name: string }): string => `${name}の声`;

export const AudioDrama__whisper = (): string => 'ささやいて';

export const AudioDrama__whole_script = (): string => 'まとめて生成';

export const AudioTarget__compute_with = (): string => '計算先';

export const AudioTarget__connect_in_rpc_settings = (): string => 'Naidan RPC の設定で、選んだ端末に接続してください。';

export const AudioTarget__connection_unavailable = (): string => 'Naidan RPC の接続先が見つかりません';

export const AudioTarget__could_not_check_permissions = (): string => '選んだ端末の権限を確認できませんでした。モデル一覧を更新して、もう一度お試しください。';

export const AudioTarget__could_not_load_models = (): string => 'モデル一覧を取得できませんでした。接続と権限を確認してから更新してください。';

export const AudioTarget__input_sent_to_selected_device = (): string => '実行時に、入力内容を選んだ端末に送信します。';

export const AudioTarget__loading_models = (): string => 'モデル一覧を取得中…';

export const AudioTarget__local_audio_unavailable_in_portable_html = (): string => 'ポータブルHTML版ではこの端末で音声を処理できません。Naidan RPC を使うか、ホスト版を開いてください。';

export const AudioTarget__no_models_available = (): string => '選んだ端末に、この処理に使えるモデルがありません。';

export const AudioTarget__not_allowed_on_selected_device = (): string => '選んだ端末ではこの処理が許可されていません。相手側の Naidan RPC 設定で権限を確認し、モデル一覧を更新してください。';

export const AudioTarget__refresh_models = (): string => 'モデル一覧を更新';

export const AudioTarget__this_device = (): string => 'この端末';

export const DramaScriptDialog__actor_voice = ({ name, voice }: { name: string; voice: string }): string => `${name}（${voice}）`;

export const DramaScriptDialog__apply_to_script = (): string => '台本に反映';

export const DramaScriptDialog__applying_replaces_takes = (): string => '今の台本に反映すると生成結果がリセットされます。残す場合は「新しい台本で開く」を選んでください。';

export const DramaScriptDialog__bulk_edit = (): string => 'まとめて編集';

export const DramaScriptDialog__close = (): string => '閉じる';

export const DramaScriptDialog__copied = (): string => 'コピーしました';

export const DramaScriptDialog__copy = (): string => 'コピー';

export const DramaScriptDialog__copy_manually = (): string => '選択した台本を手動でコピーしてください。';

export const DramaScriptDialog__edit_entire_script = (): string => '台本をまとめて編集';

export const DramaScriptDialog__edit_raw_drama_3 = (): string => 'Drama 3 の原文を編集';

export const DramaScriptDialog__edit_script_formats = (): string => 'JSONL・JSON・YAML・Drama 3 の原文を編集';

export const DramaScriptDialog__example_line = (): string => '{"speaker":"ミナ","text":"聞こえる？","instructions":"ささやいて","pause":0.5}';

export const DramaScriptDialog__generate_per_line = (): string => '台詞ごとに生成';

export const DramaScriptDialog__generate_together = (): string => 'まとめて生成';

export const DramaScriptDialog__keep_cues_in_speaker_lines = (): string => '話者タグで台詞を分けます。演出は本文内に残ります。';

export const DramaScriptDialog__line_count = ({ count }: { count: number }): string => `${count} 台詞`;

export const DramaScriptDialog__open_as_new_script = (): string => '新しい台本で開く';

export const DramaScriptDialog__script_data = (): string => '台本データ';

export const DramaScriptDialog__script_formats = (): string => 'JSONL・JSON・YAML・Drama 3 の原文';

export const DramaScriptDialog__speaker_and_text_help = (): string => (
  'speaker は登場人物、text は台詞です。同じ名前の台詞は同じ役に割り当てます。演技の指示は instructions、台詞の後の間は pause で秒数を指定できます。'
);

export const DramaScriptDialog__speaker_number = ({ name, number }: { name: string; number: number }): string => `${name}（話者 ${number}）`;

export const ExportOptions__check_subtitle_times = (): string => '各字幕の開始時間と終了時間を確認してください。';

export const ExportOptions__could_not_export_file = (): string => 'ファイルを書き出せませんでした。';

export const ExportOptions__export = (): string => '書き出す';

export const ExportOptions__file_name = (): string => 'ファイル名';

export const ExportOptions__plain_text = (): string => 'テキスト';

export const LlamaCppBrowserGenerationPreferences__disabled = (): string => "無効";

export const LlamaCppBrowserGenerationPreferences__image_input = (): string => "画像入力";

export const LlamaCppBrowserGenerationPreferences__inherit = ({ value }: { value: string | undefined }): string => value === undefined ? "継承" : "継承: " + value;

export const LlamaCppBrowserGenerationPreferences__mtp_support_is_pending = (): string => "チャットでの MTP 対応は準備中です。設定は保存されます。";

export const LlamaCppBrowserGenerationPreferences__multi_token_prediction = (): string => "複数トークン予測（MTP）";

export const LlamaCppBrowserGenerationPreferences__when_available = (): string => "利用できる場合に使う";

export const LlamaCppBrowserGlobalGenerationPreferences__could_not_save = (): string => "設定を保存できませんでした。";

export const MediaSessions__delete_session = (): string => 'セッションを削除';

export const MediaSessions__delete_session_and_its_contents = ({ name }: { name: string }): string => `「${name}」とその内容を削除しますか？この操作は元に戻せません。`;

export const MediaSessions__sessions = (): string => 'セッション';

export const MediaSource__change = (): string => '変更';

export const MediaSource__choose_file = (): string => 'ファイルを選択';

export const MediaSource__drop_an_audio_file = (): string => '音声ファイルをドロップ';

export const MediaSource__drop_an_audio_or_video_file = (): string => "音声または動画ファイルをドロップ";

export const MediaSource__drop_here = (): string => 'ここにドロップ';

export const NaidanRpcTab__audio_enhancement = (): string => '音声修復提供';

export const NaidanRpcTab__speech_recognition = (): string => '音声認識提供';

export const NaidanRpcTab__speech_synthesis = (): string => '音声合成提供';

export const NaidanRpcTab__voice_conversation = (): string => '音声対話提供';

export const Narration__add = (): string => '追加';

export const Narration__add_reference_audio_or_gguf = (): string => '参照音声・声の GGUF を追加';

export const Narration__advanced_settings = (): string => '詳細設定';

export const Narration__audio_generation = (): string => '音声生成';

export const Narration__built_in_voice = (): string => 'モデル内蔵の声';

export const Narration__character_count = ({ count }: { count: number }): string => String(count) + ' 文字';

export const Narration__choose_a_reference_file = (): string => '参照ファイルを選択してください。';

export const Narration__choose_reference_file_again = (): string => '再び生成するには、参照ファイルを選び直してください。';

export const Narration__clear_text = (): string => '文章をクリア';

export const Narration__create_a_new_voice = (): string => '新しい声を作る';

export const Narration__download_and_generate = (): string => 'ダウンロードして生成';

export const Narration__downloading_model = (): string => 'モデルを取得中';
