export const llamaCppDiagnostics__latest_completed_result = (): string => "Latest completed result";

export const llamaCppDiagnostics__partial_results = (): string => "Partial results";

export const llamaCppDiagnostics__results_by_model = (): string => "Results by model";

export const llamaCppDiagnostics__streaming_zip_unavailable = (): string => "Streaming model ZIPs is unavailable here. Use the button below to save all results.";

export const llamaCppDiagnostics__whole_model = (): string => "Whole model";

export const llamaCppDiagnostics__zips_available = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'ZIP' : 'ZIPs'} available`;
