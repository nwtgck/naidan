export const LlamaCppBrowserErrorDetails__error_details = (): string => "Error details";

export const LlamaCppBrowserFirefoxWebGpuWarning__firefox_webgpu_can_slow_model_execution = (): string => (
  'A known issue in Firefox\'s WebGPU implementation can make model execution much slower.'
);

export const LlamaCppBrowserFirefoxWebGpuWarning__gpu_completion_timer_polling = (): string => (
  'Tracks delays in GPU completion notifications caused by timer-based polling.'
);

export const LlamaCppBrowserFirefoxWebGpuWarning__gpu_readback_latency_report = (): string => 'Reproduction report of slow GPU readback with mapAsync().';

export const LlamaCppBrowserFirefoxWebGpuWarning__mozilla_bug_reports_in_english = (): string => 'Mozilla bug reports (in English)';

export const LlamaCppBrowserFirefoxWebGpuWarning__recommend_chromium_for_faster_performance = (): string => (
  'For faster performance, we recommend a Chromium-based browser such as Chrome, Edge, or Brave.'
);

export const LlamaCppBrowserFirefoxWebGpuWarning__technical_details = (): string => 'Technical details';

export const LlamaCppBrowserHuggingFaceManager__about_hours_and_minutes_remaining = ({ hours, minutes }: { hours: number, minutes: number }): string => `About ${hours} h ${minutes} min remaining`;

export const LlamaCppBrowserHuggingFaceManager__about_hours_remaining = ({ hours }: { hours: number }): string => `About ${hours} h remaining`;

export const LlamaCppBrowserHuggingFaceManager__about_minutes_remaining = ({ minutes }: { minutes: number }): string => `About ${minutes} min remaining`;

export const LlamaCppBrowserHuggingFaceManager__about_seconds_remaining = ({ seconds }: { seconds: number }): string => `About ${seconds} seconds remaining`;

export const LlamaCppBrowserHuggingFaceManager__another_download_already_exists = (): string => "A different download already exists for this repository. Cancel and delete it before starting this download.";

export const LlamaCppBrowserHuggingFaceManager__cancel_and_delete = (): string => "Cancel and delete";

export const LlamaCppBrowserHuggingFaceManager__check_model = (): string => "Check model";

export const LlamaCppBrowserHuggingFaceManager__checking_model = (): string => "Checking model";

export const LlamaCppBrowserHuggingFaceManager__choose_between_variants_in_download_details = (): string => "Multiple variants are available. Choose one in download details.";

export const LlamaCppBrowserHuggingFaceManager__choose_companion_file = (): string => "Choose a companion file";

export const LlamaCppBrowserHuggingFaceManager__choose_model_files = (): string => "Choose model files";

export const LlamaCppBrowserHuggingFaceManager__companion_file = (): string => "Companion file";

export const LlamaCppBrowserHuggingFaceManager__copy_failed = (): string => "Could not copy. Select the URL to copy it manually.";

export const LlamaCppBrowserHuggingFaceManager__copy_url = (): string => "Copy URL";

export const LlamaCppBrowserHuggingFaceManager__download = (): string => "Download";

export const LlamaCppBrowserHuggingFaceManager__download_companion_files_for_supported_models = (): string => "Include companion files for multimodal models. Available inputs depend on the model and app.";

export const LlamaCppBrowserHuggingFaceManager__download_details = (): string => "Download details";

export const LlamaCppBrowserHuggingFaceManager__download_failed_retry_or_resume = (): string => "The operation failed. Retry or resume the download.";

export const LlamaCppBrowserHuggingFaceManager__download_paused = (): string => "Download paused";

export const LlamaCppBrowserHuggingFaceManager__downloaded = (): string => "Downloaded";

export const LlamaCppBrowserHuggingFaceManager__downloading_model = (): string => "Downloading model";

export const LlamaCppBrowserHuggingFaceManager__estimating_remaining_time = (): string => "Estimating remaining time…";

export const LlamaCppBrowserHuggingFaceManager__link_to_open_in_naidan = (): string => "Link to open in Naidan";

export const LlamaCppBrowserHuggingFaceManager__model_files_already_exist = (): string => "Model files already exist for this repository. Delete the existing model before downloading it again.";

export const LlamaCppBrowserHuggingFaceManager__model_size = ({ size }: { size: string }): string => `Model ${size}`;

export const LlamaCppBrowserHuggingFaceManager__model_size_choose_an_additional_file_to_see_the_total = (): string => "Model file size; choose an additional file to see the total.";

