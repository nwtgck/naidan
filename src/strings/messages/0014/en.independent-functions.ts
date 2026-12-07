export const ToolConfigHierarchySettings__choices = (): string => 'Choices';

export const ToolConfigHierarchySettings__choose_from_model_provided_options = (): string => 'Choose from model-provided options';

export const ToolConfigHierarchySettings__off = (): string => 'OFF';

export const ToolConfigHierarchySettings__on = (): string => 'ON';

export const ToolConfigHierarchySettings__reset_to_defaults = (): string => 'Reset to defaults';

export const ToolConfigHierarchySettings__shell = (): string => 'Shell';

export const ToolConfigHierarchySettings__shell_in_browser = (): string => 'Shell in browser';

export const ToolConfigHierarchySettings__shell_settings = (): string => 'Shell settings';

export const ToolConfigHierarchySettings__solve_math_expressions = (): string => 'Solve math expressions';

export const ToolConfigHierarchySettings__tool_config_persistence_is_disabled_saved_settings_remain_active_but_changes_cannot_be_saved_here = (): string => 'Tool config persistence is disabled. Saved settings remain active, but changes cannot be saved here.';

export const ToolConfigHierarchySettings__turn_off_tool = ({ toolName }: { toolName: string }): string => `Turn off ${toolName}`;

export const ToolConfigHierarchySettings__turn_on_tool = ({ toolName }: { toolName: string }): string => `Turn on ${toolName}`;

export const ToolConfigHierarchySettings__use_global = (): string => 'Use global';

export const ToolConfigHierarchySettings__use_group = (): string => 'Use group';

export const ToolConfigHierarchySettings__wikipedia = (): string => 'Wikipedia';

export const TransformersJsLoadingIndicator__downloading_model = ({ modelName }: { modelName: string }): string => `Downloading ${modelName}...`;

export const TransformersJsLoadingIndicator__downloading_model_weights_from_hugging_face_this_only_happens_once_per_model = (): string => 'Downloading model weights from Hugging Face. This only happens once per model.';

export const TransformersJsLoadingIndicator__initializing_model = ({ modelName }: { modelName: string }): string => `Initializing ${modelName}...`;

export const TransformersJsLoadingIndicator__loading_model_progress = ({ progress }: { progress: number }): string => `(${progress}%) Loading Model...`;

export const TransformersJsLoadingIndicator__loading_model_weights_into_browser_memory_for_local_inference = (): string => 'Loading model weights into browser memory for local inference.';

export const TransformersJsLoadingIndicator__model = (): string => 'model';

export const TransformersJsLoadingIndicator__on_device_execution = (): string => 'On-device Execution';

export const TransformersJsLoadingIndicator__transformers_js_error = (): string => 'Transformers.js error';

export const TransformersJsManager__about_time_remaining = ({ seconds }: { seconds: number }): string => {
  if (seconds >= 3600) {
    return `About ${Math.ceil(seconds / 3600)} h remaining`;
  }
  if (seconds >= 60) {
    return `About ${Math.ceil(seconds / 60)} min remaining`;
  }
  return `About ${Math.max(5, Math.ceil(seconds / 5) * 5)} sec remaining`;
};

export const TransformersJsManager__active = (): string => 'Active';

export const TransformersJsManager__active_model = ({ modelId }: { modelId: string }): string => `Active Model: ${modelId}`;

export const TransformersJsManager__add_new_models = (): string => 'Add New Models';

export const TransformersJsManager__ai_engine_worker_restarted_successfully = (): string => 'AI Engine worker restarted successfully.';

export const TransformersJsManager__asset_details = (): string => 'Asset Details';

export const TransformersJsManager__browsers_often_disable_the = (): string => 'Browsers often disable the';

export const TransformersJsManager__cache_api = (): string => 'Cache API';

export const TransformersJsManager__cached = (): string => "Cached";

export const TransformersJsManager__candidate_number = ({ number, count }: { number: number; count: number }): string => `Candidate ${number} of ${count}`;

export const TransformersJsManager__checking_cache = (): string => "Checking cache";

export const TransformersJsManager__checking_required_files = (): string => "Checking required files";

export const TransformersJsManager__checking_runtime = (): string => "Checking model usability";

export const TransformersJsManager__close_error_details = (): string => "Close error details";

