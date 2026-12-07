export const audioGeneration__copy_text = (): string => "Copy text";

export const audioGeneration__cpu_audio = (): string => "CPU (conservative starting point)";

export const audioGeneration__decoding_audio = (): string => "Decoding the generated audio…";

export const audioGeneration__delete_all_audio = (): string => "Delete all audio";

export const audioGeneration__delete_all_references = (): string => "Delete all references";

export const audioGeneration__delete_audio = (): string => "Delete audio";

export const audioGeneration__delete_reference = (): string => "Delete reference audio";

export const audioGeneration__deselect_all_references = (): string => "Use no reference audio";

export const audioGeneration__discard_recording = (): string => "Discard recording";

export const audioGeneration__drop_reference_audio = (): string => "Drop audio files here, or choose files";

export const audioGeneration__empty_audio = (): string => "The model produced no audio samples. Check the model pair and try a short sentence with a different seed.";

export const audioGeneration__finish_and_keep_audio = (): string => "Finish generation and keep audio";

export const audioGeneration__finish_audio_help = (): string => "Finish generation and keep audio ends further steps. Cancel and discard drops audio not yet captured. Audio already added to history remains.";

export const audioGeneration__finished_early = (): string => "Finished early at your request. This audio may end in the middle of a word.";

export const audioGeneration__finishing_current_step = (): string => "Finishing the current step, then converting the audio…";

export const audioGeneration__generate_audio = (): string => "Generate audio";

export const audioGeneration__generated_audio = (): string => "Generated audio";

export const audioGeneration__generation_failed = (): string => "Audio generation failed. Report the code below and the [llama-cpp-browser] console diagnostics. GPU failures may require selecting CPU and trying again.";

export const audioGeneration__generation_settings = (): string => "Generation settings";

export const audioGeneration__generation_stopped = (): string => "Generation stopped. No partial audio was published.";

export const audioGeneration__history_memory_usage = ({ count, mebibytes }: { count: number, mebibytes: string }): string => `${count} result(s) · ${mebibytes} MiB of audio data (player memory is additional)`;

export const audioGeneration__input_placeholder = (): string => "Enter a short sentence for the first test.";

export const audioGeneration__input_text = (): string => "Text to speak";

export const audioGeneration__integer_range = ({ minimum, maximum }: { minimum: number; maximum: number }): string => `Enter a whole number from ${minimum} to ${maximum}.`;

export const audioGeneration__introduction = (): string => "Speech is generated offline in your browser. Your text and reference audio stay on your device.";

export const audioGeneration__invalid_reference = (): string => "The reference could not be decoded, is not audio, or exceeds 30 seconds. Use a short WAV, MP3 or FLAC recording.";

export const audioGeneration__invalid_text = (): string => "Enter 1–8192 characters of text, not just whitespace. Null characters are not allowed.";

export const audioGeneration__invalid_top_p = (): string => "Enter a number greater than 0 and at most 1.";

export const audioGeneration__language = (): string => "Language";

export const audioGeneration__language_help = (): string => "The initial language follows the app language when supported. Select a language explicitly. Model default uses Qwen English, not automatic detection. Pocket uses its trained language regardless of this setting.";

export const audioGeneration__limit_reached = (): string => "Stopped at the configured step or context limit. This audio may end before the text is complete. Increase the limit or shorten the text before trying again.";

export const audioGeneration__manage_models_and_runtime = (): string => "Models and runtime";

export const audioGeneration__maximum_steps = (): string => "Maximum generation steps";

export const audioGeneration__microphone_permission_denied = (): string => "Microphone permission was denied. Check your browser’s microphone permission or add an audio file.";

export const audioGeneration__microphone_unavailable = (): string => "The microphone could not be opened. Check the device and whether another application is using it.";

export const audioGeneration__model_default = (): string => "Model default";

export const audioGeneration__model_detection_help = (): string => "Candidates are identified from metadata in the local model and its selected audio companion. This does not guarantee compatibility or audio quality. No models are loaded for inference or downloaded for this check.";

export const audioGeneration__model_setup_help = (): string => "Import a matching backbone GGUF and audio mmproj together as one model folder, or download the pair with the repository browser below. Keep only one backbone (or its shards) and one matching mmproj in the folder. Chat model suggestions are not shown here.";

