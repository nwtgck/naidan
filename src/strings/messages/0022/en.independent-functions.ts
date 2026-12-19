export const translation__detect_language = (): string => "Detect language";

export const translation__easy_japanese = (): string => "Easy Japanese";

export const translation__enter_source_text = (): string => "Enter text to translate";

export const translation__find_translation_models = (): string => "Find translation models";

export const translation__glossary = (): string => "Glossary";

export const translation__japanese_style = (): string => "Japanese style";

export const translation__model_selection_help = (): string => "Select “Use for translation” after adding a model. This does not change the default chat model.";

export const translation__model_unreadable = (): string => "Could not read the model. Check that its files are still available.";

export const translation__models_on_your_device = (): string => 'Models on your device';

export const translation__no_matching_languages = (): string => 'No matching languages';

export const translation__plain_style = (): string => "Plain";

export const translation__polite_style = (): string => "Polite";

export const translation__preferences_not_saved = (): string => "Could not save preferences. Your previous selection is unchanged. Try selecting again.";

export const translation__preparing_model = (): string => "Preparing model…";

export const translation__previous_translation = (): string => 'Previous translation';

export const translation__privacy_notice = (): string => "Only the model and languages are saved. Source text, translations and additional options are not saved.";

export const translation__processing_source = (): string => "Processing source text…";

export const translation__reference_context = (): string => "Reference context";

export const translation__remove_term = (): string => "Remove term";

export const translation__reserved_tokens_not_allowed = (): string => "The source text, context and glossary must not contain reserved tokens beginning with <|plamo:.";

export const translation__runtime_busy = (): string => "Another task is using the model runtime.";

export const translation__runtime_unavailable = (): string => "This environment cannot run the selected runtime. Check translation model settings.";

export const translation__search_languages = (): string => 'Search languages';

export const translation__selected_model = (): string => "Selected";

export const translation__source_language = (): string => "Source language";

export const translation__source_term = (): string => "Source term";

export const translation__source_text = (): string => "Source text";

export const translation__source_too_long = (): string => "The input and output exceed the model context. Split the source text or adjust the context limit in model settings.";

export const translation__stop = (): string => "Stop";

export const translation__stopping = (): string => "Stopping…";

export const translation__supported_models_help = (): string => "PLaMo 3 Translate is supported. The embedded translation template is checked when you select a model. Other saved models remain available in the shared library.";

export const translation__swap_languages = (): string => "Swap languages (requires an explicit source language)";

export const translation__target_language = (): string => "Target language";

export const translation__translate = (): string => "Translate";

export const translation__translated_term = (): string => "Translated term";

export const translation__translated_text = (): string => "Translation";

export const translation__translating = (): string => "Translating…";

export const translation__translation = (): string => "Translation";

export const translation__translation_appears_here = (): string => "The translation will appear here";

export const translation__translation_complete = (): string => "Translation complete";

export const translation__translation_failed = (): string => "Translation failed. Check the model and runtime settings, then retry.";

export const translation__translation_options = (): string => "Translation options";

export const translation__translation_stopped = (): string => "Stopped. Any displayed translation is incomplete.";

export const translation__translation_truncated = (): string => "The output limit was reached. Split the source text and translate again.";

export const translation__unexpected_model_output = (): string => "The model returned an unsupported response instead of a translation.";

export const translation__unsupported_model = (): string => "This model does not have a supported translation template. Select a PLaMo 3 Translate GGUF model.";

export const translation__use_for_translation = (): string => "Use for translation";

export const translation__waiting_for_translation = (): string => "Waiting for the first translated text…";

export const useAppEntry__could_not_open_model_browser = () => "Could not open the model browser.";

export const useAudioTranscriptionPreferences__could_not_save_auto_copy = (): string => 'Could not save the automatic copy setting. Try again.';

export const useAudioTranscriptionPreferences__could_not_save_microphone_segment_length = (): string => "Could not save the microphone segment length.";

export const useAudioTranscriptionPreferences__could_not_save_model_auto_load = (): string => "Could not save the automatic model loading setting.";

export const useAudioTranscriptionPreferences__could_not_save_model_selection = (): string => "Could not save the selected transcription model.";

export const useAudioTranscriptionPreferences__could_not_save_recognition_language = (): string => "Could not save the audio language.";

export const useBinaryActions__delete_binary_object = (): string => 'Delete Binary Object?';

