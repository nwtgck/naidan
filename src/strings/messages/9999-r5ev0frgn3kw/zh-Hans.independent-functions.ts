export const Narration__audio_generation = (): string => '音频生成';

export const Narration__switch_to_llama_cpp = (): string => '切换到 llama.cpp';

export const Narration__loading_session = (): string => '正在加载会话…';

export const Narration__text_to_read_aloud = (): string => '朗读内容';

export const Narration__reading_language = (): string => '朗读语言';

export const Narration__enter_text_to_read_aloud = (): string => '输入要朗读的内容…';

export const Narration__clear_text = (): string => '清空文本';

export const Narration__voice = (): string => '声音';

export const Narration__built_in_voice = (): string => '模型内置声音';

export const Narration__choose_a_reference_file = (): string => '请选择参考文件。';

export const Narration__choose_reference_file_again = (): string => '请重新选择参考文件以生成音频。';

export const Narration__voice_description = (): string => '声音描述';

export const Narration__voice_description_example = (): string => '例如：音调偏低、柔和清澈的声音';

export const Narration__speaking_style = (): string => '说话方式';

export const Narration__speaking_style_example = (): string => '例如：语速缓慢，像聊天一样';

export const Narration__voice_library_and_new_voices = (): string => '声音库和新增声音';

export const Narration__irodori_voice_help = (): string => 'Irodori-TTS 可以使用已保存的声音或参考文件。';

export const Narration__create_a_new_voice = (): string => '创建新声音';

export const Narration__add_reference_audio_or_gguf = (): string => '添加参考音频或声音 GGUF';

export const Narration__advanced_settings = (): string => '高级设置';

export const Narration__seed = (): string => '随机种子';

export const Narration__random = (): string => '随机';

export const Narration__downloading_model = (): string => '正在下载模型';

export const Narration__generating_audio = (): string => '正在生成音频';

export const Narration__download_and_generate = (): string => '下载并生成';

export const Narration__generate_with_new_voice = (): string => '使用新声音生成';

export const Narration__generate_audio = (): string => '生成音频';

export const Narration__generated_audio = (): string => '生成结果';

export const Narration__model_length_limit = (): string => '已达到模型的长度上限，可能未读完全部内容。';

export const Narration__favorite = (): string => '收藏';

export const Narration__export_audio = (): string => '导出音频';

export const Narration__script_and_generation_settings = (): string => '文稿和生成设置';

export const Narration__restore_script_and_settings = (): string => '恢复此文稿和设置';

export const Narration__save_this_voice = (): string => '保存此声音';

export const Narration__voice_name = (): string => '声音名称';

export const Narration__add = (): string => '添加';

export const Narration__generation_history = (): string => '生成历史';

export const Narration__preparing_audio = (): string => '正在准备音频…';

export const Narration__generated_audio_appears_here = (): string => '生成的音频将显示在这里。';

export const Narration__character_count = ({ count }: { count: number }): string => String(count) + ' 个字符';

export const audioStudio__new_session = (): string => "新会话";

export const audioStudio__memory_only = (): string => "此存储模式无法保存草稿或录音。请在离开前导出音频。";

export const audioStudio__cannot_read = (): string => "无法打开已保存的会话。为防止覆盖，已暂停自动保存。";

export const audioStudio__cannot_save = (): string => "无法保存更改。离开前请检查可用存储空间。";

export const audioStudio__another_editor = (): string => "其他窗口更改了会话。请先复制工作内容，再重新加载。";

export const Narration__new_voice = (): string => "新声音";

export const Narration__reference_audio = (): string => "参考音频";

export const Narration__voice_library = (): string => "声音库";

export const Narration__from_description = (): string => "根据描述创建";

export const Narration__without_a_reference = (): string => "不使用参考音频";

export const Narration__select_audio = (): string => "选择音频文件";

export const Narration__no_compatible_voice_model = (): string => "所选设备上没有可用的语音模型。";

export const Narration__take = ({ number }: { number: string }): string => `录音 ${number}`;

export const Narration__script = ({ number }: { number: number }): string => `文稿 ${number}`;

export const AudioDrama__select_voice = (): string => '选择声音';

export const AudioDrama__choose_voices_for = ({ names }: { names: string }): string => `请为 ${names} 选择已保存的声音。`;

export const AudioDrama__save_a_voice_first = (): string => '请在“音频生成”中保存声音，然后将其分配给角色。';

export const AudioDrama__acting_direction = (): string => '表演指导';

export const AudioDrama__add = (): string => '添加';

export const AudioDrama__add_line = (): string => '添加台词';

export const AudioDrama__calmly = (): string => '平静地';

export const AudioDrama__cast = (): string => '角色';

export const AudioDrama__character = (): string => '角色';

export const AudioDrama__character_number = ({ number }: { number: number }): string => `角色 ${number}`;

export const AudioDrama__cheerfully = (): string => '愉快地';

export const AudioDrama__choose_matching_model = (): string => '为整个剧本选择 Drama 3，或为单句台词选择语音合成模型。';

