export const ImageInfoDisplay__size = (): string => 'Size';

export const ImageInfoDisplay__steps = (): string => 'Steps';

export const ImageInputControls__add_reference_images = (): string => "Add reference images";

export const ImageInputControls__change_strength = (): string => "Change strength";

export const ImageInputControls__choose_image = (): string => "Choose image";

export const ImageInputControls__choose_png_jpeg_or_webp = (): string => "Choose a nonempty PNG, JPEG or WebP image.";

export const ImageInputControls__clipboard_failed = (): string => "Could not read the clipboard. Check browser permissions or focus this area and use Ctrl+V or ⌘V.";

export const ImageInputControls__clipboard_no_image = (): string => "There is no PNG, JPEG or WebP image on the clipboard.";

export const ImageInputControls__clipboard_unavailable = (): string => "Clipboard reading is unavailable. Focus this area and use Ctrl+V or ⌘V instead.";

export const ImageInputControls__drop_image_here = (): string => "Drop an image here or choose a file";

export const ImageInputControls__expand_image = (): string => "Enlarge image";

export const ImageInputControls__image_count = ({ count }: { count: number }): string => `${count} images`;

export const ImageInputControls__initial_image = (): string => "Initial image (image-to-image)";

export const ImageInputControls__initial_image_help = (): string => "The initial image is resized to the output dimensions. Higher strength changes it more. Transparent pixels use a white background.";

export const ImageInputControls__input_images = (): string => "Input images";

export const ImageInputControls__model_support_required = (): string => "Reference images require a model trained for image conditioning. A successful generation does not prove that the model used them. Initial and reference images can be combined.";

export const ImageInputControls__move_earlier = (): string => "Move earlier";

export const ImageInputControls__move_later = (): string => "Move later";

export const ImageInputControls__paste_help = (): string => "Focus this area and paste an image with Ctrl+V or ⌘V. Plain text is not imported.";

export const ImageInputControls__paste_image = (): string => "Paste image";

export const ImageInputControls__preview_unavailable = (): string => "This image could not be previewed. Choose another image.";

export const ImageInputControls__reading_clipboard = (): string => "Reading clipboard…";

export const ImageInputControls__reference_images = (): string => "Reference images (conditioning)";

export const ImageInputControls__reference_images_help = (): string => "Reference images are passed to the model in this order. Image support varies by model.";

export const ImageInputControls__remove = (): string => "Remove";

export const ImageInputControls__replace_image = (): string => "Replace";

export const ImageLoraControls__add_adapter = (): string => "Add adapter";

export const ImageLoraControls__choose_adapters_for_selected_model = (): string => 'Choose adapters made for the selected model. Image generation success does not confirm LoRA application. Enable debug mode to inspect runtime logs. These selections are not saved.';

export const ImageLoraControls__choose_files = (): string => 'Choose files';

export const ImageLoraControls__choose_saved_adapter = (): string => "Choose a saved adapter";

export const ImageLoraControls__choose_up_to_16_gguf_or_safetensors_files = (): string => 'Choose up to 16 non-empty GGUF or safetensors files.';

export const ImageLoraControls__enabled = (): string => 'Enabled';

export const ImageLoraControls__lora_adapters = (): string => 'LoRA';

export const ImageLoraControls__remove = (): string => 'Remove';

export const ImageLoraControls__saved_adapter_compatibility_unverified = (): string => "Compatibility with the selected model is unverified. Adapters are added only when you choose them.";

export const ImageLoraControls__saved_adapters = (): string => "Saved adapters";

export const ImageLoraControls__selected_adapters = ({ count }: { count: number }): string => `${count} enabled`;

export const ImageLoraControls__strength = (): string => 'Strength';

export const ImageModelCatalog__checking_saved_models = (): string => 'Checking saved models. Downloads are available when this check finishes.';

export const ImageModelCatalog__download_queue = (): string => "Download queue";

export const ImageModelCatalog__int8_convrot_download_and_use_are_unavailable = (): string => 'The current image engine does not support INT8 ConvRot. This configuration cannot be downloaded or used in the app.';

export const ImageModelCatalog__optional_lora = (): string => "Optional LoRA";

export const ImageModelCatalog__queued = (): string => "Queued";

export const ImageModelCatalog__recommended = (): string => 'Recommended';

export const ImageModelCatalog__reference_style_lora_help = (): string => "Style reference/edit adapter for Krea 2 Turbo. Requires a reference image. Downloading does not add it to generation; choose it in the LoRA controls. Native application remains unverified.";

export const ImageModelCatalog__saved_choose_in_lora_controls = (): string => "Saved — choose in LoRA controls";

export const ImageModelCatalog__update_the_image_engine_to_use_this_quantization = (): string => 'Update the image generation engine to download and use this quantization in the app.';

