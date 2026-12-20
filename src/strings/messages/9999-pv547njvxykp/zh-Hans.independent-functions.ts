export const AudioDrama__script_voice = (): string => '本剧本的声音';

export const AudioDrama__choose_automatically = (): string => '自动选择';

export const AudioDrama__use_a_line_or_sample = (): string => '使用合适的台词作为参考音频。若没有合适的台词，则用例句单独生成样本。';

export const AudioDrama__choose_a_new_voice = (): string => '重新选择声音';

export const AudioDrama__use_this_voice = (): string => '将这句台词的声音设为角色声音';

export const AudioDrama__preview_voice = (): string => '试听声音';

export const AudioDrama__preparing_voice = (): string => '正在准备声音…';

export const generateDrama__could_not_establish_voice = (): string => '无法生成参考音频。请重试或选择已保存的声音。';

export const scriptData__line = ({ line, message }: { line: number; message: string }): string => `第 ${line} 行\u3000${message}`;

export const scriptData__entry = ({ entry, message }: { entry: number; message: string }): string => `第 ${entry} 项\u3000${message}`;

export const scriptData__enter_script = (): string => '请输入脚本。';

export const scriptData__check_yaml = (): string => '请检查 YAML 格式。';

export const scriptData__check_json = (): string => '请检查 JSON 格式。';

export const scriptData__specify_either_model_id_or_models = (): string => '请只指定 modelId 或 models 其中一项。';

export const scriptData__model_id_must_be_nonempty = (): string => 'modelId 必须是非空字符串。';

export const scriptData__one_model_request_per_import = (): string => '请在顶层为整个导入指定一组模型条件。';

export const scriptData__check_model_pattern = ({ index }: { index: number | undefined }): string => (
  `请检查 ${index === undefined ? 'models' : 'models[' + (index - 1) + ']'}。type 应为 regex，pattern 应为字符串，flags 应为 [i] 或省略。`
);

export const scriptData__use_a_top_level_array = ({ key }: { key: string }): string => `请将 ${key} 指定为顶层数组。`;

export const scriptData__enter_at_least_one_script = (): string => '请至少输入一个脚本。';

export const scriptData__enter_dialogue = (): string => '请至少输入一句台词。';

export const scriptData__seed_must_be_a_nonnegative_integer = (): string => 'seed 必须是非负整数。';

export const scriptData__use_speaker_name_or_number = (): string => 'speaker 应为名称或 0 到 15 之间的数字。';

export const scriptData__pause_in_seconds = (): string => 'pause 应为 0 到 3 秒。';

export const scriptData__check_speaker_tags = (): string => '请检查说话人标签。编号应为 0 至 15。';

export const scriptData__use_speaker_or_tags = (): string => '请使用 speaker 字段，或粘贴带有说话人标签的完整原文。';

export const scriptData__must_be_a_string = ({ key }: { key: string }): string => `${key} 必须是字符串。`;

export const scriptData__unsupported_fields = ({ keys }: { keys: string }): string => `不支持的字段\u3000${keys}`;

export const ScriptModelChoice__current_model = (): string => '当前模型';

export const ScriptModelChoice__model_id_matched = (): string => 'modelId 完全匹配';

export const ScriptModelChoice__model_id_not_found = (): string => '找不到此 modelId 对应的模型';

export const ScriptModelChoice__select_a_model = (): string => '选择模型';

export const ScriptModelChoice__no_matching_models = (): string => '没有符合条件的模型';

export const ScriptModelChoice__matched_pattern = ({ index }: { index: number }): string => `符合第 ${index} 个条件`;

export const ScriptModelChoice__check_pattern = ({ index }: { index: number }): string => `请检查第 ${index} 个正则表达式`;

export const ScriptModelChoice__selected_manually = (): string => '已手动选择';

export const ScriptModelChoice__reset = (): string => '使用脚本设置';

export const ScriptModelChoice__model_to_use = (): string => '使用的模型';

export const ScriptModelChoice__specify_a_model = (): string => '如何指定模型';

export const ScriptModelChoice__matching_order = (): string => '在 modelId 中指定完整 ID，或在 models 中按优先级列出正则表达式。';

export const ScriptModelChoice__provider_models_only = (): string => '只匹配所选设备上的模型。';

export const ScriptModelChoice__prefer_local_models = (): string => '同一条件下优先使用本机已有的模型。';

export const ScriptModelChoice__it_was_a_quiet_night = (): string => '那是个安静的夜晚。';

export const ScriptJson__edit_json_jsonl_or_yaml = (): string => '以 JSON、JSONL 或 YAML 编辑脚本';

export const ScriptJson__script_data = (): string => '脚本数据';

