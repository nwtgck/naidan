export const FeatureFlagsSettings__move_chat_on_send = (): string => '发送后移动聊天';

export const FeatureFlagsSettings__moves_active_chat_after_send = (): string => '发送消息后移动当前聊天。';

export const FeatureFlagsSettings__saves_tool_settings = (): string => '保存全局、聊天组和聊天的工具设置。';

export const FeatureFlagsSettings__shell_disabled_details = (): string => '已对此浏览器配置文件禁用。启用后可将浏览器中的 Shell 恢复到聊天工具菜单。';

export const FeatureFlagsSettings__shell_enabled_details = (): string => '此浏览器配置文件默认启用。禁用后会从聊天工具菜单中隐藏浏览器中的 Shell。';

export const FeatureFlagsSettings__shell_in_browser = (): string => '浏览器中的 Shell';

export const FeatureFlagsSettings__shows_folders_tab = (): string => '在设置中显示“文件夹”标签页。';

export const FeatureFlagsSettings__shows_generation_speed_in_chat = (): string => "在聊天消息旁显示生成速度。";

export const FeatureFlagsSettings__shows_shell_in_chat_tools = (): string => '在聊天工具菜单中显示浏览器中的 Shell。';

export const FeatureFlagsSettings__tool_config_persistence = (): string => '工具配置持久化';

export const FeatureFlagsSettings__tool_persistence_disabled_details = (): string => '已保存的设置仍然有效。全局和聊天组设置为只读，新聊天中的更改仅在当前浏览器会话期间有效。';

export const FeatureFlagsSettings__tool_persistence_enabled_details = (): string => '全局、聊天组和聊天的覆盖设置都会持久保存。禁用后，新的聊天更改仅在运行时有效，同时保留已保存设置。';

export const FeatureFlagsSettings__use_fake_lm_endpoint = ({ endpointUrl }: { endpointUrl: string }): string => (
  `将 ${endpointUrl} 用作 OpenAI 兼容或 Ollama 端点。`
);

export const FeatureFlagsSettings__uses_bundled_fake_lm = (): string => '使用随附的 Fake LM 进行端点测试。';

export const FeatureFlagsSettings__view_token_counts_and_measurement_intervals = (): string => "还可查看输出词元数和测量区间。测量值会保留到重新加载为止。";

export const FileExplorerBinaryPreview__byte_offset = (): string => "字节偏移";

export const FileExplorerBinaryPreview__byte_range = ({ start, end }: { start: number, end: number }): string => `字节 ${start.toLocaleString("zh-Hans")}–${end.toLocaleString("zh-Hans")}`;

export const FileExplorerBinaryPreview__file_changed = (): string => "文件已更改。请重新打开文件以读取更多字节。";

export const FileExplorerBinaryPreview__first_bytes = ({ count }: { count: number }): string => `显示前 ${count.toLocaleString('zh-Hans')} 个字节`;

export const FileExplorerBinaryPreview__go_to_offset = (): string => "跳转";

export const FileExplorerBinaryPreview__show_as_text = (): string => '以文本显示';

export const FileExplorerBinaryPreview__show_more = (): string => "显示更多";

export const FileExplorerDelimitedView__could_not_display_as_a_table = (): string => '无法显示为表格。';

export const FileExplorerDelimitedView__no_complete_rows_to_display = (): string => '没有可显示的完整行。';

export const FileExplorerDelimitedView__row_column = ({ row, column }: { row: number; column: number }): string => `第 ${row} 行，第 ${column} 列`;

export const FileExplorerDelimitedView__save_table_changes = (): string => '保存表格更改';

export const FileExplorerDelimitedView__show_more_rows = (): string => '显示更多行';

export const FileExplorerDelimitedView__showing_part_of_the_file = (): string => '正在显示文件的一部分。';

export const FileExplorerFileContent__save_as_utf8 = (): string => '请另存为 UTF-8 副本以保留原文件。';

export const FileExplorerFileContent__use_one_of_these_file_extensions = ({ extensions }: { extensions: string }): string => (
  `请选择以下文件扩展名之一（${extensions}）。`
);

export const FileExplorerFileView__resize_tree = (): string => '调整文件夹树宽度';

export const FileExplorerImageView__could_not_load_image = (): string => '无法加载图片。';

