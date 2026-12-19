export const llamaCppBrowser__prefill = (): string => "Processing input";

export const llamaCppBrowser__profile = (): string => "Inference profile";

export const llamaCppBrowser__ready = (): string => "Ready for a request";

export const llamaCppBrowser__refresh_models = (): string => "Refresh model list";

export const llamaCppBrowser__release_runtime = (): string => "Release runtime memory";

export const llamaCppBrowser__resident_model_limit_reached = (): string => "This worker could not make room for another model. Release a model in Engine resources and try again.";

export const llamaCppBrowser__runs_in_your_browser = (): string => "Runs in your browser";

export const llamaCppBrowser__runs_llama_cpp_in_the_browser_and_supports_many_gguf_models = (): string => "Runs llama.cpp in your browser to support a wide range of GGUF models.";

export const llamaCppBrowser__size_not_checked = (): string => "Size not checked";

export const llamaCppBrowser__unavailable_feature = ({ feature }: { feature: string }): string => `Unavailable: ${feature}`;

export const llamaCppBrowser__unavailable_in_standalone = (): string => "Available in hosted mode only. This standalone build does not include the inference runtime.";

export const llamaCppDiagnostics__chat_sampling = (): string => 'Chat sampling';

export const llamaCppDiagnostics__context_tokens = (): string => "Context tokens";

export const llamaCppDiagnostics__go_back = (): string => "Back";

export const llamaCppDiagnostics__image_bf16_storage = (): string => "Image BF16 storage";

export const llamaCppDiagnostics__inference_diagnostics = (): string => "Inference Diagnostics";

export const llamaCppDiagnostics__layer_embedding_placement = ({ placement }: { placement: 'gpu-resident' | 'file-backed' }): string => ({
  'gpu-resident': 'Per-layer embeddings in GPU memory',
  'file-backed': 'Per-layer embeddings read from file',
})[placement];

export const llamaCppDiagnostics__open_diagnostics = (): string => "Open diagnostics";

export const llamaCppDiagnostics__profiling_requires_wasm64_profile = (): string => "GPU profiling requires the wasm64/JSPI reference profile. Select auto or webgpu-wasm64-jspi in standard mode, or reset the settings.";

export const llamaCppDiagnostics__reset_settings = (): string => "Reset settings";

export const llamaCppDiagnostics__retry_url_update = (): string => "Retry URL update";

export const llamaCppDiagnostics__runtime_default = (): string => "Runtime default (unspecified)";

export const llamaCppDiagnostics__runtime_options = (): string => "Runtime options";

export const llamaCppDiagnostics__select_all_saved_models = (): string => "Select all saved models";

export const llamaCppDiagnostics__select_search_results = (): string => "Select search results";

export const llamaCppDiagnostics__settings_are_in_the_url = (): string => "Edited settings, including notes and model names, are included in the URL. Review them before sharing. Results are not included.";

export const llamaCppDiagnostics__show_more_results = (): string => "Show more results";

export const llamaCppDiagnostics__starting_diagnostics_stops_cpp_engines = (): string => 'Starting diagnostics stops inference in llama.cpp, stable-diffusion.cpp, and speech.cpp and releases their models.';

export const llamaCppDiagnostics__stop_and_go_back = (): string => "Stop and go back";

export const llamaCppDiagnostics__swa_cache_url_conflict = ({ parameters }: { parameters: string }): string => `SWA A/B conflicts with these URL settings: ${parameters}. Remove them or reset the settings.`;

export const llamaCppDiagnostics__url_update_failed = (): string => "The URL could not be updated. The address does not reflect the current settings.";

export const llamaCppDiagnostics__use_global_memory_preference = (): string => 'Use global setting';

export const llamaCppPerformance__add_models = (): string => "Add models";

export const llamaCppPerformance__advanced_conditions = (): string => "Detailed conditions";

export const llamaCppPerformance__back_to_settings = (): string => "Back to settings";

export const llamaCppPerformance__checking_profiling_support = (): string => "Checking GPU profiling support…";

export const llamaCppPerformance__clear_selection = (): string => "Clear selection";

export const llamaCppPerformance__compare_qwen4_optimization = (): string => 'Qwen4 optimization';

export const llamaCppPerformance__completed_trials = (): string => "Completed attempts";

export const llamaCppPerformance__copy_model_list = (): string => "Copy selected model names";

