export const NotFoundPage__returning_to_home = (): string => "正在返回首页…";

export const OllamaManagementView__ollama_runtime = (): string => 'Ollama 运行时';

export const OllamaManagementView__view_and_unload_models_currently_held_in_memory_by_this_ollama_server = (): string => '查看并卸载此 Ollama 服务器当前保存在内存中的模型。';

export const OllamaPsView__checking = (): string => '正在检查…';

export const OllamaPsView__context_length = ({ length }: { length: string }): string => `${length} 上下文`;

export const OllamaPsView__could_not_load_running_models = (): string => '无法加载正在运行的模型。';

export const OllamaPsView__digest = (): string => '摘要';

export const OllamaPsView__enter_an_ollama_endpoint_url_to_view_running_models = (): string => '输入 Ollama 端点 URL 以查看正在运行的模型。';

export const OllamaPsView__expires_at = ({ dateTime }: { dateTime: string }): string => `到期时间 ${dateTime}`;

export const OllamaPsView__expires_in_minutes = ({ minutes }: { minutes: number }): string => `${minutes} 分钟后到期`;

export const OllamaPsView__expires_soon = (): string => '即将到期';

export const OllamaPsView__families = (): string => '系列';

export const OllamaPsView__family = (): string => '系列';

export const OllamaPsView__format = (): string => '格式';

export const OllamaPsView__kept_indefinitely = (): string => '无限期保留';

export const OllamaPsView__loaded_count = ({ count }: { count: number }): string => `已加载 ${count} 个`;

export const OllamaPsView__loaded_models = (): string => '已加载的模型';

export const OllamaPsView__loaded_models_remain_available_until_their_keep_alive_period_expires = (): string => '已加载的模型会保持可用，直到其 keep-alive 期限到期。';

export const OllamaPsView__loading_models = (): string => '正在加载模型…';

export const OllamaPsView__memory_size = ({ size }: { size: string }): string => `${size} 内存`;

export const OllamaPsView__model = (): string => '模型';

export const OllamaPsView__model_details = (): string => '模型详情';

export const OllamaPsView__model_details_aria = ({ modelName }: { modelName: string }): string => `${modelName} 详情`;

export const OllamaPsView__model_unload_requested = ({ modelName }: { modelName: string }): string => `已请求卸载 ${modelName}`;

export const OllamaPsView__model_unloaded = ({ modelName }: { modelName: string }): string => `已卸载 ${modelName}`;

export const OllamaPsView__models_appear_here_after_ollama_loads_them_for_a_request = (): string => 'Ollama 为请求加载模型后，模型会显示在这里。';

export const OllamaPsView__models_currently_using_system_or_video_memory = (): string => '当前正在使用系统内存或显存的模型。';

export const OllamaPsView__no_models_are_currently_loaded = (): string => '当前没有已加载的模型。';

export const OllamaPsView__not_checked = (): string => '未检查';

export const OllamaPsView__parent_model = (): string => '父模型';

export const OllamaPsView__refresh = (): string => '刷新';

export const OllamaPsView__refresh_to_check_this_ollama_server = (): string => '刷新以检查此 Ollama 服务器。';

export const OllamaPsView__refreshing = (): string => '正在刷新…';

export const OllamaPsView__running_models = (): string => '正在运行的模型';

export const OllamaPsView__running_ollama_models = (): string => '正在运行的 Ollama 模型';

export const OllamaPsView__try_again = (): string => '重试';

export const OllamaPsView__unavailable = (): string => '不可用';

export const OllamaPsView__unload = (): string => '卸载';

export const OllamaPsView__unload_requested = (): string => '已请求卸载';

export const OllamaPsView__unload_requested_ollama_may_keep_showing_this_model_until_active_requests_finish_refresh_to_check_again = (): string => '已请求卸载。在活动请求完成前，Ollama 可能仍会显示此模型；刷新以再次检查。';

export const OllamaPsView__unloading = (): string => '正在卸载…';

export const OllamaPsView__vram_size = ({ size }: { size: string }): string => `${size} 显存`;

