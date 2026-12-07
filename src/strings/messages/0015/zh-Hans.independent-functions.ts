export const audioGeneration__copy_text = (): string => "复制文本";

export const audioGeneration__cpu_audio = (): string => "CPU (conservative starting point)";

export const audioGeneration__decoding_audio = (): string => "正在解码生成的音频…";

export const audioGeneration__delete_all_audio = (): string => "删除所有音频";

export const audioGeneration__delete_all_references = (): string => "Delete all references";

export const audioGeneration__delete_audio = (): string => "删除此音频";

export const audioGeneration__delete_reference = (): string => "Delete reference audio";

export const audioGeneration__deselect_all_references = (): string => "Use no reference audio";

export const audioGeneration__discard_recording = (): string => "Discard recording";

export const audioGeneration__drop_reference_audio = (): string => "Drop audio files here, or choose files";

export const audioGeneration__empty_audio = (): string => "The model produced no audio samples. Check the model pair and try a short sentence with a different seed.";

export const audioGeneration__finish_and_keep_audio = (): string => "Finish generation and keep audio";

export const audioGeneration__finish_audio_help = (): string => "Finish generation and keep audio ends further steps. Cancel and discard drops audio not yet captured. Audio already added to history remains.";

export const audioGeneration__finished_early = (): string => "Finished early at your request. This audio may end in the middle of a word.";

export const audioGeneration__finishing_current_step = (): string => "Finishing the current step, then converting the audio…";

export const audioGeneration__generate_audio = (): string => "Generate audio";

export const audioGeneration__generated_audio = (): string => "Generated audio";

export const audioGeneration__generation_failed = (): string => "Audio generation failed. Report the code below and the [llama-cpp-browser] console diagnostics. GPU failures may require selecting CPU and trying again.";

export const audioGeneration__generation_settings = (): string => "生成时的设置";

export const audioGeneration__generation_stopped = (): string => "Generation stopped. No partial audio was published.";

export const audioGeneration__history_memory_usage = ({ count, mebibytes }: { count: number, mebibytes: string }): string => `${count} 条结果 · 音频数据 ${mebibytes} MiB（播放器另占内存）`;

export const audioGeneration__input_placeholder = (): string => "Enter a short sentence for the first test.";

export const audioGeneration__input_text = (): string => "Text to speak";

export const audioGeneration__integer_range = ({ minimum, maximum }: { minimum: number; maximum: number }): string => `请输入${minimum}至${maximum}之间的整数。`;

export const audioGeneration__introduction = (): string => "语音在浏览器内离线生成。输入的文本和参考音频不会发送到服务器。";

export const audioGeneration__invalid_reference = (): string => "The reference could not be decoded, is not audio, or exceeds 30 seconds. Use a short WAV, MP3 or FLAC recording.";

export const audioGeneration__invalid_text = (): string => "请输入1至8192个字符，不能只有空白，也不能含空字符。";

export const audioGeneration__invalid_top_p = (): string => "请输入大于0且不超过1的数值。";

export const audioGeneration__language = (): string => "Language";

export const audioGeneration__language_help = (): string => "如果支持，初始语言会与应用的显示语言一致。请明确选择朗读语言。Qwen 的模型默认语言是英语，并非自动检测。Pocket 使用模型训练时的语言，不受此设置影响。";

export const audioGeneration__limit_reached = (): string => "Stopped at the configured step or context limit. This audio may end before the text is complete. Increase the limit or shorten the text before trying again.";

export const audioGeneration__manage_models_and_runtime = (): string => "Models and runtime";

export const audioGeneration__maximum_steps = (): string => "Maximum generation steps";

export const audioGeneration__microphone_permission_denied = (): string => "Microphone permission was denied. Check your browser’s microphone permission or add an audio file.";

export const audioGeneration__microphone_unavailable = (): string => "The microphone could not be opened. Check the device and whether another application is using it.";

export const audioGeneration__model_default = (): string => "Model default";

export const audioGeneration__model_detection_help = (): string => "通过本地模型及其选定音频辅助模型的元数据筛选候选项。这不保证兼容性或音质。检查不会为推理加载模型，也不会下载模型。";

