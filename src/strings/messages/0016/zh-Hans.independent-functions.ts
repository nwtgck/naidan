export const fileExplorer__addition_count = ({ count }: { count: number }): string => `新增 ${count.toLocaleString()} 项`;

export const fileExplorer__analyzing_zip = (): string => '正在分析 ZIP 归档…';

export const fileExplorer__archive_name = (): string => '归档名称';

export const fileExplorer__binary_file = (): string => '二进制文件';

export const fileExplorer__blocked_count = ({ count }: { count: number }): string => `无法放置 ${count.toLocaleString()} 项`;

export const fileExplorer__browse_archive_contents = (): string => "查看内容";

export const fileExplorer__byte_count = ({ count }: { count: number }): string => `${count.toLocaleString()} 字节`;

export const fileExplorer__cannot_be_placed = (): string => '无法放置';

export const fileExplorer__chat_file_system = (): string => '聊天文件系统';

export const fileExplorer__close = (): string => '关闭';

export const fileExplorer__close_preview = (): string => '关闭预览';

export const fileExplorer__column_view = (): string => '分栏视图';

export const fileExplorer__copy = (): string => '复制';

export const fileExplorer__could_not_save_file = (): string => '无法保存文件。';

export const fileExplorer__create = (): string => '创建';

export const fileExplorer__creating_archive = (): string => '正在创建…';

export const fileExplorer__cut = (): string => '剪切';

export const fileExplorer__delete = (): string => '删除';

export const fileExplorer__delete_confirmation = ({ label }: { label: string }): string => `确定要永久删除 ${label} 吗？此操作无法撤销。`;

export const fileExplorer__delete_file = (): string => '删除文件';

export const fileExplorer__delete_folder = (): string => '删除文件夹';

export const fileExplorer__delete_items = (): string => '删除项目';

export const fileExplorer__discard_changes = (): string => '放弃更改';

export const fileExplorer__download = (): string => '下载';

export const fileExplorer__download_directory = (): string => '下载目录';

export const fileExplorer__edit_as_text = (): string => '以文本编辑';

export const fileExplorer__edit_source = (): string => '编辑源文本';

export const fileExplorer__empty = (): string => '空';

export const fileExplorer__empty_folder = (): string => '此文件夹为空';

export const fileExplorer__enter_a_name_for_the_new_file = (): string => '输入新文件的名称：';

export const fileExplorer__enter_a_name_for_the_new_folder = (): string => '输入新文件夹的名称：';

export const fileExplorer__enter_the_file_path = (): string => '输入此文件资源管理器中的保存路径。';

export const fileExplorer__entry_info = ({ name, kind, size, path }: { name: string; kind: string; size: string; path: string }): string => `${name}\n类型：${kind}\n大小：${size}\n路径：${path}`;

export const fileExplorer__exclude_items = (): string => '排除项目';

export const fileExplorer__exclude_items_help = (): string => '选择要排除的文件或子目录。排除目录也会排除其下的所有内容。';

export const fileExplorer__existing = (): string => '现有';

export const fileExplorer__extract_and_place = (): string => '解压并放置';

export const fileExplorer__extract_and_place_description = (): string => '解压归档内容，不保留 ZIP 文件。';

export const fileExplorer__failed_to_copy_items = ({ errorMessage }: { errorMessage: string }): string => `复制项目失败：${errorMessage}`;

export const fileExplorer__failed_to_create_file = ({ errorMessage }: { errorMessage: string }): string => `创建文件失败：${errorMessage}`;

export const fileExplorer__failed_to_create_folder = ({ errorMessage }: { errorMessage: string }): string => `创建文件夹失败：${errorMessage}`;

export const fileExplorer__failed_to_delete = ({ errorMessage }: { errorMessage: string }): string => `删除失败：${errorMessage}`;

export const fileExplorer__failed_to_download = ({ errorMessage }: { errorMessage: string }): string => `下载失败：${errorMessage}`;

export const fileExplorer__failed_to_load_directory = ({ errorMessage }: { errorMessage: string }): string => `加载目录失败：${errorMessage}`;

export const fileExplorer__failed_to_load_exclusion_suggestions = (): string => '加载排除建议失败';

export const fileExplorer__failed_to_move_items = ({ errorMessage }: { errorMessage: string }): string => `移动项目失败：${errorMessage}`;

