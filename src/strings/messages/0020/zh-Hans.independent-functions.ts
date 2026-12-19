export const llamaCppBrowser__prefill = (): string => "正在处理输入";

export const llamaCppBrowser__profile = (): string => "运行配置";

export const llamaCppBrowser__ready = (): string => "就绪";

export const llamaCppBrowser__refresh_models = (): string => "刷新模型列表";

export const llamaCppBrowser__release_runtime = (): string => "释放运行时";

export const llamaCppBrowser__resident_model_limit_reached = (): string => "此 Worker 未能为新模型腾出空间。请在引擎资源中释放模型后重试。";

export const llamaCppBrowser__runs_in_your_browser = (): string => "在浏览器中运行";

export const llamaCppBrowser__runs_llama_cpp_in_the_browser_and_supports_many_gguf_models = (): string => "通过在浏览器中运行 llama.cpp，支持多种 GGUF 模型。";

export const llamaCppBrowser__size_not_checked = (): string => "尚未检查大小";

export const llamaCppBrowser__unavailable_feature = ({ feature }: { feature: string }): string => `不可用：${feature}`;

export const llamaCppBrowser__unavailable_in_standalone = (): string => "独立版中不可用。请使用托管版。";

export const llamaCppDiagnostics__chat_sampling = (): string => '聊天采样';

export const llamaCppDiagnostics__context_tokens = (): string => "上下文词元数";

export const llamaCppDiagnostics__go_back = (): string => "返回";

export const llamaCppDiagnostics__image_bf16_storage = (): string => "图像 BF16 存储方式";

export const llamaCppDiagnostics__inference_diagnostics = (): string => "推理诊断";

export const llamaCppDiagnostics__layer_embedding_placement = ({ placement }: { placement: 'gpu-resident' | 'file-backed' }): string => ({
  'gpu-resident': '逐层嵌入常驻 GPU 内存',
  'file-backed': '逐层嵌入从文件读取',
})[placement];

export const llamaCppDiagnostics__open_diagnostics = (): string => "打开诊断";

export const llamaCppDiagnostics__profiling_requires_wasm64_profile = (): string => "GPU 性能分析需要 wasm64/JSPI 参考配置。请在标准测量模式下选择 auto 或 webgpu-wasm64-jspi，或重置设置。";

export const llamaCppDiagnostics__reset_settings = (): string => "重置设置";

export const llamaCppDiagnostics__retry_url_update = (): string => "重试更新网址";

export const llamaCppDiagnostics__runtime_default = (): string => "运行时默认值（未指定）";

export const llamaCppDiagnostics__runtime_options = (): string => "运行时选项";

export const llamaCppDiagnostics__select_all_saved_models = (): string => "选择所有已保存模型";

export const llamaCppDiagnostics__select_search_results = (): string => "选择搜索结果";

export const llamaCppDiagnostics__settings_are_in_the_url = (): string => "修改的设置（包括备注和模型名称）会包含在网址中。分享前请检查内容。测量结果不包含在内。";

export const llamaCppDiagnostics__show_more_results = (): string => "显示更多结果";

export const llamaCppDiagnostics__starting_diagnostics_stops_cpp_engines = (): string => '开始诊断会停止 llama.cpp、stable-diffusion.cpp 和 speech.cpp 中正在运行的推理，并释放模型。';

export const llamaCppDiagnostics__stop_and_go_back = (): string => "停止并返回";

export const llamaCppDiagnostics__swa_cache_url_conflict = ({ parameters }: { parameters: string }): string => `SWA A/B 无法与以下 URL 设置一起使用：${parameters}。请从 URL 中移除这些设置，或重置设置。`;

export const llamaCppDiagnostics__url_update_failed = (): string => "无法更新网址。地址未反映当前设置。";

export const llamaCppDiagnostics__use_global_memory_preference = (): string => '使用全局设置';

export const llamaCppPerformance__add_models = (): string => "Add models";

export const llamaCppPerformance__advanced_conditions = (): string => "Detailed conditions";

export const llamaCppPerformance__back_to_settings = (): string => "Back to settings";

export const llamaCppPerformance__checking_profiling_support = (): string => "正在检查 GPU 性能分析支持情况…";

export const llamaCppPerformance__clear_selection = (): string => "Clear selection";

export const llamaCppPerformance__compare_qwen4_optimization = (): string => 'Qwen4 优化';

export const llamaCppPerformance__completed_trials = (): string => "Completed attempts";