export const audioGeneration__model_setup_help = (): string => "Import a matching backbone GGUF and audio mmproj together as one model folder, or download the pair with the repository browser below. Keep only one backbone (or its shards) and one matching mmproj in the folder. Chat model suggestions are not shown here.";

export const audioGeneration__model_support_help = (): string => "Supported native pipelines: Qwen3-TTS Base and Pocket TTS. CustomVoice and VoiceDesign are not supported by this screen. Compatibility is checked after loading, not guessed from filenames. Runtime profile settings are shared with browser chat inference.";

export const audioGeneration__models_for_audio_generation = (): string => "适用于语音生成";

export const audioGeneration__native_diagnostics = (): string => "Detailed native diagnostics in the console";

export const audioGeneration__no_audio_models_detected = (): string => "未检测到音频生成候选模型。";

export const audioGeneration__no_reference_selected = (): string => "No reference is selected. Models requiring reference audio still need a selection.";

export const audioGeneration__not_detected_as_audio = (): string => "未识别为音频生成模型";

export const audioGeneration__number_range = ({ minimum, maximum }: { minimum: number; maximum: number }): string => `请输入${minimum}至${maximum}之间的数值。`;

export const audioGeneration__output_lifetime = (): string => "此页面打开期间，已完成的音频和设置会保留在内存中，包括下一次生成期间。可逐条或全部删除以释放它们。不会自动保存，请在离开或刷新页面前保存需要的 WAV。不会自动播放。";

export const audioGeneration__preparing_model = (): string => "正在准备模型…";

export const audioGeneration__preparing_recording = (): string => "Preparing recorded audio…";

export const audioGeneration__preparing_references = (): string => "Preparing selected reference audio…";

export const audioGeneration__preview_help = (): string => "Adds audio so far to history without ending generation. Qwen waits for a completed waveform block; short requests may finish before a preview is available. No automatic playback.";

export const audioGeneration__preview_pending = (): string => "Waiting for a safe audio boundary. Generation will continue.";

export const audioGeneration__preview_result = (): string => "Intermediate audio. Generation continued after this snapshot.";

export const audioGeneration__processor_help = (): string => "此设置仅控制音频辅助模型，主模型仍遵循共享运行配置。跟随配置时可使用WebGPU，但部分运算仍可能在CPU上执行。强制CPU可能更慢，可用于比较和排查。";

export const audioGeneration__random_seed = (): string => "随机（未记录实际值）";

export const audioGeneration__record_reference = (): string => "Record with microphone";

export const audioGeneration__recorded_settings_help = (): string => "这里记录的是生成开始时请求的设置。实际分配的上下文和自动选择的配置可能不同。历史记录不保留参考音频，也无法据此还原随机种子的实际值。";

export const audioGeneration__recording_audio = (): string => "Recording";

export const audioGeneration__recording_failed = (): string => "Recording failed. The microphone was released; try again or add an audio file.";

export const audioGeneration__recording_help = (): string => "Recording starts only after you press Record and allow microphone access. It stops automatically at about 30 seconds. No recording is sent to a server.";

export const audioGeneration__recording_limited_to_thirty_seconds = (): string => "The recording exceeded 30 seconds before capture stopped; only the first 30 seconds were added.";

export const audioGeneration__recording_unavailable = (): string => "Microphone recording or browser audio decoding is unavailable here. Use a supported browser on HTTPS or localhost, or add a WAV, MP3 or FLAC file.";

export const audioGeneration__reference_collection_help = (): string => "References stay in this page’s memory only. The newest file is selected; check others to join them in displayed order (not simultaneous mixing, 30 seconds total). Prefer recordings of the same speaker. Adding speakers does not guarantee a useful blended voice.";

export const audioGeneration__reference_decode_failed = (): string => "This browser could not decode the audio. Use WAV, MP3 or FLAC; a single file in these formats can also use native decoding.";

export const audioGeneration__reference_empty = (): string => "The audio is empty. Choose another file or record again.";

export const audioGeneration__reference_help = (): string => "Qwen Base 可不提供参考音频，Pocket 则必须提供。每个文件不得超过 16 MiB，所选音频总时长不得超过 30 秒。单个 WAV、MP3 或 FLAC 文件可直接使用；其他格式及多个音频的拼接需要浏览器解码支持。请仅使用您有权使用的声音。";

export const audioGeneration__reference_library_full = (): string => "Reference memory is full (up to 32 files / 64 MiB). Delete unused references before adding more.";

