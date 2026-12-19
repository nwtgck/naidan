export const DeveloperCspDiagnostics__none = (): string => 'None';

export const DeveloperCspDiagnostics__observed_headers = (): string => 'HTTP headers from this host';

export const DeveloperCspDiagnostics__only_for_development_never_for_security = (): string => 'Only for testing Naidan during development. This does not improve security and must never be used for security purposes.';

export const DeveloperCspDiagnostics__only_meta_added_through_naidan_is_listed = (): string => 'This records meta CSP actually added to the page through the Naidan API. Meta added manually in developer tools is outside its scope.';

export const DeveloperCspDiagnostics__only_part_of_the_policy_was_added = (): string => 'Only part of the policy was added. Reload before trying again.';

export const DeveloperCspDiagnostics__original_value_length = (): string => 'Original value length:';

export const DeveloperCspDiagnostics__parse_result = (): string => 'Parse result';

export const DeveloperCspDiagnostics__policy_could_not_be_observed = (): string => 'The policy could not be observed. Ordinary UI hints are omitted.';

export const DeveloperCspDiagnostics__policy_has_not_been_fetched = (): string => 'The policy has not been fetched.';

export const DeveloperCspDiagnostics__privacy_fetch_additions_confirmed = (): string => 'Additions confirmed';

export const DeveloperCspDiagnostics__privacy_fetch_confirmation_pending = (): string => 'Awaiting confirmation';

export const DeveloperCspDiagnostics__privacy_fetch_confirmation_pending_description = (): string => 'The addition result is not yet confirmed. Sending the policies alone does not confirm their addition.';

export const DeveloperCspDiagnostics__privacy_fetch_confirmation_unavailable = (): string => 'Confirmation unavailable';

export const DeveloperCspDiagnostics__privacy_fetch_confirmation_unavailable_description = (): string => 'Only the prefix shown here is confirmed. The state of later additions could not be confirmed.';

export const DeveloperCspDiagnostics__privacy_fetch_confirmed_meta_prefix = ({ confirmed, requested }: { confirmed: number, requested: number }): string => `Confirmed meta prefix: ${confirmed} of ${requested}.`;

export const DeveloperCspDiagnostics__privacy_fetch_meta_application = (): string => 'Meta additions to privacy-fetch';

export const DeveloperCspDiagnostics__privacy_fetch_meta_confirmation_limits = (): string => 'This confirms meta additions only. It does not reproduce restrictions before initial document loading, separate Workers, or directives unsupported in meta.';

export const DeveloperCspDiagnostics__privacy_fetch_not_ready = (): string => 'Not ready';

export const DeveloperCspDiagnostics__privacy_fetch_not_ready_description = (): string => 'The document has not been created or is still preparing. Changing this setting does not create it.';

export const DeveloperCspDiagnostics__report_only_does_not_block = (): string => 'Report-only policies do not block connections.';

export const DeveloperCspDiagnostics__save_and_add_meta_csp = (): string => 'Save and add meta CSP';

export const DeveloperCspDiagnostics__saved_development_meta_csp_value = (): string => 'Saved development meta CSP';

export const DeveloperCspDiagnostics__saved_meta_csp_display_is_truncated = (): string => 'The saved value is long; only the first 65,536 characters are shown.';

export const DeveloperCspDiagnostics__saved_meta_is_added_now_and_on_future_loads = (): string => 'Saving adds meta CSP to this page and applies the latest saved value on future page loads.';

export const DeveloperCspDiagnostics__saving_meta_csp = (): string => 'Saving…';

export const DeveloperCspDiagnostics__setting_saved = (): string => 'Setting saved.';

export const DeveloperOpenStateLinks__choose_data_to_omit = (): string => '选择生成的 URL 中要省略的数据。';

export const DeveloperOpenStateLinks__copied_url_for_host = ({ host }: { host: string }): string => (
  `已复制 ${host} 的 URL`
);

export const DeveloperOpenStateLinks__copy_url_for_host = ({ host }: { host: string }): string => (
  `复制 ${host} 的 URL`
);

export const DeveloperOpenStateLinks__curated = (): string => '精选';

export const DeveloperOpenStateLinks__develop_branch = (): string => 'develop 分支';

