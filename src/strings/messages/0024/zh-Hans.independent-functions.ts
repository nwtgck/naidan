export const workflow__runtime_type_check = (): string => "获取值后将检查其类型。";

export const workflow__save = (): string => "Save";

export const workflow__save_as_part = (): string => "Save selected steps as a part";

export const workflow__save_copy = (): string => "Save a copy";

export const workflow__save_error = (): string => "Could not complete the operation.";

export const workflow__saved = (): string => "Saved";

export const workflow__saving_unavailable = (): string => "Saving workflows requires OPFS storage and Web Locks. You can still edit and export the definition.";

export const workflow__search_query = (): string => "搜索词";

export const workflow__select_models = (): string => "选择模型";

export const workflow__select_step = (): string => "Select a step to configure its inputs.";

export const workflow__selected = (): string => "Selected";

export const workflow__settings = (): string => "Step settings";

export const workflow__share_structure = (): string => "仅导出结构";

export const workflow__share_structure_notice = (): string => "移除已输入的内容、名称、模型连接、文件夹引用和工具参数。引用关系和控制结构使用新标识符保留。这是需要重新配置的模板，而非可直接运行的备份。分享前请检查。";

export const workflow__shell_mount_notice = (): string => "每次调用新建 Shell，仅将所选文件夹挂载到 /workspace。不会挂载其他 Naidan 文件夹或聊天文件。";

export const workflow__shell_script = (): string => "Shell 脚本";

export const workflow__shell_timeout_milliseconds = (): string => "Shell 超时（毫秒）";

export const workflow__source = (): string => "Source";

export const workflow__start_value = (): string => "起始值";

export const workflow__state_notice = (): string => "Loop state, emitted items and branch outputs can be configured in the step JSON.";

export const workflow__stderr_limit_bytes = (): string => "标准错误上限（字节）";

export const workflow__stdout_limit_bytes = (): string => "标准输出上限（字节）";

export const workflow__step_executions = (): string => 'Step executions';

export const workflow__step_reference = (): string => "Step output";

export const workflow__steps = (): string => "Steps";

export const workflow__stop = (): string => "Stop generation";

export const workflow__stop_after_iteration = (): string => 'Stop after this iteration when';

export const workflow__stop_on_tool_failure = (): string => "以错误停止";

export const workflow__structured_input = (): string => "Structured input (JSON)";

export const workflow__subtract_numbers = (): string => 'Subtract (−)';

export const workflow__system_prompt = (): string => "System prompt override";

export const workflow__temperature = (): string => "Temperature";

export const workflow__temporary_results_notice = (): string => "Result files use temporary storage and may expire. This snapshot remains available for copying even after the files are gone.";

export const workflow__text_generation = (): string => "Generate text";

export const workflow__text_preview_unavailable = (): string => "输出不是有效的 UTF-8 文本，请使用二进制输出。";

export const workflow__then = (): string => "When true";

export const workflow__time_limit = (): string => 'Time limit';

export const workflow__timeout_includes_waiting = (): string => 'Includes time spent waiting for input and permission. Completed outputs remain available after the time limit.';

export const workflow__timeout_seconds = (): string => 'Time limit (seconds)';

export const workflow__tool = (): string => "工具";

export const workflow__tool_arguments = (): string => "工具参数";

export const workflow__tool_call_id = (): string => "工具调用标识符";

export const workflow__tool_call_limit = (): string => "工具调用次数上限";

export const workflow__tool_failure_policy = (): string => "工具失败时";

export const workflow__tool_history_notice = (): string => "这些部分描述过去的调用和结果。标识符必须对应；它们不会授予权限或执行工具。";

export const workflow__tool_name = (): string => "工具名称";

export const workflow__tool_permission = (): string => "允许此次工具调用？";

export const workflow__tool_permission_notice = (): string => "请检查以下实际参数。权限仅适用于此次调用。停止不能撤销 Shell 已做的更改。";

export const workflow__tool_raw_arguments = (): string => "原始参数文本";

