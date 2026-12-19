export const LlamaCppBrowserErrorDetails__error_details = (): string => "错误详情";

export const LlamaCppBrowserFirefoxWebGpuWarning__firefox_webgpu_can_slow_model_execution = (): string => 'Firefox 的 WebGPU 实现存在一个已知问题，可能导致模型运行速度显著下降。';

export const LlamaCppBrowserFirefoxWebGpuWarning__gpu_completion_timer_polling = (): string => '追踪定时轮询导致 GPU 处理完成通知延迟的问题。';

export const LlamaCppBrowserFirefoxWebGpuWarning__gpu_readback_latency_report = (): string => '使用 mapAsync() 从 GPU 读回数据速度慢的问题复现报告。';

export const LlamaCppBrowserFirefoxWebGpuWarning__mozilla_bug_reports_in_english = (): string => 'Mozilla 错误报告（英文）';

export const LlamaCppBrowserFirefoxWebGpuWarning__recommend_chromium_for_faster_performance = (): string => (
  '为了获得更快的运行速度，建议使用 Chrome、Edge、Brave 等基于 Chromium 的浏览器。'
);

export const LlamaCppBrowserFirefoxWebGpuWarning__technical_details = (): string => '技术详情';

export const LlamaCppBrowserHuggingFaceManager__about_hours_and_minutes_remaining = ({ hours, minutes }: { hours: number, minutes: number }): string => `大约剩余 ${hours} 小时 ${minutes} 分钟`;

export const LlamaCppBrowserHuggingFaceManager__about_hours_remaining = ({ hours }: { hours: number }): string => `大约剩余 ${hours} 小时`;

export const LlamaCppBrowserHuggingFaceManager__about_minutes_remaining = ({ minutes }: { minutes: number }): string => `大约剩余 ${minutes} 分钟`;

export const LlamaCppBrowserHuggingFaceManager__about_seconds_remaining = ({ seconds }: { seconds: number }): string => `大约剩余 ${seconds} 秒`;

export const LlamaCppBrowserHuggingFaceManager__another_download_already_exists = (): string => "此仓库已有另一个下载任务。请先取消并删除该任务，再开始此次下载。";

export const LlamaCppBrowserHuggingFaceManager__cancel_and_delete = (): string => "取消并删除";

export const LlamaCppBrowserHuggingFaceManager__check_model = (): string => "查看模型";

export const LlamaCppBrowserHuggingFaceManager__checking_model = (): string => "正在查看模型";

export const LlamaCppBrowserHuggingFaceManager__choose_between_variants_in_download_details = (): string => "有多个候选项。请在下载详情中选择。";

export const LlamaCppBrowserHuggingFaceManager__choose_companion_file = (): string => "选择配套文件";

export const LlamaCppBrowserHuggingFaceManager__choose_model_files = (): string => "选择模型文件";

export const LlamaCppBrowserHuggingFaceManager__companion_file = (): string => "配套文件";

export const LlamaCppBrowserHuggingFaceManager__copy_failed = (): string => "无法复制。请选择地址并手动复制。";

export const LlamaCppBrowserHuggingFaceManager__copy_url = (): string => "复制地址";

export const LlamaCppBrowserHuggingFaceManager__download = (): string => "下载";

export const LlamaCppBrowserHuggingFaceManager__download_companion_files_for_supported_models = (): string => "包含多模态模型的配套文件。可用的输入类型取决于模型和应用。";

export const LlamaCppBrowserHuggingFaceManager__download_details = (): string => "下载详情";

export const LlamaCppBrowserHuggingFaceManager__download_failed_retry_or_resume = (): string => "操作失败。请重试或继续下载。";

export const LlamaCppBrowserHuggingFaceManager__download_paused = (): string => "下载已暂停";

export const LlamaCppBrowserHuggingFaceManager__downloaded = (): string => "已下载";

export const LlamaCppBrowserHuggingFaceManager__downloading_model = (): string => "正在下载模型";

