export const ModelSelectorFileImport__empty_folder = (): string => "No selectable models were found in the folder.";

export const ModelSelectorFileImport__folder_check_failed = (): string => "Could not check the linked folder for models.";

export const ModelSelectorFileImport__folder_link_failed = (): string => "Could not link the folder.";

export const ModelSelectorFileImport__import_failed = (): string => "Could not add model files.";

export const ModelSelectorFileImport__no_models = (): string => "No models could be added.";

export const ModelSelectorFileImport__skipped_files = ({ count }: { count: number }): string => `Files that could not be added (${count})`;

export const ModelSelectorFileOptions__files_for_model = ({ model }: { model: string }): string => `File options for ${model}`;

export const ModelSelectorHuggingFaceSearch__auto_search = (): string => "Search as you type";

export const ModelSelectorHuggingFaceSearch__auto_search_help = (): string => "When you pause typing, Naidan sends your query to Hugging Face.";

export const ModelSelectorHuggingFaceSearch__check_parameter_range = (): string => "Check the parameter range.";

export const ModelSelectorHuggingFaceSearch__checking_configuration = (): string => "Checking configuration…";

export const ModelSelectorHuggingFaceSearch__could_not_save_search_settings = (): string => "Could not save search settings.";

export const ModelSelectorHuggingFaceSearch__could_not_search_hugging_face = (): string => "Could not search Hugging Face. Try again.";

export const ModelSelectorHuggingFaceSearch__enter_a_valid_repository_url = (): string => "Enter a valid Hugging Face repository URL.";

export const ModelSelectorHuggingFaceSearch__model_name_or_repository_url = (): string => "Model name or Hugging Face URL";

export const ModelSelectorHuggingFaceSearch__more = (): string => "More";

export const ModelSelectorHuggingFaceSearch__no_models_found = (): string => "No models found.";

export const ModelSelectorHuggingFaceSearch__open = (): string => "Open";

export const ModelSelectorHuggingFaceSearch__open_repository = (): string => "Open Hugging Face repository";

export const ModelSelectorHuggingFaceSearch__repository_placeholder = (): string => "Model name or repository URL";

export const ModelSelectorHuggingFaceSearch__results = (): string => "Search results";

export const ModelSelectorHuggingFaceSearch__results_for = ({ query }: { query: string }): string => `Results for “${query}”`;

export const ModelSelectorHuggingFaceSearch__search = (): string => "Search";

export const ModelSelectorHuggingFaceSearch__search_hugging_face = (): string => "Search Hugging Face";

export const ModelSelectorHuggingFaceSearch__search_options = (): string => "Search options";

export const ModelSelectorHuggingFaceSearch__search_sends_your_query_to_hugging_face = (): string => "Searching sends your query to huggingface.co.";

export const ModelSelectorHuggingFaceSearch__searching = (): string => "Searching…";

export const ModelSelectorHuggingFaceSearch__show_trending = (): string => "Show trending models on Hugging Face";

export const ModelSelectorHuggingFaceSearch__speech_recognition = (): string => "Speech recognition";

export const ModelSelectorHuggingFaceSearch__trending = (): string => "Trending";

export const ModelSelectorRepositoryRow__configuration_for_model = ({ model }: { model: string }): string => `Configuration for ${model}`;

export const ModelSelectorRepositorySource__source = (): string => "Source";

export const ModelSelectorStoredModelFiles__browse_by_model_id = (): string => 'Browse by model ID';

export const ModelSelectorStoredModelFiles__checking_model_files = (): string => 'Checking model files…';

export const ModelSelectorStoredModelFiles__could_not_find_model_files = (): string => 'Could not find the model files.';

export const ModelSelectorStoredModelFiles__could_not_open_model_folder = (): string => 'Could not open the model folder.';

export const ModelSelectorStoredModelFiles__model_files = (): string => 'Model files';

export const ModelSelectorStoredModelFiles__model_folders = (): string => 'Model folders (virtual)';

export const ModelSelectorStoredModelFiles__open_storage_folder = (): string => 'Open storage folder';

export const ModelSelectorStoredVariantsRow__copy_model_id = (): string => 'Copy model ID';

export const ModelSelectorStoredVariantsRow__could_not_copy_model_id = (): string => 'Could not copy the model ID';

export const ModelSelectorStoredVariantsRow__model_configuration = (): string => 'Model configuration';

export const ModelSelectorStoredVariantsRow__model_id = (): string => 'Model ID';

export const ModelSelectorStoredVariantsRow__model_id_copied = (): string => 'Model ID copied';

export const ModelSelector__add_files = (): string => "Add files";

