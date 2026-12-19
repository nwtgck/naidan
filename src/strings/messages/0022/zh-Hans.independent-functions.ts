export const translation__detect_language = (): string => "检测语言";

export const translation__easy_japanese = (): string => "简明日语";

export const translation__enter_source_text = (): string => "输入要翻译的文本";

export const translation__find_translation_models = (): string => "查找翻译模型";

export const translation__glossary = (): string => "术语表";

export const translation__japanese_style = (): string => "日语文体";

export const translation__model_selection_help = (): string => "添加模型后，选择“用于翻译”。这不会更改聊天的默认模型。";

export const translation__model_unreadable = (): string => "无法读取模型。请检查模型文件是否仍然可用。";

export const translation__models_on_your_device = (): string => '本地模型';

export const translation__no_matching_languages = (): string => '没有匹配的语言';

export const translation__plain_style = (): string => "常体";

export const translation__polite_style = (): string => "敬体";

export const translation__preferences_not_saved = (): string => "无法保存设置。之前的选择未更改。请重新选择。";

export const translation__preparing_model = (): string => "正在准备模型…";

export const translation__previous_translation = (): string => '上次的译文';

export const translation__privacy_notice = (): string => "仅保存模型和语言。原文、译文和其他选项不会保存。";

export const translation__processing_source = (): string => "正在处理原文…";

export const translation__reference_context = (): string => "参考上下文";

export const translation__remove_term = (): string => "删除术语";

export const translation__reserved_tokens_not_allowed = (): string => "原文、上下文和术语表中不能包含以<|plamo:开头的保留标记。";

export const translation__runtime_busy = (): string => "其他任务正在使用模型运行时。";

export const translation__runtime_unavailable = (): string => "此环境无法运行所选运行时。请检查翻译模型设置。";

export const translation__search_languages = (): string => '搜索语言';

export const translation__selected_model = (): string => "已选择";

export const translation__source_language = (): string => "原文语言";

export const translation__source_term = (): string => "原词";

export const translation__source_text = (): string => "原文";

export const translation__source_too_long = (): string => "输入和输出超出了模型的上下文长度。请拆分原文或在模型设置中调整上下文长度。";

export const translation__stop = (): string => "停止";

export const translation__stopping = (): string => "正在停止…";

export const translation__supported_models_help = (): string => "支持PLaMo 3 Translate。选择模型时会检查内置翻译模板。共享模型列表中也会显示其他用途的模型。";

export const translation__swap_languages = (): string => "交换语言（需要指定原文语言）";

export const translation__target_language = (): string => "目标语言";

export const translation__translate = (): string => "翻译";

export const translation__translated_term = (): string => "译词";

export const translation__translated_text = (): string => "译文";

export const translation__translating = (): string => "正在翻译…";

export const translation__translation = (): string => "翻译";

export const translation__translation_appears_here = (): string => "译文将显示在此处";

export const translation__translation_complete = (): string => "翻译已完成";

export const translation__translation_failed = (): string => "翻译失败。请检查模型和运行环境设置后重试。";

export const translation__translation_options = (): string => "翻译选项";

export const translation__translation_stopped = (): string => "已停止。显示的译文尚未完成。";

export const translation__translation_truncated = (): string => "已达到输出上限。请拆分原文后重新翻译。";

export const translation__unexpected_model_output = (): string => "模型返回了不受支持的响应，而不是译文。";

export const translation__unsupported_model = (): string => "无法确认受支持的翻译模板。请选择PLaMo 3 Translate的GGUF模型。";

export const translation__use_for_translation = (): string => "用于翻译";

export const translation__waiting_for_translation = (): string => "正在等待首段译文…";

export const useAppEntry__could_not_open_model_browser = () => "无法打开模型列表。";

// TODO: Translate this message into Simplified Chinese.
export const useAudioTranscriptionPreferences__could_not_save_auto_copy = (): string => 'Could not save the automatic copy setting. Try again.';

// TODO: Translate this message into Simplified Chinese.
export const useAudioTranscriptionPreferences__could_not_save_microphone_segment_length = (): string => "Could not save the microphone segment length.";

// TODO: Translate this message into Simplified Chinese.
export const useAudioTranscriptionPreferences__could_not_save_model_auto_load = (): string => "Could not save the automatic model loading setting.";

// TODO: Translate this message into Simplified Chinese.
export const useAudioTranscriptionPreferences__could_not_save_model_selection = (): string => "Could not save the selected transcription model.";

