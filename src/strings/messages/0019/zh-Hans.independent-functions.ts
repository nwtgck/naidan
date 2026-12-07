export const liveConversation__model_finished_before_all_input = (): string => "尚未发送全部计划输入，模型就已结束对话。";

export const liveConversation__model_inventory_failed = (): string => 'Could not find the selected model. Refresh the model list or choose another model.';

export const liveConversation__model_load_estimate_uses_stage_weights = (): string => "根据模型准备和加载阶段估算的进度。";

export const liveConversation__model_loaded = (): string => 'Model loaded';

export const liveConversation__model_loading_time = (): string => "模型加载（最近一次）";

export const liveConversation__model_preference_failed = (): string => 'Could not save the model selection. You can still use it for this conversation.';

export const liveConversation__model_read_bytes = ({ loaded, total }: { loaded: string, total: string }): string => `已读取 ${loaded} / ${total} MiB`;

export const liveConversation__model_setup = (): string => 'Choose a model and its companion file together. These conversations require a WebGPU JSPI runtime.';

export const liveConversation__mute_microphone = (): string => "将麦克风静音";

export const liveConversation__mute_playback = (): string => 'Mute playback (still generates audio)';

export const liveConversation__new_conversation = (): string => 'New conversation';

export const liveConversation__new_conversation_confirmation = (): string => "要开始新对话吗？当前对话、草稿、待发送消息、保留的音频以及调查工具的输入和结果都将被清除。已加载的模型会保留在内存中。要切换模型，请另行加载所选模型。浏览器 Shell 写入的文件不会被删除。";

export const liveConversation__no_folder = (): string => 'Choose an existing folder';

export const liveConversation__no_text_recognized = (): string => "未识别出文本。请回听输入音频，并尝试其他模型。";

export const liveConversation__open_transcription_tools = (): string => "打开转写工具";

export const liveConversation__output_audio_cannot_keep_up = (): string => "回复音频未能及时播放，对话已停止。请重新开始。";

export const liveConversation__output_audio_length = (): string => "输出音频时长";

export const liveConversation__output_channels = (): string => 'Generate for the next response';

export const liveConversation__output_lateness_includes_input_and_queue = (): string => "不包含初始帧，计测从对应输入的计划发送时刻到收到输出的时间。它包括输入发送延迟、处理队列和接收耗时，并非对语音作出回复所需的时间。";

export const liveConversation__overall_model_load_estimate = (): string => "总体估算";

export const liveConversation__partial_audio = (): string => 'Partial audio from an interrupted turn';

export const liveConversation__partial_conversation_audio = (): string => '此音频可能仅包含部分对话。';

export const liveConversation__partial_generation_saved = (): string => "此结果包含取消或发生错误之前生成的音频。";

export const liveConversation__partial_microphone_recording = (): string => "录音可能不完整。请回听音频进行检查。";

export const liveConversation__peak_volume_help = (): string => "对整段音频应用同一个倍率，使整体峰值达到 80%。倍率在整个过程中保持不变，静音保持原样。";

export const liveConversation__pending_failed = (): string => 'The message could not be sent. Review it and retry, or remove it from the queue.';

export const liveConversation__pending_input_audio = (): string => "待处理输入";

export const liveConversation__pending_limit = (): string => 'You can queue up to 8 messages. Your draft has been kept.';

export const liveConversation__pending_messages = (): string => 'Send after the response';

export const liveConversation__playback_muted = (): string => "播放已静音";

export const liveConversation__playing = (): string => 'Playing response';

export const liveConversation__prepare_next_message = (): string => 'You can prepare the next message while the model responds. Send queues it; the microphone interrupts.';

export const liveConversation__preparing_audio = (): string => 'Preparing audio…';

export const liveConversation__preparing_model = (): string => "正在准备模型…";

export const liveConversation__preparing_output_audio = (): string => "正在准备输出音频…";