export const TransformersJsManager__complete = (): string => "Complete";

export const TransformersJsManager__could_not_determine_a_valid_model_name_from_folder_structure = (): string => 'Could not determine a valid model name from folder structure.';

export const TransformersJsManager__current_candidate_download_time_remaining = ({ seconds }: { seconds: number }): string => {
  if (seconds >= 3600) {
    return `Current candidate download: about ${Math.ceil(seconds / 3600)} h remaining`;
  }
  if (seconds >= 60) {
    return `Current candidate download: about ${Math.ceil(seconds / 60)} min remaining`;
  }
  return `Current candidate download: about ${Math.max(5, Math.ceil(seconds / 5) * 5)} sec remaining`;
};

export const TransformersJsManager__current_candidate_preparation_includes_cached_files = (): string => "Preparation progress for the current candidate, including reuse of previously downloaded files.";

export const TransformersJsManager__current_candidate_received_and_cached_bytes = ({ received, cached }: { received: string; cached: string }): string => `Current candidate — Received: ${received}; Cached: ${cached}`;

export const TransformersJsManager__delete = (): string => 'Delete';

export const TransformersJsManager__delete_downloaded_model = (): string => 'Delete Downloaded Model';

export const TransformersJsManager__delete_failed = ({ errorMessage }: { errorMessage: string }): string => `Delete failed: ${errorMessage}`;

export const TransformersJsManager__delete_model = (): string => 'Delete model';

export const TransformersJsManager__delete_model_warning = ({ modelId }: { modelId: string }): string => `Are you sure you want to delete "${modelId}"? This will remove all associated files from the browser's local storage.`;

export const TransformersJsManager__deleted_model = ({ modelId }: { modelId: string }): string => `Deleted model: ${modelId}`;

export const TransformersJsManager__download_complete = (): string => "Download complete";

export const TransformersJsManager__download_failed = (): string => 'Download Failed';

export const TransformersJsManager__download_failed_check_details_in_the_section_below = (): string => 'Download failed. Check details in the section below.';

export const TransformersJsManager__download_from_hugging_face = (): string => 'Download from Hugging Face';

export const TransformersJsManager__download_model = (): string => 'Download Model';

export const TransformersJsManager__downloaded_models = (): string => 'Downloaded Models';

export const TransformersJsManager__downloading_and_compiling = ({ progress }: { progress: number }): string => `Downloading and compiling... ${progress}%`;

export const TransformersJsManager__engine_control = (): string => 'Engine Control';

export const TransformersJsManager__engine_idle = (): string => 'Engine Idle';

export const TransformersJsManager__engine_ready = (): string => 'Engine Ready';

export const TransformersJsManager__engine_unloaded_and_resources_released = (): string => 'Engine unloaded and resources released.';

export const TransformersJsManager__enter_hugging_face_model_id_e_g_onnx_community_phi_4 = (): string => 'Enter Hugging Face model ID (e.g. onnx-community/phi-4)';

export const TransformersJsManager__error = (): string => 'Error';

export const TransformersJsManager__estimating_download_time = (): string => "Estimating download time…";

export const TransformersJsManager__files_complete = ({ completed, total }: { completed: number; total: number }): string => `${completed} of ${total} files complete`;

export const TransformersJsManager__filter_downloaded_models = (): string => 'Filter downloaded models...';

export const TransformersJsManager__find_more_models = (): string => 'Find more models';

export const TransformersJsManager__for_local_file_urls_to_avoid_downloading_models_on_every_reload_use_a_local_web_server_or_the_hosted_version = (): string => 'for local file URLs. To avoid downloading models on every reload, use a local web server or the hosted version.';

export const TransformersJsManager__get_hosted_version_github = (): string => 'Get Hosted Version (GitHub)';

export const TransformersJsManager__hard_restart_ai_worker_engine = (): string => 'Hard restart AI worker engine';

export const TransformersJsManager__import_failed = ({ errorMessage }: { errorMessage: string }): string => `Import failed: ${errorMessage}`;

export const TransformersJsManager__import_from_local_files = (): string => 'Import from Local Files';

export const TransformersJsManager__importing_local_model = ({ progress }: { progress: number }): string => `Importing Local Model... ${progress}%`;

export const TransformersJsManager__in_browser_ai_transformers_js_is_not_available_because_the_browser_does_not_support_or_allow_access_to = (): string => 'In-browser AI (Transformers.js) is not available because the browser does not support or allow access to';

