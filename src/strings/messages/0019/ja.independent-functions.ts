export const liveConversation__model_finished_before_all_input = (): string => "予定した入力をすべて送る前に、モデルが対話を終了しました。";

export const liveConversation__model_inventory_failed = (): string => '選択したモデルを確認できません。モデル一覧を更新するか、別のモデルを選んでください。';

export const liveConversation__model_load_estimate_uses_stage_weights = (): string => "準備から読み込み完了までの処理段階に応じた目安です。";

export const liveConversation__model_loaded = (): string => 'モデル読み込み済み';

export const liveConversation__model_loading_time = (): string => 'モデルの読み込み（直近）';

export const liveConversation__model_preference_failed = (): string => 'モデルの選択を保存できませんでした。この対話ではそのまま使用できます。';

export const liveConversation__model_read_bytes = ({ loaded, total }: { loaded: string, total: string }): string => `読み込み済み ${loaded} / ${total} MiB`;

export const liveConversation__model_setup = (): string => 'モデル本体と対応する補助ファイルを一緒に用意してください。対話にはWebGPU JSPIの実行環境を使用します。';

export const liveConversation__mute_microphone = (): string => 'マイクをミュート';

export const liveConversation__mute_playback = (): string => '再生をミュート（音声生成は継続）';

export const liveConversation__new_conversation = (): string => '新しい会話';

export const liveConversation__new_conversation_confirmation = (): string => '新しい会話を始めますか？現在の会話、下書き、送信待ちのメッセージ、一時保持した音声、調査ツールの入力音声と結果はクリアされます。モデルは読み込んだまま保持します。モデルを切り替えるには、選んだモデルを別途読み込んでください。ブラウザ内シェルで作成したファイルは削除しません。';

export const liveConversation__no_folder = (): string => '既存のフォルダを選択';

export const liveConversation__no_text_recognized = (): string => "文字を認識できませんでした。入力音声を聴き直して、別のモデルでも確認できます。";

export const liveConversation__open_transcription_tools = (): string => "文字起こしを開く";

export const liveConversation__output_audio_cannot_keep_up = (): string => '応答音声の再生が追いつかなかったため、対話を停止しました。もう一度開始してください。';

export const liveConversation__output_audio_length = (): string => '出力音声の長さ';

export const liveConversation__output_channels = (): string => '次の応答で生成する内容';

export const liveConversation__output_lateness_includes_input_and_queue = (): string => "初期フレームを除き、対応する入力の送信予定時刻から出力の受信までを計測します。入力送信の遅れ・処理待ち・受信にかかる時間を含み、音声への返答までの時間ではありません。";

export const liveConversation__overall_model_load_estimate = (): string => "全体の目安";

export const liveConversation__partial_audio = (): string => '中断したターンの途中までの音声です';

export const liveConversation__partial_conversation_audio = (): string => '対話の途中までの音声です。';

export const liveConversation__partial_generation_saved = (): string => '中止またはエラーが発生するまでに生成された音声です。';

export const liveConversation__partial_microphone_recording = (): string => "録音が途中で終了した可能性があります。音声を確認してください。";

export const liveConversation__peak_volume_help = (): string => "音声全体のピークが80%になるよう、全体に同じ倍率を適用します。途中で倍率を変える処理は行いません。無音はそのままです。";

export const liveConversation__pending_failed = (): string => 'メッセージを送信できませんでした。内容を確認して再試行するか、送信待ちを取り消してください。';

export const liveConversation__pending_input_audio = (): string => "処理待ちの入力";

export const liveConversation__pending_limit = (): string => '送信待ちは8件までです。下書きはそのまま残っています。';

export const liveConversation__pending_messages = (): string => '応答が終わったら送信';

export const liveConversation__playback_muted = (): string => '再生をミュート中';

export const liveConversation__playing = (): string => '応答を再生中';

export const liveConversation__prepare_next_message = (): string => '応答中も次の入力を準備できます。送信すると順番に処理し、マイクを押すと割り込みます。';

export const liveConversation__preparing_audio = (): string => '音声を準備中…';

export const liveConversation__preparing_model = (): string => 'モデルを準備中…';

export const liveConversation__preparing_output_audio = (): string => "出力音声を準備中…";