export const llamaCppPerformance__creating_zip = (): string => "Creating ZIP…";

export const llamaCppPerformance__download_requested = (): string => "Download requested. Results remain available for saving again.";

export const llamaCppPerformance__elapsed_ms = (): string => "Total (ms)";

export const llamaCppPerformance__environment_notes = (): string => "Environment / commit / comparison notes";

export const llamaCppPerformance__first_received_ms = (): string => "First received (ms)";

export const llamaCppPerformance__fixed_image_measurement_help = (): string => "Uses a fixed 512 × 512 image and up to 32 output tokens. Records the first image request and subsequent requests with the projector loaded. Image trials are skipped for models without image support. The ZIP contains no image bytes.";

export const llamaCppPerformance__generation_tokens_per_second = (): string => "Generation (token/s)";

export const llamaCppPerformance__gpu_pass_time_ms = (): string => "Observed GPU pass time (ms)";

export const llamaCppPerformance__gpu_profiling = (): string => "GPU profiling";

export const llamaCppPerformance__gpu_profiling_help = (): string => "Measure shader time with the 64-bit WebGPU diagnostic runtime. Profiling adds overhead, so these runs are excluded from ordinary speed summaries.";

export const llamaCppPerformance__image_input = (): string => 'Image input';

export const llamaCppPerformance__image_residency = ({ value }: { value: 'cold' | 'warm' }): string => ({ cold: 'Image: initial load', warm: 'Image: resident' }[value]);

export const llamaCppPerformance__image_skip_reason = ({ value }: { value: 'missing-projector' | 'native-no-vision' }): string => ({ 'missing-projector': 'Skipped: no image projector is configured.', 'native-no-vision': 'Skipped: the loaded projector does not support image input.' }[value]);

export const llamaCppPerformance__initial_short_long_or_continuation = ({ value }: { value: 'initial' | 'short' | 'long' | 'continuation' | 'placement' | 'tool-call' | 'tool-continuation' }): string => ({ "placement": 'Operation placement diagnostic', "initial": "Initial response", "short": "Resident / short", "long": "Resident / long", "continuation": "Continuation", 'tool-call': 'Tool call', 'tool-continuation': 'Continuation after tool result' }[value]);

export const llamaCppPerformance__interrupt_current_and_continue = (): string => "Interrupt current trial and continue";

export const llamaCppPerformance__interrupt_current_help = (): string => "Interrupting keeps the partial results and skips dependent continuations. The next independent trial reloads the model; Stop measurement ends the entire run.";

export const llamaCppPerformance__interrupting_and_preparing_next = (): string => "Interrupting and preparing the next trial…";

export const llamaCppPerformance__keep_page_visible = (): string => "Keep this tab visible. A hidden-page trial is retained but excluded from the standard summary; the next trial waits for the page to become visible.";

export const llamaCppPerformance__loading_models = (): string => "Loading model list…";

export const llamaCppPerformance__long_context_result = ({ confirmed, input, capacity, kv }: { confirmed: boolean, input: string, capacity: string, kv: string }): string => `${confirmed ? "16K decode confirmed" : "16K decode unconfirmed"} · input tokens ${input} · effective context ${capacity} · padded KV rows ${kv}`;

export const llamaCppPerformance__maximum_output_tokens = (): string => "Short-input output limit (other cases use smaller limits)";

export const llamaCppPerformance__measure_both = (): string => "Measure both";

export const llamaCppPerformance__measure_both_help = (): string => "Run the shared workloads first with ordinary 64-bit WebGPU, then with GPU profiling. Each run loads the model separately. GPU profiling may take longer.";

export const llamaCppPerformance__measure_saved_models = (): string => "Measure loading, prompt processing and generation of saved models. Export results as a ZIP without saving chat history.";

export const llamaCppPerformance__measurement_mode = (): string => "Measurement mode";

export const llamaCppPerformance__memory_and_context = (): string => "Memory and context";

export const llamaCppPerformance__memory_and_context_details = (): string => "View breakdown";

