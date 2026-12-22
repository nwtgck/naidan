export const workflow__runtime_type_check = (): string => "获取值后将检查其类型。";

export const workflow__save = (): string => "Save";

export const workflow__save_as_part = (): string => "Save selected steps as a part";

export const workflow__save_copy = (): string => "Save a copy";

export const workflow__save_error = (): string => "Could not complete the operation.";

export const workflow__saved = (): string => "Saved";

export const workflow__saving_unavailable = (): string => "Saving workflows requires OPFS storage and Web Locks. You can still edit and export the definition.";

export const workflow__search_query = (): string => "搜索词";

export const workflow__select_models = (): string => "选择模型";

export const workflow__select_step = (): string => "Select a step to configure its inputs.";

export const workflow__selected = (): string => "Selected";

export const workflow__settings = (): string => "Step settings";

export const workflow__share_structure = (): string => "仅导出结构";

export const workflow__share_structure_notice = (): string => "移除已输入的内容、名称、模型连接、文件夹引用和工具参数。引用关系和控制结构使用新标识符保留。这是需要重新配置的模板，而非可直接运行的备份。分享前请检查。";

export const workflow__shell_mount_notice = (): string => "每次调用新建 Shell，仅将所选文件夹挂载到 /workspace。不会挂载其他 Naidan 文件夹或聊天文件。";

export const workflow__shell_script = (): string => "Shell 脚本";

export const workflow__shell_timeout_milliseconds = (): string => "Shell 超时（毫秒）";

export const workflow__source = (): string => "Source";

export const workflow__start_value = (): string => "起始值";

export const workflow__state_notice = (): string => "Loop state, emitted items and branch outputs can be configured in the step JSON.";

export const workflow__stderr_limit_bytes = (): string => "标准错误上限（字节）";

export const workflow__stdout_limit_bytes = (): string => "标准输出上限（字节）";

export const workflow__step_executions = (): string => 'Step executions';

export const workflow__step_reference = (): string => "Step output";

export const workflow__steps = (): string => "Steps";

export const workflow__stop = (): string => "Stop generation";

export const workflow__stop_after_iteration = (): string => 'Stop after this iteration when';

export const workflow__stop_on_tool_failure = (): string => "以错误停止";

export const workflow__structured_input = (): string => "Structured input (JSON)";

export const workflow__subtract_numbers = (): string => 'Subtract (−)';

export const workflow__system_prompt = (): string => "System prompt override";

export const workflow__temperature = (): string => "Temperature";

export const workflow__temporary_results_notice = (): string => "Result files use temporary storage and may expire. This snapshot remains available for copying even after the files are gone.";

export const workflow__text_generation = (): string => "Generate text";

export const workflow__text_preview_unavailable = (): string => "输出不是有效的 UTF-8 文本，请使用二进制输出。";

export const workflow__then = (): string => "When true";

export const workflow__time_limit = (): string => 'Time limit';

export const workflow__timeout_includes_waiting = (): string => 'Includes time spent waiting for input and permission. Completed outputs remain available after the time limit.';

export const workflow__timeout_seconds = (): string => 'Time limit (seconds)';

export const workflow__tool = (): string => "工具";

export const workflow__tool_arguments = (): string => "工具参数";

export const workflow__tool_call_id = (): string => "工具调用标识符";

export const workflow__tool_call_limit = (): string => "工具调用次数上限";

export const workflow__tool_failure_policy = (): string => "工具失败时";

export const workflow__tool_history_notice = (): string => "这些部分描述过去的调用和结果。标识符必须对应；它们不会授予权限或执行工具。";

export const workflow__tool_name = (): string => "工具名称";

export const workflow__tool_permission = (): string => "允许此次工具调用？";

export const workflow__tool_permission_notice = (): string => "请检查以下实际参数。权限仅适用于此次调用。停止不能撤销 Shell 已做的更改。";

export const workflow__tool_raw_arguments = (): string => "原始参数文本";

export const workflow__tool_result_code = (): string => "工具错误代码";

export const workflow__tool_result_status = (): string => "工具结果状态";

export const workflow__tool_round_limit = (): string => "生成轮数上限";

export const workflow__tools_notice = (): string => "Tool calls, image generation, audio generation and assistant-prefix continuation are not integrated in this editor yet.";

export const workflow__total_loop_iterations = (): string => 'Total loop iterations';

export const workflow__undo = (): string => "Undo";

export const workflow__unfinished_run = (): string => "Completion was not recorded";

export const workflow__unreadable_history = (): string => "Some history records could not be read. Their files have been kept.";

export const workflow__unsaved = (): string => "Unsaved changes";

export const workflow__untitled = (): string => "Untitled workflow";

export const workflow__use_current_model = (): string => "Use current connection settings";

export const workflow__use_default_limits = (): string => 'Use default limits';

export const workflow__validation = (): string => "Check before running";

export const workflow__value = (): string => "Value";