export const FileExplorerImageView__edit_image = (): string => '编辑图像';

export const FileExplorerImageView__fit_image = (): string => '适应图片';

export const FileExplorerImageView__zoom_in = (): string => '放大';

export const FileExplorerImageView__zoom_out = (): string => '缩小';

export const FileExplorerModelView__architecture = (): string => '架构';

export const FileExplorerModelView__copied = (): string => '已复制';

export const FileExplorerModelView__copy_value = (): string => '复制值';

export const FileExplorerModelView__edit_value = (): string => '编辑值';

export const FileExplorerModelView__failed_to_copy_value = (): string => '无法复制值';

export const FileExplorerModelView__failed_to_prepare_metadata_changes = (): string => '无法准备元数据更改';

export const FileExplorerModelView__failed_to_read_metadata_value = (): string => '无法读取元数据值';

export const FileExplorerModelView__failed_to_read_model = (): string => '无法读取模型详细信息';

export const FileExplorerModelView__file_offset = (): string => '文件偏移量';

export const FileExplorerModelView__gguf_version = (): string => 'GGUF 版本';

export const FileExplorerModelView__metadata = (): string => '元数据';

export const FileExplorerModelView__next_page = (): string => '下一页';

export const FileExplorerModelView__original_shape = (): string => '原始形状';

export const FileExplorerModelView__original_value = (): string => '原始值';

export const FileExplorerModelView__overview = (): string => '概览';

export const FileExplorerModelView__previous_page = (): string => '上一页';

export const FileExplorerModelView__review_and_save = (): string => '检查并保存';

export const FileExplorerModelView__shard = (): string => '分片';

export const FileExplorerModelView__tensor_shape = (): string => '形状';

export const FileExplorerModelView__tensors = (): string => '张量';

export const FileExplorerModelView__tokenizer = (): string => '分词器';

export const FileExplorerModelView__value = (): string => '值';

export const FileExplorerModelView__value_is_not_set = (): string => '未设置值';

export const FileExplorerNewFileDialog__an_empty_file_with_this_name_exists = (): string => '此文件夹中已有同名空文件。请使用其他名称重试。';

export const FileExplorerNewFileDialog__paste_one_file_at_a_time = (): string => '每次只能粘贴一个文件。';

export const FileExplorerNewFileDialog__paste_text_or_a_file = (): string => '在此处粘贴文本或文件';

export const FileExplorerNewFileDialog__remove_attachment = (): string => '移除附件';

export const FileExplorerPatchView__change = (): string => '更改内容';

export const FileExplorerPatchView__new_line = (): string => '新行号';

export const FileExplorerPatchView__no_newline_at_end_of_file = (): string => '文件末尾没有换行符';

export const FileExplorerPatchView__old_line = (): string => '原行号';

export const FileExplorerPatchView__showing_source = (): string => '正在显示补丁源文本';

export const FileExplorerPreviewPanel__resize_preview = (): string => '调整预览宽度';

export const FileExplorerPreviewPanel__showing_the_beginning_of_this_file = (): string => "正在显示文件的开头部分。";

export const FileExplorerTextWrapButton__wrap_text = (): string => '自动换行';

export const GenerationSpeed__always_show_token_count_and_interval = (): string => "始终显示输出词元数和测量区间";

export const GenerationSpeed__could_not_save_display_settings = (): string => "无法保存显示设置，请重试。";

export const GenerationSpeed__enable_again_in_developer_settings = (): string => "可在「设置 > 开发者 > 实验性功能」中重新启用显示。";

export const GenerationSpeed__generation_details = (): string => "生成详情";

export const GenerationSpeed__generation_number = ({ n }: { n: number }): string => `第 ${n} 次生成`;

export const GenerationSpeed__input_tokens = (): string => "输入词元数";

export const GenerationSpeed__llama_cpp_server_timings = (): string => "llama.cpp server 生成中计量";

export const GenerationSpeed__llama_cpp_server_timings_help = (): string => "在启用生成速度显示时，从下一次回复开始应用的全局设置。自动检测会检查 /props；无法确认时使用原有计量方式。";