export const LlamaCppBrowserHuggingFaceManager__model_variant = (): string => "Model variant";

export const LlamaCppBrowserHuggingFaceManager__multimodal_quantization = (): string => "Multimodal quantization";

export const LlamaCppBrowserHuggingFaceManager__multimodal_support = (): string => "Multimodal support";

export const LlamaCppBrowserHuggingFaceManager__no_companion_files_available = (): string => "No multimodal companion files are available in this repository.";

export const LlamaCppBrowserHuggingFaceManager__no_complete_gguf_models_found = (): string => "No complete GGUF models found";

export const LlamaCppBrowserHuggingFaceManager__pause = (): string => "Pause";

export const LlamaCppBrowserHuggingFaceManager__performing_final_checks = (): string => "Performing final checks…";

export const LlamaCppBrowserHuggingFaceManager__quantization = (): string => "Quantization";

export const LlamaCppBrowserHuggingFaceManager__requested_variant_needs_selection = (): string => "The requested variant could not be selected uniquely. Choose a model variant.";

export const LlamaCppBrowserHuggingFaceManager__resume = (): string => "Resume";

export const LlamaCppBrowserHuggingFaceManager__shared_multimodal_file_conflict = (): string => "A different multimodal file already exists. Keep the existing file or delete it before choosing another.";

export const LlamaCppBrowserHuggingFaceManager__total_download_size = (): string => "Total download size";

export const LlamaCppBrowserHuggingFaceManager__unspecified_quantization = (): string => "Unspecified quantization";

export const LlamaCppBrowserHuggingFaceManager__url_copied = (): string => "URL copied.";

export const LlamaCppBrowserHuggingFaceSearch__architecture = (): string => "Architecture";

export const LlamaCppBrowserHuggingFaceSearch__check_model = (): string => "Check model";

export const LlamaCppBrowserHuggingFaceSearch__choose = (): string => "Choose";

export const LlamaCppBrowserHuggingFaceSearch__could_not_load_more_models_try_again = (): string => "Could not load more models. Try again.";

export const LlamaCppBrowserHuggingFaceSearch__could_not_search_models_try_again = (): string => "Could not search models. Try again.";

export const LlamaCppBrowserHuggingFaceSearch__downloads = (): string => "Downloads";

export const LlamaCppBrowserHuggingFaceSearch__enter_a_valid_parameter_range = (): string => "Enter a valid parameter range using nonnegative numbers, with the minimum no greater than the maximum.";

export const LlamaCppBrowserHuggingFaceSearch__filters = (): string => "Search filters";

export const LlamaCppBrowserHuggingFaceSearch__find_or_open_models_on_hugging_face = (): string => "Find or open models on Hugging Face";

export const LlamaCppBrowserHuggingFaceSearch__likes = (): string => "Likes";

export const LlamaCppBrowserHuggingFaceSearch__loading_more_models = (): string => "Loading more models…";

export const LlamaCppBrowserHuggingFaceSearch__new_results_start_here = (): string => "New results start here";

export const LlamaCppBrowserHuggingFaceSearch__no_models_found = (): string => "No models found.";

export const LlamaCppBrowserHuggingFaceSearch__open_repository_on_hugging_face = ({ repository }: { repository: string }): string => `Open ${repository} on Hugging Face`;

export const LlamaCppBrowserHuggingFaceSearch__parameters = (): string => "Parameters";

export const LlamaCppBrowserHuggingFaceSearch__results_for = ({ query }: { query: string }): string => `Results for “${query}”`;

export const LlamaCppBrowserHuggingFaceSearch__search = (): string => "Search";

export const LlamaCppBrowserHuggingFaceSearch__search_by_model_name_or_paste_a_url = (): string => "Search by model name or paste a URL";

export const LlamaCppBrowserHuggingFaceSearch__searching_models = (): string => "Searching models…";

export const LlamaCppBrowserHuggingFaceSearch__select_a_repository_to_check_model_files = (): string => "Select a repository to check its model files.";

export const LlamaCppBrowserHuggingFaceSearch__show_more = (): string => "Show more";

export const LlamaCppBrowserHuggingFaceSearch__show_trending_models = (): string => "Show trending models";

export const LlamaCppBrowserHuggingFaceSearch__task = (): string => "Task";

export const LlamaCppBrowserHuggingFaceSearch__updated = ({ time }: { time: string }): string => `Updated ${time}`;

export const LlamaCppBrowserImportedModelRow__details = (): string => "Details";

