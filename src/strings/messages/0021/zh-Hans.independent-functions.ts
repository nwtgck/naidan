export const naidanRpc__responder = (): string => "等待连接";

export const naidanRpc__rpc_connections_stopped = (): string => "RPC 连接已停止。";

export const naidanRpc__save_connection = (): string => "仅保存连接设置，不发起连接";

export const naidanRpc__saved = (): string => "已保存信任和连接设置";

export const naidanRpc__saving = (): string => "正在保存…";

export const naidanRpc__server = (): string => "Piping Server 源地址";

export const naidanRpc__start = (): string => "开始配对";

export const naidanRpc__stop_not_confirmed_check_managing_tab = (): string => "无法确认是否已停止。请检查管理连接的标签页。";

export const naidanRpc__stopping = (): string => "正在停止，等待当前任务结束";

export const naidanRpc__summary = (): string => "连接到另一个 Naidan，并选择要提供的功能。通信内容会在 Naidan 之间加密。";

export const naidanRpc__temporary = (): string => "仅限本次连接";

export const naidanRpc__title = (): string => "Naidan RPC";

export const naidanRpc__transport = (): string => "传输方式";

export const naidanRpc__use_help = (): string => "在聊天设置中选择此连接，或将其选为图像生成的计算目标。可用的远程功能由对方决定。";

export const naidanRpc__waiting_for_capacity = (): string => "正在等待此服务器的可用连接名额";

export const stableDiffusionCppBrowser__add_models = (): string => "添加模型";

export const stableDiffusionCppBrowser__advanced_parameters = (): string => "高级参数";

export const stableDiffusionCppBrowser__advanced_parameters_help = (): string => "auto 使用模型默认值，种子 -1 表示随机。Qwen Image 2.1 的前缀缓存可能占用大量内存，可在模型参数中设置 qwen_image_2_1_prefix_cache=false 将其禁用。";

export const stableDiffusionCppBrowser__apply_recommended_settings = (): string => "应用推荐设置";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__artifact_not_installed = (): string => "Image runtime artifacts are not installed in this Naidan build. See the feature README for the lcore artifact installation step.";

export const stableDiffusionCppBrowser__bf16_retention_requires_an_updated_image_engine = (): string => "请更新图像生成引擎，以 BF16 格式保留权重。";

export const stableDiffusionCppBrowser__bf16_weight_conversion = (): string => "BF16 权重转换";

export const stableDiffusionCppBrowser__bf16_weight_conversion_help = (): string => "F32 保留 BF16 数值，但这些权重的内存占用会翻倍。F16 的权重内存占用不变，但可能损失精度和数值范围。已有量化保持不变。";

export const stableDiffusionCppBrowser__bf16_weight_storage = (): string => "BF16 权重存储格式";

export const stableDiffusionCppBrowser__bf16_weight_storage_help = (): string => "F32 保留 BF16 数值，但权重内存用量会加倍。F16 可减少内存用量，但可能损失精度和数值范围。BF16 保留受支持的矩阵和嵌入权重；归一化权重和偏置仍可能使用 F32。现有量化保持不变。";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__cancel = (): string => "Cancel";

export const stableDiffusionCppBrowser__cancel_wait_help = (): string => "等待当前原生操作安全返回以保持模型加载。强制停止将释放模型。";

export const stableDiffusionCppBrowser__cancelled = (): string => "生成已取消。";

export const stableDiffusionCppBrowser__catalog_download = (): string => "下载文件";

export const stableDiffusionCppBrowser__catalog_drop_help = (): string => "创建上述三个仓库文件夹，保留所有内部路径，然后将这三个文件夹一起或分别拖入本地库。请勿拖入它们的共同父文件夹。选择扩散模型后，会从已导入的多个仓库查找匹配组件。";

export const stableDiffusionCppBrowser__catalog_file_notice = (): string => "仅下载所选文件。请查看各发布方的使用条款。大小为存储空间估计值，并非运行内存。";

export const stableDiffusionCppBrowser__catalog_help = (): string => "为每个模型选择扩散模型、图像解码器和文本编码器。“下载并选择”只会将所选文件下载到本地存储。打开目录或更改选项不会发起网络请求。“从已保存的文件中选择”保持离线。";

