export const llamaCppDiagnostics__latest_completed_result = (): string => "直近の完了結果";

export const llamaCppDiagnostics__partial_results = (): string => "途中結果";

export const llamaCppDiagnostics__results_by_model = (): string => "モデル別の結果";

export const llamaCppDiagnostics__streaming_zip_unavailable = (): string => "この環境ではモデル別 ZIP をストリーム保存できません。すべての結果は画面下部のボタンから保存できます。";

export const llamaCppDiagnostics__whole_model = (): string => "モデル全体";

export const llamaCppDiagnostics__zips_available = ({ count }: { count: number }): string => `保存可能な ZIP ${count} 件`;

export const llamaCppDiagnostics__checking_shared_worker = (): string => "SharedWorker を確認しています…";

export const llamaCppDiagnostics__diagnostics_worker = (): string => "診断用 Worker";

export const llamaCppDiagnostics__shared_worker_could_not_start = (): string => "SharedWorker を起動できませんでした。再試行するにはモデル一覧を更新してください。";

export const llamaCppDiagnostics__shared_worker_unavailable = (): string => "この環境では SharedWorker を利用できません。";
