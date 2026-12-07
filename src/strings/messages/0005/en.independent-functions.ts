export const DeveloperCspDiagnostics__none = (): string => 'None';

export const DeveloperCspDiagnostics__observed_headers = (): string => 'HTTP headers from this host';

export const DeveloperCspDiagnostics__only_for_development_never_for_security = (): string => 'Only for testing Naidan during development. This does not improve security and must never be used for security purposes.';

export const DeveloperCspDiagnostics__only_meta_added_through_naidan_is_listed = (): string => 'This records meta CSP actually added to the page through the Naidan API. Meta added manually in developer tools is outside its scope.';

export const DeveloperCspDiagnostics__only_part_of_the_policy_was_added = (): string => 'Only part of the policy was added. Reload before trying again.';

export const DeveloperCspDiagnostics__original_value_length = (): string => 'Original value length:';

export const DeveloperCspDiagnostics__parse_result = (): string => 'Parse result';

export const DeveloperCspDiagnostics__policy_could_not_be_observed = (): string => 'The policy could not be observed. Ordinary UI hints are omitted.';

export const DeveloperCspDiagnostics__policy_has_not_been_fetched = (): string => 'The policy has not been fetched.';

export const DeveloperCspDiagnostics__privacy_fetch_additions_confirmed = (): string => 'Additions confirmed';

export const DeveloperCspDiagnostics__privacy_fetch_confirmation_pending = (): string => 'Awaiting confirmation';

export const DeveloperCspDiagnostics__privacy_fetch_confirmation_pending_description = (): string => 'The addition result is not yet confirmed. Sending the policies alone does not confirm their addition.';

export const DeveloperCspDiagnostics__privacy_fetch_confirmation_unavailable = (): string => 'Confirmation unavailable';

export const DeveloperCspDiagnostics__privacy_fetch_confirmation_unavailable_description = (): string => 'Only the prefix shown here is confirmed. The state of later additions could not be confirmed.';

export const DeveloperCspDiagnostics__privacy_fetch_confirmed_meta_prefix = ({ confirmed, requested }: { confirmed: number, requested: number }): string => `Confirmed meta prefix: ${confirmed} of ${requested}.`;

export const DeveloperCspDiagnostics__privacy_fetch_meta_application = (): string => 'Meta additions to privacy-fetch';

export const DeveloperCspDiagnostics__privacy_fetch_meta_confirmation_limits = (): string => 'This confirms meta additions only. It does not reproduce restrictions before initial document loading, separate Workers, or directives unsupported in meta.';

export const DeveloperCspDiagnostics__privacy_fetch_not_ready = (): string => 'Not ready';

export const DeveloperCspDiagnostics__privacy_fetch_not_ready_description = (): string => 'The document has not been created or is still preparing. Changing this setting does not create it.';

export const DeveloperCspDiagnostics__report_only_does_not_block = (): string => 'Report-only policies do not block connections.';

export const DeveloperCspDiagnostics__save_and_add_meta_csp = (): string => 'Save and add meta CSP';

export const DeveloperCspDiagnostics__saved_development_meta_csp_value = (): string => 'Saved development meta CSP';

export const DeveloperCspDiagnostics__saved_meta_csp_display_is_truncated = (): string => 'The saved value is long; only the first 65,536 characters are shown.';

export const DeveloperCspDiagnostics__saved_meta_is_added_now_and_on_future_loads = (): string => 'Saving adds meta CSP to this page and applies the latest saved value on future page loads.';

export const DeveloperCspDiagnostics__saving_meta_csp = (): string => 'Saving…';

export const DeveloperCspDiagnostics__setting_saved = (): string => 'Setting saved.';

export const DeveloperOpenStateLinks__choose_data_to_omit = (): string => 'Choose which data should be omitted from the generated URL.';

export const DeveloperOpenStateLinks__copied_url_for_host = ({ host }: { host: string }): string => `Copied URL for ${host}`;

export const DeveloperOpenStateLinks__copy_url_for_host = ({ host }: { host: string }): string => `Copy URL for ${host}`;

export const DeveloperOpenStateLinks__curated = (): string => 'Curated';

export const DeveloperOpenStateLinks__develop_branch = (): string => 'develop branch';