export const stableDiffusionCppBrowser__catalog_layout = (): string => "本地文件夹结构";

export const stableDiffusionCppBrowser__catalog_qwen_image = (): string => "文生图需要三个文件：扩散模型、Qwen Image 2.1 专用 VAE，以及 Qwen3-VL-8B 文本编码器。不能替换成旧版 Qwen Image VAE。文生图无需 mmproj；此页面尚不提供图像编辑。";

export const stableDiffusionCppBrowser__catalog_source = (): string => "文件与使用条款";

export const stableDiffusionCppBrowser__catalog_title = (): string => "模型目录";

export const stableDiffusionCppBrowser__catalog_validation = (): string => "这些组合基于上游支持情况，并非已验证的浏览器推理结果。实际生成和内存使用取决于浏览器与设备。大小为预计下载容量，不是所需 GPU 内存。";

export const stableDiffusionCppBrowser__catalog_z_image = (): string => "需要三个文件：扩散模型、兼容 Z-Image/FLUX.1 的 VAE，以及 Qwen3-4B 文本编码器。建议先尝试 8 步、引导强度 1。下列 VAE 来自 Z-Image 发行版。";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__check_inputs = (): string => "Check the selected files and parameter ranges.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__checkpoint = (): string => "Self-contained checkpoint";

export const stableDiffusionCppBrowser__choose_repository_folder = (): string => "选择文件夹";

export const stableDiffusionCppBrowser__clear_previews = (): string => "清除预览";

export const stableDiffusionCppBrowser__clear_results = (): string => "清除结果";

export const stableDiffusionCppBrowser__clip_g_file = (): string => "CLIP-G 文本编码器";

export const stableDiffusionCppBrowser__clip_l_file = (): string => "CLIP-L 文本编码器";

export const stableDiffusionCppBrowser__companion_files_help = (): string => "手动文件不使用自动组件选择。请选择后端支持的 GGUF 或 safetensors。对于分片或索引，请在上方导入完整文件夹。";

export const stableDiffusionCppBrowser__component_evidence_help = (): string => "自动选择依据张量结构。同结构衍生模型仍可能改变结果。此文本生图界面不使用图像编辑投影器。";

export const stableDiffusionCppBrowser__component_required = (): string => "必需";

export const stableDiffusionCppBrowser__components_detected = (): string => "模型组件";

export const stableDiffusionCppBrowser__conditioning_cache = (): string => "条件缓存条目数";

export const stableDiffusionCppBrowser__copy_logs = (): string => "复制日志";

export const stableDiffusionCppBrowser__debug_help = (): string => "在生成按钮旁于开始前启用，记录每次生成及步骤的耗时、传输字节数和已有GPU等待。等待时间并非GPU执行时间；多个等待可能重叠，不应直接相加。日志有容量限制且仅保存在本机，提示词和令牌转储会被隐藏；分享前仍请检查文件名等技术信息。";

export const stableDiffusionCppBrowser__debug_mode = (): string => "调试模式（详细日志）";

export const stableDiffusionCppBrowser__decoding_image = (): string => '正在解码图像…';

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__diagnostics = (): string => "Diagnostics";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__diffusion_file = (): string => "Diffusion model file";

export const stableDiffusionCppBrowser__distilled_guidance = (): string => "蒸馏引导强度";

export const stableDiffusionCppBrowser__download_and_select = (): string => "下载并选择";

export const stableDiffusionCppBrowser__download_cancelled = (): string => "下载已取消。已完成的文件会保留；重试将重新下载未完成的文件。";

export const stableDiffusionCppBrowser__download_complete = (): string => "已下载";

export const stableDiffusionCppBrowser__download_failed = (): string => "下载失败。请查看下方库中的错误；现有文件未被覆盖。";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__download_png = (): string => "Download PNG";

export const stableDiffusionCppBrowser__downloaded_but_incomplete = (): string => "文件已保存，但未能识别必需的模型组件。请查看检查详情。";

export const stableDiffusionCppBrowser__downloading_selected = (): string => "正在下载…";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__encoding = (): string => "Encoding image…";

export const stableDiffusionCppBrowser__experimental_local_workspace = (): string => "在浏览器中本地生成图像。";

export const stableDiffusionCppBrowser__file_count = ({ count }: { count: number }): string => `${count} 个文件`;