export const ScriptJson__edit_script_and_settings = (): string => '编辑脚本和设置';

export const ScriptJson__close = (): string => '关闭';

export const ScriptJson__create_a_session_per_script = (): string => '每个脚本将使用所选模型在新会话中打开。';

export const ScriptJson__paste_multiple_scripts = (): string => '可粘贴一个或多个 JSON、JSONL 或 YAML 格式的脚本。';

export const ScriptJson__ignored_fields = ({ fields }: { fields: string }): string => `当前设置下将忽略以下字段\u3000${fields}`;

export const ScriptJson__copied = (): string => '已复制';

export const ScriptJson__copy_script_data = (): string => '复制脚本数据';

export const ScriptJson__copy_manually = (): string => '请手动复制所选文本。';

export const ScriptJson__add_scripts = ({ count }: { count: number }): string => `添加 ${count} 个脚本`;

export const ScriptJson__add_as_new = (): string => '新增脚本';

export const ScriptJson__apply_to_script = (): string => '应用到脚本';

export const DramaScriptDialog__speaker_number = ({ name, number }: { name: string; number: number }): string => (
  `${name}（说话人 ${number}）`
);

export const DramaScriptDialog__actor_voice = ({ name, voice }: { name: string; voice: string }): string => `${name}（${voice}）`;

export const DramaScriptDialog__edit_raw_drama_3 = (): string => '编辑 Drama 3 原文';

export const DramaScriptDialog__edit_script_formats = (): string => '编辑 JSONL、JSON、YAML 或 Drama 3 原文';

export const DramaScriptDialog__bulk_edit = (): string => '批量编辑';

export const DramaScriptDialog__edit_entire_script = (): string => '编辑完整剧本';

export const DramaScriptDialog__close = (): string => '关闭';

export const DramaScriptDialog__script_formats = (): string => 'JSONL、JSON、YAML 或 Drama 3 原文';

export const DramaScriptDialog__copied = (): string => '已复制';

export const DramaScriptDialog__copy = (): string => '复制';

export const DramaScriptDialog__script_data = (): string => '剧本数据';

export const DramaScriptDialog__example_line = (): string => '{"speaker":"米娜","text":"听得见吗？","instructions":"轻声说","pause":0.5}';

export const DramaScriptDialog__copy_manually = (): string => '请手动复制所选剧本。';

export const DramaScriptDialog__line_count = ({ count }: { count: number }): string => `${count} 句台词`;

export const DramaScriptDialog__keep_cues_in_speaker_lines = (): string => '用说话人标签分隔台词。表演提示将保留在正文中。';

export const DramaScriptDialog__speaker_and_text_help = (): string => (
  '用 speaker 指定角色，用 text 指定台词。同名的台词会分配给同一角色。用 instructions 指定表演要求，用 pause 指定每句台词后的停顿秒数。'
);

export const DramaScriptDialog__generate_together = (): string => '一起生成';

export const DramaScriptDialog__generate_per_line = (): string => '逐句生成';

export const DramaScriptDialog__applying_replaces_takes = (): string => '应用更改后会清除已生成的音频。如需保留，请选择“作为新剧本打开”。';

export const DramaScriptDialog__open_as_new_script = (): string => '作为新剧本打开';

export const DramaScriptDialog__apply_to_script = (): string => '应用到剧本';

export const MediaSource__change = (): string => '更换';

export const MediaSource__choose_file = (): string => '选择文件';

export const MediaSource__drop_an_audio_or_video_file = (): string => "拖放音频或视频文件";

export const MediaSource__drop_an_audio_file = (): string => '拖放音频文件';

export const MediaSource__drop_here = (): string => '拖放到此处';

export const RecordingEnhancement__after = (): string => '修复后';

export const RecordingEnhancement__apply_to = (): string => '应用范围';

export const RecordingEnhancement__before = (): string => '修复前';

export const RecordingEnhancement__choose_a_recording_to_show_waveform = (): string => '选择录音以查看波形。';

export const RecordingEnhancement__choose_range = (): string => '选择范围';

export const RecordingEnhancement__clearer_speech = (): string => '人声增强';

export const RecordingEnhancement__compare = (): string => '试听对比';

export const RecordingEnhancement__could_not_enhance = (): string => '无法修复这段录音。';

export const RecordingEnhancement__download_and_enhance = (): string => '下载并修复';

export const RecordingEnhancement__end = (): string => '结束';

export const RecordingEnhancement__enhance_recording = (): string => '修复录音';

export const RecordingEnhancement__enhanced_playback_position = (): string => '修复后的播放位置';

