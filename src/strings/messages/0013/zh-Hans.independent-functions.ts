export const RecipeImportTab__paste_recipe_json_concatenated_json_objects_supported = (): string => '粘贴配方 JSON（支持连接的 JSON 对象）';

export const RecipeImportTab__recipes = (): string => '配方';

export const RecipeImportTab__system_prompt = ({ behavior }: { behavior: string }): string => (
  `系统提示词（${behavior}）`
);

export const RecipeImportTab__use_default_model = (): string => '使用默认模型';

export const RelativeTime__days_ago = ({ days }: { days: number }): string => `${days} 天前`;

export const RelativeTime__hours_ago = ({ hours }: { hours: number }): string => `${hours} 小时前`;

export const RelativeTime__just_now = (): string => '刚刚';

export const RelativeTime__minutes_ago = ({ minutes }: { minutes: number }): string => `${minutes} 分钟前`;

export const RelativeTime__seconds_ago = ({ seconds }: { seconds: number }): string => `${seconds} 秒前`;

export const RpcPeerProvision__available_from_peer = (): string => "对方提供的功能";

export const RpcPeerProvision__chat_inference = (): string => "聊天推理";

export const RpcPeerProvision__checking_provided_functions = (): string => "正在确认提供情况…";

export const RpcPeerProvision__connect_to_check = (): string => "连接后可查看对方提供的功能";

export const RpcPeerProvision__could_not_check = (): string => "无法确认提供情况，请刷新后重试。";

export const RpcPeerProvision__image_generation = (): string => "图像生成";

export const RpcPeerProvision__not_provided = (): string => "未提供";

export const RpcPeerProvision__partially_provided = (): string => "部分提供";

export const RpcPeerProvision__provided = (): string => "已提供";

export const ScopedMountSettings__files = (): string => "文件";

export const ScopedMountSettings__folder_operation_failed = (): string => "文件夹操作失败";

export const ScopedMountSettings__folder_permissions = ({ path }: { path: string }): string => `${path}的权限`;

export const ScopedMountSettings__folder_unavailable = (): string => "此文件夹不可用";

export const ScopedMountSettings__folders = (): string => "文件夹";

export const ScopedMountSettings__inherited_folders = (): string => "来自上级设置的文件夹";

export const ScopedMountSettings__overridden_here = (): string => "此处配置了相同路径";

export const ScopedMountSettings__read_and_write = (): string => "读写";

export const ScopedMountSettings__read_only = (): string => "只读";

export const ScopedMountSettings__remove = (): string => "移除";

export const ScopedMountSettings__remove_folder = ({ path }: { path: string }): string => `从这些设置中移除${path}`;

export const ScopedMountSettings__remove_from_this_chat = (): string => "从此聊天的专属设置中移除此文件夹。文件夹注册和文件将保留，继承的文件夹设置不会更改。";

export const ScopedMountSettings__remove_from_this_chat_group = (): string => "从此聊天组的专属设置中移除此文件夹。文件夹注册和文件将保留，继承的文件夹设置不会更改。";

export const ScopedMountSettings__removing_a_folder_does_not_delete_files = (): string => "在此处移除文件夹不会删除文件。无法在此处编辑上级文件夹。";

export const SearchPreview__alt_branch = (): string => '其他分支';

export const SearchPreview__conversation_match = (): string => '对话匹配';

export const SearchPreview__following_messages = (): string => '... 后续消息 ...';

export const SearchPreview__message_count = ({ count }: { count: number }): string => `${count} 条消息`;

export const SearchPreview__previous_messages = (): string => '... 之前的消息 ...';

export const SearchPreview__recent_history = (): string => '最近记录';

export const SearchPreview__select_an_item_to_preview = (): string => '选择项目以预览';

export const ServerSetupGuide__download_the_installer_from_the_official_website = (): string => '从官方网站下载安装程序。';

export const ServerSetupGuide__download_the_latest_binary_or_build_from_source = (): string => '从 llama.cpp 发布页面下载最新二进制文件，或从源代码构建。';

export const ServerSetupGuide__external = (): string => '外部';

export const ServerSetupGuide__install_using_homebrew = (): string => '使用 Homebrew 安装：';

export const ServerSetupGuide__releases = (): string => '发布版本';

export const ServerSetupGuide__run_gemma_3n = (): string => '运行 Gemma 3n：';

export const ServerSetupGuide__run_the_installation_script = (): string => '运行安装脚本：';

export const ServerSetupGuide__start_server = (): string => '启动服务器：';

export const SettingsModal__about = (): string => '关于';

export const SettingsModal__connection = (): string => '连接';

export const SettingsModal__developer = (): string => '开发者';

export const SettingsModal__discard = (): string => '放弃';

export const SettingsModal__discard_unsaved_changes = (): string => '放弃未保存的更改？';