export const LlamaCppBrowserImportedModelRow__file = (): string => "File";

export const LlamaCppBrowserImportedModelRow__folder = (): string => "Folder";

export const LlamaCppBrowserImportedModelRow__model_id = (): string => 'Model ID';

export const LlamaCppBrowserImportedModelRow__remove_temporary_model = (): string => "Remove temporary model";

export const LlamaCppBrowserImportedModelRow__repository = (): string => "Repository";

export const LlamaCppBrowserImportedModelRow__temporary = (): string => "Temporary";

export const LlamaCppBrowserLocalFileRecovery__choose_the_added_model_from_the_model_list = (): string => 'After adding files or linking a folder, choose the model from the model list.';

export const LlamaCppBrowserLocalFileRecovery__could_not_open_local_model_files = (): string => 'Could not open the local model files.';

export const LlamaCppBrowserLocalFileRecovery__use_downloaded_gguf_files_or_link_a_model_folder = (): string => 'Load downloaded GGUF files or link a folder containing your models.';

export const LlamaCppBrowserLocalFileRecovery__use_local_model_files = (): string => 'Use local model files';

export const LlamaCppBrowserLocalFiles__copy_model_files_into_the_browser = (): string => "Copy model files into the browser";

export const LlamaCppBrowserLocalFiles__no_gguf_files = (): string => "No GGUF files could be added.";

export const LlamaCppBrowserLocalFiles__save_in_browser = (): string => "Added files are saved in this browser.";

export const LlamaCppBrowserLocalFiles__start_now_and_save_in_background = (): string => "Start using the original files while a copy is made in this browser.";

export const LlamaCppBrowserLocalFiles__start_without_copying_and_save_later = (): string => "Start without copying files, and save a copy in your browser later.";

export const LlamaCppBrowserLocalFiles__use_until_page_closes = (): string => "You can use added files while this page is open.";

export const LlamaCppBrowserMemorySettings__applies_when_a_model_loads = (): string => 'Applies when a model loads. The effect depends on the model and device. To apply a change immediately, unload and reload the model.';

export const LlamaCppBrowserMemorySettings__balanced = (): string => 'Balanced';

export const LlamaCppBrowserMemorySettings__could_not_save_memory_preference = (): string => 'Could not save the model memory preference.';

export const LlamaCppBrowserMemorySettings__memory_saving = (): string => 'Memory saving';

export const LlamaCppBrowserMemorySettings__model_memory_preference = (): string => 'Model memory preference';

export const LlamaCppBrowserMemorySettings__speed_priority = (): string => 'Speed priority';

export const LlamaCppBrowserModelAction__create_a_chat_close_settings_and_open_it = (): string => "Create one chat, close Settings, and open the chat.";

export const LlamaCppBrowserModelAction__create_chat_group = (): string => "Create chat group";

export const LlamaCppBrowserModelAction__model_actions = (): string => "Model actions";

export const LlamaCppBrowserModelAction__set_this_model_as_the_global_default = (): string => "Set this model as the global default.";

export const LlamaCppBrowserModelLaunchEntry__check_the_model_link = (): string => "Check the model link";

export const LlamaCppBrowserModelLaunchEntry__enter_owner_model_or_a_model_page_url = (): string => "Enter owner/model or a model page URL";

export const LlamaCppBrowserModelLaunchEntry__repository_or_hugging_face_model_url = (): string => "Repository or Hugging Face model URL";

export const LlamaCppBrowserModelLaunchPrivacy__browser_not_cloud_or_native_server = (): string => "No native app to install or local inference server to set up.";

export const LlamaCppBrowserModelLaunchPrivacy__inference_in_this_browser = (): string => "Inference runs inside this browser, not in the cloud.";

export const LlamaCppBrowserModelLaunchPrivacy__model_files_are_downloaded = (): string => "The model files are stored in your browser on this device. Downloading them uses the network.";

export const LlamaCppBrowserModelLaunchPrivacy__model_files_from_hugging_face = (): string => "Model files from Hugging Face";

export const LlamaCppBrowserModelLaunchPrivacy__no_apps_or_servers = (): string => "No separate app or server";

export const LlamaCppBrowserModelLaunchPrivacy__runs_on_your_device = (): string => "On your device, inside your browser";

export const LlamaCppBrowserModelLaunchPrivacy__tools_and_other_connections = (): string => "This describes inference with this model. Tools and other model connections may use the network.";