export const DeveloperOpenStateLinks__exclude_attachments = (): string => 'Exclude Attachments';

export const DeveloperOpenStateLinks__exclude_chat_history = (): string => 'Exclude Chat History';

export const DeveloperOpenStateLinks__exclude_chats = (): string => 'Exclude Chats';

export const DeveloperOpenStateLinks__excluded_data = (): string => 'Excluded data';

export const DeveloperOpenStateLinks__failed_to_copy_state_url = ({ errorMessage }: { errorMessage: string }): string => `Failed to copy current state URL: ${errorMessage}`;

export const DeveloperOpenStateLinks__failed_to_open_state_url = ({ errorMessage }: { errorMessage: string }): string => `Failed to open current state URL: ${errorMessage}`;

export const DeveloperOpenStateLinks__local_only = (): string => 'Local only';

export const DeveloperOpenStateLinks__open_current_state = (): string => 'Open Current State';

export const DeveloperOpenStateLinks__open_host = ({ host }: { host: string }): string => `Open ${host}`;

export const DeveloperOpenStateLinks__open_state_description = (): string => 'Open this storage state in another deployment using the same URL import format as Share via URL.';

export const DeveloperOpenStateLinks__production = (): string => 'Production';

export const DeveloperOpenStateLinks__standard = (): string => 'Standard';

export const DeveloperOpenStateLinks__state_contents = (): string => 'State contents';

export const DeveloperTab__clear_all = (): string => 'Clear All';

export const DeveloperTab__clear_all_cache_storage = (): string => 'Clear All Cache Storage';

export const DeveloperTab__clear_cache_storage_warning = (): string => "Are you sure you want to delete all entries in the browser's Cache Storage API? This will force the application to redownload all assets on the next reload.";

export const DeveloperTab__confirm_data_reset = (): string => 'Confirm Data Reset';

export const DeveloperTab__could_not_save_offline_files = (): string => "Could not save offline files. Update the app or try again when online.";

export const DeveloperTab__create_long_sample_chat = (): string => 'Create Long Sample Chat';

export const DeveloperTab__create_sample_chat = (): string => 'Create Sample Chat';

export const DeveloperTab__danger_zone = (): string => 'Danger Zone';

export const DeveloperTab__debug_and_testing = (): string => 'Debug & Testing';

export const DeveloperTab__deletes_cache_storage_entries = (): string => "Deletes all entries in the browser's Cache Storage API";

export const DeveloperTab__developer_tools = (): string => 'Developer Tools';

export const DeveloperTab__execute_reset = (): string => 'Execute Reset';

export const DeveloperTab__experimental_features = (): string => 'Experimental Features';

export const DeveloperTab__offline_files_saved = (): string => "Offline files saved";

export const DeveloperTab__perform_window_reload = (): string => 'Perform a simple window reload';

export const DeveloperTab__reload_application = (): string => 'Reload Application';

export const DeveloperTab__reset = (): string => 'Reset';

export const DeveloperTab__reset_all_app_data_warning = (): string => 'Are you sure you want to reset all app data? This will delete all chats, chat groups, and settings for the current storage location.';

export const DeveloperTab__reset_all_application_data = (): string => 'Reset All Application Data';

export const DeveloperTab__reset_data_provider_warning = ({ storageType }: { storageType: string }): string => `This action cannot be undone. It will permanently delete all chat history, chat groups, and settings stored in the ${storageType} provider.`;

export const DeveloperTab__sample_conversations_description = (): string => 'Adds sample conversations for rendering checks and long-thread navigation testing.';

export const DeveloperTab__save_remaining_app_files_for_offline_use = (): string => "Save remaining app files for offline use";

export const DeveloperTab__saving_offline_files = (): string => "Saving offline files…";

export const DeveloperTab__simulate_pwa_update = (): string => 'Simulate PWA Update';

export const DeveloperTab__toggle_update_notification = (): string => 'Toggle update notification for testing';

export const DeveloperToolsPanel__audio_response_investigation = (): string => "Audio response investigation";

export const DeveloperToolsPanel__check_the_standalone_runtime = (): string => "Check how the standalone version runs.";

