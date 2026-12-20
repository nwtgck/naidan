export const launcher__back = (): string => "戻る";

export const launcher__categories = (): string => "カテゴリ";

export const launcher__chat = (): string => "チャット";

export const launcher__close = (): string => "閉じる";

export const launcher__connect_and_run_multiple_steps = (): string => "複数の処理をつないで実行";

export const launcher__create = (): string => "作る";

export const launcher__create_images_from_text = (): string => "文章から画像を制作";

export const launcher__create_subtitles_and_edit_video = (): string => "音声や動画に合わせて字幕を作成・編集";

export const launcher__developer_tools = (): string => "開発者向け";

export const launcher__edit = (): string => "編集する";

export const launcher__features = (): string => "機能";

export const launcher__find_a_feature = (): string => "機能を探す";

export const launcher__image_generation = (): string => "画像生成";

export const launcher__live_conversation = (): string => "ライブ会話";

export const launcher__long_form_dictation = (): string => "長文口述";

export const launcher__more_features = (): string => "ほかの機能";

export const launcher__no_matching_features = (): string => "該当する項目はありません";

export const launcher__perform_a_script_with_multiple_voices = (): string => "台本を複数の声で演じる";

export const launcher__read_text_in_a_voice_you_choose = (): string => "文章を好みの声で読み上げる";

export const launcher__recording_enhancement = (): string => "録音修復";

export const launcher__reduce_noise_and_echo_in_recordings = (): string => "雑音や反響を減らす";

export const launcher__return_to_your_conversation = (): string => "会話に戻る";

export const launcher__speak_and_write = (): string => "話す・書く";

export const launcher__talk_with_ai_using_your_voice = (): string => "声でAIと会話する";

export const launcher__translate_text_into_another_language = (): string => "文章を別の言語へ";

export const launcher__translation = (): string => "翻訳";

export const launcher__turn_recordings_and_videos_into_text = (): string => "録音や動画を文章に変換";

export const launcher__video_and_subtitle_editing = (): string => "字幕作成・編集";

export const launcher__workflows = (): string => "ワークフロー";

export const launcher__write_by_speaking = (): string => "話しながら文章を作る";

export const liveConversation__add_attachment = (): string => '添付する';

export const liveConversation__allow_shell_tools = (): string => 'ブラウザ内シェルを使用する';

export const liveConversation__allow_writes = (): string => 'このフォルダへの書き込みを許可';

export const liveConversation__answer_text = (): string => '回答テキスト';

export const liveConversation__applied_volume_multiplier = (): string => "適用した倍率";

export const liveConversation__approval = (): string => 'ツールの承認待ち';

export const liveConversation__approval_required = (): string => '続行する前にコマンドを確認';

export const liveConversation__approve_commands = (): string => '表示されたコマンドを承認して実行';

export const liveConversation__as_fast_as_possible = (): string => "できるだけ速く";

export const liveConversation__assistant = (): string => 'モデル';

export const liveConversation__attach_images = (): string => '次のターンに画像を添付';

export const liveConversation__attachment_limits = (): string => '画像は4枚、音声ファイルは1つまで添付できます（各16 MiB以下）。音声は3分以内で、このブラウザで再生可能な形式を使用してください。';

export const liveConversation__audio_details = (): string => '音声の詳細';

export const liveConversation__audio_details_help = (): string => 'モデルに送信した音声の測定値です。再生には、モノラル化とサンプルレート変換後の同じ音声を使用します。音量の自動補正は行いません。';

export const liveConversation__audio_file = (): string => '音声ファイル';

export const liveConversation__audio_file_generation_unavailable = (): string => '選択中のモデルでは、音声ファイルを使った調査にまだ対応していません。';

export const liveConversation__audio_file_limits = (): string => '16 MiB・180秒以内の音声ファイルを1つ選んでください。';

export const liveConversation__audio_input_method = (): string => "入力方法";

export const liveConversation__audio_retention_failed = (): string => '再生用の音声を保持できませんでした。対話は続けられます。';

