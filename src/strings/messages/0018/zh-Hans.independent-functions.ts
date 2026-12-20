export const launcher__back = (): string => "返回";

export const launcher__categories = (): string => "分类";

export const launcher__chat = (): string => "聊天";

export const launcher__close = (): string => "关闭";

export const launcher__connect_and_run_multiple_steps = (): string => "连接并运行多个步骤";

export const launcher__create = (): string => "创作";

export const launcher__create_images_from_text = (): string => "根据文字生成图像";

export const launcher__create_subtitles_and_edit_video = (): string => "为音频和视频制作和编辑字幕";

export const launcher__developer_tools = (): string => "开发者工具";

export const launcher__edit = (): string => "编辑";

export const launcher__features = (): string => "功能";

export const launcher__find_a_feature = (): string => "查找功能";

export const launcher__image_generation = (): string => "图像生成";

export const launcher__live_conversation = (): string => "实时对话";

export const launcher__long_form_dictation = (): string => "长文口述";

export const launcher__more_features = (): string => "更多功能";

export const launcher__no_matching_features = (): string => "没有匹配的功能";

export const launcher__perform_a_script_with_multiple_voices = (): string => "用多种声音演绎剧本";

export const launcher__read_text_in_a_voice_you_choose = (): string => "用选定的声音朗读文字";

export const launcher__recording_enhancement = (): string => "录音修复";

export const launcher__reduce_noise_and_echo_in_recordings = (): string => "减少录音中的噪声和回声";

export const launcher__return_to_your_conversation = (): string => "返回对话";

export const launcher__speak_and_write = (): string => "说与写";

export const launcher__talk_with_ai_using_your_voice = (): string => "用语音与 AI 对话";

export const launcher__translate_text_into_another_language = (): string => "将文字翻译成其他语言";

export const launcher__translation = (): string => "翻译";

export const launcher__turn_recordings_and_videos_into_text = (): string => "将录音和视频转换为文字";

export const launcher__video_and_subtitle_editing = (): string => "字幕制作与编辑";

export const launcher__workflows = (): string => "工作流";

export const launcher__write_by_speaking = (): string => "通过口述写作";

export const liveConversation__add_attachment = (): string => 'Add an attachment';

export const liveConversation__allow_shell_tools = (): string => 'Allow browser shell tools';

export const liveConversation__allow_writes = (): string => 'Allow writes to this folder';

export const liveConversation__answer_text = (): string => 'Answer text';

export const liveConversation__applied_volume_multiplier = (): string => "已应用的倍率";

export const liveConversation__approval = (): string => 'Waiting for tool approval';

export const liveConversation__approval_required = (): string => 'Review the commands before continuing';

export const liveConversation__approve_commands = (): string => 'Approve the listed commands';

export const liveConversation__as_fast_as_possible = (): string => "尽快发送";

export const liveConversation__assistant = (): string => 'Model';

export const liveConversation__attach_images = (): string => 'Attach images to the next turn';

export const liveConversation__attachment_limits = (): string => 'Attach up to 4 images and 1 audio file (16 MiB each). Audio must be at most 3 minutes and supported by this browser.';

export const liveConversation__audio_details = (): string => 'Audio details';

export const liveConversation__audio_details_help = (): string => 'Measured from the samples sent to the model. Replay uses those same samples, after conversion to mono and the model sample rate. No loudness normalization is applied.';

export const liveConversation__audio_file = (): string => 'Audio file';

export const liveConversation__audio_file_generation_unavailable = (): string => "所选模型尚不支持使用音频文件进行调查。";

export const liveConversation__audio_file_limits = (): string => "请选择一个不超过 16 MiB、时长不超过 180 秒的音频文件。";

export const liveConversation__audio_input_method = (): string => "音频输入";

export const liveConversation__audio_retention_failed = (): string => 'Could not keep this audio for replay. The conversation can continue.';

export const liveConversation__audio_retention_limit = (): string => 'The 64 MiB audio retention limit was reached. This audio will not be kept for replay; the conversation can continue.';

export const liveConversation__audio_sent_to_model = (): string => 'Audio sent to the model';

export const liveConversation__audio_statistics = ({ seconds, sampleRate, peak, rms, clipped }: { seconds: string, sampleRate: number, peak: string, rms: string, clipped: number }): string => `${seconds}s · ${sampleRate} Hz · peak ${peak} · RMS ${rms} · clipped ${clipped}`;

export const liveConversation__audio_to_response = (): string => "音频 → 回复";

export const liveConversation__audio_to_transcription = (): string => "音频 → 转写";

export const liveConversation__automatic_recognition_language = (): string => "自动 / 模型默认值";

export const liveConversation__back_to_chats = (): string => "返回聊天";