export const audioGeneration__reference_required = (): string => "Pocket requires a reference voice. Choose an audio file and try again.";

export const audioGeneration__reference_too_large = (): string => "Each input file or recording must be no larger than 16 MiB.";

export const audioGeneration__reference_too_long = (): string => "Selected reference audio exceeds 30 seconds in total. Deselect clips or use shorter files. Nothing was trimmed automatically.";

export const audioGeneration__reference_usage_notes = (): string => "关于参考音频的选择与拼接";

export const audioGeneration__reference_voice = (): string => "Reference voice";

export const audioGeneration__reinitialize_runtime = (): string => "重新初始化运行环境";

export const audioGeneration__reinitialize_runtime_help = (): string => "发生运行错误后，无需刷新页面即可重新初始化。已保存的模型、文本和音频记录会保留，不会中断其他正在运行的任务。";

export const audioGeneration__reinitializing_runtime = (): string => "正在重新初始化运行环境…";

export const audioGeneration__requested_profile = (): string => "请求的运行配置";

export const audioGeneration__requesting_microphone = (): string => "Waiting for microphone permission…";

export const audioGeneration__runtime_audio = (): string => "Use selected runtime profile (experimental)";

export const audioGeneration__runtime_settings = (): string => "运行环境设置";

export const audioGeneration__runtime_unavailable = (): string => "Open Models and runtime to select an available runtime and import a matching model pair.";

export const audioGeneration__sampling_help = (): string => "Token sampling controls apply to Qwen’s backbone. Top K, top P and seed also pass to the native audio helper. Pocket ignores token sampling and uses its native defaults. Temperature 0 does not guarantee deterministic audio. Step counts are not a predicted completion percentage or a fixed duration.";

export const audioGeneration__save_wav = (): string => "Save WAV";

export const audioGeneration__seed = (): string => "Seed (4294967295 = random)";

export const audioGeneration__selected_references = (): string => "Selected references";

export const audioGeneration__settings = (): string => "设置";

export const audioGeneration__show_all_llama_cpp_browser_models = (): string => "显示为浏览器内的 llama.cpp 保存的所有模型";

export const audioGeneration__show_all_models = (): string => "从所有模型中选择";

export const audioGeneration__step_limit_help = (): string => "步数限制是安全上限，而不是目标时长。模型完成后会提前停止。提高上限可生成更长的语音，但模型不停止时等待时间也可能增加。";

export const audioGeneration__steps_completed = ({ completed, maximum }: { completed: number; maximum: number }): string => `${completed} / ${maximum} steps (limit)`;

export const audioGeneration__stop_and_use_recording = (): string => "Stop and use recording";

export const audioGeneration__stop_generation = (): string => "Stop";

export const audioGeneration__stopping = (): string => "Stopping and releasing the model…";

export const audioGeneration__text_copied = (): string => "已复制文本";

export const audioGeneration__unsupported_model = (): string => "This model pair does not expose a supported audio-generation pipeline. Choose matching Qwen3-TTS Base or Pocket files, not a chat model or vision projector.";

export const audioGeneration__waiting = (): string => "Waiting for the inference lane…";

export const binaryObjects__binary_objects = (): string => '二进制对象';

export const binaryObjects__close_with_escape = (): string => '关闭 (Esc)';

export const binaryObjects__copy_name = (): string => '复制名称';

export const binaryObjects__date = (): string => '日期';

export const binaryObjects__delete = (): string => '删除';

export const binaryObjects__download = (): string => '下载';

export const binaryObjects__file_type_cannot_be_previewed = (): string => '无法直接预览此文件类型。';

export const binaryObjects__loading = (): string => '正在加载...';

export const binaryObjects__loading_more = (): string => '正在加载更多...（点击可手动加载）';

export const binaryObjects__loading_objects = (): string => '正在加载对象...';

export const binaryObjects__manage_persisted_files = (): string => '管理和浏览持久化文件';

export const binaryObjects__name = (): string => '名称';

export const binaryObjects__no_objects_found = (): string => '未找到对象';

export const binaryObjects__preview_unavailable = (): string => '无法预览';

export const binaryObjects__reset_zoom = (): string => '重置缩放';