export const llamaCppPerformance__memory_and_context_metric = ({ metric }: { metric: 'webgpuEnd' | 'wasmEnd' | 'wasmMax' | 'context' | 'checkpoint' | 'weights' | 'state' | 'kv' | 'kvPart' | 'compute' | 'projector' | 'remaining' | 'input' | 'images' | 'reused' | 'outputLimit' | 'output' }): string => ({
  webgpuEnd: "WebGPU buffers at end",
  wasmEnd: "Wasm linear memory at end",
  wasmMax: "Max observed Wasm capacity",
  context: "Input context usage",
  checkpoint: "Checkpoint",
  weights: "Model weights",
  state: "Inference state",
  kv: "KV cache",
  kvPart: "Of which KV cache",
  compute: "Compute buffers",
  projector: "Model projector",
  remaining: "Remaining context capacity",
  input: "Input tokens",
  images: "Image input tokens",
  reused: "Reused input tokens",
  outputLimit: "Effective output token limit",
  output: "Output tokens",
}[metric]);

export const llamaCppPerformance__memory_checkpoints = (): string => "Memory checkpoints";

export const llamaCppPerformance__model_input = (): string => "Model names or IDs, one per line";

export const llamaCppPerformance__model_input_help = (): string => "Paste multiple saved-model names or IDs. Enter adds the list; Shift+Enter inserts a line. Models must already be stored here; this input never downloads them.";

export const llamaCppPerformance__no_saved_models = (): string => "No saved models. Return to settings to add a model.";

export const llamaCppPerformance__not_collected = (): string => "Not collected";

export const llamaCppPerformance__notes_help = (): string => "Record your Mac model, power mode and the source revision being measured. App version alone does not identify source changes.";

export const llamaCppPerformance__open_speed_investigation = (): string => "Open speed investigation";

export const llamaCppPerformance__operation_diagnostic = (): string => "Collect operation placement metadata";

export const llamaCppPerformance__operation_diagnostic_help = (): string => "Adds a separate diagnostic of up to two tokens. It records operation types and shapes, plus buffer locations and WebGPU support when available. Qwen4 lookahead is off for this diagnostic. It is excluded from speed summaries and does not measure kernel times or exact CPU/GPU utilization.";

export const llamaCppPerformance__output_preview = (): string => "Output preview (latest excerpt)";

export const llamaCppPerformance__partially_measured_capacity = ({ capacity }: { capacity: string }): string => `${capacity} (partial)`;

export const llamaCppPerformance__per_request_timeout_minutes = (): string => "Per-request time limit (minutes)";

export const llamaCppPerformance__planned_calls = ({ models, calls }: { models: number; calls: number }): string => `${models} models · ${calls} generations including preparation`;

export const llamaCppPerformance__preparation_or_measurement = ({ value }: { value: 'preparation' | 'measurement' }): string => ({ "preparation": "Preparation", "measurement": "Measurement" }[value]);

export const llamaCppPerformance__profile_checkpoint = ({ stage }: { stage: 'runtime-ready' | 'before-model-load' | 'model-loaded' | 'model-load-failed' | 'context-ready' | 'prefill-start' | 'prefill-complete' | 'decode' | 'generation-complete' | 'generation-interrupted' | 'generation-cleaned' | 'model-released' | 'runtime-released' | 'measurement-ended' | 'prefill' | 'checkpoint' | 'other' }): string => ({
  'runtime-ready': "Runtime ready",
  'before-model-load': "Before model load",
  'model-loaded': "Model loaded",
  'model-load-failed': "Model load failed",
  'context-ready': "Context ready",
  'prefill-start': "Prefill started",
  'prefill-complete': "Prefill finished",
  decode: "Decode",
  'generation-complete': "Generation finished",
  'generation-interrupted': "Generation interrupted",
  'generation-cleaned': "Generation cleanup finished",
  'model-released': "Model released",
  'runtime-released': "Runtime released",
  'measurement-ended': "Measurement ended",
  prefill: "Prefill",
  checkpoint: "Cache checkpoint",
  other: "Other",
}[stage]);

export const llamaCppPerformance__profiling_requires_hosted_mode = (): string => "GPU profiling is available in Hosted mode only. Standalone does not include the diagnostic runtime.";

export const llamaCppPerformance__profiling_runtime_not_installed = (): string => "The installed runtime package does not include GPU profiling. Install a browser-inference-core artifact containing the diagnostic profile to enable it.";

export const llamaCppPerformance__qwen4_comparison_uses_matched_sampling = (): string => "Regular text comparisons use the default chat sampling settings and the same random seed in both runs. Even with Qwen4 optimization on, lookahead depends on the input and runtime settings.";

