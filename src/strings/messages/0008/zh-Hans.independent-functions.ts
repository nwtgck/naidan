export const ImageInfoDisplay__size = (): string => '大小';

export const ImageInfoDisplay__steps = (): string => '步数';

export const ImageInputControls__add_reference_images = (): string => "添加参考图像";

export const ImageInputControls__change_strength = (): string => "变化强度";

export const ImageInputControls__choose_image = (): string => "选择图像";

export const ImageInputControls__choose_png_jpeg_or_webp = (): string => "请选择非空的 PNG、JPEG 或 WebP 图像。";

export const ImageInputControls__clipboard_failed = (): string => "Could not read the clipboard. Check browser permissions or focus this area and use Ctrl+V or ⌘V.";

export const ImageInputControls__clipboard_no_image = (): string => "There is no PNG, JPEG or WebP image on the clipboard.";

export const ImageInputControls__clipboard_unavailable = (): string => "Clipboard reading is unavailable. Focus this area and use Ctrl+V or ⌘V instead.";

export const ImageInputControls__drop_image_here = (): string => "将图像拖到此处或选择文件";

export const ImageInputControls__expand_image = (): string => "放大图像";

export const ImageInputControls__image_count = ({ count }: { count: number }): string => `${count}张图像`;

export const ImageInputControls__initial_image = (): string => "初始图像（图生图）";

export const ImageInputControls__initial_image_help = (): string => "初始图像会调整到输出尺寸。强度越高，变化越大。透明像素使用白色背景。";

export const ImageInputControls__input_images = (): string => "输入图像";

export const ImageInputControls__model_support_required = (): string => "参考图像需要经过图像条件训练的模型。生成成功并不证明模型使用了参考图像。初始图像和参考图像可以组合使用。";

export const ImageInputControls__move_earlier = (): string => "前移";

export const ImageInputControls__move_later = (): string => "后移";

export const ImageInputControls__paste_help = (): string => "Focus this area and paste an image with Ctrl+V or ⌘V. Plain text is not imported.";

export const ImageInputControls__paste_image = (): string => "Paste image";

export const ImageInputControls__preview_unavailable = (): string => "无法预览此图像。请选择其他图像。";

export const ImageInputControls__reading_clipboard = (): string => "Reading clipboard…";

export const ImageInputControls__reference_images = (): string => "参考图像（生成条件）";

export const ImageInputControls__reference_images_help = (): string => "参考图像将按此顺序传给模型。图像支持情况因模型而异。";

export const ImageInputControls__remove = (): string => "移除";

export const ImageInputControls__replace_image = (): string => "替换";

export const ImageLoraControls__add_adapter = (): string => "添加适配器";

export const ImageLoraControls__choose_adapters_for_selected_model = (): string => '请选择适用于当前模型的适配器。生成图像成功并不代表 LoRA 已应用。启用调试模式可查看运行日志。这些选择不会保存。';

export const ImageLoraControls__choose_files = (): string => '选择文件';

export const ImageLoraControls__choose_saved_adapter = (): string => "选择已保存的适配器";

export const ImageLoraControls__choose_up_to_16_gguf_or_safetensors_files = (): string => '请选择最多 16 个非空 GGUF 或 safetensors 文件。';

export const ImageLoraControls__enabled = (): string => '启用';

export const ImageLoraControls__lora_adapters = (): string => 'LoRA';

export const ImageLoraControls__remove = (): string => '移除';

export const ImageLoraControls__saved_adapter_compatibility_unverified = (): string => "尚未验证与所选模型的兼容性。仅添加您主动选择的适配器。";

export const ImageLoraControls__saved_adapters = (): string => "已保存的适配器";

export const ImageLoraControls__selected_adapters = ({ count }: { count: number }): string => `已启用${count}个`;

export const ImageLoraControls__strength = (): string => '强度';

export const ImageModelCatalog__checking_saved_models = (): string => '正在检查已保存的模型。检查完成后即可下载。';

