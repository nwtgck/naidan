export const SHARED__all_chats = (): string => 'All chats';

export const SHARED__assistant = (): string => 'Assistant';

export const SHARED__browser_provided = (): string => 'Browser-provided';

export const SHARED__cancel = (): string => 'Cancel';

export const SHARED__choose_which_chats_are_visible_to_the_shell = (): string => 'Choose which chats are visible to the shell.';

export const SHARED__configure_browser_based_shell_access = (): string => 'Configure browser-based shell access.';

export const SHARED__confirm = (): string => 'Confirm';

export const SHARED__connection_failed_check_url_or_provider = (): string => 'Connection failed. Check URL or provider.';

export const SHARED__current_chat = (): string => 'Current chat';

export const SHARED__current_chat_plus_chat_group = (): string => 'Current chat + chat group';

export const SHARED__download_portable_html_edition = (): string => "Download portable HTML edition";

export const SHARED__expose_chat_discovery_paths = (): string => 'Expose chat discovery paths';

export const SHARED__extract_the_zip_and_open_index_html_no_http_server_required = (): string => "Extract the ZIP and open index.html directly in your browser (file://). No HTTP server required.";

export const SHARED__generated_image = (): string => 'generated image';

export const SHARED__local_and_memory_storage_expose_wesh_as_read_only_without_tmp = (): string => 'Local and memory storage expose Wesh as read-only, without /tmp.';

export const SHARED__model_folders_choose_folder_above_owner = (): string => 'Choose the folder above the Hugging Face owner folders. Keep each repository’s file paths.';

export const SHARED__model_folders_choose_one_parent_folder_not_a_file = (): string => "Choose one parent folder containing owner/repository folders, not an individual file.";

export const SHARED__model_folders_folder_access = ({ access }: { access: 'readwrite' | 'read' | 'prompt' | 'missing' | 'error' | 'unsupported' }): string => ({
  readwrite: 'Read and write access',
  read: 'Write permission needed',
  prompt: 'Permission expired; reconnect',
  missing: 'Select the folder again',
  error: 'Folder unavailable',
  unsupported: 'Unavailable in this browser or build',
})[access];

export const SHARED__model_folders_linked_folders_unavailable = (): string => 'Linking folders on your device is not available in this environment.';

export const SHARED__model_folders_reconnect = (): string => 'Reconnect';

export const SHARED__model_folders_unlink = (): string => 'Unlink';

export const SHARED__model_folders_unlink_keeps_files = (): string => 'Unlinking keeps all files in the folder.';

export const SHARED__model_folders_use_models_directly_from_your_device = (): string => 'Use model files directly from a folder on your device. No copy is stored in the browser, saving browser storage space.';

export const SHARED__model_folders_use_the_folder_button_to_link_this_folder = (): string => "Use the folder button to link this folder. A persistent directory handle is required.";

export const SHARED__model_import_how_to_use_files = (): string => "How to use model files";

export const SHARED__model_import_link_folder = (): string => 'Link folder';

export const SHARED__model_import_save_for_after_reload = (): string => "Save a copy in the browser to use again after reloading.";

export const SHARED__model_import_save_in_browser = (): string => "Save in browser";

export const SHARED__model_import_temporary_until_reload = (): string => "Use the files without saving a copy. Available until this page is reloaded or closed.";

export const SHARED__model_import_unavailable = (): string => 'Unavailable';

export const SHARED__model_import_use_temporarily = (): string => "Use temporarily";

export const SHARED__mount = (): string => 'Mount';

export const SHARED__no_models_found_at_this_endpoint = (): string => 'No models found at this endpoint.';

export const SHARED__portable_html_edition = (): string => "Portable HTML edition";

export const SHARED__run_in_your_browser = (): string => "Run in your browser";

export const SHARED__unsupported_experimental_endpoint = (): string => 'Unsupported experimental endpoint';

export const SHARED__use_model_in_this_chat = (): string => "Use in this chat";

export const SHARED__uses_a_language_model_provided_and_managed_by_the_browser = (): string => 'Uses a language model provided and managed by the browser.';

export const SHARED__visibility = (): string => 'Visibility';

export const SHARED__writable_tmp_is_available_with_opfs_storage = (): string => 'Writable /tmp is available with OPFS storage.';