export function llamaCppPerformance__qwen4_optimization_status({ state }: { state: 'option-on' | 'option-off' | 'checking' | 'planned-on' | 'planned-off' | 'profile-unavailable' | 'compare-off-first' | 'compare-on-first' | 'using' | 'using-placement' | 'using-single-token' | 'using-lookahead' | 'off' | 'fallback' }) {
  return {
    'option-on': 'On',
    'option-off': 'Off',
    'checking': 'Checking the Qwen4 optimization setting…',
    'planned-on': 'Qwen4 optimization is on for compatible models',
    'planned-off': 'Qwen4 optimization is off for this run',
    'profile-unavailable': 'Qwen4 optimization is off for this runtime profile',
    'compare-off-first': 'Compare Qwen4 optimization (off → on)',
    'compare-on-first': 'Compare Qwen4 optimization (on → off)',
    'using': 'Qwen4 optimization is enabled for this model',
    'using-placement': 'Qwen4 model optimization is on. This diagnostic runs without lookahead.',
    'using-single-token': 'Qwen4 optimization is on. Single-token decoding was selected.',
    'using-lookahead': 'Qwen4 optimization is on. Lookahead was used.',
    'off': 'Qwen4 optimization is off',
    'fallback': 'Standard Qwen4 path',
  }[state];
}

export const llamaCppPerformance__refresh_models = (): string => "Refresh models";

export const llamaCppPerformance__remove_model = (): string => "Remove";

export const llamaCppPerformance__repeats = (): string => "Measurement blocks";

export const llamaCppPerformance__replace_results_and_measure = (): string => "Replace results and start a new measurement";

export const llamaCppPerformance__result_details = (): string => "Result details and exclusions";

export const llamaCppPerformance__results_are_memory_only = (): string => "Results stay in memory only while this page is open. Save the ZIP before leaving or reloading. It contains test prompts, generated text, reasoning and timing details.";

export const llamaCppPerformance__runtime_profile = (): string => "Runtime profile";

export const llamaCppPerformance__save_partial_results_zip = (): string => "Save partial results ZIP";

export const llamaCppPerformance__save_zip = (): string => "Save results ZIP";

export const llamaCppPerformance__saved_models = (): string => "Saved models";

export const llamaCppPerformance__search_models = (): string => "Search models";

export const llamaCppPerformance__select_all = (): string => "Select all shown";

export const llamaCppPerformance__speed_investigation = (): string => "Speed investigation";

export const llamaCppPerformance__standard_measurement = (): string => "Standard measurement";

export const llamaCppPerformance__standard_measurement_help = (): string => "Text measurements cover initial load, short input, its continuation, long input, and the same short input again. Text diagnostics also cover tool calls and responses after a tool result. Generating the synthetic tool call has a separate limit of 512 tokens. A separate operation diagnostic runs by default.";

export const llamaCppPerformance__standard_runtime_measurement_help = (): string => "Use the ordinary runtime to measure generation speed and request latency without GPU profiling.";

export const llamaCppPerformance__start_measurement = (): string => "Start measurement";

export const llamaCppPerformance__stop_and_return_to_settings = (): string => "Stop and return to settings";

export const llamaCppPerformance__stop_measurement = (): string => "Stop measurement";

export const llamaCppPerformance__stopping = (): string => "Stopping and releasing the runtime…";

export const llamaCppPerformance__text = (): string => 'Text';

export const llamaCppPerformance__trial_status = ({ value }: { value: 'running' | 'succeeded' | 'failed' | 'cancelled' | 'skipped' | 'interrupted' }): string => ({ "running": "Running", "succeeded": "Succeeded", "failed": "Failed", "cancelled": "Cancelled", "skipped": "Skipped", "interrupted": "Interrupted" }[value]);

export const llamaCppPerformance__use_a_16k_long_context_trial = (): string => "Use a 16K long-context trial";

export const llamaCppPerformance__wait_for_other_work = (): string => "Wait for the current inference, import or model download to finish.";

export const llamaCppPerformance__waiting_for_visible_page = (): string => "Waiting for the page to become visible";

export const llamaCppPerformance__webgpu_buffer_requests_since_previous_checkpoint = (): string => "WebGPU buffer bytes requested since previous sample";