export const useBinaryActions__delete_binary_object_warning = ({ name }: { name: string }): string => (
  `Are you sure you want to delete "${name}"? This action cannot be undone. Any chat messages referencing this file will show it as missing.`
);

export const useBinaryActions__delete_permanently = (): string => 'Delete Permanently';

export const useChatLifecycle__chat_was_deleted = ({ chatTitle }: {
  readonly chatTitle:
    | { readonly type: 'titled', readonly value: string }
    | { readonly type: 'untitled' },
}): string => {
  switch (chatTitle.type) {
  case 'titled':
    return `Chat "${chatTitle.value}" deleted`;
  case 'untitled':
    return 'Chat "Untitled" deleted';
  default: {
    const _ex: never = chatTitle;
    return _ex;
  }
  }
};

export const useChatLifecycle__undo = (): string => 'Undo';

export const useChatOrganization__copy_of_chat_group = ({ groupName }: { groupName: string }): string => `Copy of ${groupName}`;

export const useImageGeneration__failed_to_generate_image = (): string => 'Failed to generate image.';

export const useImageGeneration__failed_to_reencode_image = ({ format }: { format: string }): string => `Failed to re-encode image to ${format}, falling back to original`;

export const useImageGeneration__no_suitable_image_generation_model_found = (): string => 'No suitable image generation model found (starting with x/z-image-turbo:)';

export const useLocalModelStart__could_not_save_the_default_model_your_chat_is_ready = (): string => 'Could not save the default model. Your chat is ready.';

export const usePrompt__prompt = (): string => 'Prompt';

export const useSettings__data_successfully_imported_from_url = (): string => 'Data successfully imported from URL.';

export const useSettings__failed_to_fetch_models_for_settings = (): string => 'Failed to fetch models for settings';

export const useSettings__failed_to_import_data_from_url = (): string => 'Failed to import data from URL.';

export const useSettings__invalid_storage_type_falling_back_to_default_detection = (): string => 'Invalid storage type found in localStorage. Falling back to default detection.';

export const useSettings__ok = (): string => 'OK';

export const useSettings__request_to_use_storage_type_was_ignored = ({ savedStorageType, requestedStorageType }: { savedStorageType: string; requestedStorageType: string }): string => (
  `Storage type is already set to "${savedStorageType}". The request to use "${requestedStorageType}" via query parameter was ignored.`
);

export const useSettings__storage_already_initialized = (): string => 'Storage Already Initialized';

export const useSettings__storage_type_is_already_set_and_requested_type_was_ignored = ({ savedStorageType, requestedStorageType }: { savedStorageType: string; requestedStorageType: string }): string => (
  `Storage type is already set to "${savedStorageType}". The requested type "${requestedStorageType}" via query parameter was ignored.`
);

export const volumes__access_mode = (): string => 'Access Mode';

export const volumes__active_count = ({ count }: { count: number }): string => `${count} active`;

export const volumes__add_folder = (): string => 'Add Folder';

export const volumes__add_folder_requires_chromium = (): string => 'Add Folder requires a Chromium-based browser';

export const volumes__add_or_copy_folder_into_browser_storage = (): string => 'Add a folder or copy one into browser storage.';

export const volumes__ai_can_read_and_modify_files = (): string => 'AI can read and modify files';

export const volumes__ai_can_read_not_write = (): string => 'AI can read files, not write';

export const volumes__cancel = (): string => 'Cancel';

export const volumes__change_access_later = (): string => 'You can change this later in folder settings.';

export const volumes__choose_access_level = (): string => 'Choose access level';

export const volumes__chromium_browser_over_https = (): string => 'Chrome, Edge, Brave, Opera, Vivaldi, or Arc — over HTTPS.';

export const volumes__configure = (): string => 'Configure';

export const volumes__copied = (): string => 'Copied';

export const volumes__copied_folder = (): string => 'Copied Folder';

export const volumes__copy_does_not_change_disk_files = (): string => 'A copy is made — your files on disk stay exactly as they are.';

export const volumes__copy_folder = (): string => 'Copy Folder';

export const volumes__copy_is_stored_in_browser_opfs = (): string => (
  "The copy is stored in your browser's origin-isolated private storage (OPFS), persists between sessions, and works offline."
);

export const volumes__copy_single_file_instead = (): string => 'Copy a single file instead';

export const volumes__copying_file_to_browser = (): string => 'Copying file to browser...';