export const OnBoardingModalV2LocalModelInput__could_not_open_local_model_files = (): string => '无法打开模型文件。';

export const OnBoardingModalV2LocalModelInput__load_model = (): string => '加载模型';

export const OnBoardingModalV2ModelSources__download_a_model = (): string => "下载模型";

export const OnBoardingModalV2ModelSources__download_and_run_models_in_these_naidan_sites = (): string => "以下Naidan网站可在应用内完成模型的下载和运行。";

export const OnBoardingModalV2ModelSources__download_and_use_in_naidan = (): string => "在Naidan内下载并使用";

export const OnBoardingModalV2ModelSources__download_from_hugging_face = (): string => "从Hugging Face下载";

export const OnBoardingModalV2ModelSources__enter_a_valid_parameter_range = (): string => "请输入有效的参数量范围。";

export const OnBoardingModalV2ModelSources__find_models_on_hugging_face = (): string => "在Hugging Face上查找模型";

export const OnBoardingModalV2ModelSources__find_models_with_a_parameter_range_on_hugging_face = ({ minimum, maximum }: { minimum: string, maximum: string }): string => `在Hugging Face上查找参数量为${minimum}–${maximum}B的模型`;

export const OnBoardingModalV2ModelSources__find_models_with_at_least_billion_parameters_on_hugging_face = ({ count }: { count: string }): string => `在Hugging Face上查找参数量不低于${count}B的模型`;

export const OnBoardingModalV2ModelSources__find_models_with_up_to_billion_parameters_on_hugging_face = ({ count }: { count: string }): string => `在Hugging Face上查找参数量不超过${count}B的模型`;

export const OnBoardingModalV2ModelSources__load_the_downloaded_gguf_files_here = (): string => '可以在上方区域加载从Naidan外部下载的GGUF文件。';

export const OnBoardingModalV2__could_not_open_connection_settings = (): string => "无法打开连接设置。请重试。";

export const OnBoardingModalV2__could_not_open_model_files_view = (): string => "无法打开模型文件页面。请重试。";

export const OnBoardingModalV2__download_and_run_in_naidan = (): string => "在Naidan内下载并运行模型。";

export const OnBoardingModalV2__model_files = (): string => "本地模型";

export const OnBoardingModalV2__model_source = (): string => "模型来源";

export const OnBoardingModalV2__try_a_model = (): string => "挑选并试用";

export const OnBoardingModalV2__use_downloaded_model_files = (): string => "使用已下载的模型文件";

export const OnboardingModal__add_header = (): string => '添加请求头';

export const OnboardingModal__back = (): string => '返回';

export const OnboardingModal__cancel = (): string => '取消';

export const OnboardingModal__check_connection = (): string => '检查连接';

export const OnboardingModal__connecting = (): string => '正在连接...';

export const OnboardingModal__connection_attempt_cancelled = (): string => '连接尝试已取消。';

export const OnboardingModal__custom_http_headers = (): string => '自定义 HTTP 请求头';

export const OnboardingModal__default_model = (): string => '默认模型';

export const OnboardingModal__do_not_have_a_server = (): string => '还没有服务器？';

export const OnboardingModal__endpoint_configuration = (): string => '端点配置';

export const OnboardingModal__enter_existing_server_url = (): string => '* 如果已经运行 Ollama 或 llama-server，只需在左侧输入 URL。';

export const OnboardingModal__enter_valid_url = (): string => '请输入有效的 URL（例如 localhost:11434）';

export const OnboardingModal__experimental = (): string => '实验性';

export const OnboardingModal__failed_to_connect = (): string => '无法连接到端点。';

export const OnboardingModal__failed_to_save_settings = (): string => '设置保存失败。';

export const OnboardingModal__get_started = (): string => '开始使用';

export const OnboardingModal__help_and_guide = (): string => '帮助与指南';

export const OnboardingModal__in_browser_ai = (): string => '浏览器内 AI';

export const OnboardingModal__llama_cpp_browser = (): string => "llama.cpp";

export const OnboardingModal__name = (): string => '名称';

export const OnboardingModal__ollama = (): string => 'Ollama';

export const OnboardingModal__openai_compatible = (): string => 'OpenAI 兼容';

