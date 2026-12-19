export const fileExplorer__addition_count = ({ count }: { count: number }): string => `${count.toLocaleString()} addition(s)`;

export const fileExplorer__analyzing_zip = (): string => 'Analyzing ZIP archive…';

export const fileExplorer__archive_name = (): string => 'Archive name';

export const fileExplorer__binary_file = (): string => 'Binary File';

export const fileExplorer__blocked_count = ({ count }: { count: number }): string => `${count.toLocaleString()} blocked`;

export const fileExplorer__browse_archive_contents = (): string => "Browse contents";

export const fileExplorer__byte_count = ({ count }: { count: number }): string => `${count.toLocaleString()} bytes`;

export const fileExplorer__cannot_be_placed = (): string => 'Cannot place';

export const fileExplorer__chat_file_system = (): string => 'Chat file system';

export const fileExplorer__close = (): string => 'Close';

export const fileExplorer__close_preview = (): string => 'Close preview';

export const fileExplorer__column_view = (): string => 'Column view';

export const fileExplorer__copy = (): string => 'Copy';

export const fileExplorer__could_not_save_file = (): string => 'Could not save the file.';

export const fileExplorer__create = (): string => 'Create';

export const fileExplorer__creating_archive = (): string => 'Creating…';

export const fileExplorer__cut = (): string => 'Cut';

export const fileExplorer__delete = (): string => 'Delete';

export const fileExplorer__delete_confirmation = ({ label }: { label: string }): string => `Are you sure you want to permanently delete ${label}? This cannot be undone.`;

export const fileExplorer__delete_file = (): string => 'Delete File';

export const fileExplorer__delete_folder = (): string => 'Delete Folder';

export const fileExplorer__delete_items = (): string => 'Delete Items';

export const fileExplorer__discard_changes = (): string => 'Discard changes';

export const fileExplorer__download = (): string => 'Download';

export const fileExplorer__download_directory = (): string => 'Download directory';

export const fileExplorer__edit_as_text = (): string => 'Edit as text';

export const fileExplorer__edit_source = (): string => 'Edit source';

export const fileExplorer__empty = (): string => 'Empty';

export const fileExplorer__empty_folder = (): string => 'This folder is empty';

export const fileExplorer__enter_a_name_for_the_new_file = (): string => 'Enter a name for the new file:';

export const fileExplorer__enter_a_name_for_the_new_folder = (): string => 'Enter a name for the new folder:';

export const fileExplorer__enter_the_file_path = (): string => 'Enter the file path in this File Explorer.';

export const fileExplorer__entry_info = ({ name, kind, size, path }: { name: string; kind: string; size: string; path: string }): string => `${name}\nKind: ${kind}\nSize: ${size}\nPath: ${path}`;

export const fileExplorer__exclude_items = (): string => 'Exclude items';

export const fileExplorer__exclude_items_help = (): string => 'Choose files or subdirectories to exclude. Excluding a directory also excludes everything below it.';

export const fileExplorer__existing = (): string => 'Existing';

export const fileExplorer__extract_and_place = (): string => 'Extract and place';

export const fileExplorer__extract_and_place_description = (): string => 'Extract the archive contents without keeping the ZIP file.';

export const fileExplorer__failed_to_copy_items = ({ errorMessage }: { errorMessage: string }): string => `Failed to copy items: ${errorMessage}`;

export const fileExplorer__failed_to_create_file = ({ errorMessage }: { errorMessage: string }): string => `Failed to create file: ${errorMessage}`;

export const fileExplorer__failed_to_create_folder = ({ errorMessage }: { errorMessage: string }): string => `Failed to create folder: ${errorMessage}`;

export const fileExplorer__failed_to_delete = ({ errorMessage }: { errorMessage: string }): string => `Failed to delete: ${errorMessage}`;

export const fileExplorer__failed_to_download = ({ errorMessage }: { errorMessage: string }): string => `Failed to download: ${errorMessage}`;

export const fileExplorer__failed_to_load_directory = ({ errorMessage }: { errorMessage: string }): string => `Failed to load directory: ${errorMessage}`;

export const fileExplorer__failed_to_load_exclusion_suggestions = (): string => 'Failed to load exclusion suggestions';

export const fileExplorer__failed_to_move_items = ({ errorMessage }: { errorMessage: string }): string => `Failed to move items: ${errorMessage}`;

