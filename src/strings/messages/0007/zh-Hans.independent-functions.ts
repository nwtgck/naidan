export const ImageEditor__discard = (): string => '放弃';

export const ImageEditor__discard_changes = (): string => '放弃更改？';

export const ImageEditor__elliptical_selection = (): string => '椭圆选择';

export const ImageEditor__fill_everything_outside_selection = (): string => '填充选择区域之外的所有内容';

export const ImageEditor__fill_selection_area = (): string => '填充选择区域';

export const ImageEditor__finish = (): string => '完成';

export const ImageEditor__flip_horizontal = (): string => '水平翻转';

export const ImageEditor__flip_vertical = (): string => '垂直翻转';

export const ImageEditor__free_resizing = (): string => '自由调整大小';

export const ImageEditor__image_editor = (): string => '图片编辑器';

export const ImageEditor__maintain_aspect_ratio = (): string => '保持宽高比';

export const ImageEditor__mask_in = (): string => '内部蒙版';

export const ImageEditor__mask_out = (): string => '外部蒙版';

export const ImageEditor__original = (): string => '原始';

export const ImageEditor__output_format = (): string => '输出格式';

export const ImageEditor__pick_color_from_canvas = (): string => '从画布拾取颜色';

export const ImageEditor__recent = (): string => '最近使用';

export const ImageEditor__rectangular_selection = (): string => '矩形选择';

export const ImageEditor__redo = (): string => '重做';

export const ImageEditor__reset = (): string => '重置';

export const ImageEditor__reset_image = (): string => '重置图片';

export const ImageEditor__reset_zoom = (): string => '重置缩放';

export const ImageEditor__resize_px = (): string => '调整大小 (px)';

export const ImageEditor__rotate_left = (): string => '向左旋转';

export const ImageEditor__rotate_right = (): string => '向右旋转';

export const ImageEditor__selection = (): string => '选择区域';

export const ImageEditor__toggle_tools_sidebar = (): string => '切换工具侧边栏';

export const ImageEditor__tools = (): string => '工具';

export const ImageEditor__transform = (): string => '变换';

export const ImageEditor__transparent = (): string => '透明';

export const ImageEditor__undo = (): string => '撤销';

export const ImageEditor__wheel_to_zoom_middle_click_or_alt_plus_drag_to_pan = (): string => '滚轮缩放。单击鼠标中键或按住 Alt 拖动以平移。';

export const ImageEditor__white = (): string => '白色';

export const ImageEditor__zoom = (): string => '缩放';

export const ImageEditor__zoom_in = (): string => '放大';

export const ImageEditor__zoom_out = (): string => '缩小';

export const ImageEngineState__busy_during_generation = ({ phase }: { phase: string }): string => `正在生成图像（${phase}）。引擎空闲后才能刷新数值。`;

export const ImageEngineState__could_not_read_state = (): string => "无法读取引擎状态。";

export const ImageEngineState__detail_label = ({ detail }: { detail: "model" | "profile" | "source" | "threads" }): string => {
  switch (detail) {
  case "model": return "模型版本";
  case "profile": return "运行配置";
  case "source": return "构建产物来源";
  case "threads": return "实际 CPU 线程数";
  default: {
    const exhaustive: never = detail;
    throw new Error(String(exhaustive));
  }
  }
};

export const ImageEngineState__engine_busy_until_idle = (): string => "引擎正在处理任务。请在空闲后刷新。";

export const ImageEngineState__engine_state = (): string => "引擎状态";

export const ImageEngineState__memory_label = ({ measure }: { measure: "wasm" | "file-cache" | "model-tensors" | "host-buffers" | "non-host-buffers" | "last-cpu-buffers" | "last-non-cpu-buffers" | "last-unknown-buffers" }): string => {
  switch (measure) {
  case "wasm": return "Wasm 内存容量";
  case "file-cache": return "模型文件读取缓存";
  case "model-tensors": return "模型张量的逻辑大小";
  case "host-buffers": return "管理中的主机缓冲区";
  case "non-host-buffers": return "管理中的非主机缓冲区";
  case "last-cpu-buffers": return "最近报告的 CPU 运行缓冲区";
  case "last-non-cpu-buffers": return "最近报告的非 CPU 运行缓冲区";
  case "last-unknown-buffers": return "最近报告的运行缓冲区（设备未知）";
  default: {
    const exhaustive: never = measure;
    throw new Error(String(exhaustive));
  }
  }
};

