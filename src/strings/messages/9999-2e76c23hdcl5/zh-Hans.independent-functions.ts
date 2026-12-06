export const llamaCppDiagnostics__latest_completed_result = (): string => "最近完成的结果";

export const llamaCppDiagnostics__partial_results = (): string => "部分结果";

export const llamaCppDiagnostics__results_by_model = (): string => "按模型查看结果";

export const llamaCppDiagnostics__streaming_zip_unavailable = (): string => "当前环境无法以流式方式保存模型 ZIP。请使用下方的按钮保存全部结果。";

export const llamaCppDiagnostics__whole_model = (): string => "整个模型";

export const llamaCppDiagnostics__zips_available = ({ count }: { count: number }): string => `${count} 个可用的 ZIP`;

export const llamaCppDiagnostics__checking_shared_worker = (): string => "正在检查 SharedWorker…";

export const llamaCppDiagnostics__diagnostics_worker = (): string => "诊断 Worker";

export const llamaCppDiagnostics__shared_worker_could_not_start = (): string => "无法启动 SharedWorker。请刷新模型列表后重试。";

export const llamaCppDiagnostics__shared_worker_unavailable = (): string => "当前环境不支持 SharedWorker。";
