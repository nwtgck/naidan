export const workflow__runtime_type_check = (): string => "The type will be checked when this value is available.";

export const workflow__save = (): string => "Save";

export const workflow__save_as_part = (): string => "Save selected steps as a part";

export const workflow__save_copy = (): string => "Save a copy";

export const workflow__save_error = (): string => "Could not complete the operation.";

export const workflow__saved = (): string => "Saved";

export const workflow__saving_unavailable = (): string => "Saving workflows requires OPFS storage and Web Locks. You can still edit and export the definition.";

export const workflow__search_query = (): string => "Search query";

export const workflow__select_models = (): string => "Select models";

export const workflow__select_step = (): string => "Select a step to configure its inputs.";

export const workflow__selected = (): string => "Selected";

export const workflow__settings = (): string => "Step settings";

export const workflow__share_structure = (): string => "Export structure only";

export const workflow__share_structure_notice = (): string => "Removes entered content, names, model connections, folder references, and tool arguments. References and control structure are retained with fresh identifiers. This is a template, not a runnable backup; review it before sharing.";

export const workflow__shell_mount_notice = (): string => "A fresh shell uses only the selected folder at /workspace. Other Naidan folders and chat files are not mounted.";

export const workflow__shell_script = (): string => "Shell script";

export const workflow__shell_timeout_milliseconds = (): string => "Shell timeout (milliseconds)";

export const workflow__source = (): string => "Source";

export const workflow__start_value = (): string => "Start";

export const workflow__state_notice = (): string => "Loop state, emitted items and branch outputs can be configured in the step JSON.";

export const workflow__stderr_limit_bytes = (): string => "Standard error limit (bytes)";

export const workflow__stdout_limit_bytes = (): string => "Standard output limit (bytes)";

export const workflow__step_executions = (): string => 'Step executions';

export const workflow__step_reference = (): string => "Step output";

export const workflow__steps = (): string => "Steps";

export const workflow__stop = (): string => "Stop generation";

export const workflow__stop_after_iteration = (): string => 'Stop after this iteration when';

export const workflow__stop_on_tool_failure = (): string => "Stop with an error";

export const workflow__structured_input = (): string => "Structured input (JSON)";

export const workflow__subtract_numbers = (): string => 'Subtract (−)';

export const workflow__system_prompt = (): string => "System prompt override";

export const workflow__temperature = (): string => "Temperature";

export const workflow__temporary_results_notice = (): string => "Result files use temporary storage and may expire. This snapshot remains available for copying even after the files are gone.";

export const workflow__text_generation = (): string => "Generate text";

export const workflow__text_preview_unavailable = (): string => "Output is not valid UTF-8 text. Use its binary output instead.";

export const workflow__then = (): string => "When true";

export const workflow__time_limit = (): string => 'Time limit';

export const workflow__timeout_includes_waiting = (): string => 'Includes time spent waiting for input and permission. Completed outputs remain available after the time limit.';

export const workflow__timeout_seconds = (): string => 'Time limit (seconds)';

export const workflow__tool = (): string => "Tool";

export const workflow__tool_arguments = (): string => "Tool arguments";

export const workflow__tool_call_id = (): string => "Tool call identifier";

export const workflow__tool_call_limit = (): string => "Maximum tool calls";

export const workflow__tool_failure_policy = (): string => "When the tool fails";

export const workflow__tool_history_notice = (): string => "These parts describe past calls and results. Identifiers must match; they grant no permission and do not execute tools.";

export const workflow__tool_name = (): string => "Tool name";

export const workflow__tool_permission = (): string => "Allow this tool call?";

export const workflow__tool_permission_notice = (): string => "Review the exact arguments below. Permission applies only to this call. Shell changes already made cannot be undone by stopping.";

export const workflow__tool_raw_arguments = (): string => "Original argument text";

export const workflow__tool_result_code = (): string => "Tool error code";

export const workflow__tool_result_status = (): string => "Tool result status";

export const workflow__tool_round_limit = (): string => "Maximum generation rounds";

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
    tool_output: 'Tool result',
    definition: "Fixed definition",
    model_output: "Model response",
    file_input: "File",
    interactive_input: "Interactive input",
    unknown: "Unknown",
  };
  return "Value sources: " + sources.map(source => labels[source]).join(', ');
}

export const workflow__view_result = (): string => "View result";

export const workflow__waiting = (): string => "Waiting for input";

export const workflow__workflows = (): string => "Workflows";

export const workflow__write_file = (): string => "Write file";

export const workflow__written_files = (): string => "Files saved during this run. Downloads capture their contents when first opened.";

export const LlamaCppBrowserGenerationPreferences__disabled = (): string => "Disabled";

export const LlamaCppBrowserGenerationPreferences__image_input = (): string => "Image input";

export const LlamaCppBrowserGenerationPreferences__inherit = ({ value }: { value: string | undefined }): string => value === undefined ? "Inherit" : "Inherit: " + value;

export const LlamaCppBrowserGenerationPreferences__mtp_support_is_pending = (): string => "Support for MTP in chat is pending. This preference is saved.";

export const LlamaCppBrowserGenerationPreferences__multi_token_prediction = (): string => "Multi-token prediction (MTP)";

export const LlamaCppBrowserGenerationPreferences__when_available = (): string => "When available";

export const LlamaCppBrowserGlobalGenerationPreferences__could_not_save = (): string => "Could not save these preferences.";

export const llamaCppBrowserChatPreferences__image_disabled_input = (): string => "Image input is disabled in this chat. Remove the images or allow image input in the chat settings.";

export const llamaCppDiagnostics__checking_shared_worker = (): string => "Checking SharedWorker…";

export const llamaCppDiagnostics__diagnostics_worker = (): string => "Diagnostics worker";

export const llamaCppDiagnostics__latest_completed_result = (): string => "Latest completed result";

export const llamaCppDiagnostics__partial_results = (): string => "Partial results";

export const llamaCppDiagnostics__results_by_model = (): string => "Results by model";

export const llamaCppDiagnostics__shared_worker_could_not_start = (): string => "SharedWorker could not start. Refresh the model list to try again.";

export const llamaCppDiagnostics__shared_worker_unavailable = (): string => "SharedWorker is unavailable in this environment.";

export const llamaCppDiagnostics__streaming_zip_unavailable = (): string => "Streaming model ZIPs is unavailable here. Use the button below to save all results.";

export const llamaCppDiagnostics__whole_model = (): string => "Whole model";

export const llamaCppDiagnostics__zips_available = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'ZIP' : 'ZIPs'} available`;