export const ImageModelLocalFileRecovery__add_image_model_files_then_select_the_model = (): string => 'Add image model files already on your device or link their folder, then select the model in image generation.';

export const ImageModelLocalFileRecovery__could_not_open_local_image_model_files = (): string => 'Could not open the local image model files.';

export const ImageModelNumberInput__automatic = (): string => 'Auto';

export const ImageModelNumberInput__fixed = (): string => 'Fixed';

export const ImageModelNumberInput__model_recommended_value = (): string => 'Model recommendation';

export const ImageModelNumberInput__naidan_standard_value = (): string => 'Naidan standard value';

export const ImageModelPicker__choose_a_model = (): string => "Choose a model";

export const ImageModelPicker__search_choices = (): string => "Search choices";

export const ImageModelPicker__use_built_in_component = (): string => 'Use built-in component';

export const ImageNumberPreferenceMenu__change_with_model = (): string => 'Change with the model';

export const ImageNumberPreferenceMenu__keep_using_this_number = (): string => 'Keep using this number';

export const ImagePendingHistory__discard = (): string => "Discard unsaved data";

export const ImagePendingHistory__discard_warning = (): string => "Discard this unsaved image? Saved images are not deleted.";

export const ImagePendingHistory__download_image = (): string => "Download image";

export const ImagePendingHistory__save_without_generating_again = (): string => "Retry saving the original images without generating them again. Unsaved images are lost when this browser tab closes.";

export const ImagePendingHistory__unsaved_images = (): string => "Unsaved images";

export const ImagePendingRuns__completion_unconfirmed = (): string => "Completion unconfirmed — saving does not mark this run as successful.";

export const ImagePendingRuns__discard_pending_save = (): string => "Discard pending save";

export const ImagePendingRuns__discard_warning = (): string => "Discard this pending save? Unsaved data will be lost. Already saved images are not deleted.";

export const ImagePendingRuns__download_image = (): string => "Download image";

export const ImagePendingRuns__run_information_pending = (): string => "Run information has not been saved. Image data may already be saved.";

export const ImagePendingRuns__save_without_generating_again = (): string => "Retry saving to the original store without generating again. These items remain only until this tab is closed.";

export const ImagePendingRuns__unsaved_runs = (): string => "Unsaved runs";

export const ImageRecoveredOutputs__discard_image = (): string => "Discard recovered image";

export const ImageRecoveredOutputs__discard_warning = (): string => "Discard this recovered image from memory? Saved images will not be deleted. Wait for any save in progress to finish.";

export const ImageRecoveredOutputs__download_image = (): string => "Download image";

export const ImageRecoveredOutputs__managed_by_pending_run = (): string => "This image belongs to an unsaved run. Use the unsaved runs panel to retry saving or discard the run.";

export const ImageRecoveredOutputs__recovery_explanation = (): string => "Complete image data was received, but generation completion could not be confirmed. Saving or downloading these images does not mark the run as successful. These buffers survive closing the workspace, but not closing this browser tab.";

export const ImageRecoveredOutputs__unconfirmed = (): string => "Completion unconfirmed";

export const ImageRecoveredOutputs__unconfirmed_images = (): string => "Recovered images — completion unconfirmed";

export const ImageRemoteModelConfiguration__select_automatically = (): string => "Select automatically";

export const ImageRepositoryImport__choose_files = (): string => "Choose model files";

export const ImageRepositoryImport__drop_help = (): string => "Drop a model folder or GGUF / safetensors files, or choose them from your device.";

export const ImageSamplingReceipt__name_not_reported = (): string => 'Name not reported';

export const ImageSamplingReceipt__used_for_generation = (): string => 'Used for generation';

export const ImageVaeTileSizeInput__automatic = (): string => 'Auto';

export const ImageVaeTileSizeInput__fixed = (): string => 'Fixed';

export const ImportExportModal__add_new = (): string => 'Add New';

export const ImportExportModal__also_in_this_zip = (): string => "Also in this ZIP";

export const ImportExportModal__analyzing_file = (): string => 'Analyzing file...';

export const ImportExportModal__append_keeps_current_data = (): string => 'Add new items from the ZIP file while keeping your current data intact.';

export const ImportExportModal__append_merge = (): string => 'Append (Merge)';

export const ImportExportModal__append_preset = (): string => 'Append Preset';

export const ImportExportModal__append_restores_initial_settings = (): string => 'Append also restores settings from the ZIP when you still use the initial settings.';

export const ImportExportModal__back = (): string => 'Back';

export const ImportExportModal__back_to_menu = (): string => '← Back to Menu';

export const ImportExportModal__base64_contains_the_same_zip_data_without_a_url = (): string => "Prepare the same selected ZIP data as a Base64 string, then copy it. The data is not placed in a URL.";

export const ImportExportModal__base64_copied = (): string => "Base64 copied.";