export const ModelSelector__add_model_files = (): string => "Add model files";

export const ModelSelector__back_to_models = (): string => 'Back to models';

export const ModelSelector__clear_filter = (): string => 'Clear filter';

export const ModelSelector__close = (): string => 'Close';

export const ModelSelector__could_not_refresh_model_list = (): string => "Could not refresh the model list.";

export const ModelSelector__download_before_first_use = (): string => "On first use, the model downloads from Hugging Face, so starting may take some time.";

export const ModelSelector__download_from_hugging_face = (): string => "Download from Hugging Face";

export const ModelSelector__downloads_automatically = (): string => 'Downloads automatically';

export const ModelSelector__expand = (): string => "Expand model selector";

export const ModelSelector__fetch_configuration = (): string => "Get the model configuration from Hugging Face";

export const ModelSelector__filter_models = (): string => 'Filter models...';

export const ModelSelector__inherit = (): string => 'Inherit';

export const ModelSelector__loading_models = (): string => 'Loading models…';

export const ModelSelector__models = (): string => "Models";

export const ModelSelector__models_on_this_device = (): string => "On this device";

export const ModelSelector__no_models_available = (): string => 'No models available';

export const ModelSelector__no_models_found = (): string => 'No models found';

export const ModelSelector__on_this_device = (): string => 'On this device';

export const ModelSelector__refresh_model_list = (): string => 'Refresh model list';

export const ModelSelector__select_a_model = (): string => 'Select a model';

export const ModelSelector__show_configuration = (): string => "Show model configuration";

export const ModelSelector__shrink = (): string => "Shrink model selector";

export const ModelSupportInvestigationModal__add_models_placeholder = (): string => 'Enter a model ID or paste multiple models, one per line.';

export const ModelSupportInvestigationModal__allow = (): string => 'Allow';

export const ModelSupportInvestigationModal__blocked = (): string => 'Blocked';

export const ModelSupportInvestigationModal__cache_revision_unknown = (): string => 'The cache path records a requested revision, but completion markers do not independently verify file bytes against the resolved commit SHA.';

export const ModelSupportInvestigationModal__candidate_eligible = (): string => "Eligible";

export const ModelSupportInvestigationModal__candidate_ineligible = (): string => "Ineligible";

export const ModelSupportInvestigationModal__candidate_plan_summary = ({ candidateId, status, requiredFileCount, missingRequiredFileCount, cacheCompleteCount }: { candidateId: string; status: string; requiredFileCount: number; missingRequiredFileCount: number; cacheCompleteCount: number }): string => `${candidateId} · ${status} · ${requiredFileCount} required · ${missingRequiredFileCount} missing · ${cacheCompleteCount} OPFS completion markers (revision unknown)`;

export const ModelSupportInvestigationModal__candidate_registry_failed = (): string => "Registry failed";

export const ModelSupportInvestigationModal__capability_probes = (): string => 'Capability probes';

export const ModelSupportInvestigationModal__checking_same_origin_runtime_assets = (): string => 'Checking same-origin runtime assets';

export const ModelSupportInvestigationModal__close = (): string => 'Close';

export const ModelSupportInvestigationModal__continuity_and_kv_cache = (): string => 'Continuity / KV cache';

export const ModelSupportInvestigationModal__copy_model_list = (): string => 'Copy model list';

export const ModelSupportInvestigationModal__current_operation = (): string => 'Current Operation';

export const ModelSupportInvestigationModal__custom = (): string => 'Custom';

export const ModelSupportInvestigationModal__declaration_files_summary = ({ fileCount, revision }: { fileCount: number; revision: string }): string => `${fileCount} declaration files from ${revision}`;

export const ModelSupportInvestigationModal__deny = (): string => 'Deny';

export const ModelSupportInvestigationModal__download_evidence_zip = (): string => "Download Evidence ZIP";

export const ModelSupportInvestigationModal__download_focused = (): string => 'Download-focused';

export const ModelSupportInvestigationModal__download_verification = (): string => 'Download Verification';

export const ModelSupportInvestigationModal__environment_evidence_disclosure = (): string => 'Evidence includes browser, CPU, isolation, and GPU adapter details that may be fingerprinting information.';

export const ModelSupportInvestigationModal__evidence_coverage_is_not_execution_status = ({ notApplicableCount }: { notApplicableCount: number }): string => `Evidence coverage is not execution status. Out-of-scope domains: ${notApplicableCount} (not pending).`;

export const ModelSupportInvestigationModal__evidence_export = (): string => 'Evidence Export';

export const ModelSupportInvestigationModal__evidence_readiness = (): string => 'Evidence readiness';