export const AudioDrama__confused = (): string => '困惑地';

export const AudioDrama__could_not_mix_lines = (): string => '无法合并台词。请检查音频和剧本长度。';

export const AudioDrama__delete_line = (): string => '删除台词';

export const AudioDrama__direction = (): string => '演绎方式';

export const AudioDrama__direction_for_line = ({ number }: { number: number }): string => `台词 ${number} 的表演指导`;

export const AudioDrama__download_and_generate = (): string => '下载并生成';

export const AudioDrama__edited = (): string => '已修改';

export const AudioDrama__enter_a_line = (): string => '输入台词…';

export const AudioDrama__first_sixteen_characters = (): string => 'Drama 3 仅支持前 16 个角色。请为其余台词重新分配角色。';

export const AudioDrama__forcefully = (): string => '有力地';

export const AudioDrama__generate_all = (): string => '全部生成';

export const AudioDrama__generate_line = (): string => '生成这句台词';

export const AudioDrama__generating = (): string => '正在生成…';

export const AudioDrama__generating_audio = (): string => '正在生成音频';

export const AudioDrama__go_to_line = (): string => '跳转到台词';

export const AudioDrama__last_generated_audio = (): string => '播放和导出使用上次生成的音频，尚未包含新台词和修改。';

export const AudioDrama__laughing = (): string => '笑着';

export const AudioDrama__line = ({ number }: { number: number }): string => `台词 ${number}`;

export const AudioDrama__line_by_line = (): string => '逐句生成';

export const AudioDrama__line_count = ({ count }: { count: number }): string => `${count} 句台词`;

export const AudioDrama__loading_session = (): string => '正在加载会话…';

export const AudioDrama__model_selects_the_voice = (): string => '由模型选择声音';

export const AudioDrama__move_down = (): string => '下移';

export const AudioDrama__move_up = (): string => '上移';

export const AudioDrama__name = (): string => '名称';

export const AudioDrama__new_script = (): string => '新剧本';

export const AudioDrama__no_reference = (): string => '无参考音频';

export const AudioDrama__pause_after_line = ({ number }: { number: number }): string => `台词 ${number} 后的停顿`;

export const AudioDrama__play_line = (): string => '播放这句台词';

export const AudioDrama__regenerate = (): string => '重新生成';

export const AudioDrama__save_audio = (): string => '保存音频';

export const AudioDrama__script = (): string => '剧本';

export const AudioDrama__seconds = ({ seconds }: { seconds: string }): string => `${seconds} 秒`;

export const AudioDrama__select_a_speech_model = (): string => '请选择支持的语音模型。';

export const AudioDrama__slowly = (): string => '缓慢地';

export const AudioDrama__stop_preview = (): string => '停止试听';

export const AudioDrama__surprised = (): string => '惊讶地';

export const AudioDrama__timeline = (): string => '时间轴';

export const AudioDrama__voice_for = ({ name }: { name: string }): string => `${name}的声音`;

export const AudioDrama__whisper = (): string => '低声耳语';

export const AudioDrama__whole_script = (): string => '整段生成';

export const speechCues__pause = (): string => '停顿';

export const speechCues__emphasis = (): string => '强调';

export const speechCues__whisper = (): string => '耳语';

export const speechCues__slow = (): string => '慢速';

export const speechCues__fast = (): string => '快速';

export const speechCues__soft = (): string => '轻柔';

export const speechCues__stress = (): string => '重读';

export const speechCues__forceful = (): string => '有力';

export const speechCues__calm_narration = (): string => '平静叙述';

export const speechCues__giggle = (): string => '轻笑';

export const speechCues__inhale = (): string => '吸气';

export const speechCues__sigh = (): string => '叹气';

export const speechCues__laugh = (): string => '笑';

export const speechCues__speaker = ({ number }: { number: number }): string => `说话人 ${number}`;

export const SpeechScriptEditor__edit_cue = ({ label }: { label: string }): string => `编辑“${label}”提示`;

export const SpeechScriptEditor__edit_end_of_cue = ({ label }: { label: string }): string => `编辑“${label}”提示的结束位置`;

export const SpeechScriptEditor__apply_to_selection = ({ label }: { label: string }): string => `将“${label}”应用到所选范围`;

export const SpeechScriptEditor__cues = (): string => '提示';

export const SpeechScriptEditor__edit = (): string => '编辑';

export const SpeechScriptEditor__raw = (): string => '原文';

export const SpeechCuePalette__change_cue = (): string => '更改提示';

export const SpeechCuePalette__add_cue = (): string => '添加提示';

export const SpeechCuePalette__speaker_tag = (): string => '说话人标签';

export const SpeechCuePalette__change_range_cue = (): string => '更改此范围的提示';

export const SpeechCuePalette__close = (): string => '关闭';

export const SpeechCuePalette__at_cursor = (): string => '光标处';

export const SpeechCuePalette__custom_cue = (): string => '自定义提示';

export const SpeechCuePalette__in_english_for_example_calm = (): string => '用英语填写，例如 calm';