export const liveConversation__preparing_runtime = (): string => "正在准备运行环境…";

export const liveConversation__preview_image = ({ name }: { name: string }): string => `Preview image: ${name}`;

export const liveConversation__processing_after_input = (): string => "输入发送后的处理时间";

export const liveConversation__processing_remaining_input = (): string => "正在处理剩余输入…";

export const liveConversation__random_seed = (): string => "随机种子";

export const liveConversation__reading_model_file = (): string => "正在读取模型文件…";

export const liveConversation__ready = (): string => 'Ready for your next turn';

export const liveConversation__ready_for_continuous_conversation = (): string => "模型已就绪。请使用下方按钮开始对话。";

export const liveConversation__ready_to_talk = (): string => 'Ready. Talk, type a message, or add an image or audio file.';

export const liveConversation__real_time_input_pacing_help = (): string => "按原音频的节奏发送，等待时间计入执行时间。不会录制麦克风或实时播放音频。";

export const liveConversation__real_time_pace = (): string => "实时节奏";

export const liveConversation__recognition_language = (): string => "音频语言";

export const liveConversation__recorded_audio = (): string => 'Recorded audio';

export const liveConversation__recorded_microphone_audio = (): string => "已录制的音频";

export const liveConversation__recording = (): string => 'Recording — press finish to send';

export const liveConversation__recording_limit_reached = (): string => "录音已达到 3 分钟上限，已停止录制。";

export const liveConversation__refresh_folders = (): string => 'Refresh folders';

export const liveConversation__release_model = (): string => 'Release model';

export const liveConversation__release_model_confirmation = (): string => 'Release the model from memory? Any active response and queued messages will stop. Starting again will reload the model. Downloaded model files and browser shell files will remain.';

export const liveConversation__release_to_change_session_setup = (): string => 'To change the instructions or folder permissions, release the model and start again.';

export const liveConversation__releasing_model = (): string => 'Releasing model…';

export const liveConversation__remaining_conditions_not_run = ({ count }: { count: number }): string => `剩余 ${count} 个条件未运行。`;

export const liveConversation__remove = (): string => 'Remove';

export const liveConversation__remove_audio_to_talk = (): string => 'Remove the attached audio file before using the microphone';

export const liveConversation__responding = (): string => 'Generating a response…';

export const liveConversation__response_condition_progress = ({ completed, total }: { completed: number, total: number }): string => `已处理 ${total} 个条件中的 ${completed} 个`;

export const liveConversation__response_microphone_recording_help = (): string => "无需先加载模型即可录音，最长 3 分钟。停止后，选择“生成回复”将录音发送给模型。这与实时对话不同。";

export const liveConversation__retained_conversation_audio = (): string => '保留的对话音频';

export const liveConversation__retained_conversation_audio_help = (): string => '请先结束对话，再重播音频。输入音频是已被接受、等待发送给模型的 PCM，并不代表模型已处理所有采样。停止或出错后，其中可能包含仍在排队或尚未完成处理的输入。回复音频是播放前的模型输出。';

export const liveConversation__retry_pending = (): string => 'Retry';

export const liveConversation__run_total = (): string => "含输入准备的总运行时间";

export const liveConversation__runtime_loading_bytes = ({ fetched, loaded, total }: { fetched: string, loaded: string, total: string }): string => `已获取 ${fetched} MiB · Wasm ${loaded} / ${total} MiB`;

export const liveConversation__save_input_audio_wav = (): string => '保存输入 WAV';

export const liveConversation__save_investigation_zip = (): string => "保存 ZIP";

export const liveConversation__save_recorded_audio = (): string => "将录音保存为 WAV";

export const liveConversation__save_response_wav = (): string => "将回复保存为 WAV";

export const liveConversation__save_submitted_input_wav = (): string => "将已提交的输入保存为 WAV";

export const liveConversation__send = (): string => 'Send';

export const liveConversation__send_after_response = (): string => 'Send after the response';