export const liveConversation__preparing_runtime = (): string => '実行環境を準備中…';

export const liveConversation__preview_image = ({ name }: { name: string }): string => `画像をプレビュー: ${name}`;

export const liveConversation__processing_after_input = (): string => "入力送信後の処理時間";

export const liveConversation__processing_remaining_input = (): string => "残りの入力を処理中…";

export const liveConversation__random_seed = (): string => '乱数シード';

export const liveConversation__reading_model_file = (): string => 'モデルファイルを読み込み中…';

export const liveConversation__ready = (): string => '次の入力を受け付けています';

export const liveConversation__ready_for_continuous_conversation = (): string => 'モデルの準備ができました。下のボタンで対話を開始できます。';

export const liveConversation__ready_to_talk = (): string => '準備ができました。話しかけるか、メッセージ・画像・音声ファイルを入力してください。';

export const liveConversation__real_time_input_pacing_help = (): string => "元の音声の長さに合わせて送ります。待ち時間も実行時間に含みます。マイクの収録や同時再生は行いません。";

export const liveConversation__real_time_pace = (): string => "実時間ペース";

export const liveConversation__recognition_language = (): string => "音声の言語";

export const liveConversation__recorded_audio = (): string => '録音した音声';

export const liveConversation__recorded_microphone_audio = (): string => "録音した音声";

export const liveConversation__recording = (): string => '録音中 — 話し終えたら送信してください';

export const liveConversation__recording_limit_reached = (): string => "録音が3分の上限に達したため停止しました。";

export const liveConversation__refresh_folders = (): string => 'フォルダ一覧を更新';

export const liveConversation__release_model = (): string => 'モデルを解放';

export const liveConversation__release_model_confirmation = (): string => 'モデルをメモリから解放しますか？現在の応答と送信待ちを停止します。再開時にはモデルの読み込みが必要です。ダウンロード済みのモデルやブラウザ内シェルのファイルは残ります。';

export const liveConversation__release_to_change_session_setup = (): string => '対話の指示やフォルダの権限を変更するには、モデルを解放して開始し直してください。';

export const liveConversation__releasing_model = (): string => 'モデルを解放中…';

export const liveConversation__remaining_conditions_not_run = ({ count }: { count: number }): string => `残り ${count} 条件は実行していません。`;

export const liveConversation__remove = (): string => '削除';

export const liveConversation__remove_audio_to_talk = (): string => 'マイクを使うには、添付した音声ファイルを取り除いてください';

export const liveConversation__responding = (): string => '応答を生成中…';

export const liveConversation__response_condition_progress = ({ completed, total }: { completed: number, total: number }): string => `${total} 条件中 ${completed} 条件を処理しました`;

export const liveConversation__response_microphone_recording_help = (): string => "モデルの読込前でも最長3分間録音できます。停止後に「応答を生成」を押すと、録音した音声をモデルに送ります。リアルタイムの対話とは異なります。";

export const liveConversation__retained_conversation_audio = (): string => '保持した対話音声';

export const liveConversation__retained_conversation_audio_help = (): string => '聴き直すときは対話を終了してください。入力音声は、モデルへの送信が受け付けられた PCM です。すべてがモデルで処理済みとは限らず、停止・エラー時には送信待ちや未完了の部分を含むことがあります。応答音声は再生前のモデル出力です。';

export const liveConversation__retry_pending = (): string => '再試行';

export const liveConversation__run_total = (): string => '入力の準備を含む実行全体';

export const liveConversation__runtime_loading_bytes = ({ fetched, loaded, total }: { fetched: string, loaded: string, total: string }): string => `取得 ${fetched} MiB · Wasm ${loaded} / ${total} MiB`;

export const liveConversation__save_input_audio_wav = (): string => '入力音声を WAV で保存';

export const liveConversation__save_investigation_zip = (): string => "ZIP を保存";

export const liveConversation__save_recorded_audio = (): string => "録音音声を WAV で保存";

export const liveConversation__save_response_wav = (): string => '応答を WAV で保存';

export const liveConversation__save_submitted_input_wav = (): string => 'モデルに送った入力を WAV で保存';

export const liveConversation__send = (): string => '送信';

export const liveConversation__send_after_response = (): string => '応答後に送信';