export const AboutPortableEditionHelp__how_to_use_the_portable_html_edition = (): string => 'How to use the portable HTML edition';

export const AboutTab__about_naidan = (): string => 'About Naidan';

export const AboutTab__built_with_open_source_software = (): string => 'Naidan is built with incredible open-source software. We are grateful to the community for their contributions.';

export const AboutTab__documentation = (): string => 'Documentation';

export const AboutTab__download_zip = (): string => 'Download ZIP';

export const AboutTab__github_repository = (): string => 'GitHub Repository';

export const AboutTab__learn_how_to_use_naidan = (): string => 'Learn how to use Naidan.';

export const AboutTab__loading_licenses = (): string => 'Loading licenses...';

export const AboutTab__open_source_licenses = (): string => 'Open Source Licenses';

export const AboutTab__privacy_focused_local_lm_interface = (): string => 'A privacy-focused LLM interface for local use, designed to run directly from a portable directory.';

export const AboutTab__unknown_package = (): string => 'Unknown Package';

export const AboutTab__version = ({ version }: { version: string }): string => (
  `Version ${version}`
);

export const AboutTab__view_license_text = (): string => 'View License Text';

export const AboutTab__view_source_code = (): string => 'View source code';

export const AppCommandRuntime__could_not_create_chat = (): string => 'Could not create the chat.';

export const AppCommandRuntime__retry = (): string => 'Retry';

export const AppEntrySurface__could_not_open_local_model = (): string => 'Could not open this local model. Check the selected GGUF files and try again.';

export const AppEntrySurface__drop_gguf_files_or_model_folders = (): string => 'Drop GGUF files or model folders';

export const AppSidebar__back_to_chats = (): string => "Back to chats";

export const AppSidebar__could_not_load_sidebar = (): string => "Couldn't load the sidebar.";

export const AppSidebar__model_preview = (): string => "Model preview";

export const AppSidebar__preparing_sidebar = (): string => "Preparing…";

export const AppSidebar__retry = (): string => "Retry";

export const AssistantProcessSequence__and_more = ({ count }: { count: number }): string => `and ${count} more`;

export const AssistantProcessSequence__less = (): string => 'Less';

export const AssistantProcessSequence__process_details = (): string => 'Process Details';

export const AssistantProcessSequence__show = (): string => 'Show';

export const AssistantProcessSequence__thinking_steps = ({ count }: { count: number }): string => `${count} thinking step${count === 1 ? '' : 's'}`;

export const AssistantProcessSequence__tool_executions = ({ count }: { count: number }): string => `${count} tool execution${count === 1 ? '' : 's'}`;

export const AssistantProcessSequence__used_tools = ({ toolNames }: { toolNames: string }): string => `Used ${toolNames}`;

export const AssistantWaitingIndicator__waiting_for_response = (): string => 'Waiting for response...';

export const AudioTranscriptionModelSelector__compatibility_unconfirmed = (): string => "Compatibility unconfirmed";

export const AudioTranscriptionModelSelector__could_not_get_quantizations = (): string => "Could not get the quantizations.";

export const AudioTranscriptionModelSelector__for_transcription = (): string => "For transcription";

export const AudioTranscriptionModelSelector__model_groups = (): string => "Model groups";

export const AudioTranscriptionModelSelector__models_to_download = (): string => "Models to download";

export const AudioTranscriptionModelSelector__more_matching_models = ({ count }: { count: number }): string => `Other saved models (${count})`;

export const AudioTranscriptionModelSelector__no_gguf_choices = (): string => "There are no selectable GGUF files.";

export const AudioTranscriptionModelSelector__no_saved_models = (): string => "There are no saved models.";

export const AudioTranscriptionModelSelector__other_saved_models = (): string => "Other saved models";

export const AudioTranscriptionModelSelector__supports_transcription = (): string => "Supports transcription";

export const AudioTranscriptionModelSources__checking_repository = (): string => "Checking the repository…";

export const AudioTranscriptionModelSources__choose_a_file = (): string => "Choose a file";

export const AudioTranscriptionModelSources__could_not_check_repository = (): string => "Could not check the repository. Try again.";