export const llamaCppPerformance__copy_model_list = (): string => "Copy selected model names";

export const llamaCppPerformance__creating_zip = (): string => "Creating ZIP…";

export const llamaCppPerformance__download_requested = (): string => "Download requested. Results remain available for saving again.";

export const llamaCppPerformance__elapsed_ms = (): string => "Total (ms)";

export const llamaCppPerformance__environment_notes = (): string => "Environment / commit / comparison notes";

export const llamaCppPerformance__first_received_ms = (): string => "First received (ms)";

export const llamaCppPerformance__fixed_image_measurement_help = (): string => "使用固定的 512 × 512 图像，最多生成 32 个输出词元。分别记录首次图像请求和投影器加载后的请求。不支持图像输入的模型会跳过图像测试。ZIP 中不包含图像数据。";

export const llamaCppPerformance__generation_tokens_per_second = (): string => "Generation (token/s)";

export const llamaCppPerformance__gpu_pass_time_ms = (): string => "观测到的 GPU 通道时间（毫秒）";

export const llamaCppPerformance__gpu_profiling = (): string => "GPU 性能分析";

export const llamaCppPerformance__gpu_profiling_help = (): string => "使用 64 位 WebGPU 诊断运行时测量着色器执行时间。性能分析会带来额外开销，因此这些运行结果不计入常规速度汇总。";

export const llamaCppPerformance__image_input = (): string => 'Image input';

export const llamaCppPerformance__image_residency = ({ value }: { value: 'cold' | 'warm' }): string => ({ cold: 'Image: initial load', warm: 'Image: resident' }[value]);

export const llamaCppPerformance__image_skip_reason = ({ value }: { value: 'missing-projector' | 'native-no-vision' }): string => ({ 'missing-projector': 'Skipped: no image projector is configured.', 'native-no-vision': 'Skipped: the loaded projector does not support image input.' }[value]);

export const llamaCppPerformance__initial_short_long_or_continuation = ({ value }: { value: 'initial' | 'short' | 'long' | 'continuation' | 'placement' | 'tool-call' | 'tool-continuation' }): string => ({ "placement": 'Operation placement diagnostic', "initial": "Initial response", "short": "Resident / short", "long": "Resident / long", "continuation": "Continuation", 'tool-call': '工具调用', 'tool-continuation': '工具返回结果后的响应' }[value]);

export const llamaCppPerformance__interrupt_current_and_continue = (): string => "中断当前试次并继续";

export const llamaCppPerformance__interrupt_current_help = (): string => "中断会保留部分结果，并跳过依赖当前结果的续写试次。下一个独立试次会重新加载模型；停止测量将结束整个运行。";

export const llamaCppPerformance__interrupting_and_preparing_next = (): string => "正在中断并准备下一试次…";

export const llamaCppPerformance__keep_page_visible = (): string => "Keep this tab visible. A hidden-page trial is retained but excluded from the standard summary; the next trial waits for the page to become visible.";

export const llamaCppPerformance__loading_models = (): string => "Loading model list…";

export const llamaCppPerformance__long_context_result = ({ confirmed, input, capacity, kv }: { confirmed: boolean, input: string, capacity: string, kv: string }): string => `${confirmed ? "已确认 16K 解码" : "未确认 16K 解码"} · 输入词元 ${input} · 有效上下文 ${capacity} · 含填充的 KV 行 ${kv}`;

export const llamaCppPerformance__maximum_output_tokens = (): string => "Short-input output limit (other cases use smaller limits)";

export const llamaCppPerformance__measure_both = (): string => "两种模式都测量";

export const llamaCppPerformance__measure_both_help = (): string => "先使用普通 64 位 WebGPU，再使用 GPU 诊断版运行共有的测量项目。每次运行都会重新加载模型。GPU 诊断可能需要更长时间。";

export const llamaCppPerformance__measure_saved_models = (): string => "Measure loading, prompt processing and generation of saved models. Export results as a ZIP without saving chat history.";

export const llamaCppPerformance__measurement_mode = (): string => "测量模式";

export const llamaCppPerformance__memory_and_context = (): string => "内存与上下文";

export const llamaCppPerformance__memory_and_context_details = (): string => "查看明细";