export const volumes__copying_folder_to_browser = (): string => 'Copying folder to browser...';

export const volumes__delete = (): string => 'Delete';

export const volumes__delete_folder = (): string => 'Delete Folder';

export const volumes__delete_folder_warning = ({ name }: { name: string }): string => (
  `Are you sure you want to delete "${name}"? This will permanently delete all copied data from the browser.`
);

export const volumes__drop_to_copy_to_browser = (): string => 'Drop to copy to browser';

export const volumes__failed_to_add_folder = (): string => 'Failed to add folder';

export const volumes__failed_to_add_folder_with_error = ({ errorMessage }: { errorMessage: string }): string => `Failed to add folder: ${errorMessage}`;

export const volumes__failed_to_copy = ({ errorMessage }: { errorMessage: string }): string => `Failed to copy: ${errorMessage}`;

export const volumes__failed_to_copy_file = ({ errorMessage }: { errorMessage: string }): string => `Failed to copy file: ${errorMessage}`;

export const volumes__failed_to_copy_folder = ({ errorMessage }: { errorMessage: string }): string => `Failed to copy folder: ${errorMessage}`;

export const volumes__failed_to_delete_folder = (): string => 'Failed to delete folder';

export const volumes__failed_to_load_folders = (): string => 'Failed to load folders';

export const volumes__failed_to_remove_folder = (): string => 'Failed to remove folder';

export const volumes__failed_to_rename_folder = (): string => 'Failed to rename folder';

export const volumes__failed_to_update_path_settings = (): string => 'Failed to update path settings';

export const volumes__file_copied_to_your_folders = ({ name }: { name: string }): string => `"${name}" copied to your folders`;

export const volumes__file_progress = ({ processed, total }: { processed: number; total: number }): string => `${processed} / ${total} files`;

export const volumes__folder_added_to_your_folders = ({ name }: { name: string }): string => `"${name}" added to your folders`;

export const volumes__folder_deleted = (): string => 'Folder deleted';

export const volumes__folder_is_no_longer_in_use = ({ name }: { name: string }): string => `"${name}" is no longer in use`;

export const volumes__folder_is_now_in_use = ({ name }: { name: string }): string => `"${name}" is now in use`;

export const volumes__folder_or_file = (): string => 'Folder or file';

export const volumes__folder_removed = (): string => 'Folder removed';

export const volumes__folders = (): string => 'Folders';

export const volumes__give_ai_access_to_files_in_your_folders = (): string => 'Give the AI access to files in your folders';

export const volumes__imported_folder = (): string => 'Imported Folder';

export const volumes__in_use = (): string => 'In Use';

export const volumes__in_use_globally = (): string => 'In Use Globally';

export const volumes__linked = (): string => 'Linked';

export const volumes__linked_folder = (): string => 'Linked Folder';

export const volumes__linking_external_folders_not_supported = (): string => 'Linking external folders is not supported in this browser.';

export const volumes__more_actions = (): string => 'More actions';

export const volumes__mount_path_already_in_use = (): string => 'Mount path already in use';

export const volumes__name_cannot_be_empty = (): string => 'Name cannot be empty';

export const volumes__no_folders_configured = (): string => 'No folders configured';

export const volumes__not_in_use = (): string => 'Not in Use';

export const volumes__not_in_use_globally = (): string => 'Not in Use Globally';

export const volumes__not_supported_in_browser_or_context = (): string => 'Not supported in this browser or context.';

export const volumes__opfs_not_supported = (): string => 'OPFS is not supported in this browser.';

export const volumes__original_folder_is_never_touched = (): string => 'Your original folder is never touched';

export const volumes__path = (): string => 'Path';

export const volumes__path_settings_updated = (): string => 'Path settings updated';

export const volumes__permission_denied_folder_may_not_be_accessible = (): string => 'Permission denied. The folder may not be accessible.';

export const volumes__read_only = (): string => 'Read Only';

export const volumes__read_write = (): string => 'Read/Write';

export const volumes__remove = (): string => 'Remove';

export const volumes__remove_folder = (): string => 'Remove Folder';

export const volumes__remove_folder_warning = ({ name }: { name: string }): string => (
  `Are you sure you want to remove "${name}"? This will stop using it. Your original files will not be affected.`
);

export const volumes__rename = (): string => 'Rename';

export const volumes__save = (): string => 'Save';

