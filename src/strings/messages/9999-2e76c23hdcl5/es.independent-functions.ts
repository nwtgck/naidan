export const llamaCppDiagnostics__latest_completed_result = (): string => "Último resultado completado";

export const llamaCppDiagnostics__partial_results = (): string => "Resultados parciales";

export const llamaCppDiagnostics__results_by_model = (): string => "Resultados por modelo";

export const llamaCppDiagnostics__streaming_zip_unavailable = (): string => "Aquí no se pueden guardar ZIP por modelo mediante una descarga en streaming. Usa el botón de abajo para guardar todos los resultados.";

export const llamaCppDiagnostics__whole_model = (): string => "Modelo completo";

export const llamaCppDiagnostics__zips_available = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'ZIP disponible' : 'ZIP disponibles'}`;
