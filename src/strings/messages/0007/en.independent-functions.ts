export const ImageEditor__discard = (): string => 'Discard';

export const ImageEditor__discard_changes = (): string => 'Discard Changes?';

export const ImageEditor__elliptical_selection = (): string => 'Elliptical Selection';

export const ImageEditor__fill_everything_outside_selection = (): string => 'Fill everything outside selection';

export const ImageEditor__fill_selection_area = (): string => 'Fill selection area';

export const ImageEditor__finish = (): string => 'Finish';

export const ImageEditor__flip_horizontal = (): string => 'Flip Horizontal';

export const ImageEditor__flip_vertical = (): string => 'Flip Vertical';

export const ImageEditor__free_resizing = (): string => 'Free resizing';

export const ImageEditor__image_editor = (): string => 'Image Editor';

export const ImageEditor__maintain_aspect_ratio = (): string => 'Maintain aspect ratio';

export const ImageEditor__mask_in = (): string => 'Mask In';

export const ImageEditor__mask_out = (): string => 'Mask Out';

export const ImageEditor__original = (): string => 'Orig.';

export const ImageEditor__output_format = (): string => 'Output Format';

export const ImageEditor__pick_color_from_canvas = (): string => 'Pick color from canvas';

export const ImageEditor__recent = (): string => 'Recent';

export const ImageEditor__rectangular_selection = (): string => 'Rectangular Selection';

export const ImageEditor__redo = (): string => 'Redo';

export const ImageEditor__reset = (): string => 'Reset';

export const ImageEditor__reset_image = (): string => 'Reset Image';

export const ImageEditor__reset_zoom = (): string => 'Reset Zoom';

export const ImageEditor__resize_px = (): string => 'Resize (px)';

export const ImageEditor__rotate_left = (): string => 'Rotate Left';

export const ImageEditor__rotate_right = (): string => 'Rotate Right';

export const ImageEditor__selection = (): string => 'Selection';

export const ImageEditor__toggle_tools_sidebar = (): string => 'Toggle Tools Sidebar';

export const ImageEditor__tools = (): string => 'Tools';

export const ImageEditor__transform = (): string => 'Transform';

export const ImageEditor__transparent = (): string => 'Transparent';

export const ImageEditor__undo = (): string => 'Undo';

export const ImageEditor__wheel_to_zoom_middle_click_or_alt_plus_drag_to_pan = (): string => 'Wheel to zoom. Middle-click or Alt+Drag to pan.';

export const ImageEditor__white = (): string => 'White';

export const ImageEditor__zoom = (): string => 'Zoom';

export const ImageEditor__zoom_in = (): string => 'Zoom In';

export const ImageEditor__zoom_out = (): string => 'Zoom Out';

export const ImageEngineState__busy_during_generation = ({ phase }: { phase: string }): string => `Generation is running (${phase}). Live measurements cannot be refreshed until the engine is idle.`;

export const ImageEngineState__could_not_read_state = (): string => "Could not read engine state.";

export const ImageEngineState__detail_label = ({ detail }: { detail: "model" | "profile" | "source" | "threads" }): string => {
  switch (detail) {
  case "model": return "Model version";
  case "profile": return "Runtime profile";
  case "source": return "Artifact source";
  case "threads": return "Resolved CPU threads";
  default: {
    const exhaustive: never = detail;
    throw new Error(String(exhaustive));
  }
  }
};

export const ImageEngineState__engine_busy_until_idle = (): string => "The engine is busy. Refresh after it becomes idle.";

export const ImageEngineState__engine_state = (): string => "Engine state";

export const ImageEngineState__memory_label = ({ measure }: { measure: "wasm" | "file-cache" | "model-tensors" | "host-buffers" | "non-host-buffers" | "last-cpu-buffers" | "last-non-cpu-buffers" | "last-unknown-buffers" }): string => {
  switch (measure) {
  case "wasm": return "Wasm memory capacity";
  case "file-cache": return "Model file read cache";
  case "model-tensors": return "Model tensor logical size";
  case "host-buffers": return "Manager-held host buffers";
  case "non-host-buffers": return "Manager-held non-host buffers";
  case "last-cpu-buffers": return "Last reported CPU runtime buffers";
  case "last-non-cpu-buffers": return "Last reported non-CPU runtime buffers";
  case "last-unknown-buffers": return "Last reported runtime buffers (device unknown)";
  default: {
    const exhaustive: never = measure;
    throw new Error(String(exhaustive));
  }
  }
};