export const audioGeneration__model_support_help = (): string => "Supported native pipelines: Qwen3-TTS Base and Pocket TTS. CustomVoice and VoiceDesign are not supported by this screen. Compatibility is checked after loading, not guessed from filenames. Runtime profile settings are shared with browser chat inference.";

export const audioGeneration__models_for_audio_generation = (): string => "For audio generation";

export const audioGeneration__native_diagnostics = (): string => "Detailed native diagnostics in the console";

export const audioGeneration__no_audio_models_detected = (): string => "No audio-generation candidates were detected.";

export const audioGeneration__no_reference_selected = (): string => "No reference is selected. Models requiring reference audio still need a selection.";

export const audioGeneration__not_detected_as_audio = (): string => "Not detected as audio";

export const audioGeneration__number_range = ({ minimum, maximum }: { minimum: number; maximum: number }): string => `Enter a number from ${minimum} to ${maximum}.`;

export const audioGeneration__output_lifetime = (): string => "Completed audio and its settings stay in memory while this page is open, including during the next generation. Delete individual results or all results to release them. Nothing is saved automatically; save any WAV you need before leaving or reloading. Playback never starts automatically.";

export const audioGeneration__preparing_model = (): string => "Preparing model…";

export const audioGeneration__preparing_recording = (): string => "Preparing recorded audio…";

export const audioGeneration__preparing_references = (): string => "Preparing selected reference audio…";

export const audioGeneration__preview_help = (): string => "Adds audio so far to history without ending generation. Qwen waits for a completed waveform block; short requests may finish before a preview is available. No automatic playback.";

export const audioGeneration__preview_pending = (): string => "Waiting for a safe audio boundary. Generation will continue.";

export const audioGeneration__preview_result = (): string => "Intermediate audio. Generation continued after this snapshot.";

export const audioGeneration__processor_help = (): string => "This controls the audio companion model only; the backbone follows the shared runtime profile. Following the profile allows WebGPU where available. Some operations may still run on the CPU. Forcing CPU can be slower but remains available for comparison.";

export const audioGeneration__random_seed = (): string => "Random (actual value not recorded)";

export const audioGeneration__record_reference = (): string => "Record with microphone";

export const audioGeneration__recorded_settings_help = (): string => "These are the settings requested when generation started. Actual context allocation and the resolved profile may differ. Reference audio is not retained in this history; a random seed cannot be reconstructed from this record.";

export const audioGeneration__recording_audio = (): string => "Recording";

export const audioGeneration__recording_failed = (): string => "Recording failed. The microphone was released; try again or add an audio file.";

export const audioGeneration__recording_help = (): string => "Recording starts only after you press Record and allow microphone access. It stops automatically at about 30 seconds. No recording is sent to a server.";

export const audioGeneration__recording_limited_to_thirty_seconds = (): string => "The recording exceeded 30 seconds before capture stopped; only the first 30 seconds were added.";

export const audioGeneration__recording_unavailable = (): string => "Microphone recording or browser audio decoding is unavailable here. Use a supported browser on HTTPS or localhost, or add a WAV, MP3 or FLAC file.";

export const audioGeneration__reference_collection_help = (): string => "References stay in this page’s memory only. The newest file is selected; check others to join them in displayed order (not simultaneous mixing, 30 seconds total). Prefer recordings of the same speaker. Adding speakers does not guarantee a useful blended voice.";

export const audioGeneration__reference_decode_failed = (): string => "This browser could not decode the audio. Use WAV, MP3 or FLAC; a single file in these formats can also use native decoding.";

export const audioGeneration__reference_empty = (): string => "The audio is empty. Choose another file or record again.";

export const audioGeneration__reference_help = (): string => "Optional for Qwen Base; required for Pocket. Each file must be at most 16 MiB; the selected audio must total at most 30 seconds. WAV, MP3 and FLAC work directly as a single reference. Other formats and concatenation require browser decoding. Use only voices you have permission to use.";

export const audioGeneration__reference_library_full = (): string => "Reference memory is full (up to 32 files / 64 MiB). Delete unused references before adding more.";

export const audioGeneration__reference_required = (): string => "Pocket requires a reference voice. Choose an audio file and try again.";