export const SettingsModal__discard_unsaved_connection_changes = (): string => '连接设置中有未保存的更改。确定要放弃这些更改吗？';

export const SettingsModal__failed_to_import_recipes = ({ errorMessage }: { errorMessage: string }): string => (
  `导入配方失败：${errorMessage}`
);

export const SettingsModal__files = (): string => '文件';

export const SettingsModal__folders = (): string => '文件夹';

export const SettingsModal__keep_editing = (): string => '继续编辑';

export const SettingsModal__llama_cpp_browser = (): string => "浏览器内的 llama.cpp";

export const SettingsModal__provider_profiles = (): string => '提供商配置文件';

export const SettingsModal__recipes = (): string => '配方';

export const SettingsModal__settings = (): string => '设置';

export const SettingsModal__storage = (): string => '存储';

export const SettingsModal__successfully_imported_recipes_as_chat_groups = ({ recipeCount }: { recipeCount: number }): string => (
  `已成功将 ${recipeCount} 个配方作为聊天组导入`
);

export const SettingsModal__tools = (): string => '工具';

export const SettingsModal__transformers_js = (): string => 'Transformers.js';

export const SettingsSourceBadge__chat_group = (): string => "聊天组";

export const SettingsSourceBadge__follows_changes_to_source = ({ source }: { source: string | undefined }): string => `跟随${source}的更改`;

export const SettingsSourceBadge__global = (): string => "全局";

export const SettingsSourceBadge__same_chat = (): string => "与此聊天相同";

export const SidebarDebugControls__debug_events = (): string => '调试事件';

export const SidebarDebugControls__file_explorer = (): string => '文件资源管理器';

export const SidebarDebugControls__more_actions = (): string => '更多操作';

export const SidebarDebugControls__quick_access = (): string => '快速访问';

export const SidebarDebugControls__recent_chats = (): string => '最近聊天';

export const SidebarDebugControls__wesh_terminal = (): string => 'Wesh 终端';

export const Sidebar__add_chat = (): string => '添加聊天';

export const Sidebar__cancel = (): string => '取消';

export const Sidebar__close_sidebar = (): string => '关闭侧边栏';

export const Sidebar__create_chat_group = (): string => '创建聊天组';

export const Sidebar__current_group = (): string => '当前组';

export const Sidebar__default_model = (): string => '默认模型';

export const Sidebar__delete_group = (): string => '删除组';

export const Sidebar__delete_group_question = (): string => '删除组？';

export const Sidebar__delete_group_warning = ({ groupName, chatCount }: { groupName: string; chatCount: number }): string => (
  `确定要删除“${groupName}”吗？其中的 ${chatCount} 个聊天将被永久删除。`
);

export const Sidebar__ephemeral_session = (): string => '临时会话';

export const Sidebar__failed_to_save_reasoning = (): string => "无法保存默认推理设置。请重试。";

export const Sidebar__find_models = (): string => "查找模型";

export const Sidebar__group_name = (): string => '组名…';

export const Sidebar__model_selection_is_unavailable_for_this_connection = (): string => '此连接无法更改模型，但仍可更改思考设置。';

export const Sidebar__new_chat_in_group = ({ groupName }: { groupName: string }): string => (
  `在 ${groupName} 中新建聊天`
);

export const Sidebar__none = (): string => '无';

export const Sidebar__open_sidebar = (): string => '打开侧边栏';

export const Sidebar__rename_group = (): string => '重命名组';

export const Sidebar__search_cmd_k = (): string => '搜索 (Cmd+K)';

export const Sidebar__select_default_model = (): string => '选择默认模型';

export const Sidebar__settings = (): string => '设置';

export const Sidebar__show_less = (): string => '收起';

export const Sidebar__show_more = ({ count }: { count: number }): string => (
  `再显示 ${count} 个`
);

export const SpeechControl__pause = (): string => '暂停';

export const SpeechControl__read_aloud = (): string => '朗读';

export const SpeechControl__restart = (): string => '重新开始';

export const SpeechControl__resume = (): string => '继续';

export const SpeechControl__stop = (): string => '停止';

export const SpeechLanguageSelector__auto = (): string => '自动';

export const SpeechLanguageSelector__auto_detect = (): string => '自动检测';

export const SpeechLanguageSelector__auto_detect_with_language = ({ language }: { language: string }): string => `自动检测（${language}）`;

export const SpeechLanguageSelector__english = (): string => '英语';

export const SpeechLanguageSelector__language = (): string => '语言';

export const SpeechLanguageSelector__redetect_language = (): string => '重新检测语言';

export const StandaloneVerificationPage__checks_file_protocol_startup_routing_styles_lazy_chunks_systemjs_and_repeated_worker_creation_without_changing_chats_or_settings = (): string => '检查 file 协议启动、路由、样式、延迟加载分块、SystemJS 和重复创建 Worker，且不会更改聊天或设置。';