export const ImageModelCatalog__download_queue = (): string => "下载队列";

export const ImageModelCatalog__int8_convrot_download_and_use_are_unavailable = (): string => '当前图像生成引擎不支持 INT8 ConvRot，无法在应用内下载或使用此配置。';

export const ImageModelCatalog__optional_lora = (): string => "可选 LoRA";

export const ImageModelCatalog__queued = (): string => "排队中";

export const ImageModelCatalog__recommended = (): string => '推荐';

export const ImageModelCatalog__reference_style_lora_help = (): string => "适用于 Krea 2 Turbo 的风格参考/编辑适配器，需要参考图像。下载后请在 LoRA 控件中手动添加。尚未验证原生运行时是否成功应用。";

export const ImageModelCatalog__saved_choose_in_lora_controls = (): string => "已保存，请在 LoRA 控件中选择";

export const ImageModelCatalog__update_the_image_engine_to_use_this_quantization = (): string => '请更新图像生成引擎，以在应用内下载和使用此量化模型。';

export const ImageModelLocalFileRecovery__add_image_model_files_then_select_the_model = (): string => 'Add image model files already on your device or link their folder, then select the model in image generation.';

export const ImageModelLocalFileRecovery__could_not_open_local_image_model_files = (): string => 'Could not open the local image model files.';

export const ImageModelNumberInput__automatic = (): string => '自动';

export const ImageModelNumberInput__fixed = (): string => '固定';

export const ImageModelNumberInput__model_recommended_value = (): string => '模型推荐值';

export const ImageModelNumberInput__naidan_standard_value = (): string => 'Naidan 标准值';

export const ImageModelPicker__choose_a_model = (): string => "选择模型";

export const ImageModelPicker__search_choices = (): string => "搜索候选项";

export const ImageModelPicker__use_built_in_component = (): string => '使用模型内置组件';

export const ImageNumberPreferenceMenu__change_with_model = (): string => '随模型调整';

export const ImageNumberPreferenceMenu__keep_using_this_number = (): string => '继续使用此数值';

export const ImagePendingHistory__discard = (): string => "丢弃未保存的数据";

export const ImagePendingHistory__discard_warning = (): string => "丢弃此未保存的图像？已保存的图像不会被删除。";

export const ImagePendingHistory__download_image = (): string => "下载图像";

export const ImagePendingHistory__save_without_generating_again = (): string => "重新保存原始图像，无需再次生成。关闭此浏览器标签页后，未保存的图像将丢失。";

export const ImagePendingHistory__unsaved_images = (): string => "未保存的图像";

export const ImagePendingRuns__completion_unconfirmed = (): string => "完成状态未确认。保存不会将本次运行标记为成功。";

export const ImagePendingRuns__discard_pending_save = (): string => "丢弃待保存的数据";

export const ImagePendingRuns__discard_warning = (): string => "丢弃待保存的数据？未保存的数据将丢失，已保存的图像不会被删除。";

export const ImagePendingRuns__download_image = (): string => "下载图像";

export const ImagePendingRuns__run_information_pending = (): string => "生成状态尚未保存，图像数据可能已保存。";

export const ImagePendingRuns__save_without_generating_again = (): string => "重试保存到原存储位置，不会重新生成。关闭此标签页后，未保存的数据将丢失。";

export const ImagePendingRuns__unsaved_runs = (): string => "未保存的生成结果";

export const ImageRecoveredOutputs__discard_image = (): string => "丢弃已恢复的图像";

export const ImageRecoveredOutputs__discard_warning = (): string => "是否从内存中丢弃此已恢复的图像？不会删除已保存的图像。请等待正在进行的保存完成。";

export const ImageRecoveredOutputs__download_image = (): string => "下载图像";

export const ImageRecoveredOutputs__managed_by_pending_run = (): string => "此图像属于尚未保存的运行。请在未保存运行面板中重试保存或丢弃该运行。";