export const liveConversation__sending_input_audio = (): string => "正在发送输入音频…";

export const liveConversation__session_ended = (): string => "对话已结束";

export const liveConversation__session_setup = (): string => 'Session setup';

export const liveConversation__set_volume_multiplier = (): string => "设置倍率";

export const liveConversation__setting_unknown = (): string => "未获取";

export const liveConversation__shell_in_browser = (): string => 'Shell in browser';

export const liveConversation__speech_cpp_in_browser = (): string => "浏览器内的 speech.cpp";

export const liveConversation__speech_model_setup = (): string => "请选择一个 Haru 对话 GGUF 模型文件。加载后即可开始连续语音对话。";

export const liveConversation__speech_requires_hosted_version = (): string => "语音对话需要使用托管版。";

export const liveConversation__speech_runtime_unavailable = (): string => "此环境无法使用语音对话。";

export const liveConversation__speech_sdk_not_available = (): string => "此版本尚未包含语音对话运行环境。";

export const liveConversation__start_continuous_conversation = (): string => "开始对话";

export const liveConversation__start_microphone_recording = (): string => "开始录音";

export const liveConversation__start_recording = (): string => 'Start recording';

export const liveConversation__start_session = (): string => 'Start session';

export const liveConversation__starting_dialogue = (): string => "正在启动对话…";

export const liveConversation__stop_and_send = (): string => 'Finish speaking and send';

export const liveConversation__stop_continuous_conversation = (): string => "停止对话";

export const liveConversation__stop_microphone_recording = (): string => "停止录音";

export const liveConversation__stop_response = (): string => 'Interrupt';

export const liveConversation__stopping = (): string => 'Stopping safely…';

export const liveConversation__submitted_input_audio = (): string => "已接受的输入音频";

export const liveConversation__talk = (): string => 'Talk';

export const liveConversation__text_input = (): string => 'Text input';

export const liveConversation__text_to_speech = (): string => "文本 → 语音";

export const liveConversation__text_to_speech_unavailable = (): string => "此模型尚不支持文本转语音调查。";

export const liveConversation__time_to_first_output = (): string => "从生成开始到首个输出";

export const liveConversation__timings = (): string => "耗时测量";

export const liveConversation__transcribe_again = (): string => "重新转写";

export const liveConversation__transcribe_audio_file = (): string => "转写音频";

export const liveConversation__transcribe_audio_file_help = (): string => "使用已加载的模型转写音频文件或麦克风录音，并查看转写结果及处理时间。";

export const liveConversation__transcribe_file = (): string => "转写";

export const liveConversation__transcribe_my_audio = (): string => 'Transcribe my audio on this turn';

export const liveConversation__transcribing = (): string => 'Transcribing with the same model…';

export const liveConversation__transcribing_audio_file = (): string => "正在转写…";

export const liveConversation__transcript = (): string => 'Input transcript';

export const liveConversation__transcription_cancelled = (): string => "转写已取消。";

export const liveConversation__transcription_copied = (): string => "已复制";

export const liveConversation__transcription_cost = (): string => 'Optional extra inference with the same model before answering. Audio is understood directly even when this is off.';

export const liveConversation__transcription_model_is_not_for_conversation = (): string => "这是语音识别模型。请打开调查工具，对音频文件或麦克风录音进行转写。";

export const liveConversation__transcription_model_limit = (): string => "模型已达到处理上限。请尝试更短的音频。";

export const liveConversation__transcription_model_required = (): string => "请选择并加载支持转写的模型。";

export const liveConversation__transcription_processing_time = (): string => "转写处理时间";

export const liveConversation__transcription_processing_time_help = (): string => "从将音频交给识别器到识别完成的耗时，包括传输和输入数据复制。模型加载与输入准备分别计时。";

export const liveConversation__transcription_result = (): string => "转写结果";

export const liveConversation__unmute_microphone = (): string => "取消麦克风静音";