export const TransformersJsManager__in_browser_ai_transformers_js_is_not_available_in_the_standalone_build_due_to_browser_restrictions_on_web_workers_and_webassembly_when_running_from_a_local_file = (): string => 'In-browser AI (Transformers.js) is not available in the Standalone build due to browser restrictions on Web Workers and WebAssembly when running from a local file.';

export const TransformersJsManager__incomplete = (): string => 'Incomplete';

export const TransformersJsManager__initializing_engine = (): string => 'Initializing Engine...';

export const TransformersJsManager__investigate = (): string => 'Investigate';

export const TransformersJsManager__load = (): string => 'Load';

export const TransformersJsManager__load_a_model_from_the_list_below_to_start_in_browser_inference = (): string => 'Load a model from the list below to start in-browser inference.';

export const TransformersJsManager__loading_from_local_storage = ({ progress }: { progress: number }): string => `Loading from local storage... ${progress > 0 ? `${progress}%` : ''}`;

export const TransformersJsManager__local_cache = (): string => 'Local Cache';

export const TransformersJsManager__model_is_already_downloaded = (): string => 'Model is already downloaded.';

export const TransformersJsManager__models_are_cached_locally_in_the_browser_opfs_for_offline_use = (): string => 'Models are cached locally in the browser (OPFS) for offline use.';

export const TransformersJsManager__no_models_downloaded_yet = (): string => 'No models downloaded yet.';

export const TransformersJsManager__no_models_match_your_filter = (): string => 'No models match your filter.';

export const TransformersJsManager__note = (): string => 'Note:';

export const TransformersJsManager__origin_private_file_system_opfs = (): string => 'Origin Private File System (OPFS)';

export const TransformersJsManager__overall_progress = (): string => 'Overall Progress';

export const TransformersJsManager__preparing_metadata = (): string => "Preparing metadata";

export const TransformersJsManager__preset_model_paths = (): string => 'Preset Model Paths';

export const TransformersJsManager__queued = (): string => "Queued";

export const TransformersJsManager__recalculated_after_download_restart = (): string => "Progress recalculated after a file download restarted.";

export const TransformersJsManager__recalculated_after_size_update = (): string => "Progress recalculated after file size information changed.";

export const TransformersJsManager__recalculating_download_time = (): string => "Recalculating download time…";

export const TransformersJsManager__received_and_reused_bytes = ({ received, reused }: { received: string; reused: string }): string => `Received: ${received}; Reused downloads: ${reused}`;

export const TransformersJsManager__refresh = (): string => 'Refresh';

export const TransformersJsManager__resolving_revision = (): string => "Resolving revision";

export const TransformersJsManager__restart = (): string => 'Restart';

export const TransformersJsManager__restart_ai_engine = (): string => 'Restart AI Engine';

export const TransformersJsManager__resume = (): string => 'Resume';

export const TransformersJsManager__retrying_with_another_candidate = (): string => "Retrying with another candidate";

export const TransformersJsManager__reusing_downloaded_file = (): string => "Reusing downloaded file";

export const TransformersJsManager__saving = (): string => "Saving";

export const TransformersJsManager__saving_and_checks_not_included = (): string => "Excludes time for saving and checking model usability.";

export const TransformersJsManager__select_a_folder_containing_onnx_model_files_to_import_it_into_the_browsers_storage = (): string => `Select a folder containing ONNX model files to import it into the browser's storage.`;

export const TransformersJsManager__select_model_folder = (): string => 'Select Model Folder';

export const TransformersJsManager__successfully_downloaded_model = ({ modelId }: { modelId: string }): string => `Successfully downloaded: ${modelId}`;

export const TransformersJsManager__successfully_imported_model = ({ modelId }: { modelId: string }): string => `Successfully imported model: ${modelId}`;

export const TransformersJsManager__this_will_terminate_the_current_background_worker_and_start_a_fresh_one_use_this_if_the_engine_becomes_unresponsive_or_shows_fatal_errors = (): string => 'This will terminate the current background worker and start a fresh one. Use this if the engine becomes unresponsive or shows fatal errors.';

export const TransformersJsManager__total_size_unknown = (): string => "Total size unknown";

export const TransformersJsManager__transferring = (): string => "Downloading";