export const llamaCppPerformance__memory_and_context_metric = ({ metric }: { metric: 'webgpuEnd' | 'wasmEnd' | 'wasmMax' | 'context' | 'checkpoint' | 'weights' | 'state' | 'kv' | 'kvPart' | 'compute' | 'projector' | 'remaining' | 'input' | 'images' | 'reused' | 'outputLimit' | 'output' }): string => ({
  webgpuEnd: "结束时的 WebGPU 缓冲区",
  wasmEnd: "结束时的 Wasm 线性内存",
  wasmMax: "观测到的最大 Wasm 容量",
  context: "输入占用的上下文",
  checkpoint: "观测点",
  weights: "模型权重",
  state: "推理状态",
  kv: "KV 缓存",
  kvPart: "其中 KV 缓存",
  compute: "计算缓冲区",
  projector: "模型投影器",
  remaining: "剩余上下文容量",
  input: "输入词元",
  images: "图像输入词元",
  reused: "复用的输入词元",
  outputLimit: "实际输出词元上限",
  output: "输出词元",
}[metric]);

export const llamaCppPerformance__memory_checkpoints = (): string => "内存观测点";

export const llamaCppPerformance__model_input = (): string => "Model names or IDs, one per line";

export const llamaCppPerformance__model_input_help = (): string => "Paste multiple saved-model names or IDs. Enter adds the list; Shift+Enter inserts a line. Models must already be stored here; this input never downloads them.";

export const llamaCppPerformance__no_saved_models = (): string => "No saved models. Return to settings to add a model.";

export const llamaCppPerformance__not_collected = (): string => "Not collected";

export const llamaCppPerformance__notes_help = (): string => "Record your Mac model, power mode and the source revision being measured. App version alone does not identify source changes.";

export const llamaCppPerformance__open_speed_investigation = (): string => "Open speed investigation";

export const llamaCppPerformance__operation_diagnostic = (): string => "Collect operation placement metadata";

export const llamaCppPerformance__operation_diagnostic_help = (): string => "单独运行一次最多生成两个词元的诊断，记录运算类型和形状，并在可获取时记录缓冲区位置和 WebGPU 支持情况。此诊断会关闭 Qwen4 前瞻解码。诊断结果不计入速度统计，也不测量内核耗时或精确的 CPU、GPU 使用率。";

export const llamaCppPerformance__output_preview = (): string => "Output preview (latest excerpt)";

export const llamaCppPerformance__partially_measured_capacity = ({ capacity }: { capacity: string }): string => `${capacity}（部分测量）`;

export const llamaCppPerformance__per_request_timeout_minutes = (): string => "Per-request time limit (minutes)";

export const llamaCppPerformance__planned_calls = ({ models, calls }: { models: number; calls: number }): string => `${models} models · ${calls} generations including preparation`;

export const llamaCppPerformance__preparation_or_measurement = ({ value }: { value: 'preparation' | 'measurement' }): string => ({ "preparation": "Preparation", "measurement": "Measurement" }[value]);

export const llamaCppPerformance__profile_checkpoint = ({ stage }: { stage: 'runtime-ready' | 'before-model-load' | 'model-loaded' | 'model-load-failed' | 'context-ready' | 'prefill-start' | 'prefill-complete' | 'decode' | 'generation-complete' | 'generation-interrupted' | 'generation-cleaned' | 'model-released' | 'runtime-released' | 'measurement-ended' | 'prefill' | 'checkpoint' | 'other' }): string => ({
  'runtime-ready': "运行时就绪",
  'before-model-load': "加载模型前",
  'model-loaded': "模型已加载",
  'model-load-failed': "模型加载失败",
  'context-ready': "上下文就绪",
  'prefill-start': "预填充开始",
  'prefill-complete': "预填充完成",
  decode: "解码",
  'generation-complete': "生成完成",
  'generation-interrupted': "生成中断",
  'generation-cleaned': "清理完成",
  'model-released': "模型已释放",
  'runtime-released': "运行时已释放",
  'measurement-ended': "测量结束",
  prefill: "预填充",
  checkpoint: "缓存检查点",
  other: "其他",
}[stage]);

export const llamaCppPerformance__profiling_requires_hosted_mode = (): string => "GPU 性能分析仅适用于 Hosted 模式。Standalone 模式不包含诊断运行时。";

export const llamaCppPerformance__profiling_runtime_not_installed = (): string => "当前安装的运行时包不包含 GPU 诊断版。更新为包含诊断配置的 browser-inference-core 构建产物后即可使用。";

export const llamaCppPerformance__qwen4_comparison_uses_matched_sampling = (): string => "常规文本比较的两次测量使用默认的聊天采样设置和相同的随机种子。即使已启用 Qwen4 优化，是否使用前瞻解码也取决于输入和运行条件。";