export const fileExplorer__failed_to_rename = ({ errorMessage }: { errorMessage: string }): string => `重命名失败：${errorMessage}`;

export const fileExplorer__failed_to_upload_files = ({ errorMessage }: { errorMessage: string }): string => `上传文件失败：${errorMessage}`;

export const fileExplorer__file = (): string => '文件';

export const fileExplorer__file_explorer_opfs = (): string => '文件资源管理器 (OPFS)';

export const fileExplorer__file_information = (): string => '文件信息';

export const fileExplorer__file_is_empty = (): string => '此文件为空。';

export const fileExplorer__file_is_too_large_to_preview = (): string => '文件过大，无法预览';

export const fileExplorer__file_saved = (): string => '文件已保存';

export const fileExplorer__file_tree = (): string => '文件树';

export const fileExplorer__file_view = (): string => '目录树和内容';

export const fileExplorer__filter_by_name = (): string => '按名称筛选...';

export const fileExplorer__folder = (): string => '文件夹';

export const fileExplorer__folder_is_no_longer_available = (): string => '此文件夹已不可用。它可能已被移动、删除，或浏览器中的访问权限已被撤销。';

export const fileExplorer__format = (): string => '格式';

export const fileExplorer__get_info = (): string => '查看信息';

export const fileExplorer__go_back = (): string => '返回';

export const fileExplorer__hide_preview = (): string => '隐藏预览';

export const fileExplorer__icon_view = (): string => '图标视图';

export const fileExplorer__invalid_file_path = (): string => '文件路径无效';

export const fileExplorer__item_count_label = ({ count }: { count: number }): string => `${count} 个项目`;

export const fileExplorer__list_view = (): string => '列表视图';

export const fileExplorer__load_anyway = (): string => '仍然加载';

export const fileExplorer__locked_click_to_unlock = (): string => '已锁定 — 点击解锁';

export const fileExplorer__maximize_editor = (): string => '最大化编辑器';

export const fileExplorer__merge_count = ({ count }: { count: number }): string => `合并 ${count.toLocaleString()} 项`;

export const fileExplorer__modified = (): string => '已修改';

export const fileExplorer__modified_label = (): string => '修改时间：';

export const fileExplorer__name = (): string => '名称';

export const fileExplorer__new_file = (): string => '新建文件';

export const fileExplorer__new_file_unlock_to_enable = (): string => '新建文件（解锁后启用）';

export const fileExplorer__new_folder = (): string => '新建文件夹';

export const fileExplorer__new_folder_unlock_to_enable = (): string => '新建文件夹（解锁后启用）';

export const fileExplorer__next_zip = (): string => '下一个 ZIP';

export const fileExplorer__no_file_preview = (): string => '此文件无法预览。';

export const fileExplorer__no_matching_items = (): string => '没有匹配的项目';

export const fileExplorer__not_changed_yet = (): string => '尚未更改';

export const fileExplorer__open = (): string => '打开';

export const fileExplorer__open_in_transcription = (): string => '在转录中打开';

export const fileExplorer__optional = (): string => '可选';

export const fileExplorer__overwrite_count = ({ count }: { count: number }): string => `覆盖 ${count.toLocaleString()} 项`;

export const fileExplorer__paste = (): string => '粘贴';

export const fileExplorer__place_contents_here = (): string => '将内容放置在这里';

export const fileExplorer__place_contents_here_description = ({ name }: { name: string }): string => `不创建 ${name}/；直接将其内容放置在这里。`;

export const fileExplorer__place_directory_itself = (): string => '放置目录本身';

export const fileExplorer__place_directory_itself_description = ({ name }: { name: string }): string => `创建 ${name}/ 并将内容放入其中。`;

export const fileExplorer__place_zip_file_as_is = (): string => '直接放置 ZIP 文件';

export const fileExplorer__place_zip_file_as_is_description = (): string => '保存归档而不解压。';

export const fileExplorer__placement_method = (): string => '放置方式';

export const fileExplorer__placement_preview = (): string => '放置预览';

export const fileExplorer__planned_addition = (): string => '将添加';

export const fileExplorer__planned_merge = (): string => '将合并';

export const fileExplorer__planned_overwrite = (): string => '将覆盖';

export const fileExplorer__preview = (): string => '预览';

