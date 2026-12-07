export const liveConversation__model_finished_before_all_input = (): string => "The model ended the session before all planned input was sent.";

export const liveConversation__model_inventory_failed = (): string => 'Could not find the selected model. Refresh the model list or choose another model.';

export const liveConversation__model_load_estimate_uses_stage_weights = (): string => "Estimated progress through model preparation and loading.";

export const liveConversation__model_loaded = (): string => 'Model loaded';

export const liveConversation__model_loading_time = (): string => 'Model loading (last load)';

export const liveConversation__model_preference_failed = (): string => 'Could not save the model selection. You can still use it for this conversation.';

export const liveConversation__model_read_bytes = ({ loaded, total }: { loaded: string, total: string }): string => `Read ${loaded} / ${total} MiB`;

export const liveConversation__model_setup = (): string => 'Choose a model and its companion file together. These conversations require a WebGPU JSPI runtime.';

export const liveConversation__mute_microphone = (): string => 'Mute microphone';

export const liveConversation__mute_playback = (): string => 'Mute playback (still generates audio)';

export const liveConversation__new_conversation = (): string => 'New conversation';

export const liveConversation__new_conversation_confirmation = (): string => 'Start a new conversation? The current conversation, draft, queued messages, retained audio, investigation input and investigation results will be cleared. The loaded model stays in memory. To switch models, load the selected model separately. Files written by the browser shell are not deleted.';

export const liveConversation__no_folder = (): string => 'Choose an existing folder';

export const liveConversation__no_text_recognized = (): string => "No text was recognized. Listen to the input audio and try another model.";

export const liveConversation__open_transcription_tools = (): string => "Open transcription";

export const liveConversation__output_audio_cannot_keep_up = (): string => 'Response audio could not keep up. The conversation stopped. Start again.';

export const liveConversation__output_audio_length = (): string => 'Output audio length';

export const liveConversation__output_channels = (): string => 'Generate for the next response';

export const liveConversation__output_lateness_includes_input_and_queue = (): string => "Output lateness is measured from the matching input’s scheduled time to receipt of its output, excluding the initial frame. It includes input scheduling, processing queues and delivery; it is not the time to a spoken reply.";

export const liveConversation__overall_model_load_estimate = (): string => "Overall estimate";

export const liveConversation__partial_audio = (): string => 'Partial audio from an interrupted turn';

export const liveConversation__partial_conversation_audio = (): string => 'This audio may contain only part of the conversation.';

export const liveConversation__partial_generation_saved = (): string => 'This result contains the audio generated before cancellation or failure.';

export const liveConversation__partial_microphone_recording = (): string => "This recording may be incomplete. Listen to the audio to check it.";

export const liveConversation__peak_volume_help = (): string => "Apply one multiplier to the entire recording so its peak reaches 80%. The multiplier stays constant throughout. Silence is left unchanged.";

export const liveConversation__pending_failed = (): string => 'The message could not be sent. Review it and retry, or remove it from the queue.';

export const liveConversation__pending_input_audio = (): string => "Pending input";

export const liveConversation__pending_limit = (): string => 'You can queue up to 8 messages. Your draft has been kept.';

export const liveConversation__pending_messages = (): string => 'Send after the response';

export const liveConversation__playback_muted = (): string => 'Playback muted';

export const liveConversation__playing = (): string => 'Playing response';

export const liveConversation__prepare_next_message = (): string => 'You can prepare the next message while the model responds. Send queues it; the microphone interrupts.';

export const liveConversation__preparing_audio = (): string => 'Preparing audio…';

export const liveConversation__preparing_model = (): string => 'Preparing the model…';

export const liveConversation__preparing_output_audio = (): string => "Preparing output audio…";

export const liveConversation__preparing_runtime = (): string => 'Preparing the runtime…';

export const liveConversation__preview_image = ({ name }: { name: string }): string => `Preview image: ${name}`;

export const liveConversation__processing_after_input = (): string => "Processing after input";

export const liveConversation__processing_remaining_input = (): string => "Processing remaining input…";

export const liveConversation__random_seed = (): string => 'Random seed';

export const liveConversation__reading_model_file = (): string => 'Reading the model file…';

export const liveConversation__ready = (): string => 'Ready for your next turn';

export const liveConversation__ready_for_continuous_conversation = (): string => 'The model is ready. Start the conversation below.';

export const liveConversation__ready_to_talk = (): string => 'Ready. Talk, type a message, or add an image or audio file.';

export const liveConversation__real_time_input_pacing_help = (): string => "Sends the file at its original audio pace. Pacing waits count toward execution time; this does not capture a microphone or play audio live.";

export const liveConversation__real_time_pace = (): string => "Real-time pace";

export const liveConversation__recognition_language = (): string => "Audio language";

