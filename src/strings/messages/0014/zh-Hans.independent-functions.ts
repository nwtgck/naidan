export const ToolConfigHierarchySettings__choices = (): string => '选项';

export const ToolConfigHierarchySettings__choose_from_model_provided_options = (): string => '从模型提供的选项中选择';

export const ToolConfigHierarchySettings__off = (): string => '关闭';

export const ToolConfigHierarchySettings__on = (): string => '开启';

export const ToolConfigHierarchySettings__reset_to_defaults = (): string => '恢复默认设置';

export const ToolConfigHierarchySettings__shell = (): string => 'Shell';

export const ToolConfigHierarchySettings__shell_in_browser = (): string => '浏览器中的 Shell';

export const ToolConfigHierarchySettings__shell_settings = (): string => 'Shell 设置';

export const ToolConfigHierarchySettings__solve_math_expressions = (): string => '计算数学表达式';

export const ToolConfigHierarchySettings__tool_config_persistence_is_disabled_saved_settings_remain_active_but_changes_cannot_be_saved_here = (): string => '工具配置持久化已禁用。已保存的设置仍然有效，但无法在此处保存更改。';

export const ToolConfigHierarchySettings__turn_off_tool = ({ toolName }: { toolName: string }): string => (
  `关闭 ${toolName}`
);

export const ToolConfigHierarchySettings__turn_on_tool = ({ toolName }: { toolName: string }): string => (
  `开启 ${toolName}`
);

export const ToolConfigHierarchySettings__use_global = (): string => '使用全局设置';

export const ToolConfigHierarchySettings__use_group = (): string => '使用组设置';

export const ToolConfigHierarchySettings__wikipedia = (): string => '维基百科';

export const TransformersJsLoadingIndicator__downloading_model = ({ modelName }: { modelName: string }): string => `正在下载 ${modelName}...`;

export const TransformersJsLoadingIndicator__downloading_model_weights_from_hugging_face_this_only_happens_once_per_model = (): string => '正在从 Hugging Face 下载模型权重。每个模型只需执行一次。';

export const TransformersJsLoadingIndicator__initializing_model = ({ modelName }: { modelName: string }): string => `正在初始化 ${modelName}...`;

export const TransformersJsLoadingIndicator__loading_model_progress = ({ progress }: { progress: number }): string => `(${progress}%) 正在加载模型...`;

export const TransformersJsLoadingIndicator__loading_model_weights_into_browser_memory_for_local_inference = (): string => '正在将模型权重加载到浏览器内存中以进行本地推理。';

export const TransformersJsLoadingIndicator__model = (): string => '模型';

export const TransformersJsLoadingIndicator__on_device_execution = (): string => '设备端执行';

export const TransformersJsLoadingIndicator__transformers_js_error = (): string => 'Transformers.js 错误';

export const TransformersJsManager__about_time_remaining = ({ seconds }: { seconds: number }): string => {
  if (seconds >= 3600) {
    return `预计剩余 ${Math.ceil(seconds / 3600)} 小时`;
  }
  if (seconds >= 60) {
    return `预计剩余 ${Math.ceil(seconds / 60)} 分钟`;
  }
  return `预计剩余 ${Math.max(5, Math.ceil(seconds / 5) * 5)} 秒`;
};

export const TransformersJsManager__active = (): string => '使用中';

export const TransformersJsManager__active_model = ({ modelId }: { modelId: string }): string => `使用中的模型：${modelId}`;

export const TransformersJsManager__add_new_models = (): string => '添加新模型';

export const TransformersJsManager__ai_engine_worker_restarted_successfully = (): string => 'AI 引擎 Worker 已成功重启。';

export const TransformersJsManager__asset_details = (): string => '资源详情';

export const TransformersJsManager__browsers_often_disable_the = (): string => '对于本地文件 URL，浏览器通常会禁用';

export const TransformersJsManager__cache_api = (): string => 'Cache API';

export const TransformersJsManager__cached = (): string => "已缓存";

export const TransformersJsManager__candidate_number = ({ number, count }: { number: number; count: number }): string => `候选 ${number} / ${count}`;

export const TransformersJsManager__checking_cache = (): string => "正在检查缓存";

export const TransformersJsManager__checking_required_files = (): string => "正在检查所需文件";

export const TransformersJsManager__checking_runtime = (): string => "正在检查模型可用性";

export const TransformersJsManager__close_error_details = (): string => "关闭错误详情";