export const OnboardingModal__quick_presets = (): string => '快速预设';

export const OnboardingModal__run_models_in_browser = (): string => '使用 Transformers.js 在浏览器中本地运行模型，无需服务器。';

export const OnboardingModal__select_a_model = (): string => '选择模型';

export const OnboardingModal__settings_can_be_changed_later = (): string => '稍后可以在设置菜单中更改这些设置。';

export const OnboardingModal__settings_saved_for_local_inference = (): string => '这些设置将作为本地推理配置保存。';

export const OnboardingModal__setup_endpoint = (): string => '设置端点';

export const OnboardingModal__setup_endpoint_description = (): string => '设置本地或远程 LM 端点以开始聊天。';

export const OnboardingModal__successfully_connected = (): string => '连接成功！';

export const OnboardingModal__transformers_js = (): string => 'Transformers.js';

export const OnboardingModal__value = (): string => '值';

export const OpenSourceLicenseFilter__clear_search = (): string => '清除搜索';

export const OpenSourceLicenseFilter__filter_by_name = (): string => '按名称筛选…';

export const OpenSourceLicenseFilter__filter_licenses = (): string => '筛选许可证';

export const OpenSourceLicenses__matching_packages = ({ count, total }: { count: number; total: number }): string => `共 ${total} 个软件包，显示 ${count} 个`;

export const OpenSourceLicenses__no_matching_packages = (): string => '没有匹配的软件包。';

export const PWAManager__app_ready_to_work_offline = (): string => '应用已可离线使用';

export const PWAManager__reopen_to_use_offline = (): string => "离线文件已准备好。请重新打开应用以离线使用。";

export const PWAUpdateNotification__applying_update = (): string => '正在应用更新…';

export const PWAUpdateNotification__preparing_update = (): string => '发现更新 — 正在准备…';

export const PWAUpdateNotification__reload_to_update = (): string => '重新加载所有 Naidan 标签页以更新';

export const PWAUpdateNotification__temporary_online_update = (): string => "通过网络立即切换到新版。离线使用可能会暂时不可用。";

export const PromptApiPreparationProgress__downloading_browser_provided_model = (): string => '正在下载浏览器提供的模型…';

export const PromptApiPreparationProgress__downloading_browser_provided_model_progress = ({ progress }: { progress: number }): string => (
  `正在下载浏览器提供的模型：${progress}%`
);

export const PromptApiPreparationProgress__preparing_browser_provided_model = (): string => '正在准备浏览器提供的模型…';

export const PromptApiStatus__browser_provided_language_models_are_not_available_in_this_browser = (): string => '此浏览器无法使用浏览器提供的语言模型。';

export const PromptApiStatus__browser_provided_model_is_not_available_on_this_device = (): string => '浏览器提供的模型目前无法在此设备上使用。';

export const PromptApiStatus__browser_provided_model_is_ready = (): string => '浏览器提供的模型已就绪。';

export const PromptApiStatus__browser_reported_model_unavailable = (): string => '你的浏览器支持 LanguageModel API，但目前无法提供语言模型。浏览器未报告确切原因。';

export const PromptApiStatus__browser_returned_an_error_while_checking_availability = (): string => '浏览器在检查模型是否可用时返回了错误。';

export const PromptApiStatus__browser_returned_an_error_while_preparing_model = (): string => '浏览器在下载或准备模型时返回了错误。';

export const PromptApiStatus__checking_browser_provided_language_model_availability = (): string => '正在检查浏览器提供的语言模型是否可用…';

export const PromptApiStatus__chrome_148_or_later_desktop = (): string => 'Google Chrome 148 或更高版本（桌面版）';

export const PromptApiStatus__chrome_gpu_with_4_gb_vram_or_less = (): string => 'VRAM 为 4 GB 或更少的 GPU。';

export const PromptApiStatus__common_reasons_include = (): string => '常见原因包括：';

export const PromptApiStatus__could_not_check_browser_provided_model_availability = (): string => '无法检查浏览器提供的模型是否可用。';