export const stableDiffusionCppBrowser__files_available = ({ available, total }: { available: number, total: number }): string => `${available}/${total} 已就绪`;

export const stableDiffusionCppBrowser__filter_components = (): string => "筛选文件和仓库";

export const stableDiffusionCppBrowser__flash_attention = (): string => "Flash Attention（实验性）";

export const stableDiffusionCppBrowser__force_stop = (): string => "强制停止并释放模型";

export const stableDiffusionCppBrowser__gallery_budget = (): string => "超过设置数量或内存预算（结果256 MiB，预览64 MiB）时移除最旧图像。请保存需要保留的图像。";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__generate = (): string => "Generate";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__generated_images = (): string => "Generated images";

export const stableDiffusionCppBrowser__generation_time = (): string => "耗时";

export const stableDiffusionCppBrowser__gpu_budget = (): string => "GPU 工作内存目标（MiB）";

export const stableDiffusionCppBrowser__gpu_budget_help = (): string => "留空时不设置管理预算，而是使用设备的分配限制。可选预算涵盖常驻权重和工作缓冲区，并非模型文件大小限制。预算过小可能导致生成失败或增加传输；数值更大也不代表有足够的可用内存。为 Wasm32 显式设置的预算必须小于 4096 MiB。";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__guidance = (): string => "Guidance scale";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__height = (): string => "Height";

export const stableDiffusionCppBrowser__history_is_temporary = (): string => "图像仅在此页面临时保留。离开前请保存需要的图像。";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__hosted_build_required = (): string => "This experiment currently requires the hosted version. Other Naidan features remain available in the standalone version.";

export const stableDiffusionCppBrowser__image_generation_lab = (): string => '图像生成';

export const stableDiffusionCppBrowser__import_models = (): string => "导入本地模型";

export const stableDiffusionCppBrowser__import_repository_help = (): string => "将模型文件夹拖到此处，或选择文件夹以添加。";

export const stableDiffusionCppBrowser__importing_repository = (): string => "正在复制仓库到本地存储…";

export const stableDiffusionCppBrowser__incompatible_candidate = (): string => "不可选择";

export const stableDiffusionCppBrowser__incomplete_components = (): string => "请选择必需的模型组件。";

export const stableDiffusionCppBrowser__inspection_issues = (): string => "需要检查的文件";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__jspi_unavailable = (): string => "This browser does not expose JSPI (JavaScript Promise Integration). Select the Asyncify profile.";

export const stableDiffusionCppBrowser__keep_model_loaded = (): string => "生成后保留模型";

export const stableDiffusionCppBrowser__keep_previews = (): string => "保留预览历史";

export const stableDiffusionCppBrowser__listing_repositories = (): string => "正在列出已保存的模型文件…";

export const stableDiffusionCppBrowser__lm_file = (): string => "文本编码器（语言模型）";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__loading_model = (): string => "Loading model…";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__loading_runtime = (): string => "Loading runtime…";

export const stableDiffusionCppBrowser__local_files_only = (): string => "获取模型需要明确操作。生成只读取本地文件，不会自动下载缺失组件。";

export const stableDiffusionCppBrowser__local_library = (): string => "本地模型仓库";

export const stableDiffusionCppBrowser__logs_copied = (): string => "日志已复制。";

export const stableDiffusionCppBrowser__logs_copy_failed = (): string => "无法访问剪贴板。请使用“保存日志”。";

export const stableDiffusionCppBrowser__main_image_model = (): string => "图像模型";

export const stableDiffusionCppBrowser__manual_model_files = (): string => "手动选择文件（高级）";

export const stableDiffusionCppBrowser__memory64_unavailable = (): string => "此浏览器不支持64位 WebAssembly。请选择 Wasm32 配置。";

export const stableDiffusionCppBrowser__memory_and_cancellation = (): string => "正常停止后可保持模型加载。强制停止、失败或离开页面会释放运行时，不会删除已保存模型文件。";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__model_and_runtime = (): string => "Model and runtime";

export const stableDiffusionCppBrowser__model_arguments = (): string => "模型参数";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__model_file = (): string => "Checkpoint file";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__model_layout = (): string => "Model layout";

