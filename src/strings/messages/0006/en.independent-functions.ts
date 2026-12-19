export const FeatureFlagsSettings__move_chat_on_send = (): string => 'Move chat on send';

export const FeatureFlagsSettings__moves_active_chat_after_send = (): string => 'Moves the active chat after you send a message.';

export const FeatureFlagsSettings__saves_tool_settings = (): string => 'Saves Global, Chat Group, and Chat tool settings.';

export const FeatureFlagsSettings__shell_disabled_details = (): string => 'Disabled for this browser profile. Enable it to restore Shell in browser to the chat tools menu.';

export const FeatureFlagsSettings__shell_enabled_details = (): string => 'Enabled by default for this browser profile. Disable it to hide Shell in browser from the chat tools menu.';

export const FeatureFlagsSettings__shell_in_browser = (): string => 'Shell in browser';

export const FeatureFlagsSettings__shows_folders_tab = (): string => 'Shows the Folders tab in Settings.';

export const FeatureFlagsSettings__shows_generation_speed_in_chat = (): string => "Shows generation speed beside chat messages.";

export const FeatureFlagsSettings__shows_shell_in_chat_tools = (): string => 'Shows Shell in browser in the chat tools menu.';

export const FeatureFlagsSettings__tool_config_persistence = (): string => 'Tool config persistence';

export const FeatureFlagsSettings__tool_persistence_disabled_details = (): string => 'Saved settings remain active. Global and Chat Group settings are read-only, while new Chat changes last only for the current browser session.';

export const FeatureFlagsSettings__tool_persistence_enabled_details = (): string => 'Global, Chat Group, and Chat overrides are persisted. Disable it to make new Chat changes runtime-only while keeping saved settings active.';

export const FeatureFlagsSettings__use_fake_lm_endpoint = ({ endpointUrl }: { endpointUrl: string }): string => `Use ${endpointUrl} as an OpenAI-compatible or Ollama endpoint.`;

export const FeatureFlagsSettings__uses_bundled_fake_lm = (): string => 'Uses the bundled fake LM for endpoint testing.';

export const FeatureFlagsSettings__view_token_counts_and_measurement_intervals = (): string => "View output token counts and measured intervals. Measurements remain visible until you reload.";

export const FileExplorerBinaryPreview__byte_offset = (): string => "Byte offset";

export const FileExplorerBinaryPreview__byte_range = ({ start, end }: { start: number, end: number }): string => `Bytes ${start.toLocaleString("en")}–${end.toLocaleString("en")}`;

export const FileExplorerBinaryPreview__file_changed = (): string => "The file changed. Reopen it to read more bytes.";

export const FileExplorerBinaryPreview__first_bytes = ({ count }: { count: number }): string => `Showing the first ${count.toLocaleString('en')} bytes`;

export const FileExplorerBinaryPreview__go_to_offset = (): string => "Go";

export const FileExplorerBinaryPreview__show_as_text = (): string => 'Show as text';

export const FileExplorerBinaryPreview__show_more = (): string => "Show more";

export const FileExplorerDelimitedView__could_not_display_as_a_table = (): string => 'Could not display as a table.';

export const FileExplorerDelimitedView__no_complete_rows_to_display = (): string => 'No complete rows to display.';

export const FileExplorerDelimitedView__row_column = ({ row, column }: { row: number; column: number }): string => `Row ${row}, column ${column}`;

export const FileExplorerDelimitedView__save_table_changes = (): string => 'Save table changes';

export const FileExplorerDelimitedView__show_more_rows = (): string => 'Show more rows';

export const FileExplorerDelimitedView__showing_part_of_the_file = (): string => 'Showing part of the file.';

export const FileExplorerFileContent__save_as_utf8 = (): string => 'Save a UTF-8 copy to preserve the original file.';

export const FileExplorerFileContent__use_one_of_these_file_extensions = ({ extensions }: { extensions: string }): string => (
  `Use one of these file extensions (${extensions}).`
);

export const FileExplorerFileView__resize_tree = (): string => 'Resize folder tree';

export const FileExplorerImageView__could_not_load_image = (): string => 'Could not load the image.';

export const FileExplorerImageView__edit_image = (): string => 'Edit Image';

