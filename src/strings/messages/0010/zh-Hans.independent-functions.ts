export const LmParametersEditor__presence_penalty = (): string => '存在惩罚';

export const LmParametersEditor__reset_all = (): string => '全部重置';

export const LmParametersEditor__reset_to_default = (): string => '重置为默认值';

export const LmParametersEditor__stop_sequences_json_array = (): string => '停止序列（JSON 数组）';

export const LmParametersEditor__temperature = (): string => '温度';

export const LmParametersEditor__top_p = (): string => 'Top P';

export const LmToolsSettings__changes_apply_to_this_browser_session_only_while_tool_config_persistence_is_disabled = (): string => '工具配置持久化被禁用时，更改仅适用于此浏览器会话。';

export const LmToolsSettings__failed_to_save_chat_tool_settings = (): string => '无法保存聊天工具设置。';

export const LocalModelPreparation__local_files = (): string => "本地文件";

export const LocalModelSelectionDialog__cancel = (): string => '取消';

export const LocalModelSelectionDialog__choose_a_model_configuration = (): string => '选择模型配置';

export const LocalModelSelectionDialog__could_not_start_the_model_try_again = (): string => '无法启动模型。请重试。';

export const LocalModelSelectionDialog__start = (): string => '开始';

export const LocalModelSelectionDialog__these_files_contain_multiple_model_configurations = (): string => '请选择要使用的模型配置。';

export const Logo__naidan_logo = (): string => 'Naidan 徽标';

export const MessageActions__compare_versions = (): string => '比较版本';

export const MessageActions__copied = (): string => '已复制！';

export const MessageActions__copy_link = (): string => '复制链接';

export const MessageActions__copy_message = (): string => '复制消息';

export const MessageActions__copy_raw = (): string => '复制原始内容';

export const MessageActions__edit_message = (): string => '编辑消息';

export const MessageActions__failed_to_copy_message_link = (): string => '复制消息链接失败。';

export const MessageActions__fork_chat = (): string => '分支聊天';

export const MessageActions__message_link_copied = (): string => '消息链接已复制到剪贴板。';

export const MessageActions__more_actions = (): string => '更多操作';

export const MessageActions__more_message_tools = (): string => '更多消息工具';

export const MessageActions__regenerate_response = (): string => '重新生成回复';

export const MessageActions__resend_message = (): string => '重新发送消息';

export const MessageDiffModal__base = (): string => '基准';

export const MessageDiffModal__comparing_base_version = ({ version }: { version: number }): string => (
  `正在比较基准 v${version}`
);

export const MessageDiffModal__copied = (): string => '已复制！';

export const MessageDiffModal__copy_result = (): string => '复制结果';

export const MessageDiffModal__copy_this_version = (): string => '复制此版本';

export const MessageDiffModal__diff_on = (): string => '差异比较已开启';

export const MessageDiffModal__exclude_from_diff = (): string => '从差异比较中排除';

export const MessageDiffModal__include = (): string => '包括';

export const MessageDiffModal__include_in_diff = (): string => '包括在差异比较中';

export const MessageDiffModal__loading_more_versions = (): string => '正在加载更多版本...';

export const MessageDiffModal__message_history_and_compare = (): string => '消息历史记录与比较';

export const MessageDiffModal__off = (): string => '关闭';

export const MessageDiffModal__reset_selection = (): string => '重置选择';

export const MessageDiffModal__select_versions_to_compare_differences = (): string => '选择要比较差异的版本';

export const MessageDiffModal__skip = (): string => '跳过';

export const MessageDiffModal__target = (): string => '目标';

export const MessageDiffModal__target_version = ({ version }: { version: number }): string => (
  `目标 v${version}`
);

export const MessageEditBranchAction__choose_how_to_branch = (): string => "选择分支方式";

export const MessageEditBranchAction__generate_a_reply_after_saving = (): string => "保存后生成回复。";

export const MessageEditBranchAction__save_and_branch = (): string => "保存并创建分支";