export const AudioTranscriptionModelSources__could_not_prepare_model = (): string => "Could not prepare the model. Choose a complete speech recognition GGUF or try again.";

export const AudioTranscriptionModelSources__model_file = (): string => "Model file";

export const AudioTranscriptionModelSources__no_single_file_models = (): string => "No complete single-file GGUF models were found in this repository.";

export const AudioTranscriptionModelSources__preparing_model = (): string => "Preparing model…";

export const AudioTranscriptionModelSources__select_model = (): string => "Select model";

export const AudioTranscriptionSidebar__transcribe_a_file = (): string => 'Transcribe a file';

export const AudioTranscriptionSidebar__voice_input = (): string => 'Voice input';

export const AudioTranscriptionWorkspace__about_automatic_copy = (): string => 'About automatic copy';

export const AudioTranscriptionWorkspace__audio_language = (): string => 'Audio language';

export const AudioTranscriptionWorkspace__audio_source = (): string => 'Audio source';

export const AudioTranscriptionWorkspace__automatic_copy = (): string => 'Automatic copy';

export const AudioTranscriptionWorkspace__automatic_detection = (): string => 'Automatic detection';

export const AudioTranscriptionWorkspace__automatically_copy_recognized_text = (): string => 'Automatically copies recognized text to the clipboard so you can paste it into other apps. Your browser or the focused window may limit automatic copying.';

export const AudioTranscriptionWorkspace__cancel = (): string => "Cancel";

export const AudioTranscriptionWorkspace__change_file = (): string => 'Change file';

export const AudioTranscriptionWorkspace__characters = ({ count }: { count: number }): string => `${count.toLocaleString('en')} ${count === 1 ? 'character' : 'characters'}`;

export const AudioTranscriptionWorkspace__choose_audio_or_video_file = (): string => 'Choose an audio or video file';

export const AudioTranscriptionWorkspace__choose_file = (): string => 'Choose a file';

export const AudioTranscriptionWorkspace__clear_text = (): string => "Clear text";

export const AudioTranscriptionWorkspace__copied = (): string => 'Copied';

export const AudioTranscriptionWorkspace__copy = (): string => 'Copy';

export const AudioTranscriptionWorkspace__could_not_auto_copy = (): string => "Could not copy automatically. You can use the Copy button.";

export const AudioTranscriptionWorkspace__could_not_copy_select_the_text = (): string => 'Could not copy the text. Select it and copy it manually.';

export const AudioTranscriptionWorkspace__could_not_open_floating_window = (): string => "Could not open the floating window.";

export const AudioTranscriptionWorkspace__could_not_save_the_transcript = (): string => 'Could not save the transcript.';

export const AudioTranscriptionWorkspace__drop_audio_or_video_file = (): string => 'Drop an audio or video file';

export const AudioTranscriptionWorkspace__edit_transcribed_text = (): string => 'Edit transcribed text';

export const AudioTranscriptionWorkspace__end_voice_input = (): string => 'End voice input';

export const AudioTranscriptionWorkspace__english = (): string => 'English';

export const AudioTranscriptionWorkspace__file = (): string => 'File';

export const AudioTranscriptionWorkspace__finishing_input = (): string => "Processing input…";

export const AudioTranscriptionWorkspace__floating_window_unavailable = (): string => "The floating window is unavailable in this browser.";

export const AudioTranscriptionWorkspace__full_transcription_copied = ({ count }: { count: number }): string => `${count.toLocaleString('en')} ${count === 1 ? 'character' : 'characters'} copied in full`;

export const AudioTranscriptionWorkspace__full_transcription_not_copied = ({ count }: { count: number }): string => `${count.toLocaleString('en')} ${count === 1 ? 'character' : 'characters'} · full text not copied`;

export const AudioTranscriptionWorkspace__input_stopped_backpressure = (): string => "Voice input stopped because there was too much audio waiting to be processed.";

export const AudioTranscriptionWorkspace__input_stopped_text_limit = (): string => "Voice input stopped because the text limit was reached.";

export const AudioTranscriptionWorkspace__japanese = (): string => 'Japanese';

export const AudioTranscriptionWorkspace__load_local_model_automatically = (): string => "Load the saved model automatically";