export const ModelSupportInvestigationModal__evidence_readiness_summary = ({ implementationReadyCount, partialCount, insufficientCount, notObservedCount }: { implementationReadyCount: number; partialCount: number; insufficientCount: number; notObservedCount: number }): string => `${implementationReadyCount} implementation-ready, ${partialCount} partial, ${insufficientCount} insufficient, ${notObservedCount} not observed`;

export const ModelSupportInvestigationModal__execution_policy = (): string => 'Execution policy';

export const ModelSupportInvestigationModal__existing_model_data = (): string => 'Existing Model Data';

export const ModelSupportInvestigationModal__external_network_access = (): string => 'External network access';

export const ModelSupportInvestigationModal__failed = (): string => 'Failed';

export const ModelSupportInvestigationModal__findings = (): string => 'Findings';

export const ModelSupportInvestigationModal__full_investigation = (): string => 'Full';

export const ModelSupportInvestigationModal__full_model_download_is_disabled_during_investigation = (): string => 'Full model downloads are disabled during investigation, even when external network access is allowed.';

export const ModelSupportInvestigationModal__generation = (): string => 'Generation';

export const ModelSupportInvestigationModal__invalid_model_line = ({ lineNumber }: { lineNumber: number }): string => `Invalid model on line ${lineNumber}.`;

export const ModelSupportInvestigationModal__investigation_scope = (): string => 'Investigation scope';

export const ModelSupportInvestigationModal__lane_comparison = (): string => 'Reference / Production Lane Comparison';

export const ModelSupportInvestigationModal__lane_continuity_failed = ({ name, message }: { name: string, message: string }): string => `Production second turn failed: ${name}: ${message}`;

export const ModelSupportInvestigationModal__lane_continuity_summary = ({ cacheProvided, cacheDecisionStatus, cacheDecisionReason, mode, comparisonInputSource, exactPrefixMatch, firstMismatchIndex, secondInputTokenCount, mismatchExpectedText, mismatchActualText }: { cacheProvided: boolean, cacheDecisionStatus: string, cacheDecisionReason: string, mode: string, comparisonInputSource: string, exactPrefixMatch: boolean | undefined, firstMismatchIndex: number | undefined, secondInputTokenCount: number, mismatchExpectedText: string | undefined, mismatchActualText: string | undefined }): string => `Second turn: ${cacheProvided ? "KV cache provided" : "KV cache not provided"}; cache-decision=${cacheDecisionStatus} (${cacheDecisionReason}); ${mode}; comparison=${comparisonInputSource}; input=${secondInputTokenCount} tokens; exact-prefix=${exactPrefixMatch === undefined ? "not inferred" : exactPrefixMatch ? "yes" : `no at ${firstMismatchIndex ?? "boundary"}`}${mismatchExpectedText === undefined && mismatchActualText === undefined ? "" : `; mismatch expected=${mismatchExpectedText ?? "unavailable"}; actual=${mismatchActualText ?? "unavailable"}`}`;

export const ModelSupportInvestigationModal__lane_failed = ({ message }: { message: string }): string => `Production Lane failed: ${message}`;

export const ModelSupportInvestigationModal__lane_input_match = ({ tokenCount }: { tokenCount: number }): string => `Reference and Production input tokens match exactly (${tokenCount} tokens)`;

export const ModelSupportInvestigationModal__lane_input_mismatch = ({ mismatchIndex }: { mismatchIndex: number | undefined }): string => `Reference and Production input tokens diverge at ${mismatchIndex === undefined ? "the shorter-prefix boundary" : `index ${mismatchIndex}`}`;

export const ModelSupportInvestigationModal__lane_route_summary = ({ autoClass, processor, strategy, modelType }: { autoClass: string; processor: string; strategy: string; modelType: string | undefined }): string => `${autoClass} · ${processor} · ${strategy} · ${modelType ?? "model type unknown"}`;

export const ModelSupportInvestigationModal__loading_investigation = (): string => 'Loading Investigation';

export const ModelSupportInvestigationModal__missing_model_type = (): string => 'Missing from config.json';

export const ModelSupportInvestigationModal__model_declarations = (): string => 'Model Declarations';

export const ModelSupportInvestigationModal__model_file_plan = (): string => "Model file plan";

export const ModelSupportInvestigationModal__model_file_plan_summary = ({ eligibleCount, candidateCount, registryFailureCount }: { eligibleCount: number; candidateCount: number; registryFailureCount: number }): string => `${eligibleCount} of ${candidateCount} candidates have all required repository files · ${registryFailureCount} Registry failures`;