export const LlamaCppBrowserHuggingFaceManager__estimating_remaining_time = (): string => "正在估算剩余时间…";

export const LlamaCppBrowserHuggingFaceManager__link_to_open_in_naidan = (): string => "在 Naidan 中打开的链接";

export const LlamaCppBrowserHuggingFaceManager__model_files_already_exist = (): string => "此仓库的模型文件已存在。请先删除现有模型，再重新下载。";

export const LlamaCppBrowserHuggingFaceManager__model_size = ({ size }: { size: string }): string => `主体 ${size}`;

export const LlamaCppBrowserHuggingFaceManager__model_size_choose_an_additional_file_to_see_the_total = (): string => "模型主体大小；选择附加文件后显示总大小。";

export const LlamaCppBrowserHuggingFaceManager__model_variant = (): string => "模型版本";

export const LlamaCppBrowserHuggingFaceManager__multimodal_quantization = (): string => "多模态量化";

export const LlamaCppBrowserHuggingFaceManager__multimodal_support = (): string => "多模态支持";

export const LlamaCppBrowserHuggingFaceManager__no_companion_files_available = (): string => "此仓库中没有多模态配套文件。";

export const LlamaCppBrowserHuggingFaceManager__no_complete_gguf_models_found = (): string => "未找到完整的 GGUF 模型";

export const LlamaCppBrowserHuggingFaceManager__pause = (): string => "暂停";

export const LlamaCppBrowserHuggingFaceManager__performing_final_checks = (): string => "正在进行最终检查…";

export const LlamaCppBrowserHuggingFaceManager__quantization = (): string => "量化";

export const LlamaCppBrowserHuggingFaceManager__requested_variant_needs_selection = (): string => "无法唯一确定所请求的变体。请选择模型变体。";

export const LlamaCppBrowserHuggingFaceManager__resume = (): string => "继续";

export const LlamaCppBrowserHuggingFaceManager__shared_multimodal_file_conflict = (): string => "已存在不同的多模态文件。请使用现有文件，或先删除它再选择其他文件。";

export const LlamaCppBrowserHuggingFaceManager__total_download_size = (): string => "下载总大小";

export const LlamaCppBrowserHuggingFaceManager__unspecified_quantization = (): string => "未指定量化方式";

export const LlamaCppBrowserHuggingFaceManager__url_copied = (): string => "已复制地址。";

export const LlamaCppBrowserHuggingFaceSearch__architecture = (): string => "架构";

export const LlamaCppBrowserHuggingFaceSearch__check_model = (): string => "查看模型";

export const LlamaCppBrowserHuggingFaceSearch__choose = (): string => "选择";

export const LlamaCppBrowserHuggingFaceSearch__could_not_load_more_models_try_again = (): string => "无法加载更多模型，请重试。";

export const LlamaCppBrowserHuggingFaceSearch__could_not_search_models_try_again = (): string => "无法搜索模型，请重试。";

export const LlamaCppBrowserHuggingFaceSearch__downloads = (): string => "下载次数";

export const LlamaCppBrowserHuggingFaceSearch__enter_a_valid_parameter_range = (): string => "请输入有效的非负数范围，最小值不能大于最大值。";

export const LlamaCppBrowserHuggingFaceSearch__filters = (): string => "搜索筛选";

export const LlamaCppBrowserHuggingFaceSearch__find_or_open_models_on_hugging_face = (): string => "搜索或指定 Hugging Face 模型";

export const LlamaCppBrowserHuggingFaceSearch__likes = (): string => "点赞数";

export const LlamaCppBrowserHuggingFaceSearch__loading_more_models = (): string => "正在加载更多模型…";

export const LlamaCppBrowserHuggingFaceSearch__new_results_start_here = (): string => "新增结果从这里开始";

export const LlamaCppBrowserHuggingFaceSearch__no_models_found = (): string => "未找到模型。";