export function llamaCppPerformance__qwen4_optimization_status({ state }: { state: 'option-on' | 'option-off' | 'checking' | 'planned-on' | 'planned-off' | 'profile-unavailable' | 'compare-off-first' | 'compare-on-first' | 'using' | 'using-placement' | 'using-single-token' | 'using-lookahead' | 'off' | 'fallback' }) {
  return {
    'option-on': '开启',
    'option-off': '关闭',
    'checking': '正在检查 Qwen4 优化设置…',
    'planned-on': '兼容模型将启用 Qwen4 优化',
    'planned-off': '本次测量已关闭 Qwen4 优化',
    'profile-unavailable': '此运行时配置已关闭 Qwen4 优化',
    'compare-off-first': '比较 Qwen4 优化（关闭 → 开启）',
    'compare-on-first': '比较 Qwen4 优化（开启 → 关闭）',
    'using': '已为此模型启用 Qwen4 优化',
    'using-placement': '已启用 Qwen4 模型优化。本次诊断不使用前瞻解码。',
    'using-single-token': '已启用 Qwen4 优化。本次选择逐个生成词元，不使用前瞻解码。',
    'using-lookahead': '已启用 Qwen4 优化。本次使用了前瞻解码。',
    'off': 'Qwen4 优化已关闭',
    'fallback': 'Qwen4 标准路径',
  }[state];
}

export const llamaCppPerformance__refresh_models = (): string => "Refresh models";

export const llamaCppPerformance__remove_model = (): string => "Remove";

export const llamaCppPerformance__repeats = (): string => "Measurement blocks";

export const llamaCppPerformance__replace_results_and_measure = (): string => "Replace results and start a new measurement";

export const llamaCppPerformance__result_details = (): string => "Result details and exclusions";

export const llamaCppPerformance__results_are_memory_only = (): string => "结果仅在此页面打开期间保留在内存中。离开或重新加载前，请保存 ZIP 文件，其中包含测试输入、生成文本、思考过程和计时详情。";

export const llamaCppPerformance__runtime_profile = (): string => "Runtime profile";

export const llamaCppPerformance__save_partial_results_zip = (): string => "将阶段性结果保存为 ZIP";

export const llamaCppPerformance__save_zip = (): string => "Save results ZIP";

export const llamaCppPerformance__saved_models = (): string => "Saved models";

export const llamaCppPerformance__search_models = (): string => "Search models";

export const llamaCppPerformance__select_all = (): string => "Select all shown";

export const llamaCppPerformance__speed_investigation = (): string => "Speed investigation";

export const llamaCppPerformance__standard_measurement = (): string => "Standard measurement";

export const llamaCppPerformance__standard_measurement_help = (): string => "Text measurements cover initial load, short input, its continuation, long input, and the same short input again. Text diagnostics also cover tool calls and responses after a tool result. Generating the synthetic tool call has a separate limit of 512 tokens. A separate operation diagnostic runs by default.";

export const llamaCppPerformance__standard_runtime_measurement_help = (): string => "使用普通运行时测量生成速度和响应时间，不进行 GPU 性能分析。";

export const llamaCppPerformance__start_measurement = (): string => "Start measurement";

export const llamaCppPerformance__stop_and_return_to_settings = (): string => "Stop and return to settings";

export const llamaCppPerformance__stop_measurement = (): string => "Stop measurement";

export const llamaCppPerformance__stopping = (): string => "Stopping and releasing the runtime…";

export const llamaCppPerformance__text = (): string => 'Text';

export const llamaCppPerformance__trial_status = ({ value }: { value: 'running' | 'succeeded' | 'failed' | 'cancelled' | 'skipped' | 'interrupted' }): string => ({ "running": "Running", "succeeded": "Succeeded", "failed": "Failed", "cancelled": "Cancelled", "skipped": "Skipped", "interrupted": "已中断" }[value]);

export const llamaCppPerformance__use_a_16k_long_context_trial = (): string => "使用 16K 长上下文测试";

export const llamaCppPerformance__wait_for_other_work = (): string => "Wait for the current inference, import or model download to finish.";

export const llamaCppPerformance__waiting_for_visible_page = (): string => "Waiting for the page to become visible";

export const llamaCppPerformance__webgpu_buffer_requests_since_previous_checkpoint = (): string => "自上次观测以来请求的 WebGPU 缓冲区大小";