export const GenerationSpeed__llama_cpp_server_timings_mode = ({ mode }: { mode: 'auto' | 'enabled' | 'disabled' }): string => {
  switch (mode) {
  case 'auto': return "自动检测";
  case 'enabled': return "始终请求";
  case 'disabled': return "不请求";
  default: {
    const exhaustive: never = mode;
    throw new Error(`Unhandled timings mode: ${exhaustive}`);
  }
  }
};

export const GenerationSpeed__llama_cpp_server_timings_warning = (): string => "“始终请求”会向聊天使用的所有 OpenAI 兼容连接发送 timings_per_token。不支持的服务器可能拒绝生成。";

export const GenerationSpeed__measured_interval = ({ value }: { value: string }): string => `测量 ${value} 秒`;

export const GenerationSpeed__measured_units = ({ unit }: { unit: 'tokens' | 'characters' }): string => ({ tokens: "测量词元数", characters: "接收字符数" }[unit]);

export const GenerationSpeed__measurement_description = ({ measurement }: { measurement: 'ollama_eval' | 'llama_cpp_predicted' | 'worker_sample_interval' | 'client_request' | 'received_text' }): string => ({
  ollama_eval: "根据Ollama报告的输出数量和生成时间计算。不包含工具执行和输入处理时间。",
  llama_cpp_predicted: "llama.cpp server的生成计时数据。不包含工具执行和输入处理时间。",
  worker_sample_interval: "根据Worker内的词元采样间隔计算，不含首个词元和生成结束词元。包含运行和传输开销，并非仅原生计算速度。",
  client_request: "根据报告的词元用量和请求时间计算的近似有效速度。包含等待、输入处理、网络和客户端开销，并非解码速度。",
  received_text: "按Unicode码点数计算的近似文本接收速度，包含可获取的思考内容和流式工具参数。包含网络和客户端延迟，并非词元生成速度。",
}[measurement]);

export const GenerationSpeed__measurement_interval = (): string => "测量区间";

export const GenerationSpeed__not_measured = (): string => "未测量";

export const GenerationSpeed__output_token_count = ({ value }: { value: string }): string => `输出 ${value} tok`;

export const GenerationSpeed__output_tokens = (): string => "输出词元数";

export const GenerationSpeed__rate = ({ value, unit, approximate }: { value: string, unit: 'tokens' | 'characters', approximate: boolean }): string => `${approximate ? '≈' : ''}${value} ${{ tokens: 'tok/s', characters: "字符/s" }[unit]}`;

export const GenerationSpeed__scope = ({ scope, live, nCalls }: { scope: 'current' | 'turn' | 'last' | 'last_sample', live: boolean, nCalls: number }): string  => {
  if (live) {
    return "测量中 · 当前生成";
  }
  switch (scope) {
  case 'last_sample': return "已完成 · 最后一次测量值";
  case 'turn': return "已完成 · 合并模型调用";
  case 'current': case 'last': return nCalls === 1 ? "生成完成" : "已完成 · 最后一次模型调用";
  default: {
    const exhaustive: never = scope;
    throw new Error(`Unhandled scope: ${exhaustive}`);
  }
  }
};

export const GenerationSpeed__seconds = ({ value }: { value: string }): string => `${value} 秒`;

export const GenerationSpeed__show_generation_speed = (): string => "显示生成速度";

export const GenerationSpeed__speed = (): string => "速度";

export const GenerationSpeed__token_count_and_measurement_interval = (): string => "词元数和测量区间";

export const GlobalSearchModal__all = (): string => '全部';

export const GlobalSearchModal__alt_branch = (): string => '其他分支';

export const GlobalSearchModal__assistant = (): string => '助手';

export const GlobalSearchModal__chat = (): string => '聊天';

export const GlobalSearchModal__chat_count = ({ count }: { count: number }): string => (
  `${count} 个聊天`
);

export const GlobalSearchModal__chats_found = ({ count }: { count: number }): string => (
  `找到 ${count} 个聊天`
);

export const GlobalSearchModal__clear_all_filters = (): string => '清除所有筛选条件';

export const GlobalSearchModal__context = (): string => '上下文';

export const GlobalSearchModal__current_thread = (): string => '当前对话线程';

export const GlobalSearchModal__filter_by_group = (): string => '按组筛选';

export const GlobalSearchModal__filtered_chat = (): string => '筛选的聊天';

export const GlobalSearchModal__full = (): string => '全部';