export const TransformersJsManager__complete = (): string => "已完成";

export const TransformersJsManager__could_not_determine_a_valid_model_name_from_folder_structure = (): string => '无法从文件夹结构中确定有效的模型名称。';

export const TransformersJsManager__current_candidate_download_time_remaining = ({ seconds }: { seconds: number }): string => {
  if (seconds >= 3600) {
    return `当前候选项下载：约剩 ${Math.ceil(seconds / 3600)} 小时`;
  }
  if (seconds >= 60) {
    return `当前候选项下载：约剩 ${Math.ceil(seconds / 60)} 分钟`;
  }
  return `当前候选项下载：约剩 ${Math.max(5, Math.ceil(seconds / 5) * 5)} 秒`;
};

export const TransformersJsManager__current_candidate_preparation_includes_cached_files = (): string => "当前候选项的准备进度，包括复用已下载的文件。";

export const TransformersJsManager__current_candidate_received_and_cached_bytes = ({ received, cached }: { received: string; cached: string }): string => `当前候选 — 已接收：${received}；已缓存：${cached}`;

export const TransformersJsManager__delete = (): string => '删除';

export const TransformersJsManager__delete_downloaded_model = (): string => '删除已下载的模型';

export const TransformersJsManager__delete_failed = ({ errorMessage }: { errorMessage: string }): string => `删除失败：${errorMessage}`;

export const TransformersJsManager__delete_model = (): string => '删除模型';

export const TransformersJsManager__delete_model_warning = ({ modelId }: { modelId: string }): string => `确定要删除“${modelId}”吗？这会从浏览器的本地存储中移除所有关联文件。`;

export const TransformersJsManager__deleted_model = ({ modelId }: { modelId: string }): string => `已删除模型：${modelId}`;

export const TransformersJsManager__download_complete = (): string => "下载完成";

export const TransformersJsManager__download_failed = (): string => '下载失败';

export const TransformersJsManager__download_failed_check_details_in_the_section_below = (): string => '下载失败。请在下方部分查看详情。';

export const TransformersJsManager__download_from_hugging_face = (): string => '从 Hugging Face 下载';

export const TransformersJsManager__download_model = (): string => '下载模型';

export const TransformersJsManager__downloaded_models = (): string => '已下载的模型';

export const TransformersJsManager__downloading_and_compiling = ({ progress }: { progress: number }): string => `正在下载并编译... ${progress}%`;

export const TransformersJsManager__engine_control = (): string => '引擎控制';

export const TransformersJsManager__engine_idle = (): string => '引擎空闲';

export const TransformersJsManager__engine_ready = (): string => '引擎已就绪';

export const TransformersJsManager__engine_unloaded_and_resources_released = (): string => '引擎已卸载，资源已释放。';

export const TransformersJsManager__enter_hugging_face_model_id_e_g_onnx_community_phi_4 = (): string => '输入 Hugging Face 模型 ID（例如 onnx-community/phi-4）';

export const TransformersJsManager__error = (): string => '错误';

export const TransformersJsManager__estimating_download_time = (): string => "正在估算下载剩余时间…";

export const TransformersJsManager__files_complete = ({ completed, total }: { completed: number; total: number }): string => `${total} 个文件中已完成 ${completed} 个`;

export const TransformersJsManager__filter_downloaded_models = (): string => '筛选已下载的模型...';

export const TransformersJsManager__find_more_models = (): string => '查找更多模型';

export const TransformersJsManager__for_local_file_urls_to_avoid_downloading_models_on_every_reload_use_a_local_web_server_or_the_hosted_version = (): string => '功能。为了避免每次重新加载都下载模型，请使用本地 Web 服务器或 Hosted 版本。';

export const TransformersJsManager__get_hosted_version_github = (): string => '获取 Hosted 版本 (GitHub)';

export const TransformersJsManager__hard_restart_ai_worker_engine = (): string => '强制重启 AI Worker 引擎';

export const TransformersJsManager__import_failed = ({ errorMessage }: { errorMessage: string }): string => `导入失败：${errorMessage}`;

export const TransformersJsManager__import_from_local_files = (): string => '从本地文件导入';

export const TransformersJsManager__importing_local_model = ({ progress }: { progress: number }): string => `正在导入本地模型... ${progress}%`;