export const workflow__tool_result_code = (): string => "工具错误代码";

export const workflow__tool_result_status = (): string => "工具结果状态";

export const workflow__tool_round_limit = (): string => "生成轮数上限";

export const workflow__tools_notice = (): string => "Tool calls, image generation, audio generation and assistant-prefix continuation are not integrated in this editor yet.";

export const workflow__total_loop_iterations = (): string => 'Total loop iterations';

export const workflow__undo = (): string => "Undo";

export const workflow__unfinished_run = (): string => "Completion was not recorded";

export const workflow__unreadable_history = (): string => "Some history records could not be read. Their files have been kept.";

export const workflow__unsaved = (): string => "Unsaved changes";

export const workflow__untitled = (): string => "Untitled workflow";

export const workflow__use_current_model = (): string => "Use current connection settings";

export const workflow__use_default_limits = (): string => 'Use default limits';

export const workflow__validation = (): string => "Check before running";

export const workflow__value = (): string => "Value";

export const workflow__value_evaluations = (): string => 'Value evaluations';

export function workflow__value_sources({ sources }: { sources: readonly ('definition' | 'tool_output' | 'model_output' | 'file_input' | 'interactive_input' | 'unknown')[] }): string {
  const labels = {
    tool_output: "工具结果",
    definition: "定义中的固定值",
    model_output: "模型回复",
    file_input: "文件",
    interactive_input: "运行时输入",
    unknown: "未知来源",
  };
  return "值的来源：" + sources.map(source => labels[source]).join(', ');
}

export const workflow__view_result = (): string => "查看结果";

export const workflow__waiting = (): string => "Waiting for input";

export const workflow__workflows = (): string => "Workflows";

export const workflow__write_file = (): string => "Write file";

export const workflow__written_files = (): string => "Files saved during this run. Downloads capture their contents when first opened.";

export const LlamaCppBrowserGenerationPreferences__disabled = (): string => "停用";

export const LlamaCppBrowserGenerationPreferences__image_input = (): string => "图像输入";

export const LlamaCppBrowserGenerationPreferences__inherit = ({ value }: { value: string | undefined }): string => value === undefined ? "继承" : "继承：" + value;

export const LlamaCppBrowserGenerationPreferences__mtp_support_is_pending = (): string => "聊天中的 MTP 支持正在准备中。此设置会保存。";

export const LlamaCppBrowserGenerationPreferences__multi_token_prediction = (): string => "多令牌预测（MTP）";

export const LlamaCppBrowserGenerationPreferences__when_available = (): string => "可用时使用";

export const LlamaCppBrowserGlobalGenerationPreferences__could_not_save = (): string => "无法保存这些偏好设置。";

export const llamaCppBrowserChatPreferences__image_disabled_input = (): string => "此聊天已停用图像输入。请移除图像，或在聊天设置中允许图像输入。";

export const llamaCppDiagnostics__checking_shared_worker = (): string => "正在检查 SharedWorker…";

export const llamaCppDiagnostics__diagnostics_worker = (): string => "诊断 Worker";

export const llamaCppDiagnostics__latest_completed_result = (): string => "最近完成的结果";

export const llamaCppDiagnostics__partial_results = (): string => "部分结果";

export const llamaCppDiagnostics__results_by_model = (): string => "按模型查看结果";

export const llamaCppDiagnostics__shared_worker_could_not_start = (): string => "无法启动 SharedWorker。请刷新模型列表后重试。";

export const llamaCppDiagnostics__shared_worker_unavailable = (): string => "当前环境不支持 SharedWorker。";

export const llamaCppDiagnostics__streaming_zip_unavailable = (): string => "当前环境无法以流式方式保存模型 ZIP。请使用下方的按钮保存全部结果。";

export const llamaCppDiagnostics__whole_model = (): string => "整个模型";

export const llamaCppDiagnostics__zips_available = ({ count }: { count: number }): string => `${count} 个可用的 ZIP`;