export const stableDiffusionCppBrowser__model_resident = (): string => "模型已加载";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__negative_prompt = (): string => "Negative prompt";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__no_images_yet = (): string => "No images generated yet.";

export const stableDiffusionCppBrowser__preset_policy = (): string => "根据张量结构、变体元数据或已验证下载记录判断，而非文件名。预览时机、分辨率和内存设置是Naidan初始值，不是发布方保证。保留提示词、种子、预览开关、运行配置和内存预算。";

export const stableDiffusionCppBrowser__preset_sources = (): string => "来源和应用默认值";

export const stableDiffusionCppBrowser__preset_unknown = (): string => "无法确认该模型或变体的推荐设置。请手动设置，不会仅凭文件名判断。";

export const stableDiffusionCppBrowser__preview_after_step = (): string => "从此步之后";

export const stableDiffusionCppBrowser__preview_empty = (): string => "在对应步骤显示预览。";

export const stableDiffusionCppBrowser__preview_enabled = (): string => "生成时显示预览";

export const stableDiffusionCppBrowser__preview_help = (): string => "生成时可更改开关、间隔和最长边。较小的投影预览只在界面中放大，不增加细节或保存图像的像素数。详细预览会增加解码计算，缩小显示尺寸不会减少该计算。";

export const stableDiffusionCppBrowser__preview_interval = (): string => "步数间隔（1＝每步）";

export const stableDiffusionCppBrowser__preview_limit = (): string => "预览保留数量";

export const stableDiffusionCppBrowser__preview_max_edge = (): string => "预览最大边长";

export const stableDiffusionCppBrowser__preview_mode = (): string => "预览方式";

export const stableDiffusionCppBrowser__preview_mode_locked = (): string => "该运行时在采样开始时固定预览解码方式。请在下次生成前更改方式；其他预览控制仍可实时更改。";

export const stableDiffusionCppBrowser__preview_original = (): string => "原始预览尺寸";

export const stableDiffusionCppBrowser__preview_projection = (): string => "轻量（简易显示）";

export const stableDiffusionCppBrowser__preview_start_step = (): string => "从此步开始预览";

export const stableDiffusionCppBrowser__preview_title = (): string => "生成预览";

export const stableDiffusionCppBrowser__preview_vae = (): string => "详细（图像解码器）";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__profile = (): string => "Execution profile";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__prompt = (): string => "Prompt";

export const stableDiffusionCppBrowser__qwen_preset_policy = (): string => "Qwen的引导值6和Euler来自上游示例。20步及预览起始位置是Naidan初始值，不是公布的最优值。";

export const stableDiffusionCppBrowser__qwen_vae_bounded = (): string => "将 Qwen 解码瓦片限制为16×16";

export const stableDiffusionCppBrowser__qwen_vae_help = (): string => "适用于启用分块的 Qwen Image 2.1。保持输出分辨率，避免大尺寸单块解码。这是兼容性措施，不保证消除单色输出。";

export const stableDiffusionCppBrowser__recommended_preview_summary = (): string => "推荐的预览值：";

export const stableDiffusionCppBrowser__recommended_settings = (): string => "推荐设置";

export const stableDiffusionCppBrowser__refresh_repositories = (): string => "刷新本地模型";

export const stableDiffusionCppBrowser__release_model = (): string => "释放模型";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__remove = (): string => "Remove";

export const stableDiffusionCppBrowser__result_limit = (): string => "结果保留数量";

export const stableDiffusionCppBrowser__runtime_settings = (): string => "运行环境与高级设置";

export const stableDiffusionCppBrowser__sampler = (): string => "采样器";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__sampling = (): string => "Generating image…";

export const stableDiffusionCppBrowser__save_logs = (): string => "保存日志";

export const stableDiffusionCppBrowser__scanning_repositories = (): string => "正在检查本地文件头…";

export const stableDiffusionCppBrowser__scheduler = (): string => "调度器";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__seed = (): string => "Seed";

export const stableDiffusionCppBrowser__select_component = (): string => "选择模型文件";

export const stableDiffusionCppBrowser__select_saved_recipe = (): string => "从已保存的文件中选择";

export const stableDiffusionCppBrowser__selected = (): string => "已选择";

export const stableDiffusionCppBrowser__selected_model = (): string => "使用的模型";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__separate_components = (): string => "Separate components (advanced)";

