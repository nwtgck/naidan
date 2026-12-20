export const Narration__audio_generation = (): string => 'Audio generation';

export const Narration__switch_to_llama_cpp = (): string => 'Use llama.cpp';

export const Narration__loading_session = (): string => 'Loading session…';

export const Narration__text_to_read_aloud = (): string => 'Text to read aloud';

export const Narration__reading_language = (): string => 'Reading language';

export const Narration__enter_text_to_read_aloud = (): string => 'Enter text to read aloud…';

export const Narration__clear_text = (): string => 'Clear text';

export const Narration__voice = (): string => 'Voice';

export const Narration__built_in_voice = (): string => 'Built-in voice';

export const Narration__choose_a_reference_file = (): string => 'Choose a reference file.';

export const Narration__choose_reference_file_again = (): string => 'Choose the reference file again to generate audio.';

export const Narration__voice_description = (): string => 'Voice description';

export const Narration__voice_description_example = (): string => 'For example, a soft, clear voice with a low pitch';

export const Narration__speaking_style = (): string => 'Speaking style';

export const Narration__speaking_style_example = (): string => 'For example, slowly, in a conversational tone';

export const Narration__voice_library_and_new_voices = (): string => 'Voice library and new voices';

export const Narration__irodori_voice_help = (): string => 'Use saved voices or reference files with Irodori-TTS.';

export const Narration__create_a_new_voice = (): string => 'Create a new voice';

export const Narration__add_reference_audio_or_gguf = (): string => 'Add reference audio or voice GGUF';

export const Narration__advanced_settings = (): string => 'Advanced settings';

export const Narration__seed = (): string => 'Seed';

export const Narration__random = (): string => 'Random';

export const Narration__downloading_model = (): string => 'Downloading model';

export const Narration__generating_audio = (): string => 'Generating audio';

export const Narration__download_and_generate = (): string => 'Download and generate';

export const Narration__generate_with_new_voice = (): string => 'Generate with a new voice';

export const Narration__generate_audio = (): string => 'Generate audio';

export const Narration__generated_audio = (): string => 'Generated audio';

export const Narration__model_length_limit = (): string => 'Generation reached the model’s length limit. The end of the text may be missing.';

export const Narration__favorite = (): string => 'Favorite';

export const Narration__export_audio = (): string => 'Export audio';

export const Narration__script_and_generation_settings = (): string => 'Script and generation settings';

export const Narration__restore_script_and_settings = (): string => 'Restore this script and settings';

export const Narration__save_this_voice = (): string => 'Save this voice';

export const Narration__voice_name = (): string => 'Voice name';

export const Narration__add = (): string => 'Add';

export const Narration__generation_history = (): string => 'Generation history';

export const Narration__preparing_audio = (): string => 'Preparing audio…';

export const Narration__generated_audio_appears_here = (): string => 'Your generated audio will appear here.';

export const Narration__character_count = ({ count }: { count: number }): string => String(count) + (count === 1 ? ' character' : ' characters');

export const audioStudio__new_session = (): string => "New session";

export const audioStudio__memory_only = (): string => "This storage mode cannot save drafts or takes. Export the audio before leaving.";

export const audioStudio__cannot_read = (): string => "Could not open saved sessions. Automatic saving is off to protect your work.";

export const audioStudio__cannot_save = (): string => "Changes could not be saved. Check available storage before leaving.";

export const audioStudio__another_editor = (): string => "Another window changed these sessions. Copy your work before reloading.";

export const Narration__new_voice = (): string => "New voice";

export const Narration__reference_audio = (): string => "Reference audio";

export const Narration__voice_library = (): string => "Voice library";

export const Narration__from_description = (): string => "From a description";

export const Narration__without_a_reference = (): string => "No reference audio";

export const Narration__select_audio = (): string => "Choose an audio file";

export const Narration__no_compatible_voice_model = (): string => "This device has no compatible voice model.";

export const Narration__take = ({ number }: { number: string }): string => `Take ${number}`;

export const Narration__script = ({ number }: { number: number }): string => `Script ${number}`;

export const AudioDrama__select_voice = (): string => 'Select voice';

export const AudioDrama__choose_voices_for = ({ names }: { names: string }): string => `Choose a saved voice for ${names}.`;

export const AudioDrama__save_a_voice_first = (): string => 'Save a voice in Audio generation, then assign it to the characters.';

export const AudioDrama__acting_direction = (): string => 'Acting direction';

export const AudioDrama__add = (): string => 'Add';

export const AudioDrama__add_line = (): string => 'Add line';

export const AudioDrama__calmly = (): string => 'Calmly';

export const AudioDrama__cast = (): string => 'Cast';

export const AudioDrama__character = (): string => 'Character';

export const AudioDrama__character_number = ({ number }: { number: number }): string => `Character ${number}`;

export const AudioDrama__cheerfully = (): string => 'Cheerfully';

export const AudioDrama__choose_matching_model = (): string => 'Choose Drama 3 for the whole script or a speech synthesis model for individual lines.';

export const AudioDrama__confused = (): string => 'Confused';