export const fileExplorer__failed_to_rename = ({ errorMessage }: { errorMessage: string }): string => `Failed to rename: ${errorMessage}`;

export const fileExplorer__failed_to_upload_files = ({ errorMessage }: { errorMessage: string }): string => `Failed to upload files: ${errorMessage}`;

export const fileExplorer__file = (): string => 'File';

export const fileExplorer__file_explorer_opfs = (): string => 'File Explorer (OPFS)';

export const fileExplorer__file_information = (): string => 'File information';

export const fileExplorer__file_is_empty = (): string => 'This file is empty.';

export const fileExplorer__file_is_too_large_to_preview = (): string => 'File is too large to preview';

export const fileExplorer__file_saved = (): string => 'File saved';

export const fileExplorer__file_tree = (): string => 'File tree';

export const fileExplorer__file_view = (): string => 'Tree and contents';

export const fileExplorer__filter_by_name = (): string => 'Filter by name...';

export const fileExplorer__folder = (): string => 'Folder';

export const fileExplorer__folder_is_no_longer_available = (): string => 'This folder is no longer available. It may have been moved, deleted, or its access was revoked in the browser.';

export const fileExplorer__format = (): string => 'Format';

export const fileExplorer__get_info = (): string => 'Get Info';

export const fileExplorer__go_back = (): string => 'Go Back';

export const fileExplorer__hide_preview = (): string => 'Hide preview';

export const fileExplorer__icon_view = (): string => 'Icon view';

export const fileExplorer__invalid_file_path = (): string => 'Invalid file path';

export const fileExplorer__item_count_label = ({ count }: { count: number }): string => `${count} item${count === 1 ? '' : 's'}`;

export const fileExplorer__list_view = (): string => 'List view';

export const fileExplorer__load_anyway = (): string => 'Load anyway';

export const fileExplorer__locked_click_to_unlock = (): string => 'Locked — click to unlock';

export const fileExplorer__maximize_editor = (): string => 'Maximize editor';

export const fileExplorer__merge_count = ({ count }: { count: number }): string => `${count.toLocaleString()} merge(s)`;

export const fileExplorer__modified = (): string => 'Modified';

export const fileExplorer__modified_label = (): string => 'Modified:';

export const fileExplorer__name = (): string => 'Name';

export const fileExplorer__new_file = (): string => 'New File';

export const fileExplorer__new_file_unlock_to_enable = (): string => 'New File (unlock to enable)';

export const fileExplorer__new_folder = (): string => 'New Folder';

export const fileExplorer__new_folder_unlock_to_enable = (): string => 'New Folder (unlock to enable)';

export const fileExplorer__next_zip = (): string => 'Next ZIP';

export const fileExplorer__no_file_preview = (): string => 'A preview is unavailable for this file.';

export const fileExplorer__no_matching_items = (): string => 'No matching items';

export const fileExplorer__not_changed_yet = (): string => 'Not changed yet';

export const fileExplorer__open = (): string => 'Open';

export const fileExplorer__open_in_transcription = (): string => 'Open in transcription';

export const fileExplorer__optional = (): string => 'Optional';

export const fileExplorer__overwrite_count = ({ count }: { count: number }): string => `${count.toLocaleString()} overwrite(s)`;

export const fileExplorer__paste = (): string => 'Paste';

export const fileExplorer__place_contents_here = (): string => 'Place contents here';

export const fileExplorer__place_contents_here_description = ({ name }: { name: string }): string => `Do not create ${name}/; place its contents directly here.`;

export const fileExplorer__place_directory_itself = (): string => 'Place the directory itself';

export const fileExplorer__place_directory_itself_description = ({ name }: { name: string }): string => `Create ${name}/ and place the contents inside it.`;

export const fileExplorer__place_zip_file_as_is = (): string => 'Place the ZIP file as is';

export const fileExplorer__place_zip_file_as_is_description = (): string => 'Save the archive without extracting it.';

export const fileExplorer__placement_method = (): string => 'Placement method';

export const fileExplorer__placement_preview = (): string => 'Placement preview';

export const fileExplorer__planned_addition = (): string => 'Will add';

export const fileExplorer__planned_merge = (): string => 'Will merge';

export const fileExplorer__planned_overwrite = (): string => 'Will overwrite';