export const liveConversation__cancel_generation = (): string => "取消生成";

export const liveConversation__cancel_model_loading = (): string => "取消加载";

export const liveConversation__cancel_pending = (): string => 'Remove from queue';

export const liveConversation__cancel_transcription = (): string => "取消转写";

export const liveConversation__capture_processing = (): string => "浏览器音频处理";

export const liveConversation__catch_up_input_frames = (): string => "追赶发送的输入帧数";

export const liveConversation__channels_and_playback = (): string => 'Channels and playback';

export const liveConversation__channels_help = (): string => 'Captured when you send or start talking. Queued messages keep their choices. Changing channels does not reload the model.';

export const liveConversation__checking_loaded_model = (): string => "正在检查已加载的模型…";

export const liveConversation__checking_model = (): string => "正在检查模型…";

export const liveConversation__choose_a_valid_seed = (): string => "请在调查设置中将随机种子设为大于或等于 0 的整数。";

export const liveConversation__choose_a_valid_session_duration = (): string => "请在设置中将对话的最长时长设为 1 至 3600 秒。";

export const liveConversation__choose_audio_file = (): string => "选择音频文件";

export const liveConversation__choose_model = (): string => 'Choose a local model';

export const liveConversation__choose_output_channel = (): string => 'Choose voice, text, or both for the next response.';

export const liveConversation__clear_conversation = (): string => 'Clear conversation';

export const liveConversation__clear_investigation_record = (): string => "清除记录";

export const liveConversation__close_settings = (): string => 'Close settings';

export const liveConversation__closing = (): string => 'Ending session…';

export const liveConversation__compare_the_same_audio = (): string => "将同一段音频输入已加载的模型，然后回听或保存回复。此过程不使用麦克风。";

export const liveConversation__comparison_audio_retention_limit = (): string => "已达到音频临时保留上限，生成已停止。仅保留了能够保留的音频。";

export const liveConversation__comparison_retention_limit_reached = (): string => "已达到比较结果的保留上限，生成已停止。";

export const liveConversation__continuous_audio_session = (): string => "连续语音会话";

export const liveConversation__continuous_conversation = (): string => "连续语音对话";

export const liveConversation__continuous_conversation_help = (): string => '建议使用耳机。麦克风就绪后简短说话，然后等待回复，不要点击停止。停止会结束整个对话，包括正在生成的回复。麦克风对话不支持文字输入、附件、语音转写或 Shell 工具。';

export const liveConversation__continuous_conversation_running = (): string => "正在对话";

export const liveConversation__conversation = (): string => 'Conversation';

export const liveConversation__conversation_and_responses = (): string => "与所选模型对话";

export const liveConversation__conversation_language = (): string => "对话语言";

export const liveConversation__conversation_language_help = (): string => '要指定对话语言，还需填写指令。如果指令为空，模型可能会使用其他语言回复。';

export const liveConversation__conversation_settings = (): string => 'Conversation settings';

export const liveConversation__conversation_stopped = (): string => "对话已停止，模型仍保持加载状态。";

export const liveConversation__conversation_time_limit_reached = (): string => "对话已达到时间上限。请重新开始以继续对话。";

export const liveConversation__copy_transcription = (): string => "复制全文";

export const liveConversation__could_not_copy_transcription = (): string => "无法复制转写结果。请选择文本并手动复制。";

export const liveConversation__creating_investigation_zip = (): string => "正在创建 ZIP…";

export const liveConversation__ctrl_or_cmd_enter_to_send = (): string => 'Ctrl / Cmd + Enter to send';

export const liveConversation__deny_commands = (): string => 'Decline commands';

export const liveConversation__diagnostics = (): string => "调查工具";

export const liveConversation__dialogue_start_ready_time = (): string => "对话启动完成耗时";

export const liveConversation__discard_microphone_recording = (): string => "丢弃录音";

export const liveConversation__discarded = (): string => 'Discarded from model memory';

export const liveConversation__download_then_start = (): string => 'Download a model from the catalog, or select an existing one, then start the conversation. You can prepare a message below.';

export const liveConversation__draft_channel_disabled = (): string => 'This draft includes a disabled or unsupported input channel. Enable it or remove the attachment before sending.';

export const liveConversation__drop_attachments = (): string => 'Drop images or an audio file';

export const liveConversation__drop_or_choose_audio = (): string => "将音频文件拖到此处，或选择文件。";

export const liveConversation__edit_pending_message = (): string => 'Next message';

export const liveConversation__empty_conversation = (): string => 'Start a session, then speak, type, or add an image. Microphone access starts only when you press record.';

export const liveConversation__end_session = (): string => 'End session';

export const liveConversation__enter_to_send = (): string => 'Enter to send · Shift+Enter for a new line';