export const DeveloperToolsPanel__check_transformers_model_compatibility = (): string => "Inspect model compatibility without downloading full models.";

export const DeveloperToolsPanel__compare_audio_responses = (): string => "Compare responses generated from the same audio.";

export const DeveloperToolsPanel__developer_settings = (): string => "Developer settings";

export const DeveloperToolsPanel__hosted_version_only = (): string => "Available in the hosted version only.";

export const DeveloperToolsPanel__image_generation_investigation = (): string => "Image generation investigation";

export const DeveloperToolsPanel__investigations = (): string => "Investigations";

export const DeveloperToolsPanel__llama_cpp_inference_diagnostics = (): string => "llama.cpp inference diagnostics";

export const DeveloperToolsPanel__measure_audio_transcription = (): string => "Inspect recognition results and processing times for audio files or recordings.";

export const DeveloperToolsPanel__measure_image_generation = (): string => "Inspect generation speed and execution.";

export const DeveloperToolsPanel__measure_saved_lm_models = (): string => "Measure saved models and inspect their execution.";

export const DeveloperToolsPanel__open_advanced_settings = (): string => "Open advanced settings and developer features.";

export const DeveloperToolsPanel__settings = (): string => "Settings";

export const DeveloperToolsPanel__standalone_verification = (): string => "Standalone verification";

export const DeveloperToolsPanel__standalone_version_only = (): string => "Available in the standalone version only.";

export const DeveloperToolsPanel__transcription_investigation = (): string => "Transcription investigation";

export const DeveloperToolsPanel__transformers_model_support_investigation = (): string => "Transformers.js model support investigation";

export const DevelopmentMetaCspRecovery__clear_saved_meta_csp_setting = (): string => 'Clear saved setting';

export const DevelopmentMetaCspRecovery__clearing_saved_meta_csp = (): string => 'Clearing…';

export const DevelopmentMetaCspRecovery__close_notice = (): string => 'Close notice';

export const DevelopmentMetaCspRecovery__could_not_clear_saved_setting = (): string => 'The saved setting could not be cleared. Try again.';

export const DevelopmentMetaCspRecovery__development_meta_csp = (): string => 'Development CSP';

export const DevelopmentMetaCspRecovery__development_only_never_for_security = (): string => 'Not for security use';

export const DevelopmentMetaCspRecovery__setting_cleared_current_meta_remains = (): string => 'Setting cleared; meta on this page remains active.';

export const DevelopmentMetaCspRecovery__storage_changed_try_again = (): string => 'The storage changed. Try again.';

export const EditorV4__close_find = (): string => 'Close find';

export const EditorV4__document_counts = ({ lines, characters, words }: { lines: number, characters: number, words: number }): string => (
  `Lines ${lines} · Characters ${characters} · Words ${words}`
);

export const EditorV4__document_statistics = (): string => 'Document statistics';

export const EditorV4__editor_options = (): string => 'Editor options';

export const EditorV4__emacs_key_bindings = (): string => 'Emacs key bindings';

export const EditorV4__find_in_document = (): string => 'Find in document';

export const EditorV4__find_match_position = ({ index, count }: { index: number, count: number }): string => (
  `${index} of ${count}`
);

export const EditorV4__find_next = (): string => 'Next match';

export const EditorV4__find_previous = (): string => 'Previous match';

export const EditorV4__invalid_regular_expression = (): string => 'Invalid regular expression';

export const EditorV4__line_and_column = ({ line, column }: { line: number, column: number }): string => (
  `Ln ${line}, Col ${column}`
);

export const EditorV4__line_numbers = (): string => 'Line numbers';

export const EditorV4__match_case = (): string => 'Match case';

export const EditorV4__redo = (): string => 'Redo';

export const EditorV4__replace_all = (): string => 'Replace all';

export const EditorV4__replace_current = (): string => 'Replace current match';

export const EditorV4__replace_with = (): string => 'Replace with';

export const EditorV4__replacement_too_large = (): string => 'Too many characters to replace in one operation';

export const EditorV4__search_timed_out = (): string => 'Search timed out';

export const EditorV4__search_unavailable = (): string => 'Search is unavailable';

export const EditorV4__select_all_occurrences = (): string => 'Select all occurrences';