export const StandaloneVerificationPage__copied_diagnostics_may_contain_local_file_paths_in_browser_provided_error_stacks_or_resource_timing_entries = (): string => '复制的诊断信息可能在浏览器提供的错误堆栈或资源计时条目中包含本地文件路径。';

export const StandaloneVerificationPage__copy_json = (): string => '复制 JSON';

export const StandaloneVerificationPage__failed_to_copy_verification_json = ({ errorMessage }: { errorMessage: string }): string => (
  `复制独立版验证 JSON 失败：${errorMessage}`
);

export const StandaloneVerificationPage__run_standalone_verification = (): string => '运行独立版验证';

export const StandaloneVerificationPage__running = (): string => '正在运行…';

export const StandaloneVerificationPage__standalone_verification = (): string => '独立版验证';

export const StandaloneVerificationPage__standalone_verification_json_copied = (): string => '独立版验证 JSON 已复制';

export const StandaloneVerificationPage__these_checks_require_a_standalone_build_opened_through_file = (): string => '这些检查需要通过 file:// 打开的独立版构建。';

export const StandaloneVerificationPage__verification_failed_to_run = ({ errorMessage }: { errorMessage: string }): string => (
  `独立版验证运行失败：${errorMessage}`
);

export const StandaloneVerificationPage__verification_summary = ({ status, passed, failed }: { status: string; passed: number; failed: number }): string => (
  `${status} — ${passed} 项通过 / ${failed} 项失败`
);

export const StorageService__an_error_occurred_during_a_storage_operation = (): string => '存储操作期间发生错误。';

export const StorageTab__active = (): string => '有效';

export const StorageTab__active_storage_provider = (): string => '当前存储提供程序';

export const StorageTab__attachments_will_be_inaccessible = (): string => '将无法访问附件';

export const StorageTab__backup_and_restore = (): string => '备份与恢复';

export const StorageTab__backup_restore_description = (): string => '将全部聊天历史记录和设置备份到 ZIP 文件，或从之前的导出文件恢复。';

export const StorageTab__best_effort = (): string => '尽力而为';

export const StorageTab__browser_declined_persistence = (): string => '浏览器拒绝了持久存储请求。如果网站使用时间较少，或浏览器设置不允许持久存储，可能会发生这种情况。';

export const StorageTab__checking = (): string => '正在检查...';

export const StorageTab__clear_all = (): string => '全部清除';

export const StorageTab__clear_all_conversation_history = (): string => '清除所有对话历史记录';

export const StorageTab__clear_conversation_history = (): string => '清除对话历史记录';

export const StorageTab__clear_history = (): string => '清除历史记录';

export const StorageTab__clear_history_description = (): string => '这将永久删除所有聊天和聊天组。你的设置和提供商配置文件将保留。';

export const StorageTab__confirm_storage_switch = (): string => '确认切换存储';

export const StorageTab__confirm_switch_to_storage = ({ storageName }: { storageName: string }): string => (
  `确定要切换到 ${storageName} 吗？这将迁移所有数据，并重新加载应用。`
);

export const StorageTab__copy_link = (): string => '复制链接';

export const StorageTab__data_cleanup = (): string => '数据清理';

export const StorageTab__data_durability = (): string => '数据持久性';

export const StorageTab__delete_all_chats_warning = (): string => '确定要删除所有聊天和聊天组吗？此操作无法撤销。';

export const StorageTab__enable = (): string => '启用';

export const StorageTab__ephemeral = (): string => '临时存储';

export const StorageTab__ephemeral_description = (): string => '仅存储在内存中。重新加载页面或关闭标签页时，所有数据都会丢失，不会留下持久数据。';

export const StorageTab__error = (): string => '错误';

export const StorageTab__exclude_attachments = (): string => '排除附件';

export const StorageTab__exclude_chat_history = (): string => '排除聊天历史记录';

export const StorageTab__exclude_chats = (): string => '排除聊天';

export const StorageTab__experimental = (): string => '实验性';

export const StorageTab__export_import = (): string => '导出 / 导入';

export const StorageTab__export_url_copied = (): string => '导出 URL 已复制到剪贴板！';

export const StorageTab__failed_to_enable_persistence = ({ errorMessage }: { errorMessage: string }): string => (
  `启用持久存储时发生错误：${errorMessage}`
);

export const StorageTab__failed_to_generate_export_url = ({ errorMessage }: { errorMessage: string }): string => (
  `生成导出 URL 失败：${errorMessage}`
);

export const StorageTab__failed_to_migrate_data = ({ errorMessage }: { errorMessage: string }): string => (
  `数据迁移失败。${errorMessage}`
);

export const StorageTab__generating = (): string => '正在生成...';