export const liveConversation__ephemeral_session = (): string => 'Conversation and audio disappear on reload. Files written by the browser shell remain.';

export const liveConversation__execution_interruption = (): string => "执行中断原因";

export const liveConversation__execution_rtf = (): string => "执行 RTF";

export const liveConversation__execution_rtf_includes_waits = (): string => "执行 RTF 是每秒输出音频所需的执行时间。它包含输入节奏、处理和传输的等待时间，并非单独的推理速度。模型加载和输入准备单独计时。";

export const liveConversation__execution_time = (): string => "执行时间";

export const liveConversation__failed = (): string => 'The operation could not be completed. Check the details below.';

export const liveConversation__fast_input_pacing_help = (): string => "按可处理的顺序发送，不为控制输入节奏而主动等待。";

export const liveConversation__file_generation_statistics = ({ submitted, frames, seconds, tail, gaps }: { submitted: number, frames: number, seconds: string, tail: string, gaps: number }): string => `已提交：${submitted} 个采样 · 输出：${frames} 帧 · 耗时：${seconds} 秒 · 末尾静音：${tail} 秒 · 序号缺失：${gaps}`;

export const liveConversation__first_output_frame = (): string => "首个输出帧";

export const liveConversation__first_output_may_precede_input = (): string => "首次输出可能是发送输入前的初始帧，不表示对输入音频作出回复所需的时间。";

export const liveConversation__fixed_seed_help = (): string => "默认值为 0。比较多次运行时，请使用相同的种子。不同环境中的结果仍可能不同。";

export const liveConversation__folder = (): string => 'Folder';

export const liveConversation__generate_again = (): string => "重新生成";

export const liveConversation__generate_from_audio_file = (): string => "从音频文件生成";

export const liveConversation__generate_response = (): string => "生成回复";

export const liveConversation__generated_response = (): string => "生成的回复";

export const liveConversation__generating_response = (): string => "正在生成回复…";

export const liveConversation__generation_cancelled = (): string => "生成已取消";

export const liveConversation__generation_complete = (): string => "生成完成";

export const liveConversation__generation_stopped = (): string => "生成已停止";

export const liveConversation__hide_answer_text = (): string => 'Hide generated answer text';

export const liveConversation__idle = (): string => 'Not started';

export const liveConversation__image_limit = (): string => 'Use up to four images, each no larger than 16 MiB.';

export const liveConversation__images = (): string => 'Images';

export const liveConversation__images_require_omni = (): string => 'Image input is available after an Omni model has loaded. Video is not included.';

export const liveConversation__include_input_audio = (): string => "包含输入音频";

export const liveConversation__include_instruction_text = (): string => "包含指令正文";

export const liveConversation__inference_engine = (): string => "推理引擎";

export const liveConversation__input_after_volume_adjustment = (): string => "音量调整后的输入音频";

export const liveConversation__input_after_volume_adjustment_help = (): string => "原始音频文件保持不变。这里可以播放或保存应用输入音量设置后、发送请求已被接受的音频。提前停止时，其中可能仍包含模型尚未处理的音频。";

export const liveConversation__input_audio = (): string => "输入音频";

export const liveConversation__input_audio_cannot_keep_up = (): string => "麦克风音频处理未能跟上。为避免丢失音频，对话已停止。请重新开始。";

export const liveConversation__input_audio_length = (): string => "输入音频时长";

export const liveConversation__input_before_volume_adjustment = (): string => "音量调整前的输入音频";

export const liveConversation__input_channels = (): string => 'Input channels';

export const liveConversation__input_finished_early = (): string => "尚未发送全部计划音频，输入就已结束。";

export const liveConversation__input_level_not_observed = (): string => "尚未测量";

export const liveConversation__input_pacing = (): string => "输入节奏";

export const liveConversation__input_pacing_measurements = (): string => "输入节奏计测";

export const liveConversation__input_preparation_time = (): string => "输入准备";

export const liveConversation__input_processed_offline = (): string => '音频和消息在浏览器内离线处理。';

export const liveConversation__input_queue_limit_reached = (): string => "待处理输入达到上限，执行已中断。处理速度未能跟上此输入节奏。";

export const liveConversation__input_submission_time = (): string => "输入发送时间";

export const liveConversation__input_text = (): string => 'Message';

export const liveConversation__input_volume = (): string => "输入音量";

export const liveConversation__input_volume_clipped = ({ count }: { count: number }): string => `音量调整导致 ${count} 个采样值发生削波。请降低倍率后重试，以免声音失真。`;

export const liveConversation__input_volume_comparison = (): string => "输入音量比较";

export const liveConversation__input_volume_comparison_help = (): string => "请选择一个或多个输入音量。将使用相同的模型、设置和音频，依次生成回复。";