// TODO: Translate this message into Simplified Chinese.
export const useAudioTranscriptionPreferences__could_not_save_recognition_language = (): string => "Could not save the audio language.";

export const useBinaryActions__delete_binary_object = (): string => '删除二进制对象？';

export const useBinaryActions__delete_binary_object_warning = ({ name }: { name: string }): string => `确定要删除“${name}”吗？此操作无法撤销。任何引用此文件的聊天消息都会将其显示为缺失。`;

export const useBinaryActions__delete_permanently = (): string => '永久删除';

export const useChatLifecycle__chat_was_deleted = ({ chatTitle }: {
  readonly chatTitle:
    | { readonly type: 'titled', readonly value: string }
    | { readonly type: 'untitled' },
}): string => {
  switch (chatTitle.type) {
  case 'titled':
    return `聊天“${chatTitle.value}”已删除`;
  case 'untitled':
    return '聊天“未命名”已删除';
  default: {
    const _ex: never = chatTitle;
    return _ex;
  }
  }
};

export const useChatLifecycle__undo = (): string => '撤销';

export const useChatOrganization__copy_of_chat_group = ({ groupName }: { groupName: string }): string => `${groupName} 的副本`;

export const useImageGeneration__failed_to_generate_image = (): string => '无法生成图像。';

export const useImageGeneration__failed_to_reencode_image = ({ format }: { format: string }): string => `无法将图像重新编码为 ${format}，将回退到原始图像`;

export const useImageGeneration__no_suitable_image_generation_model_found = (): string => '未找到合适的图像生成模型（以 x/z-image-turbo: 开头）';

export const useLocalModelStart__could_not_save_the_default_model_your_chat_is_ready = (): string => '无法保存默认模型。你仍可使用聊天。';

export const usePrompt__prompt = (): string => '提示词';

export const useSettings__data_successfully_imported_from_url = (): string => '已成功从 URL 导入数据。';

export const useSettings__failed_to_fetch_models_for_settings = (): string => '无法获取设置所需的模型';

export const useSettings__failed_to_import_data_from_url = (): string => '无法从 URL 导入数据。';

export const useSettings__invalid_storage_type_falling_back_to_default_detection = (): string => '在 localStorage 中发现无效的存储类型。将回退到默认检测。';

export const useSettings__ok = (): string => '确定';

export const useSettings__request_to_use_storage_type_was_ignored = ({ savedStorageType, requestedStorageType }: { savedStorageType: string; requestedStorageType: string }): string => `存储类型已设置为“${savedStorageType}”。通过查询参数使用“${requestedStorageType}”的请求已被忽略。`;

export const useSettings__storage_already_initialized = (): string => '存储已初始化';

export const useSettings__storage_type_is_already_set_and_requested_type_was_ignored = ({ savedStorageType, requestedStorageType }: { savedStorageType: string; requestedStorageType: string }): string => `存储类型已设置为“${savedStorageType}”。通过查询参数请求的类型“${requestedStorageType}”已被忽略。`;

export const volumes__access_mode = (): string => '访问模式';

export const volumes__active_count = ({ count }: { count: number }): string => `${count} 个正在使用`;

export const volumes__add_folder = (): string => '添加文件夹';

export const volumes__add_folder_requires_chromium = (): string => '添加文件夹需要基于 Chromium 的浏览器';

export const volumes__add_or_copy_folder_into_browser_storage = (): string => '添加文件夹，或将文件夹复制到浏览器存储中。';

export const volumes__ai_can_read_and_modify_files = (): string => 'AI 可以读取和修改文件';

export const volumes__ai_can_read_not_write = (): string => 'AI 可以读取文件，但不能写入';

export const volumes__cancel = (): string => '取消';

export const volumes__change_access_later = (): string => '稍后可以在文件夹设置中更改。';

export const volumes__choose_access_level = (): string => '选择访问级别';

export const volumes__chromium_browser_over_https = (): string => '通过 HTTPS 使用 Chrome、Edge、Brave、Opera、Vivaldi 或 Arc。';

export const volumes__configure = (): string => '配置';

export const volumes__copied = (): string => '已复制';

export const volumes__copied_folder = (): string => '已复制的文件夹';

export const volumes__copy_does_not_change_disk_files = (): string => '会创建一个副本，磁盘上的原始文件不会发生任何变化。';

export const volumes__copy_folder = (): string => '复制文件夹';

export const volumes__copy_is_stored_in_browser_opfs = (): string => (
  '副本存储在浏览器按来源隔离的私有存储 (OPFS) 中，可跨会话保留并支持离线使用。'
);