export const ImageEngineState__memory_observations = (): string => "内存观测值";

export const ImageEngineState__memory_values_are_not_total_gpu_memory = (): string => "这些类别可能重叠，不能作为总量、GPU 实际显存用量或可用显存。";

export const ImageEngineState__no_model_loaded = (): string => "引擎中未加载模型。";

export const ImageEngineState__not_observed_yet = (): string => "尚未获取引擎状态。";

export const ImageEngineState__observed_at = ({ time }: { time: string }): string => `获取时间：${time}`;

export const ImageEngineState__refresh_state = (): string => "刷新状态";

export const ImageEngineState__refreshing = (): string => "正在刷新…";

export const ImageEngineState__released = (): string => "引擎资源已释放。";

export const ImageEngineState__runtime_and_model = (): string => "运行环境与模型";

export const ImageEngineState__runtime_buffer_reports_may_be_missing = (): string => "运行缓冲区数值来自已有报告，可能已过时。0 B 也可能表示尚无报告。";

export const ImageEngineState__some_counters_saturated = (): string => "一个或多个内部计数器已达到最大值。";

export const ImageEngineState__unavailable = (): string => "此版本无法获取引擎状态。";

export const ImageEngineState__unknown_model = (): string => "未知模型";

export const ImageGenerationEditor__choose_model_to_begin = (): string => '选择已保存的模型，在“模型”中准备模型，或在下方选择本地文件。';

export const ImageGenerationEditor__custom_size = (): string => "自定义";

export const ImageGenerationEditor__edits_apply_to_next_generation = (): string => "编辑内容将从下一次生成开始生效。";

export const ImageGenerationEditor__fixed_seed = (): string => "固定种子";

export const ImageGenerationEditor__image_size = (): string => "图像尺寸";

export const ImageGenerationEditor__model_configuration = (): string => "组件";

export const ImageGenerationEditor__new_seed_each_time = (): string => "每次随机";

export const ImageGenerationEditor__pick_new_seed = (): string => "选择新种子并固定";

export const ImageGenerationEditor__prepare_model = (): string => "准备模型";

export const ImageGenerationEditor__remote_catalog_is_out_of_date = (): string => "远程模型列表已过期。使用自动选择前，请刷新列表。";

export const ImageGenerationEditor__remote_catalog_requires_manual_selection = (): string => "此远程模型列表不支持自动选择。请手动选择模型和组件。";

export const ImageGenerationEditor__remote_presets_only_apply_shared_settings = (): string => "远程预设仅应用图像 RPC 方法支持的设置。设备专用设置由提供方控制。";

export const ImageGenerationEditor__resolution_must_use_supported_dimensions = (): string => "宽高请使用128至2048像素之间的64的倍数。";

export const ImageGenerationEditor__sampling_settings = (): string => '采样设置';

export const ImageGenerationEditor__selected_remote_files_are_unavailable_or_changed = (): string => "部分所选远程文件不可用、已更改或不兼容。请检查模型配置；固定的文件未被替换。";

export const ImageGenerationEditor__swap_width_and_height = (): string => "交换宽高";

export const ImageGenerationEditor__view_result = (): string => "查看结果";

export const ImageGenerationHistory__close_details = (): string => '关闭详情';

export const ImageGenerationHistory__delete_image_file = (): string => '删除图像文件';

export const ImageGenerationHistory__deleting_image_file_affects_other_records = (): string => '仅删除生成的图像文件。历史记录、预览图像和输入图像会保留。引用此文件的其他记录将无法再显示该图像。';

export const ImageGenerationHistory__experimental_history_notice = (): string => '生成历史记录的保存是一项实验功能。Naidan 更新可能导致已保存的图片或生成信息丢失。请下载需要保留的图片。';

export const ImageGenerationHistory__first_page = (): string => '第一页';