export const AudioTranscriptionWorkspace__microphone = (): string => 'Microphone';

export const AudioTranscriptionWorkspace__microphone_input_active = (): string => "Microphone active";

export const AudioTranscriptionWorkspace__microphone_segment_max_seconds = (): string => "Max. microphone segment (seconds)";

export const AudioTranscriptionWorkspace__open_floating_window = (): string => "Open floating window";

export const AudioTranscriptionWorkspace__or = (): string => 'or';

export const AudioTranscriptionWorkspace__partial_transcription = (): string => "Transcription in progress";

export const AudioTranscriptionWorkspace__pause = (): string => 'Pause';

export const AudioTranscriptionWorkspace__pause_voice_input = (): string => 'Pause voice input';

export const AudioTranscriptionWorkspace__preparing_model = (): string => "Preparing model…";

export const AudioTranscriptionWorkspace__remove_file = (): string => 'Remove file';

export const AudioTranscriptionWorkspace__resume = (): string => 'Resume';

export const AudioTranscriptionWorkspace__resume_voice_input = (): string => 'Resume voice input';

export const AudioTranscriptionWorkspace__save_as_text_file = (): string => 'Save as text file';

export const AudioTranscriptionWorkspace__start_voice_input = (): string => 'Start voice input';

export const AudioTranscriptionWorkspace__tap_to_resume_auto_copy = (): string => "Click or tap to retry auto-copy.";

export const AudioTranscriptionWorkspace__text = (): string => 'Text';

export const AudioTranscriptionWorkspace__transcribe = (): string => 'Transcribe';

export const AudioTranscriptionWorkspace__transcribed_text = (): string => 'Transcribed text';

export const AudioTranscriptionWorkspace__transcription_result = (): string => 'Transcription result';

export const AudioTranscriptionWorkspace__use_audio_from_video = (): string => 'Use audio from the video';

export const BrowserConnectionSelection__api_key = (): string => 'API key';

export const BrowserConnectionSelection__api_url = (): string => 'API URL';

export const BrowserConnectionSelection__available_in_this_browser = (): string => 'Available in this browser';

export const BrowserConnectionSelection__browser_managed_models = (): string => 'Models managed by your browser';

export const BrowserConnectionSelection__browser_provided_model = (): string => 'Browser-provided model';

export const BrowserConnectionSelection__checking_browser_model = (): string => 'Checking availability in this browser';

export const BrowserConnectionSelection__choose_model = (): string => 'Choose a model';

export const BrowserConnectionSelection__configure_api_key = (): string => 'Set an API key';

export const BrowserConnectionSelection__configured = (): string => 'Configured';

export const BrowserConnectionSelection__connect_to_ai_outside_the_browser_or_browser_provided_models = (): string => "Connect to AI outside your web browser or to browser-provided models.";

export const BrowserConnectionSelection__connection = (): string => 'Connection';

export const BrowserConnectionSelection__could_not_check_browser_model = (): string => 'Could not check the browser-provided model. Try again.';

export const BrowserConnectionSelection__could_not_fetch_models = (): string => 'Could not fetch the model list. Check the URL and authentication, then try again.';

export const BrowserConnectionSelection__could_not_prepare_browser_model = (): string => 'Could not prepare the browser-provided model. Try again.';

export const BrowserConnectionSelection__could_not_save_connection = (): string => 'Could not save the connection. Your entries are still here. Try again.';

export const BrowserConnectionSelection__enter_api_key = (): string => 'Enter an API key';

export const BrowserConnectionSelection__fetch_models = (): string => 'Fetch model list';

export const BrowserConnectionSelection__first_preparation_required = (): string => 'Preparation is needed the first time';

export const BrowserConnectionSelection__header_name_example = (): string => 'Authorization, X-API-Key, etc.';

export const BrowserConnectionSelection__hide_api_key = (): string => 'Hide API key';

export const BrowserConnectionSelection__http_headers_optional = (): string => 'HTTP headers (optional)';

export const BrowserConnectionSelection__invalid_api_url = (): string => 'Enter a valid HTTP or HTTPS URL.';

export const BrowserConnectionSelection__localhost_models_are_fetched_automatically = (): string => 'Model lists are fetched automatically only for localhost URLs.';