export const GlobalSearchModal__groups = (): string => '组';

export const GlobalSearchModal__navigate = (): string => '导航';

export const GlobalSearchModal__no_groups_available = (): string => '没有可用的组';

export const GlobalSearchModal__no_results_for = ({ query }: { query: string }): string => (
  `未找到“${query}”的结果`
);

export const GlobalSearchModal__off = (): string => '关';

export const GlobalSearchModal__on = (): string => '开';

export const GlobalSearchModal__peek = (): string => '快速查看';

export const GlobalSearchModal__preview = (): string => '预览';

export const GlobalSearchModal__role = (): string => '角色';

export const GlobalSearchModal__scanning_content = (): string => '正在扫描内容…';

export const GlobalSearchModal__search = (): string => '搜索';

export const GlobalSearchModal__search_chats_and_messages = (): string => '搜索聊天和消息…';

export const GlobalSearchModal__select = (): string => '选择';

export const GlobalSearchModal__title_only = (): string => '仅标题';

export const GlobalSearchModal__total_matches = ({ count }: { count: number }): string => (
  `共 ${count} 个匹配项`
);

export const GlobalSearchModal__type_to_search = (): string => '输入内容以搜索…';

export const GlobalSearchModal__user = (): string => '用户';

export const GlobalToolsSettings__global_settings = (): string => '全局设置';

export const GlobalToolsSettings__tool_defaults_can_be_overridden = (): string => '为每个聊天设置默认值。聊天组和单个聊天可以分别覆盖每个工具。';

export const GlobalToolsSettings__tool_settings_may_reset_after_updates = (): string => '工具设置属于实验性功能，可能在 Naidan 更新后恢复为默认值。';

export const GlobalToolsSettings__tools = (): string => '工具';

export const HistoryManipulationModal__add_first_message = (): string => '添加第一条消息';

export const HistoryManipulationModal__add_message_after = (): string => '在后面添加消息';

export const HistoryManipulationModal__append_message = (): string => '追加消息';

export const HistoryManipulationModal__apply_changes = (): string => '应用更改';

export const HistoryManipulationModal__applying_changes_creates_a = (): string => '应用更改会从根节点创建一个';

export const HistoryManipulationModal__attach_media = (): string => '附加媒体';

export const HistoryManipulationModal__branch_saved_retry_system_prompt = (): string => "分支已保存。请重新应用系统提示词。";

export const HistoryManipulationModal__chat_changed_your_edits_are_kept = (): string => '聊天已更改或仍在更新，因此无法保存这些编辑。编辑内容仍保留在此处。请先复制需要的内容，再关闭并重新打开编辑器。';

export const HistoryManipulationModal__chat_system_prompt = (): string => '聊天系统提示词';

export const HistoryManipulationModal__copy_message = (): string => '复制消息';

export const HistoryManipulationModal__discard = (): string => '放弃';

export const HistoryManipulationModal__enter_system_prompt_content = (): string => '输入系统提示词内容…';

export const HistoryManipulationModal__forge_empty_history = (): string => '创建空历史记录';

export const HistoryManipulationModal__from_the_root_the_original_conversation_remains_preserved = (): string => '。原始对话将保留。';

export const HistoryManipulationModal__inherited = (): string => '已继承';

export const HistoryManipulationModal__manipulate_full_chat_history_a_new_branch_will_be_created = (): string => '编辑完整的聊天历史记录。将创建一个新分支。';

export const HistoryManipulationModal__message_list = (): string => '消息列表';

export const HistoryManipulationModal__new_branch = (): string => '新分支';

export const HistoryManipulationModal__no_system_prompt_inherited = (): string => '没有继承的系统提示词。';

export const HistoryManipulationModal__parent_prompt_cleared = (): string => '上级提示词已清除';

export const HistoryManipulationModal__remove_message = (): string => '删除消息';

export const HistoryManipulationModal__retry_system_prompt = (): string => "重新应用系统提示词";

export const HistoryManipulationModal__super_edit = (): string => '超级编辑';

export const HistoryManipulationModal__switch_role = (): string => '切换角色';

export const HistoryManipulationModal__system_prompt_changes_apply_to_all_branches = (): string => "系统提示词的更改会应用于此聊天的所有分支。";

