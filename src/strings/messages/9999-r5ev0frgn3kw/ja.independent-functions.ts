export const Narration__audio_generation = (): string => '音声生成';

export const Narration__switch_to_llama_cpp = (): string => 'llama.cpp 版へ';

export const Narration__loading_session = (): string => 'セッションを読み込み中…';

export const Narration__text_to_read_aloud = (): string => '読み上げる文章';

export const Narration__reading_language = (): string => '読み上げ言語';

export const Narration__enter_text_to_read_aloud = (): string => '読み上げたい文章を入力…';

export const Narration__clear_text = (): string => '文章をクリア';

export const Narration__voice = (): string => '声';

export const Narration__built_in_voice = (): string => 'モデル内蔵の声';

export const Narration__choose_a_reference_file = (): string => '参照ファイルを選択してください。';

export const Narration__choose_reference_file_again = (): string => '再び生成するには、参照ファイルを選び直してください。';

export const Narration__voice_description = (): string => '声の説明';

export const Narration__voice_description_example = (): string => '例：中低音の、柔らかく澄んだ声';

export const Narration__speaking_style = (): string => '話し方';

export const Narration__speaking_style_example = (): string => '例：ゆっくり、語りかけるように';

export const Narration__voice_library_and_new_voices = (): string => '声ライブラリ・声の追加';

export const Narration__irodori_voice_help = (): string => '保存した声と参照ファイルは Irodori-TTS で使えます。';

export const Narration__create_a_new_voice = (): string => '新しい声を作る';

export const Narration__add_reference_audio_or_gguf = (): string => '参照音声・声の GGUF を追加';

export const Narration__advanced_settings = (): string => '詳細設定';

export const Narration__seed = (): string => 'シード値';

export const Narration__random = (): string => 'ランダム';

export const Narration__downloading_model = (): string => 'モデルを取得中';

export const Narration__generating_audio = (): string => '音声を生成中';

export const Narration__download_and_generate = (): string => 'ダウンロードして生成';

export const Narration__generate_with_new_voice = (): string => '新しい声で生成';

export const Narration__generate_audio = (): string => '音声を生成';

export const Narration__generated_audio = (): string => '生成結果';

export const Narration__model_length_limit = (): string => 'モデルの長さの上限に達しました。文章の最後まで読み上げていない可能性があります。';

export const Narration__favorite = (): string => 'お気に入り';

export const Narration__export_audio = (): string => '音声を書き出す';

export const Narration__script_and_generation_settings = (): string => '原稿と生成設定';

export const Narration__restore_script_and_settings = (): string => 'この原稿と設定に戻す';

export const Narration__save_this_voice = (): string => 'この声を保存';

export const Narration__voice_name = (): string => '声の名前';

export const Narration__add = (): string => '追加';

export const Narration__generation_history = (): string => '生成履歴';

export const Narration__preparing_audio = (): string => '音声を準備中…';

export const Narration__generated_audio_appears_here = (): string => '生成した音声がここに並びます';

export const Narration__character_count = ({ count }: { count: number }): string => String(count) + ' 文字';

export const audioStudio__new_session = (): string => "新しいセッション";

export const audioStudio__memory_only = (): string => "この保存方法では原稿やテイクを保存できません。画面を離れる前に音声を書き出してください。";

export const audioStudio__cannot_read = (): string => "保存したセッションを読み込めません。上書きを防ぐため自動保存を停止しました。";

export const audioStudio__cannot_save = (): string => "変更を保存できませんでした。画面を離れる前に空き容量を確認してください。";

export const audioStudio__another_editor = (): string => "別の画面でセッションが更新されました。作業内容を手元に控えてから再読み込みしてください。";

export const Narration__new_voice = (): string => "新しい声";

export const Narration__reference_audio = (): string => "参照音声";

export const Narration__voice_library = (): string => "声ライブラリ";

export const Narration__from_description = (): string => "声の説明から作成";

export const Narration__without_a_reference = (): string => "参照音声なし";

export const Narration__select_audio = (): string => "音声ファイルを指定";

export const Narration__no_compatible_voice_model = (): string => "選択した端末にこの声を使えるモデルがありません。";

export const Narration__take = ({ number }: { number: string }): string => `テイク ${number}`;

export const Narration__script = ({ number }: { number: number }): string => `原稿 ${number}`;

export const AudioDrama__select_voice = (): string => '声を選択';

export const AudioDrama__choose_voices_for = ({ names }: { names: string }): string => `${names} に保存した声を割り当ててください。`;

export const AudioDrama__save_a_voice_first = (): string => '「音声生成」で声を保存してから、登場人物に割り当ててください。';