export const liveConversation__input_volume_help = (): string => "按所选倍率调整输入音量。1 倍保持不变。不会自动调整音量。";

export const liveConversation__instructions = (): string => 'Conversation instructions';

export const liveConversation__interrupt = (): string => 'Interrupt / discard this turn';

export const liveConversation__interrupt_and_talk = (): string => 'Interrupt and talk';

export const liveConversation__interrupted_when_page_hidden = (): string => "页面被隐藏，执行已中断。比较实时节奏时，请保持此页面可见。";

export const liveConversation__interruption_help = (): string => 'Stop playback and discard the current turn from the model context, including your input. Browser shell file changes are not undone.';

export const liveConversation__introduction = (): string => 'Talk with one local LFM3-Audio or Omni model. Add text or images without changing your existing chats.';

export const liveConversation__investigation_record = (): string => "调查记录";

export const liveConversation__investigation_record_after_run = (): string => "运行调查后即可保存记录。";

export const liveConversation__investigation_settings = (): string => "调查设置";

export const liveConversation__investigation_task = (): string => "调查功能";

export const liveConversation__investigation_zip_contents = (): string => "保存结果文本、模型信息、测量数据及已获取的日志。默认不包含输入音频和指令正文。";

export const liveConversation__keep_audio_help = (): string => '默认关闭。请在开始对话或消息前开启。音频仅保留在内存中，可重播或保存为 WAV。关闭后会清除保留的对话音频。重新开启后，将从下一次对话或消息开始保留。此设置不会清除调查结果。开始新对话或重新加载页面会清除保留的音频。';

export const liveConversation__keep_audio_in_memory = (): string => "保留音频以便回放";

export const liveConversation__latest_messages = (): string => 'Latest messages';

export const liveConversation__limit = (): string => 'Response reached its limit';

export const liveConversation__listening = (): string => 'Listening…';

export const liveConversation__live_conversation = (): string => 'Live conversation';

export const liveConversation__live_input_auto_gain_control = (): string => "自动增益控制（AGC）";

export const liveConversation__live_input_clipped = (): string => "请降低输入音量倍率，以免声音失真。";

export const liveConversation__live_input_echo_cancellation = (): string => "回声消除（AEC）";

export const liveConversation__live_input_level_help = (): string => "倍率应用于麦克风音频。仅在此面板打开时测量输入音量。";

export const liveConversation__live_input_noise_suppression = (): string => "噪声抑制（NS）";

export const liveConversation__live_input_processing_off = (): string => "关闭";

export const liveConversation__live_input_processing_on = (): string => "开启";

export const liveConversation__llama_cpp_investigation_unavailable = (): string => "浏览器内的 llama.cpp（不支持此调查）";

export const liveConversation__load_model = (): string => "加载模型";

export const liveConversation__load_model_to_generate = (): string => "请先在对话设置中加载模型，然后再生成。";

export const liveConversation__load_selected_model_to_switch = (): string => "要切换模型，请选择“加载模型”。在此之前，当前模型会保持加载状态。";

export const liveConversation__loaded_model = ({ name }: { name: string }): string => `已加载：${name}`;

export const liveConversation__loading = (): string => 'Loading model…';

export const liveConversation__loading_runtime = (): string => "正在加载运行环境（Wasm）…";

export const liveConversation__manage_models_and_runtime = (): string => 'Manage models and runtime';

export const liveConversation__match_peak_to_percent = ({ percent }: { percent: string }): string => `将峰值调整为 ${percent}%`;

export const liveConversation__maximum_input_schedule_delay = (): string => "输入发送的最大计划延迟";

export const liveConversation__maximum_output_lateness = (): string => "输出接收的最大延迟";

export const liveConversation__maximum_pending_input = (): string => "最大待处理输入量";

export const liveConversation__maximum_session_seconds = (): string => "对话最长时长（秒）";

export const liveConversation__message_placeholder = (): string => 'Type a message, paste an image, or talk…';

export const liveConversation__microphone = (): string => 'Microphone';

export const liveConversation__microphone_and_response_audio_run_together = (): string => '建议使用耳机。麦克风就绪后简短说话，然后等待回复，不要点击停止。停止会结束整个对话。';

export const liveConversation__microphone_audio_delay = ({ seconds }: { seconds: string }): string => `麦克风音频处理延迟了 ${seconds} 秒。`;

export const liveConversation__microphone_muted = (): string => "麦克风已静音";

export const liveConversation__microphone_recording_help = (): string => "停止录音后，将使用已加载的语音识别模型进行转写。未加载模型时，可以回放并保存录音。录音最长为 3 分钟。";

export const liveConversation__microphone_recording_in_progress = (): string => "正在录制麦克风音频";

export const liveConversation__model = (): string => 'Model';