export const binaryObjects__search_by_name_id_or_type = (): string => '按名称、ID 或类型搜索...';

export const binaryObjects__size = (): string => '大小';

export const binaryObjects__unnamed = (): string => '未命名';

export const binaryObjects__zoom_in = (): string => '放大';

export const binaryObjects__zoom_out = (): string => '缩小';

export const blockMarkdown__allow_all_external_images_in_this_session = (): string => '允许此会话中的所有外部图片';

export const blockMarkdown__code = (): string => '代码';

export const blockMarkdown__copied = (): string => '已复制';

export const blockMarkdown__copy_code = (): string => '复制代码';

export const blockMarkdown__copy_source = (): string => '复制源文本';

export const blockMarkdown__external_image = (): string => '外部图片';

export const blockMarkdown__failed_to_embed_metadata_in_image = (): string => '无法将元数据嵌入图像。';

export const blockMarkdown__failed_to_load_image = (): string => '无法加载图片';

export const blockMarkdown__failed_to_render_mermaid_diagram = (): string => '无法渲染 Mermaid 图表';

export const blockMarkdown__image_not_found_in_storage = (): string => '存储中未找到图片';

export const blockMarkdown__invalid_image_block_data = (): string => '图片块数据无效';

export const blockMarkdown__preview = (): string => '预览';

export const blockMarkdown__split_view = (): string => '拆分视图';

export const blockMarkdown__toggle_line_wrap = (): string => '切换自动换行';

export const blockMarkdown__unknown_token_type = ({ tokenType }: { tokenType: string }): string => `未知 token 类型：${tokenType}`;

export const chatApproval__allow_action = ({ actionLabel }: { actionLabel: string }): string => (
  `允许“${actionLabel}”？`
);

export const chatApproval__allow_for_this_chat = (): string => '对此聊天允许';

export const chatApproval__allow_globally = (): string => '全局允许';

export const chatApproval__allow_once = (): string => '仅允许一次';

export const chatApproval__deny = (): string => '拒绝';

export const chatApproval__get_wikipedia_page = (): string => '获取维基百科页面';

export const chatApproval__keyword_label = (): string => '关键词：';

export const chatApproval__page_id_label = (): string => '页面 ID：';

export const chatApproval__search_wikipedia = (): string => '搜索维基百科';

export const chatGenerationFlow__attachments_cannot_be_saved = (): string => '无法保存附件';

export const chatGenerationFlow__cancel = (): string => '取消';

export const chatGenerationFlow__continue_anyway = (): string => '仍然继续';

export const chatGenerationFlow__generation_failed_in_chat = ({ chatTitle }: { chatTitle: string }): string => `在“${chatTitle}”中生成失败`;

export const chatGenerationFlow__local_storage_attachments_are_only_available_during_this_session = (): string => '你正在使用本地存储，其上限为 5MB。附件在本次会话期间可用，但不会保存到历史记录。请在设置中切换到 OPFS 存储以启用永久保存。';

export const chatGenerationFlow__no_image_generation_model_was_found = (): string => '未找到图像生成模型（以 x/z-image-turbo: 开头）。';

export const chatGenerationFlow__view = (): string => '查看';

export const chatHistoryFlow__fork_of_chat = ({ chatTitle }: { chatTitle: string }): string => `${chatTitle} 的分支`;

export const chatModelFetch__failed_to_fetch_models_for_resolution = (): string => '无法获取用于解析的模型';

export const contextCompact__aborted = (): string => '已中止。';

export const contextCompact__applying_compact_branch = (): string => '正在应用压缩分支。';

export const contextCompact__balanced = (): string => '平衡';

export const contextCompact__building_compact_request = (): string => '正在构建压缩请求。';

export const contextCompact__cancel = (): string => '取消';

export const contextCompact__compact = (): string => '压缩';

export const contextCompact__compact_context = (): string => '压缩上下文';

export const contextCompact__compact_now = (): string => '立即压缩';

export const contextCompact__compact_prompt = (): string => '压缩提示词';

export const contextCompact__compacting_context = (): string => '正在压缩上下文';

export const contextCompact__compacting_context_failed = (): string => '压缩上下文失败';

export const contextCompact__compacting_will_condense_messages_into_a_single_summary = ({ count }: { count: number }): string => (
  `压缩会将前 ${count} 条消息浓缩为一份摘要，从而减少 token 使用量，同时保留核心上下文。`
);