export const ImageRecoveredOutputs__recovery_explanation = (): string => "已收到完整的图像数据，但无法确认生成是否完成。保存或下载这些图像不会将本次运行标记为成功。关闭工作区后仍会保留数据，但关闭此浏览器选项卡后不会保留。";

export const ImageRecoveredOutputs__unconfirmed = (): string => "完成状态未确认";

export const ImageRecoveredOutputs__unconfirmed_images = (): string => "已恢复的图像 — 完成状态未确认";

export const ImageRemoteModelConfiguration__select_automatically = (): string => "自动选择";

export const ImageRepositoryImport__choose_files = (): string => "选择模型文件";

export const ImageRepositoryImport__drop_help = (): string => "将模型文件夹或 GGUF、safetensors 文件拖放到此处。";

export const ImageSamplingReceipt__name_not_reported = (): string => '未记录名称';

export const ImageSamplingReceipt__used_for_generation = (): string => '生成时使用的设置';

export const ImageVaeTileSizeInput__automatic = (): string => '自动';

export const ImageVaeTileSizeInput__fixed = (): string => '固定';

export const ImportExportModal__add_new = (): string => '新增';

export const ImportExportModal__also_in_this_zip = (): string => "此 ZIP 中还包含";

export const ImportExportModal__analyzing_file = (): string => '正在分析文件...';

export const ImportExportModal__append_keeps_current_data = (): string => '保留当前数据不变，并从 ZIP 文件中添加新项目。';

export const ImportExportModal__append_merge = (): string => '追加（合并）';

export const ImportExportModal__append_preset = (): string => '追加预设';

export const ImportExportModal__append_restores_initial_settings = (): string => '如果仍在使用初始设置，追加时也会从 ZIP 恢复设置。';

export const ImportExportModal__back = (): string => '返回';

export const ImportExportModal__back_to_menu = (): string => '← 返回菜单';

export const ImportExportModal__base64_contains_the_same_zip_data_without_a_url = (): string => "Prepare the same selected ZIP data as a Base64 string, then copy it. The data is not placed in a URL.";

export const ImportExportModal__base64_copied = (): string => "Base64 copied.";

export const ImportExportModal__base64_string = (): string => "Base64 string";

export const ImportExportModal__cancel = (): string => '取消';

export const ImportExportModal__chat_count = ({ count }: { count: number }): string => (
  `${count} 个聊天`
);

export const ImportExportModal__chat_title_prefix = (): string => '聊天标题前缀';

export const ImportExportModal__chats = (): string => '聊天';

export const ImportExportModal__compressing_data = (): string => '正在压缩数据...';

export const ImportExportModal__content_preview = (): string => '内容预览';

export const ImportExportModal__copy_base64 = (): string => "Copy Base64";

export const ImportExportModal__copy_zip_as_base64 = (): string => "Copy ZIP as Base64";

export const ImportExportModal__could_not_copy_base64 = (): string => "Could not copy Base64.";

export const ImportExportModal__could_not_prepare_base64 = (): string => "Could not prepare Base64.";

export const ImportExportModal__could_not_read_base64_zip = (): string => "Could not read the ZIP from Base64.";

export const ImportExportModal__custom_click_to_reset = (): string => '自定义（点击重置）';

export const ImportExportModal__default_marker = (): string => '（默认）';

export const ImportExportModal__default_model = (): string => '默认模型';

export const ImportExportModal__download_full_backup = (): string => "下载 Naidan 数据的 ZIP 备份。";

export const ImportExportModal__download_zip = (): string => '下载 ZIP';

export const ImportExportModal__drop_one_zip_at_a_time = (): string => '每次只拖放一个 ZIP 文件。';

export const ImportExportModal__error = (): string => '错误';

export const ImportExportModal__exclude_chat_files = (): string => "排除聊天文件";

export const ImportExportModal__exclude_chat_history = (): string => '排除聊天历史记录';

export const ImportExportModal__exclude_chats = (): string => '排除聊天';

