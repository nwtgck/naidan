export const llamaCppDiagnostics__latest_completed_result = (): string => "Último resultado concluído";

export const llamaCppDiagnostics__partial_results = (): string => "Resultados parciais";

export const llamaCppDiagnostics__results_by_model = (): string => "Resultados por modelo";

export const llamaCppDiagnostics__streaming_zip_unavailable = (): string => "Não é possível salvar ZIPs de modelos por streaming neste ambiente. Use o botão abaixo para salvar todos os resultados.";

export const llamaCppDiagnostics__whole_model = (): string => "Modelo completo";

export const llamaCppDiagnostics__zips_available = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'ZIP disponível' : 'ZIPs disponíveis'}`;

export const llamaCppDiagnostics__checking_shared_worker = (): string => "Verificando o SharedWorker…";

export const llamaCppDiagnostics__diagnostics_worker = (): string => "Worker de diagnóstico";

export const llamaCppDiagnostics__shared_worker_could_not_start = (): string => "Não foi possível iniciar o SharedWorker. Atualize a lista de modelos para tentar novamente.";

export const llamaCppDiagnostics__shared_worker_unavailable = (): string => "O SharedWorker não está disponível neste ambiente.";