export const volumes__copy_single_file_instead = (): string => '改为复制单个文件';

export const volumes__copying_file_to_browser = (): string => '正在将文件复制到浏览器...';

export const volumes__copying_folder_to_browser = (): string => '正在将文件夹复制到浏览器...';

export const volumes__delete = (): string => '删除';

export const volumes__delete_folder = (): string => '删除文件夹';

export const volumes__delete_folder_warning = ({ name }: { name: string }): string => (
  `确定要删除“${name}”吗？这将永久删除浏览器中复制的所有数据。`
);

export const volumes__drop_to_copy_to_browser = (): string => '拖放以复制到浏览器';

export const volumes__failed_to_add_folder = (): string => '添加文件夹失败';

export const volumes__failed_to_add_folder_with_error = ({ errorMessage }: { errorMessage: string }): string => `添加文件夹失败：${errorMessage}`;

export const volumes__failed_to_copy = ({ errorMessage }: { errorMessage: string }): string => `复制失败：${errorMessage}`;

export const volumes__failed_to_copy_file = ({ errorMessage }: { errorMessage: string }): string => `复制文件失败：${errorMessage}`;

export const volumes__failed_to_copy_folder = ({ errorMessage }: { errorMessage: string }): string => `复制文件夹失败：${errorMessage}`;

export const volumes__failed_to_delete_folder = (): string => '删除文件夹失败';

export const volumes__failed_to_load_folders = (): string => '加载文件夹失败';

export const volumes__failed_to_remove_folder = (): string => '移除文件夹失败';

export const volumes__failed_to_rename_folder = (): string => '重命名文件夹失败';

export const volumes__failed_to_update_path_settings = (): string => '更新路径设置失败';

export const volumes__file_copied_to_your_folders = ({ name }: { name: string }): string => `“${name}”已复制到你的文件夹`;

export const volumes__file_progress = ({ processed, total }: { processed: number; total: number }): string => `${processed} / ${total} 个文件`;

export const volumes__folder_added_to_your_folders = ({ name }: { name: string }): string => `“${name}”已添加到你的文件夹`;

export const volumes__folder_deleted = (): string => '文件夹已删除';

export const volumes__folder_is_no_longer_in_use = ({ name }: { name: string }): string => `不再使用“${name}”`;

export const volumes__folder_is_now_in_use = ({ name }: { name: string }): string => `正在使用“${name}”`;

export const volumes__folder_or_file = (): string => '文件夹或文件';

export const volumes__folder_removed = (): string => '文件夹已移除';

export const volumes__folders = (): string => '文件夹';

export const volumes__give_ai_access_to_files_in_your_folders = (): string => '允许 AI 访问你的文件夹中的文件';

export const volumes__imported_folder = (): string => '已导入的文件夹';

export const volumes__in_use = (): string => '使用中';

export const volumes__in_use_globally = (): string => '全局使用中';

export const volumes__linked = (): string => '已链接';

export const volumes__linked_folder = (): string => '已链接的文件夹';

export const volumes__linking_external_folders_not_supported = (): string => '此浏览器不支持链接外部文件夹。';

export const volumes__more_actions = (): string => '更多操作';

export const volumes__mount_path_already_in_use = (): string => '挂载路径已被使用';

export const volumes__name_cannot_be_empty = (): string => '名称不能为空';

export const volumes__no_folders_configured = (): string => '未配置文件夹';

export const volumes__not_in_use = (): string => '未使用';

export const volumes__not_in_use_globally = (): string => '全局未使用';

export const volumes__not_supported_in_browser_or_context = (): string => '此浏览器或运行环境不支持。';

export const volumes__opfs_not_supported = (): string => '此浏览器不支持 OPFS。';

export const volumes__original_folder_is_never_touched = (): string => '原始文件夹绝不会被修改';

export const volumes__path = (): string => '路径';

export const volumes__path_settings_updated = (): string => '路径设置已更新';

export const volumes__permission_denied_folder_may_not_be_accessible = (): string => '权限被拒绝。该文件夹可能无法访问。';

export const volumes__read_only = (): string => '只读';

export const volumes__read_write = (): string => '读写';

export const volumes__remove = (): string => '移除';

export const volumes__remove_folder = (): string => '移除文件夹';

export const volumes__remove_folder_warning = ({ name }: { name: string }): string => (
  `确定要移除“${name}”吗？这将停止使用它，但不会影响你的原始文件。`
);

export const volumes__rename = (): string => '重命名';

