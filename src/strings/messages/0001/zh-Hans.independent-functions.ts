export const SHARED__all_chats = (): string => '所有聊天';

export const SHARED__assistant = (): string => '助手';

export const SHARED__browser_provided = (): string => '浏览器提供';

export const SHARED__cancel = (): string => '取消';

export const SHARED__choose_which_chats_are_visible_to_the_shell = (): string => '选择哪些聊天可供 shell 访问。';

export const SHARED__configure_browser_based_shell_access = (): string => '配置浏览器内 shell 访问。';

export const SHARED__confirm = (): string => '确认';

export const SHARED__connection_failed_check_url_or_provider = (): string => '连接失败。请检查 URL 或提供商。';

export const SHARED__current_chat = (): string => '当前聊天';

export const SHARED__current_chat_plus_chat_group = (): string => '当前聊天 + 聊天组';

export const SHARED__download_portable_html_edition = (): string => "下载便携 HTML 版";

export const SHARED__expose_chat_discovery_paths = (): string => '公开聊天发现路径';

export const SHARED__extract_the_zip_and_open_index_html_no_http_server_required = (): string => "解压 ZIP 后，即可在浏览器中直接打开 index.html（file://）。无需 HTTP 服务器。";

export const SHARED__generated_image = (): string => '生成的图像';

export const SHARED__local_and_memory_storage_expose_wesh_as_read_only_without_tmp = (): string => '本地和内存存储以只读方式提供 Wesh，且没有 /tmp。';

export const SHARED__model_folders_choose_folder_above_owner = (): string => '请选择包含 Hugging Face 所有者文件夹的上级文件夹，并保留各仓库中的文件路径。';

export const SHARED__model_folders_choose_one_parent_folder_not_a_file = (): string => "请选择一个包含所有者/仓库文件夹的父文件夹，而不是单个文件。";

export const SHARED__model_folders_folder_access = ({ access }: { access: 'readwrite' | 'read' | 'prompt' | 'missing' | 'error' | 'unsupported' }): string => ({
  readwrite: '可读写',
  read: '需要写入权限',
  prompt: '需要访问权限',
  missing: '请重新选择文件夹',
  error: '无法访问文件夹',
  unsupported: '此浏览器或构建版本不可用',
})[access];

export const SHARED__model_folders_linked_folders_unavailable = (): string => 'Linking folders on your device is not available in this environment.';

export const SHARED__model_folders_reconnect = (): string => '重新连接';

export const SHARED__model_folders_unlink = (): string => '取消关联';

export const SHARED__model_folders_unlink_keeps_files = (): string => '取消关联不会删除文件夹中的任何文件。';

export const SHARED__model_folders_use_models_directly_from_your_device = (): string => 'Use model files directly from a folder on your device. No copy is stored in the browser, saving browser storage space.';

export const SHARED__model_folders_use_the_folder_button_to_link_this_folder = (): string => "请使用文件夹按钮来链接此文件夹。需要可持续访问的目录句柄。";

export const SHARED__model_import_how_to_use_files = (): string => "模型文件的使用方式";

export const SHARED__model_import_link_folder = (): string => '关联文件夹';

export const SHARED__model_import_save_for_after_reload = (): string => "在浏览器中保存副本，以便重新加载后继续使用。";

export const SHARED__model_import_save_in_browser = (): string => "保存到浏览器";

export const SHARED__model_import_temporary_until_reload = (): string => "不保存副本，直接使用文件。重新加载或关闭此页面后将不可用。";

export const SHARED__model_import_unavailable = (): string => 'Unavailable';

export const SHARED__model_import_use_temporarily = (): string => "临时使用";

export const SHARED__mount = (): string => '挂载';

export const SHARED__no_models_found_at_this_endpoint = (): string => '此端点未找到模型。';

export const SHARED__portable_html_edition = (): string => "便携 HTML 版";

export const SHARED__run_in_your_browser = (): string => "在浏览器内运行";

export const SHARED__unsupported_experimental_endpoint = (): string => '不支持的实验性端点';

export const SHARED__use_model_in_this_chat = (): string => "Use in this chat";

export const SHARED__uses_a_language_model_provided_and_managed_by_the_browser = (): string => '使用由浏览器提供并管理的语言模型。';

export const SHARED__visibility = (): string => '可见范围';

export const SHARED__writable_tmp_is_available_with_opfs_storage = (): string => '使用 OPFS 存储时可使用可写的 /tmp。';

export const AboutPortableEditionHelp__how_to_use_the_portable_html_edition = (): string => '便携式 HTML 版使用方法';

export const AboutTab__about_naidan = (): string => '关于 Naidan';

export const AboutTab__built_with_open_source_software = (): string => 'Naidan 使用出色的开源软件构建。感谢社区的贡献。';