export const ModelSupportInvestigationModal__model_load = (): string => 'Model load';

export const ModelSupportInvestigationModal__model_support_investigation = (): string => 'Model Support Investigation';

export const ModelSupportInvestigationModal__model_type = (): string => 'Model type';

export const ModelSupportInvestigationModal__models_are_investigated_sequentially = (): string => 'Models are investigated sequentially, one at a time.';

export const ModelSupportInvestigationModal__multimodal_failed = ({ strategy, name, message }: { strategy: string, name: string, message: string }): string => `Production multimodal probe failed (${strategy}): ${name}: ${message}`;

export const ModelSupportInvestigationModal__multimodal_observed = ({ strategy, fixtureId, width, height, mimeType, inputTensorCount, generatedTokenCount }: { strategy: string, fixtureId: string, width: number, height: number, mimeType: string, inputTensorCount: number, generatedTokenCount: number }): string => `Production multimodal probe (${strategy}): fixed ${fixtureId} ${width}x${height} ${mimeType}; input tensors=${inputTensorCount}; generated=${generatedTokenCount} token(s); output quality was not evaluated`;

export const ModelSupportInvestigationModal__multimodal_unavailable = ({ strategy, reason }: { strategy: string, reason: string }): string => `Production multimodal probe unavailable (${strategy}): ${reason}`;

export const ModelSupportInvestigationModal__new_investigation = (): string => 'New investigation';

export const ModelSupportInvestigationModal__no_supported_auto_classes = (): string => 'No checked public Auto class reports support';

export const ModelSupportInvestigationModal__not_run = (): string => 'Not Run';

export const ModelSupportInvestigationModal__offline = (): string => 'Offline';

export const ModelSupportInvestigationModal__one_model_per_line = (): string => 'One model per line. owner/repo and Hugging Face URLs are accepted.';

export const ModelSupportInvestigationModal__opfs_inventory = (): string => 'OPFS inventory';

export const ModelSupportInvestigationModal__opfs_inventory_summary = ({ fileCount, totalBytes, incompleteFileCount, orphanCompletionMarkerCount, zeroByteFileCount }: { fileCount: number; totalBytes: number; incompleteFileCount: number; orphanCompletionMarkerCount: number; zeroByteFileCount: number }): string => `${fileCount} files · ${totalBytes} bytes · ${incompleteFileCount} incomplete · ${orphanCompletionMarkerCount} orphan markers · ${zeroByteFileCount} zero-byte`;

export const ModelSupportInvestigationModal__passed = (): string => 'Passed';

export const ModelSupportInvestigationModal__persistence_roundtrip_summary = ({ status, exactModelVisibleMatch, serializedByteLength, firstMismatchIndex, errorName, errorMessage }: { status: 'observed' | 'failed', exactModelVisibleMatch: boolean | undefined, serializedByteLength: number | undefined, firstMismatchIndex: number | undefined, errorName: string | undefined, errorMessage: string | undefined }): string => {
  switch (status) {
  case 'observed':
    return `Persistence serialization contract: observed; model-visible round trip=${exactModelVisibleMatch ? 'exact' : `mismatch at ${firstMismatchIndex ?? 'boundary'}`}; JSON=${serializedByteLength ?? 0} bytes; physical storage I/O=not observed`;
  case 'failed':
    return `Persistence serialization contract: failed; ${errorName ?? 'Error'}: ${errorMessage ?? 'unavailable'}; physical storage I/O=not observed`;
  default: {
    const _ex: never = status;
    return _ex;
  }
  }
};

export const ModelSupportInvestigationModal__presets = (): string => 'Presets';

export const ModelSupportInvestigationModal__previous_investigation_cleanup_failed_reload_before_starting_another = (): string => (
  'The previous investigation could not be closed completely. Reload the page before starting another investigation.'
);

export const ModelSupportInvestigationModal__ready_to_start = (): string => 'Review the targets and settings, then start the investigation.';

export const ModelSupportInvestigationModal__reasoning_differential_failed = ({ effort, name, message }: { effort: "none" | "high", name: string, message: string }): string => `Production reasoning effort differential failed at ${effort}: ${name}: ${message}`;

export const ModelSupportInvestigationModal__reasoning_differential_observed = ({
  strategy,
  disabledTokenCount,
  enabledTokenCount,
  inputMatch,
  firstMismatchIndex,
}: {
  strategy: string,
  disabledTokenCount: number,
  enabledTokenCount: number,
  inputMatch: "matched" | "mismatched",
  firstMismatchIndex: number | undefined,
}): string => {
  const comparison = (() => {
    switch (inputMatch) {
    case "matched":
      return "identical input tokens";
    case "mismatched":
      return `first mismatch at ${firstMismatchIndex ?? "length boundary"}`;
    default: {
      const _ex: never = inputMatch;
      throw new Error(`Unhandled input match: ${_ex}`);
    }
    }
  })();
  return `Production reasoning effort differential (${strategy}): none=${disabledTokenCount} input token(s); high=${enabledTokenCount}; ${comparison}; output quality was not evaluated`;
};

