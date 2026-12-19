export const llamaCppDiagnostics__latest_completed_result = (): string => "Último resultado completado";

export const llamaCppDiagnostics__partial_results = (): string => "Resultados parciales";

export const llamaCppDiagnostics__results_by_model = (): string => "Resultados por modelo";

export const llamaCppDiagnostics__streaming_zip_unavailable = (): string => "Aquí no se pueden guardar ZIP por modelo mediante una descarga en streaming. Usa el botón de abajo para guardar todos los resultados.";

export const llamaCppDiagnostics__whole_model = (): string => "Modelo completo";

export const llamaCppDiagnostics__zips_available = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'ZIP disponible' : 'ZIP disponibles'}`;

export const llamaCppDiagnostics__checking_shared_worker = (): string => "Comprobando SharedWorker…";

export const llamaCppDiagnostics__diagnostics_worker = (): string => "Worker de diagnóstico";

export const llamaCppDiagnostics__shared_worker_could_not_start = (): string => "No se pudo iniciar SharedWorker. Actualiza la lista de modelos para volver a intentarlo.";

export const llamaCppDiagnostics__shared_worker_unavailable = (): string => "SharedWorker no está disponible en este entorno.";