export const ImageEngineState__memory_observations = (): string => "Memory observations";

export const ImageEngineState__memory_values_are_not_total_gpu_memory = (): string => "These categories can overlap. They are not a total, physical GPU memory use, or available GPU memory.";

export const ImageEngineState__no_model_loaded = (): string => "No model is loaded in the engine.";

export const ImageEngineState__not_observed_yet = (): string => "No engine state has been captured yet.";

export const ImageEngineState__observed_at = ({ time }: { time: string }): string => `Observed at ${time}`;

export const ImageEngineState__refresh_state = (): string => "Refresh state";

export const ImageEngineState__refreshing = (): string => "Refreshing…";

export const ImageEngineState__released = (): string => "Engine resources have been released.";

export const ImageEngineState__runtime_and_model = (): string => "Runtime and model";

export const ImageEngineState__runtime_buffer_reports_may_be_missing = (): string => "Runtime buffer figures come from existing reports and may be old. A value of 0 B may also mean that no report is available.";

export const ImageEngineState__some_counters_saturated = (): string => "One or more native counters reached their maximum value.";

export const ImageEngineState__unavailable = (): string => "Engine state is unavailable in this build.";

export const ImageEngineState__unknown_model = (): string => "Unknown model";

export const ImageGenerationEditor__choose_model_to_begin = (): string => 'Choose a saved model, prepare one in Models, or select local files below.';

export const ImageGenerationEditor__custom_size = (): string => "Custom";

export const ImageGenerationEditor__edits_apply_to_next_generation = (): string => "Edits apply to the next generation.";

export const ImageGenerationEditor__fixed_seed = (): string => "Fixed seed";

export const ImageGenerationEditor__image_size = (): string => "Image size";

export const ImageGenerationEditor__model_configuration = (): string => "Components";

export const ImageGenerationEditor__new_seed_each_time = (): string => "New seed each time";

export const ImageGenerationEditor__pick_new_seed = (): string => "Pick a new seed and keep it fixed";

export const ImageGenerationEditor__prepare_model = (): string => "Prepare a model";

export const ImageGenerationEditor__remote_catalog_is_out_of_date = (): string => "The remote model list is out of date. Refresh it before using automatic selection.";

export const ImageGenerationEditor__remote_catalog_requires_manual_selection = (): string => "This remote model list does not support automatic selection. Select the model and components manually.";

export const ImageGenerationEditor__remote_presets_only_apply_shared_settings = (): string => "Remote presets apply only settings supported by the image RPC method. Device-specific settings are controlled by the provider.";

export const ImageGenerationEditor__resolution_must_use_supported_dimensions = (): string => "Use multiples of 64 between 128 and 2048 pixels for width and height.";

export const ImageGenerationEditor__sampling_settings = (): string => 'Sampling settings';

export const ImageGenerationEditor__selected_remote_files_are_unavailable_or_changed = (): string => "Some selected remote files are unavailable, changed or incompatible. Review the model configuration; pinned files have not been replaced.";

export const ImageGenerationEditor__swap_width_and_height = (): string => "Swap width and height";

export const ImageGenerationEditor__view_result = (): string => "View result";

export const ImageGenerationHistory__close_details = (): string => 'Close details';

export const ImageGenerationHistory__delete_image_file = (): string => 'Delete image file';

export const ImageGenerationHistory__deleting_image_file_affects_other_records = (): string => 'This deletes only the generated image file. The history record, previews, and input images remain. Other records that use this file will no longer show the image.';

export const ImageGenerationHistory__experimental_history_notice = (): string => 'Saving generation history is experimental. Updates to Naidan may cause saved images or generation information to be lost. Download images you want to keep.';