export const ModelSupportInvestigationModal__reasoning_differential_unavailable = ({ reason }: { reason: string }): string => `Production reasoning effort differential unavailable: ${reason}`;

export const ModelSupportInvestigationModal__replace_results_and_return_to_setup = (): string => 'Replace the current results and return to Setup? Your model list and configuration will be kept. Download the Evidence ZIP first if you want to keep these results.';

export const ModelSupportInvestigationModal__repository = (): string => 'Repository';

export const ModelSupportInvestigationModal__repository_and_download = (): string => 'Repository / Download';

export const ModelSupportInvestigationModal__repository_information = (): string => 'Repository Information';

export const ModelSupportInvestigationModal__repository_summary = ({ fileCount, pipelineTag }: { fileCount: number; pipelineTag: string | undefined }): string => `${fileCount} files · ${pipelineTag ?? 'Pipeline unknown'}`;

export const ModelSupportInvestigationModal__required_by_selected_scope = (): string => 'Required by selected scope';

export const ModelSupportInvestigationModal__running = (): string => 'Running';

export const ModelSupportInvestigationModal__running_and_results = (): string => 'Running / Results';

export const ModelSupportInvestigationModal__runtime_assets = (): string => 'Runtime Assets';

export const ModelSupportInvestigationModal__runtime_bytes = (): string => 'Bytes';

export const ModelSupportInvestigationModal__runtime_control = (): string => 'Control';

export const ModelSupportInvestigationModal__runtime_control_inputs = (): string => 'Runtime control inputs';

export const ModelSupportInvestigationModal__runtime_control_webgpu = (): string => 'WebGPU control';

export const ModelSupportInvestigationModal__runtime_environment = (): string => 'Runtime environment';

export const ModelSupportInvestigationModal__runtime_environment_summary = ({ webGpuAvailability, crossOriginIsolated, hardwareConcurrency, adapter, requestedThreads, effectiveThreads, proxy, pthreadLifecycle }: { webGpuAvailability: string; crossOriginIsolated: boolean; hardwareConcurrency: number; adapter: string | undefined; requestedThreads: number | undefined; effectiveThreads: number | undefined; proxy: boolean | undefined; pthreadLifecycle: string | undefined }): string => `WebGPU ${webGpuAvailability} · isolated=${crossOriginIsolated} · CPU=${hardwareConcurrency} · adapter=${adapter ?? "Adapter unavailable"} · Wasm threads=${requestedThreads ?? "unknown"}→${effectiveThreads ?? "unknown"} · proxy=${proxy ?? "unknown"} · pthread lifecycle=${pthreadLifecycle ?? "unobserved"}`;

export const ModelSupportInvestigationModal__runtime_mjs = (): string => 'MJS';

export const ModelSupportInvestigationModal__runtime_no_output = (): string => 'No output';

export const ModelSupportInvestigationModal__runtime_variant = (): string => 'Variant';

export const ModelSupportInvestigationModal__runtime_wasm = (): string => 'Wasm';

export const ModelSupportInvestigationModal__selected_scope_execution_summary = ({ state }: { state: 'running' | 'completed' | 'interrupted' | 'unknown' }): string => {
  switch (state) {
  case 'running': return "Selected-scope investigation is running. Collected evidence can be exported.";
  case 'completed': return "Selected-scope investigation finished. See results and evidence limitations below.";
  case 'interrupted': return "Investigation stopped before completion. Collected evidence is available.";
  case 'unknown': return "Execution completion has not been recorded.";
  default: {
    const exhaustive: never = state;
    throw new Error(`Unhandled execution state: ${exhaustive}`);
  }
  }
};

export const ModelSupportInvestigationModal__setup = (): string => 'Setup';

export const ModelSupportInvestigationModal__skipped = (): string => 'Skipped';

export const ModelSupportInvestigationModal__start_investigation = (): string => 'Start investigation';

export const ModelSupportInvestigationModal__stop_investigation = (): string => 'Stop investigation';

export const ModelSupportInvestigationModal__stop_this_model_and_continue = (): string => 'Stop this model and continue';

export const ModelSupportInvestigationModal__support_boundary = (): string => 'Observed support boundary';