export const AboutTab__documentation = (): string => '文档';

export const AboutTab__download_zip = (): string => '下载 ZIP';

export const AboutTab__github_repository = (): string => 'GitHub 仓库';

export const AboutTab__learn_how_to_use_naidan = (): string => '了解如何使用 Naidan。';

export const AboutTab__loading_licenses = (): string => '正在加载许可证...';

export const AboutTab__open_source_licenses = (): string => '开源许可证';

export const AboutTab__privacy_focused_local_lm_interface = (): string => '面向本地使用、注重隐私的 LLM 界面，设计为可直接从便携目录运行。';

export const AboutTab__unknown_package = (): string => '未知软件包';

export const AboutTab__version = ({ version }: { version: string }): string => (
  `版本 ${version}`
);

export const AboutTab__view_license_text = (): string => '查看许可证文本';

export const AboutTab__view_source_code = (): string => '查看源代码';

export const AppCommandRuntime__could_not_create_chat = (): string => "无法创建聊天。";

export const AppCommandRuntime__retry = (): string => "重试";

export const AppEntrySurface__could_not_open_local_model = (): string => "无法打开此本地模型。请检查所选的 GGUF 文件并重试。";

export const AppEntrySurface__drop_gguf_files_or_model_folders = (): string => "拖入 GGUF 文件或模型文件夹";

export const AppSidebar__back_to_chats = (): string => "返回聊天";

export const AppSidebar__could_not_load_sidebar = (): string => "无法加载侧栏。";

export const AppSidebar__model_preview = (): string => "模型预览";

export const AppSidebar__preparing_sidebar = (): string => "正在准备…";

export const AppSidebar__retry = (): string => "重试";

export const AssistantProcessSequence__and_more = ({ count }: { count: number }): string => `还有 ${count} 项`;

export const AssistantProcessSequence__less = (): string => '收起';

export const AssistantProcessSequence__process_details = (): string => '过程详情';

export const AssistantProcessSequence__show = (): string => '显示';

export const AssistantProcessSequence__thinking_steps = ({ count }: { count: number }): string => `${count} 个思考步骤`;

export const AssistantProcessSequence__tool_executions = ({ count }: { count: number }): string => `工具执行 ${count} 次`;

export const AssistantProcessSequence__used_tools = ({ toolNames }: { toolNames: string }): string => `已使用 ${toolNames}`;

export const AssistantWaitingIndicator__waiting_for_response = (): string => '正在等待响应...';

export const AudioTranscriptionModelSelector__compatibility_unconfirmed = (): string => "兼容性未确认";

export const AudioTranscriptionModelSelector__could_not_get_quantizations = (): string => "无法获取量化列表。";

export const AudioTranscriptionModelSelector__for_transcription = (): string => "适合转录";

export const AudioTranscriptionModelSelector__model_groups = (): string => "模型分组";

export const AudioTranscriptionModelSelector__models_to_download = (): string => "可下载的模型";

export const AudioTranscriptionModelSelector__more_matching_models = ({ count }: { count: number }): string => `其他已保存模型（${count} 个）`;

export const AudioTranscriptionModelSelector__no_gguf_choices = (): string => "没有可选的 GGUF 文件。";

export const AudioTranscriptionModelSelector__no_saved_models = (): string => "没有已保存的模型";

export const AudioTranscriptionModelSelector__other_saved_models = (): string => "其他已保存模型";

export const AudioTranscriptionModelSelector__supports_transcription = (): string => "支持转录";

export const AudioTranscriptionModelSources__checking_repository = (): string => "正在检查仓库…";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__choose_a_file = (): string => "Choose a file";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__could_not_check_repository = (): string => "Could not check the repository. Try again.";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__could_not_prepare_model = (): string => "Could not prepare the model. Choose a complete speech recognition GGUF or try again.";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__model_file = (): string => "Model file";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__no_single_file_models = (): string => "No complete single-file GGUF models were found in this repository.";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__preparing_model = (): string => "Preparing model…";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__select_model = (): string => "Select model";

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionSidebar__transcribe_a_file = (): string => 'Transcribe a file';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionSidebar__voice_input = (): string => 'Voice input';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__about_automatic_copy = (): string => 'About automatic copy';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__audio_language = (): string => 'Audio language';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__audio_source = (): string => 'Audio source';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__automatic_copy = (): string => 'Automatic copy';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__automatic_detection = (): string => 'Automatic detection';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__automatically_copy_recognized_text = (): string => 'Automatically copies recognized text to the clipboard so you can paste it into other apps. Your browser or the focused window may limit automatic copying.';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__cancel = (): string => "Cancel";

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__change_file = (): string => 'Change file';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__characters = ({ count }: { count: number }): string => `${count.toLocaleString('en')} ${count === 1 ? 'character' : 'characters'}`;

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__choose_audio_or_video_file = (): string => 'Choose an audio or video file';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__choose_file = (): string => 'Choose a file';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__clear_text = (): string => "Clear text";

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__copied = (): string => 'Copied';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__copy = (): string => 'Copy';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__could_not_auto_copy = (): string => "Could not copy automatically. You can use the Copy button.";

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__could_not_copy_select_the_text = (): string => 'Could not copy the text. Select it and copy it manually.';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__could_not_open_floating_window = (): string => "Could not open the floating window.";