export const llamaCppPerformance__webgpu_capacity_unavailable = ({ status }: { status: 'not_used' | 'unsupported' | 'unavailable' }): string => ({
  not_used: "未使用 WebGPU",
  unsupported: "不支持",
  unavailable: "无法获取",
}[status]);

export const llamaCppPerformance__workload = (): string => 'Workload';

export const modelGraphDefinitionRegistry__add_files = (): string => "Add files";

export const modelGraphDefinitionRegistry__architecture_is_already_in_use = (): string => "此架构已有正在使用的定义。请先在下方列表中停用它，再注册其他定义。";

export const modelGraphDefinitionRegistry__changes_apply_to_the_next_request = (): string => "Usage rules apply globally from the next request. Existing chats keep their current controls. A selected graph never silently falls back to the native implementation.";

export const modelGraphDefinitionRegistry__choose_one_definition_per_architecture = (): string => "多个定义适用于同一架构。请单独注册要使用的定义。";

export const modelGraphDefinitionRegistry__clear_input = (): string => "Clear input";

export const modelGraphDefinitionRegistry__confirm_native_replacement = (): string => "Replace the native implementation?";

export const modelGraphDefinitionRegistry__copied = (): string => "Copied";

export const modelGraphDefinitionRegistry__copy_definitions = (): string => "Copy definitions";

export const modelGraphDefinitionRegistry__delete_definition = (): string => "Delete definition";

export const modelGraphDefinitionRegistry__delete_definition_question = (): string => "Delete this registered definition and its usage rule?";

export const modelGraphDefinitionRegistry__discard_unsaved_model_graph_input = (): string => "There is unsaved model graph input or connection configuration. Discard it?";

export const modelGraphDefinitionRegistry__download_json = (): string => "下载 JSON";

export const modelGraphDefinitionRegistry__experimental_model_graph_definitions = (): string => "Experimental model graph definitions";

export const modelGraphDefinitionRegistry__format_may_change_without_migration = (): string => "This format may change without compatibility or automatic migration. Keep a copy of your definitions and the working Naidan version.";

export const modelGraphDefinitionRegistry__input_changed_review_again = (): string => "输入已更改。请检查定义后重试。";

export const modelGraphDefinitionRegistry__native_replacement_changes_all_matching_requests = (): string => "This changes all matching model requests, including speed investigations. It does not apply only to the current chat. Failures will stop generation instead of falling back.";

export const modelGraphDefinitionRegistry__no_definitions_registered = (): string => "No definitions registered";

export const modelGraphDefinitionRegistry__objects_can_span_multiple_lines = (): string => "Paste consecutive objects, separated by whitespace if needed. Each object may span multiple lines; do not wrap them in an array.";

export const modelGraphDefinitionRegistry__paste_multiple_json_objects = (): string => "Paste one or more JSON objects";

export const modelGraphDefinitionRegistry__preview = (): string => "检查输入内容";

export const modelGraphDefinitionRegistry__read_only_registry = (): string => "Saving is unavailable until the registry can be read safely. The saved data has not been replaced.";

export const modelGraphDefinitionRegistry__register_and_use = (): string => "注册并使用";

export const modelGraphDefinitionRegistry__register_definitions = (): string => "全部注册并使用";

export const modelGraphDefinitionRegistry__register_only = (): string => "Registered only — do not use";

export const modelGraphDefinitionRegistry__registered = (): string => "已注册";

export const modelGraphDefinitionRegistry__registered_definitions = (): string => "Registered definitions";

export const modelGraphDefinitionRegistry__registration_enables_native_replacement = (): string => "注册时，这些定义会被设为替代匹配模型的标准实现。";

export const modelGraphDefinitionRegistry__reload_registry = (): string => "Reload registry";

export const modelGraphDefinitionRegistry__replace_from_input = (): string => "Replace with the input";

export const modelGraphDefinitionRegistry__replace_native_implementation = (): string => "Use this definition instead of the native implementation";

export const modelGraphDefinitionRegistry__replacement_requires_new_approval = (): string => "Replacing this definition disables its usage rule. Review and enable the new content separately.";

export const modelGraphDefinitionRegistry__session_only_storage = (): string => "These definitions are stored only for this page session. Copy them before closing Naidan.";

export const modelGraphDefinitionRegistry__source = (): string => "Definition source";

export const modelGraphDefinitionRegistry__unregistered = (): string => "未注册";

export const modelGraphDefinitionRegistry__usage_rule = (): string => "Usage rule";