export const EditorV4__select_next_occurrence = (): string => 'Add next occurrence to selection';

export const EditorV4__selected_characters = ({ count }: { count: number }): string => (
  `${count} selected`
);

export const EditorV4__text_editor = (): string => 'Text editor';

export const EditorV4__toggle_replace_field = (): string => 'Show or hide replacement';

export const EditorV4__undo = (): string => 'Undo';

export const EditorV4__use_regular_expression = (): string => 'Use regular expression';

export const EditorV4__word_wrap = (): string => 'Word wrap';

export const EndpointPresetButtons__connection_presets = (): string => 'Connection presets';

export const EngineResourcesPanel__about_memory_sampling = (): string => 'About memory sampling';

export const EngineResourcesPanel__by_engine = (): string => 'By engine';

export const EngineResourcesPanel__compute_buffers = (): string => 'Compute buffers';

export const EngineResourcesPanel__could_not_release_engine = (): string => "Could not release the engine’s resources.";

export const EngineResourcesPanel__could_not_release_model = (): string => 'Could not release this model.';

export const EngineResourcesPanel__could_not_stop_engine_yet = (): string => "The engine could not stop yet. Try again.";

export const EngineResourcesPanel__dedicated_worker = (): string => "Dedicated worker";

export const EngineResourcesPanel__engine_wide_webgpu_buffers = (): string => 'Engine-wide WebGPU buffers';

export const EngineResourcesPanel__image_model = (): string => 'Image generation model';

export const EngineResourcesPanel__inference_running = (): string => "Inference running";

export const EngineResourcesPanel__inference_state = (): string => 'Inference state';

export const EngineResourcesPanel__kv_cache = (): string => 'KV cache';

export const EngineResourcesPanel__kv_cache_within_state = (): string => 'KV cache within state';

export const EngineResourcesPanel__loaded_models = ({ count }: { count: number }): string => `Loaded models: ${count}`;

export const EngineResourcesPanel__loading_model = (): string => 'Loading';

export const EngineResourcesPanel__memory_data_unavailable = (): string => 'Memory data unavailable';

export const EngineResourcesPanel__memory_details = (): string => 'Memory details';

export const EngineResourcesPanel__memory_not_measured = (): string => 'Not measured';

export const EngineResourcesPanel__memory_sample_note = (): string => "Inspect resources connected to this tab. Memory is sampled only while idle. Image model manager device buffers show the last manual sample for the same model.";

export const EngineResourcesPanel__model_list_unavailable = (): string => 'Model list unavailable';

export const EngineResourcesPanel__model_manager_device_buffers = (): string => 'Model manager device buffers';

export const EngineResourcesPanel__model_projector = (): string => 'Model projector';

export const EngineResourcesPanel__model_webgpu_buffers = (): string => 'Model WebGPU buffers';

export const EngineResourcesPanel__model_weights = (): string => 'Model weights';

export const EngineResourcesPanel__no_loaded_models = (): string => 'No models loaded';

export const EngineResourcesPanel__nothing_loaded = (): string => "Nothing loaded";

export const EngineResourcesPanel__other_loaded_models = ({ count }: { count: number }): string => `Other loaded models: ${count}`;

export const EngineResourcesPanel__partial_memory_capacity = ({ capacity }: { capacity: string }): string => `${capacity} (partial)`;

export const EngineResourcesPanel__processing = (): string => "Processing";

export const EngineResourcesPanel__refresh_information = (): string => 'Refresh information';

export const EngineResourcesPanel__release = (): string => "Release";

export const EngineResourcesPanel__release_all = (): string => "Release all";

export const EngineResourcesPanel__releasing = (): string => "Releasing…";

export const EngineResourcesPanel__resources_loaded = (): string => "Resources loaded";

export const EngineResourcesPanel__shared_and_dedicated_workers = (): string => "Shared and dedicated workers";

export const EngineResourcesPanel__shared_worker = (): string => "Shared worker";

export const EngineResourcesPanel__speech_recognition_model = (): string => 'Speech recognition model';

export const EngineResourcesPanel__stop_and_release = (): string => "Stop and release";