export const FileExplorerImageView__fit_image = (): string => 'Fit image';

export const FileExplorerImageView__zoom_in = (): string => 'Zoom in';

export const FileExplorerImageView__zoom_out = (): string => 'Zoom out';

export const FileExplorerModelView__architecture = (): string => 'Architecture';

export const FileExplorerModelView__copied = (): string => 'Copied';

export const FileExplorerModelView__copy_value = (): string => 'Copy value';

export const FileExplorerModelView__edit_value = (): string => 'Edit value';

export const FileExplorerModelView__failed_to_copy_value = (): string => 'Could not copy the value';

export const FileExplorerModelView__failed_to_prepare_metadata_changes = (): string => 'Could not prepare the metadata changes';

export const FileExplorerModelView__failed_to_read_metadata_value = (): string => 'Could not read the metadata value';

export const FileExplorerModelView__failed_to_read_model = (): string => 'Could not read the model details';

export const FileExplorerModelView__file_offset = (): string => 'File offset';

export const FileExplorerModelView__gguf_version = (): string => 'GGUF version';

export const FileExplorerModelView__metadata = (): string => 'Metadata';

export const FileExplorerModelView__next_page = (): string => 'Next page';

export const FileExplorerModelView__original_shape = (): string => 'Original shape';

export const FileExplorerModelView__original_value = (): string => 'Original value';

export const FileExplorerModelView__overview = (): string => 'Overview';

export const FileExplorerModelView__previous_page = (): string => 'Previous page';

export const FileExplorerModelView__review_and_save = (): string => 'Review and save';

export const FileExplorerModelView__shard = (): string => 'Shard';

export const FileExplorerModelView__tensor_shape = (): string => 'Shape';

export const FileExplorerModelView__tensors = (): string => 'Tensors';

export const FileExplorerModelView__tokenizer = (): string => 'Tokenizer';

export const FileExplorerModelView__value = (): string => 'Value';

export const FileExplorerModelView__value_is_not_set = (): string => 'No value set';

export const FileExplorerNewFileDialog__an_empty_file_with_this_name_exists = (): string => 'An empty file with this name exists in this folder. To retry, choose a different name.';

export const FileExplorerNewFileDialog__paste_one_file_at_a_time = (): string => 'Paste one file at a time.';

export const FileExplorerNewFileDialog__paste_text_or_a_file = (): string => 'Paste text or a file here';

export const FileExplorerNewFileDialog__remove_attachment = (): string => 'Remove attachment';

export const FileExplorerPatchView__change = (): string => 'Change';

export const FileExplorerPatchView__new_line = (): string => 'New line';

export const FileExplorerPatchView__no_newline_at_end_of_file = (): string => 'No newline at end of file';

export const FileExplorerPatchView__old_line = (): string => 'Old line';

export const FileExplorerPatchView__showing_source = (): string => 'Showing the patch source';

export const FileExplorerPreviewPanel__resize_preview = (): string => 'Resize preview';

export const FileExplorerPreviewPanel__showing_the_beginning_of_this_file = (): string => "Showing the beginning of this file.";

export const FileExplorerTextWrapButton__wrap_text = (): string => 'Wrap text';

export const GenerationSpeed__always_show_token_count_and_interval = (): string => "Always show output tokens and measured interval";

export const GenerationSpeed__could_not_save_display_settings = (): string => "Could not save the display settings. Try again.";

export const GenerationSpeed__enable_again_in_developer_settings = (): string => "You can turn this back on in Settings > Developer > Experimental Features.";

export const GenerationSpeed__generation_details = (): string => "Generation details";

export const GenerationSpeed__generation_number = ({ n }: { n: number }): string => `Generation ${n}`;

export const GenerationSpeed__input_tokens = (): string => "Input tokens";

export const GenerationSpeed__llama_cpp_server_timings = (): string => "Live timings for llama.cpp server";

export const GenerationSpeed__llama_cpp_server_timings_help = (): string => "Global setting, applied from the next response while generation speed is enabled. Auto-detection checks /props; when unavailable, the usual measurement is used.";

