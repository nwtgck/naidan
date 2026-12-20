export const AudioDrama__script_voice = (): string => 'この台本の声';

export const AudioDrama__choose_automatically = (): string => '自動で決める';

export const AudioDrama__use_a_line_or_sample = (): string => '台詞を参照音声に使います。適した台詞がない場合は、例文で声を作ります。';

export const AudioDrama__choose_a_new_voice = (): string => '声を決め直す';

export const AudioDrama__use_this_voice = (): string => 'この台詞の声を登場人物に設定';

export const AudioDrama__preview_voice = (): string => '声を試聴';

export const AudioDrama__preparing_voice = (): string => '声を準備中…';

export const generateDrama__could_not_establish_voice = (): string => '参照音声を作れませんでした。もう一度試すか、保存した声を選んでください。';

export const scriptData__line = ({ line, message }: { line: number; message: string }): string => `${line} 行目\u3000${message}`;

export const scriptData__entry = ({ entry, message }: { entry: number; message: string }): string => `${entry} 件目\u3000${message}`;

export const scriptData__enter_script = (): string => '原稿を入力してください。';

export const scriptData__check_yaml = (): string => 'YAML の書式を確認してください。';

export const scriptData__check_json = (): string => 'JSON の書式を確認してください。';

export const scriptData__specify_either_model_id_or_models = (): string => 'modelId と models はどちらか一方を指定してください。';

export const scriptData__model_id_must_be_nonempty = (): string => 'modelId は空でない文字列で指定してください。';

export const scriptData__one_model_request_per_import = (): string => 'モデルの条件は文書の先頭でまとめて 1 組だけ指定してください。';

export const scriptData__check_model_pattern = ({ index }: { index: number | undefined }): string => (
  `${index === undefined ? 'models' : 'models[' + (index - 1) + ']'} を確認してください。type は regex、pattern は文字列、flags は [i] または省略です。`
);

export const scriptData__use_a_top_level_array = ({ key }: { key: string }): string => `${key} は文書の先頭で配列として指定してください。`;

export const scriptData__enter_at_least_one_script = (): string => '原稿を 1 件以上入力してください。';

export const scriptData__enter_dialogue = (): string => '台詞を入力してください。';

export const scriptData__seed_must_be_a_nonnegative_integer = (): string => 'seed は 0 以上の整数で指定してください。';

export const scriptData__use_speaker_name_or_number = (): string => 'speaker に名前か 0〜15 の番号を指定してください。';

export const scriptData__pause_in_seconds = (): string => 'pause は 0〜3 秒で指定してください。';

export const scriptData__check_speaker_tags = (): string => '話者タグを確認してください。番号は 0〜15 です。';

export const scriptData__use_speaker_or_tags = (): string => '話者は speaker で指定するか、話者タグを含む原文をまとめて貼り付けてください。';

export const scriptData__must_be_a_string = ({ key }: { key: string }): string => `${key} は文字列で指定してください。`;

export const scriptData__unsupported_fields = ({ keys }: { keys: string }): string => `未対応の項目\u3000${keys}`;

export const ScriptModelChoice__current_model = (): string => '現在のモデル';

export const ScriptModelChoice__model_id_matched = (): string => 'modelId が一致';

export const ScriptModelChoice__model_id_not_found = (): string => '指定された modelId が見つかりません';

export const ScriptModelChoice__select_a_model = (): string => 'モデルを選択してください';

export const ScriptModelChoice__no_matching_models = (): string => '条件に一致するモデルがありません';

export const ScriptModelChoice__matched_pattern = ({ index }: { index: number }): string => `${index} 番目の条件に一致`;

export const ScriptModelChoice__check_pattern = ({ index }: { index: number }): string => `${index} 番目の正規表現を確認してください`;

export const ScriptModelChoice__selected_manually = (): string => '手動で選択';

export const ScriptModelChoice__reset = (): string => '指定に戻す';

export const ScriptModelChoice__model_to_use = (): string => '使用するモデル';

export const ScriptModelChoice__specify_a_model = (): string => 'モデルの指定方法';

export const ScriptModelChoice__matching_order = (): string => 'modelId に完全な ID を指定するか、models に正規表現を優先順に並べます。';

export const ScriptModelChoice__provider_models_only = (): string => '選択した計算先のモデルだけが照合の対象です。';

export const ScriptModelChoice__prefer_local_models = (): string => '同じ条件なら端末にあるモデルを優先します。';

export const ScriptModelChoice__it_was_a_quiet_night = (): string => '静かな夜でした。';

export const ScriptJson__edit_json_jsonl_or_yaml = (): string => 'JSON・JSONL・YAML で原稿を編集';

export const ScriptJson__script_data = (): string => '原稿データ';

export const ScriptJson__edit_script_and_settings = (): string => '原稿と設定を編集';