export const AudioDrama__acting_direction = (): string => '演技の指示';

export const AudioDrama__add = (): string => '追加';

export const AudioDrama__add_line = (): string => '台詞を追加';

export const AudioDrama__calmly = (): string => '落ち着いて';

export const AudioDrama__cast = (): string => '登場人物';

export const AudioDrama__character = (): string => '登場人物';

export const AudioDrama__character_number = ({ number }: { number: number }): string => `登場人物 ${number}`;

export const AudioDrama__cheerfully = (): string => '明るく';

export const AudioDrama__choose_matching_model = (): string => 'まとめて生成する場合は Drama 3、台詞ごとに生成する場合は音声合成モデルを選択してください。';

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

export const AudioDrama__regenerate = (): string => '再生成';

export const AudioDrama__save_audio = (): string => '音声を保存';

export const AudioDrama__script = (): string => '台本';

export const AudioDrama__seconds = ({ seconds }: { seconds: string }): string => `${seconds} 秒`;

export const AudioDrama__select_a_speech_model = (): string => '対応する音声モデルを選択してください。';

export const AudioDrama__slowly = (): string => 'ゆっくりと';

export const AudioDrama__stop_preview = (): string => '試聴を停止';

export const AudioDrama__surprised = (): string => '驚いて';

export const AudioDrama__timeline = (): string => 'タイムライン';

export const AudioDrama__voice_for = ({ name }: { name: string }): string => `${name}の声`;

export const AudioDrama__whisper = (): string => 'ささやいて';

export const AudioDrama__whole_script = (): string => 'まとめて生成';

export const speechCues__pause = (): string => '間';

export const speechCues__emphasis = (): string => '強調';

export const speechCues__whisper = (): string => 'ささやき';

export const speechCues__slow = (): string => 'ゆっくり';

export const speechCues__fast = (): string => '速く';

export const speechCues__soft = (): string => '柔らかく';

export const speechCues__stress = (): string => 'アクセント';

export const speechCues__forceful = (): string => '力強く';

export const speechCues__calm_narration = (): string => '落ち着いた語り';

export const speechCues__giggle = (): string => '小さく笑う';

export const speechCues__inhale = (): string => '息を吸う';

export const speechCues__sigh = (): string => 'ため息';

export const speechCues__laugh = (): string => '笑う';

export const speechCues__speaker = ({ number }: { number: number }): string => `話者 ${number}`;

export const SpeechScriptEditor__edit_cue = ({ label }: { label: string }): string => `「${label}」の演出を編集`;

export const SpeechScriptEditor__edit_end_of_cue = ({ label }: { label: string }): string => `「${label}」の演出の終点を編集`;

export const SpeechScriptEditor__apply_to_selection = ({ label }: { label: string }): string => (
  `選択した範囲に「${label}」を適用`
);

export const SpeechScriptEditor__cues = (): string => '演出';

export const SpeechScriptEditor__edit = (): string => '編集';

export const SpeechScriptEditor__raw = (): string => 'Raw';

export const SpeechCuePalette__change_cue = (): string => '演出を変更';

export const SpeechCuePalette__add_cue = (): string => '演出を追加';

export const SpeechCuePalette__speaker_tag = (): string => '話者タグ';

export const SpeechCuePalette__change_range_cue = (): string => '範囲の演出を変更';

export const SpeechCuePalette__close = (): string => '閉じる';

export const SpeechCuePalette__at_cursor = (): string => 'カーソルの位置';

export const SpeechCuePalette__custom_cue = (): string => '自由な演出';

export const SpeechCuePalette__in_english_for_example_calm = (): string => '英語で指定　例：calm';

export const SpeechCuePalette__for_example_whisper_softly = (): string => '例：小声でささやく';

export const SpeechCuePalette__change = (): string => '変更';

export const SpeechCuePalette__insert = (): string => '挿入';

export const SpeechCuePalette__selected_range = (): string => '選択した範囲';

export const SpeechCuePalette__edit_in_raw = (): string => 'Raw で編集';

export const SpeechCuePalette__remove_speaker_tag = (): string => '話者タグを外す';

export const SpeechCuePalette__remove_cue = (): string => '演出を外す';

export const AppSidebar__new_studio_session = (): string => '新しいセッション';

export const MediaSessions__sessions = (): string => 'セッション';

export const MediaSessions__delete_session = (): string => 'セッションを削除';

export const MediaSessions__delete_session_and_its_contents = ({ name }: { name: string }): string => `「${name}」とその内容を削除しますか？この操作は元に戻せません。`;