export const DeveloperOpenStateLinks__exclude_attachments = (): string => '排除附件';

export const DeveloperOpenStateLinks__exclude_chat_history = (): string => '排除聊天历史记录';

export const DeveloperOpenStateLinks__exclude_chats = (): string => '排除聊天';

export const DeveloperOpenStateLinks__excluded_data = (): string => '已排除的数据';

export const DeveloperOpenStateLinks__failed_to_copy_state_url = ({ errorMessage }: { errorMessage: string }): string => (
  `复制当前状态 URL 失败：${errorMessage}`
);

export const DeveloperOpenStateLinks__failed_to_open_state_url = ({ errorMessage }: { errorMessage: string }): string => (
  `打开当前状态 URL 失败：${errorMessage}`
);

export const DeveloperOpenStateLinks__local_only = (): string => '仅本地';

export const DeveloperOpenStateLinks__open_current_state = (): string => '打开当前状态';

export const DeveloperOpenStateLinks__open_host = ({ host }: { host: string }): string => (
  `打开 ${host}`
);

export const DeveloperOpenStateLinks__open_state_description = (): string => '使用与“通过 URL 分享”相同的 URL 导入格式，在另一个部署中打开此存储状态。';

export const DeveloperOpenStateLinks__production = (): string => '生产环境';

export const DeveloperOpenStateLinks__standard = (): string => '标准';

export const DeveloperOpenStateLinks__state_contents = (): string => '状态内容';

export const DeveloperTab__clear_all = (): string => '全部清除';

export const DeveloperTab__clear_all_cache_storage = (): string => '清除所有缓存存储';

export const DeveloperTab__clear_cache_storage_warning = (): string => '确定要删除浏览器 Cache Storage API 中的所有条目吗？下次重新加载时，应用将重新下载所有资源。';

export const DeveloperTab__confirm_data_reset = (): string => '确认重置数据';

export const DeveloperTab__could_not_save_offline_files = (): string => "无法保存离线文件。请更新应用，或在联网后重试。";

export const DeveloperTab__create_long_sample_chat = (): string => '创建长示例聊天';

export const DeveloperTab__create_sample_chat = (): string => '创建示例聊天';

export const DeveloperTab__danger_zone = (): string => '危险区域';

export const DeveloperTab__debug_and_testing = (): string => '调试与测试';

export const DeveloperTab__deletes_cache_storage_entries = (): string => '删除浏览器 Cache Storage API 中的所有条目';

export const DeveloperTab__developer_tools = (): string => '开发者工具';

export const DeveloperTab__execute_reset = (): string => '执行重置';

export const DeveloperTab__experimental_features = (): string => '实验性功能';

export const DeveloperTab__offline_files_saved = (): string => "已保存离线文件";

export const DeveloperTab__perform_window_reload = (): string => '执行一次简单的窗口重新加载';

export const DeveloperTab__reload_application = (): string => '重新加载应用';

export const DeveloperTab__reset = (): string => '重置';

export const DeveloperTab__reset_all_app_data_warning = (): string => '确定要重置所有应用数据吗？这将删除当前存储位置中的所有聊天、聊天组和设置。';

export const DeveloperTab__reset_all_application_data = (): string => '重置所有应用数据';

export const DeveloperTab__reset_data_provider_warning = ({ storageType }: { storageType: string }): string => (
  `此操作无法撤销。它会永久删除 ${storageType} 提供程序中存储的所有聊天记录、聊天组和设置。`
);

export const DeveloperTab__sample_conversations_description = (): string => '添加示例对话，用于渲染检查和长对话导航测试。';

export const DeveloperTab__save_remaining_app_files_for_offline_use = (): string => "保存其余应用文件以供离线使用";

export const DeveloperTab__saving_offline_files = (): string => "正在保存离线文件…";

export const DeveloperTab__simulate_pwa_update = (): string => '模拟 PWA 更新';

export const DeveloperTab__toggle_update_notification = (): string => '切换更新通知以进行测试';

export const DeveloperToolsPanel__audio_response_investigation = (): string => "音频响应调查";

export const DeveloperToolsPanel__check_the_standalone_runtime = (): string => "检查独立版的运行情况。";