export const AudioDrama__could_not_mix_lines = (): string => 'Could not combine the lines. Check the audio and the length of the script.';

export const AudioDrama__delete_line = (): string => 'Delete line';

export const AudioDrama__direction = (): string => 'Direction';

export const AudioDrama__direction_for_line = ({ number }: { number: number }): string => `Direction for line ${number}`;

export const AudioDrama__download_and_generate = (): string => 'Download and generate';

export const AudioDrama__edited = (): string => 'Edited';

export const AudioDrama__enter_a_line = (): string => 'Enter a line…';

export const AudioDrama__first_sixteen_characters = (): string => 'Drama 3 supports the first 16 characters. Reassign the remaining lines.';

export const AudioDrama__forcefully = (): string => 'Forcefully';

export const AudioDrama__generate_all = (): string => 'Generate all';

export const AudioDrama__generate_line = (): string => 'Generate line';

export const AudioDrama__generating = (): string => 'Generating…';

export const AudioDrama__generating_audio = (): string => 'Generating audio';

export const AudioDrama__go_to_line = (): string => 'Go to line';

export const AudioDrama__last_generated_audio = (): string => 'Playback and export use the last generated audio. New lines and edits are not included yet.';

export const AudioDrama__laughing = (): string => 'Laughing';

export const AudioDrama__line = ({ number }: { number: number }): string => `Line ${number}`;

export const AudioDrama__line_by_line = (): string => 'Line by line';

export const AudioDrama__line_count = ({ count }: { count: number }): string => count === 1 ? '1 line' : `${count} lines`;

export const AudioDrama__loading_session = (): string => 'Loading session…';

export const AudioDrama__model_selects_the_voice = (): string => 'Model chooses voice';

export const AudioDrama__move_down = (): string => 'Move down';

export const AudioDrama__move_up = (): string => 'Move up';

export const AudioDrama__name = (): string => 'Name';

export const AudioDrama__new_script = (): string => 'New script';

export const AudioDrama__no_reference = (): string => 'No reference';

export const AudioDrama__pause_after_line = ({ number }: { number: number }): string => `Pause after line ${number}`;

export const AudioDrama__play_line = (): string => 'Play line';

export const AudioDrama__regenerate = (): string => 'Regenerate';

export const AudioDrama__save_audio = (): string => 'Save audio';

export const AudioDrama__script = (): string => 'Script';

export const AudioDrama__seconds = ({ seconds }: { seconds: string }): string => `${seconds} s`;

export const AudioDrama__select_a_speech_model = (): string => 'Select a supported speech model.';

export const AudioDrama__slowly = (): string => 'Slowly';

export const AudioDrama__stop_preview = (): string => 'Stop preview';

export const AudioDrama__surprised = (): string => 'Surprised';

export const AudioDrama__timeline = (): string => 'Timeline';

export const AudioDrama__voice_for = ({ name }: { name: string }): string => `Voice for ${name}`;

export const AudioDrama__whisper = (): string => 'Whisper';

export const AudioDrama__whole_script = (): string => 'Whole script';

export const speechCues__pause = (): string => 'Pause';

export const speechCues__emphasis = (): string => 'Emphasis';

export const speechCues__whisper = (): string => 'Whisper';

export const speechCues__slow = (): string => 'Slow';

export const speechCues__fast = (): string => 'Fast';

export const speechCues__soft = (): string => 'Soft';

export const speechCues__stress = (): string => 'Stress';

export const speechCues__forceful = (): string => 'Forceful';

export const speechCues__calm_narration = (): string => 'Calm narration';

export const speechCues__giggle = (): string => 'Giggle';

export const speechCues__inhale = (): string => 'Inhale';

export const speechCues__sigh = (): string => 'Sigh';

export const speechCues__laugh = (): string => 'Laugh';

export const speechCues__speaker = ({ number }: { number: number }): string => `Speaker ${number}`;

export const SpeechScriptEditor__edit_cue = ({ label }: { label: string }): string => `Edit cue (${label})`;

export const SpeechScriptEditor__edit_end_of_cue = ({ label }: { label: string }): string => (
  `Edit end of cue (${label})`
);

export const SpeechScriptEditor__apply_to_selection = ({ label }: { label: string }): string => (
  `Apply ${label} to the selection`
);

export const SpeechScriptEditor__cues = (): string => 'Cues';

export const SpeechScriptEditor__edit = (): string => 'Edit';

export const SpeechScriptEditor__raw = (): string => 'Raw';

export const SpeechCuePalette__change_cue = (): string => 'Change cue';

export const SpeechCuePalette__add_cue = (): string => 'Add cue';

export const SpeechCuePalette__speaker_tag = (): string => 'Speaker tag';

export const SpeechCuePalette__change_range_cue = (): string => 'Change cue for this range';

export const SpeechCuePalette__close = (): string => 'Close';

export const SpeechCuePalette__at_cursor = (): string => 'At the cursor';

export const SpeechCuePalette__custom_cue = (): string => 'Custom cue';

export const SpeechCuePalette__in_english_for_example_calm = (): string => 'In English, e.g. calm';