export const LlamaCppBrowserHuggingFaceSearch__open_repository_on_hugging_face = ({ repository }: { repository: string }): string => `在 Hugging Face 上打开 ${repository}`;

export const LlamaCppBrowserHuggingFaceSearch__parameters = (): string => "参数量";

export const LlamaCppBrowserHuggingFaceSearch__results_for = ({ query }: { query: string }): string => `“${query}”的搜索结果`;

export const LlamaCppBrowserHuggingFaceSearch__search = (): string => "搜索";

export const LlamaCppBrowserHuggingFaceSearch__search_by_model_name_or_paste_a_url = (): string => "按模型名称搜索，或粘贴 URL";

export const LlamaCppBrowserHuggingFaceSearch__searching_models = (): string => "正在搜索模型…";

export const LlamaCppBrowserHuggingFaceSearch__select_a_repository_to_check_model_files = (): string => "选择仓库以检查其模型文件。";

export const LlamaCppBrowserHuggingFaceSearch__show_more = (): string => "显示更多";

export const LlamaCppBrowserHuggingFaceSearch__show_trending_models = (): string => "显示热门模型";

export const LlamaCppBrowserHuggingFaceSearch__task = (): string => "任务";

export const LlamaCppBrowserHuggingFaceSearch__updated = ({ time }: { time: string }): string => `更新于${time}`;

export const LlamaCppBrowserImportedModelRow__details = (): string => "详情";

export const LlamaCppBrowserImportedModelRow__file = (): string => "文件";

export const LlamaCppBrowserImportedModelRow__folder = (): string => "文件夹";

export const LlamaCppBrowserImportedModelRow__model_id = (): string => '模型 ID';

export const LlamaCppBrowserImportedModelRow__remove_temporary_model = (): string => "移除临时模型";

export const LlamaCppBrowserImportedModelRow__repository = (): string => "仓库";

export const LlamaCppBrowserImportedModelRow__temporary = (): string => "临时";

export const LlamaCppBrowserLocalFileRecovery__choose_the_added_model_from_the_model_list = (): string => 'After adding files or linking a folder, choose the model from the model list.';

export const LlamaCppBrowserLocalFileRecovery__could_not_open_local_model_files = (): string => 'Could not open the local model files.';

export const LlamaCppBrowserLocalFileRecovery__use_downloaded_gguf_files_or_link_a_model_folder = (): string => 'Load downloaded GGUF files or link a folder containing your models.';

export const LlamaCppBrowserLocalFileRecovery__use_local_model_files = (): string => 'Use local model files';

export const LlamaCppBrowserLocalFiles__copy_model_files_into_the_browser = (): string => "将模型文件复制到浏览器中";

export const LlamaCppBrowserLocalFiles__no_gguf_files = (): string => "未找到可添加的 GGUF 文件。";

export const LlamaCppBrowserLocalFiles__save_in_browser = (): string => "添加的文件会保存在此浏览器中。";

export const LlamaCppBrowserLocalFiles__start_now_and_save_in_background = (): string => "开始使用原始文件，同时在此浏览器中创建副本。";

export const LlamaCppBrowserLocalFiles__start_without_copying_and_save_later = (): string => "无需复制文件即可开始使用，之后可以保存到浏览器中。";

export const LlamaCppBrowserLocalFiles__use_until_page_closes = (): string => "此页面打开时可以使用添加的文件。";

export const LlamaCppBrowserMemorySettings__applies_when_a_model_loads = (): string => '加载模型时生效，实际效果取决于模型和设备。若要立即应用更改，请卸载并重新加载模型。';

export const LlamaCppBrowserMemorySettings__balanced = (): string => '均衡';

export const LlamaCppBrowserMemorySettings__could_not_save_memory_preference = (): string => '无法保存模型内存偏好。';

export const LlamaCppBrowserMemorySettings__memory_saving = (): string => '节省内存';

export const LlamaCppBrowserMemorySettings__model_memory_preference = (): string => '模型内存偏好';