export const contextCompact__complete = (): string => '完成。';

export const contextCompact__deep = (): string => '深度';

export const contextCompact__editable_prompt = (): string => '可编辑提示词';

export const contextCompact__generating_compact_context_with_characters_received = ({ outputChars }: { outputChars: number }): string => (
  `正在生成压缩上下文，已收到 ${outputChars} 个字符。`
);

export const contextCompact__memory_reconfiguration = (): string => '记忆重新配置';

export const contextCompact__messages_to_keep = (): string => '要保留的消息数';

export const contextCompact__more_context = (): string => '更多上下文';

export const contextCompact__more_history = (): string => '更多历史记录';

export const contextCompact__preparing_messages_and_keeping_recent_messages = ({ compactedMessageCount, suffixMessageCount }: { compactedMessageCount: number; suffixMessageCount: number }): string => (
  `正在准备 ${compactedMessageCount} 条消息，并保留最近的 ${suffixMessageCount} 条。`
);

export const contextCompact__requires_a_configured_model_and_endpoint = (): string => '压缩上下文需要已配置的模型和端点。';

export const contextCompact__response_was_empty = (): string => '压缩上下文响应为空。';

export const contextCompact__to_compact = ({ count }: { count: number }): string => `${count} 条待压缩`;

export const contextCompact__to_keep = ({ count }: { count: number }): string => `${count} 条待保留`;

export const contextCompact__waiting_for_the_model = (): string => '正在等待模型。';

export const dataDeletion__advanced_mode = (): string => '高级模式';

export const dataDeletion__checked_selectors_matching_entries = (): string => '显示与已勾选选择器匹配的条目。';

export const dataDeletion__choose_a_preset_or_select_items_individually = (): string => '使用预设或逐项选择，然后在删除前查看预览。';

export const dataDeletion__clear_all_selections = (): string => '取消所有选择';

export const dataDeletion__delete_application_data = (): string => '删除应用数据';

export const dataDeletion__delete_data_matched_by_selected_selectors = ({ selectedCount, storageType }: { selectedCount: number; storageType: string }): string => (
  `这将删除此来源中与所选 ${selectedCount} 个选择器匹配的数据。当前存储提供程序：${storageType}。`
);

export const dataDeletion__delete_selected_data = (): string => '删除所选数据';

export const dataDeletion__delete_selected_data_and_reload = (): string => '删除所选数据并重新加载';

export const dataDeletion__delete_selected_data_question = (): string => '删除所选数据？';

export const dataDeletion__deletion_preview = (): string => '删除预览';

export const dataDeletion__developer_focused_deletion_controls_for_naidan_storage_selectors = (): string => '面向开发者的 Naidan 存储选择器删除控制。';

export const dataDeletion__factory_reset = (): string => '恢复出厂设置';

export const dataDeletion__no_matching_entries = (): string => '没有匹配的条目。';

export const dataDeletion__not_available_in_this_runtime = (): string => '此运行时不可用';

export const dataDeletion__preview_entries = (): string => '预览条目';

export const dataDeletion__scanning_storage = (): string => '正在扫描存储...';

export const dataDeletion__select_all = (): string => '全选';

export const dataDeletion__select_at_least_one_deletion_selector = (): string => '请至少选择一个删除选择器。';

export const dataDeletion__select_factory_reset_items = (): string => '选择恢复出厂设置的项目';

export const dataDeletion__selection_presets = (): string => '选择预设';

export const endpointTypeDescription__connect_to_an_ollama_server = (): string => '连接到 Ollama 服务器';

export const endpointTypeDescription__connect_to_an_openai_compatible_api = (): string => '连接到 OpenAI 兼容 API';

export const endpointTypeDescription__run_gguf_models_in_this_browser = (): string => '在此浏览器中运行 GGUF 模型';

export const endpointTypeDescription__run_onnx_models_in_this_browser = (): string => '在此浏览器中运行 ONNX 模型';

export const endpointTypeDescription__use_models_built_into_your_browser = (): string => '使用浏览器内置模型';

export const endpointTypeDescription__use_models_from_a_registered_connection = (): string => '使用已注册连接中的模型';

export const fileExplorer__add = (): string => '添加';