export const DeveloperToolsPanel__check_transformers_model_compatibility = (): string => "无需下载完整模型即可检查兼容性。";

export const DeveloperToolsPanel__compare_audio_responses = (): string => "比较同一音频生成的响应。";

export const DeveloperToolsPanel__developer_settings = (): string => "开发者设置";

export const DeveloperToolsPanel__hosted_version_only = (): string => "仅托管版可用。";

export const DeveloperToolsPanel__image_generation_investigation = (): string => "图像生成调查";

export const DeveloperToolsPanel__investigations = (): string => "调查";

export const DeveloperToolsPanel__llama_cpp_inference_diagnostics = (): string => "llama.cpp 推理诊断";

export const DeveloperToolsPanel__measure_audio_transcription = (): string => "检查音频文件或录音的识别结果和处理时间。";

export const DeveloperToolsPanel__measure_image_generation = (): string => "检查生成速度和运行状态。";

export const DeveloperToolsPanel__measure_saved_lm_models = (): string => "检查已保存模型的性能和运行状态。";

export const DeveloperToolsPanel__open_advanced_settings = (): string => "打开高级设置和开发者功能。";

export const DeveloperToolsPanel__settings = (): string => "设置";

export const DeveloperToolsPanel__standalone_verification = (): string => "独立版验证";

export const DeveloperToolsPanel__standalone_version_only = (): string => "仅独立版可用。";

export const DeveloperToolsPanel__transcription_investigation = (): string => "语音转写调查";

export const DeveloperToolsPanel__transformers_model_support_investigation = (): string => "Transformers.js 模型支持调查";

export const DevelopmentMetaCspRecovery__clear_saved_meta_csp_setting = (): string => 'Clear saved setting';

export const DevelopmentMetaCspRecovery__clearing_saved_meta_csp = (): string => 'Clearing…';

export const DevelopmentMetaCspRecovery__close_notice = (): string => '关闭提示';

export const DevelopmentMetaCspRecovery__could_not_clear_saved_setting = (): string => 'The saved setting could not be cleared. Try again.';

export const DevelopmentMetaCspRecovery__development_meta_csp = (): string => 'Development CSP';

export const DevelopmentMetaCspRecovery__development_only_never_for_security = (): string => 'Not for security use';

export const DevelopmentMetaCspRecovery__setting_cleared_current_meta_remains = (): string => 'Setting cleared; meta on this page remains active.';

export const DevelopmentMetaCspRecovery__storage_changed_try_again = (): string => 'The storage changed. Try again.';

export const EditorV4__close_find = (): string => '关闭查找';

export const EditorV4__document_counts = ({ lines, characters, words }: { lines: number, characters: number, words: number }): string => (
  `${lines} 行 · ${characters} 个字符 · ${words} 个词`
);

export const EditorV4__document_statistics = (): string => '文档统计';

export const EditorV4__editor_options = (): string => '编辑器选项';

export const EditorV4__emacs_key_bindings = (): string => 'Emacs 键绑定';

export const EditorV4__find_in_document = (): string => '在文档中查找';

export const EditorV4__find_match_position = ({ index, count }: { index: number, count: number }): string => (
  `第 ${index} 项，共 ${count} 项`
);

export const EditorV4__find_next = (): string => '下一个匹配项';

export const EditorV4__find_previous = (): string => '上一个匹配项';

export const EditorV4__invalid_regular_expression = (): string => '正则表达式无效';

export const EditorV4__line_and_column = ({ line, column }: { line: number, column: number }): string => (
  `第 ${line} 行，第 ${column} 列`
);

export const EditorV4__line_numbers = (): string => '行号';

export const EditorV4__match_case = (): string => '区分大小写';

export const EditorV4__redo = (): string => '重做';

export const EditorV4__replace_all = (): string => '全部替换';

export const EditorV4__replace_current = (): string => '替换当前匹配项';

export const EditorV4__replace_with = (): string => '替换为';

export const EditorV4__replacement_too_large = (): string => '一次操作中要替换的字符过多';

export const EditorV4__search_timed_out = (): string => '搜索超时';

export const EditorV4__search_unavailable = (): string => '无法使用搜索功能';

export const EditorV4__select_all_occurrences = (): string => '选择所有匹配项';