export const LlamaCppBrowserMemorySettings__speed_priority = (): string => '速度优先';

export const LlamaCppBrowserModelAction__create_a_chat_close_settings_and_open_it = (): string => "同时创建一个聊天，关闭设置并打开该聊天。";

export const LlamaCppBrowserModelAction__create_chat_group = (): string => "创建聊天组";

export const LlamaCppBrowserModelAction__model_actions = (): string => "模型操作";

export const LlamaCppBrowserModelAction__set_this_model_as_the_global_default = (): string => "将此模型设为全局默认模型。";

export const LlamaCppBrowserModelLaunchEntry__check_the_model_link = (): string => "检查模型链接";

export const LlamaCppBrowserModelLaunchEntry__enter_owner_model_or_a_model_page_url = (): string => "输入 owner/model 或模型页面 URL";

export const LlamaCppBrowserModelLaunchEntry__repository_or_hugging_face_model_url = (): string => "仓库或 Hugging Face 模型 URL";

export const LlamaCppBrowserModelLaunchPrivacy__browser_not_cloud_or_native_server = (): string => "无需安装原生应用，也无需启动本地推理服务器。";

export const LlamaCppBrowserModelLaunchPrivacy__inference_in_this_browser = (): string => "推理在此浏览器内进行，而不是在云端。";

export const LlamaCppBrowserModelLaunchPrivacy__model_files_are_downloaded = (): string => "模型文件保存在此设备的浏览器内，下载时需要使用网络。";

export const LlamaCppBrowserModelLaunchPrivacy__model_files_from_hugging_face = (): string => "从Hugging Face获取模型文件";

export const LlamaCppBrowserModelLaunchPrivacy__no_apps_or_servers = (): string => "无需其他应用或服务器";

export const LlamaCppBrowserModelLaunchPrivacy__runs_on_your_device = (): string => "在你的设备上、浏览器内运行";

export const LlamaCppBrowserModelLaunchPrivacy__tools_and_other_connections = (): string => "此说明仅针对该模型的推理。工具及其他模型连接可能使用网络。";

export const LlamaCppBrowserModelLaunch__chat_settings_changed = (): string => "此聊天已使用其他设置。模型链接不会覆盖这些设置。";

export const LlamaCppBrowserModelLaunch__checking_model = (): string => "正在检查模型…";

export const LlamaCppBrowserModelLaunch__companion_needs_selection = (): string => "需要选择辅助文件。请在设置中检查文件。";

export const LlamaCppBrowserModelLaunch__could_not_prepare_model = (): string => "无法准备模型。请重试或在设置中检查文件。";

export const LlamaCppBrowserModelLaunch__global_defaults_not_saved = (): string => "聊天分组已就绪，但无法保存全局默认设置。";

export const LlamaCppBrowserModelLaunch__initializing_runtime_and_context = ({ stage }: { stage: 'runtime' | 'model-files' | 'projector' | 'context' | 'context-retry' | 'context-check' | 'lookahead' | undefined }): string => {
  switch (stage) {
  case 'runtime': return "正在准备运行环境…";
  case 'model-files': return "正在打开模型文件…";
  case 'projector': return "正在加载辅助模型…";
  case 'context': return "正在初始化模型上下文…";
  case 'context-retry': return "正在重试初始化上下文…";
  case 'context-check': return "正在检查上下文缓存…";
  case 'lookahead': return "正在准备前瞻解码…";
  case undefined: return "正在初始化运行环境和模型上下文…";
  }
};

export const LlamaCppBrowserModelLaunch__loading_model = (): string => "正在加载模型…";

export const LlamaCppBrowserModelLaunch__loading_model_weights = (): string => "正在加载模型权重";

export const LlamaCppBrowserModelLaunch__model_link_could_not_be_opened = (): string => "无法打开此模型链接。请检查仓库和变体后重试。";

export const LlamaCppBrowserModelLaunch__model_not_ready = (): string => "链接指定的模型尚未就绪。发送前请下载或修复文件。";