export const HistoryManipulationModal__system_prompt_resolution = (): string => '系统提示词解析结果';

export const HistoryManipulationModal__this_chat_will_not_use_any_system_instructions = (): string => '此聊天不会使用任何系统指令。';

export const HistoryManipulationModal__thoughts = (): string => '思考';

export const HistoryManipulationModal__type_message_content = (): string => '输入消息内容…';

export const HomeWelcome__chat_groups = (): string => "聊天分组";

export const HomeWelcome__conversations_are_stored_on_this_device = (): string => "对话保存在此设备上。";

export const HomeWelcome__conversations_in_memory_are_cleared_on_reload = (): string => "对话保存在内存中，重新加载此页面后会清除。";

export const HomeWelcome__could_not_create_chat_try_again = (): string => "无法创建聊天，请重试。";

export const HomeWelcome__could_not_open_chat_try_again = (): string => "无法打开聊天，请重试。";

export const HomeWelcome__extract_zip_and_open_index_html_in_your_browser = (): string => "解压 ZIP 后，在浏览器中直接打开 index.html（file://）。";

export const HomeWelcome__how_to_open_the_portable_html_edition = (): string => "如何打开便携式 HTML 版";

export const HomeWelcome__most_recently_updated = (): string => "按更新时间排序";

export const HomeWelcome__no_http_server_setup_required = (): string => "无需设置 HTTP 服务器。";

export const HomeWelcome__recent_chats = (): string => "最近的聊天";

export const HomeWelcome__start_a_new_chat = (): string => "开始新聊天";

export const HttpHeadersEditor__add_header = (): string => "添加请求头";

export const HttpHeadersEditor__http_headers = (): string => "HTTP 请求头";

export const HttpHeadersEditor__name = (): string => "名称";

export const HttpHeadersEditor__remove_header = (): string => "移除请求头";

export const HttpHeadersEditor__value = (): string => "值";

export const HuggingFaceDownloadFailureHint__hints_for_resolving_this_error = (): string => 'Hints for resolving this error';

export const ImageBenchmarkResult__generated_image = (): string => '生成的图像';

export const ImageBenchmarkResult__image_memory_limit_reached = (): string => '已达到该批次的图像内存上限，未保留此图像。';

export const ImageBenchmarkResult__image_not_retained = (): string => '未保留此次运行的最终图像。';

export const ImageBenchmarkResult__no_image = (): string => '此次运行没有可用的最终图像。';

export const ImageCompositionFields__model_configuration_slot = (): string => "模型配置槽位";

export const ImageCompositionFields__shared = (): string => "共用";

export const ImageCompositionModeSelect__input_mode = (): string => "输入方式";

export const ImageConjuringLoader__generating_image = (): string => '正在生成图像...';

export const ImageConjuringLoader__generating_images = (): string => '正在生成图像...';

export const ImageConjuringLoader__image_count = ({ current, total }: { current: number; total: number }): string => `图像 ${current} / ${total}`;

export const ImageConjuringLoader__steps = (): string => '步';

export const ImageDownloadButton__download_image = (): string => '下载图像';

export const ImageDownloadButton__embed_prompt_seed_etc = (): string => '嵌入提示词、种子等。';

export const ImageDownloadButton__more_options = (): string => '更多选项';

export const ImageDownloadButton__not_supported_for_this_format = (): string => '此格式不支持';

export const ImageDownloadButton__with_metadata = (): string => '包含元数据';

export const ImageDownloadMenu__download = (): string => "下载";

export const ImageDownloadMenu__download_options = (): string => "下载选项";

export const ImageDownloadMenu__downloaded_copy_only = (): string => "仅适用于下载的副本，已保存的图像保持不变。";

export const ImageDownloadMenu__image_format = (): string => "图像格式";

export const ImageDownloadMenu__include_generation_settings = (): string => "嵌入生成设置";

export const ImageEditor__apply_resize = (): string => '应用调整大小';

export const ImageEditor__black = (): string => '黑色';

export const ImageEditor__close = (): string => '关闭';

export const ImageEditor__close_and_discard_unsaved_changes = (): string => '有未保存的更改。确定要关闭并放弃这些更改吗？';

export const ImageEditor__crop = (): string => '裁剪';

export const ImageEditor__crop_to_selection = (): string => '裁剪到选择区域';