export const AudioTranscriptionWorkspace__could_not_save_the_transcript = (): string => '无法保存转录文本。';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__drop_audio_or_video_file = (): string => 'Drop an audio or video file';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__edit_transcribed_text = (): string => 'Edit transcribed text';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__end_voice_input = (): string => 'End voice input';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__english = (): string => 'English';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__file = (): string => 'File';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__finishing_input = (): string => "Processing input…";

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__floating_window_unavailable = (): string => "The floating window is unavailable in this browser.";

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__full_transcription_copied = ({ count }: { count: number }): string => `${count.toLocaleString('en')} ${count === 1 ? 'character' : 'characters'} copied in full`;

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__full_transcription_not_copied = ({ count }: { count: number }): string => `${count.toLocaleString('en')} ${count === 1 ? 'character' : 'characters'} · full text not copied`;

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__input_stopped_backpressure = (): string => "Voice input stopped because there was too much audio waiting to be processed.";

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__input_stopped_text_limit = (): string => "Voice input stopped because the text limit was reached.";

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__japanese = (): string => 'Japanese';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__load_local_model_automatically = (): string => "Load the saved model automatically";

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__microphone = (): string => 'Microphone';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__microphone_input_active = (): string => "Microphone active";

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__microphone_segment_max_seconds = (): string => "Max. microphone segment (seconds)";

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__open_floating_window = (): string => "Open floating window";

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__or = (): string => 'or';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__partial_transcription = (): string => "Transcription in progress";

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__pause = (): string => 'Pause';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__pause_voice_input = (): string => 'Pause voice input';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__preparing_model = (): string => "Preparing model…";

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__remove_file = (): string => 'Remove file';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__resume = (): string => 'Resume';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__resume_voice_input = (): string => 'Resume voice input';

export const AudioTranscriptionWorkspace__save_as_text_file = (): string => '另存为文本文件';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__start_voice_input = (): string => 'Start voice input';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__tap_to_resume_auto_copy = (): string => "Click or tap to retry auto-copy.";

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__text = (): string => 'Text';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__transcribe = (): string => 'Transcribe';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__transcribed_text = (): string => 'Transcribed text';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__transcription_result = (): string => 'Transcription result';

// TODO: Translate this message into Simplified Chinese.
export const AudioTranscriptionWorkspace__use_audio_from_video = (): string => 'Use audio from the video';

export const BrowserConnectionSelection__api_key = (): string => 'API 密钥';

export const BrowserConnectionSelection__api_url = (): string => 'API URL';

export const BrowserConnectionSelection__available_in_this_browser = (): string => '可在此浏览器中使用';

export const BrowserConnectionSelection__browser_managed_models = (): string => '浏览器管理的模型';

export const BrowserConnectionSelection__browser_provided_model = (): string => '浏览器提供的模型';

export const BrowserConnectionSelection__checking_browser_model = (): string => '正在检查此浏览器中的可用性';

export const BrowserConnectionSelection__choose_model = (): string => '选择模型';

export const BrowserConnectionSelection__configure_api_key = (): string => '设置 API 密钥';

export const BrowserConnectionSelection__configured = (): string => '已设置';

export const BrowserConnectionSelection__connect_to_ai_outside_the_browser_or_browser_provided_models = (): string => "连接网页浏览器外的 AI 或浏览器提供的模型。";

export const BrowserConnectionSelection__connection = (): string => '连接';

export const BrowserConnectionSelection__could_not_check_browser_model = (): string => '无法检查浏览器提供的模型。请重试。';

export const BrowserConnectionSelection__could_not_fetch_models = (): string => '无法获取模型列表。请检查 URL 和身份验证设置后重试。';

export const BrowserConnectionSelection__could_not_prepare_browser_model = (): string => '无法准备浏览器提供的模型。请重试。';

export const BrowserConnectionSelection__could_not_save_connection = (): string => '无法保存连接。已保留输入内容，请重试。';

export const BrowserConnectionSelection__enter_api_key = (): string => '输入 API 密钥';

export const BrowserConnectionSelection__fetch_models = (): string => '获取模型列表';

export const BrowserConnectionSelection__first_preparation_required = (): string => '首次使用需要准备';

export const BrowserConnectionSelection__header_name_example = (): string => 'Authorization、X-API-Key 等';