export const LlamaCppBrowserModelLaunch__no_installation_or_environment_setup = (): string => "无需安装，也无需配置。";

export const LlamaCppBrowserModelLaunch__quantization = (): string => "量化";

export const LlamaCppBrowserModelLaunch__ready_when_you_are = (): string => "已准备好开始聊天。";

export const LlamaCppBrowserModelLaunch__refresh_choices = (): string => "检查可用变体";

export const LlamaCppBrowserModelLaunch__retry = (): string => "重试";

export const LlamaCppBrowserModelLaunch__runs_privately_in_your_browser = (): string => "在浏览器中，私密交流";

export const LlamaCppBrowserModelLaunch__unavailable_here = (): string => "此环境无法运行模型。请在设置中查看详情。";

export const LlamaCppBrowserModelLaunch__variant_not_found = (): string => "请求的变体不存在或不唯一。未选择其他模型。";

export const LlamaCppBrowserModelLibrary__could_not_create_or_open_chat_group = (): string => "无法创建或打开聊天组。请重试。";

export const LlamaCppBrowserModelLibrary__dismiss_just_added_models = (): string => "关闭刚添加的模型提示";

export const LlamaCppBrowserModelLibrary__just_added_models = (): string => "刚添加的模型";

export const LlamaCppBrowserModelLibrary__search_models = (): string => '搜索模型';

export const LlamaCppBrowserModelParameterFilter__at_least = (): string => "至少";

export const LlamaCppBrowserModelParameterFilter__at_least_parameters = ({ count }: { count: string }): string => `${count}B及以上`;

export const LlamaCppBrowserModelParameterFilter__at_most = (): string => "至多";

export const LlamaCppBrowserModelParameterFilter__maximum_parameters_in_billions = (): string => "最大参数量（B）";

export const LlamaCppBrowserModelParameterFilter__minimum_parameters_in_billions = (): string => "最小参数量（B）";

export const LlamaCppBrowserModelParameterFilter__no_maximum = (): string => "无上限";

export const LlamaCppBrowserModelParameterFilter__no_minimum = (): string => "无下限";

export const LlamaCppBrowserModelParameterFilter__no_parameter_limit = (): string => "不限";

export const LlamaCppBrowserModelParameterFilter__parameter_count_in_billions = (): string => "参数量（B）";

export const LlamaCppBrowserModelParameterFilter__parameters_between = ({ minimum, maximum }: { minimum: string, maximum: string }): string => `${minimum}–${maximum}B`;

export const LlamaCppBrowserModelParameterFilter__up_to_parameters = ({ count }: { count: string }): string => `${count}B及以下`;

export const LlamaCppBrowserNgramTableSelect__ngram_table = (): string => 'n-gram 表';

export const LlamaCppBrowserQuantizationPicker__could_not_fetch_options = (): string => "无法获取选项，请重试。";

export const LlamaCppBrowserQuantizationPicker__fetch_options = (): string => "获取选项";

export const LlamaCppBrowserQuantizationPicker__fetching_options = (): string => "正在获取选项…";

export const LlamaCppBrowserRepositoryLayout__confirm_folder_layout = (): string => "确认文件夹结构";

export const LlamaCppBrowserRepositoryLayout__keep_models_and_companion_files_in_the_same_repository = (): string => "模型与配套文件仅在同一仓库内进行组合。";

export const LlamaCppBrowserRepositoryLayout__open_each_child_folder_as_a_repository = (): string => "将每个子文件夹作为独立仓库打开";

export const LlamaCppBrowserRepositoryLayout__open_repositories_inside_owner_folders = (): string => "按所有者文件夹内的仓库分别打开";

export const LlamaCppBrowserRepositoryLayout__open_this_folder_as_one_repository = (): string => "将此文件夹作为一个仓库打开";

export const LlamaCppBrowserRepositoryPicker__back_to_search = (): string => "Back to search";