export const PromptApiStatus__edge_canary_or_dev_138_or_later_with_prompt_api_flag = (): string => 'Microsoft Edge Canary 或 Dev 138.0.3309.2 或更高版本，并启用 Prompt API 标志';

export const PromptApiStatus__edge_gpu_with_less_than_5_5_gb_vram_for_phi_4_mini = (): string => '使用默认 Phi-4-mini 模型时，VRAM 少于 5.5 GB 的 GPU。';

export const PromptApiStatus__if_unavailable_in_a_supported_browser = (): string => '如果在受支持的浏览器中仍不可用';

export const PromptApiStatus__language_model_api_was_not_detected = (): string => '此浏览器未检测到 LanguageModel API。';

export const PromptApiStatus__less_than_16_gb_ram_or_fewer_than_4_cpu_cores_for_cpu_inference = (): string => '使用 CPU 推理时，RAM 少于 16 GB 或 CPU 核心少于 4 个。';

export const PromptApiStatus__less_than_required_free_space_on_browser_profile_volume = ({ browser, gigabytes }: { browser: string; gigabytes: number }): string => (
  `包含 ${browser} 配置文件的卷上可用空间少于 ${gigabytes} GB。`
);

export const PromptApiStatus__metered_or_unavailable_network_during_initial_download = (): string => '初次下载时使用了按流量计费或不可用的网络连接。';

export const PromptApiStatus__model_download_may_require_an_unmetered_network = (): string => '当前网络连接可能不允许下载模型。';

export const PromptApiStatus__model_download_may_require_more_free_space = (): string => '可用存储空间可能不足以下载并保留模型。';

export const PromptApiStatus__model_preparation_failed = (): string => '浏览器提供的模型准备失败。';

export const PromptApiStatus__operating_system_or_hardware_requirements_may_not_be_met = (): string => '可能不满足操作系统或硬件要求。';

export const PromptApiStatus__prepare_browser_provided_model = (): string => '准备浏览器提供的模型';

export const PromptApiStatus__prompt_api_may_be_disabled_by_browser_settings_flags_or_policy = (): string => 'Prompt API 可能被浏览器设置、实验性标志或组织策略禁用。';

export const PromptApiStatus__required_edge_experimental_flags_are_not_enabled = (): string => '所需的 Edge 实验性标志未启用。';

export const PromptApiStatus__supported_browsers = (): string => '支持以下浏览器。';

export const PromptApiStatus__supported_browsers_and_requirements = (): string => '支持的浏览器和要求';

export const PromptApiStatus__technical_details = (): string => '技术详情';

export const PromptApiStatus__try_again = (): string => '重试';

export const PromptApiStatus__unsupported_operating_system_or_device = (): string => '不受支持的操作系统或设备。';

export const PromptApiStatus__unsupported_operating_system_or_device_performance_class = (): string => '不受支持的操作系统或设备性能等级。';

export const ProviderProfilePreview__configuration_preview = (): string => '配置预览';

export const ProviderProfilePreview__endpoint_url = (): string => '端点 URL';

export const ProviderProfilePreview__headers = (): string => '请求头';

export const ProviderProfilePreview__lm_params = (): string => 'LM 参数';

export const ProviderProfilePreview__none = (): string => '无';

export const ProviderProfilePreview__provider_and_model = (): string => '提供商和模型';

export const ProviderProfilePreview__system_prompt = (): string => '系统提示词';

export const ProviderProfilesTab__delete_profile = (): string => '删除配置文件';

export const ProviderProfilesTab__go_to_connection_to_create_one = (): string => '前往“连接”创建一个';

export const ProviderProfilesTab__no_default_model = (): string => '没有默认模型';

export const ProviderProfilesTab__no_profiles_saved_yet = (): string => '尚未保存任何配置文件。';

export const ProviderProfilesTab__profile_was_deleted = ({ profileName }: { profileName: string }): string => (
  `已删除配置文件“${profileName}”`
);

export const ProviderProfilesTab__provider_profiles = (): string => '提供商配置文件';

export const ProviderProfilesTab__rename_profile = (): string => '重命名配置文件';