export const ImageGenerationHistory__first_page = (): string => 'First page';

export const ImageGenerationHistory__generation_details = (): string => 'Generation details';

export const ImageGenerationHistory__include_settings_in_png = (): string => 'Include generation settings in PNG';

export const ImageGenerationHistory__last_page = (): string => 'Last page';

export const ImageGenerationHistory__load_more = (): string => 'Load more';

export const ImageGenerationHistory__loading_history = (): string => 'Loading history…';

export const ImageGenerationHistory__next_page = (): string => 'Next page';

export const ImageGenerationHistory__no_history_found = (): string => 'No saved generations found.';

export const ImageGenerationHistory__opfs_required = (): string => 'History is available when Naidan uses OPFS storage. You can still generate and download images without it.';

export const ImageGenerationHistory__page_of_total = ({ page, total }: { page: number; total: number }): string => `Page ${page} of ${total}`;

export const ImageGenerationHistory__previous_page = (): string => 'Previous page';

export const ImageGenerationHistory__read_warnings = ({ shown, total }: { shown: number; total: number }): string => `Read warnings (${shown} of ${total})`;

export const ImageGenerationHistory__readable_matches = ({ shown, total }: { shown: number; total: number }): string => `Readable matches: ${shown} of ${total}`;

export const ImageGenerationHistory__refresh = (): string => 'Refresh';

export const ImageGenerationHistory__remove_from_history = (): string => 'Remove from history';

export const ImageGenerationHistory__removing_keeps_image_files = (): string => 'Removes this history entry only. Image files remain because other records may use them.';

export const ImageGenerationHistory__requested_seed = (): string => 'Requested seed';

export const ImageGenerationHistory__requested_settings = (): string => 'Requested settings';

export const ImageGenerationHistory__reuse_does_not_download_models = (): string => 'Reusing settings does not download models. Missing files need to be selected again. A requested seed of -1 does not identify the random seed used.';

export const ImageGenerationHistory__reuse_settings = (): string => 'Reuse settings';

export const ImageGenerationHistory__search_history = (): string => 'Search prompts and models';

export const ImageGenerationHistory__some_history_files_could_not_be_read = (): string => "Some history files could not be read. Only readable records are included; your files were not changed.";

export const ImageGenerationHistory__use_as_initial_image = (): string => 'Use as initial image';

export const ImageGenerationHistory__use_as_reference_image = (): string => 'Use as reference image';

export const ImageGenerationHistory__zip_backups_include_saved_history = (): string => "New ZIP backups include saved generation history and available image files. Choose Replace to restore the history.";

export const ImageGenerationLab__back_to_generation = (): string => 'Back to generation';

export const ImageGenerationLab__continue_without_missing_files = (): string => 'Continue without missing files';

export const ImageGenerationLab__debug = (): string => 'Debug';

export const ImageGenerationLab__disabled_loras_not_restored = (): string => "These disabled LoRAs were not found and were not restored. You can continue generating.";

export const ImageGenerationLab__history = (): string => "My images";

export const ImageGenerationLab__image_generation_entirely_in_browser = (): string => 'Image generation entirely in your browser';

export const ImageGenerationLab__models = (): string => 'Models';

export const ImageGenerationLab__prepare_models_help = (): string => 'Download a model or add a folder, then return to generation to choose its settings.';

export const ImageGenerationLab__record_detailed_logs = (): string => 'Record detailed logs';

export const ImageGenerationLab__saved_models = (): string => "Saved models";

export const ImageGenerationLab__select_missing_files = (): string => 'Some files could not be restored. Select them again before generating, or explicitly continue without them.';

export const ImageGenerationMonitor__images_generated = ({ completed, total }: { completed: number, total: number }): string => `${completed} / ${total} images generated`;

export const ImageGenerationMonitor__preparing_generation = (): string => "Preparing generation…";

export const ImageGenerationMonitor__request_position = ({ current, total, image, images }: { current: number, total: number, image: number, images: number }): string => `Prompt ${current} / ${total} · Image ${image} / ${images}`;