export const ScriptJson__close = (): string => '閉じる';

export const ScriptJson__create_a_session_per_script = (): string => '選択したモデルで、原稿ごとに新しいセッションを作成します。';

export const ScriptJson__paste_multiple_scripts = (): string => 'JSON・JSONL・YAML で複数の原稿もまとめて貼り付けられます。';

export const ScriptJson__ignored_fields = ({ fields }: { fields: string }): string => `この設定では反映されません\u3000${fields}`;

export const ScriptJson__copied = (): string => 'コピーしました';

export const ScriptJson__copy_script_data = (): string => '原稿データをコピー';

export const ScriptJson__copy_manually = (): string => '選択したテキストを手動でコピーしてください。';

export const ScriptJson__add_scripts = ({ count }: { count: number }): string => `${count} 件の原稿を追加`;

export const ScriptJson__add_as_new = (): string => '新規に追加';

export const ScriptJson__apply_to_script = (): string => '原稿に反映';

export const DramaScriptDialog__speaker_number = ({ name, number }: { name: string; number: number }): string => `${name}（話者 ${number}）`;

export const DramaScriptDialog__actor_voice = ({ name, voice }: { name: string; voice: string }): string => `${name}（${voice}）`;

export const DramaScriptDialog__edit_raw_drama_3 = (): string => 'Drama 3 の原文を編集';

export const DramaScriptDialog__edit_script_formats = (): string => 'JSONL・JSON・YAML・Drama 3 の原文を編集';

export const DramaScriptDialog__bulk_edit = (): string => 'まとめて編集';

export const DramaScriptDialog__edit_entire_script = (): string => '台本をまとめて編集';

export const DramaScriptDialog__close = (): string => '閉じる';

export const DramaScriptDialog__script_formats = (): string => 'JSONL・JSON・YAML・Drama 3 の原文';

export const DramaScriptDialog__copied = (): string => 'コピーしました';

export const DramaScriptDialog__copy = (): string => 'コピー';

export const DramaScriptDialog__script_data = (): string => '台本データ';

export const DramaScriptDialog__example_line = (): string => '{"speaker":"ミナ","text":"聞こえる？","instructions":"ささやいて","pause":0.5}';

export const DramaScriptDialog__copy_manually = (): string => '選択した台本を手動でコピーしてください。';

export const DramaScriptDialog__line_count = ({ count }: { count: number }): string => `${count} 台詞`;

export const DramaScriptDialog__keep_cues_in_speaker_lines = (): string => '話者タグで台詞を分けます。演出は本文内に残ります。';

export const DramaScriptDialog__speaker_and_text_help = (): string => (
  'speaker は登場人物、text は台詞です。同じ名前の台詞は同じ役に割り当てます。演技の指示は instructions、台詞の後の間は pause で秒数を指定できます。'
);

export const DramaScriptDialog__generate_together = (): string => 'まとめて生成';

export const DramaScriptDialog__generate_per_line = (): string => '台詞ごとに生成';

export const DramaScriptDialog__applying_replaces_takes = (): string => '今の台本に反映すると生成結果がリセットされます。残す場合は「新しい台本で開く」を選んでください。';

export const DramaScriptDialog__open_as_new_script = (): string => '新しい台本で開く';

export const DramaScriptDialog__apply_to_script = (): string => '台本に反映';

export const MediaSource__change = (): string => '変更';

export const MediaSource__choose_file = (): string => 'ファイルを選択';

export const MediaSource__drop_an_audio_or_video_file = (): string => "音声または動画ファイルをドロップ";

export const MediaSource__drop_an_audio_file = (): string => '音声ファイルをドロップ';

export const MediaSource__drop_here = (): string => 'ここにドロップ';

export const RecordingEnhancement__after = (): string => '修復後';

export const RecordingEnhancement__apply_to = (): string => '適用範囲';

export const RecordingEnhancement__before = (): string => '修復前';

export const RecordingEnhancement__choose_a_recording_to_show_waveform = (): string => '録音を選ぶと波形が表示されます';

export const RecordingEnhancement__choose_range = (): string => '範囲を指定';

export const RecordingEnhancement__clearer_speech = (): string => '話し声をクリアに';

export const RecordingEnhancement__compare = (): string => '聴き比べ';

export const RecordingEnhancement__could_not_enhance = (): string => '録音を修復できませんでした。';

export const RecordingEnhancement__download_and_enhance = (): string => 'ダウンロードして修復';

export const RecordingEnhancement__end = (): string => '終了';

export const RecordingEnhancement__enhance_recording = (): string => '録音を修復';

export const RecordingEnhancement__enhanced_playback_position = (): string => '修復後の再生位置';

export const RecordingEnhancement__enhancement_method = (): string => '修復方法';