export const EditorV4__select_next_occurrence = (): string => '将下一个匹配项添加到选区';

export const EditorV4__selected_characters = ({ count }: { count: number }): string => (
  `已选 ${count} 个字符`
);

export const EditorV4__text_editor = (): string => '文本编辑器';

export const EditorV4__toggle_replace_field = (): string => '显示或隐藏替换框';

export const EditorV4__undo = (): string => '撤消';

export const EditorV4__use_regular_expression = (): string => '使用正则表达式';

export const EditorV4__word_wrap = (): string => '自动换行';

export const EndpointPresetButtons__connection_presets = (): string => '连接预设';

export const EngineResourcesPanel__about_memory_sampling = (): string => '关于内存测量';

export const EngineResourcesPanel__by_engine = (): string => '按引擎';

export const EngineResourcesPanel__compute_buffers = (): string => '计算缓冲区';

export const EngineResourcesPanel__could_not_release_engine = (): string => "无法释放引擎资源。";

export const EngineResourcesPanel__could_not_release_model = (): string => '无法释放此模型。';

export const EngineResourcesPanel__could_not_stop_engine_yet = (): string => "暂时无法停止引擎。请重试。";

export const EngineResourcesPanel__dedicated_worker = (): string => "专用 Worker";

export const EngineResourcesPanel__engine_wide_webgpu_buffers = (): string => '引擎共用的 WebGPU 缓冲区';

export const EngineResourcesPanel__image_model = (): string => '图像生成模型';

export const EngineResourcesPanel__inference_running = (): string => "正在推理";

export const EngineResourcesPanel__inference_state = (): string => '推理状态';

export const EngineResourcesPanel__kv_cache = (): string => 'KV 缓存';

export const EngineResourcesPanel__kv_cache_within_state = (): string => '推理状态中的 KV 缓存';

export const EngineResourcesPanel__loaded_models = ({ count }: { count: number }): string => `已加载模型：${count} 个`;

export const EngineResourcesPanel__loading_model = (): string => '正在加载';

export const EngineResourcesPanel__memory_data_unavailable = (): string => '无法获取内存信息';

export const EngineResourcesPanel__memory_details = (): string => '内存详情';

export const EngineResourcesPanel__memory_not_measured = (): string => '未测量';

export const EngineResourcesPanel__memory_sample_note = (): string => "查看此标签页连接的资源。仅在空闲时测量内存。图像模型管理器的设备缓冲区显示同一模型上次手动测量的值。";

export const EngineResourcesPanel__model_list_unavailable = (): string => '无法查看模型列表';

export const EngineResourcesPanel__model_manager_device_buffers = (): string => '模型管理器的设备缓冲区';

export const EngineResourcesPanel__model_projector = (): string => '模型投影器';

export const EngineResourcesPanel__model_webgpu_buffers = (): string => '模型的 WebGPU 缓冲区';

export const EngineResourcesPanel__model_weights = (): string => '模型权重';

export const EngineResourcesPanel__no_loaded_models = (): string => '没有已加载的模型';

export const EngineResourcesPanel__nothing_loaded = (): string => "未加载";

export const EngineResourcesPanel__other_loaded_models = ({ count }: { count: number }): string => `其他已加载模型：${count} 个`;

export const EngineResourcesPanel__partial_memory_capacity = ({ capacity }: { capacity: string }): string => `${capacity}（部分测量）`;

export const EngineResourcesPanel__processing = (): string => "处理中";

export const EngineResourcesPanel__refresh_information = (): string => '刷新信息';

export const EngineResourcesPanel__release = (): string => "释放";

export const EngineResourcesPanel__release_all = (): string => "全部释放";

export const EngineResourcesPanel__releasing = (): string => "正在释放…";

export const EngineResourcesPanel__resources_loaded = (): string => "资源已加载";

export const EngineResourcesPanel__shared_and_dedicated_workers = (): string => "共享和专用 Worker";

export const EngineResourcesPanel__shared_worker = (): string => "共享 Worker";

export const EngineResourcesPanel__speech_recognition_model = (): string => '语音识别模型';

export const EngineResourcesPanel__stop_and_release = (): string => "停止并释放";

export const EngineResourcesPanel__stop_and_release_all = (): string => "停止并全部释放";