export const liveConversation__audio_retention_limit = (): string => '音声の一時保持が64 MiBの上限に達しました。この音声は再生用に保持されませんが、対話は続けられます。';

export const liveConversation__audio_sent_to_model = (): string => 'モデルに送信した音声';

export const liveConversation__audio_statistics = ({ seconds, sampleRate, peak, rms, clipped }: { seconds: string, sampleRate: number, peak: string, rms: string, clipped: number }): string => `${seconds}秒 · ${sampleRate} Hz · 最大振幅 ${peak} · RMS ${rms} · クリップ ${clipped}サンプル`;

export const liveConversation__audio_to_response = (): string => '音声 → 応答';

export const liveConversation__audio_to_transcription = (): string => "音声 → 文字起こし";

export const liveConversation__automatic_recognition_language = (): string => "自動・モデルの既定";

export const liveConversation__back_to_chats = (): string => 'チャットに戻る';

export const liveConversation__cancel_generation = (): string => '生成を中止';

export const liveConversation__cancel_model_loading = (): string => '読み込みをキャンセル';

export const liveConversation__cancel_pending = (): string => '送信待ちを取り消す';

export const liveConversation__cancel_transcription = (): string => "文字起こしを中止";

export const liveConversation__capture_processing = (): string => "ブラウザの音声処理";

export const liveConversation__catch_up_input_frames = (): string => "追いつき送信フレーム数";

export const liveConversation__channels_and_playback = (): string => 'チャンネルと再生';

export const liveConversation__channels_help = (): string => '送信時または話し始めに確定します。送信待ちのメッセージはその設定を保持します。変更してもモデルは再読み込みしません。';

export const liveConversation__checking_loaded_model = (): string => "読み込んだモデルを確認中…";

export const liveConversation__checking_model = (): string => "モデルを確認中…";

export const liveConversation__choose_a_valid_seed = (): string => '調査設定の乱数シードには0以上の整数を指定してください。';

export const liveConversation__choose_a_valid_session_duration = (): string => '設定で対話の上限時間を1〜3600秒にしてください。';

export const liveConversation__choose_audio_file = (): string => '音声ファイルを選ぶ';

export const liveConversation__choose_model = (): string => 'ローカルモデルを選択';

export const liveConversation__choose_output_channel = (): string => '次の応答で生成する音声またはテキストを選択してください。両方も選べます。';

export const liveConversation__clear_conversation = (): string => '会話をクリア';

export const liveConversation__clear_investigation_record = (): string => "記録を消去";

export const liveConversation__close_settings = (): string => '設定を閉じる';

export const liveConversation__closing = (): string => '対話を終了中…';

export const liveConversation__compare_the_same_audio = (): string => '同じ音声を読み込み済みのモデルに入力し、応答を再生・保存して確認できます。マイクは使いません。';

export const liveConversation__comparison_audio_retention_limit = (): string => "音声の一時保持の上限に達したため、生成を停止しました。保持できた音声だけを残しています。";

export const liveConversation__comparison_retention_limit_reached = (): string => "比較結果の保持上限に達したため、生成を停止しました。";

export const liveConversation__continuous_audio_session = (): string => '連続音声セッション';

export const liveConversation__continuous_conversation = (): string => '連続音声対話';

export const liveConversation__continuous_conversation_help = (): string => 'ヘッドホンをおすすめします。聞き取り中になったら短く話し、停止せずに返答を待ってください。「対話を停止」は返答を含む対話全体を終了します。マイク対話では、テキストや添付の送信、文字起こし、シェルツールは利用できません。';

export const liveConversation__continuous_conversation_running = (): string => '対話中';

export const liveConversation__conversation = (): string => '会話';

export const liveConversation__conversation_and_responses = (): string => '選んだモデルと対話する';

export const liveConversation__conversation_language = (): string => '会話の言語';

export const liveConversation__conversation_language_help = (): string => '会話の言語を指定するには、指示も入力してください。指示が空の場合、別の言語で応答することがあります。';

export const liveConversation__conversation_settings = (): string => '対話設定';

export const liveConversation__conversation_stopped = (): string => '対話を停止しました。モデルは読み込み済みです。';