export const modelGraphDefinitionRegistry__use_definition = (): string => "Use definition";

export const modelGraphDefinitionRegistry__use_registered_graphs_before_native_support = (): string => "注册 JSON 格式的模型结构定义，并选择匹配模型所使用的实现。定义作为数据处理，不会执行外部 JavaScript。";

export const modelGraphDefinitionRegistry__use_when_architecture_unknown = (): string => "Use when the native architecture is unknown";

export const naidanRpc__add_header = (): string => "添加请求头";

export const naidanRpc__apply_methods = (): string => "应用提供的方法";

export const naidanRpc__chat = (): string => "聊天推理";

export const naidanRpc__check_stop_again = (): string => "重新确认停止状态";

export const naidanRpc__checking_response = (): string => "正在确认响应";

export const naidanRpc__checking_stop_status = (): string => "正在确认 RPC 连接的停止状态…";

export const naidanRpc__choose_connection = (): string => "选择已保存的连接";

export const naidanRpc__code = (): string => "在两台设备上输入相同的会合代码";

export const naidanRpc__code_help = (): string => "此代码用于连接会合。请通过电话等其他可信方式，完整比较两台设备上显示的确认文本，以确认对方身份。请在两台设备上选择相反的角色。";

export const naidanRpc__compare = (): string => "比较完整的验证文本";

export const naidanRpc__compare_help = (): string => "请通过电话等可信渠道逐字比较。仅在完整文本一致时批准。";

export const naidanRpc__connect = (): string => "连接";

export const naidanRpc__connected = (): string => "已连接";

export const naidanRpc__connecting = (): string => "正在连接，等待另一台设备";

export const naidanRpc__connections = (): string => "连接";

export const naidanRpc__disable = (): string => "停用 Naidan RPC";

export const naidanRpc__disabled = (): string => "Naidan RPC 已禁用";

export const naidanRpc__disconnect = (): string => "断开连接";

export const naidanRpc__disconnect_confirm = (): string => "断开连接将停止使用此连接的所有请求。是否继续？";

export const naidanRpc__disconnected = (): string => "未连接";

export const naidanRpc__enable = (): string => "启用 Naidan RPC";

export const naidanRpc__enable_first = (): string => "请先在开发者设置中启用 Naidan RPC。";

export const naidanRpc__failed = (): string => "操作失败。重试前请检查当前连接和保存状态。";

export const naidanRpc__feature_details = (): string => "添加 Naidan RPC 设置选项卡。启用后不会自动连接或开始推理。";

export const naidanRpc__forget = (): string => "移除已保存的连接";

export const naidanRpc__forget_confirm = (): string => "是否移除此连接并停止使用它的调用？";

export const naidanRpc__header_name = (): string => "请求头名称";

export const naidanRpc__header_value = (): string => "值（已隐藏）";

export const naidanRpc__headers = (): string => "请求头";

export const naidanRpc__images = (): string => "图像生成";

export const naidanRpc__initiator = (): string => "发起连接";

export const naidanRpc__label = (): string => "显示名称（可选）";

export const naidanRpc__manage = (): string => "打开 Naidan RPC 设置";

export const naidanRpc__matches = (): string => "完整文本一致";

export const naidanRpc__methods_empty = (): string => "在你明确启用之前，不会提供任何方法。";

export const naidanRpc__methods_pending = (): string => "更改尚未保存。限制已生效，新增的允许项尚未启用。";

export const naidanRpc__native_unavailable = (): string => "此版本可以使用远程设备，但无法提供本地推理。";

export const naidanRpc__new_calls_blocked_waiting_for_completion = (): string => "已阻止新的调用。正在等待运行中的任务结束。";

export const naidanRpc__new_connection = (): string => "连接到新设备";

export const naidanRpc__no_connections = (): string => "没有已保存的连接。请在 Naidan RPC 设置选项卡中注册连接。";

export const naidanRpc__provide = (): string => "允许对方通过此连接使用本机的哪些功能";

export const naidanRpc__provide_help = (): string => "这些设置允许对方使用本机，并不控制对方向你提供哪些功能。";

export const naidanRpc__refresh = (): string => "重新加载已保存的连接";

export const naidanRpc__reject = (): string => "不连接";

export const naidanRpc__remember = (): string => "下次继续信任此设备并保存连接";

export const naidanRpc__remember_help = (): string => "已连接。保存是可选操作，不会自动重连，也不会启用额外的方法。";

export const naidanRpc__remove_header = (): string => "移除请求头";