export const MessageEditBranchAction__save_without_generating_a_reply = (): string => "保存但不生成回复。";

export const MessageItem__cancel = (): string => '取消';

export const MessageItem__clear = (): string => '清除';

export const MessageItem__clear_all_text = (): string => '清除所有文本';

export const MessageItem__download_image = (): string => '下载图像';

export const MessageItem__generation_failed = (): string => '生成失败';

export const MessageItem__high = (): string => '高';

export const MessageItem__image_generated = (): string => '图像已生成。';

export const MessageItem__image_missing = ({ fileName, fileSize }: { fileName: string; fileSize: string }): string => (
  `图像缺失（${fileName}）- ${fileSize}`
);

export const MessageItem__low = (): string => '低';

export const MessageItem__medium = (): string => '中';

export const MessageItem__more_message_tools = (): string => '更多消息工具';

export const MessageItem__off = (): string => '关闭';

export const MessageItem__open_advanced_editor = (): string => '打开高级编辑器';

export const MessageItem__options_tools = (): string => '选项/工具';

export const MessageItem__retry = (): string => '重试';

export const MessageItem__send_and_branch = (): string => '发送并分支';

export const MessageItem__stop_generation = (): string => '停止生成';

export const MessageItem__think = (): string => '思考';

export const MessageItem__think_disabled = (): string => '思考：已禁用';

export const MessageItem__think_effort_note = ({ effortLabel }: { effortLabel: string }): string => (
  `思考：${effortLabel} 强度\n（注意：某些模型可能会忽略特定强度级别）`
);

export const MessageItem__tools = (): string => '工具';

export const MessageItem__update_and_branch = (): string => '更新并分支';

export const MessageItem__you = (): string => '你';

export const MessagePartsEditor__add_part = (): string => "添加部分";

export const MessagePartsEditor__arguments_are_not_valid_json = (): string => "参数不是有效的 JSON。";

export const MessagePartsEditor__arguments_json = (): string => "参数（JSON）";

export const MessagePartsEditor__attachment = (): string => "附件";

export const MessagePartsEditor__call_id = (): string => "调用 ID";

export const MessagePartsEditor__cancelled = (): string => "已取消";

export const MessagePartsEditor__complete = (): string => "完成";

export const MessagePartsEditor__could_not_apply_the_edit_your_draft_is_kept = (): string => "无法应用编辑。草稿已保留。";

export const MessagePartsEditor__created_at = (): string => "创建时间";

export const MessagePartsEditor__duplicate_part = (): string => "复制";

export const MessagePartsEditor__error_code = (): string => "错误代码";

export const MessagePartsEditor__executing = (): string => "正在执行";

export const MessagePartsEditor__failed = (): string => "失败";

export const MessagePartsEditor__file_name = (): string => "文件名";

export const MessagePartsEditor__file_unavailable = (): string => "文件不可用";

export const MessagePartsEditor__interruption = (): string => "生成中断";

export const MessagePartsEditor__message_details = (): string => "消息详情";

export const MessagePartsEditor__move_part_down = (): string => "下移部分";

export const MessagePartsEditor__move_part_up = (): string => "上移部分";

export const MessagePartsEditor__next_version = (): string => "下一版本";

export const MessagePartsEditor__no_matching_tool_call_in_this_branch = (): string => "此分支中没有匹配的工具调用。";

export const MessagePartsEditor__no_recorded_model = (): string => "无模型记录";

export const MessagePartsEditor__part_actions = (): string => "部分操作";

export const MessagePartsEditor__partial = (): string => "未完成";

export const MessagePartsEditor__previous_version = (): string => "上一版本";

export const MessagePartsEditor__reading_file = (): string => "正在读取文件…";

export const MessagePartsEditor__recorded_model = (): string => "记录的模型";

export const MessagePartsEditor__remove_part = (): string => "移除部分";

export const MessagePartsEditor__replace_file = (): string => "替换文件";

export const MessagePartsEditor__role = (): string => "角色";