export const liveConversation__conversation_time_limit_reached = (): string => '対話の上限時間に達しました。続けるには、もう一度開始してください。';

export const liveConversation__copy_transcription = (): string => "全文をコピー";

export const liveConversation__could_not_copy_transcription = (): string => "コピーできませんでした。結果を選択してコピーしてください。";

export const liveConversation__creating_investigation_zip = (): string => "ZIP を作成中…";

export const liveConversation__ctrl_or_cmd_enter_to_send = (): string => 'Ctrl / Cmd + Enter で送信';

export const liveConversation__deny_commands = (): string => 'コマンドを拒否';

export const liveConversation__diagnostics = (): string => '調査ツール';

export const liveConversation__dialogue_start_ready_time = (): string => "対話開始完了まで";

export const liveConversation__discard_microphone_recording = (): string => "録音を破棄";

export const liveConversation__discarded = (): string => 'モデルの記憶から除外済み';

export const liveConversation__download_then_start = (): string => 'カタログからモデルをダウンロードするか、保存済みのモデルを選んで対話を始めてください。下の入力欄でメッセージを準備できます。';

export const liveConversation__draft_channel_disabled = (): string => 'この下書きには、無効または未対応の入力チャンネルが含まれています。チャンネルを有効にするか、該当する入力を取り除いてください。';

export const liveConversation__drop_attachments = (): string => '画像・音声ファイルをここにドロップ';

export const liveConversation__drop_or_choose_audio = (): string => '音声ファイルをドロップするか、ファイルを選んでください。';

export const liveConversation__edit_pending_message = (): string => '送信待ちのメッセージ';

export const liveConversation__empty_conversation = (): string => '対話を開始し、音声・テキスト・画像を送ってください。マイクは録音ボタンを押したときだけ使用します。';

export const liveConversation__end_session = (): string => '対話を終了';

export const liveConversation__enter_to_send = (): string => 'Enterで送信・Shift+Enterで改行';

export const liveConversation__ephemeral_session = (): string => '会話と音声はリロードすると消えます。ブラウザ内シェルでフォルダに書き込んだファイルは残ります。';

export const liveConversation__execution_interruption = (): string => "実行を中断した理由";

export const liveConversation__execution_rtf = (): string => "実行 RTF";

export const liveConversation__execution_rtf_includes_waits = (): string => "実行 RTF は出力音声1秒あたりの実行時間です。入力ペース・処理・通信の待ち時間を含み、推論だけの速度ではありません。モデル読込と入力準備は別に計測します。";

export const liveConversation__execution_time = (): string => "実行時間";

export const liveConversation__failed = (): string => '処理を完了できませんでした。詳細を確認してください。';

export const liveConversation__fast_input_pacing_help = (): string => "処理できる順に、入力のための待ち時間を入れずに送ります。";

export const liveConversation__file_generation_statistics = ({ submitted, frames, seconds, tail, gaps }: { submitted: number, frames: number, seconds: string, tail: string, gaps: number }): string => `投入: ${submitted} サンプル · 出力: ${frames} フレーム · 実行: ${seconds} 秒 · 末尾の無音: ${tail} 秒 · 連番の欠落: ${gaps}`;

export const liveConversation__first_output_frame = (): string => '最初の出力フレーム';

export const liveConversation__first_output_may_precede_input = (): string => "最初の出力は、入力を送る前の初期フレームの場合があります。音声への返答までの時間ではありません。";

export const liveConversation__fixed_seed_help = (): string => '既定値は0です。比較時は同じ値を使ってください。実行環境によって結果が異なる場合があります。';

export const liveConversation__folder = (): string => 'フォルダ';

export const liveConversation__generate_again = (): string => 'もう一度生成';

export const liveConversation__generate_from_audio_file = (): string => '音声ファイルから生成';

export const liveConversation__generate_response = (): string => '応答を生成';

export const liveConversation__generated_response = (): string => '生成された応答';

export const liveConversation__generating_response = (): string => '応答を生成中…';

export const liveConversation__generation_cancelled = (): string => '生成を中止しました';