export const llamaCppPerformance__webgpu_capacity_unavailable = ({ status }: { status: 'not_used' | 'unsupported' | 'unavailable' }): string => ({
  not_used: "WebGPU not used",
  unsupported: "Unsupported",
  unavailable: "Unavailable",
}[status]);

export const llamaCppPerformance__workload = (): string => 'Workload';

export const modelGraphDefinitionRegistry__add_files = (): string => "Add files";

export const modelGraphDefinitionRegistry__architecture_is_already_in_use = (): string => "This architecture already has an active definition. Disable it below before registering another.";

export const modelGraphDefinitionRegistry__changes_apply_to_the_next_request = (): string => "Usage rules apply globally from the next request. Existing chats keep their current controls. A selected graph never silently falls back to the native implementation.";

export const modelGraphDefinitionRegistry__choose_one_definition_per_architecture = (): string => "Several definitions target the same architecture. Register the one you want to use individually.";

export const modelGraphDefinitionRegistry__clear_input = (): string => "Clear input";

export const modelGraphDefinitionRegistry__confirm_native_replacement = (): string => "Replace the native implementation?";

export const modelGraphDefinitionRegistry__copied = (): string => "Copied";

export const modelGraphDefinitionRegistry__copy_definitions = (): string => "Copy definitions";

export const modelGraphDefinitionRegistry__delete_definition = (): string => "Delete definition";

export const modelGraphDefinitionRegistry__delete_definition_question = (): string => "Delete this registered definition and its usage rule?";

export const modelGraphDefinitionRegistry__discard_unsaved_model_graph_input = (): string => "There is unsaved model graph input or connection configuration. Discard it?";

export const modelGraphDefinitionRegistry__download_json = (): string => "Download JSON";

export const modelGraphDefinitionRegistry__experimental_model_graph_definitions = (): string => "Experimental model graph definitions";

export const modelGraphDefinitionRegistry__format_may_change_without_migration = (): string => "This format may change without compatibility or automatic migration. Keep a copy of your definitions and the working Naidan version.";

export const modelGraphDefinitionRegistry__input_changed_review_again = (): string => "The input changed. Review the definitions and try again.";

export const modelGraphDefinitionRegistry__native_replacement_changes_all_matching_requests = (): string => "This changes all matching model requests, including speed investigations. It does not apply only to the current chat. Failures will stop generation instead of falling back.";

export const modelGraphDefinitionRegistry__no_definitions_registered = (): string => "No definitions registered";

export const modelGraphDefinitionRegistry__objects_can_span_multiple_lines = (): string => "Paste consecutive objects, separated by whitespace if needed. Each object may span multiple lines; do not wrap them in an array.";

export const modelGraphDefinitionRegistry__paste_multiple_json_objects = (): string => "Paste one or more JSON objects";

export const modelGraphDefinitionRegistry__preview = (): string => "Review input";

export const modelGraphDefinitionRegistry__read_only_registry = (): string => "Saving is unavailable until the registry can be read safely. The saved data has not been replaced.";

export const modelGraphDefinitionRegistry__register_and_use = (): string => "Register and use";

export const modelGraphDefinitionRegistry__register_definitions = (): string => "Register all and use";

export const modelGraphDefinitionRegistry__register_only = (): string => "Registered only — do not use";

export const modelGraphDefinitionRegistry__registered = (): string => "Registered";

export const modelGraphDefinitionRegistry__registered_definitions = (): string => "Registered definitions";

export const modelGraphDefinitionRegistry__registration_enables_native_replacement = (): string => "Registration sets these definitions to replace the native implementation for matching models.";

export const modelGraphDefinitionRegistry__reload_registry = (): string => "Reload registry";

export const modelGraphDefinitionRegistry__replace_from_input = (): string => "Replace with the input";

export const modelGraphDefinitionRegistry__replace_native_implementation = (): string => "Use this definition instead of the native implementation";

export const modelGraphDefinitionRegistry__replacement_requires_new_approval = (): string => "Replacing this definition disables its usage rule. Review and enable the new content separately.";

export const modelGraphDefinitionRegistry__session_only_storage = (): string => "These definitions are stored only for this page session. Copy them before closing Naidan.";

export const modelGraphDefinitionRegistry__source = (): string => "Definition source";

export const modelGraphDefinitionRegistry__unregistered = (): string => "Not registered";

export const modelGraphDefinitionRegistry__usage_rule = (): string => "Usage rule";