export const BrowserConnectionSelection__hide_api_key = (): string => '隐藏 API 密钥';

export const BrowserConnectionSelection__http_headers_optional = (): string => 'HTTP 标头（可选）';

export const BrowserConnectionSelection__invalid_api_url = (): string => '请输入有效的 HTTP 或 HTTPS URL。';

export const BrowserConnectionSelection__localhost_models_are_fetched_automatically = (): string => '仅对 localhost URL 自动获取模型列表。';

export const BrowserConnectionSelection__model = (): string => '模型';

export const BrowserConnectionSelection__model_selection = (): string => '选择模型';

export const BrowserConnectionSelection__model_type_depends_on_browser = (): string => '模型类型和准备方式因浏览器而异。';

export const BrowserConnectionSelection__models_on_your_device_or_server = (): string => '在设备或服务器上运行的模型';

export const BrowserConnectionSelection__no_models_returned = (): string => '未返回模型。请检查连接并重试。';

export const BrowserConnectionSelection__ollama_url = (): string => 'Ollama URL';

export const BrowserConnectionSelection__openai_and_other_api_services = (): string => 'OpenAI 及其他 API 服务';

export const BrowserConnectionSelection__openai_compatible_api = (): string => 'OpenAI 兼容 API';

export const BrowserConnectionSelection__optional = (): string => '（可选）';

export const BrowserConnectionSelection__retry_check = (): string => '重新检查';

export const BrowserConnectionSelection__run_on_your_device = (): string => '在设备上运行';

export const BrowserConnectionSelection__show_api_key = (): string => '显示 API 密钥';

export const BrowserConnectionSelection__unavailable_in_this_environment = (): string => '在此环境中不可用';

export const BrowserConnectionSelection__use_browser_managed_model = (): string => '在此设备上使用由浏览器提供和管理的模型。';

export const BrowserConnectionSelection__use_openai_ollama_and_more = (): string => '使用 OpenAI、Ollama 等';

export const BrowserConnectionSelection__use_this_connection = (): string => '使用此连接';

export const BrowserInferenceWorkerSettings__could_not_save_inference_settings = (): string => '无法保存推理设置。';

export const BrowserInferenceWorkerSettings__could_not_start_sharing_across_tabs = (): string => '无法启动跨标签页共享。';

export const BrowserInferenceWorkerSettings__currently_using_inference_mode = ({ engine, mode }: { engine: string, mode: string }): string => `${engine} 当前使用“${mode}”。`;

export const BrowserInferenceWorkerSettings__dedicatedworker_and_sharedworker = (): string => '“在各标签页内运行”使用 DedicatedWorker。“跨标签页共享”使用 SharedWorker。';

export const BrowserInferenceWorkerSettings__default_model_limit = ({ count }: { count: number }): string => `默认（${count}）`;

export const BrowserInferenceWorkerSettings__how_browser_inference_runs = (): string => '浏览器内推理的运行方式';

export const BrowserInferenceWorkerSettings__how_to_use_llama_cpp_models = (): string => 'llama.cpp 模型的使用方式';

export const BrowserInferenceWorkerSettings__inference_settings_differ_by_engine = (): string => '各引擎的运行方式不同。';

export const BrowserInferenceWorkerSettings__keep_loaded_models_or_use_them_together = (): string => '切换使用时，可以在内存允许的情况下复用已加载的模型，并逐个处理请求。同时使用不同模型可能占用更多内存。';

export const BrowserInferenceWorkerSettings__maximum_models_in_one_worker = (): string => "每个 Worker 的模型数上限";

export const BrowserInferenceWorkerSettings__model_limit_applies_when_models_use_one_worker = (): string => "当同一个 Worker 需要为新模型腾出空间时，会释放最久未使用的模型。";

export const BrowserInferenceWorkerSettings__no_model_limit = (): string => "无限制";

export const BrowserInferenceWorkerSettings__preset_applies_to_engines_that_can_share = (): string => '批量设置仅适用于支持跨标签页共享模型的引擎。';

export const BrowserInferenceWorkerSettings__reuse_loaded_models_across_tabs = (): string => '共享后，同一构建版本的 Naidan 标签页可复用已加载的模型，减少内存占用。当前任务完成后应用更改。';

export const BrowserInferenceWorkerSettings__run_in_each_tab = (): string => '在各标签页内运行';

export const BrowserInferenceWorkerSettings__share_across_tabs = (): string => '跨标签页共享';

export const BrowserInferenceWorkerSettings__switch_between_models = (): string => '切换使用模型';

export const BrowserInferenceWorkerSettings__tab_sharing_unavailable = (): string => '此环境不支持跨标签页共享。';

export const BrowserInferenceWorkerSettings__tab_sharing_unavailable_in_standalone = (): string => '独立版不支持跨标签页共享。';