export const SpeechCuePalette__for_example_whisper_softly = (): string => '例如，轻声耳语';

export const SpeechCuePalette__change = (): string => '更改';

export const SpeechCuePalette__insert = (): string => '插入';

export const SpeechCuePalette__selected_range = (): string => '所选范围';

export const SpeechCuePalette__edit_in_raw = (): string => '编辑原文';

export const SpeechCuePalette__remove_speaker_tag = (): string => '移除说话人标签';

export const SpeechCuePalette__remove_cue = (): string => '移除提示';

export const AppSidebar__new_studio_session = (): string => '新建会话';

export const MediaSessions__sessions = (): string => '会话';

export const MediaSessions__delete_session = (): string => '删除会话';

export const MediaSessions__delete_session_and_its_contents = ({ name }: { name: string }): string => `要删除“${name}”及其内容吗？此操作无法撤销。`;

export const StudioLayout__session_name = (): string => '会话名称';

export const StudioLayout__rename_session = ({ name }: { name: string }): string => `重命名“${name}”`;

export const StudioRunButton__stop = (): string => '停止';

export const StudioSelect__filter_options = (): string => '筛选选项';

export const StudioSelect__no_matching_options = (): string => '没有匹配的选项';

export const audioGeneration__switch_to_speech_cpp = (): string => '切换到 speech.cpp';

export const StudioModelSelector__model = (): string => "模型";

export const StudioModelSelector__for_speech_synthesis = (): string => "适用于语音合成";

export const StudioModelSelector__for_audio_enhancement = (): string => "适用于录音修复";

export const StudioModelSelector__for_subtitles = (): string => "适用于字幕生成";

export const StudioModelSelector__for_audio_drama = (): string => "适用于广播剧";

export const StudioModelSelector__stored_on_this_device = (): string => "已保存在此设备上";

export const StudioModelSelector__select_the_model_again = (): string => "请重新选择模型。";

export const StudioModelSelector__nine_built_in_voices = (): string => "内置九种声音";

export const StudioModelSelector__describe_the_speaking_style = (): string => "用文字描述说话风格";

export const StudioModelSelector__japanese_narration_with_cues = (): string => "支持文内提示的日语旁白";

export const StudioModelSelector__voice_description_reference_audio_and_cues = (): string => "声音描述、参考音频和文内提示";

export const StudioModelSelector__japanese_speech_synthesis = (): string => "日语语音合成";

export const StudioModelSelector__generate_multiple_characters_together = (): string => "同时生成多个角色的语音";

export const StudioModelSelector__multilingual_transcription = (): string => "多语言转写";

export const StudioModelSelector__japanese_transcription = (): string => "日语转写";

export const StudioModelSelector__reduce_noise_and_echo = (): string => "减少杂音和回声，让人声更清晰";

export const StudioModelSelector__reduce_noise_and_keep_laughter = (): string => "降低噪声并保留笑声";

export const StudioModelSelector__download_to_check_compatibility = (): string => "下载并检查兼容性";

export const AudioTarget__compute_with = (): string => '运行设备';

export const AudioTarget__this_device = (): string => '此设备';

export const AudioTarget__connection_unavailable = (): string => 'Naidan RPC 连接不可用';

export const AudioTarget__refresh_models = (): string => '刷新模型列表';

export const AudioTarget__connect_in_rpc_settings = (): string => '请在 Naidan RPC 设置中连接所选设备。';

export const AudioTarget__could_not_load_models = (): string => '无法加载模型列表。请检查连接和权限，然后刷新。';

export const AudioTarget__loading_models = (): string => '正在加载模型列表…';

export const AudioTarget__no_models_available = (): string => '所选设备上没有可用于此任务的模型。';

export const AudioTarget__input_sent_to_selected_device = (): string => '开始后，输入内容将发送到所选设备。';

export const AudioTarget__local_audio_unavailable_in_portable_html = (): string => '便携 HTML 版无法在此设备上处理音频。请使用 Naidan RPC 或打开托管版。';

export const AudioTarget__could_not_check_permissions = (): string => '无法确认所选设备上的权限。请刷新模型列表后重试。';

export const AudioTarget__not_allowed_on_selected_device = (): string => '所选设备不允许执行此任务。请检查该设备上的 Naidan RPC 权限，然后刷新模型列表。';

export const StudioPlayer__play = (): string => '播放';

export const StudioPlayer__pause = (): string => '暂停';

export const StudioPlayer__go_back_5_seconds = (): string => '后退 5 秒';

export const StudioPlayer__skip_ahead_5_seconds = (): string => '前进 5 秒';

export const StudioPlayer__could_not_play_media = (): string => '无法播放此媒体。';

export const StudioWaveform__playback_position = (): string => '播放位置';

export const ExportOptions__file_name = (): string => '文件名';

export const ExportOptions__export = (): string => '导出';

export const ExportOptions__plain_text = (): string => '纯文本';

export const ExportOptions__could_not_export_file = (): string => '无法导出文件。';

export const ExportOptions__check_subtitle_times = (): string => '请检查每条字幕的开始和结束时间。';