export const ImageGenerationMonitor__saving_results = (): string => "Saving results…";

export const ImageGenerationMonitor__unsaved_images = ({ count }: { count: number }): string => count === 1 ? `${count} unsaved image` : `${count} unsaved images`;

export const ImageGenerationOperationActions__no_completed_images = (): string => "No completed images to save yet.";

export const ImageGenerationOperationActions__saving_results = (): string => "Saving results…";

export const ImageGenerationPreview__preview_from_cancelled_generation = (): string => 'Preview from the cancelled generation (unfinished)';

export const ImageGenerationPreview__preview_from_failed_generation = (): string => 'Preview from the failed generation (unfinished)';

export const ImageGenerationProgress__processing_step = ({ current, total }: { current: number; total: number }): string => `Processing step ${current} / ${total}`;

export const ImageGenerationProgress__steps_completed = ({ current, total }: { current: number; total: number }): string => `${current} / ${total} ${total === 1 ? 'step' : 'steps'} completed`;

export const ImageGenerationResults__about_saved_history = (): string => 'About saved history';

export const ImageGenerationResults__current_images_are_temporary = (): string => "Images in this view are temporary. Saved generations remain in My images.";

export const ImageGenerationResults__display_settings = (): string => "Display settings";

export const ImageGenerationResults__history_save_failed_download_image = (): string => 'The image was generated, but history could not be saved. You can download the image below.';

export const ImageGenerationResults__history_setting_applies_to_next_generation = (): string => "Changes apply to the next generation.";

export const ImageGenerationResults__image_generation_failed = (): string => 'Image generation failed';

export const ImageGenerationResults__images_kept_on_screen = (): string => "Images kept on this screen";

export const ImageGenerationResults__latest_generation = (): string => 'Latest generation';

export const ImageGenerationResults__no_final_image_was_created = (): string => 'No completed image was created in this attempt.';

export const ImageGenerationResults__previous_results = (): string => 'Previous results';

export const ImageGenerationResults__retry_saving = (): string => 'Retry saving';

export const ImageGenerationResults__return_to_opfs_to_retry = (): string => "Return to OPFS storage to retry saving these generations.";

export const ImageGenerationResults__save_generation_history = (): string => 'Save generation history';

export const ImageGenerationResults__saved_to_history = (): string => "Saved to My images";

export const ImageGenerationResults__saving_history = (): string => 'Saving history…';

export const ImageGenerationResults__unsaved_generations = (): string => 'Unsaved generations';

export const ImageGenerationResults__view_diagnostics = (): string => 'View diagnostics';

export const ImageGenerationResults__view_in_my_images = (): string => "View in My images";

export const ImageGenerationSettings__auto = (): string => 'Auto';

export const ImageGenerationSettings__click_to_enter_specific_seed = (): string => 'Click to enter specific seed';

export const ImageGenerationSettings__create_image_experimental = (): string => 'Create image (Experimental)';

export const ImageGenerationSettings__explicitly_generate_random_seed_in_browser_for_each_image = (): string => 'Explicitly generate random seed in browser for each image';

export const ImageGenerationSettings__height = (): string => 'Height';

export const ImageGenerationSettings__image_model = (): string => 'Image Model';

export const ImageGenerationSettings__jpeg = (): string => 'JPEG';

export const ImageGenerationSettings__no_tools_available_for_this_provider = (): string => 'No tools available for this provider';

export const ImageGenerationSettings__number_of_images = (): string => 'Number of Images';

export const ImageGenerationSettings__original = (): string => 'Original';

export const ImageGenerationSettings__png = (): string => 'PNG';

export const ImageGenerationSettings__qty = (): string => 'Qty';

export const ImageGenerationSettings__resolution = (): string => 'Resolution';

export const ImageGenerationSettings__save_format = (): string => 'Save Format';

export const ImageGenerationSettings__seed = (): string => 'Seed';

export const ImageGenerationSettings__select_image_model = (): string => 'Select image model';

export const ImageGenerationSettings__steps = (): string => 'Steps';