export const MessagePartsEditor__some_parts_need_the_current_role = (): string => "部分内容需要当前角色。";

export const MessagePartsEditor__status = (): string => "状态";

export const MessagePartsEditor__succeeded = (): string => "成功";

export const MessagePartsEditor__text = (): string => "正文";

export const MessagePartsEditor__tool_call = (): string => "工具调用";

export const MessagePartsEditor__tool_name = (): string => "工具名称";

export const MessagePartsEditor__tool_result = (): string => "工具执行结果";

export const MessagePartsEditor__use_super_edit_for_other_roles = (): string => "使用 Super Edit 为其他角色添加部分。";

export const MessageThinking__hide_thought_process = (): string => '隐藏思考过程';

export const MessageThinking__show_thought_process = (): string => '显示思考过程';

export const MessageThinking__thinking = (): string => '思考中...';

export const MessageThinking__thought_process = (): string => '思考过程';

export const ModelDiscoveryPanel__back_to_model_list = (): string => "返回模型列表";

export const ModelDiscoveryPanel__candidate_models = (): string => "候选模型";

export const ModelDiscoveryPanel__close = (): string => "关闭";

export const ModelDiscoveryPanel__could_not_load_models = (): string => "无法加载模型工具。";

export const ModelDiscoveryPanel__enter_a_model_page_url = (): string => "请输入 Hugging Face 模型页面的 URL。";

export const ModelDiscoveryPanel__filter_by_model_or_developer = (): string => "按模型或开发者筛选";

export const ModelDiscoveryPanel__filter_candidate_models = (): string => "筛选候选模型";

export const ModelDiscoveryPanel__find_models = (): string => "查找模型";

export const ModelDiscoveryPanel__find_on_hugging_face = (): string => "在 Hugging Face 上查找";

export const ModelDiscoveryPanel__find_other_models_on_hugging_face = (): string => "在 Hugging Face 上查找其他模型";

export const ModelDiscoveryPanel__in_use_in_this_chat = (): string => "此聊天正在使用";

export const ModelDiscoveryPanel__memory_depends_on_context_and_settings = (): string => "内存需求取决于对话长度和设置。";

export const ModelDiscoveryPanel__memory_hint = (): string => "预估内存";

export const ModelDiscoveryPanel__model_size = (): string => "模型大小";

export const ModelDiscoveryPanel__models_on_your_device = (): string => "本地模型";

export const ModelDiscoveryPanel__no_matching_candidates = (): string => "没有匹配的候选模型。";

export const ModelDiscoveryPanel__prepare_this_model_in_a_new_chat = (): string => "在新聊天中准备此模型。";

export const ModelDiscoveryPanel__saved = (): string => "已保存";

export const ModelDiscoveryPanel__start_a_new_chat_with_the_saved_model = (): string => "使用已保存的模型开始新聊天。";

export const ModelDiscoveryPanel__ways_to_find_models = (): string => "查找模型的方式";

export const ModelDownloads__activity = ({ active, queued }: { active: number; queued: number }): string => `${active} 项正在下载 · ${queued} 项等待中`;

export const ModelDownloads__back_to_list = (): string => "返回列表";

export const ModelDownloads__cancel = (): string => "取消";

export const ModelDownloads__cancelling = (): string => "正在取消";

export const ModelDownloads__checking = (): string => "正在检查已保存的文件";

export const ModelDownloads__clear_completed = (): string => "清除已完成记录";

export const ModelDownloads__close = (): string => "关闭";

export const ModelDownloads__complete = (): string => "已完成";

export const ModelDownloads__completed_count = ({ count }: { count: number }): string => `已完成 · ${count} 项`;

export const ModelDownloads__destination = (): string => "保存位置";

export const ModelDownloads__details = (): string => "详情";

export const ModelDownloads__download_status = (): string => "下载状态";

export const ModelDownloads__download_url = (): string => "下载网址";

export const ModelDownloads__downloading = (): string => "正在下载";

export const ModelDownloads__downloads = (): string => "下载";

export const ModelDownloads__failed = (): string => "下载失败";