export const volumes__save_changes = (): string => 'Save Changes';

export const volumes__stop_using = (): string => 'Stop using';

export const volumes__use = (): string => 'Use';

export const volumes__what_is_copy_folder = (): string => 'What is Copy Folder?';

export const volumes__why_add_folder_disabled = (): string => 'Why is Add Folder disabled?';

export const weshTerminal__cancel = (): string => 'Cancel';

export const weshTerminal__close_session = (): string => 'Close Session';

export const weshTerminal__close_session_aria = (): string => 'Close session';

export const weshTerminal__close_session_question = (): string => 'Close Session?';

export const weshTerminal__close_terminal = (): string => 'Close terminal';

export const weshTerminal__debug_terminal = (): string => 'Debug Terminal';

export const weshTerminal__initializing_worker = (): string => 'Initializing worker…';

export const weshTerminal__new = (): string => 'New';

export const weshTerminal__no_sessions_press_new_to_start_a_worker_backed_shell = (): string => 'No sessions. Press "New" to start a worker-backed shell.';

export const weshTerminal__session = ({ sessionNumber }: { sessionNumber: number }): string => `Session ${sessionNumber}`;

export const weshTerminal__this_will_dispose_the_worker_and_lose_the_session_history_continue = (): string => 'This will dispose the worker and lose the session history. Continue?';

export const weshTerminal__wesh_terminal = (): string => 'Wesh Terminal';

export const workflow__add_field = (): string => "Add field";

export const workflow__add_item = (): string => "Add item";

export const workflow__add_message = (): string => "Add message";

export const workflow__add_numbers = (): string => 'Add (+)';

export const workflow__add_reference_image = (): string => "Add reference image";

export const workflow__add_step = (): string => "Add step";

export const workflow__add_text_part = (): string => "Add text";

export const workflow__all_conditions = (): string => 'All conditions are true';

export const workflow__allow = (): string => "Allow for this run";

export const workflow__any_condition = (): string => 'Any condition is true';

export const workflow__append_messages = (): string => "Append messages before generation";

export const workflow__apply = (): string => "Apply";

export const workflow__apply_image_model_selection = (): string => "Apply this model selection";

export const workflow__arithmetic = (): string => 'Calculate a number';

export const workflow__array = (): string => "List";

export const workflow__at_least = (): string => 'At least (≥)';

export const workflow__at_most = (): string => 'At most (≤)';

export const workflow__audio_connection_permission = (): string => "Allow local audio generation?";

export const workflow__audio_generation_limit = (): string => "When audio reaches a generation limit";

export const workflow__audio_outputs_help = (): string => "Outputs: audio (WAV file), metadata (actual format and finish reason), and complete (whether generation finished normally). Stopping the workflow always discards the current unfinished audio.";

export const workflow__audio_reference_help = (): string => "Connect a binary output from Read file or an earlier audio step. Reference audio must be no larger than 16 MiB and no longer than 30 seconds; it is not trimmed automatically.";

export const workflow__back_to_chats = (): string => "Back to chats";

export const workflow__back_to_editor = (): string => "Back to editor";

export const workflow__backup_contains_content = (): string => "Full exports contain entered content, connection settings, and possible credentials. Share only after inspecting them.";

export const workflow__body = (): string => "Steps to repeat";

export const workflow__boolean = (): string => "True or false";

export const workflow__call_tool = (): string => "Call tool";

export const workflow__cancel = (): string => "Cancel";

export const workflow__cancelled = (): string => "Stopped";

export const workflow__choices_help = (): string => "Provide 2–10 distinct, single-line text choices. The selected text becomes the output.";

export const workflow__choose_value = (): string => "Choose a value";

export const workflow__clear_results = (): string => "Close results";

export const workflow__close_result = (): string => "Close result";

export const workflow__collect_results = (): string => "Collect each result";

export const workflow__compare_numbers = (): string => 'Compare numbers';

export const workflow__completed = (): string => "Completed";

export const workflow__compose_json = (): string => "Compose JSON";

export const workflow__condition = (): string => "Condition";

export const workflow__confirm_clear = (): string => "Close the current result view? Saved run history and files already written to folders will remain. Temporary files follow their normal lifetime.";

export const workflow__confirm_delete = (): string => "Delete this saved definition? Generated files will not be deleted.";

export const workflow__confirm_discard = (): string => "Discard unapplied JSON or unsaved changes?";