export const ImageGenerationSettings__swap_width_and_height = (): string => 'Swap Width and Height';

export const ImageGenerationSettings__webp = (): string => 'WebP';

export const ImageGenerationSettings__width = (): string => 'Width';

export const ImageGenerationViewer__close_preview = (): string => 'Close preview';

export const ImageGenerationViewer__details = (): string => "Details and actions";

export const ImageGenerationViewer__image_preview = (): string => 'View image';

export const ImageGenerationViewer__next_image = (): string => 'Next image';

export const ImageGenerationViewer__previous_image = (): string => 'Previous image';

export const ImageGenerationViewer__reset_view = (): string => 'Fit image';

export const ImageGenerationViewer__zoom_in = (): string => 'Zoom in';

export const ImageGenerationViewer__zoom_out = (): string => 'Zoom out';

export const ImageGenerationWorkspace__generate_without_saving = (): string => "Generate without saving in this workspace";

export const ImageHistoryImage__could_not_load_image = (): string => 'Could not load the image.';

export const ImageHistoryImage__image_unavailable = (): string => 'This image file is unavailable.';

export const ImageHistoryImage__loading_image = (): string => 'Loading image…';

export const ImageHostModelDirectories__browser_storage = (): string => 'Browser storage (OPFS)';

export const ImageHostModelDirectories__browser_storage_unavailable = (): string => 'Browser storage (OPFS) is unavailable for model downloads in this browser.';

export const ImageHostModelDirectories__choose_folder_above_owner = (): string => 'Choose the folder above the Hugging Face owner folders. Keep each repository’s file paths.';

export const ImageHostModelDirectories__download_to = (): string => 'Download to';

export const ImageHostModelDirectories__example_folder_layout = (): string => 'Example folder and file names';

export const ImageHostModelDirectories__folder_access = ({ access }: { access: 'readwrite' | 'read' | 'prompt' | 'missing' | 'error' | 'unsupported' }): string => ({
  readwrite: 'Read and write access',
  read: 'Write permission needed',
  prompt: 'Permission needed',
  missing: 'Select the folder again',
  error: 'Folder unavailable',
  unsupported: 'Unavailable in this browser or build',
})[access];

export const ImageHostModelDirectories__link_folder = (): string => 'Link folder';

export const ImageHostModelDirectories__linked_folder = (): string => 'Linked folder';

export const ImageHostModelDirectories__linked_folders = ({ count }: { count: number }): string => `Linked folders (${count})`;

export const ImageHostModelDirectories__linked_folders_unavailable = (): string => 'Linking folders is unavailable in this browser or build.';

export const ImageHostModelDirectories__reconnect = (): string => 'Reconnect';

export const ImageHostModelDirectories__unlink = (): string => 'Unlink';

export const ImageHostModelDirectories__unlink_keeps_files = (): string => 'Unlinking keeps all files in the folder.';

export const ImageInferenceLocation__compute_with = (): string => "Compute with";

export const ImageInferenceLocation__connect_in_rpc_settings = (): string => "Connect explicitly in Naidan RPC settings before generating.";

export const ImageInferenceLocation__explicit_model_configuration = (): string => "Explicit model configuration";

export const ImageInferenceLocation__list_remote_models = (): string => "List remote models";

export const ImageInferenceLocation__refresh_connections = (): string => "Refresh connections";

export const ImageInferenceLocation__remote_model = (): string => "Remote model";

export const ImageInferenceLocation__remote_models_are_read_only = (): string => "Only existing remote model files can be selected. Downloads, imports and changes to the provider settings are intentionally not offered.";

export const ImageInferenceLocation__this_device = (): string => "This device";

export const ImageInferenceLocation__use_configuration = (): string => "Use this configuration";

export const ImageInfoDisplay__copy_prompt = (): string => 'Copy Prompt';

export const ImageInfoDisplay__copy_seed = (): string => 'Copy Seed';

export const ImageInfoDisplay__image_info = (): string => 'Image Info';

export const ImageInfoDisplay__prompt = (): string => 'Prompt';

export const ImageInfoDisplay__seed = (): string => 'Seed';
