export const launcher__back = (): string => "Back";

export const launcher__categories = (): string => "Categories";

export const launcher__chat = (): string => "Chat";

export const launcher__close = (): string => "Close";

export const launcher__connect_and_run_multiple_steps = (): string => "Connect and run multiple steps";

export const launcher__create = (): string => "Create";

export const launcher__create_images_from_text = (): string => "Create images from text";

export const launcher__create_subtitles_and_edit_video = (): string => "Create and edit subtitles for audio and video";

export const launcher__developer_tools = (): string => "Developer tools";

export const launcher__edit = (): string => "Edit";

export const launcher__features = (): string => "Features";

export const launcher__find_a_feature = (): string => "Find a feature";

export const launcher__image_generation = (): string => "Image generation";

export const launcher__live_conversation = (): string => "Live conversation";

export const launcher__long_form_dictation = (): string => "Long-form dictation";

export const launcher__more_features = (): string => "More features";

export const launcher__no_matching_features = (): string => "No matching features";

export const launcher__perform_a_script_with_multiple_voices = (): string => "Perform a script with multiple voices";

export const launcher__read_text_in_a_voice_you_choose = (): string => "Read text in a voice you choose";

export const launcher__recording_enhancement = (): string => "Recording enhancement";

export const launcher__reduce_noise_and_echo_in_recordings = (): string => "Reduce noise and echo in recordings";

export const launcher__return_to_your_conversation = (): string => "Return to your conversation";

export const launcher__speak_and_write = (): string => "Speak and write";

export const launcher__talk_with_ai_using_your_voice = (): string => "Talk with AI using your voice";

export const launcher__translate_text_into_another_language = (): string => "Translate text into another language";

export const launcher__translation = (): string => "Translation";

export const launcher__turn_recordings_and_videos_into_text = (): string => "Turn recordings and videos into text";

export const launcher__video_and_subtitle_editing = (): string => "Subtitle editor";

export const launcher__workflows = (): string => "Workflows";

export const launcher__write_by_speaking = (): string => "Write by speaking";

export const liveConversation__add_attachment = (): string => 'Add an attachment';

export const liveConversation__allow_shell_tools = (): string => 'Allow browser shell tools';

export const liveConversation__allow_writes = (): string => 'Allow writes to this folder';

export const liveConversation__answer_text = (): string => 'Answer text';

export const liveConversation__applied_volume_multiplier = (): string => "Applied multiplier";

export const liveConversation__approval = (): string => 'Waiting for tool approval';

export const liveConversation__approval_required = (): string => 'Review the commands before continuing';

export const liveConversation__approve_commands = (): string => 'Approve the listed commands';

export const liveConversation__as_fast_as_possible = (): string => "As fast as possible";

export const liveConversation__assistant = (): string => 'Model';

export const liveConversation__attach_images = (): string => 'Attach images to the next turn';

export const liveConversation__attachment_limits = (): string => 'Attach up to 4 images and 1 audio file (16 MiB each). Audio must be at most 3 minutes and supported by this browser.';

export const liveConversation__audio_details = (): string => 'Audio details';

export const liveConversation__audio_details_help = (): string => 'Measured from the samples sent to the model. Replay uses those same samples, after conversion to mono and the model sample rate. No loudness normalization is applied.';

export const liveConversation__audio_file = (): string => 'Audio file';

export const liveConversation__audio_file_generation_unavailable = (): string => 'Audio-file investigation is not yet available for the selected model.';

export const liveConversation__audio_file_limits = (): string => 'Choose one audio file, up to 16 MiB and 180 seconds.';

export const liveConversation__audio_input_method = (): string => "Audio input";

export const liveConversation__audio_retention_failed = (): string => 'Could not keep this audio for replay. The conversation can continue.';

export const liveConversation__audio_retention_limit = (): string => 'The 64 MiB audio retention limit was reached. This audio will not be kept for replay; the conversation can continue.';

export const liveConversation__audio_sent_to_model = (): string => 'Audio sent to the model';

export const liveConversation__audio_statistics = ({ seconds, sampleRate, peak, rms, clipped }: { seconds: string, sampleRate: number, peak: string, rms: string, clipped: number }): string => `${seconds}s · ${sampleRate} Hz · peak ${peak} · RMS ${rms} · clipped ${clipped}`;

export const liveConversation__audio_to_response = (): string => 'Audio → response';

export const liveConversation__audio_to_transcription = (): string => "Audio → transcription";

export const liveConversation__automatic_recognition_language = (): string => "Automatic / model default";

export const liveConversation__back_to_chats = (): string => 'Back to chats';

export const liveConversation__cancel_generation = (): string => 'Cancel generation';