export const audioGeneration__reference_too_large = (): string => "Each input file or recording must be no larger than 16 MiB.";

export const audioGeneration__reference_too_long = (): string => "Selected reference audio exceeds 30 seconds in total. Deselect clips or use shorter files. Nothing was trimmed automatically.";

export const audioGeneration__reference_usage_notes = (): string => "About selecting and combining references";

export const audioGeneration__reference_voice = (): string => "Reference voice";

export const audioGeneration__reinitialize_runtime = (): string => "Reinitialize runtime";

export const audioGeneration__reinitialize_runtime_help = (): string => "After a runtime error, reinitialize without reloading this page. Saved models, text and audio history are kept. Other active tasks are not interrupted.";

export const audioGeneration__reinitializing_runtime = (): string => "Reinitializing runtime…";

export const audioGeneration__requested_profile = (): string => "Requested runtime profile";

export const audioGeneration__requesting_microphone = (): string => "Waiting for microphone permission…";

export const audioGeneration__runtime_audio = (): string => "Use selected runtime profile (experimental)";

export const audioGeneration__runtime_settings = (): string => "Runtime settings";

export const audioGeneration__runtime_unavailable = (): string => "Open Models and runtime to select an available runtime and import a matching model pair.";

export const audioGeneration__sampling_help = (): string => "Token sampling controls apply to Qwen’s backbone. Top K, top P and seed also pass to the native audio helper. Pocket ignores token sampling and uses its native defaults. Temperature 0 does not guarantee deterministic audio. Step counts are not a predicted completion percentage or a fixed duration.";

export const audioGeneration__save_wav = (): string => "Save WAV";

export const audioGeneration__seed = (): string => "Seed (4294967295 = random)";

export const audioGeneration__selected_references = (): string => "Selected references";

export const audioGeneration__settings = (): string => "Settings";

export const audioGeneration__show_all_llama_cpp_browser_models = (): string => "Show all stored models for llama.cpp in the browser";

export const audioGeneration__show_all_models = (): string => "Choose from all models";

export const audioGeneration__step_limit_help = (): string => "The step limit is a safety ceiling, not a target length. Generation stops earlier when the model finishes. Raising it permits longer speech but can increase waiting time if the model does not stop.";

export const audioGeneration__steps_completed = ({ completed, maximum }: { completed: number; maximum: number }): string => `${completed} / ${maximum} steps (limit)`;

export const audioGeneration__stop_and_use_recording = (): string => "Stop and use recording";

export const audioGeneration__stop_generation = (): string => "Stop";

export const audioGeneration__stopping = (): string => "Stopping and releasing the model…";

export const audioGeneration__text_copied = (): string => "Text copied";

export const audioGeneration__unsupported_model = (): string => "This model pair does not expose a supported audio-generation pipeline. Choose matching Qwen3-TTS Base or Pocket files, not a chat model or vision projector.";

export const audioGeneration__waiting = (): string => "Waiting for the inference lane…";

export const binaryObjects__binary_objects = (): string => 'Binary Objects';

export const binaryObjects__close_with_escape = (): string => 'Close (Esc)';

export const binaryObjects__copy_name = (): string => 'Copy Name';

export const binaryObjects__date = (): string => 'Date';

export const binaryObjects__delete = (): string => 'Delete';

export const binaryObjects__download = (): string => 'Download';

export const binaryObjects__file_type_cannot_be_previewed = (): string => 'This file type cannot be previewed directly.';

export const binaryObjects__loading = (): string => 'LOADING...';

export const binaryObjects__loading_more = (): string => 'Loading more... (click to load manually)';

export const binaryObjects__loading_objects = (): string => 'Loading objects...';

export const binaryObjects__manage_persisted_files = (): string => 'Manage and browse persisted files';

export const binaryObjects__name = (): string => 'Name';

export const binaryObjects__no_objects_found = (): string => 'No objects found';

export const binaryObjects__preview_unavailable = (): string => 'Preview Unavailable';

export const binaryObjects__reset_zoom = (): string => 'Reset Zoom';

export const binaryObjects__search_by_name_id_or_type = (): string => 'Search by name, ID, or type...';

export const binaryObjects__size = (): string => 'Size';