export const liveConversation__generation_complete = (): string => '生成完了';

export const liveConversation__generation_stopped = (): string => "生成を停止しました";

export const liveConversation__hide_answer_text = (): string => '生成済みの回答テキストを非表示';

export const liveConversation__idle = (): string => '未開始';

export const liveConversation__image_limit = (): string => '画像は4枚まで、1枚につき16 MiB以下にしてください。';

export const liveConversation__images = (): string => '画像';

export const liveConversation__images_require_omni = (): string => 'Omniモデルの読み込み後に画像を入力できます。動画は今回の対象外です。';

export const liveConversation__include_input_audio = (): string => "入力音声を含める";

export const liveConversation__include_instruction_text = (): string => "指示本文を含める";

export const liveConversation__inference_engine = (): string => "推論エンジン";

export const liveConversation__input_after_volume_adjustment = (): string => "音量調整後の入力音声";

export const liveConversation__input_after_volume_adjustment_help = (): string => "元の音声ファイルは変更しません。ここでは、入力音量を適用して送信が受け付けられた音声を再生・保存できます。停止時は未処理の音声を含む場合があります。";

export const liveConversation__input_audio = (): string => '入力音声';

export const liveConversation__input_audio_cannot_keep_up = (): string => 'マイク音声の処理が追いつかなかったため、音声の欠落を防ぐために対話を停止しました。もう一度開始してください。';

export const liveConversation__input_audio_length = (): string => "入力音声長";

export const liveConversation__input_before_volume_adjustment = (): string => "音量調整前の入力音声";

export const liveConversation__input_channels = (): string => '入力チャンネル';

export const liveConversation__input_finished_early = (): string => "利用者の操作で入力の送信を終了しました。";

export const liveConversation__input_level_not_observed = (): string => "まだ計測していません";

export const liveConversation__input_pacing = (): string => "入力の送り方";

export const liveConversation__input_pacing_measurements = (): string => "入力ペースの計測";

export const liveConversation__input_preparation_time = (): string => '入力の準備';

export const liveConversation__input_processed_offline = (): string => '音声やメッセージはブラウザ内でオフライン処理されます。';

export const liveConversation__input_queue_limit_reached = (): string => "処理待ちの入力が上限に達したため中断しました。入力の送り方や計測結果を確認してください。";

export const liveConversation__input_submission_time = (): string => "入力送信時間";

export const liveConversation__input_text = (): string => 'メッセージ';

export const liveConversation__input_volume = (): string => "入力音量";

export const liveConversation__input_volume_clipped = ({ count }: { count: number }): string => `音量調整で ${count} サンプルが上限を超えました。音割れを避けるには、倍率を下げて再実行してください。`;

export const liveConversation__input_volume_comparison = (): string => "入力音量の比較";

export const liveConversation__input_volume_comparison_help = (): string => "入力音量を1つ以上選択してください。同じモデル・設定・音声で順番に応答を生成します。";

export const liveConversation__input_volume_help = (): string => "指定した倍率で入力音声の音量を調整します。1倍は変更なし。自動的な音量調整は行いません。";

export const liveConversation__instructions = (): string => '対話の指示';

export const liveConversation__interrupt = (): string => '割り込む・このターンを破棄';

export const liveConversation__interrupt_and_talk = (): string => '割り込んで話す';

export const liveConversation__interrupted_when_page_hidden = (): string => "ページが非表示になったため中断しました。実時間ペースで比較するときは、このページを表示したままにしてください。";

export const liveConversation__interruption_help = (): string => '再生を止め、あなたの入力を含む現在のターンをモデルの記憶から除きます。ブラウザ内シェルによるファイル変更は元に戻しません。';

export const liveConversation__introduction = (): string => '1つのローカルLFM3-Audio／Omniモデルと対話します。既存のチャットを変えずに、音声・テキスト・画像を組み合わせて使えます。';

export const liveConversation__investigation_record = (): string => "調査記録";

export const liveConversation__investigation_record_after_run = (): string => "調査を実行すると記録を保存できます。";

export const liveConversation__investigation_settings = (): string => '調査設定';