export const liveConversation__cancel_model_loading = (): string => 'Cancel loading';

export const liveConversation__cancel_pending = (): string => 'Remove from queue';

export const liveConversation__cancel_transcription = (): string => "Cancel transcription";

export const liveConversation__capture_processing = (): string => "Browser audio processing";

export const liveConversation__catch_up_input_frames = (): string => "Catch-up input frames";

export const liveConversation__channels_and_playback = (): string => 'Channels and playback';

export const liveConversation__channels_help = (): string => 'Captured when you send or start talking. Queued messages keep their choices. Changing channels does not reload the model.';

export const liveConversation__checking_loaded_model = (): string => "Checking loaded model…";

export const liveConversation__checking_model = (): string => "Checking model…";

export const liveConversation__choose_a_valid_seed = (): string => 'Choose a whole-number seed of 0 or greater in investigation settings.';

export const liveConversation__choose_a_valid_session_duration = (): string => 'In settings, choose a maximum conversation length between 1 and 3600 seconds.';

export const liveConversation__choose_audio_file = (): string => 'Choose an audio file';

export const liveConversation__choose_model = (): string => 'Choose a local model';

export const liveConversation__choose_output_channel = (): string => 'Choose voice, text, or both for the next response.';

export const liveConversation__clear_conversation = (): string => 'Clear conversation';

export const liveConversation__clear_investigation_record = (): string => "Clear record";

export const liveConversation__close_settings = (): string => 'Close settings';

export const liveConversation__closing = (): string => 'Ending session…';

export const liveConversation__compare_the_same_audio = (): string => 'Run the same audio through the loaded model, then listen to or save the response. No microphone is used.';

export const liveConversation__comparison_audio_retention_limit = (): string => "Generation stopped at the audio retention limit. Only audio that could be retained is available.";

export const liveConversation__comparison_retention_limit_reached = (): string => "Generation stopped at the comparison retention limit.";

export const liveConversation__continuous_audio_session = (): string => 'Continuous audio session';

export const liveConversation__continuous_conversation = (): string => 'Continuous conversation';

export const liveConversation__continuous_conversation_help = (): string => 'Headphones are recommended. When the microphone is ready, speak briefly, then wait for a reply without stopping. Stop conversation ends the entire conversation, including the reply. Text input, attachments, transcription and shell tools are unavailable in microphone conversations.';

export const liveConversation__continuous_conversation_running = (): string => 'Conversation running';

export const liveConversation__conversation = (): string => 'Conversation';

export const liveConversation__conversation_and_responses = (): string => 'Talk with the selected model';

export const liveConversation__conversation_language = (): string => 'Conversation language';

export const liveConversation__conversation_language_help = (): string => 'To set the conversation language, also enter instructions. If the instructions are empty, the model may respond in another language.';

export const liveConversation__conversation_settings = (): string => 'Conversation settings';

export const liveConversation__conversation_stopped = (): string => 'Conversation stopped; the model remains loaded';

export const liveConversation__conversation_time_limit_reached = (): string => 'The conversation reached its time limit. Start again to continue.';

export const liveConversation__copy_transcription = (): string => "Copy full text";

export const liveConversation__could_not_copy_transcription = (): string => "Could not copy the transcript. Select the text and copy it manually.";

export const liveConversation__creating_investigation_zip = (): string => "Creating ZIP…";

export const liveConversation__ctrl_or_cmd_enter_to_send = (): string => 'Ctrl / Cmd + Enter to send';

export const liveConversation__deny_commands = (): string => 'Decline commands';

export const liveConversation__diagnostics = (): string => 'Diagnostics';

export const liveConversation__dialogue_start_ready_time = (): string => "Dialogue start completion";

export const liveConversation__discard_microphone_recording = (): string => "Discard recording";

export const liveConversation__discarded = (): string => 'Discarded from model memory';

export const liveConversation__download_then_start = (): string => 'Download a model from the catalog, or select an existing one, then start the conversation. You can prepare a message below.';

export const liveConversation__draft_channel_disabled = (): string => 'This draft includes a disabled or unsupported input channel. Enable it or remove the attachment before sending.';

export const liveConversation__drop_attachments = (): string => 'Drop images or an audio file';

export const liveConversation__drop_or_choose_audio = (): string => 'Drop an audio file here, or choose one.';

export const liveConversation__edit_pending_message = (): string => 'Next message';

export const liveConversation__empty_conversation = (): string => 'Start a session, then speak, type, or add an image. Microphone access starts only when you press record.';

export const liveConversation__end_session = (): string => 'End session';

export const liveConversation__enter_to_send = (): string => 'Enter to send · Shift+Enter for a new line';