export const liveConversation__unmute_playback = (): string => "取消播放静音";

export const liveConversation__voice = (): string => 'Voice';

export const liveConversation__voice_message = (): string => 'Voice message';

export const liveConversation__voice_response = (): string => 'Voice response';

export const liveConversation__wait_for_response_after_input = ({ seconds }: { seconds: number }): string => `输入结束后发送 ${seconds} 秒静音以等待回复。同一段输入音频会保留，便于再次运行。`;

export const liveConversation__waiting_for_audio = (): string => "正在等待回复音频";

export const liveConversation__wav_contains_generated_audio = (): string => "WAV 包含播放前的模型输出。您可以在其他播放器中对比，或共享以供调查。";

export const liveConversation__wesh_help = (): string => 'Choose a folder before starting. Every command requires approval. Only /workspace is mounted; chat data is not exposed.';

export const liveConversation__wesh_tools = (): string => 'Allow Wesh tool requests';

export const liveConversation__working = (): string => 'Running approved commands…';

export const liveConversation__you = (): string => 'You';

export const llamaCppBrowserDownloads__active_downloads = ({ count }: { count: number }): string => `${count} 项进行中`;

export const llamaCppBrowserDownloads__all = (): string => "全部";

export const llamaCppBrowserDownloads__approximately_size = ({ size }: { size: string }): string => `约 ${size}`;

export const llamaCppBrowserDownloads__change_default_model = (): string => "更改默认模型？";

export const llamaCppBrowserDownloads__check_download_contents = (): string => '查看内容';

export const llamaCppBrowserDownloads__checking_hugging_face = (): string => "正在查询 Hugging Face…";

export const llamaCppBrowserDownloads__clear_search = (): string => "清除搜索";

export const llamaCppBrowserDownloads__default_model = (): string => "默认模型";

export const llamaCppBrowserDownloads__details = (): string => "详情";

export const llamaCppBrowserDownloads__download = (): string => "下载";

export const llamaCppBrowserDownloads__download_contents = (): string => '下载内容';

export const llamaCppBrowserDownloads__endpoint_type = (): string => "端点类型";

export const llamaCppBrowserDownloads__global_settings_scope = (): string => "将更改默认设置。聊天和分组的独立设置不会更改。";

export const llamaCppBrowserDownloads__in_use = (): string => "使用中";

export const llamaCppBrowserDownloads__memory = (): string => "内存";

export const llamaCppBrowserDownloads__model_catalog = (): string => '模型目录';

export const llamaCppBrowserDownloads__no_matching_models = (): string => "没有匹配的模型";

export const llamaCppBrowserDownloads__not_set = (): string => "未设置";

export const llamaCppBrowserDownloads__pause = (): string => "暂停";

export const llamaCppBrowserDownloads__paused = (): string => "下载已暂停";

export const llamaCppBrowserDownloads__pausing = (): string => "正在暂停…";

export const llamaCppBrowserDownloads__plan_needs_review = (): string => "无法自动选择文件。请检查下载内容，或通过仓库输入框选择文件。";

export const llamaCppBrowserDownloads__queue_position = ({ position }: { position: number }): string => `等待中 · 第 ${position} 位`;

export const llamaCppBrowserDownloads__refresh_download_contents = (): string => '刷新内容';

export const llamaCppBrowserDownloads__required_companion_included = (): string => "Required companion included";

export const llamaCppBrowserDownloads__resume = (): string => "继续";

export const llamaCppBrowserDownloads__retry = (): string => "重试";

export const llamaCppBrowserDownloads__save_file_to_device = (): string => "将文件保存到设备";

export const llamaCppBrowserDownloads__set_as_default = (): string => "设为默认";

export const llamaCppBrowserDownloads__settings_changed_review_again = (): string => "确认期间设置已更改。请检查新值后重试。";

export const llamaCppBrowserDownloads__total = (): string => "总计";