export const ModelSupportInvestigationModal__support_boundary_summary = ({ count, boundaries }: { count: number; boundaries: string }): string => `${count} assessment${count === 1 ? "" : "s"} · ${boundaries}`;

export const ModelSupportInvestigationModal__supported_auto_classes = (): string => 'Supported Auto classes';

export const ModelSupportInvestigationModal__targets = (): string => 'Targets';

export const ModelSupportInvestigationModal__template_behavior = (): string => 'Template behavior';

export const ModelSupportInvestigationModal__template_behavior_summary = ({ tokenizerClass, passedCount, failedCount }: { tokenizerClass: string; passedCount: number; failedCount: number }): string => `${tokenizerClass}: ${passedCount} rendered, ${failedCount} unsupported or failed`;

export const ModelSupportInvestigationModal__tool_protocol_probe_summary = ({ mode, forcedTokenCount, generatedTokenCount, firstMismatchIndex, reason, parserMode, parserStrategy, parserToolCallCount, parserReason, roundTripMode, roundTripTokenCount, roundTripReason }: { mode: 'observed-exact' | 'observed-incomplete' | 'unavailable' | 'failed'; forcedTokenCount: number | undefined; generatedTokenCount: number | undefined; firstMismatchIndex: number | undefined; reason: string | undefined; parserMode: 'recognized' | 'unrecognized' | 'unavailable' | 'failed' | 'not-run'; parserStrategy: string | undefined; parserToolCallCount: number | undefined; parserReason: string | undefined; roundTripMode: 'observed' | 'unavailable' | 'failed' | 'not-run'; roundTripTokenCount: number | undefined; roundTripReason: string | undefined }): string => {
  const parserSummary = (() => {
    switch (parserMode) {
    case 'recognized':
      return ` Production ${parserStrategy ?? 'unknown'} parser recognized ${parserToolCallCount ?? 0} tool call(s).`;
    case 'unrecognized':
      return ` Production ${parserStrategy ?? 'unknown'} parser ran but recognized no tool call.`;
    case 'unavailable':
      return ` Production ${parserStrategy ?? 'unknown'} parser observation was unavailable: ${parserReason ?? 'unknown reason'}.`;
    case 'failed':
      return ` Production ${parserStrategy ?? 'unknown'} parser observation failed: ${parserReason ?? 'unknown failure'}.`;
    case 'not-run':
      return '';
    default: {
      const _ex: never = parserMode;
      return _ex;
    }
    }
  })();
  const roundTripSummary = (() => {
    switch (roundTripMode) {
    case 'observed':
      return ` Parser output plus the fixed tool result re-rendered into ${roundTripTokenCount ?? 0} continuation token(s); real continuation generation was not run.`;
    case 'unavailable':
      return ` Parser-to-template roundtrip was unavailable: ${roundTripReason ?? 'unknown reason'}.`;
    case 'failed':
      return ` Parser-to-template roundtrip failed: ${roundTripReason ?? 'unknown failure'}.`;
    case 'not-run':
      return '';
    default: {
      const _ex: never = roundTripMode;
      return _ex;
    }
    }
  })();
  switch (mode) {
  case 'observed-exact':
    return `Forced tool protocol probe: all ${generatedTokenCount ?? 0} template-derived tokens were emitted.${parserSummary}${roundTripSummary}`;
  case 'observed-incomplete':
    return `Forced tool protocol probe: ${generatedTokenCount ?? 0} of ${forcedTokenCount ?? 0} tokens were emitted; first mismatch or early stop at ${firstMismatchIndex ?? 'the length boundary'}.${parserSummary}${roundTripSummary}`;
  case 'unavailable':
    return `Forced tool protocol probe unavailable: ${reason ?? 'no safe template-derived sequence was available'}`;
  case 'failed':
    return `Forced tool protocol probe failed: ${reason ?? 'unknown failure'}`;
  default: {
    const _ex: never = mode;
    return _ex;
  }
  }
};

export const ModelSupportInvestigationModal__tool_result_production_continuation_failed = ({ strategy, name, message }: { strategy: string, name: string, message: string }): string => `Tool-result Production continuation failed in ${strategy}: ${name}: ${message}`;