export const EngineResourcesPanel__stop_and_release_all = (): string => "Stop and release all";

export const EngineResourcesPanel__stop_inference_and_release = (): string => "Stop inference and release";

export const EngineResourcesPanel__stop_inference_and_release_all = (): string => "Stop inference and release all";

export const EngineResourcesPanel__unavailable = (): string => "Unavailable";

export const EngineResourcesPanel__voice_conversation_model = (): string => 'Voice conversation model';

export const EngineResourcesPanel__wasm_bar_scale = ({ capacity }: { capacity: string }): string => `Wasm scale: 0–${capacity}`;

export const EngineResourcesPanel__wasm_linear_memory = (): string => "Wasm linear memory";

export const EngineResourcesPanel__webgpu_buffer_capacity_note = (): string => 'WebGPU figures show tracked buffer capacities. The amount of physical memory freed may differ.';

export const EngineResourcesPanel__webgpu_buffers_to_release = ({ capacity }: { capacity: string }): string => `WebGPU buffers to release · ${capacity}`;

export const EngineResourcesPanel__webgpu_measurement_unsupported = (): string => 'WebGPU measurement unsupported';

export const EngineResourcesPanel__webgpu_not_in_use = (): string => 'WebGPU not in use';

export const ExperimentalFeatureRow__details = (): string => 'Details';

export const ExperimentalFeatureRow__details_for = ({ title }: { title: string }): string => `${title} details`;

export const ExperimentalFeatureRow__disabled = (): string => 'Disabled';

export const ExperimentalFeatureRow__enabled = (): string => 'Enabled';

export const FeatureFlagsSettings__cancel = (): string => 'Cancel';

export const FeatureFlagsSettings__disable_fake_lm = (): string => 'Disable Fake LM Debug Mode';

export const FeatureFlagsSettings__disable_folders = (): string => 'Disable Folders';

export const FeatureFlagsSettings__disable_move_chat_on_send = (): string => 'Disable Move chat on send';

export const FeatureFlagsSettings__disable_shell = (): string => 'Disable Shell in browser';

export const FeatureFlagsSettings__disable_tool_config_persistence = (): string => 'Disable Tool config persistence';

export const FeatureFlagsSettings__enable = (): string => 'Enable';

export const FeatureFlagsSettings__enable_experimental_feature = (): string => 'Enable Experimental Feature?';

export const FeatureFlagsSettings__enable_fake_lm = (): string => 'Enable Fake LM Debug Mode';

export const FeatureFlagsSettings__enable_folders = (): string => 'Enable Folders';

export const FeatureFlagsSettings__enable_move_chat_on_send = (): string => 'Enable Move chat on send';

export const FeatureFlagsSettings__enable_shell = (): string => 'Enable Shell in browser';

export const FeatureFlagsSettings__enable_tool_config_persistence = (): string => 'Enable Tool config persistence';

export const FeatureFlagsSettings__experimental_feature_warning = (): string => 'This feature is experimental. Future updates may include breaking changes or remove compatibility with the data and behavior introduced by this flag.';

export const FeatureFlagsSettings__fake_lm_debug_mode = (): string => 'Fake LM Debug Mode';

export const FeatureFlagsSettings__features_may_change = (): string => 'Experimental features may change or be removed in future versions. Review the details before enabling them.';

export const FeatureFlagsSettings__folders = (): string => 'Folders';

export const FeatureFlagsSettings__folders_disabled_details = (): string => 'Disabled for this browser profile. Enable it to restore the Folders tab and access stored folders again.';

export const FeatureFlagsSettings__folders_enabled_details = (): string => 'Enabled by default for this browser profile. Disable it to hide the Folders tab without changing stored folder data.';

export const FeatureFlagsSettings__generation_speed = (): string => "Generation speed";

export const FeatureFlagsSettings__hosted_build_only = (): string => 'Hosted build only. Standalone builds do not bundle fake LM.';

export const FeatureFlagsSettings__move_chat_disabled_details = (): string => 'Disabled by default. Enable it if long chat lists make active conversations difficult to find.';

export const FeatureFlagsSettings__move_chat_enabled_details = (): string => 'When a message is sent, the chat moves to the top of its group. Top-level chats move just below chat groups.';