export const binaryObjects__unnamed = (): string => 'Unnamed';

export const binaryObjects__zoom_in = (): string => 'Zoom In';

export const binaryObjects__zoom_out = (): string => 'Zoom Out';

export const blockMarkdown__allow_all_external_images_in_this_session = (): string => 'Allow all external images in this session';

export const blockMarkdown__code = (): string => 'Code';

export const blockMarkdown__copied = (): string => 'Copied';

export const blockMarkdown__copy_code = (): string => 'Copy code';

export const blockMarkdown__copy_source = (): string => 'Copy Source';

export const blockMarkdown__external_image = (): string => 'External Image';

export const blockMarkdown__failed_to_embed_metadata_in_image = (): string => 'Failed to embed metadata in image.';

export const blockMarkdown__failed_to_load_image = (): string => 'Failed to load image';

export const blockMarkdown__failed_to_render_mermaid_diagram = (): string => 'Failed to render mermaid diagram';

export const blockMarkdown__image_not_found_in_storage = (): string => 'Image not found in storage';

export const blockMarkdown__invalid_image_block_data = (): string => 'Invalid Image Block Data';

export const blockMarkdown__preview = (): string => 'Preview';

export const blockMarkdown__split_view = (): string => 'Split View';

export const blockMarkdown__toggle_line_wrap = (): string => 'Toggle line wrap';

export const blockMarkdown__unknown_token_type = ({ tokenType }: { tokenType: string }): string => `Unknown token type: ${tokenType}`;

export const chatApproval__allow_action = ({ actionLabel }: { actionLabel: string }): string => `Allow ${actionLabel}?`;

export const chatApproval__allow_for_this_chat = (): string => 'Allow for this chat';

export const chatApproval__allow_globally = (): string => 'Allow globally';

export const chatApproval__allow_once = (): string => 'Allow once';

export const chatApproval__deny = (): string => 'Deny';

export const chatApproval__get_wikipedia_page = (): string => 'Get Wikipedia page';

export const chatApproval__keyword_label = (): string => 'Keyword:';

export const chatApproval__page_id_label = (): string => 'Page ID:';

export const chatApproval__search_wikipedia = (): string => 'Search Wikipedia';

export const chatGenerationFlow__attachments_cannot_be_saved = (): string => 'Attachments cannot be saved';

export const chatGenerationFlow__cancel = (): string => 'Cancel';

export const chatGenerationFlow__continue_anyway = (): string => 'Continue anyway';

export const chatGenerationFlow__generation_failed_in_chat = ({ chatTitle }: { chatTitle: string }): string => `Generation failed in "${chatTitle}"`;

export const chatGenerationFlow__local_storage_attachments_are_only_available_during_this_session = (): string => 'You are using Local Storage, which has a 5MB limit. Attachments will be available during this session but will NOT be saved to your history. Switch to OPFS storage in Settings to enable permanent saving.';

export const chatGenerationFlow__no_image_generation_model_was_found = (): string => 'No image generation model found (starting with x/z-image-turbo:).';

export const chatGenerationFlow__view = (): string => 'View';

export const chatHistoryFlow__fork_of_chat = ({ chatTitle }: { chatTitle: string }): string => `Fork of ${chatTitle}`;

export const chatModelFetch__failed_to_fetch_models_for_resolution = (): string => 'Failed to fetch models for resolution';

export const contextCompact__aborted = (): string => 'Aborted.';

export const contextCompact__applying_compact_branch = (): string => 'Applying compact branch.';

export const contextCompact__balanced = (): string => 'Balanced';

export const contextCompact__building_compact_request = (): string => 'Building compact request.';

export const contextCompact__cancel = (): string => 'Cancel';

export const contextCompact__compact = (): string => 'Compact';

export const contextCompact__compact_context = (): string => 'Compact Context';

export const contextCompact__compact_now = (): string => 'Compact Now';

export const contextCompact__compact_prompt = (): string => 'Compact Prompt';

export const contextCompact__compacting_context = (): string => 'Compacting context';

export const contextCompact__compacting_context_failed = (): string => 'Compacting context failed';

export const contextCompact__compacting_will_condense_messages_into_a_single_summary = ({ count }: { count: number }): string => (
  `Compacting will condense the first ${count} messages into a single summary. This reduces token usage while preserving the core context.`
);