export const ImportExportModal__experimental = (): string => '实验性';

export const ImportExportModal__export = (): string => '导出';

export const ImportExportModal__export_failed = (): string => '导出失败';

export const ImportExportModal__export_now = (): string => '立即导出';

export const ImportExportModal__export_options = (): string => '导出选项';

export const ImportExportModal__export_successful = (): string => '导出成功！';

export const ImportExportModal__failed_to_analyze_file = (): string => '文件分析失败';

export const ImportExportModal__filename_tag_example = (): string => '例如 before-update';

export const ImportExportModal__filename_tag_optional = (): string => '文件名标签（可选）';

export const ImportExportModal__files = (): string => '文件';

export const ImportExportModal__folders = (): string => "文件夹";

export const ImportExportModal__global_system_prompt = (): string => '全局系统提示词';

export const ImportExportModal__group_name_prefix = (): string => '组名称前缀';

export const ImportExportModal__groups = (): string => '组';

export const ImportExportModal__ignore = (): string => '忽略';

export const ImportExportModal__image_generation_data = (): string => "图像生成数据";

export const ImportExportModal__image_generation_files_are_still_included = (): string => "ZIP 仍会包含已保存的图像生成所用的文件。";

export const ImportExportModal__import = (): string => '导入';

export const ImportExportModal__import_export = (): string => '导入 / 导出';

export const ImportExportModal__import_failed = (): string => '导入失败';

export const ImportExportModal__import_successful = (): string => '导入成功！';

export const ImportExportModal__importing_data = (): string => '正在导入数据...';

export const ImportExportModal__keep_current = (): string => '保留当前值';

export const ImportExportModal__linked_folders_need_access_on_this_device = (): string => "已链接文件夹中的文件会保留在原文件夹中。使用恢复的链接需要在此设备上拥有这些文件夹的访问权限。";

export const ImportExportModal__lm_parameters = (): string => 'LM 参数（温度等）';

export const ImportExportModal__mode_and_data_strategy = (): string => '模式和数据策略';

export const ImportExportModal__model_graph_definitions = (): string => "模型图定义";

export const ImportExportModal__next = (): string => '下一步';

export const ImportExportModal__no_settings_or_profiles = (): string => '此备份中未找到设置或配置文件。';

export const ImportExportModal__output_filename = (): string => '输出文件名';

export const ImportExportModal__overwrite = (): string => '覆盖';

export const ImportExportModal__paste_base64_to_import = (): string => "Paste Base64 to import";

export const ImportExportModal__paste_the_base64_zip_to_review_before_importing = (): string => "Paste the copied Base64 string. Review the restored ZIP and import settings before importing.";

export const ImportExportModal__portable_data = (): string => '便携数据';

export const ImportExportModal__prepare_base64 = (): string => "Prepare Base64";

export const ImportExportModal__preparing_base64 = (): string => "Preparing Base64…";

export const ImportExportModal__profiles = (): string => '配置文件';

export const ImportExportModal__provider_profiles = (): string => '提供商配置文件';

export const ImportExportModal__read_base64 = (): string => "Read Base64";

export const ImportExportModal__ready_to_export = (): string => '可以导出';

export const ImportExportModal__replace_clears_current_data = (): string => "清除现有的聊天、设置、工作流、图像生成数据、浏览器文件夹、文件夹链接、模型图定义和 RPC 连接，然后从 ZIP 恢复数据。ZIP 中缺少的现有项目会被删除。";

export const ImportExportModal__replace_restore = (): string => '替换（恢复）';

export const ImportExportModal__restore_if_initial = (): string => '未更改时恢复';

export const ImportExportModal__restore_preset = (): string => '恢复预设';

export const ImportExportModal__rpc_connections = (): string => "RPC 连接";

export const ImportExportModal__rpc_private_keys_stay_in_the_original_browser = (): string => "RPC 私钥会保留在创建它们的浏览器中。";