export const StudioLayout__session_name = (): string => 'セッション名';

export const StudioLayout__rename_session = ({ name }: { name: string }): string => `「${name}」の名前を変更`;

export const StudioRunButton__stop = (): string => '中止';

export const StudioSelect__filter_options = (): string => '選択肢を絞り込む';

export const StudioSelect__no_matching_options = (): string => '一致する項目がありません';

export const audioGeneration__switch_to_speech_cpp = (): string => 'speech.cpp に切り替える';

export const StudioModelSelector__model = (): string => "モデル";

export const StudioModelSelector__for_speech_synthesis = (): string => "音声生成向け";

export const StudioModelSelector__for_audio_enhancement = (): string => "録音修復向け";

export const StudioModelSelector__for_subtitles = (): string => "字幕生成向け";

export const StudioModelSelector__for_audio_drama = (): string => "音声ドラマ向け";

export const StudioModelSelector__stored_on_this_device = (): string => "この端末に保存済み";

export const StudioModelSelector__select_the_model_again = (): string => "モデルを選び直してください。";

export const StudioModelSelector__nine_built_in_voices = (): string => "内蔵の9声ですぐに読み上げ";

export const StudioModelSelector__describe_the_speaking_style = (): string => "話し方も文章で指定";

export const StudioModelSelector__japanese_narration_with_cues = (): string => "日本語の読み上げ・原稿内の演出";

export const StudioModelSelector__voice_description_reference_audio_and_cues = (): string => "声の説明・参照音声・原稿内の演出";

export const StudioModelSelector__japanese_speech_synthesis = (): string => "日本語の音声生成";

export const StudioModelSelector__generate_multiple_characters_together = (): string => "複数の登場人物をまとめて生成";

export const StudioModelSelector__multilingual_transcription = (): string => "多言語の文字起こし";

export const StudioModelSelector__japanese_transcription = (): string => "日本語の文字起こし";

export const StudioModelSelector__reduce_noise_and_echo = (): string => "雑音や反響を抑え、話し声を聴きやすく";

export const StudioModelSelector__reduce_noise_and_keep_laughter = (): string => "会話の笑い声を残しながら雑音を軽減";

export const StudioModelSelector__download_to_check_compatibility = (): string => "取得して対応を確認";

export const AudioTarget__compute_with = (): string => '計算先';

export const AudioTarget__this_device = (): string => 'この端末';

export const AudioTarget__connection_unavailable = (): string => 'Naidan RPC の接続先が見つかりません';

export const AudioTarget__refresh_models = (): string => 'モデル一覧を更新';

export const AudioTarget__connect_in_rpc_settings = (): string => 'Naidan RPC の設定で、選んだ端末に接続してください。';

export const AudioTarget__could_not_load_models = (): string => 'モデル一覧を取得できませんでした。接続と権限を確認してから更新してください。';

export const AudioTarget__loading_models = (): string => 'モデル一覧を取得中…';

export const AudioTarget__no_models_available = (): string => '選んだ端末に、この処理に使えるモデルがありません。';

export const AudioTarget__input_sent_to_selected_device = (): string => '実行時に、入力内容を選んだ端末に送信します。';

export const AudioTarget__local_audio_unavailable_in_portable_html = (): string => 'ポータブルHTML版ではこの端末で音声を処理できません。Naidan RPC を使うか、ホスト版を開いてください。';

export const AudioTarget__could_not_check_permissions = (): string => '選んだ端末の権限を確認できませんでした。モデル一覧を更新して、もう一度お試しください。';

export const AudioTarget__not_allowed_on_selected_device = (): string => '選んだ端末ではこの処理が許可されていません。相手側の Naidan RPC 設定で権限を確認し、モデル一覧を更新してください。';

export const StudioPlayer__play = (): string => '再生';

export const StudioPlayer__pause = (): string => '一時停止';

export const StudioPlayer__go_back_5_seconds = (): string => '5秒戻る';

export const StudioPlayer__skip_ahead_5_seconds = (): string => '5秒進む';

export const StudioPlayer__could_not_play_media = (): string => '再生できませんでした。';

export const StudioWaveform__playback_position = (): string => '再生位置';

export const ExportOptions__file_name = (): string => 'ファイル名';

export const ExportOptions__export = (): string => '書き出す';

export const ExportOptions__plain_text = (): string => 'テキスト';

export const ExportOptions__could_not_export_file = (): string => 'ファイルを書き出せませんでした。';

export const ExportOptions__check_subtitle_times = (): string => '各字幕の開始時間と終了時間を確認してください。';