export const TransformersJsManager__in_browser_ai_transformers_js_is_not_available_because_the_browser_does_not_support_or_allow_access_to = (): string => '浏览器不支持或不允许访问以下功能，因此无法使用浏览器内 AI（Transformers.js）：';

export const TransformersJsManager__in_browser_ai_transformers_js_is_not_available_in_the_standalone_build_due_to_browser_restrictions_on_web_workers_and_webassembly_when_running_from_a_local_file = (): string => '从本地文件运行时，浏览器会限制 Web Worker 和 WebAssembly，因此 Standalone 版本无法使用浏览器内 AI（Transformers.js）。';

export const TransformersJsManager__incomplete = (): string => '未完成';

export const TransformersJsManager__initializing_engine = (): string => '正在初始化引擎...';

export const TransformersJsManager__investigate = (): string => '调查';

export const TransformersJsManager__load = (): string => '加载';

export const TransformersJsManager__load_a_model_from_the_list_below_to_start_in_browser_inference = (): string => '从下方列表加载模型以开始浏览器内推理。';

export const TransformersJsManager__loading_from_local_storage = ({ progress }: { progress: number }): string => `正在从本地存储加载... ${progress > 0 ? `${progress}%` : ''}`;

export const TransformersJsManager__local_cache = (): string => '本地缓存';

export const TransformersJsManager__model_is_already_downloaded = (): string => '模型已下载。';

export const TransformersJsManager__models_are_cached_locally_in_the_browser_opfs_for_offline_use = (): string => '模型会缓存在浏览器本地 (OPFS)，以便离线使用。';

export const TransformersJsManager__no_models_downloaded_yet = (): string => '尚未下载任何模型。';

export const TransformersJsManager__no_models_match_your_filter = (): string => '没有符合筛选条件的模型。';

export const TransformersJsManager__note = (): string => '注意：';

export const TransformersJsManager__origin_private_file_system_opfs = (): string => 'Origin Private File System (OPFS)';

export const TransformersJsManager__overall_progress = (): string => '总体进度';

export const TransformersJsManager__preparing_metadata = (): string => "正在准备元数据";

export const TransformersJsManager__preset_model_paths = (): string => '预设模型路径';

export const TransformersJsManager__queued = (): string => "等待中";

export const TransformersJsManager__recalculated_after_download_restart = (): string => "文件已重新开始下载，进度已重新计算。";

export const TransformersJsManager__recalculated_after_size_update = (): string => "文件大小信息已更新，进度已重新计算。";

export const TransformersJsManager__recalculating_download_time = (): string => "正在重新估算下载剩余时间…";

export const TransformersJsManager__received_and_reused_bytes = ({ received, reused }: { received: string; reused: string }): string => `本次接收：${received}；复用已下载文件：${reused}`;

export const TransformersJsManager__refresh = (): string => '刷新';

export const TransformersJsManager__resolving_revision = (): string => "正在解析修订版本";

export const TransformersJsManager__restart = (): string => '重启';

export const TransformersJsManager__restart_ai_engine = (): string => '重启 AI 引擎';

export const TransformersJsManager__resume = (): string => '继续';

export const TransformersJsManager__retrying_with_another_candidate = (): string => "正在使用其他候选项重试";

export const TransformersJsManager__reusing_downloaded_file = (): string => "复用已下载的文件";

export const TransformersJsManager__saving = (): string => "正在保存";

export const TransformersJsManager__saving_and_checks_not_included = (): string => "不包括保存和检查模型可用性所需的时间。";

export const TransformersJsManager__select_a_folder_containing_onnx_model_files_to_import_it_into_the_browsers_storage = (): string => `选择包含 ONNX 模型文件的文件夹，将其导入浏览器存储。`;

export const TransformersJsManager__select_model_folder = (): string => '选择模型文件夹';

export const TransformersJsManager__successfully_downloaded_model = ({ modelId }: { modelId: string }): string => `下载成功：${modelId}`;

export const TransformersJsManager__successfully_imported_model = ({ modelId }: { modelId: string }): string => `模型导入成功：${modelId}`;

export const TransformersJsManager__this_will_terminate_the_current_background_worker_and_start_a_fresh_one_use_this_if_the_engine_becomes_unresponsive_or_shows_fatal_errors = (): string => '这会终止当前后台 Worker 并启动一个新的 Worker。如果引擎无响应或出现致命错误，请使用此操作。';

export const TransformersJsManager__total_size_unknown = (): string => "总大小未知";