export const liveConversation__recorded_audio = (): string => 'Recorded audio';

export const liveConversation__recorded_microphone_audio = (): string => "Recorded audio";

export const liveConversation__recording = (): string => 'Recording — press finish to send';

export const liveConversation__recording_limit_reached = (): string => "Recording stopped at the 3-minute limit.";

export const liveConversation__refresh_folders = (): string => 'Refresh folders';

export const liveConversation__release_model = (): string => 'Release model';

export const liveConversation__release_model_confirmation = (): string => 'Release the model from memory? Any active response and queued messages will stop. Starting again will reload the model. Downloaded model files and browser shell files will remain.';

export const liveConversation__release_to_change_session_setup = (): string => 'To change the instructions or folder permissions, release the model and start again.';

export const liveConversation__releasing_model = (): string => 'Releasing model…';

export const liveConversation__remaining_conditions_not_run = ({ count }: { count: number }): string => `${count} remaining conditions were not run.`;

export const liveConversation__remove = (): string => 'Remove';

export const liveConversation__remove_audio_to_talk = (): string => 'Remove the attached audio file before using the microphone';

export const liveConversation__responding = (): string => 'Generating a response…';

export const liveConversation__response_condition_progress = ({ completed, total }: { completed: number, total: number }): string => `Processed ${completed} of ${total} conditions`;

export const liveConversation__response_microphone_recording_help = (): string => "Record up to 3 minutes, even before loading a model. After stopping, choose Generate response to send the recording to the model. This is separate from a live conversation.";

export const liveConversation__retained_conversation_audio = (): string => 'Retained conversation audio';

export const liveConversation__retained_conversation_audio_help = (): string => 'End the conversation before replaying. Input audio contains PCM accepted for sending to the model; it does not prove the model consumed every sample. After a stop or failure, it may include queued or unfinished input. Response audio is the model output before playback.';

export const liveConversation__retry_pending = (): string => 'Retry';

export const liveConversation__run_total = (): string => 'Run total, including input preparation';

export const liveConversation__runtime_loading_bytes = ({ fetched, loaded, total }: { fetched: string, loaded: string, total: string }): string => `Fetched ${fetched} MiB · Wasm ${loaded} / ${total} MiB`;

export const liveConversation__save_input_audio_wav = (): string => 'Save input WAV';

export const liveConversation__save_investigation_zip = (): string => "Save ZIP";

export const liveConversation__save_recorded_audio = (): string => "Save recording as WAV";

export const liveConversation__save_response_wav = (): string => 'Save response WAV';

export const liveConversation__save_submitted_input_wav = (): string => 'Save the submitted input as WAV';

export const liveConversation__send = (): string => 'Send';

export const liveConversation__send_after_response = (): string => 'Send after the response';

export const liveConversation__sending_input_audio = (): string => "Sending input audio…";

export const liveConversation__session_ended = (): string => 'Conversation ended';

export const liveConversation__session_setup = (): string => 'Session setup';

export const liveConversation__set_volume_multiplier = (): string => "Set a multiplier";

export const liveConversation__setting_unknown = (): string => "Not observed";

export const liveConversation__shell_in_browser = (): string => 'Shell in browser';

export const liveConversation__speech_cpp_in_browser = (): string => "speech.cpp in the browser";

export const liveConversation__speech_model_setup = (): string => 'Select one Haru dialogue GGUF model file. After loading, start a continuous voice conversation.';

export const liveConversation__speech_requires_hosted_version = (): string => 'Speech conversation requires the hosted version.';

export const liveConversation__speech_runtime_unavailable = (): string => 'Speech conversation is unavailable in this environment.';

export const liveConversation__speech_sdk_not_available = (): string => 'Speech conversation runtime is not installed in this version yet.';

export const liveConversation__start_continuous_conversation = (): string => 'Start conversation';

export const liveConversation__start_microphone_recording = (): string => "Start recording";

export const liveConversation__start_recording = (): string => 'Start recording';

export const liveConversation__start_session = (): string => 'Start session';

export const liveConversation__starting_dialogue = (): string => "Starting dialogue…";

export const liveConversation__stop_and_send = (): string => 'Finish speaking and send';

export const liveConversation__stop_continuous_conversation = (): string => 'Stop conversation';

export const liveConversation__stop_microphone_recording = (): string => "Stop recording";

export const liveConversation__stop_response = (): string => 'Interrupt';

export const liveConversation__stopping = (): string => 'Stopping safely…';

export const liveConversation__submitted_input_audio = (): string => "Input audio sent";

export const liveConversation__talk = (): string => 'Talk';

export const liveConversation__text_input = (): string => 'Text input';

export const liveConversation__text_to_speech = (): string => 'Text → speech';