export const llamaCppBrowserDownloads__use_this_model = (): string => "Use this model";

export const llamaCppBrowserDownloads__waiting = (): string => "等待中";

export const llamaCppBrowser__approximately_gb = ({ size }: { size: string }): string => `约 ${size} GB`;

export const llamaCppBrowser__automatic_profile = ({ profile }: { profile: string | undefined }): string => profile === undefined ? '自动' : `自动 (${profile})`;

export const llamaCppBrowser__automatic_profile_description = (): string => "支持时自动使用 WebGPU，否则选择兼容的 CPU 配置。";

export const llamaCppBrowser__automatic_recommended = (): string => "自动（推荐）";

export const llamaCppBrowser__check_browser_support = (): string => '检查浏览器支持情况';

export const llamaCppBrowser__checking_browser_support = (): string => '正在检查浏览器支持情况…';

export const llamaCppBrowser__checking_model_files = (): string => "正在检查模型文件…";

export const llamaCppBrowser__choose_gguf_files = (): string => "选择 GGUF 文件";

export const llamaCppBrowser__choose_model_folder = (): string => "选择模型文件夹";

export const llamaCppBrowser__context_size = (): string => "上下文大小（词元）";

export const llamaCppBrowser__delete_model = (): string => "删除模型";

export const llamaCppBrowser__delete_model_confirmation = (): string => "要从浏览器存储空间中永久删除此本地模型吗？";

export const llamaCppBrowser__drop_model_folders_or_gguf_files_here = (): string => "将模型文件夹或 GGUF 文件拖放到此处";

export const llamaCppBrowser__endpoint_label = (): string => "浏览器内的 llama.cpp";

export const llamaCppBrowser__files_changed_review_before_deleting = (): string => "文件已更改，删除已中断。请检查列表后重试。";

export const llamaCppBrowser__files_to_delete = (): string => "将删除的文件";

export const llamaCppBrowser__generating = (): string => "正在生成";

export const llamaCppBrowser__gguf_files_only = (): string => "请选择 GGUF 模型文件（.gguf）。";

export const llamaCppBrowser__gguf_model_files = (): string => "GGUF 模型文件";

export const llamaCppBrowser__image_chat_requires_matching_projector = (): string => "要使用图像，请在模型文件夹中放入匹配的 mmproj GGUF。不支持音频和视频输入。";

export const llamaCppBrowser__import_downloaded_gguf = (): string => "请选择已下载的 GGUF 文件。文件将保存在浏览器的私有存储空间中。";

export const llamaCppBrowser__import_gguf = (): string => "导入 GGUF";

export const llamaCppBrowser__import_then_select = (): string => "导入后，请将连接设为浏览器内的 llama.cpp，并选择该文件作为模型。文件名必须唯一。";

export const llamaCppBrowser__imported_models = (): string => "已导入的模型";

export const llamaCppBrowser__importing = (): string => "正在导入";

export const llamaCppBrowser__inference_settings = (): string => "推理设置";

export const llamaCppBrowser__initializing = (): string => "正在初始化";

export const llamaCppBrowser__loading = (): string => "正在加载模型";

export const llamaCppBrowser__loading_model_list = (): string => "正在加载模型列表";

export const llamaCppBrowser__manage_gguf_models = (): string => "本地 GGUF 模型";

export const llamaCppBrowser__memory_estimate_gib = ({ memory }: { memory: string }): string => `预估内存：${memory} GiB`;

export const llamaCppBrowser__no_compatible_runtime = (): string => '此浏览器中没有可用的兼容运行环境。';

export const llamaCppBrowser__no_imported_models = (): string => "没有已导入的模型";

export const llamaCppBrowser__not_checked = (): string => "未检查";

export const llamaCppBrowser__operation_failed = (): string => "操作失败";

export const llamaCppBrowser__or_choose_files_from_your_device = (): string => "也可以选择设备上已下载的文件。";