export const fileExplorer__preview = (): string => 'Preview';

export const fileExplorer__read_only = (): string => 'Read Only';

export const fileExplorer__refresh = (): string => 'Refresh';

export const fileExplorer__relative_path = (): string => 'Enter a relative path';

export const fileExplorer__rename = (): string => 'Rename';

export const fileExplorer__restore_editor_size = (): string => 'Restore editor size';

export const fileExplorer__root_directory_handling = ({ name }: { name: string }): string => `How to handle ${name}/`;

export const fileExplorer__save = (): string => 'Save';

export const fileExplorer__save_as = (): string => 'Save as';

export const fileExplorer__save_changes_before_leaving = (): string => 'Save changes before leaving?';

export const fileExplorer__search = (): string => 'Search';

export const fileExplorer__select_a_file = (): string => 'Select a file';

export const fileExplorer__select_all = (): string => 'Select All';

export const fileExplorer__selected_count_label = ({ count }: { count: number }): string => `${count} selected`;

export const fileExplorer__show_preview = (): string => 'Show preview';

export const fileExplorer__size = (): string => 'Size';

export const fileExplorer__size_label = (): string => 'Size:';

export const fileExplorer__status = (): string => 'Status';

export const fileExplorer__type = (): string => 'Type';

export const fileExplorer__type_to_narrow_results = (): string => 'Type to narrow the results';

export const fileExplorer__unlock_to_enable = (): string => 'Unlock to enable';

export const fileExplorer__unlocked_click_to_lock = (): string => 'Unlocked — click to lock';

export const fileExplorer__unsupported_items_were_skipped = ({ count }: { count: number }): string => `${count.toLocaleString()} unsupported item(s) were skipped.`;

export const fileExplorer__upload_files = (): string => 'Upload Files';

export const fileExplorer__upload_files_unlock_to_enable = (): string => 'Upload Files (unlock to enable)';

export const fileExplorer__uploading = (): string => 'Uploading…';

export const fileExplorer__view_bytes = (): string => "View bytes";

export const fileExplorer__view_source = (): string => 'View source';

export const fileExplorer__zip_archive = (): string => 'ZIP archive';

export const fileExplorer__zip_cannot_be_extracted = (): string => 'This archive cannot be extracted. It can still be uploaded as a ZIP file.';

export const fileExplorer__zip_file_upload = (): string => 'Upload ZIP file';

export const fileExplorer__zip_upload_preview_outdated = (): string => 'The destination changed, so the preview was refreshed.';

export const formatSettingsSourceLabel__default = (): string => 'Default';

export const formatSettingsSourceLabel__none = (): string => 'None';

export const formatSettingsSourceLabel__value_from_chat = ({ value }: { value: string }): string => `Chat: ${value}`;

export const formatSettingsSourceLabel__value_from_global = ({ value }: { value: string }): string => `Global: ${value}`;

export const formatSettingsSourceLabel__value_from_group = ({ value }: { value: string }): string => `Chat Group: ${value}`;

export const imageBenchmark__archive_saved = (): string => "Measurement ZIP saved";

export const imageBenchmark__available_models = (): string => "Local model configurations";

export const imageBenchmark__cancelled = (): string => "Cancelled";

export const imageBenchmark__check_plan = (): string => "Select complete models and valid settings (at most 100 runs, fixed seed). Clear previous results before starting again.";

export const imageBenchmark__cold = (): string => "Fresh Worker";

export const imageBenchmark__cold_then_warm = (): string => "Fresh first, then retain per model";

export const imageBenchmark__cooldown = (): string => "Pause before each run (seconds)";

export const imageBenchmark__defaults_help = (): string => "Size, steps, prompts and seed stay common unless overridden. Equal steps do not mean equal work or quality. Model-specific arguments are shown in each effective request.";

export const imageBenchmark__diagnostics = (): string => 'Diagnostics';

export const imageBenchmark__download_zip = (): string => "Download measurement ZIP";

export const imageBenchmark__effective_request = (): string => "Effective request and component files";

export const imageBenchmark__elapsed = (): string => "Elapsed";

export const imageBenchmark__environment_notes = (): string => "Environment notes (device, power mode, other workloads)";