export const ModelSupportInvestigationModal__tool_result_production_continuation_passed = ({
  strategy,
  generatedTokenCount,
  comparisonInputSource,
  inputMatch,
  firstMismatchIndex,
  cacheDecisionStatus,
  cacheDecisionReason,
  cacheProvided,
}: {
  strategy: string,
  generatedTokenCount: number,
  comparisonInputSource: string,
  inputMatch: "matched" | "mismatched",
  firstMismatchIndex: number | undefined,
  cacheDecisionStatus: string,
  cacheDecisionReason: string,
  cacheProvided: boolean,
}): string => {
  const inputSummary = (() => {
    switch (inputMatch) {
    case "matched":
      return "exact template match";
    case "mismatched":
      return `first mismatch at ${firstMismatchIndex ?? "boundary"}`;
    default: {
      const _ex: never = inputMatch;
      throw new Error(`Unhandled input match: ${_ex}`);
    }
    }
  })();
  return `Tool-result Production continuation: ${strategy}; generated=${generatedTokenCount} token(s); input=${inputSummary}; comparison=${comparisonInputSource}; cache=${cacheDecisionStatus} (${cacheDecisionReason}); past_key_values=${cacheProvided ? "provided" : "not provided"}; tool-loop termination and actual cross-turn tool KV reuse not observed`;
};

export const ModelSupportInvestigationModal__tool_template_provenance_summary = ({ mode, suffixTokenCount, firstMismatchIndex, reason }: { mode: 'prefix' | 'difference' | 'unavailable'; suffixTokenCount: number | undefined; firstMismatchIndex: number | undefined; reason: string | undefined }): string => {
  switch (mode) {
  case 'prefix':
    return `Tool template provenance: ${suffixTokenCount ?? 0} assistant tool-call suffix tokens were isolated from resolved tokenizer output.`;
  case 'difference':
    return `Tool template provenance: the rendered token sequences first differ at ${firstMismatchIndex ?? 'the length boundary'}; no suffix was inferred.`;
  case 'unavailable':
    return `Tool template provenance unavailable: ${reason ?? 'the required template cases were not observed'}`;
  default: {
    const _ex: never = mode;
    return _ex;
  }
  }
};

export const ModelSupportInvestigationSession__collection_completion_does_not_certify_feature_correctness = (): string => "Collection completion does not certify feature correctness. Failed and unexecuted checks are listed first. Successful execution and collected observations are distinct; unselected scopes are not pending work.";

export const ModelSupportInvestigationSession__comparison_mismatch_does_not_establish_feature_failure = (): string => "Comparison mismatch observed. This alone does not establish a feature failure; inspect the comparison inputs and generation evidence.";

export const ModelSupportInvestigationSession__export_existing_download_timing_without_running_an_investigation = (): string => "Export observations retained from ordinary Downloads in this page session. This does not start an investigation, Load, or Download.";

export const ModelSupportInvestigationSession__export_retained_download_timing = (): string => "Export retained Download timing";

export const ModelSupportInvestigationSession__failed_and_not_run_checks = ({ failed, notRun }: { failed: number; notRun: number }): string => `${failed} failed · ${notRun} blocked or not run`;

export const ModelSupportInvestigationSession__failed_to_export_retained_download_timing = ({ error }: { error: string }): string => "Failed to export retained Download timing: " + error;

export const ModelSupportInvestigationSession__feature_check_result = ({ kind, outcome, context }: { kind: 'first-turn' | 'continuity' | 'tool-result' | 'reasoning' | 'multimodal' | 'template' | 'reference-load' | 'input-strategy' | 'natural-generation' | 'tool-probe' | 'tool-parser' | 'tool-template' | 'stage'; outcome: 'passed' | 'failed' | 'observed' | 'blocked' | 'not-run' | 'not-selected' | 'not-recorded' | 'unavailable'; context: string }): string => {
  const features = {
    "first-turn": "First-turn generation",
    "continuity": "Conversation continuity",
    "tool-result": "Tool-result continuation",
    "reasoning": "Reasoning",
    "multimodal": "Image input",
    "template": "Chat template",
    "reference-load": "Reference load",
    "input-strategy": "Input strategy",
    "natural-generation": "Natural generation",
    "tool-probe": "Forced tool protocol",
    "tool-parser": "Tool parser",
    "tool-template": "Tool-result template",
    "stage": "Investigation stage",
  };
  const outcomes = {
    "passed": "Execution succeeded",
    "failed": "Failed",
    "observed": "Observed only",
    "blocked": "Blocked",
    "not-run": "Not run",
    "not-selected": "Not selected",
    "not-recorded": "Not recorded",
    "unavailable": "Unavailable",
  };
  return `${features[kind]} · ${outcomes[outcome]} (${context})`;
};