export const ImageGenerationHistory__generation_details = (): string => '生成详情';

export const ImageGenerationHistory__include_settings_in_png = (): string => '在 PNG 中包含生成设置';

export const ImageGenerationHistory__last_page = (): string => '最后一页';

export const ImageGenerationHistory__load_more = (): string => '加载更多';

export const ImageGenerationHistory__loading_history = (): string => '正在加载历史记录…';

export const ImageGenerationHistory__next_page = (): string => '下一页';

export const ImageGenerationHistory__no_history_found = (): string => '未找到已保存的生成记录。';

export const ImageGenerationHistory__opfs_required = (): string => 'Naidan 使用 OPFS 存储时可使用历史记录。其他存储方式仍可生成和下载图片。';

export const ImageGenerationHistory__page_of_total = ({ page, total }: { page: number; total: number }): string => `第 ${page} 页，共 ${total} 页`;

export const ImageGenerationHistory__previous_page = (): string => '上一页';

export const ImageGenerationHistory__read_warnings = ({ shown, total }: { shown: number; total: number }): string => `读取警告（${shown} / ${total}）`;

export const ImageGenerationHistory__readable_matches = ({ shown, total }: { shown: number; total: number }): string => `可读取的匹配记录：${shown} / ${total}`;

export const ImageGenerationHistory__refresh = (): string => '刷新';

export const ImageGenerationHistory__remove_from_history = (): string => '从历史记录中移除';

export const ImageGenerationHistory__removing_keeps_image_files = (): string => '仅移除此历史记录条目。其他记录可能使用这些图片，因此图片文件会保留。';

export const ImageGenerationHistory__requested_seed = (): string => '请求的种子';

export const ImageGenerationHistory__requested_settings = (): string => '请求的设置';

export const ImageGenerationHistory__reuse_does_not_download_models = (): string => '复用设置不会下载模型。请重新选择缺失的文件。请求的种子为 -1 时，不代表实际使用的随机种子。';

export const ImageGenerationHistory__reuse_settings = (): string => '复用设置';

export const ImageGenerationHistory__search_history = (): string => '搜索提示词和模型';

export const ImageGenerationHistory__some_history_files_could_not_be_read = (): string => "部分历史文件无法读取。仅显示可读取的记录，原文件未被更改。";

export const ImageGenerationHistory__use_as_initial_image = (): string => '用作初始图片';

export const ImageGenerationHistory__use_as_reference_image = (): string => '用作参考图片';

export const ImageGenerationHistory__zip_backups_include_saved_history = (): string => "新建的 ZIP 备份包含已保存的生成记录和可用的图像文件。选择“替换”即可恢复记录。";

export const ImageGenerationLab__back_to_generation = (): string => '返回生成';

export const ImageGenerationLab__continue_without_missing_files = (): string => '不使用缺失文件继续';

export const ImageGenerationLab__debug = (): string => '调试';

export const ImageGenerationLab__disabled_loras_not_restored = (): string => "未找到以下已禁用的 LoRA，因此未恢复。您可以继续生成。";

export const ImageGenerationLab__history = (): string => "我生成的图像";

export const ImageGenerationLab__image_generation_entirely_in_browser = (): string => '完全在浏览器中生成图像';

export const ImageGenerationLab__models = (): string => '模型';

export const ImageGenerationLab__prepare_models_help = (): string => '下载模型或添加文件夹，然后返回生成页面选择设置。';

export const ImageGenerationLab__record_detailed_logs = (): string => '记录详细日志';

export const ImageGenerationLab__saved_models = (): string => "已保存的模型";

export const ImageGenerationLab__select_missing_files = (): string => '部分文件无法恢复。请重新选择，或明确选择不使用缺失文件继续。';

export const ImageGenerationMonitor__images_generated = ({ completed, total }: { completed: number, total: number }): string => `已生成 ${completed} / ${total} 张图像`;

export const ImageGenerationMonitor__preparing_generation = (): string => "正在准备生成…";

export const ImageGenerationMonitor__request_position = ({ current, total, image, images }: { current: number, total: number, image: number, images: number }): string => `提示词 ${current} / ${total} · 图像 ${image} / ${images}`;