export const LlamaCppBrowserRepositoryPicker__back_to_suggestions = (): string => "返回推荐";

export const LlamaCppBrowserRepositoryPicker__companion_files = (): string => "图像和音频的辅助文件";

export const LlamaCppBrowserRepositoryPicker__could_not_check_repository = (): string => "Could not check the repository.";

export const LlamaCppBrowserRepositoryPicker__download_companion_files = (): string => "同时下载辅助文件";

export const LlamaCppBrowserRepositoryPicker__fetching_configuration = (): string => "正在获取模型配置…";

export const LlamaCppBrowserRepositoryPicker__saved = (): string => "Saved";

export const LlamaCppBrowserRepositoryPicker__this_model_will_be_saved_in_your_browser = (): string => "This model will be downloaded and saved in your browser.";

export const LlamaCppBrowserRepositoryPreview__not_estimated = (): string => '尚未估算';

export const LlamaCppBrowserRuntimeSettings__automatic_bf16_storage = (): string => 'Automatic';

export const LlamaCppBrowserRuntimeSettings__context_size_applies_to_all_chats = (): string => "从下一次生成开始应用于所有 llama.cpp 聊天。数值越大，占用的内存越多。模型或内存限制可能使实际大小减小。";

export const LlamaCppBrowserRuntimeSettings__context_size_tokens = (): string => "上下文大小（词元）";

export const LlamaCppBrowserRuntimeSettings__could_not_save_context_size = (): string => "无法保存上下文大小。请重试。";

export const LlamaCppBrowserRuntimeSettings__could_not_save_vision_storage = (): string => 'Could not save image storage settings.';

export const LlamaCppBrowserRuntimeSettings__enter_a_whole_number_from_minimum_to_maximum = ({ minimum, maximum }: { minimum: number; maximum: number }): string => `请输入 ${minimum} 到 ${maximum} 之间的整数。`;

export const LlamaCppBrowserRuntimeSettings__image_projector_bf16_storage = (): string => 'Image projector BF16 storage';

export const LlamaCppBrowserRuntimeSettings__legacy_expand = (): string => 'legacy-expand — existing storage path';

export const LlamaCppBrowserRuntimeSettings__reset_to_default = (): string => "恢复默认值";

export const LlamaCppBrowserRuntimeSettings__retain_checked = (): string => 'retain-checked — request checked BF16 retention';

export const LlamaCppBrowserRuntimeSettings__save = (): string => "保存";

export const LlamaCppBrowserRuntimeSettings__vision_storage_applies_on_next_image_load = (): string => 'Applies when the image projector next loads. Automatic mode can retry once with legacy expansion after a BF16 retention refusal before weight allocation.';

export function LlamaCppBrowserRuntimeSettings__vision_storage_status({ capability, preference }: { capability: 'available' | 'absent' | 'incompatible' | undefined, preference: 'legacy-expand' | 'retain-checked' | undefined }): string {
  switch (capability) {
  case undefined: return 'Checking runtime storage support.';
  case 'incompatible': return 'This runtime storage API is incompatible. No other mode is used automatically.';
  case 'absent':
    switch (preference) {
    case undefined: return 'Automatic uses legacy expansion because this runtime has no retained-storage API.';
    case 'legacy-expand': return 'Selected: legacy-expand, using the existing runtime path.';
    case 'retain-checked': return 'retain-checked is selected but unavailable in this runtime. Choose legacy expansion or reset to default.';
    default: {
      const exhaustive: never = preference;
      throw new Error(String(exhaustive));
    }
    }
  case 'available':
    switch (preference) {
    case 'retain-checked': return 'Selected: retain-checked. BF16 retention is required on the next image load.';
    case 'legacy-expand': return 'Selected: legacy-expand. The existing storage path is requested on the next image load.';
    case undefined: return 'Automatic chooses a storage mode for the projector and runtime.';
    default: {
      const exhaustive: never = preference;
      throw new Error(String(exhaustive));
    }
    }
  default: {
    const exhaustive: never = capability;
    throw new Error(String(exhaustive));
  }
  }
}