export const TransformersJsManager__transferring = (): string => "正在下载";

export const TransformersJsManager__unknown = (): string => '未知';

export const TransformersJsManager__unload_model_and_release_resources = (): string => '卸载模型并释放资源';

export const TransformersJsManager__use_custom_id = ({ modelId }: { modelId: string }): string => `使用自定义 ID：“${modelId}”`;

export const TransformersJsManager__which_is_required_for_storing_model_files_this_often_happens_in_private_browsing_modes_or_insecure_contexts = (): string => '。存储模型文件需要此功能。这种情况通常发生在隐私浏览模式或不安全的上下文中。';

export const TransformersJsManager__writing_model_files_to_browser_local_storage_opfs = (): string => '正在将模型文件写入浏览器本地存储 (OPFS)...';

export const TransformersJsUpsell__add_manage_models = (): string => '添加/管理模型';

export const TransformersJsUpsell__local_browser_models = (): string => '本地浏览器模型';

export const TransformersJsUpsell__need_more_models_you_can_download_and_manage_local_llms_to_run_directly_in_your_browser = (): string => '需要更多模型？你可以下载和管理本地 LLM，使其直接在浏览器中运行。';

export const UnselectedChatPane__select_or_create_a_chat_to_start = (): string => '选择或创建聊天以开始';

export const VolumeCopyProgress__copy_paused_name = ({ name }: { name: string }): string => `已暂停复制：“${name}”`;

export const VolumeCopyProgress__copying_name_to_browser = ({ name }: { name: string }): string => `正在将“${name}”复制到浏览器存储空间`;

export const VolumeCopyProgress__could_not_copy_name = ({ name }: { name: string }): string => `无法复制“${name}”`;

export const VolumeCopyProgress__current_file_finishes_before_pausing = (): string => "当前正在复制的文件完成后才会暂停。";

export const VolumeCopyProgress__pause = (): string => "暂停";

export const VolumeCopyProgress__resume = (): string => "继续";

export const VolumeCopyProgress__retry = (): string => "重试";

export const VolumeCopyProgress__use_now_copy_is_not_finished = (): string => "现在即可使用此文件夹。复制到浏览器存储空间的过程尚未完成。";

export const WelcomeScreen__all_conversations_are_stored_locally = (): string => '所有对话均存储在本地。';

export const WelcomeScreen__brainstorm = (): string => '头脑风暴';

export const WelcomeScreen__code_help = (): string => '代码帮助';

export const WelcomeScreen__conversations_are_stored_in_memory = (): string => '对话存储在内存中。';

export const WelcomeScreen__data_is_cleared_on_reload = (): string => '重新加载时数据会被清除。';

export const WelcomeScreen__explain_vue_composition_api = (): string => '请说明如何在 TypeScript 中使用 Vue 3 Composition API，并提供一个简短示例。';

export const WelcomeScreen__home_automation_project_ideas = (): string => '请给我 5 个适合周末、与家庭自动化有关的创意项目点子。';

export const WelcomeScreen__summarize = (): string => '总结';

export const WelcomeScreen__summarize_local_lm_architectures = (): string => '总结各种本地 LM 架构之间的主要差异。';

export const WelcomeScreen__write_a_story = (): string => '写故事';

export const WelcomeScreen__write_a_time_travel_detective_story = (): string => '写一个以赛博朋克城市为背景、讲述时间旅行侦探的短篇故事。';

export const WelcomeScreen__your_data_stays_on_your_device = (): string => '你的数据保留在设备上。';

export const WeshToolSettings__shell = (): string => 'Shell';

export const WeshToolSettings__shell_in_browser = (): string => '浏览器中的 Shell';

export const WeshToolSettings__shell_settings = (): string => 'Shell 设置';

export const advancedTextEditor__aa = (): string => 'Aa';

export const advancedTextEditor__cancel_esc = (): string => '取消 (Esc)';

export const advancedTextEditor__chars = (): string => '字符';

export const advancedTextEditor__clear_all = (): string => '全部清除';

export const advancedTextEditor__close_editor_esc = (): string => '关闭编辑器 (Esc)';

export const advancedTextEditor__confirm_enter = (): string => '确认 (Enter)';

export const advancedTextEditor__copy_all = (): string => '全部复制';

export const advancedTextEditor__enter = (): string => 'Enter';

export const advancedTextEditor__enter_to_find_next = (): string => '按 Enter 查找下一个';