export const ImageGenerationMonitor__saving_results = (): string => "正在保存生成结果…";

export const ImageGenerationMonitor__unsaved_images = ({ count }: { count: number }): string => `${count} 张图像尚未保存`;

export const ImageGenerationOperationActions__no_completed_images = (): string => "暂无可保存的已完成图像。";

export const ImageGenerationOperationActions__saving_results = (): string => "正在保存结果…";

export const ImageGenerationPreview__preview_from_cancelled_generation = (): string => '已取消生成的预览（未完成）';

export const ImageGenerationPreview__preview_from_failed_generation = (): string => '失败生成的预览（未完成）';

export const ImageGenerationProgress__processing_step = ({ current, total }: { current: number; total: number }): string => `正在处理第 ${current} / ${total} 步`;

export const ImageGenerationProgress__steps_completed = ({ current, total }: { current: number; total: number }): string => `已完成 ${current} / ${total} 步`;

export const ImageGenerationResults__about_saved_history = (): string => '关于历史记录保存';

export const ImageGenerationResults__current_images_are_temporary = (): string => "此视图中的图像是临时的。已保存的生成结果保留在“我生成的图像”中。";

export const ImageGenerationResults__display_settings = (): string => "显示设置";

export const ImageGenerationResults__history_save_failed_download_image = (): string => '图片已生成，但无法保存历史记录。您仍可下载下方图片。';

export const ImageGenerationResults__history_setting_applies_to_next_generation = (): string => "更改将从下一次生成开始生效。";

export const ImageGenerationResults__image_generation_failed = (): string => '图像生成失败';

export const ImageGenerationResults__images_kept_on_screen = (): string => "此页面保留的图像数";

export const ImageGenerationResults__latest_generation = (): string => '最近一次生成';

export const ImageGenerationResults__no_final_image_was_created = (): string => '此次尝试未生成完整图像。';

export const ImageGenerationResults__previous_results = (): string => '之前的生成结果';

export const ImageGenerationResults__retry_saving = (): string => '重试保存';

export const ImageGenerationResults__return_to_opfs_to_retry = (): string => "切回 OPFS 存储后即可重试保存这些生成记录。";

export const ImageGenerationResults__save_generation_history = (): string => '保存生成历史';

export const ImageGenerationResults__saved_to_history = (): string => "已保存到“我生成的图像”";

export const ImageGenerationResults__saving_history = (): string => '正在保存历史记录…';

export const ImageGenerationResults__unsaved_generations = (): string => '未保存的生成记录';

export const ImageGenerationResults__view_diagnostics = (): string => '查看诊断信息';

export const ImageGenerationResults__view_in_my_images = (): string => "在“我生成的图像”中查看";

export const ImageGenerationSettings__auto = (): string => '自动';

export const ImageGenerationSettings__click_to_enter_specific_seed = (): string => '点击输入指定种子';

export const ImageGenerationSettings__create_image_experimental = (): string => '创建图像（实验性）';

export const ImageGenerationSettings__explicitly_generate_random_seed_in_browser_for_each_image = (): string => '在浏览器中为每张图像明确生成随机种子';

export const ImageGenerationSettings__height = (): string => '高度';

export const ImageGenerationSettings__image_model = (): string => '图像模型';

export const ImageGenerationSettings__jpeg = (): string => 'JPEG';

export const ImageGenerationSettings__no_tools_available_for_this_provider = (): string => '此提供商没有可用工具';

export const ImageGenerationSettings__number_of_images = (): string => '图像数量';

export const ImageGenerationSettings__original = (): string => '原始';

export const ImageGenerationSettings__png = (): string => 'PNG';

export const ImageGenerationSettings__qty = (): string => '数量';

export const ImageGenerationSettings__resolution = (): string => '分辨率';

export const ImageGenerationSettings__save_format = (): string => '保存格式';

export const ImageGenerationSettings__seed = (): string => '种子';

export const ImageGenerationSettings__select_image_model = (): string => '选择图像模型';

export const ImageGenerationSettings__steps = (): string => '步数';