export const GenerationSpeed__llama_cpp_server_timings_mode = ({ mode }: { mode: 'auto' | 'enabled' | 'disabled' }): string => {
  switch (mode) {
  case 'auto': return "Auto-detect";
  case 'enabled': return "Always request";
  case 'disabled': return "Do not request";
  default: {
    const exhaustive: never = mode;
    throw new Error(`Unhandled timings mode: ${exhaustive}`);
  }
  }
};

export const GenerationSpeed__llama_cpp_server_timings_warning = (): string => "Always request sends timings_per_token to every OpenAI-compatible connection used for chat. Unsupported servers may reject generation.";

export const GenerationSpeed__measured_interval = ({ value }: { value: string }): string => `Measured ${value} s`;

export const GenerationSpeed__measured_units = ({ unit }: { unit: 'tokens' | 'characters' }): string => ({ tokens: "Measured tokens", characters: "Received characters" }[unit]);

export const GenerationSpeed__measurement_description = ({ measurement }: { measurement: 'ollama_eval' | 'llama_cpp_predicted' | 'worker_sample_interval' | 'client_request' | 'received_text' }): string => ({
  ollama_eval: "Ollama-reported output count and generation time. Tool execution and input processing are excluded.",
  llama_cpp_predicted: "llama.cpp server generation timings. Tool execution and input processing are excluded.",
  worker_sample_interval: "Worker token-sample intervals, excluding the first token and end-of-generation tokens. Includes runtime and delivery overhead; not just native compute time.",
  client_request: "Approximate end-to-end token rate from reported usage and request time. Includes waiting, input processing, network and client overhead; not decode speed.",
  received_text: "Approximate received-text rate in Unicode code points, including reasoning and streamed tool arguments when available. Includes network and client delays; not token speed.",
}[measurement]);

export const GenerationSpeed__measurement_interval = (): string => "Measured interval";

export const GenerationSpeed__not_measured = (): string => "Not measured";

export const GenerationSpeed__output_token_count = ({ value }: { value: string }): string => `Output ${value} tok`;

export const GenerationSpeed__output_tokens = (): string => "Output tokens";

export const GenerationSpeed__rate = ({ value, unit, approximate }: { value: string, unit: 'tokens' | 'characters', approximate: boolean }): string => `${approximate ? '≈' : ''}${value} ${{ tokens: 'tok/s', characters: "chars/s" }[unit]}`;

export const GenerationSpeed__scope = ({ scope, live, nCalls }: { scope: 'current' | 'turn' | 'last' | 'last_sample', live: boolean, nCalls: number }): string  => {
  if (live) {
    return "Measuring · Current generation";
  }
  switch (scope) {
  case 'last_sample': return "Complete · Last measured sample";
  case 'turn': return "Complete · Combined model calls";
  case 'current': case 'last': return nCalls === 1 ? "Complete · Generation" : "Complete · Last model call";
  default: {
    const exhaustive: never = scope;
    throw new Error(`Unhandled scope: ${exhaustive}`);
  }
  }
};

export const GenerationSpeed__seconds = ({ value }: { value: string }): string => `${value} s`;

export const GenerationSpeed__show_generation_speed = (): string => "Show generation speed";

export const GenerationSpeed__speed = (): string => "Speed";

export const GenerationSpeed__token_count_and_measurement_interval = (): string => "Token count and measured interval";

export const GlobalSearchModal__all = (): string => 'all';

export const GlobalSearchModal__alt_branch = (): string => 'ALT BRANCH';

export const GlobalSearchModal__assistant = (): string => 'assistant';

export const GlobalSearchModal__chat = (): string => 'Chat';

export const GlobalSearchModal__chat_count = ({ count }: { count: number }): string => `${count} chats`;

export const GlobalSearchModal__chats_found = ({ count }: { count: number }): string => `${count} CHATS FOUND`;

export const GlobalSearchModal__clear_all_filters = (): string => 'Clear All Filters';

export const GlobalSearchModal__context = (): string => 'CONTEXT';

export const GlobalSearchModal__current_thread = (): string => 'current thread';

export const GlobalSearchModal__filter_by_group = (): string => 'Filter by Group';

export const GlobalSearchModal__filtered_chat = (): string => 'Filtered Chat';

export const GlobalSearchModal__full = (): string => 'FULL';

export const GlobalSearchModal__groups = (): string => 'Groups';