export const LlamaCppBrowserModelLaunch__chat_settings_changed = (): string => "This chat now uses other settings. The model link will not overwrite them.";

export const LlamaCppBrowserModelLaunch__checking_model = (): string => "Checking model…";

export const LlamaCppBrowserModelLaunch__companion_needs_selection = (): string => "This model needs a companion file selection. Open settings to review the files.";

export const LlamaCppBrowserModelLaunch__could_not_prepare_model = (): string => "Could not prepare this model. Retry or review the files in settings.";

export const LlamaCppBrowserModelLaunch__global_defaults_not_saved = (): string => "The chat group is ready, but global defaults could not be saved.";

export const LlamaCppBrowserModelLaunch__initializing_runtime_and_context = ({ stage }: { stage: 'runtime' | 'model-files' | 'projector' | 'context' | 'context-retry' | 'context-check' | 'lookahead' | undefined }): string => {
  switch (stage) {
  case 'runtime': return "Preparing the runtime…";
  case 'model-files': return "Opening model files…";
  case 'projector': return "Loading the companion model…";
  case 'context': return "Initializing the model context…";
  case 'context-retry': return "Retrying context initialization…";
  case 'context-check': return "Checking the context cache…";
  case 'lookahead': return "Preparing lookahead…";
  case undefined: return "Initializing the runtime and model context…";
  }
};

export const LlamaCppBrowserModelLaunch__loading_model = (): string => "Loading model…";

export const LlamaCppBrowserModelLaunch__loading_model_weights = (): string => "Loading model weights";

export const LlamaCppBrowserModelLaunch__model_link_could_not_be_opened = (): string => "Could not open this model link. Check the repository and variant, then retry.";

export const LlamaCppBrowserModelLaunch__model_not_ready = (): string => "The linked model is not ready. Download or repair its files before sending.";

export const LlamaCppBrowserModelLaunch__no_installation_or_environment_setup = (): string => "No installation. No setup.";

export const LlamaCppBrowserModelLaunch__quantization = (): string => "Quantization";

export const LlamaCppBrowserModelLaunch__ready_when_you_are = (): string => "Ready to chat.";

export const LlamaCppBrowserModelLaunch__refresh_choices = (): string => "Check available variants";

export const LlamaCppBrowserModelLaunch__retry = (): string => "Retry";

export const LlamaCppBrowserModelLaunch__runs_privately_in_your_browser = (): string => "Private, in your browser";

export const LlamaCppBrowserModelLaunch__unavailable_here = (): string => "This runtime is unavailable in this environment. Open settings for details.";

export const LlamaCppBrowserModelLaunch__variant_not_found = (): string => "The requested variant is missing or ambiguous. No alternative was selected.";

export const LlamaCppBrowserModelLibrary__could_not_create_or_open_chat_group = (): string => "Could not create or open the chat group. Try again.";

export const LlamaCppBrowserModelLibrary__dismiss_just_added_models = (): string => 'Dismiss just added models';

export const LlamaCppBrowserModelLibrary__just_added_models = (): string => 'Just added models';

export const LlamaCppBrowserModelLibrary__search_models = (): string => 'Search models';

export const LlamaCppBrowserModelParameterFilter__at_least = (): string => "At least";

export const LlamaCppBrowserModelParameterFilter__at_least_parameters = ({ count }: { count: string }): string => `At least ${count}B`;

export const LlamaCppBrowserModelParameterFilter__at_most = (): string => "At most";

export const LlamaCppBrowserModelParameterFilter__maximum_parameters_in_billions = (): string => "Maximum parameters (B)";

export const LlamaCppBrowserModelParameterFilter__minimum_parameters_in_billions = (): string => "Minimum parameters (B)";

export const LlamaCppBrowserModelParameterFilter__no_maximum = (): string => "No maximum";

export const LlamaCppBrowserModelParameterFilter__no_minimum = (): string => "No minimum";

export const LlamaCppBrowserModelParameterFilter__no_parameter_limit = (): string => "No limit";

export const LlamaCppBrowserModelParameterFilter__parameter_count_in_billions = (): string => "Parameter count (B)";

export const LlamaCppBrowserModelParameterFilter__parameters_between = ({ minimum, maximum }: { minimum: string, maximum: string }): string => `${minimum}–${maximum}B`;

export const LlamaCppBrowserModelParameterFilter__up_to_parameters = ({ count }: { count: string }): string => `Up to ${count}B`;

export const LlamaCppBrowserNgramTableSelect__ngram_table = (): string => 'n-gram table';