export const liveConversation__sending_input_audio = (): string => "入力音声を送信中…";

export const liveConversation__session_ended = (): string => '対話終了';

export const liveConversation__session_setup = (): string => '開始時の設定';

export const liveConversation__set_volume_multiplier = (): string => "倍率を指定";

export const liveConversation__setting_unknown = (): string => "未取得";

export const liveConversation__shell_in_browser = (): string => 'ブラウザ内シェル';

export const liveConversation__speech_cpp_in_browser = (): string => "ブラウザ内のspeech.cpp";

export const liveConversation__speech_model_setup = (): string => 'Haru の対話用 GGUF モデルを1つ選びます。読み込み後に音声対話を開始できます。';

export const liveConversation__speech_requires_hosted_version = (): string => '音声対話はホスト版で利用できます。';

export const liveConversation__speech_runtime_unavailable = (): string => 'この環境では音声対話を利用できません。';

export const liveConversation__speech_sdk_not_available = (): string => 'このバージョンには音声対話の実行環境がまだ含まれていません。';

export const liveConversation__start_continuous_conversation = (): string => '対話を開始';

export const liveConversation__start_microphone_recording = (): string => "録音を開始";

export const liveConversation__start_recording = (): string => '録音を開始';

export const liveConversation__start_session = (): string => '対話を開始';

export const liveConversation__starting_dialogue = (): string => "対話を開始中…";

export const liveConversation__stop_and_send = (): string => '話し終えて送信';

export const liveConversation__stop_continuous_conversation = (): string => '対話を停止';

export const liveConversation__stop_microphone_recording = (): string => "録音を停止";

export const liveConversation__stop_response = (): string => '割り込む';

export const liveConversation__stopping = (): string => '安全に停止中…';

export const liveConversation__submitted_input_audio = (): string => "送信受付済みの入力音声";

export const liveConversation__talk = (): string => '話す';

export const liveConversation__text_input = (): string => 'テキスト入力';

export const liveConversation__text_to_speech = (): string => 'テキスト → 音声';

export const liveConversation__text_to_speech_unavailable = (): string => 'このモデルでは、テキストから音声を生成する調査にまだ対応していません。';

export const liveConversation__time_to_first_output = (): string => '生成開始から最初の出力';

export const liveConversation__timings = (): string => '計測';

export const liveConversation__transcribe_again = (): string => "もう一度文字起こし";

export const liveConversation__transcribe_audio_file = (): string => "音声を文字起こし";

export const liveConversation__transcribe_audio_file_help = (): string => "音声ファイルやマイクの録音を、読み込み済みのモデルで文字起こしして、認識結果と処理時間を確認できます。";

export const liveConversation__transcribe_file = (): string => "文字起こし";

export const liveConversation__transcribe_my_audio = (): string => 'このターンの入力音声を文字起こし';

export const liveConversation__transcribing = (): string => '同じモデルで文字起こし中…';

export const liveConversation__transcribing_audio_file = (): string => "文字起こし中…";

export const liveConversation__transcript = (): string => '入力音声の文字起こし';

export const liveConversation__transcription_cancelled = (): string => "文字起こしを中止しました。";

export const liveConversation__transcription_copied = (): string => "コピーしました";

export const liveConversation__transcription_cost = (): string => '回答前に同じモデルで追加の推論を行います。オフでも音声は直接モデルに入力されます。';

export const liveConversation__transcription_model_is_not_for_conversation = (): string => "このモデルは文字起こし用です。調査ツールで音声ファイルやマイクの録音を文字起こしできます。";

export const liveConversation__transcription_model_limit = (): string => "モデルの処理上限に達しました。音声を短くして、もう一度お試しください。";

export const liveConversation__transcription_model_required = (): string => "文字起こしに対応したモデルを選び、読み込んでください。";

export const liveConversation__transcription_processing_time = (): string => "文字起こしの処理時間";

export const liveConversation__transcription_processing_time_help = (): string => "処理時間は音声を認識処理へ渡してから完了するまでの経過時間です。入力準備とモデル読込は別に計測します。";

export const liveConversation__transcription_result = (): string => "文字起こし結果";

export const liveConversation__unmute_microphone = (): string => 'マイクのミュートを解除';