export const liveConversation__ephemeral_session = (): string => 'Conversation and audio disappear on reload. Files written by the browser shell remain.';

export const liveConversation__execution_interruption = (): string => "Interruption reason";

export const liveConversation__execution_rtf = (): string => "Execution RTF";

export const liveConversation__execution_rtf_includes_waits = (): string => "Execution RTF is execution time per second of output audio. It includes input pacing, processing and transport waits, so it does not measure inference speed alone. Model loading and input preparation are separate.";

export const liveConversation__execution_time = (): string => "Execution time";

export const liveConversation__failed = (): string => 'The operation could not be completed. Check the details below.';

export const liveConversation__fast_input_pacing_help = (): string => "Sends each part as soon as processing allows, without intentional pacing waits.";

export const liveConversation__file_generation_statistics = ({ submitted, frames, seconds, tail, gaps }: { submitted: number, frames: number, seconds: string, tail: string, gaps: number }): string => `Submitted: ${submitted} samples · Output: ${frames} frames · Elapsed: ${seconds} s · Trailing silence: ${tail} s · Sequence gaps: ${gaps}`;

export const liveConversation__first_output_frame = (): string => 'First output frame';

export const liveConversation__first_output_may_precede_input = (): string => "The first output can be an initial frame before any input is sent. This is not the time to a reply to the audio.";

export const liveConversation__fixed_seed_help = (): string => 'The default is 0. Keep the same seed when comparing runs. Results can still differ between environments.';

export const liveConversation__folder = (): string => 'Folder';

export const liveConversation__generate_again = (): string => 'Generate again';

export const liveConversation__generate_from_audio_file = (): string => 'Generate from an audio file';

export const liveConversation__generate_response = (): string => 'Generate response';

export const liveConversation__generated_response = (): string => 'Generated response';

export const liveConversation__generating_response = (): string => 'Generating response…';

export const liveConversation__generation_cancelled = (): string => 'Generation cancelled';

export const liveConversation__generation_complete = (): string => 'Generation complete';

export const liveConversation__generation_stopped = (): string => "Generation stopped";

export const liveConversation__hide_answer_text = (): string => 'Hide generated answer text';

export const liveConversation__idle = (): string => 'Not started';

export const liveConversation__image_limit = (): string => 'Use up to four images, each no larger than 16 MiB.';

export const liveConversation__images = (): string => 'Images';

export const liveConversation__images_require_omni = (): string => 'Image input is available after an Omni model has loaded. Video is not included.';

export const liveConversation__include_input_audio = (): string => "Include input audio";

export const liveConversation__include_instruction_text = (): string => "Include instruction text";

export const liveConversation__inference_engine = (): string => "Inference engine";

export const liveConversation__input_after_volume_adjustment = (): string => "Input audio after volume adjustment";

export const liveConversation__input_after_volume_adjustment_help = (): string => "The original file is unchanged. Play or save the audio accepted for sending after applying the input volume setting. If stopped early, it may include audio the model has not processed.";

export const liveConversation__input_audio = (): string => 'Input audio';

export const liveConversation__input_audio_cannot_keep_up = (): string => 'Microphone audio could not keep up. The conversation stopped to avoid losing audio. Start again.';

export const liveConversation__input_audio_length = (): string => "Input audio length";

export const liveConversation__input_before_volume_adjustment = (): string => "Input audio before volume adjustment";

export const liveConversation__input_channels = (): string => 'Input channels';

export const liveConversation__input_finished_early = (): string => "Input was ended before all planned audio was sent.";

export const liveConversation__input_level_not_observed = (): string => "Not measured yet";

export const liveConversation__input_pacing = (): string => "Input pacing";

export const liveConversation__input_pacing_measurements = (): string => "Input pacing measurements";

export const liveConversation__input_preparation_time = (): string => 'Input preparation';

export const liveConversation__input_processed_offline = (): string => 'Your audio and messages are processed offline in your browser.';

export const liveConversation__input_queue_limit_reached = (): string => "Interrupted because pending input reached its limit. The model could not keep up with this input pace.";

export const liveConversation__input_submission_time = (): string => "Input submission time";

export const liveConversation__input_text = (): string => 'Message';

export const liveConversation__input_volume = (): string => "Input volume";

export const liveConversation__input_volume_clipped = ({ count }: { count: number }): string => `Volume adjustment clipped ${count} samples. Lower the multiplier and try again to avoid distortion.`;

export const liveConversation__input_volume_comparison = (): string => "Input volume comparison";

export const liveConversation__input_volume_comparison_help = (): string => "Choose one or more input volumes. Responses will be generated in order from the same audio with the same model and settings.";