export const EngineResourcesPanel__stop_inference_and_release = (): string => "停止推理并释放";

export const EngineResourcesPanel__stop_inference_and_release_all = (): string => "停止推理并全部释放";

export const EngineResourcesPanel__unavailable = (): string => "不可用";

export const EngineResourcesPanel__voice_conversation_model = (): string => '语音对话模型';

export const EngineResourcesPanel__wasm_bar_scale = ({ capacity }: { capacity: string }): string => `Wasm 刻度：0–${capacity}`;

export const EngineResourcesPanel__wasm_linear_memory = (): string => "Wasm 线性内存";

export const EngineResourcesPanel__webgpu_buffer_capacity_note = (): string => 'WebGPU 数值表示已跟踪的缓冲区容量。实际释放的物理内存量可能不同。';

export const EngineResourcesPanel__webgpu_buffers_to_release = ({ capacity }: { capacity: string }): string => `待释放的 WebGPU 缓冲区 · ${capacity}`;

export const EngineResourcesPanel__webgpu_measurement_unsupported = (): string => '不支持 WebGPU 测量';

export const EngineResourcesPanel__webgpu_not_in_use = (): string => '未使用 WebGPU';

export const ExperimentalFeatureRow__details = (): string => '详情';

export const ExperimentalFeatureRow__details_for = ({ title }: { title: string }): string => `${title} 详情`;

export const ExperimentalFeatureRow__disabled = (): string => '已禁用';

export const ExperimentalFeatureRow__enabled = (): string => '已启用';

export const FeatureFlagsSettings__cancel = (): string => '取消';

export const FeatureFlagsSettings__disable_fake_lm = (): string => '禁用 Fake LM 调试模式';

export const FeatureFlagsSettings__disable_folders = (): string => '禁用文件夹';

export const FeatureFlagsSettings__disable_move_chat_on_send = (): string => '禁用发送后移动聊天';

export const FeatureFlagsSettings__disable_shell = (): string => '禁用浏览器中的 Shell';

export const FeatureFlagsSettings__disable_tool_config_persistence = (): string => '禁用工具配置持久化';

export const FeatureFlagsSettings__enable = (): string => '启用';

export const FeatureFlagsSettings__enable_experimental_feature = (): string => '启用实验性功能？';

export const FeatureFlagsSettings__enable_fake_lm = (): string => '启用 Fake LM 调试模式';

export const FeatureFlagsSettings__enable_folders = (): string => '启用文件夹';

export const FeatureFlagsSettings__enable_move_chat_on_send = (): string => '启用发送后移动聊天';

export const FeatureFlagsSettings__enable_shell = (): string => '启用浏览器中的 Shell';

export const FeatureFlagsSettings__enable_tool_config_persistence = (): string => '启用工具配置持久化';

export const FeatureFlagsSettings__experimental_feature_warning = (): string => '此功能处于实验阶段。未来更新可能包含破坏性更改，或移除与此标志引入的数据和行为的兼容性。';

export const FeatureFlagsSettings__fake_lm_debug_mode = (): string => 'Fake LM 调试模式';

export const FeatureFlagsSettings__features_may_change = (): string => '实验性功能可能会在未来版本中更改或移除。启用前请查看详细信息。';

export const FeatureFlagsSettings__folders = (): string => '文件夹';

export const FeatureFlagsSettings__folders_disabled_details = (): string => '已对此浏览器配置文件禁用。启用后可恢复“文件夹”标签页并再次访问已保存的文件夹。';

export const FeatureFlagsSettings__folders_enabled_details = (): string => '此浏览器配置文件默认启用。禁用后会隐藏“文件夹”标签页，但不会更改已保存的文件夹数据。';

export const FeatureFlagsSettings__generation_speed = (): string => "生成速度";

export const FeatureFlagsSettings__hosted_build_only = (): string => '仅限托管版。独立版不包含 Fake LM。';

export const FeatureFlagsSettings__move_chat_disabled_details = (): string => '默认禁用。如果较长的聊天列表使当前聊天难以找到，可启用此功能。';

export const FeatureFlagsSettings__move_chat_enabled_details = (): string => '发送消息后，聊天会移动到所在组的顶部。顶层聊天会移动到聊天组下方。';