export const volumes__save = (): string => '保存';

export const volumes__save_changes = (): string => '保存更改';

export const volumes__stop_using = (): string => '停止使用';

export const volumes__use = (): string => '使用';

export const volumes__what_is_copy_folder = (): string => '什么是“复制文件夹”？';

export const volumes__why_add_folder_disabled = (): string => '为什么“添加文件夹”不可用？';

export const weshTerminal__cancel = (): string => '取消';

export const weshTerminal__close_session = (): string => '关闭会话';

export const weshTerminal__close_session_aria = (): string => '关闭会话';

export const weshTerminal__close_session_question = (): string => '关闭会话？';

export const weshTerminal__close_terminal = (): string => '关闭终端';

export const weshTerminal__debug_terminal = (): string => '调试终端';

export const weshTerminal__initializing_worker = (): string => '正在初始化 Worker…';

export const weshTerminal__new = (): string => '新建';

export const weshTerminal__no_sessions_press_new_to_start_a_worker_backed_shell = (): string => '没有会话。按“新建”以启动基于 Worker 的 Shell。';

export const weshTerminal__session = ({ sessionNumber }: { sessionNumber: number }): string => `会话 ${sessionNumber}`;

export const weshTerminal__this_will_dispose_the_worker_and_lose_the_session_history_continue = (): string => '这将销毁 Worker，并丢失会话历史记录。是否继续？';

export const weshTerminal__wesh_terminal = (): string => 'Wesh 终端';

export const workflow__add_field = (): string => "添加字段";

export const workflow__add_item = (): string => "添加项目";

export const workflow__add_message = (): string => "Add message";

export const workflow__add_numbers = (): string => 'Add (+)';

export const workflow__add_reference_image = (): string => "添加参考图像";

export const workflow__add_step = (): string => "Add step";

export const workflow__add_text_part = (): string => "添加文本";

export const workflow__all_conditions = (): string => 'All conditions are true';

export const workflow__allow = (): string => "Allow for this run";

export const workflow__any_condition = (): string => 'Any condition is true';

export const workflow__append_messages = (): string => "Append messages before generation";

export const workflow__apply = (): string => "Apply";

export const workflow__apply_image_model_selection = (): string => "应用此模型选择";

export const workflow__arithmetic = (): string => 'Calculate a number';

export const workflow__array = (): string => "列表";

export const workflow__at_least = (): string => 'At least (≥)';

export const workflow__at_most = (): string => 'At most (≤)';

export const workflow__audio_connection_permission = (): string => "允许本地音频生成吗？";

export const workflow__audio_generation_limit = (): string => "音频生成达到上限时";

export const workflow__audio_outputs_help = (): string => "输出为 audio（WAV 文件）、metadata（实际格式和结束原因）以及 complete（是否正常完成生成）。停止工作流时始终丢弃正在生成的音频。";

export const workflow__audio_reference_help = (): string => "连接“读取文件”或前一个音频步骤的二进制输出。参考音频不得超过 16 MiB 或 30 秒，系统不会自动裁剪。";

export const workflow__back_to_chats = (): string => "Back to chats";

export const workflow__back_to_editor = (): string => "Back to editor";

export const workflow__backup_contains_content = (): string => "完整导出包含已输入的内容、连接设置，还可能包含凭据。分享前请检查。";

export const workflow__body = (): string => "Steps to repeat";

export const workflow__boolean = (): string => "布尔值";

export const workflow__call_tool = (): string => "调用工具";

export const workflow__cancel = (): string => "Cancel";

export const workflow__cancelled = (): string => "Stopped";

export const workflow__choices_help = (): string => "请提供 2–10 个不同的单行文本选项。所选文本将作为输出。";

export const workflow__choose_value = (): string => "选择值";

export const workflow__clear_results = (): string => "关闭结果显示";

export const workflow__close_result = (): string => "关闭结果";

export const workflow__collect_results = (): string => "收集每次结果";

export const workflow__compare_numbers = (): string => 'Compare numbers';

export const workflow__completed = (): string => "Completed";

export const workflow__compose_json = (): string => "构建 JSON";

export const workflow__condition = (): string => "Condition";

export const workflow__confirm_clear = (): string => "关闭当前结果显示？已保存的运行历史和写入文件夹的文件将保留。临时文件仍遵循其正常生命周期。";

export const workflow__confirm_delete = (): string => "Delete this saved definition? Generated files will not be deleted.";

export const workflow__confirm_discard = (): string => "Discard unapplied JSON or unsaved changes?";