export const GlobalSearchModal__navigate = (): string => 'NAVIGATE';

export const GlobalSearchModal__no_groups_available = (): string => 'No groups available';

export const GlobalSearchModal__no_results_for = ({ query }: { query: string }): string => `No results found for "${query}"`;

export const GlobalSearchModal__off = (): string => 'off';

export const GlobalSearchModal__on = (): string => 'on';

export const GlobalSearchModal__peek = (): string => 'peek';

export const GlobalSearchModal__preview = (): string => 'PREVIEW';

export const GlobalSearchModal__role = (): string => 'Role';

export const GlobalSearchModal__scanning_content = (): string => 'SCANNING CONTENT...';

export const GlobalSearchModal__search = (): string => 'Search';

export const GlobalSearchModal__search_chats_and_messages = (): string => 'Search chats and messages...';

export const GlobalSearchModal__select = (): string => 'SELECT';

export const GlobalSearchModal__title_only = (): string => 'title only';

export const GlobalSearchModal__total_matches = ({ count }: { count: number }): string => `${count} TOTAL MATCHES`;

export const GlobalSearchModal__type_to_search = (): string => 'Type to search...';

export const GlobalSearchModal__user = (): string => 'user';

export const GlobalToolsSettings__global_settings = (): string => 'Global Settings';

export const GlobalToolsSettings__tool_defaults_can_be_overridden = (): string => 'Set the defaults for every chat. Chat groups and individual chats can override each tool independently.';

export const GlobalToolsSettings__tool_settings_may_reset_after_updates = (): string => 'Tool settings are experimental and may reset to defaults after a Naidan update.';

export const GlobalToolsSettings__tools = (): string => 'Tools';

export const HistoryManipulationModal__add_first_message = (): string => 'Add First Message';

export const HistoryManipulationModal__add_message_after = (): string => 'Add Message After';

export const HistoryManipulationModal__append_message = (): string => 'Append Message';

export const HistoryManipulationModal__apply_changes = (): string => 'Apply Changes';

export const HistoryManipulationModal__applying_changes_creates_a = (): string => 'Applying changes creates a';

export const HistoryManipulationModal__attach_media = (): string => 'Attach media';

export const HistoryManipulationModal__branch_saved_retry_system_prompt = (): string => "The branch was saved. Try applying the system prompt again.";

export const HistoryManipulationModal__chat_changed_your_edits_are_kept = (): string => 'The chat changed or is still being updated, so these edits could not be saved. Your edits remain here. Copy anything you need before closing and reopening the editor.';

export const HistoryManipulationModal__chat_system_prompt = (): string => 'Chat System Prompt';

export const HistoryManipulationModal__copy_message = (): string => 'Copy Message';

export const HistoryManipulationModal__discard = (): string => 'Discard';

export const HistoryManipulationModal__enter_system_prompt_content = (): string => 'Enter system prompt content...';

export const HistoryManipulationModal__forge_empty_history = (): string => 'Forge empty history';

export const HistoryManipulationModal__from_the_root_the_original_conversation_remains_preserved = (): string => 'from the root. The original conversation remains preserved.';

export const HistoryManipulationModal__inherited = (): string => 'Inherited';

export const HistoryManipulationModal__manipulate_full_chat_history_a_new_branch_will_be_created = (): string => 'Manipulate full chat history. A new branch will be created.';

export const HistoryManipulationModal__message_list = (): string => 'Message List';

export const HistoryManipulationModal__new_branch = (): string => 'new branch';

export const HistoryManipulationModal__no_system_prompt_inherited = (): string => 'No system prompt inherited.';

export const HistoryManipulationModal__parent_prompt_cleared = (): string => 'Parent Prompt Cleared';

export const HistoryManipulationModal__remove_message = (): string => 'Remove Message';

export const HistoryManipulationModal__retry_system_prompt = (): string => "Retry system prompt";

export const HistoryManipulationModal__super_edit = (): string => 'Super Edit';

export const HistoryManipulationModal__switch_role = (): string => 'Switch Role';

export const HistoryManipulationModal__system_prompt_changes_apply_to_all_branches = (): string => "System prompt changes apply to all branches of this chat.";