export const ModelDownloads__file = (): string => "文件";

export const ModelDownloads__file_details = (): string => "文件详情";

export const ModelDownloads__files = ({ count }: { count: number }): string => `${count} 个文件`;

export const ModelDownloads__history_is_session_only = (): string => "重新加载会清除记录，但会保留文件。";

export const ModelDownloads__image_model = (): string => "图像模型";

export const ModelDownloads__language_model = (): string => "语言模型";

export const ModelDownloads__linked_folder = (): string => "已关联文件夹";

export const ModelDownloads__no_pending_downloads = (): string => "没有待处理的下载";

export const ModelDownloads__pause = (): string => "暂停";

export const ModelDownloads__paused = (): string => "已暂停";

export const ModelDownloads__pausing = (): string => "正在暂停";

export const ModelDownloads__preparing = (): string => "正在准备";

export const ModelDownloads__queue_position = ({ position }: { position: number }): string => `等待中 · 队列第 ${position} 项`;

export const ModelDownloads__resume = (): string => "继续";

export const ModelDownloads__retry = (): string => "重试";

export const ModelDownloads__unknown_size = (): string => "大小未知";

export const ModelDownloads__verifying = (): string => "正在验证";

export const ModelDownloads__waiting = (): string => "等待中";

export function ModelExecutionBadge__execution_not_observed() {
  return 'Execution method not observed';
}

export function ModelExecutionBadge__native_architecture() {
  return 'Standard implementation';
}

export function ModelExecutionBadge__registered_model_graph() {
  return 'Registered model graph';
}

export const ModelSelectorConfigurationSummary__change = (): string => "更改";

export const ModelSelectorConfigurationSummary__change_configuration = (): string => "更改配置";

export const ModelSelectorConfigurationSummary__choose = (): string => "选择配置";

export const ModelSelectorConfigurationSummary__multimodal_excluded = (): string => "无多模态";

export const ModelSelectorConfigurationSummary__multimodal_included = (): string => "含多模态";

export const ModelSelectorConfigurationSummary__selected = (): string => "已选配置";

export const ModelSelectorConfigurationSummary__standard = (): string => "默认配置";

export const ModelSelectorConfiguration__collapse = (): string => "收起模型配置";

export const ModelSelectorDownloadAction__complete = (): string => "下载完成";

export const ModelSelectorDownloadAction__download = (): string => "立即下载";

export const ModelSelectorDownloadAction__download_model = ({ model }: { model: string }): string => `下载 ${model}`;

export const ModelSelectorDownloadAction__downloaded = (): string => "已下载";

export const ModelSelectorDownloadAction__downloading = (): string => "下载中";

export const ModelSelectorDownloadAction__failed = (): string => "下载失败";

export const ModelSelectorDownloadAction__paused = (): string => "已暂停";

export const ModelSelectorDownloadAction__preparing = (): string => "准备中";

export const ModelSelectorDownloadAction__progress_for_model = ({ model }: { model: string }): string => `${model} 的下载进度`;

export const ModelSelectorDownloadAction__queued = (): string => "排队中";

export const ModelSelectorDownloadAction__resume = (): string => "继续下载";

export const ModelSelectorDownloadAction__retry = (): string => "重试下载";

export const ModelSelectorDownloadAction__stop = (): string => "停止下载";

export const ModelSelectorDownloadAction__stop_for_model = ({ model }: { model: string }): string => `停止下载 ${model}`;

export const ModelSelectorDownloadAction__stopping = (): string => "正在停止";

export const ModelSelectorDownloadAction__verifying = (): string => "验证中";

export const ModelSelectorFileImport__add_model_options = (): string => "添加模型的方式";

export const ModelSelectorFileImport__added_models = (): string => "已添加的模型";

export const ModelSelectorFileImport__cancel_import = (): string => "停止";

export const ModelSelectorFileImport__checking_files = (): string => "正在检查模型文件…";

export const ModelSelectorFileImport__choose_files = (): string => "选择文件";