export const TransformersJsManager__unknown = (): string => 'Unknown';

export const TransformersJsManager__unload_model_and_release_resources = (): string => 'Unload model and release resources';

export const TransformersJsManager__use_custom_id = ({ modelId }: { modelId: string }): string => `Use Custom ID: "${modelId}"`;

export const TransformersJsManager__which_is_required_for_storing_model_files_this_often_happens_in_private_browsing_modes_or_insecure_contexts = (): string => ', which is required for storing model files. This often happens in private browsing modes or insecure contexts.';

export const TransformersJsManager__writing_model_files_to_browser_local_storage_opfs = (): string => 'Writing model files to browser-local storage (OPFS)...';

export const TransformersJsUpsell__add_manage_models = (): string => 'Add / Manage Models';

export const TransformersJsUpsell__local_browser_models = (): string => 'Local Browser Models';

export const TransformersJsUpsell__need_more_models_you_can_download_and_manage_local_llms_to_run_directly_in_your_browser = (): string => 'Need more models? You can download and manage local LLMs to run directly in your browser.';

export const UnselectedChatPane__select_or_create_a_chat_to_start = (): string => 'Select or create a chat to start';

export const VolumeCopyProgress__copy_paused_name = ({ name }: { name: string }): string => `Copy paused: "${name}"`;

export const VolumeCopyProgress__copying_name_to_browser = ({ name }: { name: string }): string => `Copying "${name}" into browser storage`;

export const VolumeCopyProgress__could_not_copy_name = ({ name }: { name: string }): string => `Could not copy "${name}"`;

export const VolumeCopyProgress__current_file_finishes_before_pausing = (): string => "The file currently being copied will finish before pausing.";

export const VolumeCopyProgress__pause = (): string => "Pause";

export const VolumeCopyProgress__resume = (): string => "Resume";

export const VolumeCopyProgress__retry = (): string => "Retry";

export const VolumeCopyProgress__use_now_copy_is_not_finished = (): string => "You can use this folder now. Copying into browser storage is not finished yet.";

export const WelcomeScreen__all_conversations_are_stored_locally = (): string => 'All conversations are stored locally.';

export const WelcomeScreen__brainstorm = (): string => 'Brainstorm';

export const WelcomeScreen__code_help = (): string => 'Code help';

export const WelcomeScreen__conversations_are_stored_in_memory = (): string => 'Conversations are stored in-memory.';

export const WelcomeScreen__data_is_cleared_on_reload = (): string => 'Data is cleared on reload.';

export const WelcomeScreen__explain_vue_composition_api = (): string => 'Explain how to use Vue 3 Composition API with TypeScript and provide a small example.';

export const WelcomeScreen__home_automation_project_ideas = (): string => 'Give me 5 creative ideas for a weekend project involving home automation.';

export const WelcomeScreen__summarize = (): string => 'Summarize';

export const WelcomeScreen__summarize_local_lm_architectures = (): string => 'Summarize the key differences between various local LLM architectures.';

export const WelcomeScreen__write_a_story = (): string => 'Write a story';

export const WelcomeScreen__write_a_time_travel_detective_story = (): string => 'Write a short story about a time-traveling detective in a cyberpunk city.';

export const WelcomeScreen__your_data_stays_on_your_device = (): string => 'Your data stays on your device.';

export const WeshToolSettings__shell = (): string => 'Shell';

export const WeshToolSettings__shell_in_browser = (): string => 'Shell in browser';

export const WeshToolSettings__shell_settings = (): string => 'Shell settings';

export const advancedTextEditor__aa = (): string => 'Aa';

export const advancedTextEditor__cancel_esc = (): string => 'Cancel (Esc)';

export const advancedTextEditor__chars = (): string => 'Chars';

export const advancedTextEditor__clear_all = (): string => 'Clear All';

export const advancedTextEditor__close_editor_esc = (): string => 'Close Editor (Esc)';

export const advancedTextEditor__confirm_enter = (): string => 'Confirm (Enter)';

export const advancedTextEditor__copy_all = (): string => 'Copy All';

export const advancedTextEditor__enter = (): string => 'Enter';

export const advancedTextEditor__enter_to_find_next = (): string => 'Enter to find next';

export const advancedTextEditor__esc = (): string => 'Esc';