export const ModelSupportInvestigationSession__fresh_metadata_preparation_status = ({ status }: { status: 'running' | 'prepared' | 'failed' | 'timeout' | 'interrupted' | 'not-run' | 'not-recorded' }): string => {
  switch (status) {
  case 'running': return "Fresh metadata preparation: running";
  case 'prepared': return "Fresh metadata preparation: succeeded";
  case 'failed': return "Fresh metadata preparation: failed";
  case 'timeout': return "Fresh metadata preparation: timed out";
  case 'interrupted': return "Fresh metadata preparation: interrupted";
  case 'not-run': return "Fresh metadata preparation: not run";
  case 'not-recorded': return "Fresh metadata preparation: not recorded";
  default: {
    const exhaustive: never = status;
    throw new Error(`Unhandled fresh metadata status: ${exhaustive}`);
  }
  }
};

export const ModelSupportInvestigationSession__maximum_phase_deadlines = ({ runSeconds, collectionSeconds, sealingSeconds, cleanupSeconds }: { runSeconds: number; collectionSeconds: number; sealingSeconds: number; cleanupSeconds: number }): string => (
  `Maximum deadlines: requests ${runSeconds}s; collection ${collectionSeconds}s; evidence preparation ${sealingSeconds}s; cleanup ${cleanupSeconds}s. These are safety limits, not expected durations.`
);

export const ModelSupportInvestigationSession__metadata_preparation_does_not_verify_full_download_or_load = (): string => "This checks metadata preparation through the Download path, not a full model download or successful Load. Existing-cache verification is a separate result.";

export const ModelSupportInvestigationSession__native_recording_is_not_correctness = ({ recording }: { recording: 'not-recorded' | 'partial' | 'recorded' }): string => {
  const labels = { "not-recorded": "No retained native record", "partial": "Recorded with explicit gaps", "recorded": "No additional gaps detected in the bounded record" };
  return `Native recording: ${labels[recording]}. Recording and fulfilled requests do not certify response correctness or complete replay.`;
};

export const ModelSupportInvestigationSession__no_download_timing_is_retained_in_this_session = (): string => "No Download timing is retained in this service session. Records are not preserved across page reloads.";

export const ModelSupportInvestigationSession__provider_collection_progress = ({ phase, settled, total, active }: { phase: 'not-started' | 'loading' | 'running' | 'collecting' | 'sealing' | 'cleanup' | 'seal-release' | 'finished'; settled: number; total: number; active: string | undefined }): string => {
  const labels = { "not-started": "Preparing", "loading": "Loading the local model", "running": "Running fixed requests", "collecting": "Collecting native records", "sealing": "Preparing evidence files", "cleanup": "Waiting for Worker cleanup", "seal-release": "Waiting for recording ownership to be released", "finished": "Collection ended" };
  return `${labels[phase]} · ${settled}/${total} requests settled${active === undefined ? "" : ` · ${active}`}`;
};

export const ModelSupportInvestigationSession__recording_retention_budget = ({ retainedMiB, retainedCharacters, reservedMiB, reservedCharacters }: { retainedMiB: number; retainedCharacters: number; reservedMiB: number; reservedCharacters: number }): string => (
  `Recording budget — retained: ${retainedMiB} MiB binary, ${retainedCharacters} JSON characters; reserved: ${reservedMiB} MiB binary, ${reservedCharacters} JSON characters. Logical limits, not a heap-size guarantee.`
);

export const ModelSupportInvestigationSession__some_download_timing_was_not_retained = (): string => "Some observations were not retained because of recording limits or unavailable timing. The export includes these gaps.";

export const MountBadgeList__browse_path = ({ path }: { path: string }): string => `Browse ${path}`;

export const MountBadgeList__read_and_write_click_to_restrict = (): string => 'Read & write — click to restrict';

export const MountBadgeList__read_only_click_to_allow_write = (): string => 'Read-only — click to allow write';

export const MountBadgeList__remove = (): string => 'Remove';

export const NaidanRpcTab__automatic_connection_help = (): string => "This setting only applies when Naidan starts. It does not change this page's current connection or retries. Use Disconnect to stop connecting on this page.";

export const NaidanRpcTab__checking_connection = (): string => "Checking the connection";

export const NaidanRpcTab__connect_automatically_on_startup = (): string => "Connect automatically on startup";

export const NaidanRpcTab__connection_check_paused = (): string => "Connection checking is paused while this page is inactive";

export const NaidanRpcTab__method_details = (): string => "Details";

export const NaidanRpcTab__partially_enabled = (): string => "Partially enabled";

export const NaidanRpcTab__save_name = (): string => "Save name";

export const NaidanRpcTab__save_with_persistent_storage_first = (): string => "Save this connection using persistent storage to enable automatic connections.";

export const NotFoundPage__could_not_open_page = (): string => "Could not open this page.";

export const NotFoundPage__retry = (): string => "Retry";