export const ImageGenerationSettings__swap_width_and_height = (): string => '交换宽度和高度';

export const ImageGenerationSettings__webp = (): string => 'WebP';

export const ImageGenerationSettings__width = (): string => '宽度';

export const ImageGenerationViewer__close_preview = (): string => '关闭预览';

export const ImageGenerationViewer__details = (): string => "Details and actions";

export const ImageGenerationViewer__image_preview = (): string => '查看图片';

export const ImageGenerationViewer__next_image = (): string => '下一张图片';

export const ImageGenerationViewer__previous_image = (): string => '上一张图片';

export const ImageGenerationViewer__reset_view = (): string => '适应图片';

export const ImageGenerationViewer__zoom_in = (): string => '放大';

export const ImageGenerationViewer__zoom_out = (): string => '缩小';

export const ImageGenerationWorkspace__generate_without_saving = (): string => "在此工作区生成但不保存";

export const ImageHistoryImage__could_not_load_image = (): string => '无法加载图片。';

export const ImageHistoryImage__image_unavailable = (): string => '此图片文件不可用。';

export const ImageHistoryImage__loading_image = (): string => '正在加载图片…';

export const ImageHostModelDirectories__browser_storage = (): string => '浏览器存储（OPFS）';

export const ImageHostModelDirectories__browser_storage_unavailable = (): string => '此浏览器无法将模型下载到浏览器存储（OPFS）。';

export const ImageHostModelDirectories__choose_folder_above_owner = (): string => '请选择包含 Hugging Face 所有者文件夹的上级文件夹，并保留各仓库中的文件路径。';

export const ImageHostModelDirectories__download_to = (): string => '下载位置';

export const ImageHostModelDirectories__example_folder_layout = (): string => '文件夹和文件名示例';

export const ImageHostModelDirectories__folder_access = ({ access }: { access: 'readwrite' | 'read' | 'prompt' | 'missing' | 'error' | 'unsupported' }): string => ({
  readwrite: '可读写',
  read: '需要写入权限',
  prompt: '需要访问权限',
  missing: '请重新选择文件夹',
  error: '无法访问文件夹',
  unsupported: '此浏览器或构建版本不可用',
})[access];

export const ImageHostModelDirectories__link_folder = (): string => '关联文件夹';

export const ImageHostModelDirectories__linked_folder = (): string => '已关联文件夹';

export const ImageHostModelDirectories__linked_folders = ({ count }: { count: number }): string => `已关联文件夹 (${count})`;

export const ImageHostModelDirectories__linked_folders_unavailable = (): string => '此浏览器或构建版本不支持关联文件夹。';

export const ImageHostModelDirectories__reconnect = (): string => '重新连接';

export const ImageHostModelDirectories__unlink = (): string => '取消关联';

export const ImageHostModelDirectories__unlink_keeps_files = (): string => '取消关联不会删除文件夹中的任何文件。';

export const ImageInferenceLocation__compute_with = (): string => "计算设备";

export const ImageInferenceLocation__connect_in_rpc_settings = (): string => "生成前，请在 Naidan RPC 设置中手动连接。";

export const ImageInferenceLocation__explicit_model_configuration = (): string => "明确指定模型配置";

export const ImageInferenceLocation__list_remote_models = (): string => "获取远程模型列表";

export const ImageInferenceLocation__refresh_connections = (): string => "刷新连接列表";

export const ImageInferenceLocation__remote_model = (): string => "远程模型";

export const ImageInferenceLocation__remote_models_are_read_only = (): string => "只能选择远程设备上已有的模型文件。有意不提供下载、导入和修改提供方设置的操作。";

export const ImageInferenceLocation__this_device = (): string => "此设备";

export const ImageInferenceLocation__use_configuration = (): string => "使用此配置";

export const ImageInfoDisplay__copy_prompt = (): string => '复制提示词';

export const ImageInfoDisplay__copy_seed = (): string => '复制种子';

export const ImageInfoDisplay__image_info = (): string => '图像信息';

export const ImageInfoDisplay__prompt = (): string => '提示词';

export const ImageInfoDisplay__seed = (): string => '种子';