export const LlamaCppBrowserQuantizationPicker__could_not_fetch_options = (): string => "Could not fetch the options. Please try again.";

export const LlamaCppBrowserQuantizationPicker__fetch_options = (): string => "Fetch options";

export const LlamaCppBrowserQuantizationPicker__fetching_options = (): string => "Fetching options…";

export const LlamaCppBrowserRepositoryLayout__confirm_folder_layout = (): string => "Confirm folder layout";

export const LlamaCppBrowserRepositoryLayout__keep_models_and_companion_files_in_the_same_repository = (): string => "Models and companion files are combined only within the same repository.";

export const LlamaCppBrowserRepositoryLayout__open_each_child_folder_as_a_repository = (): string => "Open each child folder as a repository";

export const LlamaCppBrowserRepositoryLayout__open_repositories_inside_owner_folders = (): string => "Open repositories inside owner folders";

export const LlamaCppBrowserRepositoryLayout__open_this_folder_as_one_repository = (): string => "Open this folder as one repository";

export const LlamaCppBrowserRepositoryPicker__back_to_search = (): string => "Back to search";

export const LlamaCppBrowserRepositoryPicker__back_to_suggestions = (): string => "Back to suggestions";

export const LlamaCppBrowserRepositoryPicker__companion_files = (): string => "Companion files for images and audio";

export const LlamaCppBrowserRepositoryPicker__could_not_check_repository = (): string => "Could not check the repository.";

export const LlamaCppBrowserRepositoryPicker__download_companion_files = (): string => "Download companion files";

export const LlamaCppBrowserRepositoryPicker__fetching_configuration = (): string => "Getting model configuration…";

export const LlamaCppBrowserRepositoryPicker__saved = (): string => "Saved";

export const LlamaCppBrowserRepositoryPicker__this_model_will_be_saved_in_your_browser = (): string => "This model will be downloaded and saved in your browser.";

export const LlamaCppBrowserRepositoryPreview__not_estimated = (): string => 'Not estimated';

export const LlamaCppBrowserRuntimeSettings__automatic_bf16_storage = (): string => 'Automatic';

export const LlamaCppBrowserRuntimeSettings__context_size_applies_to_all_chats = (): string => "Applies to all llama.cpp chats from the next generation. Larger values use more memory. Model or memory limits may reduce the actual size.";

export const LlamaCppBrowserRuntimeSettings__context_size_tokens = (): string => "Context size (tokens)";

export const LlamaCppBrowserRuntimeSettings__could_not_save_context_size = (): string => "Could not save the context size. Try again.";

export const LlamaCppBrowserRuntimeSettings__could_not_save_vision_storage = (): string => 'Could not save image storage settings.';

export const LlamaCppBrowserRuntimeSettings__enter_a_whole_number_from_minimum_to_maximum = ({ minimum, maximum }: { minimum: number; maximum: number }): string => `Enter a whole number from ${minimum} to ${maximum}.`;

export const LlamaCppBrowserRuntimeSettings__image_projector_bf16_storage = (): string => 'Image projector BF16 storage';

export const LlamaCppBrowserRuntimeSettings__legacy_expand = (): string => 'legacy-expand — existing storage path';

export const LlamaCppBrowserRuntimeSettings__reset_to_default = (): string => "Reset to default";

export const LlamaCppBrowserRuntimeSettings__retain_checked = (): string => 'retain-checked — request checked BF16 retention';

export const LlamaCppBrowserRuntimeSettings__save = (): string => "Save";

export const LlamaCppBrowserRuntimeSettings__vision_storage_applies_on_next_image_load = (): string => 'Applies when the image projector next loads. Automatic mode can retry once with legacy expansion after a BF16 retention refusal before weight allocation.';

export function LlamaCppBrowserRuntimeSettings__vision_storage_status({ capability, preference }: { capability: 'available' | 'absent' | 'incompatible' | undefined, preference: 'legacy-expand' | 'retain-checked' | undefined }): string {
  switch (capability) {
  case undefined: return 'Checking runtime storage support.';
  case 'incompatible': return 'This runtime storage API is incompatible. No other mode is used automatically.';
  case 'absent':
    switch (preference) {
    case undefined: return 'Automatic uses legacy expansion because this runtime has no retained-storage API.';
    case 'legacy-expand': return 'Selected: legacy-expand, using the existing runtime path.';
    case 'retain-checked': return 'retain-checked is selected but unavailable in this runtime. Choose legacy expansion or reset to default.';
    default: {
      const exhaustive: never = preference;
      throw new Error(String(exhaustive));
    }
    }
  case 'available':
    switch (preference) {
    case 'retain-checked': return 'Selected: retain-checked. BF16 retention is required on the next image load.';
    case 'legacy-expand': return 'Selected: legacy-expand. The existing storage path is requested on the next image load.';
    case undefined: return 'Automatic chooses a storage mode for the projector and runtime.';
    default: {
      const exhaustive: never = preference;
      throw new Error(String(exhaustive));
    }
    }
  default: {
    const exhaustive: never = capability;
    throw new Error(String(exhaustive));
  }
  }
}