export const contextCompact__complete = (): string => 'Complete.';

export const contextCompact__deep = (): string => 'Deep';

export const contextCompact__editable_prompt = (): string => 'Editable Prompt';

export const contextCompact__generating_compact_context_with_characters_received = ({ outputChars }: { outputChars: number }): string => (
  `Generating Compact Context, ${outputChars} chars received.`
);

export const contextCompact__memory_reconfiguration = (): string => 'Memory Reconfiguration';

export const contextCompact__messages_to_keep = (): string => 'Messages to keep';

export const contextCompact__more_context = (): string => 'More Context';

export const contextCompact__more_history = (): string => 'More History';

export const contextCompact__preparing_messages_and_keeping_recent_messages = ({ compactedMessageCount, suffixMessageCount }: { compactedMessageCount: number; suffixMessageCount: number }): string => (
  `Preparing ${compactedMessageCount} messages, keeping ${suffixMessageCount}.`
);

export const contextCompact__requires_a_configured_model_and_endpoint = (): string => 'Compact Context requires a configured model and endpoint.';

export const contextCompact__response_was_empty = (): string => 'Compact Context response was empty.';

export const contextCompact__to_compact = ({ count }: { count: number }): string => `${count} To Compact`;

export const contextCompact__to_keep = ({ count }: { count: number }): string => `${count} To Keep`;

export const contextCompact__waiting_for_the_model = (): string => 'Waiting for the model.';

export const dataDeletion__advanced_mode = (): string => 'Advanced mode';

export const dataDeletion__checked_selectors_matching_entries = (): string => 'Shows entries matched by the checked selectors.';

export const dataDeletion__choose_a_preset_or_select_items_individually = (): string => 'Choose a preset or select items individually, then review the preview before deleting.';

export const dataDeletion__clear_all_selections = (): string => 'Clear all selections';

export const dataDeletion__delete_application_data = (): string => 'Delete application data';

export const dataDeletion__delete_data_matched_by_selected_selectors = ({ selectedCount, storageType }: { selectedCount: number; storageType: string }): string => (
  `This will delete data matched by ${selectedCount} selected selector(s) for this origin. Current storage provider: ${storageType}.`
);

export const dataDeletion__delete_selected_data = (): string => 'Delete selected data';

export const dataDeletion__delete_selected_data_and_reload = (): string => 'Delete selected data and reload';

export const dataDeletion__delete_selected_data_question = (): string => 'Delete selected data?';

export const dataDeletion__deletion_preview = (): string => 'Deletion preview';

export const dataDeletion__developer_focused_deletion_controls_for_naidan_storage_selectors = (): string => 'Developer-focused deletion controls for Naidan storage selectors.';

export const dataDeletion__factory_reset = (): string => 'Factory Reset';

export const dataDeletion__no_matching_entries = (): string => 'No matching entries.';

export const dataDeletion__not_available_in_this_runtime = (): string => 'Not available in this runtime';

export const dataDeletion__preview_entries = (): string => 'Preview entries';

export const dataDeletion__scanning_storage = (): string => 'Scanning storage...';

export const dataDeletion__select_all = (): string => 'Select all';

export const dataDeletion__select_at_least_one_deletion_selector = (): string => 'Select at least one deletion selector.';

export const dataDeletion__select_factory_reset_items = (): string => 'Select factory reset items';

export const dataDeletion__selection_presets = (): string => 'Selection presets';

export const endpointTypeDescription__connect_to_an_ollama_server = (): string => 'Connect to an Ollama server';

export const endpointTypeDescription__connect_to_an_openai_compatible_api = (): string => 'Connect to an OpenAI-compatible API';

export const endpointTypeDescription__run_gguf_models_in_this_browser = (): string => 'Run GGUF models in this browser';

export const endpointTypeDescription__run_onnx_models_in_this_browser = (): string => 'Run ONNX models in this browser';

export const endpointTypeDescription__use_models_built_into_your_browser = (): string => 'Use models built into your browser';

export const endpointTypeDescription__use_models_from_a_registered_connection = (): string => 'Use models from a registered connection';

export const fileExplorer__add = (): string => 'Add';