export const liveConversation__investigation_task = (): string => '調査する機能';

export const liveConversation__investigation_zip_contents = (): string => "結果のテキスト、モデル情報、計測、取得できたログを保存します。入力音声と指示本文は既定では含めません。";

export const liveConversation__keep_audio_help = (): string => '既定ではオフです。対話やメッセージを始める前にオンにしてください。音声はメモリ内だけに保持し、再生・WAV 保存に使います。オフにすると保持した対話音声を消します。再びオンにした場合は、次の対話・メッセージから保持します。この設定をオフにしても調査結果は消しません。保持音声は新しい対話や再読み込みで消えます。';

export const liveConversation__keep_audio_in_memory = (): string => '音声をメモリに保持';

export const liveConversation__latest_messages = (): string => '最新のメッセージ';

export const liveConversation__limit = (): string => '応答が上限に達しました';

export const liveConversation__listening = (): string => '聞き取り中…';

export const liveConversation__live_conversation = (): string => 'ライブ会話';

export const liveConversation__live_input_auto_gain_control = (): string => "自動音量調整（AGC）";

export const liveConversation__live_input_clipped = (): string => "音割れを避けるには、入力音量の倍率を下げてください。";

export const liveConversation__live_input_echo_cancellation = (): string => "エコー除去（AEC）";

export const liveConversation__live_input_level_help = (): string => "倍率はマイク音声に適用します。パネルを開いている間だけ入力音量を計測します。";

export const liveConversation__live_input_noise_suppression = (): string => "ノイズ抑制（NS）";

export const liveConversation__live_input_processing_off = (): string => "無効";

export const liveConversation__live_input_processing_on = (): string => "有効";

export const liveConversation__llama_cpp_investigation_unavailable = (): string => "ブラウザ内のllama.cpp（この調査では未対応）";

export const liveConversation__load_model = (): string => 'モデルを読み込む';

export const liveConversation__load_model_to_generate = (): string => '生成するには、対話設定でモデルを読み込んでください。';

export const liveConversation__load_selected_model_to_switch = (): string => '選んだモデルへ切り替えるには「モデルを読み込む」を押してください。それまでは現在のモデルを保持します。';

export const liveConversation__loaded_model = ({ name }: { name: string }): string => `読み込み済み: ${name}`;

export const liveConversation__loading = (): string => 'モデルを読み込み中…';

export const liveConversation__loading_runtime = (): string => '実行環境（Wasm）を読み込み中…';

export const liveConversation__manage_models_and_runtime = (): string => 'モデルと実行環境を管理';

export const liveConversation__match_peak_to_percent = ({ percent }: { percent: string }): string => `ピークを${percent}%にそろえる`;

export const liveConversation__maximum_input_schedule_delay = (): string => "入力送信予定からの最大遅れ";

export const liveConversation__maximum_output_lateness = (): string => "出力受信の最大遅れ";

export const liveConversation__maximum_pending_input = (): string => "処理待ち入力の最大量";

export const liveConversation__maximum_session_seconds = (): string => '対話の上限時間（秒）';

export const liveConversation__message_placeholder = (): string => 'メッセージを入力、画像を貼り付け、またはマイクで話す…';

export const liveConversation__microphone = (): string => 'マイク';

export const liveConversation__microphone_and_response_audio_run_together = (): string => 'ヘッドホンがおすすめです。聞き取り中になったら短く話し、停止せずに返答を待ってください。「対話を停止」は対話全体を終了します。';

export const liveConversation__microphone_audio_delay = ({ seconds }: { seconds: string }): string => `マイク音声の処理が ${seconds} 秒遅れています。`;

export const liveConversation__microphone_muted = (): string => 'マイクをミュート中';

export const liveConversation__microphone_recording_help = (): string => "録音を停止すると、読み込み済みの文字起こしモデルで認識します。モデルが未読込の場合は録音を聴き直して保存できます。最大3分です。";

export const liveConversation__microphone_recording_in_progress = (): string => "マイクを録音中";

export const liveConversation__model = (): string => 'モデル';