export const liveConversation__input_volume_help = (): string => "Scale the input volume by the selected multiplier. 1× leaves it unchanged. Volume is not adjusted automatically.";

export const liveConversation__instructions = (): string => 'Conversation instructions';

export const liveConversation__interrupt = (): string => 'Interrupt / discard this turn';

export const liveConversation__interrupt_and_talk = (): string => 'Interrupt and talk';

export const liveConversation__interrupted_when_page_hidden = (): string => "Interrupted because the page became hidden. Keep this page visible when comparing real-time pacing.";

export const liveConversation__interruption_help = (): string => 'Stop playback and discard the current turn from the model context, including your input. Browser shell file changes are not undone.';

export const liveConversation__introduction = (): string => 'Talk with one local LFM3-Audio or Omni model. Add text or images without changing your existing chats.';

export const liveConversation__investigation_record = (): string => "Investigation record";

export const liveConversation__investigation_record_after_run = (): string => "Run an investigation to save its record.";

export const liveConversation__investigation_settings = (): string => 'Investigation settings';

export const liveConversation__investigation_task = (): string => 'Investigation task';

export const liveConversation__investigation_zip_contents = (): string => "Save result text, model information, measurements and available logs. Input audio and instruction text are excluded by default.";

export const liveConversation__keep_audio_help = (): string => 'Off by default. Enable before starting the conversation or message. Audio stays only in memory for replay or WAV download. Turning this off clears retained conversation audio. Enabling it again takes effect from the next conversation or message. This setting does not clear investigation results. A new conversation or reload clears retained audio.';

export const liveConversation__keep_audio_in_memory = (): string => 'Keep audio for replay';

export const liveConversation__latest_messages = (): string => 'Latest messages';

export const liveConversation__limit = (): string => 'Response reached its limit';

export const liveConversation__listening = (): string => 'Listening…';

export const liveConversation__live_conversation = (): string => 'Live conversation';

export const liveConversation__live_input_auto_gain_control = (): string => "Automatic gain control (AGC)";

export const liveConversation__live_input_clipped = (): string => "Lower the input multiplier to avoid distortion.";

export const liveConversation__live_input_echo_cancellation = (): string => "Echo cancellation (AEC)";

export const liveConversation__live_input_level_help = (): string => "The multiplier applies to microphone audio. Levels are measured only while this panel is open.";

export const liveConversation__live_input_noise_suppression = (): string => "Noise suppression (NS)";

export const liveConversation__live_input_processing_off = (): string => "Off";

export const liveConversation__live_input_processing_on = (): string => "On";

export const liveConversation__llama_cpp_investigation_unavailable = (): string => "llama.cpp in the browser (not supported for this investigation)";

export const liveConversation__load_model = (): string => 'Load model';

export const liveConversation__load_model_to_generate = (): string => 'Load a model in conversation settings before generating.';

export const liveConversation__load_selected_model_to_switch = (): string => 'To switch models, choose Load model. The current model stays loaded until then.';

export const liveConversation__loaded_model = ({ name }: { name: string }): string => `Loaded: ${name}`;

export const liveConversation__loading = (): string => 'Loading model…';

export const liveConversation__loading_runtime = (): string => 'Loading the runtime (Wasm)…';

export const liveConversation__manage_models_and_runtime = (): string => 'Manage models and runtime';

export const liveConversation__match_peak_to_percent = ({ percent }: { percent: string }): string => `Match peak to ${percent}%`;

export const liveConversation__maximum_input_schedule_delay = (): string => "Maximum input schedule delay";

export const liveConversation__maximum_output_lateness = (): string => "Maximum output lateness";

export const liveConversation__maximum_pending_input = (): string => "Maximum pending input";

export const liveConversation__maximum_session_seconds = (): string => 'Maximum conversation length (seconds)';

export const liveConversation__message_placeholder = (): string => 'Type a message, paste an image, or talk…';

export const liveConversation__microphone = (): string => 'Microphone';

export const liveConversation__microphone_and_response_audio_run_together = (): string => 'Use headphones to speak and listen. When the microphone is ready, speak briefly and wait for a reply without stopping. Stop conversation ends the whole conversation.';

export const liveConversation__microphone_audio_delay = ({ seconds }: { seconds: string }): string => `Microphone audio is delayed by ${seconds} seconds.`;

export const liveConversation__microphone_muted = (): string => 'Microphone muted';

export const liveConversation__microphone_recording_help = (): string => "Stopping the recording transcribes it with the loaded recognition model. Without a loaded model, you can replay and save the recording. Recordings are limited to 3 minutes.";

export const liveConversation__microphone_recording_in_progress = (): string => "Recording microphone";

export const liveConversation__model = (): string => 'Model';