export const liveConversation__unmute_playback = (): string => '再生のミュートを解除';

export const liveConversation__voice = (): string => '音声';

export const liveConversation__voice_message = (): string => '音声メッセージ';

export const liveConversation__voice_response = (): string => '音声による回答';

export const liveConversation__wait_for_response_after_input = ({ seconds }: { seconds: number }): string => `入力後に ${seconds} 秒間の無音を送り、応答を待ちます。同じ音源のまま繰り返し生成できます。`;

export const liveConversation__waiting_for_audio = (): string => '応答音声を待機中';

export const liveConversation__wav_contains_generated_audio = (): string => 'WAV には再生前のモデル出力が入っています。別のプレーヤーとの比較や、調査用の共有に使えます。';

export const liveConversation__wesh_help = (): string => '開始前にフォルダを選択します。各コマンドは承認後に実行されます。/workspaceだけをマウントし、チャットデータは公開しません。';

export const liveConversation__wesh_tools = (): string => 'Weshのツール呼び出しを許可';

export const liveConversation__working = (): string => '承認されたコマンドを実行中…';

export const liveConversation__you = (): string => 'あなた';

export const llamaCppBrowserDownloads__active_downloads = ({ count }: { count: number }): string => `${count}件取得中`;

export const llamaCppBrowserDownloads__all = (): string => "すべて";

export const llamaCppBrowserDownloads__approximately_size = ({ size }: { size: string }): string => `約 ${size}`;

export const llamaCppBrowserDownloads__change_default_model = (): string => "デフォルトモデルを変更しますか？";

export const llamaCppBrowserDownloads__check_download_contents = (): string => '内容を確認';

export const llamaCppBrowserDownloads__checking_hugging_face = (): string => "Hugging Face に確認中…";

export const llamaCppBrowserDownloads__clear_search = (): string => "検索をクリア";

export const llamaCppBrowserDownloads__default_model = (): string => "デフォルトモデル";

export const llamaCppBrowserDownloads__details = (): string => "詳細";

export const llamaCppBrowserDownloads__download = (): string => "ダウンロード";

export const llamaCppBrowserDownloads__download_contents = (): string => 'ダウンロード内容';

export const llamaCppBrowserDownloads__endpoint_type = (): string => "エンドポイント種別";

export const llamaCppBrowserDownloads__global_settings_scope = (): string => "デフォルト設定を変更します。個別に設定されたチャットやグループの設定は変更されません。";

export const llamaCppBrowserDownloads__in_use = (): string => "使用中";

export const llamaCppBrowserDownloads__memory = (): string => "メモリ";

export const llamaCppBrowserDownloads__model_catalog = (): string => 'モデルカタログ';

export const llamaCppBrowserDownloads__no_matching_models = (): string => "一致するモデルがありません";

export const llamaCppBrowserDownloads__not_set = (): string => "未設定";

export const llamaCppBrowserDownloads__pause = (): string => "一時停止";

export const llamaCppBrowserDownloads__paused = (): string => "ダウンロードを一時停止しました";

export const llamaCppBrowserDownloads__pausing = (): string => "一時停止中…";

export const llamaCppBrowserDownloads__plan_needs_review = (): string => "ファイルを自動選択できませんでした。ダウンロード内容を再確認するか、リポジトリ入力からファイルを選択してください。";

export const llamaCppBrowserDownloads__queue_position = ({ position }: { position: number }): string => `待機中 · ${position}番目`;

export const llamaCppBrowserDownloads__refresh_download_contents = (): string => '内容を再確認';

export const llamaCppBrowserDownloads__required_companion_included = (): string => "必要な補助モデルを含む";

export const llamaCppBrowserDownloads__resume = (): string => "再開";

export const llamaCppBrowserDownloads__retry = (): string => "再試行";

export const llamaCppBrowserDownloads__save_file_to_device = (): string => "ファイルを端末に保存";

export const llamaCppBrowserDownloads__set_as_default = (): string => "デフォルトに設定";

export const llamaCppBrowserDownloads__settings_changed_review_again = (): string => "確認中に設定が変更されました。表示内容を確認して、もう一度操作してください。";

export const llamaCppBrowserDownloads__total = (): string => "合計";

export const llamaCppBrowserDownloads__use_this_model = (): string => "このモデルを使う";