export const LlamaCppBrowserSavedModelPicker__available_models = (): string => "Available models";

export const LlamaCppBrowserSavedModelPicker__could_not_read_models = (): string => "Could not read models.";

export const LlamaCppBrowserSavedModelPicker__filter_models = (): string => "Filter models";

export const LlamaCppBrowserSavedModelPicker__find_on_hugging_face = (): string => "Find on Hugging Face";

export const LlamaCppBrowserSavedModelPicker__no_saved_models_yet = (): string => "No saved models yet.";

export const LlamaCppBrowserSavedModelPicker__refresh = (): string => "Refresh";

export const LlamaCppBrowserSavedModelPicker__use_files = (): string => "Use files";

export const LlamaCppBrowserSuggestedModelRows__filter = (): string => "筛选建议的模型";

export const LlamaCppBrowserSuggestedModelRows__placeholder = (): string => "模型名称或开发者";

export const LlamaCppMemoryPanel__active_history = (): string => "现有运行时 — 在检查点更新";

export const LlamaCppMemoryPanel__change_since_latest_load_started = (): string => "自最近一次加载开始的容量变化";

export const LlamaCppMemoryPanel__ended_history = (): string => "已结束 — 历史样本";

export const LlamaCppMemoryPanel__gpu_request_note = (): string => 'GPU API request totals for this runtime. These are not current memory usage, physical RAM, VRAM, completed transfers or successful allocations. Totals do not decrease when buffers are released. 4 MiB is only a request-size bucket, not a detected browser transfer mode.';

export const LlamaCppMemoryPanel__gpu_request_totals = ({ bufferBytes, bufferCount, writeBytes, writeCount, largestWrite, largeWrites }: { bufferBytes: string, bufferCount: number, writeBytes: string, writeCount: number, largestWrite: string, largeWrites: number }): string => `GPU cumulative requests: createBuffer ${bufferBytes} / ${bufferCount} calls; writeBuffer ${writeBytes} / ${writeCount} calls; largest write ${largestWrite}; writes ≥ 4 MiB: ${largeWrites}`;

export const LlamaCppMemoryPanel__gpu_requests_since_load_started = ({ bufferBytes, bufferCount, writeBytes, writeCount }: { bufferBytes: string, bufferCount: number, writeBytes: string, writeCount: number }): string => `Requests since latest load started: createBuffer ${bufferBytes} / ${bufferCount} calls; writeBuffer ${writeBytes} / ${writeCount} calls`;

export const LlamaCppMemoryPanel__last_sample = (): string => "最后样本";

export const LlamaCppMemoryPanel__linear_memory_capacity = (): string => "Wasm 线性内存容量";

export const LlamaCppMemoryPanel__llama_cpp_browser = (): string => "浏览器内的 llama.cpp";

export const LlamaCppMemoryPanel__no_samples = (): string => "暂无运行时样本。加载模型即可开始。";

export const LlamaCppMemoryPanel__observation_note = (): string => "即使关闭面板，也会在加载和推理期间采样。容量并非堆使用量、物理 RAM 或 GPU 内存使用量。观测最大值可能遗漏峰值。此面板不会启动工作线程。";

export const LlamaCppMemoryPanel__observed_maximum = (): string => "观测最大值";

export const LmParametersEditor__default = (): string => '默认';

export const LmParametersEditor__empty_fields_use_parent_settings = (): string => "未指定的字段使用上级设置";

export const LmParametersEditor__empty_fields_use_provider_defaults = (): string => '空字段使用提供商默认值';

export const LmParametersEditor__invalid_json = (): string => 'JSON 无效';

export const LmParametersEditor__lm_parameters = (): string => 'LM 参数';

export const LmParametersEditor__max_tokens = (): string => '最大 Token 数';

export const LmParametersEditor__must_be_an_array_of_strings = (): string => '必须是字符串数组';