export const RecordingEnhancement__enhancing = (): string => '修復中';

export const RecordingEnhancement__keep_laughter = (): string => '笑い声を残す';

export const RecordingEnhancement__model_file = (): string => 'モデルファイル';

export const RecordingEnhancement__original_playback_position = (): string => '修復前の再生位置';

export const RecordingEnhancement__original_recording = (): string => '元の録音';

export const RecordingEnhancement__reduce_noise_and_echo = (): string => '雑音や反響を抑え、話し声を聴きやすく';

export const RecordingEnhancement__reduce_noise_and_keep_laughter = (): string => '会話の笑い声を残しながら雑音を軽減';

export const RecordingEnhancement__save_enhanced_recording = (): string => '修復後を保存';

export const RecordingEnhancement__start = (): string => '開始';

export const RecordingEnhancement__undo_enhancement = (): string => '修復を取り消す';

export const RecordingEnhancement__whole_recording = (): string => '全体';

export const SubtitleEditor__add_subtitle = (): string => '字幕を追加';

export const SubtitleEditor__automatic = (): string => '自動';

export const SubtitleEditor__automatic_subtitles = (): string => '字幕の自動生成';

export const SubtitleEditor__could_not_generate_subtitles = (): string => '字幕を生成できませんでした。';

export const SubtitleEditor__could_not_read_media = (): string => "音声または動画を読み込めませんでした。";

export const SubtitleEditor__delete_subtitle = (): string => '字幕を削除';

export const SubtitleEditor__download_and_generate_subtitles = (): string => 'ダウンロードして字幕を生成';

export const SubtitleEditor__drop_srt_or_webvtt = (): string => "ここにSRTまたはWebVTTファイルをドロップ";

export const SubtitleEditor__end_seconds = (): string => '終了（秒）';

export const SubtitleEditor__enter_subtitle = (): string => '字幕を入力';

export const SubtitleEditor__generate_subtitles = (): string => '字幕を生成';

export const SubtitleEditor__generating_subtitles = (): string => '字幕を生成中';

export const SubtitleEditor__no_speech_recognized = (): string => '音声を認識できませんでした。';

export const SubtitleEditor__regenerate_subtitles = (): string => '字幕を生成し直す';

export const SubtitleEditor__save_subtitles = (): string => '字幕を保存';

export const SubtitleEditor__show_subtitles = (): string => '字幕の表示';

export const SubtitleEditor__spoken_language = (): string => '音声の言語';

export const SubtitleEditor__start_seconds = (): string => '開始（秒）';

export const SubtitleEditor__subtitle_number = ({ number }: { number: number }): string => `字幕 ${number}`;

export const SubtitleEditor__subtitle_text = (): string => '字幕の内容';

export const SubtitleEditor__subtitles = (): string => '字幕';

export const SubtitleEditor__timing_follows_audio_segments = (): string => '字幕の時刻は認識に使った音声区間に合わせます。生成後に調整できます。';

export const SubtitleEditor__transcription_model = (): string => '文字起こしモデル';

export const audioStudio__could_not_read_audio = (): string => '音声を読み込めませんでした。';

export const audioStudio__loading_model = (): string => 'モデルを読み込み中';

export const audioStudio__reading_audio = (): string => '音声を読み込み中…';

export const NaidanRpcTab__speech_synthesis = (): string => '音声合成提供';

export const NaidanRpcTab__speech_recognition = (): string => '音声認識提供';

export const NaidanRpcTab__audio_enhancement = (): string => '音声修復提供';

export const NaidanRpcTab__voice_conversation = (): string => '音声対話提供';

export const RpcPeerProvision__speech_synthesis = (): string => '音声合成';

export const RpcPeerProvision__speech_recognition = (): string => '音声認識';

export const RpcPeerProvision__audio_enhancement = (): string => '音声修復';

export const RpcPeerProvision__voice_conversation = (): string => '音声対話';

export const SubtitleEditor__open_subtitles = (): string => "字幕を開く";

export const SubtitleEditor__replace_subtitles_with_file = ({ fileName }: { fileName: string }): string => `編集中の字幕を「${fileName}」の内容に置き換えますか？`;

export const SubtitleEditor__replace_subtitles = (): string => "置き換える";

export const SubtitleEditor__only_text_and_timing = (): string => "本文と表示時刻のみを読み込みました。装飾や位置指定などは引き継がれません。";

export const SubtitleEditor__invalid_subtitles_at_line = ({ line }: { line: number }): string => `字幕ファイルの${line}行目を確認してください。`;

export const SubtitleEditor__could_not_open_subtitles = (): string => "UTF-8のSRTまたはWebVTTファイルを選んでください。";

export const SubtitleEditor__subtitle_file_too_large = (): string => "4 MiB以下、字幕が10,000件以内のファイルを選んでください。";