export const workflow__value_evaluations = (): string => 'Value evaluations';

export function workflow__value_sources({ sources }: { sources: readonly ('definition' | 'tool_output' | 'model_output' | 'file_input' | 'interactive_input' | 'unknown')[] }): string {
  const labels = {
    tool_output: "工具结果",
    definition: "定义中的固定值",
    model_output: "模型回复",
    file_input: "文件",
    interactive_input: "运行时输入",
    unknown: "未知来源",
  };
  return "值的来源：" + sources.map(source => labels[source]).join(', ');
}

export const workflow__view_result = (): string => "查看结果";

export const workflow__waiting = (): string => "Waiting for input";

export const workflow__workflows = (): string => "Workflows";

export const workflow__write_file = (): string => "Write file";

export const workflow__written_files = (): string => "Files saved during this run. Downloads capture their contents when first opened.";

export const AppSidebar__new_studio_session = (): string => '新建会话';

export const AudioDrama__acting_direction = (): string => '表演指导';

export const AudioDrama__add = (): string => '添加';

export const AudioDrama__add_line = (): string => '添加台词';

export const AudioDrama__calmly = (): string => '平静地';

export const AudioDrama__cast = (): string => '角色';

export const AudioDrama__character = (): string => '角色';

export const AudioDrama__character_number = ({ number }: { number: number }): string => `角色 ${number}`;

export const AudioDrama__cheerfully = (): string => '愉快地';

export const AudioDrama__choose_a_new_voice = (): string => '重新选择声音';

export const AudioDrama__choose_automatically = (): string => '自动选择';

export const AudioDrama__choose_matching_model = (): string => '为整个剧本选择 Drama 3，或为单句台词选择语音合成模型。';

export const AudioDrama__choose_voices_for = ({ names }: { names: string }): string => `请为 ${names} 选择已保存的声音。`;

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

export const AudioDrama__preparing_voice = (): string => '正在准备声音…';

export const AudioDrama__preview_voice = (): string => '试听声音';

export const AudioDrama__regenerate = (): string => '重新生成';

export const AudioDrama__save_a_voice_first = (): string => '请在“音频生成”中保存声音，然后将其分配给角色。';

export const AudioDrama__save_audio = (): string => '保存音频';

export const AudioDrama__script = (): string => '剧本';

export const AudioDrama__script_voice = (): string => '本剧本的声音';

export const AudioDrama__seconds = ({ seconds }: { seconds: string }): string => `${seconds} 秒`;

export const AudioDrama__select_a_speech_model = (): string => '请选择支持的语音模型。';

export const AudioDrama__select_voice = (): string => '选择声音';

export const AudioDrama__slowly = (): string => '缓慢地';

export const AudioDrama__stop_preview = (): string => '停止试听';

export const AudioDrama__surprised = (): string => '惊讶地';

export const AudioDrama__timeline = (): string => '时间轴';

export const AudioDrama__use_a_line_or_sample = (): string => '使用合适的台词作为参考音频。若没有合适的台词，则用例句单独生成样本。';

export const AudioDrama__use_this_voice = (): string => '将这句台词的声音设为角色声音';

export const AudioDrama__voice_for = ({ name }: { name: string }): string => `${name}的声音`;

export const AudioDrama__whisper = (): string => '低声耳语';

export const AudioDrama__whole_script = (): string => '整段生成';

export const AudioTarget__compute_with = (): string => '运行设备';

export const AudioTarget__connect_in_rpc_settings = (): string => '请在 Naidan RPC 设置中连接所选设备。';

export const AudioTarget__connection_unavailable = (): string => 'Naidan RPC 连接不可用';

export const AudioTarget__could_not_check_permissions = (): string => '无法确认所选设备上的权限。请刷新模型列表后重试。';

export const AudioTarget__could_not_load_models = (): string => '无法加载模型列表。请检查连接和权限，然后刷新。';

export const AudioTarget__input_sent_to_selected_device = (): string => '开始后，输入内容将发送到所选设备。';

export const AudioTarget__loading_models = (): string => '正在加载模型列表…';

export const AudioTarget__local_audio_unavailable_in_portable_html = (): string => '便携 HTML 版无法在此设备上处理音频。请使用 Naidan RPC 或打开托管版。';

export const AudioTarget__no_models_available = (): string => '所选设备上没有可用于此任务的模型。';

export const AudioTarget__not_allowed_on_selected_device = (): string => '所选设备不允许执行此任务。请检查该设备上的 Naidan RPC 权限，然后刷新模型列表。';

export const AudioTarget__refresh_models = (): string => '刷新模型列表';

export const AudioTarget__this_device = (): string => '此设备';

export const DramaScriptDialog__actor_voice = ({ name, voice }: { name: string; voice: string }): string => `${name}（${voice}）`;

export const DramaScriptDialog__apply_to_script = (): string => '应用到剧本';

export const DramaScriptDialog__applying_replaces_takes = (): string => '应用更改后会清除已生成的音频。如需保留，请选择“作为新剧本打开”。';