export const liveConversation__text_to_speech_unavailable = (): string => 'Text-to-speech investigation is not yet available for this model.';

export const liveConversation__time_to_first_output = (): string => 'First output after generation starts';

export const liveConversation__timings = (): string => 'Timings';

export const liveConversation__transcribe_again = (): string => "Transcribe again";

export const liveConversation__transcribe_audio_file = (): string => "Transcribe audio";

export const liveConversation__transcribe_audio_file_help = (): string => "Transcribe an audio file or microphone recording with the loaded model and inspect the transcript and processing time.";

export const liveConversation__transcribe_file = (): string => "Transcribe";

export const liveConversation__transcribe_my_audio = (): string => 'Transcribe my audio on this turn';

export const liveConversation__transcribing = (): string => 'Transcribing with the same model…';

export const liveConversation__transcribing_audio_file = (): string => "Transcribing…";

export const liveConversation__transcript = (): string => 'Input transcript';

export const liveConversation__transcription_cancelled = (): string => "Transcription cancelled.";

export const liveConversation__transcription_copied = (): string => "Copied";

export const liveConversation__transcription_cost = (): string => 'Optional extra inference with the same model before answering. Audio is understood directly even when this is off.';

export const liveConversation__transcription_model_is_not_for_conversation = (): string => "This is a recognition model. Open the investigation tools to transcribe an audio file or microphone recording.";

export const liveConversation__transcription_model_limit = (): string => "The model reached its processing limit. Try shorter audio.";

export const liveConversation__transcription_model_required = (): string => "Select and load a model that supports transcription.";

export const liveConversation__transcription_processing_time = (): string => "Transcription processing time";

export const liveConversation__transcription_processing_time_help = (): string => "Elapsed time from handing audio to the recognizer until it finishes, including transfer and input copying. Model loading and input preparation are measured separately.";

export const liveConversation__transcription_result = (): string => "Transcript";

export const liveConversation__unmute_microphone = (): string => 'Unmute microphone';

export const liveConversation__unmute_playback = (): string => 'Unmute playback';

export const liveConversation__voice = (): string => 'Voice';

export const liveConversation__voice_message = (): string => 'Voice message';

export const liveConversation__voice_response = (): string => 'Voice response';

export const liveConversation__wait_for_response_after_input = ({ seconds }: { seconds: number }): string => `Send ${seconds} seconds of silence after the input to allow a response. The same input stays ready for another run.`;

export const liveConversation__waiting_for_audio = (): string => 'Waiting for audio';

export const liveConversation__wav_contains_generated_audio = (): string => 'The WAV contains model output before playback. You can compare it in another player or share it for investigation.';

export const liveConversation__wesh_help = (): string => 'Choose a folder before starting. Every command requires approval. Only /workspace is mounted; chat data is not exposed.';

export const liveConversation__wesh_tools = (): string => 'Allow Wesh tool requests';

export const liveConversation__working = (): string => 'Running approved commands…';

export const liveConversation__you = (): string => 'You';

export const llamaCppBrowserDownloads__active_downloads = ({ count }: { count: number }): string => `${count} active`;

export const llamaCppBrowserDownloads__all = (): string => "All";

export const llamaCppBrowserDownloads__approximately_size = ({ size }: { size: string }): string => `About ${size}`;

export const llamaCppBrowserDownloads__change_default_model = (): string => "Change the default model?";

export const llamaCppBrowserDownloads__check_download_contents = (): string => 'Check contents';

export const llamaCppBrowserDownloads__checking_hugging_face = (): string => "Checking Hugging Face…";

export const llamaCppBrowserDownloads__clear_search = (): string => "Clear search";

export const llamaCppBrowserDownloads__default_model = (): string => "Default model";

export const llamaCppBrowserDownloads__details = (): string => "Details";

export const llamaCppBrowserDownloads__download = (): string => "Download";

export const llamaCppBrowserDownloads__download_contents = (): string => 'Download contents';

export const llamaCppBrowserDownloads__endpoint_type = (): string => "Endpoint type";

export const llamaCppBrowserDownloads__global_settings_scope = (): string => "This changes the default settings. Chats and groups with their own settings are not changed.";

export const llamaCppBrowserDownloads__in_use = (): string => "In use";

export const llamaCppBrowserDownloads__memory = (): string => "Memory";

export const llamaCppBrowserDownloads__model_catalog = (): string => 'Model catalog';

export const llamaCppBrowserDownloads__no_matching_models = (): string => "No matching models";

export const llamaCppBrowserDownloads__not_set = (): string => "Not set";

export const llamaCppBrowserDownloads__pause = (): string => "Pause";

export const llamaCppBrowserDownloads__paused = (): string => "Download paused";

export const llamaCppBrowserDownloads__pausing = (): string => "Pausing…";