export const ProviderProfilesTab__save_and_switch_provider_configurations = (): string => '轻松保存并切换不同的 AI 提供商配置。';

export const ProviderProfilesTab__title_model = ({ modelId }: { modelId: string }): string => (
  `标题：${modelId}`
);

export const ProviderProfilesTab__undo = (): string => '撤销';

export const ReasoningSettings__default = (): string => '默认';

export const ReasoningSettings__effort_levels_may_be_ignored_by_some_models = (): string => '* 某些模型可能会忽略推理强度级别。';

export const ReasoningSettings__high = (): string => '高';

export const ReasoningSettings__low = (): string => '低';

export const ReasoningSettings__med = (): string => '中';

export const ReasoningSettings__medium = (): string => '中';

export const ReasoningSettings__off = (): string => '关闭';

export const ReasoningSettings__think = (): string => '思考';

export const RecentChatsModal__filter = (): string => '筛选';

export const RecentChatsModal__filter_recent_chats = (): string => '筛选最近的聊天…';

export const RecentChatsModal__navigate = (): string => '导航';

export const RecentChatsModal__no_chats_match_filter = (): string => '没有符合筛选条件的聊天。';

export const RecentChatsModal__no_recent_chats = (): string => '没有最近的聊天。';

export const RecentChatsModal__off = (): string => '关';

export const RecentChatsModal__on = (): string => '开';

export const RecentChatsModal__peek = (): string => '快速查看';

export const RecentChatsModal__preview = (): string => '预览';

export const RecentChatsModal__select = (): string => '选择';

export const RecipeExportModal__aa = (): string => 'Aa';

export const RecipeExportModal__add_rule = (): string => '添加规则';

export const RecipeExportModal__append = (): string => '追加';

export const RecipeExportModal__clear = (): string => '清除';

export const RecipeExportModal__copied_to_clipboard = (): string => '已复制到剪贴板！';

export const RecipeExportModal__copy_recipe_json = (): string => '复制配方 JSON';

export const RecipeExportModal__description = (): string => '说明';

export const RecipeExportModal__include_custom_instructions_in_the_recipe = (): string => '在配方中包含自定义指令...';

export const RecipeExportModal__invalid_regular_expression = (): string => '正则表达式无效';

export const RecipeExportModal__live_recipe_preview = (): string => '实时配方预览';

export const RecipeExportModal__model_matching_rules_regex = (): string => '模型匹配规则（正则表达式）';

export const RecipeExportModal__no_matching_rules_recipe_will_use_the_default_model = (): string => '没有匹配规则。配方将使用默认模型。';

export const RecipeExportModal__override = (): string => '覆盖';

export const RecipeExportModal__parent_prompt_cleared = (): string => '上级提示词已清除';

export const RecipeExportModal__recipe_editor = (): string => '配方编辑器';

export const RecipeExportModal__recipe_name = (): string => '配方名称';

export const RecipeExportModal__recipe_system_prompt = (): string => '配方系统提示词';

export const RecipeExportModal__regex = (): string => '正则表达式';

export const RecipeExportModal__temperature_top_p_and_other_lm_parameters_are_automatically_included_from_your_current_group_overrides = (): string => '当前组中覆盖的温度、Top-P 和其他 LM 参数会自动包含在内。';

export const RecipeExportModal__this_recipe_will_explicitly_clear_any_inherited_system_instructions = (): string => '此配方会明确清除所有继承的系统指令。';

export const RecipeExportModal__toggle_case_sensitivity = (): string => '切换大小写敏感';

export const RecipeExportModal__what_makes_this_recipe_special = (): string => '这个配方有什么特别之处？';

export const RecipeImportTab__chat_group_name = (): string => '聊天组名称';

export const RecipeImportTab__detected_recipes = ({ recipeCount }: { recipeCount: number }): string => (
  `检测到的配方（${recipeCount}）`
);

export const RecipeImportTab__import_chat_group_recipes = (): string => '从 JSON 导入预定义的聊天组设置（提示词、参数和模型规则）。';

export const RecipeImportTab__import_selected = (): string => '导入所选项';

export const RecipeImportTab__model_selection = (): string => '模型选择';