export const advancedTextEditor__esc = (): string => 'Esc';

export const advancedTextEditor__find_and_replace_with_shortcut = ({ shortcut }: { shortcut: string }): string => `查找和替换 (${shortcut})`;

export const advancedTextEditor__instance_count = ({ count }: { count: number }): string => `${count} 个实例`;

export const advancedTextEditor__lines = (): string => '行';

export const advancedTextEditor__match_case = (): string => '区分大小写';

export const advancedTextEditor__multi_edit_mode = (): string => '多重编辑模式';

export const advancedTextEditor__multi_edit_occurrence_with_shortcut = ({ shortcut }: { shortcut: string }): string => `多重编辑匹配项 (${shortcut})`;

export const advancedTextEditor__redo_with_shortcut = ({ shortcut }: { shortcut: string }): string => `重做 (${shortcut})`;

export const advancedTextEditor__renaming_text = ({ text }: { text: string }): string => `正在重命名：“${text}”`;

export const advancedTextEditor__replace = (): string => '替换';

export const advancedTextEditor__replace_all = (): string => '全部替换';

export const advancedTextEditor__replace_with = (): string => '替换为...';

export const advancedTextEditor__search = (): string => '搜索...';

export const advancedTextEditor__selection = (): string => '选择内容：';

export const advancedTextEditor__steps = (): string => '步骤';

export const advancedTextEditor__switch_to_advanced_editor = (): string => '切换到高级编辑器';

export const advancedTextEditor__switch_to_normal_textarea = (): string => '切换到普通文本区域';

export const advancedTextEditor__to_apply = (): string => '应用，按';

export const advancedTextEditor__to_cancel = (): string => '取消。';

export const advancedTextEditor__toggle_stats = (): string => '切换统计信息';

export const advancedTextEditor__toggle_word_wrap = (): string => '切换自动换行';

export const advancedTextEditor__type_to_rename_all = (): string => '输入内容以全部重命名。按';

export const advancedTextEditor__type_to_replace_all = (): string => '输入内容以全部替换...';

export const advancedTextEditor__undo_with_shortcut = ({ shortcut }: { shortcut: string }): string => `撤销 (${shortcut})`;

export const advancedTextEditor__updating = (): string => '正在更新...';

export const advancedTextEditor__use_regex = (): string => '使用正则表达式';

export const advancedTextEditor__words = (): string => '单词';

export const audioGeneration__add_reference_files = (): string => "Add audio files";

export const audioGeneration__advanced_model_selection = (): string => "高级模型选择";

export const audioGeneration__advanced_settings = (): string => "Generation settings";

export const audioGeneration__all_models_help = (): string => "适用于元数据缺失、格式未知或读取失败的情况。未识别的模型仍可选择，但生成时仍会验证模型，并可能提示不支持。";

export const audioGeneration__audio_generation = (): string => "Audio generation";

export const audioGeneration__audio_model = (): string => "Audio model";

export const audioGeneration__audio_processor = (): string => "Audio companion processor";

export const audioGeneration__automatic_profile = (): string => "自动";

export const audioGeneration__backbone_temperature = (): string => "Backbone temperature";

export const audioGeneration__backbone_top_k = (): string => "Backbone top K";

export const audioGeneration__backbone_top_p = (): string => "Backbone top P";

export const audioGeneration__cancel_and_discard = (): string => "Cancel and discard";

export const audioGeneration__capture_preview = (): string => "Get audio so far";

export const audioGeneration__captured_steps = (): string => "Completed steps in this audio";

export const audioGeneration__check_parameters = (): string => "Check the model, text, reference file and numeric limits.";

export const audioGeneration__checking_local_model_metadata = (): string => "正在检查本地模型元数据…";

export const audioGeneration__choose_model = (): string => "Choose an imported model";

export const audioGeneration__clear_reference = (): string => "Clear reference";

export const audioGeneration__context_full = (): string => "The prompt needs more context. Shorten the text/reference or increase the context size.";

export const audioGeneration__context_help = (): string => "这是请求的上下文大小。实际分配不超过模型的训练上下文，内存不足时可能缩小。更大的上下文会占用更多内存，但不会加快生成。它与音频生成步数上限是不同的设置。";

export const audioGeneration__context_tokens = (): string => "Context tokens";

export const audioGeneration__copy_failed_select_text = (): string => "无法自动复制。请选择文本并手动复制。";