export const fileExplorer__read_only = (): string => '只读';

export const fileExplorer__refresh = (): string => '刷新';

export const fileExplorer__relative_path = (): string => '输入相对路径';

export const fileExplorer__rename = (): string => '重命名';

export const fileExplorer__restore_editor_size = (): string => '恢复编辑器大小';

export const fileExplorer__root_directory_handling = ({ name }: { name: string }): string => `如何处理 ${name}/`;

export const fileExplorer__save = (): string => '保存';

export const fileExplorer__save_as = (): string => '另存为';

export const fileExplorer__save_changes_before_leaving = (): string => '离开前要保存更改吗？';

export const fileExplorer__search = (): string => '搜索';

export const fileExplorer__select_a_file = (): string => '选择文件';

export const fileExplorer__select_all = (): string => '全选';

export const fileExplorer__selected_count_label = ({ count }: { count: number }): string => `已选择 ${count} 项`;

export const fileExplorer__show_preview = (): string => '显示预览';

export const fileExplorer__size = (): string => '大小';

export const fileExplorer__size_label = (): string => '大小：';

export const fileExplorer__status = (): string => '状态';

export const fileExplorer__type = (): string => '类型';

export const fileExplorer__type_to_narrow_results = (): string => '输入以缩小结果范围';

export const fileExplorer__unlock_to_enable = (): string => '解锁后启用';

export const fileExplorer__unlocked_click_to_lock = (): string => '已解锁 — 点击锁定';

export const fileExplorer__unsupported_items_were_skipped = ({ count }: { count: number }): string => `已跳过 ${count.toLocaleString()} 个不受支持的项目。`;

export const fileExplorer__upload_files = (): string => '上传文件';

export const fileExplorer__upload_files_unlock_to_enable = (): string => '上传文件（解锁后启用）';

export const fileExplorer__uploading = (): string => '正在上传…';

export const fileExplorer__view_bytes = (): string => "查看字节";

export const fileExplorer__view_source = (): string => '查看源文本';

export const fileExplorer__zip_archive = (): string => 'ZIP 归档';

export const fileExplorer__zip_cannot_be_extracted = (): string => '无法解压此归档。仍可将其作为 ZIP 文件上传。';

export const fileExplorer__zip_file_upload = (): string => '上传 ZIP 文件';

export const fileExplorer__zip_upload_preview_outdated = (): string => '目标位置已更改，因此预览已刷新。';

export const formatSettingsSourceLabel__default = (): string => '默认';

export const formatSettingsSourceLabel__none = (): string => '无';

export const formatSettingsSourceLabel__value_from_chat = ({ value }: { value: string }): string => `聊天：${value}`;

export const formatSettingsSourceLabel__value_from_global = ({ value }: { value: string }): string => `全局：${value}`;

export const formatSettingsSourceLabel__value_from_group = ({ value }: { value: string }): string => `聊天组：${value}`;

export const imageBenchmark__archive_saved = (): string => "测量ZIP已保存";

export const imageBenchmark__available_models = (): string => "本地模型配置";

export const imageBenchmark__cancelled = (): string => "已取消";

export const imageBenchmark__check_plan = (): string => "请选择完整模型和有效设置（最多100次，固定种子）。重新开始前请清除上次结果。";

export const imageBenchmark__cold = (): string => "新Worker";

export const imageBenchmark__cold_then_warm = (): string => "每个模型首次新建，后续保持常驻";

export const imageBenchmark__cooldown = (): string => "每次运行前等待（秒）";

export const imageBenchmark__defaults_help = (): string => "未单独修改时，尺寸、步数、提示词和种子保持通用。相同步数不代表相同计算量或质量。模型参数可在实际请求详情中查看。";

export const imageBenchmark__diagnostics = (): string => '诊断工具';

export const imageBenchmark__download_zip = (): string => "下载测量ZIP";

export const imageBenchmark__effective_request = (): string => "实际设置及组件文件";

export const imageBenchmark__elapsed = (): string => "耗时";

export const imageBenchmark__environment_notes = (): string => "环境备注（设备、电源模式、其他负载）";

export const imageBenchmark__export_privacy = (): string => "ZIP包含本地文件名、设置、模型参数、环境备注和可选图像。分享前请检查。默认不包含提示词。";