export const LlamaCppBrowserSavedModelPicker__available_models = (): string => "Available models";

export const LlamaCppBrowserSavedModelPicker__could_not_read_models = (): string => "Could not read models.";

export const LlamaCppBrowserSavedModelPicker__filter_models = (): string => "Filter models";

export const LlamaCppBrowserSavedModelPicker__find_on_hugging_face = (): string => "Find on Hugging Face";

export const LlamaCppBrowserSavedModelPicker__no_saved_models_yet = (): string => "No saved models yet.";

export const LlamaCppBrowserSavedModelPicker__refresh = (): string => "Refresh";

export const LlamaCppBrowserSavedModelPicker__use_files = (): string => "Use files";

export const LlamaCppBrowserSuggestedModelRows__filter = (): string => "Filter suggested models";

export const LlamaCppBrowserSuggestedModelRows__placeholder = (): string => "Model name or developer";

export const LlamaCppMemoryPanel__active_history = (): string => "Existing runtime — values update at checkpoints";

export const LlamaCppMemoryPanel__change_since_latest_load_started = (): string => "Capacity change since latest load started";

export const LlamaCppMemoryPanel__ended_history = (): string => "Ended — historical samples";

export const LlamaCppMemoryPanel__gpu_request_note = (): string => 'GPU API request totals for this runtime. These are not current memory usage, physical RAM, VRAM, completed transfers or successful allocations. Totals do not decrease when buffers are released. 4 MiB is only a request-size bucket, not a detected browser transfer mode.';

export const LlamaCppMemoryPanel__gpu_request_totals = ({ bufferBytes, bufferCount, writeBytes, writeCount, largestWrite, largeWrites }: { bufferBytes: string, bufferCount: number, writeBytes: string, writeCount: number, largestWrite: string, largeWrites: number }): string => `GPU cumulative requests: createBuffer ${bufferBytes} / ${bufferCount} calls; writeBuffer ${writeBytes} / ${writeCount} calls; largest write ${largestWrite}; writes ≥ 4 MiB: ${largeWrites}`;

export const LlamaCppMemoryPanel__gpu_requests_since_load_started = ({ bufferBytes, bufferCount, writeBytes, writeCount }: { bufferBytes: string, bufferCount: number, writeBytes: string, writeCount: number }): string => `Requests since latest load started: createBuffer ${bufferBytes} / ${bufferCount} calls; writeBuffer ${writeBytes} / ${writeCount} calls`;

export const LlamaCppMemoryPanel__last_sample = (): string => "Last sample";

export const LlamaCppMemoryPanel__linear_memory_capacity = (): string => "Wasm linear-memory capacity";

export const LlamaCppMemoryPanel__llama_cpp_browser = (): string => "llama.cpp in the browser";

export const LlamaCppMemoryPanel__no_samples = (): string => "No runtime samples yet. Load a model to begin.";

export const LlamaCppMemoryPanel__observation_note = (): string => "Samples are taken during loading and inference, even while this panel is closed. Capacity is not allocated heap usage, physical RAM or GPU memory. The observed maximum may miss peaks. No worker is started by this panel.";

export const LlamaCppMemoryPanel__observed_maximum = (): string => "Observed maximum";

export const LmParametersEditor__default = (): string => 'Default';

export const LmParametersEditor__empty_fields_use_parent_settings = (): string => "Empty fields use parent settings";

export const LmParametersEditor__empty_fields_use_provider_defaults = (): string => 'Empty fields use provider defaults';

export const LmParametersEditor__invalid_json = (): string => 'Invalid JSON';

export const LmParametersEditor__lm_parameters = (): string => 'LM Parameters';

export const LmParametersEditor__max_tokens = (): string => 'Max Tokens';

export const LmParametersEditor__must_be_an_array_of_strings = (): string => 'Must be an array of strings';