export const SpeechCuePalette__for_example_whisper_softly = (): string => 'e.g. whisper softly';

export const SpeechCuePalette__change = (): string => 'Change';

export const SpeechCuePalette__insert = (): string => 'Insert';

export const SpeechCuePalette__selected_range = (): string => 'Selected range';

export const SpeechCuePalette__edit_in_raw = (): string => 'Edit in Raw';

export const SpeechCuePalette__remove_speaker_tag = (): string => 'Remove speaker tag';

export const SpeechCuePalette__remove_cue = (): string => 'Remove cue';

export const AppSidebar__new_studio_session = (): string => 'New session';

export const MediaSessions__sessions = (): string => 'Sessions';

export const MediaSessions__delete_session = (): string => 'Delete session';

export const MediaSessions__delete_session_and_its_contents = ({ name }: { name: string }): string => `Delete “${name}” and its contents? This can’t be undone.`;

export const StudioLayout__session_name = (): string => 'Session name';

export const StudioLayout__rename_session = ({ name }: { name: string }): string => `Rename “${name}”`;

export const StudioRunButton__stop = (): string => 'Stop';

export const StudioSelect__filter_options = (): string => 'Filter options';

export const StudioSelect__no_matching_options = (): string => 'No matching options';

export const audioGeneration__switch_to_speech_cpp = (): string => 'Switch to speech.cpp';

export const StudioModelSelector__model = (): string => "Model";

export const StudioModelSelector__for_speech_synthesis = (): string => "For speech synthesis";

export const StudioModelSelector__for_audio_enhancement = (): string => "For audio enhancement";

export const StudioModelSelector__for_subtitles = (): string => "For subtitles";

export const StudioModelSelector__for_audio_drama = (): string => "For audio drama";

export const StudioModelSelector__stored_on_this_device = (): string => "Stored on this device";

export const StudioModelSelector__select_the_model_again = (): string => "Select the model again.";

export const StudioModelSelector__nine_built_in_voices = (): string => "Nine built-in voices";

export const StudioModelSelector__describe_the_speaking_style = (): string => "Describe the speaking style in words";

export const StudioModelSelector__japanese_narration_with_cues = (): string => "Japanese narration with inline cues";

export const StudioModelSelector__voice_description_reference_audio_and_cues = (): string => "Voice description, reference audio and inline cues";

export const StudioModelSelector__japanese_speech_synthesis = (): string => "Japanese speech synthesis";

export const StudioModelSelector__generate_multiple_characters_together = (): string => "Generate multiple characters’ voices together";

export const StudioModelSelector__multilingual_transcription = (): string => "Multilingual transcription";

export const StudioModelSelector__japanese_transcription = (): string => "Japanese transcription";

export const StudioModelSelector__reduce_noise_and_echo = (): string => "Reduce noise and echo for clearer speech";

export const StudioModelSelector__reduce_noise_and_keep_laughter = (): string => "Reduce noise and keep laughter";

export const StudioModelSelector__download_to_check_compatibility = (): string => "Download to check compatibility";

export const AudioTarget__compute_with = (): string => 'Compute with';

export const AudioTarget__this_device = (): string => 'This device';

export const AudioTarget__connection_unavailable = (): string => 'Naidan RPC connection unavailable';

export const AudioTarget__refresh_models = (): string => 'Refresh models';

export const AudioTarget__connect_in_rpc_settings = (): string => 'Connect to the selected device in Naidan RPC settings.';

export const AudioTarget__could_not_load_models = (): string => 'Could not load the model list. Check the connection and permissions, then refresh.';

export const AudioTarget__loading_models = (): string => 'Loading models…';

export const AudioTarget__no_models_available = (): string => 'No models for this task are available on the selected device.';

export const AudioTarget__input_sent_to_selected_device = (): string => 'When you start, your input is sent to the selected device.';

export const AudioTarget__local_audio_unavailable_in_portable_html = (): string => 'The portable HTML edition cannot process audio on this device. Use Naidan RPC or open the hosted edition.';

export const AudioTarget__could_not_check_permissions = (): string => 'Could not confirm permissions on the selected device. Refresh the model list and try again.';

export const AudioTarget__not_allowed_on_selected_device = (): string => 'The selected device does not allow this task. Check Naidan RPC permissions on that device, then refresh the model list.';

export const StudioPlayer__play = (): string => 'Play';

export const StudioPlayer__pause = (): string => 'Pause';

export const StudioPlayer__go_back_5_seconds = (): string => 'Go back 5 seconds';

export const StudioPlayer__skip_ahead_5_seconds = (): string => 'Skip ahead 5 seconds';

export const StudioPlayer__could_not_play_media = (): string => 'Could not play this media.';

export const StudioWaveform__playback_position = (): string => 'Playback position';

export const ExportOptions__file_name = (): string => 'File name';

export const ExportOptions__export = (): string => 'Export';

export const ExportOptions__plain_text = (): string => 'Plain text';

export const ExportOptions__could_not_export_file = (): string => 'Could not export the file.';

export const ExportOptions__check_subtitle_times = (): string => 'Check the start and end times of each subtitle.';