export const ImportExportModal__base64_string = (): string => "Base64 string";

export const ImportExportModal__cancel = (): string => 'Cancel';

export const ImportExportModal__chat_count = ({ count }: { count: number }): string => `${count} chats`;

export const ImportExportModal__chat_title_prefix = (): string => 'Chat Title Prefix';

export const ImportExportModal__chats = (): string => 'Chats';

export const ImportExportModal__compressing_data = (): string => 'Compressing data...';

export const ImportExportModal__content_preview = (): string => 'Content Preview';

export const ImportExportModal__copy_base64 = (): string => "Copy Base64";

export const ImportExportModal__copy_zip_as_base64 = (): string => "Copy ZIP as Base64";

export const ImportExportModal__could_not_copy_base64 = (): string => "Could not copy Base64.";

export const ImportExportModal__could_not_prepare_base64 = (): string => "Could not prepare Base64.";

export const ImportExportModal__could_not_read_base64_zip = (): string => "Could not read the ZIP from Base64.";

export const ImportExportModal__custom_click_to_reset = (): string => 'Custom (Click to Reset)';

export const ImportExportModal__default_marker = (): string => '(Default)';

export const ImportExportModal__default_model = (): string => 'Default Model';

export const ImportExportModal__download_full_backup = (): string => "Download a ZIP backup of your Naidan data.";

export const ImportExportModal__download_zip = (): string => 'Download ZIP';

export const ImportExportModal__drop_one_zip_at_a_time = (): string => 'Drop one ZIP file at a time.';

export const ImportExportModal__error = (): string => 'Error';

export const ImportExportModal__exclude_chat_files = (): string => "Exclude Chat Files";

export const ImportExportModal__exclude_chat_history = (): string => 'Exclude Chat History';

export const ImportExportModal__exclude_chats = (): string => 'Exclude Chats';

export const ImportExportModal__experimental = (): string => 'Experimental';

export const ImportExportModal__export = (): string => 'Export';

export const ImportExportModal__export_failed = (): string => 'Export failed';

export const ImportExportModal__export_now = (): string => 'Export Now';

export const ImportExportModal__export_options = (): string => 'Export options';

export const ImportExportModal__export_successful = (): string => 'Export successful!';

export const ImportExportModal__failed_to_analyze_file = (): string => 'Failed to analyze file';

export const ImportExportModal__filename_tag_example = (): string => 'e.g. before-update';

export const ImportExportModal__filename_tag_optional = (): string => 'Filename Tag (Optional)';

export const ImportExportModal__files = (): string => 'Files';

export const ImportExportModal__folders = (): string => "Folders";

export const ImportExportModal__global_system_prompt = (): string => 'Global System Prompt';

export const ImportExportModal__group_name_prefix = (): string => 'Group Name Prefix';

export const ImportExportModal__groups = (): string => 'Groups';

export const ImportExportModal__ignore = (): string => 'Ignore';

export const ImportExportModal__image_generation_data = (): string => "Image generation data";

export const ImportExportModal__image_generation_files_are_still_included = (): string => "The ZIP still includes files used by saved image generations.";

export const ImportExportModal__import = (): string => 'Import';

export const ImportExportModal__import_export = (): string => 'Import / Export';

export const ImportExportModal__import_failed = (): string => 'Import failed';

export const ImportExportModal__import_successful = (): string => 'Import successful!';

export const ImportExportModal__importing_data = (): string => 'Importing data...';

export const ImportExportModal__keep_current = (): string => 'Keep Current';

export const ImportExportModal__linked_folders_need_access_on_this_device = (): string => "Files in linked folders stay in those folders. Restored links need access to the folders on this device.";

export const ImportExportModal__lm_parameters = (): string => 'LM Parameters (Temp, etc.)';

export const ImportExportModal__mode_and_data_strategy = (): string => 'Mode & Data Strategy';

export const ImportExportModal__model_graph_definitions = (): string => "Model graph definitions";

export const ImportExportModal__next = (): string => 'Next';

export const ImportExportModal__no_settings_or_profiles = (): string => 'No settings or profiles found in this backup.';

export const ImportExportModal__output_filename = (): string => 'Output Filename';

export const ImportExportModal__overwrite = (): string => 'Overwrite';

export const ImportExportModal__paste_base64_to_import = (): string => "Paste Base64 to import";

export const ImportExportModal__paste_the_base64_zip_to_review_before_importing = (): string => "Paste the copied Base64 string. Review the restored ZIP and import settings before importing.";

export const ImportExportModal__portable_data = (): string => 'Portable Data';

export const ImportExportModal__prepare_base64 = (): string => "Prepare Base64";

export const ImportExportModal__preparing_base64 = (): string => "Preparing Base64…";

export const ImportExportModal__profiles = (): string => 'Profiles';