export const stableDiffusionCppBrowser__show_all_weights = (): string => "显示未验证的本地权重（高级）";

export const stableDiffusionCppBrowser__show_logs = (): string => "显示已记录的日志";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__steps = (): string => "Sampling steps";

export const stableDiffusionCppBrowser__stopping_retained = (): string => "正在安全停止…";

export const stableDiffusionCppBrowser__structural_match = (): string => "结构匹配（未验证权重一致性）";

export const stableDiffusionCppBrowser__t5_file = (): string => "T5 文本编码器";

export const stableDiffusionCppBrowser__uniform_image_warning = (): string => "返回的像素颜色一致。如非预期，请查看诊断日志。未自动重新生成。";

export const stableDiffusionCppBrowser__unverified_candidate = (): string => "未验证";

export const stableDiffusionCppBrowser__vae_file = (): string => "图像解码器（VAE）";

export const stableDiffusionCppBrowser__vae_tile_size = (): string => "VAE 块大小（潜空间像素）";

export const stableDiffusionCppBrowser__vae_tiling = (): string => "VAE 分块解码";

export const stableDiffusionCppBrowser__validation_limits = (): string => "请先用 Stable Diffusion 1.5 生成一张256–512像素的图像。本集成为实验性功能，不保证所有可选尺寸和模型都能成功执行 GPU 推理。";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__webgpu_required = (): string => "WebGPU, secure context, gzip decompression and canvas support are required.";

export const stableDiffusionCppBrowser__weight_residency = (): string => '权重驻留位置';

export const stableDiffusionCppBrowser__weight_residency_auto = (): string => '自动（推荐）';

export const stableDiffusionCppBrowser__weight_residency_cpu = (): string => 'CPU 支持的权重';

export const stableDiffusionCppBrowser__weight_residency_disk = (): string => '磁盘支持的权重';

export const stableDiffusionCppBrowser__weight_residency_help = (): string => "“自动”会在生成前将支持的权重加载到 GPU，并在整个操作期间保留。CPU、混合和磁盘仍可手动选择。不支持的原生运算仍可能使用 CPU。";

export const stableDiffusionCppBrowser__weight_residency_hybrid = (): string => '混合（文本/VAE 在 CPU，扩散从磁盘读取）';

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__width = (): string => "Width";

export const toolCall__arguments = (): string => '参数';

export const toolCall__code = (): string => '代码：';

export const toolCall__disable_wrap = (): string => '关闭自动换行';

export const toolCall__enable_wrap = (): string => '启用自动换行';

export const toolCall__error = (): string => '错误';

export const toolCall__executing = (): string => '正在执行...';

export const toolCall__hide_tool_executions = (): string => '隐藏工具执行';

export const toolCall__live_output = (): string => '实时输出';

export const toolCall__loading_large_result = (): string => '正在加载大型结果...';

export const toolCall__raw_json = (): string => '原始 JSON';

export const toolCall__result = (): string => '结果';

export const toolCall__show_tools_count = ({ count }: { count: number }): string => `显示工具 (${count})`;

export const toolCall__tool_executions = (): string => '工具执行';

export const translation__add_term = (): string => "添加术语";

export const translation__automatic_translation = (): string => '自动翻译';

export const translation__automatic_translation_settings = (): string => '自动翻译设置';

export const translation__back_to_chats = (): string => "返回聊天";

export const translation__back_to_translation = (): string => "返回翻译";

export const translation__candidate_models = (): string => '候选模型';

export const translation__check_again = (): string => "重新检查";

export const translation__checking_model = (): string => "正在检查模型…";

export const translation__choose_model_to_start = (): string => "请选择翻译模型以开始。";

export const translation__choose_supported_languages = (): string => "请选择此模型支持的语言。";

export const translation__clear = (): string => "清空";

export const translation__complete_glossary_entries = (): string => "请为每个术语同时填写原词和译词。";

export const translation__copied = (): string => "已复制";

export const translation__copy = (): string => "复制";

export const translation__copy_failed_select_text = (): string => "无法复制。请选中译文并手动复制。";

export const translation__default_style = (): string => "模型默认值";

export const translation__delay_after_editing_ms = (): string => '输入后的等待时间（毫秒）';