export const advancedTextEditor__find_and_replace_with_shortcut = ({ shortcut }: { shortcut: string }): string => `Find & Replace (${shortcut})`;

export const advancedTextEditor__instance_count = ({ count }: { count: number }): string => `${count} instances`;

export const advancedTextEditor__lines = (): string => 'Lines';

export const advancedTextEditor__match_case = (): string => 'Match Case';

export const advancedTextEditor__multi_edit_mode = (): string => 'Multi-Edit Mode';

export const advancedTextEditor__multi_edit_occurrence_with_shortcut = ({ shortcut }: { shortcut: string }): string => `Multi-Edit Occurrence (${shortcut})`;

export const advancedTextEditor__redo_with_shortcut = ({ shortcut }: { shortcut: string }): string => `Redo (${shortcut})`;

export const advancedTextEditor__renaming_text = ({ text }: { text: string }): string => `Renaming: "${text}"`;

export const advancedTextEditor__replace = (): string => 'Replace';

export const advancedTextEditor__replace_all = (): string => 'Replace All';

export const advancedTextEditor__replace_with = (): string => 'Replace with...';

export const advancedTextEditor__search = (): string => 'Search...';

export const advancedTextEditor__selection = (): string => 'Selection:';

export const advancedTextEditor__steps = (): string => 'Steps';

export const advancedTextEditor__switch_to_advanced_editor = (): string => 'Switch to Advanced Editor';

export const advancedTextEditor__switch_to_normal_textarea = (): string => 'Switch to Normal Textarea';

export const advancedTextEditor__to_apply = (): string => 'to apply,';

export const advancedTextEditor__to_cancel = (): string => 'to cancel.';

export const advancedTextEditor__toggle_stats = (): string => 'Toggle Stats';

export const advancedTextEditor__toggle_word_wrap = (): string => 'Toggle Word Wrap';

export const advancedTextEditor__type_to_rename_all = (): string => 'Type to rename all.';

export const advancedTextEditor__type_to_replace_all = (): string => 'Type to replace all...';

export const advancedTextEditor__undo_with_shortcut = ({ shortcut }: { shortcut: string }): string => `Undo (${shortcut})`;

export const advancedTextEditor__updating = (): string => 'Updating...';

export const advancedTextEditor__use_regex = (): string => 'Use Regex';

export const advancedTextEditor__words = (): string => 'Words';

export const audioGeneration__add_reference_files = (): string => "Add audio files";

export const audioGeneration__advanced_model_selection = (): string => "Advanced model selection";

export const audioGeneration__advanced_settings = (): string => "Generation settings";

export const audioGeneration__all_models_help = (): string => "Use this when metadata is missing, unfamiliar, or could not be read. Undetected models remain selectable; generation still checks the model and may report that it is unsupported.";

export const audioGeneration__audio_generation = (): string => "Audio generation";

export const audioGeneration__audio_model = (): string => "Audio model";

export const audioGeneration__audio_processor = (): string => "Audio companion processor";

export const audioGeneration__automatic_profile = (): string => "Automatic";

export const audioGeneration__backbone_temperature = (): string => "Backbone temperature";

export const audioGeneration__backbone_top_k = (): string => "Backbone top K";

export const audioGeneration__backbone_top_p = (): string => "Backbone top P";

export const audioGeneration__cancel_and_discard = (): string => "Cancel and discard";

export const audioGeneration__capture_preview = (): string => "Get audio so far";

export const audioGeneration__captured_steps = (): string => "Completed steps in this audio";

export const audioGeneration__check_parameters = (): string => "Check the model, text, reference file and numeric limits.";

export const audioGeneration__checking_local_model_metadata = (): string => "Checking local model metadata…";

export const audioGeneration__choose_model = (): string => "Choose an imported model";

export const audioGeneration__clear_reference = (): string => "Clear reference";

export const audioGeneration__context_full = (): string => "The prompt needs more context. Shorten the text/reference or increase the context size.";

export const audioGeneration__context_help = (): string => "This is the requested context size; allocation is capped at the model's training context and may be reduced if memory is insufficient. A larger context uses more memory and does not make generation faster. It is separate from the audio step limit.";

export const audioGeneration__context_tokens = (): string => "Context tokens";

export const audioGeneration__copy_failed_select_text = (): string => "Could not copy automatically. Select the text and copy it manually.";