export const RecordingEnhancement__enhancement_method = (): string => '修复方式';

export const RecordingEnhancement__enhancing = (): string => '正在修复';

export const RecordingEnhancement__keep_laughter = (): string => '保留笑声';

export const RecordingEnhancement__model_file = (): string => '模型文件';

export const RecordingEnhancement__original_playback_position = (): string => '修复前的播放位置';

export const RecordingEnhancement__original_recording = (): string => '原始录音';

export const RecordingEnhancement__reduce_noise_and_echo = (): string => '减少噪声和回声，让人声更清晰';

export const RecordingEnhancement__reduce_noise_and_keep_laughter = (): string => '减少噪声，同时保留笑声';

export const RecordingEnhancement__save_enhanced_recording = (): string => '保存修复后的录音';

export const RecordingEnhancement__start = (): string => '开始';

export const RecordingEnhancement__undo_enhancement = (): string => '撤销修复';

export const RecordingEnhancement__whole_recording = (): string => '全部';

export const SubtitleEditor__add_subtitle = (): string => '添加字幕';

export const SubtitleEditor__automatic = (): string => '自动';

export const SubtitleEditor__automatic_subtitles = (): string => '自动生成字幕';

export const SubtitleEditor__could_not_generate_subtitles = (): string => '无法生成字幕。';

export const SubtitleEditor__could_not_read_media = (): string => "无法加载音频或视频。";

export const SubtitleEditor__delete_subtitle = (): string => '删除字幕';

export const SubtitleEditor__download_and_generate_subtitles = (): string => '下载并生成字幕';

export const SubtitleEditor__drop_srt_or_webvtt = (): string => "将 SRT 或 WebVTT 文件拖放到此处";

export const SubtitleEditor__end_seconds = (): string => '结束（秒）';

export const SubtitleEditor__enter_subtitle = (): string => '输入字幕';

export const SubtitleEditor__generate_subtitles = (): string => '生成字幕';

export const SubtitleEditor__generating_subtitles = (): string => '正在生成字幕';

export const SubtitleEditor__no_speech_recognized = (): string => '未识别到语音。';

export const SubtitleEditor__regenerate_subtitles = (): string => '重新生成字幕';

export const SubtitleEditor__save_subtitles = (): string => '保存字幕';

export const SubtitleEditor__show_subtitles = (): string => '显示字幕';

export const SubtitleEditor__spoken_language = (): string => '语音语言';

export const SubtitleEditor__start_seconds = (): string => '开始（秒）';

export const SubtitleEditor__subtitle_number = ({ number }: { number: number }): string => `字幕 ${number}`;

export const SubtitleEditor__subtitle_text = (): string => '字幕内容';

export const SubtitleEditor__subtitles = (): string => '字幕';

export const SubtitleEditor__timing_follows_audio_segments = (): string => '字幕时间对应送去识别的音频片段，可在生成后调整。';

export const SubtitleEditor__transcription_model = (): string => '转写模型';

export const audioStudio__could_not_read_audio = (): string => '无法读取音轨。';

export const audioStudio__loading_model = (): string => '正在加载模型';

export const audioStudio__reading_audio = (): string => '正在读取音频…';

export const NaidanRpcTab__speech_synthesis = (): string => '语音合成';

export const NaidanRpcTab__speech_recognition = (): string => '语音识别';

export const NaidanRpcTab__audio_enhancement = (): string => '音频增强';

export const NaidanRpcTab__voice_conversation = (): string => '语音对话';

export const RpcPeerProvision__speech_synthesis = (): string => '语音合成';

export const RpcPeerProvision__speech_recognition = (): string => '语音识别';

export const RpcPeerProvision__audio_enhancement = (): string => '音频增强';

export const RpcPeerProvision__voice_conversation = (): string => '语音对话';

export const SubtitleEditor__open_subtitles = (): string => "打开字幕";

export const SubtitleEditor__replace_subtitles_with_file = ({ fileName }: { fileName: string }): string => `要用“${fileName}”中的字幕替换当前字幕吗？`;

export const SubtitleEditor__replace_subtitles = (): string => "替换";

export const SubtitleEditor__only_text_and_timing = (): string => "仅保留文字和时间，不保留样式、位置等信息。";

export const SubtitleEditor__invalid_subtitles_at_line = ({ line }: { line: number }): string => `请检查字幕文件的第 ${line} 行。`;

export const SubtitleEditor__could_not_open_subtitles = (): string => "请选择 UTF-8 编码的 SRT 或 WebVTT 文件。";

export const SubtitleEditor__subtitle_file_too_large = (): string => "请选择不超过 4 MiB 且字幕不超过 10,000 条的文件。";