export const DramaScriptDialog__bulk_edit = (): string => '批量编辑';

export const DramaScriptDialog__close = (): string => '关闭';

export const DramaScriptDialog__copied = (): string => '已复制';

export const DramaScriptDialog__copy = (): string => '复制';

export const DramaScriptDialog__copy_manually = (): string => '请手动复制所选剧本。';

export const DramaScriptDialog__edit_entire_script = (): string => '编辑完整剧本';

export const DramaScriptDialog__edit_raw_drama_3 = (): string => '编辑 Drama 3 原文';

export const DramaScriptDialog__edit_script_formats = (): string => '编辑 JSONL、JSON、YAML 或 Drama 3 原文';

export const DramaScriptDialog__example_line = (): string => '{"speaker":"米娜","text":"听得见吗？","instructions":"轻声说","pause":0.5}';

export const DramaScriptDialog__generate_per_line = (): string => '逐句生成';

export const DramaScriptDialog__generate_together = (): string => '一起生成';

export const DramaScriptDialog__keep_cues_in_speaker_lines = (): string => '用说话人标签分隔台词。表演提示将保留在正文中。';

export const DramaScriptDialog__line_count = ({ count }: { count: number }): string => `${count} 句台词`;

export const DramaScriptDialog__open_as_new_script = (): string => '作为新剧本打开';

export const DramaScriptDialog__script_data = (): string => '剧本数据';

export const DramaScriptDialog__script_formats = (): string => 'JSONL、JSON、YAML 或 Drama 3 原文';

export const DramaScriptDialog__speaker_and_text_help = (): string => (
  '用 speaker 指定角色，用 text 指定台词。同名的台词会分配给同一角色。用 instructions 指定表演要求，用 pause 指定每句台词后的停顿秒数。'
);

export const DramaScriptDialog__speaker_number = ({ name, number }: { name: string; number: number }): string => (
  `${name}（说话人 ${number}）`
);

export const ExportOptions__check_subtitle_times = (): string => '请检查每条字幕的开始和结束时间。';

export const ExportOptions__could_not_export_file = (): string => '无法导出文件。';

export const ExportOptions__export = (): string => '导出';

export const ExportOptions__file_name = (): string => '文件名';

export const ExportOptions__plain_text = (): string => '纯文本';

export const LlamaCppBrowserGenerationPreferences__disabled = (): string => "停用";

export const LlamaCppBrowserGenerationPreferences__image_input = (): string => "图像输入";

export const LlamaCppBrowserGenerationPreferences__inherit = ({ value }: { value: string | undefined }): string => value === undefined ? "继承" : "继承：" + value;

export const LlamaCppBrowserGenerationPreferences__mtp_support_is_pending = (): string => "聊天中的 MTP 支持正在准备中。此设置会保存。";

export const LlamaCppBrowserGenerationPreferences__multi_token_prediction = (): string => "多令牌预测（MTP）";

export const LlamaCppBrowserGenerationPreferences__when_available = (): string => "可用时使用";

export const LlamaCppBrowserGlobalGenerationPreferences__could_not_save = (): string => "无法保存这些偏好设置。";

export const MediaSessions__delete_session = (): string => '删除会话';

export const MediaSessions__delete_session_and_its_contents = ({ name }: { name: string }): string => `要删除“${name}”及其内容吗？此操作无法撤销。`;

export const MediaSessions__sessions = (): string => '会话';

export const MediaSource__change = (): string => '更换';

export const MediaSource__choose_file = (): string => '选择文件';

export const MediaSource__drop_an_audio_file = (): string => '拖放音频文件';

export const MediaSource__drop_an_audio_or_video_file = (): string => "拖放音频或视频文件";

export const MediaSource__drop_here = (): string => '拖放到此处';

export const NaidanRpcTab__audio_enhancement = (): string => '音频增强';

export const NaidanRpcTab__speech_recognition = (): string => '语音识别';

export const NaidanRpcTab__speech_synthesis = (): string => '语音合成';

export const NaidanRpcTab__voice_conversation = (): string => '语音对话';

export const Narration__add = (): string => '添加';

export const Narration__add_reference_audio_or_gguf = (): string => '添加参考音频或声音 GGUF';

export const Narration__advanced_settings = (): string => '高级设置';

export const Narration__audio_generation = (): string => '音频生成';

export const Narration__built_in_voice = (): string => '模型内置声音';

export const Narration__character_count = ({ count }: { count: number }): string => String(count) + ' 个字符';

export const Narration__choose_a_reference_file = (): string => '请选择参考文件。';

export const Narration__choose_reference_file_again = (): string => '请重新选择参考文件以生成音频。';

export const Narration__clear_text = (): string => '清空文本';

export const Narration__create_a_new_voice = (): string => '创建新声音';

export const Narration__download_and_generate = (): string => '下载并生成';

export const Narration__downloading_model = (): string => '正在下载模型';