export const StorageTab__large_storage_link_warning = (): string => '注意：如果存储数据过大，链接可能无法复制或打开。';

export const StorageTab__local_storage = (): string => 'Local Storage';

export const StorageTab__local_storage_description = (): string => '保存在浏览器的标准本地存储中。容量有限（约 5–10 MB）。发送的图像不会被持久保存。';

export const StorageTab__local_storage_loses_attachments = (): string => 'Local Storage 不支持永久文件存储，因此切换后将无法访问当前附件。确定要继续吗？';

export const StorageTab__manage_data = (): string => '管理数据';

export const StorageTab__migration_failed = (): string => '迁移失败';

export const StorageTab__not_supported = (): string => '不支持';

export const StorageTab__opfs_description = (): string => '保存在浏览器的大容量文件系统中。针对大型数据和附件进行了优化。';

export const StorageTab__origin_private_file_system = (): string => 'Origin Private File System (OPFS)';

export const StorageTab__persistence_denied = (): string => '持久存储被拒绝';

export const StorageTab__persistent_storage = (): string => '持久存储';

export const StorageTab__persistent_storage_description = (): string => '启用持久存储，防止浏览器在存储空间紧张时自动删除聊天历史记录和设置。';

export const StorageTab__persistent_storage_not_supported = (): string => '浏览器不支持持久存储。';

export const StorageTab__protected = (): string => '受保护';

export const StorageTab__recommended = (): string => '推荐';

export const StorageTab__share_url_description = (): string => '生成一个包含完整聊天历史记录（Base64 编码）的链接，并将其复制到剪贴板。';

export const StorageTab__share_via_url = (): string => '通过 URL 分享';

export const StorageTab__storage_management = (): string => '存储管理';

export const StorageTab__storage_migration_description = (): string => '切换存储位置会将所有聊天、聊天组和设置迁移到新位置。确认切换后，此过程会自动开始。';

export const StorageTab__switch_and_lose_attachments = (): string => '切换并丢失附件';

export const StorageTab__switch_and_migrate = (): string => '切换并迁移';

export const StorageTab__understand = (): string => '明白了';

export const StorageTab__unsupported = (): string => '不支持';

export const TemporaryModelFolders__help = (): string => "这些文件夹在此页面的文本和图像生成中共享。取消注册后，文件夹将从两者的列表中移除；原始文件和已保存在浏览器中的副本会保留。";

export const TemporaryModelFolders__title = (): string => "此页面中打开的模型文件夹";

export const TemporaryModelFolders__unregister = (): string => "取消注册文件夹";

export const TemporaryModelSaveNotice__available_after_page_reload = (): string => "保存后，重新加载此页面仍可使用此模型。";

export const TemporaryModelSaveNotice__close_save_notice = (): string => "关闭保存提示";

export const TemporaryModelSaveNotice__could_not_save_model = (): string => "无法完成此模型的保存。";

export const TemporaryModelSaveNotice__finishing_model_settings = (): string => "正在完成模型设置";

export const TemporaryModelSaveNotice__keep_chatting_while_saving = (): string => "你可以继续聊天。";

export const TemporaryModelSaveNotice__model_storage = (): string => "模型存储";

export const TemporaryModelSaveNotice__save_in_browser = (): string => "保存在浏览器中";

export const TemporaryModelSaveNotice__save_this_model_in_your_browser = (): string => "要将此模型保存在浏览器中吗？";

export const TemporaryModelSaveNotice__saved_in_your_browser = (): string => "已保存在浏览器中";

export const TemporaryModelSaveNotice__saved_model_available_after_page_reload = (): string => "重新加载此页面后仍可使用已保存的模型。";

export const TemporaryModelSaveNotice__saving_in_your_browser = (): string => "正在保存在浏览器中";

export const TemporaryModelSaveNotice__saving_to_browser = (): string => "正在保存到浏览器";

export const TemporaryModelSaveNotice__use_until_page_reload = (): string => "使用至此页面重新加载";

export const ThemeToggle__dark_mode = (): string => '深色模式';

export const ThemeToggle__light_mode = (): string => '浅色模式';

export const ThemeToggle__system_mode = (): string => '系统模式';

export const ToolCallDraftItem__generating_tool_call = (): string => '正在生成工具调用…';

export const ToolCallGroupItem__used_tools = ({ toolNames, remainingCount }: { toolNames: readonly string[]; remainingCount: number }): string => {
  const displayedNames = toolNames.join(', ');
  return remainingCount > 0 ? `已使用 ${displayedNames}，以及另外 ${remainingCount} 个` : `已使用 ${displayedNames}`;
};

export const ToolConfigHierarchySettings__access_global_knowledge = (): string => '访问全局知识';

export const ToolConfigHierarchySettings__calculator = (): string => '计算器';