export const imageBenchmark__exporting = (): string => "正在创建ZIP…";

export const imageBenchmark__failed = (): string => "失败";

export const imageBenchmark__fairness = (): string => "测量前释放普通生成的常驻模型，并在模型切换时终止Worker。浏览器/系统缓存、其他应用、温度和GPU内存回收时机不受控制。";

export const imageBenchmark__fresh_each = (): string => "每次运行新建Worker";

export const imageBenchmark__freshness_warning = (): string => "Worker复用与计划不同，请检查日志。";

export const imageBenchmark__include_input_images_in_zip = (): string => "在 ZIP 中包含原始输入图像";

export const imageBenchmark__include_prompts = (): string => "导出设置中包含提示词";

export const imageBenchmark__introduction = (): string => "顺序运行本地模型，分别记录首次和常驻运行。点击开始前不会进行推理。";

export const imageBenchmark__keep_images = (): string => "保留最终PNG用于归档";

export const imageBenchmark__limits = (): string => "每批最多100次运行。PNG总量上限128 MiB，省略情况会记录。导出前结果仅保存在内存中。";

export const imageBenchmark__listed_order = (): string => "显示顺序";

export const imageBenchmark__model_load = (): string => "模型加载";

export const imageBenchmark__model_sampling_defaults = (): string => "使用模型专用引导值和采样器";

export const imageBenchmark__new_measurement = (): string => "清除结果以开始新测量";

export const imageBenchmark__no_models = (): string => "未找到本地图像模型。请先在生成页导入或下载。";

export const imageBenchmark__order = (): string => "模型顺序";

export const imageBenchmark__override = (): string => "单独修改";

export const imageBenchmark__overrides = (): string => "模型单独设置";

export const imageBenchmark__protocol = (): string => "测量方式";

export const imageBenchmark__queued = (): string => "排队中";

export const imageBenchmark__results = (): string => "测量结果";

export const imageBenchmark__reverse_order = (): string => "逆序";

export const imageBenchmark__run = (): string => "运行";

export const imageBenchmark__running = (): string => "运行中";

export const imageBenchmark__runs_per_model = (): string => "每个模型运行次数（含首次）";

export const imageBenchmark__sampling = (): string => "采样";

export const imageBenchmark__select_all = (): string => "选择所有可用模型";

export const imageBenchmark__select_none = (): string => "取消选择";

export const imageBenchmark__shared_settings = (): string => "通用设置";

export const imageBenchmark__skipped = (): string => "已跳过";

export const imageBenchmark__start = (): string => "开始测量";

export const imageBenchmark__stop = (): string => "停止并释放Worker";

export const imageBenchmark__succeeded = (): string => "成功";

export const imageBenchmark__timeout = (): string => "每次运行超时（秒，0为不限）";

export const imageBenchmark__unavailable_components = (): string => "组件缺失或不兼容";

export const imageBenchmark__warm = (): string => "常驻Worker";

export const imageComposition__add = (): string => "添加请求";

export const imageComposition__append = (): string => "添加到列表";

export const imageComposition__assign = (): string => "分配当前模型配置";

export const imageComposition__assigned = (): string => "已分配";

export const imageComposition__auto = (): string => "自动";

export const imageComposition__copy_example = ({ format }: { format: string }): string => `复制 ${format} 示例`;

export const imageComposition__down = (): string => "下移";

export const imageComposition__download_results = (): string => "下载结果 ZIP";

export const imageComposition__duplicate = (): string => "复制";

export const imageComposition__export_notice = (): string => "下载此操作中所有已保存且确认生成的图片（包括已归档图片）？不包含输入图片、预览、连接信息及模型路径。包含提示词和生成参数。此 ZIP 包含开始保存时已有的已保存图像。之后完成的图像可保存到下一份 ZIP。";

export const imageComposition__generate = (): string => "生成全部请求";

export const imageComposition__help = (): string => "各请求继承未覆盖的共用设置。按列表顺序执行，失败或取消时停止后续请求。";

export const imageComposition__inherit = (): string => "使用共用设置";

export const imageComposition__input_examples = (): string => "输入格式与示例";

export const imageComposition__input_models_help = (): string => "要使用其他模型配置，请添加 uiModelConfigurationSlot，并在导入后于界面中为该槽位分配模型配置。";