export const HistoryManipulationModal__system_prompt_resolution = (): string => 'System Prompt Resolution';

export const HistoryManipulationModal__this_chat_will_not_use_any_system_instructions = (): string => 'This chat will not use any system instructions.';

export const HistoryManipulationModal__thoughts = (): string => 'Thoughts';

export const HistoryManipulationModal__type_message_content = (): string => 'Type message content...';

export const HomeWelcome__chat_groups = (): string => "Chat groups";

export const HomeWelcome__conversations_are_stored_on_this_device = (): string => "Conversations are stored on this device.";

export const HomeWelcome__conversations_in_memory_are_cleared_on_reload = (): string => "Conversations are stored in memory and cleared when you reload this page.";

export const HomeWelcome__could_not_create_chat_try_again = (): string => "Could not create the chat. Please try again.";

export const HomeWelcome__could_not_open_chat_try_again = (): string => "Could not open the chat. Please try again.";

export const HomeWelcome__extract_zip_and_open_index_html_in_your_browser = (): string => "Extract the ZIP and open index.html directly in your browser (file://).";

export const HomeWelcome__how_to_open_the_portable_html_edition = (): string => "How to open the portable HTML edition";

export const HomeWelcome__most_recently_updated = (): string => "Recently updated";

export const HomeWelcome__no_http_server_setup_required = (): string => "No HTTP server setup required.";

export const HomeWelcome__recent_chats = (): string => "Recent chats";

export const HomeWelcome__start_a_new_chat = (): string => "Start a new chat";

export const HttpHeadersEditor__add_header = (): string => "Add header";

export const HttpHeadersEditor__http_headers = (): string => "HTTP headers";

export const HttpHeadersEditor__name = (): string => "Name";

export const HttpHeadersEditor__remove_header = (): string => "Remove header";

export const HttpHeadersEditor__value = (): string => "Value";

export const HuggingFaceDownloadFailureHint__hints_for_resolving_this_error = (): string => 'Hints for resolving this error';

export const ImageBenchmarkResult__generated_image = (): string => 'Generated image';

export const ImageBenchmarkResult__image_memory_limit_reached = (): string => 'The image was not retained because the batch image memory limit was reached.';

export const ImageBenchmarkResult__image_not_retained = (): string => 'The final image was not retained for this run.';

export const ImageBenchmarkResult__no_image = (): string => 'No final image is available for this run.';

export const ImageCompositionFields__model_configuration_slot = (): string => "Model configuration slot";

export const ImageCompositionFields__shared = (): string => "Shared";

export const ImageCompositionModeSelect__input_mode = (): string => "Input mode";

export const ImageConjuringLoader__generating_image = (): string => 'Generating image...';

export const ImageConjuringLoader__generating_images = (): string => 'Generating images...';

export const ImageConjuringLoader__image_count = ({ current, total }: { current: number; total: number }): string => `Image ${current} / ${total}`;

export const ImageConjuringLoader__steps = (): string => 'steps';

export const ImageDownloadButton__download_image = (): string => 'Download image';

export const ImageDownloadButton__embed_prompt_seed_etc = (): string => 'Embed prompt, seed, etc.';

export const ImageDownloadButton__more_options = (): string => 'More options';

export const ImageDownloadButton__not_supported_for_this_format = (): string => 'Not supported for this format';

export const ImageDownloadButton__with_metadata = (): string => 'With Metadata';

export const ImageDownloadMenu__download = (): string => "Download";

export const ImageDownloadMenu__download_options = (): string => "Download options";

export const ImageDownloadMenu__downloaded_copy_only = (): string => "Applies to the downloaded copy. Saved images stay unchanged.";

export const ImageDownloadMenu__image_format = (): string => "Image format";

export const ImageDownloadMenu__include_generation_settings = (): string => "Embed generation settings";

export const ImageEditor__apply_resize = (): string => 'Apply Resize';

export const ImageEditor__black = (): string => 'Black';

export const ImageEditor__close = (): string => 'Close';

export const ImageEditor__close_and_discard_unsaved_changes = (): string => 'You have unsaved changes. Are you sure you want to close and discard them?';

export const ImageEditor__crop = (): string => 'Crop';

export const ImageEditor__crop_to_selection = (): string => 'Crop to selection';