export const llamaCppBrowserDownloads__waiting = (): string => "待機中";

export const llamaCppBrowser__approximately_gb = ({ size }: { size: string }): string => `約 ${size} GB`;

export const llamaCppBrowser__automatic_profile = ({ profile }: { profile: string | undefined }): string => profile === undefined ? '自動' : `自動 (${profile})`;

export const llamaCppBrowser__automatic_profile_description = (): string => "ブラウザが対応していればWebGPUを使い、対応していなければ利用可能なCPUプロファイルを選びます。";

export const llamaCppBrowser__automatic_recommended = (): string => "自動（推奨）";

export const llamaCppBrowser__check_browser_support = (): string => 'ブラウザの対応状況を確認';

export const llamaCppBrowser__checking_browser_support = (): string => 'ブラウザの対応状況を確認中…';

export const llamaCppBrowser__checking_model_files = (): string => "モデルファイルを確認しています…";

export const llamaCppBrowser__choose_gguf_files = (): string => "GGUFファイルを選択";

export const llamaCppBrowser__choose_model_folder = (): string => "モデルのフォルダを選択";

export const llamaCppBrowser__context_size = (): string => "コンテキスト長（トークン）";

export const llamaCppBrowser__delete_model = (): string => "モデルを削除";

export const llamaCppBrowser__delete_model_confirmation = (): string => "このブラウザに保存したモデルを削除しますか？ 元のファイルは変更されません。";

export const llamaCppBrowser__drop_model_folders_or_gguf_files_here = (): string => "モデルのフォルダまたはGGUFファイルをここにドロップ";

export const llamaCppBrowser__endpoint_label = (): string => "ブラウザ内のllama.cpp";

export const llamaCppBrowser__files_changed_review_before_deleting = (): string => "ファイルが変更されたため削除を中断しました。一覧を確認してやり直してください。";

export const llamaCppBrowser__files_to_delete = (): string => "削除するファイル";

export const llamaCppBrowser__generating = (): string => "生成中";

export const llamaCppBrowser__gguf_files_only = (): string => "GGUF形式のモデルファイル（.gguf）を選択してください。";

export const llamaCppBrowser__gguf_model_files = (): string => "GGUFモデルファイル";

export const llamaCppBrowser__image_chat_requires_matching_projector = (): string => "画像を使うには、対応するmmprojのGGUFをモデルのフォルダに入れてください。音声と動画の入力には対応していません。";

export const llamaCppBrowser__import_downloaded_gguf = (): string => "ダウンロード済みのGGUFファイルを選び、このブラウザ内に保存します。";

export const llamaCppBrowser__import_gguf = (): string => "GGUFを取り込む";

export const llamaCppBrowser__import_then_select = (): string => "取り込み後にこのプロバイダーとファイル名を会話のモデル選択で選んでください。同名のモデルを置き換える場合は、先に削除してください。";

export const llamaCppBrowser__imported_models = (): string => "取り込んだモデル";

export const llamaCppBrowser__importing = (): string => "モデルを取り込み中";

export const llamaCppBrowser__inference_settings = (): string => "推論設定";

export const llamaCppBrowser__initializing = (): string => "ランタイムを初期化中";

export const llamaCppBrowser__loading = (): string => "モデルを読み込み中";

export const llamaCppBrowser__loading_model_list = (): string => "モデル一覧を読み込み中";

export const llamaCppBrowser__manage_gguf_models = (): string => "GGUFモデルを管理";

export const llamaCppBrowser__memory_estimate_gib = ({ memory }: { memory: string }): string => `メモリ目安 ${memory} GiB`;

export const llamaCppBrowser__no_compatible_runtime = (): string => 'このブラウザで利用できる実行環境がありません。';

export const llamaCppBrowser__no_imported_models = (): string => "取り込まれたGGUFモデルはありません。";

export const llamaCppBrowser__not_checked = (): string => "未確認";

export const llamaCppBrowser__operation_failed = (): string => "処理に失敗しました。下のコードと [llama-cpp-browser] のコンソールログで状況を報告できます。";

export const llamaCppBrowser__or_choose_files_from_your_device = (): string => "または、この端末にダウンロードしたファイルを選択してください。";