export const modelGraphDefinitionRegistry__use_definition = (): string => "Use definition";

export const modelGraphDefinitionRegistry__use_registered_graphs_before_native_support = (): string => "Register model graph definitions in JSON and choose which implementation to use for matching models. Definitions are data; external JavaScript is not executed.";

export const modelGraphDefinitionRegistry__use_when_architecture_unknown = (): string => "Use when the native architecture is unknown";

export const naidanRpc__add_header = (): string => "Add a header";

export const naidanRpc__apply_methods = (): string => "Apply provided methods";

export const naidanRpc__chat = (): string => "Chat inference";

export const naidanRpc__check_stop_again = (): string => "Check stopping again";

export const naidanRpc__checking_response = (): string => "Checking response";

export const naidanRpc__checking_stop_status = (): string => "Checking whether RPC connections have stopped…";

export const naidanRpc__choose_connection = (): string => "Choose a saved connection";

export const naidanRpc__code = (): string => "Enter the same meeting code on both devices";

export const naidanRpc__code_help = (): string => "This code is a meeting point. Verify the peer by comparing the full confirmation text through a trusted channel, such as a phone call. Choose opposite roles on the two devices.";

export const naidanRpc__compare = (): string => "Compare the entire verification text";

export const naidanRpc__compare_help = (): string => "Compare every character over a trusted channel, such as a phone call. Approve only if the entire text matches.";

export const naidanRpc__connect = (): string => "Connect";

export const naidanRpc__connected = (): string => "Connected";

export const naidanRpc__connecting = (): string => "Connecting; waiting for the other device";

export const naidanRpc__connections = (): string => "Connections";

export const naidanRpc__disable = (): string => "Disable Naidan RPC";

export const naidanRpc__disabled = (): string => "Naidan RPC is disabled";

export const naidanRpc__disconnect = (): string => "Disconnect";

export const naidanRpc__disconnect_confirm = (): string => "Disconnecting stops all requests using this connection. Continue?";

export const naidanRpc__disconnected = (): string => "Disconnected";

export const naidanRpc__enable = (): string => "Enable Naidan RPC";

export const naidanRpc__enable_first = (): string => "Enable Naidan RPC in Developer settings first.";

export const naidanRpc__failed = (): string => "The operation failed. Check the current connection and saved state before retrying.";

export const naidanRpc__feature_details = (): string => "Adds the Naidan RPC settings tab. Enabling does not connect or start inference.";

export const naidanRpc__forget = (): string => "Remove saved connection";

export const naidanRpc__forget_confirm = (): string => "Remove this connection and stop any calls using it?";

export const naidanRpc__header_name = (): string => "Header name";

export const naidanRpc__header_value = (): string => "Value (hidden)";

export const naidanRpc__headers = (): string => "Request headers";

export const naidanRpc__images = (): string => "Image generation";

export const naidanRpc__initiator = (): string => "Start the connection";

export const naidanRpc__label = (): string => "Display name (optional)";

export const naidanRpc__manage = (): string => "Open Naidan RPC settings";

export const naidanRpc__matches = (): string => "The entire text matches";

export const naidanRpc__methods_empty = (): string => "No methods are provided until you explicitly enable them.";

export const naidanRpc__methods_pending = (): string => "Changes are not saved. Restrictions are already effective; additions are not enabled.";

export const naidanRpc__native_unavailable = (): string => "This build can use a remote peer, but cannot provide local inference.";

export const naidanRpc__new_calls_blocked_waiting_for_completion = (): string => "New calls are blocked. Waiting for running work to finish.";

export const naidanRpc__new_connection = (): string => "Connect to a new peer";

export const naidanRpc__no_connections = (): string => "No saved connections. Register one in the Naidan RPC settings tab.";

export const naidanRpc__provide = (): string => "What this connection lets the peer use on this device";

export const naidanRpc__provide_help = (): string => "These settings allow the peer to use this device. They do not control what the peer provides to you.";

export const naidanRpc__refresh = (): string => "Reload saved connections";

export const naidanRpc__reject = (): string => "Do not connect";

export const naidanRpc__remember = (): string => "Trust this peer next time and save this connection";

export const naidanRpc__remember_help = (): string => "Connected. Saving is optional, does not reconnect automatically, and does not enable additional methods.";

export const naidanRpc__remove_header = (): string => "Remove header";