export const llamaCppBrowserDownloads__plan_needs_review = (): string => "The suggested files could not be selected. Check the download contents or choose files using the repository input.";

export const llamaCppBrowserDownloads__queue_position = ({ position }: { position: number }): string => `Waiting · ${position} in queue`;

export const llamaCppBrowserDownloads__refresh_download_contents = (): string => 'Refresh contents';

export const llamaCppBrowserDownloads__required_companion_included = (): string => "Required companion included";

export const llamaCppBrowserDownloads__resume = (): string => "Resume";

export const llamaCppBrowserDownloads__retry = (): string => "Retry";

export const llamaCppBrowserDownloads__save_file_to_device = (): string => "Save file to device";

export const llamaCppBrowserDownloads__set_as_default = (): string => "Set as default";

export const llamaCppBrowserDownloads__settings_changed_review_again = (): string => "Settings changed while this dialog was open. Review the new values and try again.";

export const llamaCppBrowserDownloads__total = (): string => "Total";

export const llamaCppBrowserDownloads__use_this_model = (): string => "Use this model";

export const llamaCppBrowserDownloads__waiting = (): string => "Waiting";

export const llamaCppBrowser__approximately_gb = ({ size }: { size: string }): string => `About ${size} GB`;

export const llamaCppBrowser__automatic_profile = ({ profile }: { profile: string | undefined }): string => profile === undefined ? 'Automatic' : `Automatic (${profile})`;

export const llamaCppBrowser__automatic_profile_description = (): string => "Automatically use WebGPU when supported; otherwise use a compatible CPU profile.";

export const llamaCppBrowser__automatic_recommended = (): string => "Automatic (recommended)";

export const llamaCppBrowser__check_browser_support = (): string => 'Check browser support';

export const llamaCppBrowser__checking_browser_support = (): string => 'Checking browser support…';

export const llamaCppBrowser__checking_model_files = (): string => "Checking model files…";

export const llamaCppBrowser__choose_gguf_files = (): string => "Choose GGUF files";

export const llamaCppBrowser__choose_model_folder = (): string => "Choose model folder";

export const llamaCppBrowser__context_size = (): string => "Context size (tokens)";

export const llamaCppBrowser__delete_model = (): string => "Delete model";

export const llamaCppBrowser__delete_model_confirmation = (): string => "Delete this model from this browser? The original file is not changed.";

export const llamaCppBrowser__drop_model_folders_or_gguf_files_here = (): string => "Drop model folders or GGUF files here";

export const llamaCppBrowser__endpoint_label = (): string => "llama.cpp in the browser";

export const llamaCppBrowser__files_changed_review_before_deleting = (): string => "Deletion stopped because the files changed. Review the list before trying again.";

export const llamaCppBrowser__files_to_delete = (): string => "Files to delete";

export const llamaCppBrowser__generating = (): string => "Generating";

export const llamaCppBrowser__gguf_files_only = (): string => "Choose GGUF model files (.gguf).";

export const llamaCppBrowser__gguf_model_files = (): string => "GGUF model files";

export const llamaCppBrowser__image_chat_requires_matching_projector = (): string => "For images, include a matching mmproj GGUF in the model folder. Audio and video inputs are not supported.";

export const llamaCppBrowser__import_downloaded_gguf = (): string => "Import a downloaded GGUF file. Model files stay in this browser.";

export const llamaCppBrowser__import_gguf = (): string => "Import GGUF";

export const llamaCppBrowser__import_then_select = (): string => "After importing, select this provider and the file name in the chat model selector. Duplicate file names must be deleted before replacement.";

export const llamaCppBrowser__imported_models = (): string => "Imported models";

export const llamaCppBrowser__importing = (): string => "Importing model";

export const llamaCppBrowser__inference_settings = (): string => "Inference settings";

export const llamaCppBrowser__initializing = (): string => "Initializing runtime";

export const llamaCppBrowser__loading = (): string => "Loading model";

export const llamaCppBrowser__loading_model_list = (): string => "Loading model list";

export const llamaCppBrowser__manage_gguf_models = (): string => "Manage GGUF models";

export const llamaCppBrowser__memory_estimate_gib = ({ memory }: { memory: string }): string => `Memory estimate: ${memory} GiB`;

export const llamaCppBrowser__no_compatible_runtime = (): string => 'No compatible runtime is available in this browser.';

export const llamaCppBrowser__no_imported_models = (): string => "No GGUF models have been imported.";

export const llamaCppBrowser__not_checked = (): string => "Not checked";

export const llamaCppBrowser__operation_failed = (): string => "Operation failed. The code below can be reported with [llama-cpp-browser] console logs.";

export const llamaCppBrowser__or_choose_files_from_your_device = (): string => "Or choose downloaded files from your device.";