export const ImportExportModal__provider_profiles = (): string => 'Provider Profiles';

export const ImportExportModal__read_base64 = (): string => "Read Base64";

export const ImportExportModal__ready_to_export = (): string => 'Ready to Export';

export const ImportExportModal__replace_clears_current_data = (): string => "Clear current chats, settings, workflows, image generation data, browser folders, linked folder registrations, model graph definitions, and RPC connections, then restore the data in the ZIP. Current items absent from the ZIP are removed.";

export const ImportExportModal__replace_restore = (): string => 'Replace (Restore)';

export const ImportExportModal__restore_if_initial = (): string => 'Restore if unchanged';

export const ImportExportModal__restore_preset = (): string => 'Restore Preset';

export const ImportExportModal__rpc_connections = (): string => "RPC connections";

export const ImportExportModal__rpc_private_keys_stay_in_the_original_browser = (): string => "RPC private keys stay in the browser that created them.";

export const ImportExportModal__settings_and_profiles = (): string => 'Settings & Profiles';

export const ImportExportModal__title_generation_model = (): string => 'Title Generation Model';

export const ImportExportModal__untitled_chat = (): string => 'Untitled Chat';

export const ImportExportModal__upload_backup_to_restore_or_merge = (): string => 'Choose a backup ZIP or drop it here to restore or merge your data.';

export const ImportExportModal__url_and_http_headers = (): string => 'URL & HTTP Headers';

export const ImportExportModal__verifying_integrity = (): string => 'Verifying integrity...';

export const ImportExportModal__view_in_file_explorer = (): string => 'View in File Explorer';

export const ImportExportModal__workflow_run_history = (): string => "Workflow run history";

export const ImportExportModal__workflows = (): string => "Workflows";

export const ImportExportModal__zip_may_include_connection_credentials = (): string => "The ZIP can contain credentials from your connection settings.";

export const ImportExportService__export_dump_failed = (): string => 'Export dump failed';

export const ImportExportService__invalid_zip_file = (): string => 'Invalid ZIP file';

export const LanguageSelector__language = (): string => 'Language';

export const LauncherSettings__could_not_save_display_settings = (): string => 'Could not save the display settings. Try again.';

export const LauncherSettings__only_changes_visibility_on_home_and_in_the_launcher = (): string => 'Only changes visibility on Home and in the launcher.';

export const LauncherSettings__show_unimplemented_launcher_entries = (): string => 'Show unimplemented launcher entries';

export const LlamaCppBrowserArchitectureSettings__applies_on_next_qwen4_use = (): string => 'Applies the next time you use a compatible Qwen4 model. If generation becomes much slower, try turning this setting off.';

export const LlamaCppBrowserArchitectureSettings__could_not_save_optimization_settings = (): string => 'Could not save inference optimization settings.';

export const LlamaCppBrowserArchitectureSettings__optimize_qwen4_inference = (): string => 'Optimize Qwen4 inference';

export const LlamaCppBrowserDeletionDialog__also_delete_shared_multimodal_files = (): string => "Also delete shared multimodal files";

export const LlamaCppBrowserDeletionDialog__other_variants_will_lose_multimodal_support = (): string => "Other variants in this repository also use these files and will lose multimodal support.";

export const LlamaCppBrowserDownloadDestination__browser_storage = (): string => 'Browser storage (OPFS)';

export const LlamaCppBrowserDownloadDestination__download_to = (): string => 'Download to';

export const LlamaCppBrowserDownloadDestination__linked_folder = (): string => 'Linked folder';

export const LlamaCppBrowserDownloadDestination__not_linked = (): string => 'Not linked';

export const LlamaCppBrowserDownloadDestination__reconnect_in_folder_settings = (): string => 'Open Link folder beside a download destination to reconnect.';

export const LlamaCppBrowserDownloadSources__copy_failed = (): string => "Could not copy. Select the URL to copy it manually.";

export const LlamaCppBrowserDownloadSources__copy_url = (): string => "Copy URL";

export const LlamaCppBrowserDownloadSources__current_file = (): string => "Current file";

export const LlamaCppBrowserDownloadSources__files_and_sources = (): string => "Files and download sources";

export const LlamaCppBrowserDownloadSources__request_urls_help = (): string => "These are the file URLs requested by Naidan.";

export const LlamaCppBrowserDownloadSources__revision = (): string => "Revision";

export const LlamaCppBrowserDownloadSources__url_copied = (): string => "URL copied.";

export const LlamaCppBrowserErrorDetails__copied = (): string => "Copied";

export const LlamaCppBrowserErrorDetails__copy_details = (): string => "Copy details";

export const LlamaCppBrowserErrorDetails__copy_failed_select_the_text = (): string => "Could not copy. Select the text to copy it.";

export const LlamaCppBrowserErrorDetails__details = (): string => "Details";