export const BrowserConnectionSelection__model = (): string => 'Model';

export const BrowserConnectionSelection__model_selection = (): string => 'Model selection';

export const BrowserConnectionSelection__model_type_depends_on_browser = (): string => 'The model and its preparation depend on your browser.';

export const BrowserConnectionSelection__models_on_your_device_or_server = (): string => 'Models running on a device or server';

export const BrowserConnectionSelection__no_models_returned = (): string => 'No models were returned. Check the connection and try again.';

export const BrowserConnectionSelection__ollama_url = (): string => 'Ollama URL';

export const BrowserConnectionSelection__openai_and_other_api_services = (): string => 'OpenAI and other API services';

export const BrowserConnectionSelection__openai_compatible_api = (): string => 'OpenAI-compatible API';

export const BrowserConnectionSelection__optional = (): string => '(optional)';

export const BrowserConnectionSelection__retry_check = (): string => 'Check again';

export const BrowserConnectionSelection__run_on_your_device = (): string => 'Run on your device';

export const BrowserConnectionSelection__show_api_key = (): string => 'Show API key';

export const BrowserConnectionSelection__unavailable_in_this_environment = (): string => 'Not available in this environment';

export const BrowserConnectionSelection__use_browser_managed_model = (): string => 'Use a model provided and managed by your browser on this device.';

export const BrowserConnectionSelection__use_openai_ollama_and_more = (): string => 'Use OpenAI, Ollama and more';

export const BrowserConnectionSelection__use_this_connection = (): string => 'Use this connection';

export const BrowserInferenceWorkerSettings__could_not_save_inference_settings = (): string => 'Could not save inference settings.';

export const BrowserInferenceWorkerSettings__could_not_start_sharing_across_tabs = (): string => 'Could not start sharing across tabs.';

export const BrowserInferenceWorkerSettings__currently_using_inference_mode = ({ engine, mode }: { engine: string, mode: string }): string => `${engine} is currently using “${mode}”.`;

export const BrowserInferenceWorkerSettings__dedicatedworker_and_sharedworker = (): string => 'Run in each tab uses DedicatedWorker. Share across tabs uses SharedWorker.';

export const BrowserInferenceWorkerSettings__default_model_limit = ({ count }: { count: number }): string => `Default (${count})`;

export const BrowserInferenceWorkerSettings__how_browser_inference_runs = (): string => 'How browser inference runs';

export const BrowserInferenceWorkerSettings__how_to_use_llama_cpp_models = (): string => 'How to use llama.cpp models';

export const BrowserInferenceWorkerSettings__inference_settings_differ_by_engine = (): string => 'Inference settings differ by engine.';

export const BrowserInferenceWorkerSettings__keep_loaded_models_or_use_them_together = (): string => 'Switching lets you reuse loaded models while memory allows and runs one request at a time. Using different models at the same time can use more memory.';

export const BrowserInferenceWorkerSettings__maximum_models_in_one_worker = (): string => "Model limit per worker";

export const BrowserInferenceWorkerSettings__model_limit_applies_when_models_use_one_worker = (): string => "When one worker needs room for a new model, it releases the least recently used model.";

export const BrowserInferenceWorkerSettings__no_model_limit = (): string => "Unlimited";

export const BrowserInferenceWorkerSettings__preset_applies_to_engines_that_can_share = (): string => 'The preset applies only to engines that can share models across tabs.';

export const BrowserInferenceWorkerSettings__reuse_loaded_models_across_tabs = (): string => 'Sharing lets tabs on the same Naidan build reuse loaded models and reduce memory use. Changes apply after ongoing work finishes.';

export const BrowserInferenceWorkerSettings__run_in_each_tab = (): string => 'Run in each tab';

export const BrowserInferenceWorkerSettings__share_across_tabs = (): string => 'Share across tabs';

export const BrowserInferenceWorkerSettings__switch_between_models = (): string => 'Switch between models';

export const BrowserInferenceWorkerSettings__tab_sharing_unavailable = (): string => 'Sharing across tabs is unavailable in this environment.';

export const BrowserInferenceWorkerSettings__tab_sharing_unavailable_in_standalone = (): string => 'Sharing across tabs is unavailable in the standalone version.';