export const ImportExportModal__settings_and_profiles = (): string => '设置和配置文件';

export const ImportExportModal__title_generation_model = (): string => '标题生成模型';

export const ImportExportModal__untitled_chat = (): string => '无标题聊天';

export const ImportExportModal__upload_backup_to_restore_or_merge = (): string => '选择备份 ZIP 或将其拖放到此处，以恢复或合并数据。';

export const ImportExportModal__url_and_http_headers = (): string => 'URL 和 HTTP 标头';

export const ImportExportModal__verifying_integrity = (): string => '正在验证完整性...';

export const ImportExportModal__view_in_file_explorer = (): string => '在文件资源管理器中查看';

export const ImportExportModal__workflow_run_history = (): string => "工作流运行记录";

export const ImportExportModal__workflows = (): string => "工作流";

export const ImportExportModal__zip_may_include_connection_credentials = (): string => "ZIP 文件可能包含连接设置中保存的凭据。";

export const ImportExportService__export_dump_failed = (): string => '导出转储失败';

export const ImportExportService__invalid_zip_file = (): string => '无效的 ZIP 文件';

export const LanguageSelector__language = (): string => '语言';

export const LauncherSettings__could_not_save_display_settings = (): string => '无法保存显示设置，请重试。';

export const LauncherSettings__only_changes_visibility_on_home_and_in_the_launcher = (): string => '仅更改主页和启动器中的显示状态。';

export const LauncherSettings__show_unimplemented_launcher_entries = (): string => '显示尚未实现的启动器项目';

export const LlamaCppBrowserArchitectureSettings__applies_on_next_qwen4_use = (): string => '下次使用兼容的 Qwen4 模型时生效。如果生成速度明显下降，请尝试关闭此设置。';

export const LlamaCppBrowserArchitectureSettings__could_not_save_optimization_settings = (): string => '无法保存推理优化设置。';

export const LlamaCppBrowserArchitectureSettings__optimize_qwen4_inference = (): string => '优化 Qwen4 推理';

export const LlamaCppBrowserDeletionDialog__also_delete_shared_multimodal_files = (): string => "同时删除共享的多模态文件";

export const LlamaCppBrowserDeletionDialog__other_variants_will_lose_multimodal_support = (): string => "此仓库中的其他模型也使用这些文件。删除后，它们将无法使用多模态功能。";

export const LlamaCppBrowserDownloadDestination__browser_storage = (): string => '浏览器存储（OPFS）';

export const LlamaCppBrowserDownloadDestination__download_to = (): string => '下载位置';

export const LlamaCppBrowserDownloadDestination__linked_folder = (): string => '已关联文件夹';

export const LlamaCppBrowserDownloadDestination__not_linked = (): string => 'Not linked';

export const LlamaCppBrowserDownloadDestination__reconnect_in_folder_settings = (): string => 'Open Link folder beside a download destination to reconnect.';

export const LlamaCppBrowserDownloadSources__copy_failed = (): string => "无法复制。请选择地址并手动复制。";

export const LlamaCppBrowserDownloadSources__copy_url = (): string => "复制地址";

export const LlamaCppBrowserDownloadSources__current_file = (): string => "当前处理的文件";

export const LlamaCppBrowserDownloadSources__files_and_sources = (): string => "文件与下载来源";

export const LlamaCppBrowserDownloadSources__request_urls_help = (): string => "这些是 Naidan 请求的文件地址。";

export const LlamaCppBrowserDownloadSources__revision = (): string => "修订版本";

export const LlamaCppBrowserDownloadSources__url_copied = (): string => "已复制地址。";

export const LlamaCppBrowserErrorDetails__copied = (): string => "已复制";

export const LlamaCppBrowserErrorDetails__copy_details = (): string => "复制详情";

export const LlamaCppBrowserErrorDetails__copy_failed_select_the_text = (): string => "无法复制。请选择文本进行复制。";

export const LlamaCppBrowserErrorDetails__details = (): string => "详情";