export const imageBenchmark__export_privacy = (): string => "The ZIP contains local filenames, settings, model arguments, environment notes and optional images. Review it before sharing. Prompts are omitted by default.";

export const imageBenchmark__exporting = (): string => "Creating ZIP…";

export const imageBenchmark__failed = (): string => "Failed";

export const imageBenchmark__fairness = (): string => "The normal generation model is released before measuring. Workers are disposed between models. Browser/OS caches, other apps, temperature and GPU memory reclamation are not controlled.";

export const imageBenchmark__fresh_each = (): string => "New Worker for every run";

export const imageBenchmark__freshness_warning = (): string => "Worker reuse differs from the plan; inspect the diagnostics.";

export const imageBenchmark__include_input_images_in_zip = (): string => "Include original input images in the ZIP";

export const imageBenchmark__include_prompts = (): string => "Include prompts in exported settings";

export const imageBenchmark__introduction = (): string => "Run local models sequentially and compare fresh and retained Workers. Nothing starts until you press Start.";

export const imageBenchmark__keep_images = (): string => "Keep final PNGs for the archive";

export const imageBenchmark__limits = (): string => "Up to 100 runs per batch. PNGs have a 128 MiB total limit; omitted images are recorded. Results stay in memory until exported.";

export const imageBenchmark__listed_order = (): string => "Listed order";

export const imageBenchmark__model_load = (): string => "Model load";

export const imageBenchmark__model_sampling_defaults = (): string => "Use model-specific guidance and sampler";

export const imageBenchmark__new_measurement = (): string => "Clear results for a new measurement";

export const imageBenchmark__no_models = (): string => "No local image models found. Import or download them on the Generate tab first.";

export const imageBenchmark__order = (): string => "Model order";

export const imageBenchmark__override = (): string => "Override";

export const imageBenchmark__overrides = (): string => "Per-model overrides";

export const imageBenchmark__protocol = (): string => "Measurement protocol";

export const imageBenchmark__queued = (): string => "Queued";

export const imageBenchmark__results = (): string => "Measurement results";

export const imageBenchmark__reverse_order = (): string => "Reverse order";

export const imageBenchmark__run = (): string => "Run";

export const imageBenchmark__running = (): string => "Running";

export const imageBenchmark__runs_per_model = (): string => "Runs per model (including first)";

export const imageBenchmark__sampling = (): string => "Sampling";

export const imageBenchmark__select_all = (): string => "Select all available";

export const imageBenchmark__select_none = (): string => "Clear selection";

export const imageBenchmark__shared_settings = (): string => "Common settings";

export const imageBenchmark__skipped = (): string => "Skipped";

export const imageBenchmark__start = (): string => "Start measurement";

export const imageBenchmark__stop = (): string => "Stop and release Worker";

export const imageBenchmark__succeeded = (): string => "Succeeded";

export const imageBenchmark__timeout = (): string => "Timeout per run (seconds; 0 = none)";

export const imageBenchmark__unavailable_components = (): string => "Incomplete or incompatible components";

export const imageBenchmark__warm = (): string => "Retained Worker";

export const imageComposition__add = (): string => "Add request";

export const imageComposition__append = (): string => "Add to list";

export const imageComposition__assign = (): string => "Assign current model configuration";

export const imageComposition__assigned = (): string => "Assigned";

export const imageComposition__auto = (): string => "Automatic";

export const imageComposition__copy_example = ({ format }: { format: string }): string => `Copy ${format} example`;

export const imageComposition__down = (): string => "Move down";

export const imageComposition__download_results = (): string => "Download results ZIP";

export const imageComposition__duplicate = (): string => "Duplicate";

export const imageComposition__export_notice = (): string => "Download all saved confirmed images from this generation operation, including archived images? Input images, previews, connection details and model paths are excluded. Prompts and generation parameters are included. This ZIP includes the saved images available when saving starts. Images completed later can be saved in the next ZIP.";

export const imageComposition__generate = (): string => "Generate all requests";

export const imageComposition__help = (): string => "Each request inherits shared settings unless overridden. Requests run in list order and stop on failure or cancellation.";

export const imageComposition__inherit = (): string => "Use shared setting";

export const imageComposition__input_examples = (): string => "Input format and examples";

export const imageComposition__input_models_help = (): string => "To use a different model configuration, add uiModelConfigurationSlot and assign that slot in the UI after importing.";
