export const AudioDrama__script_voice = (): string => 'Script voice';

export const AudioDrama__choose_automatically = (): string => 'Choose automatically';

export const AudioDrama__use_a_line_or_sample = (): string => 'Use a suitable line as the voice reference. If none fits, generate a separate sample.';

export const AudioDrama__choose_a_new_voice = (): string => 'Choose a new voice';

export const AudioDrama__use_this_voice = (): string => 'Use this line as the character’s voice';

export const AudioDrama__preview_voice = (): string => 'Preview voice';

export const AudioDrama__preparing_voice = (): string => 'Preparing voice…';

export const generateDrama__could_not_establish_voice = (): string => 'Could not establish a clear voice. Try again or choose a saved voice.';

export const scriptData__line = ({ line, message }: { line: number; message: string }): string => `Line ${line} — ${message}`;

export const scriptData__entry = ({ entry, message }: { entry: number; message: string }): string => `Entry ${entry} — ${message}`;

export const scriptData__enter_script = (): string => 'Enter a script.';

export const scriptData__check_yaml = (): string => 'Check the YAML syntax.';

export const scriptData__check_json = (): string => 'Check the JSON syntax.';

export const scriptData__specify_either_model_id_or_models = (): string => 'Specify either modelId or models.';

export const scriptData__model_id_must_be_nonempty = (): string => 'Enter a nonempty string for modelId.';

export const scriptData__one_model_request_per_import = (): string => (
  'Specify one set of model criteria for the entire import at the top level.'
);

export const scriptData__check_model_pattern = ({ index }: { index: number | undefined }): string => (
  `Check ${index === undefined ? 'models' : 'models[' + (index - 1) + ']'}. Use regex for type and a string for pattern. Set flags to [i] or omit it.`
);

export const scriptData__use_a_top_level_array = ({ key }: { key: string }): string => `Specify ${key} as a top-level array.`;

export const scriptData__enter_at_least_one_script = (): string => 'Enter at least one script.';

export const scriptData__enter_dialogue = (): string => 'Enter at least one line of dialogue.';

export const scriptData__seed_must_be_a_nonnegative_integer = (): string => 'Use a nonnegative integer for seed.';

export const scriptData__use_speaker_name_or_number = (): string => 'Set speaker to a name or a number from 0 to 15.';

export const scriptData__pause_in_seconds = (): string => 'Set pause to a duration between 0 and 3 seconds.';

export const scriptData__check_speaker_tags = (): string => 'Check the speaker tags. Use numbers from 0 to 15.';

export const scriptData__use_speaker_or_tags = (): string => 'Use the speaker field or paste the full raw script with speaker tags.';

export const scriptData__must_be_a_string = ({ key }: { key: string }): string => `Specify ${key} as a string.`;

export const scriptData__unsupported_fields = ({ keys }: { keys: string }): string => `Unsupported fields — ${keys}`;

export const ScriptModelChoice__current_model = (): string => 'Current model';

export const ScriptModelChoice__model_id_matched = (): string => 'Exact modelId match';

export const ScriptModelChoice__model_id_not_found = (): string => 'No model with this modelId';

export const ScriptModelChoice__select_a_model = (): string => 'Select a model';

export const ScriptModelChoice__no_matching_models = (): string => 'No matching models';

export const ScriptModelChoice__matched_pattern = ({ index }: { index: number }): string => `Matched pattern ${index}`;

export const ScriptModelChoice__check_pattern = ({ index }: { index: number }): string => `Check regular expression ${index}`;

export const ScriptModelChoice__selected_manually = (): string => 'Selected manually';

export const ScriptModelChoice__reset = (): string => 'Use script settings';

export const ScriptModelChoice__model_to_use = (): string => 'Model to use';

export const ScriptModelChoice__specify_a_model = (): string => 'How to specify a model';

export const ScriptModelChoice__matching_order = (): string => (
  'Use modelId for an exact ID or list regular expressions in models in order of preference.'
);

export const ScriptModelChoice__provider_models_only = (): string => 'Only models on the selected device are considered.';

export const ScriptModelChoice__prefer_local_models = (): string => 'For each pattern, models already on this device take priority.';

export const ScriptModelChoice__it_was_a_quiet_night = (): string => 'It was a quiet night.';

export const ScriptJson__edit_json_jsonl_or_yaml = (): string => 'Edit the script in JSON, JSONL or YAML';

export const ScriptJson__script_data = (): string => 'Script data';

export const ScriptJson__edit_script_and_settings = (): string => 'Edit script and settings';

export const ScriptJson__close = (): string => 'Close';

export const ScriptJson__create_a_session_per_script = (): string => 'Each script will open in a new session with the selected model.';

export const ScriptJson__paste_multiple_scripts = (): string => 'Paste one or more scripts in JSON, JSONL or YAML.';

export const ScriptJson__ignored_fields = ({ fields }: { fields: string }): string => (
  `These fields will be ignored with the current settings — ${fields}`
);

export const ScriptJson__copied = (): string => 'Copied';

export const ScriptJson__copy_script_data = (): string => 'Copy script data';

export const ScriptJson__copy_manually = (): string => 'Copy the selected text manually.';

export const ScriptJson__add_scripts = ({ count }: { count: number }): string => `Add ${count} scripts`;

export const ScriptJson__add_as_new = (): string => 'Add as new';

export const ScriptJson__apply_to_script = (): string => 'Apply to script';

export const DramaScriptDialog__speaker_number = ({ name, number }: { name: string; number: number }): string => (
  `${name} (speaker ${number})`
);

export const DramaScriptDialog__actor_voice = ({ name, voice }: { name: string; voice: string }): string => `${name} (${voice})`;

export const DramaScriptDialog__edit_raw_drama_3 = (): string => 'Edit raw Drama 3 text';

export const DramaScriptDialog__edit_script_formats = (): string => 'Edit JSONL, JSON, YAML or raw Drama 3 text';

export const DramaScriptDialog__bulk_edit = (): string => 'Bulk edit';

export const DramaScriptDialog__edit_entire_script = (): string => 'Edit entire script';

export const DramaScriptDialog__close = (): string => 'Close';

export const DramaScriptDialog__script_formats = (): string => 'JSONL, JSON, YAML or raw Drama 3 text';

export const DramaScriptDialog__copied = (): string => 'Copied';

export const DramaScriptDialog__copy = (): string => 'Copy';

export const DramaScriptDialog__script_data = (): string => 'Script data';

export const DramaScriptDialog__example_line = (): string => (
  '{"speaker":"Mina","text":"Can you hear me?","instructions":"Whisper","pause":0.5}'
);

export const DramaScriptDialog__copy_manually = (): string => 'Copy the selected script manually.';

export const DramaScriptDialog__line_count = ({ count }: { count: number }): string => count === 1 ? '1 line' : `${count} lines`;

export const DramaScriptDialog__keep_cues_in_speaker_lines = (): string => (
  'Speaker tags start a new line of dialogue. Cues stay in the text.'
);

export const DramaScriptDialog__speaker_and_text_help = (): string => (
  'Set speaker to the character name and text to the line. Lines with the same name share a role. Use instructions for acting directions and pause for the gap in seconds after each line.'
);

export const DramaScriptDialog__generate_together = (): string => 'Generate together';

export const DramaScriptDialog__generate_per_line = (): string => 'Generate line by line';

export const DramaScriptDialog__applying_replaces_takes = (): string => (
  'Applying these changes will clear generated audio. Choose “Open as new script” to keep it.'
);

export const DramaScriptDialog__open_as_new_script = (): string => 'Open as new script';

export const DramaScriptDialog__apply_to_script = (): string => 'Apply to script';

export const MediaSource__change = (): string => 'Change';

export const MediaSource__choose_file = (): string => 'Choose file';

export const MediaSource__drop_an_audio_or_video_file = (): string => "Drop an audio or video file";

export const MediaSource__drop_an_audio_file = (): string => 'Drop an audio file';

export const MediaSource__drop_here = (): string => 'Drop here';

export const RecordingEnhancement__after = (): string => 'After';

export const RecordingEnhancement__apply_to = (): string => 'Apply to';

export const RecordingEnhancement__before = (): string => 'Before';

export const RecordingEnhancement__choose_a_recording_to_show_waveform = (): string => 'Choose a recording to see its waveform.';

export const RecordingEnhancement__choose_range = (): string => 'Select range';

export const RecordingEnhancement__clearer_speech = (): string => 'Clearer speech';

export const RecordingEnhancement__compare = (): string => 'Compare';

export const RecordingEnhancement__could_not_enhance = (): string => 'Could not enhance this recording.';

export const RecordingEnhancement__download_and_enhance = (): string => 'Download and enhance';

export const RecordingEnhancement__end = (): string => 'End';

export const RecordingEnhancement__enhance_recording = (): string => 'Enhance recording';

export const RecordingEnhancement__enhanced_playback_position = (): string => 'Enhanced playback position';

export const RecordingEnhancement__enhancement_method = (): string => 'Enhancement method';

export const RecordingEnhancement__enhancing = (): string => 'Enhancing';

export const RecordingEnhancement__keep_laughter = (): string => 'Keep laughter';

export const RecordingEnhancement__model_file = (): string => 'Model file';

export const RecordingEnhancement__original_playback_position = (): string => 'Original playback position';

export const RecordingEnhancement__original_recording = (): string => 'Original recording';

export const RecordingEnhancement__reduce_noise_and_echo = (): string => 'Reduce noise and echo for clearer speech';

export const RecordingEnhancement__reduce_noise_and_keep_laughter = (): string => 'Reduce noise while keeping laughter';

export const RecordingEnhancement__save_enhanced_recording = (): string => 'Save enhanced recording';

export const RecordingEnhancement__start = (): string => 'Start';

export const RecordingEnhancement__undo_enhancement = (): string => 'Undo enhancement';

export const RecordingEnhancement__whole_recording = (): string => 'Whole recording';

export const SubtitleEditor__add_subtitle = (): string => 'Add subtitle';

export const SubtitleEditor__automatic = (): string => 'Automatic';

export const SubtitleEditor__automatic_subtitles = (): string => 'Automatic subtitles';

export const SubtitleEditor__could_not_generate_subtitles = (): string => 'Could not generate subtitles.';

export const SubtitleEditor__could_not_read_media = (): string => "Could not load this audio or video.";

export const SubtitleEditor__delete_subtitle = (): string => 'Delete subtitle';

export const SubtitleEditor__download_and_generate_subtitles = (): string => 'Download and generate subtitles';

export const SubtitleEditor__drop_srt_or_webvtt = (): string => "Drop an SRT or WebVTT file here";

export const SubtitleEditor__end_seconds = (): string => 'End (seconds)';

export const SubtitleEditor__enter_subtitle = (): string => 'Enter subtitle';

export const SubtitleEditor__generate_subtitles = (): string => 'Generate subtitles';

export const SubtitleEditor__generating_subtitles = (): string => 'Generating subtitles';

export const SubtitleEditor__no_speech_recognized = (): string => 'No speech recognized.';

export const SubtitleEditor__regenerate_subtitles = (): string => 'Regenerate subtitles';

export const SubtitleEditor__save_subtitles = (): string => 'Save subtitles';

export const SubtitleEditor__show_subtitles = (): string => 'Show subtitles';

export const SubtitleEditor__spoken_language = (): string => 'Spoken language';

export const SubtitleEditor__start_seconds = (): string => 'Start (seconds)';

export const SubtitleEditor__subtitle_number = ({ number }: { number: number }): string => `Subtitle ${number}`;

export const SubtitleEditor__subtitle_text = (): string => 'Subtitle text';

export const SubtitleEditor__subtitles = (): string => 'Subtitles';

export const SubtitleEditor__timing_follows_audio_segments = (): string => 'Subtitle times follow the audio segments sent for recognition. Adjust them after generation.';

export const SubtitleEditor__transcription_model = (): string => 'Transcription model';

export const audioStudio__could_not_read_audio = (): string => 'Could not read the audio track.';

export const audioStudio__loading_model = (): string => 'Loading model';

export const audioStudio__reading_audio = (): string => 'Reading audio…';

export const NaidanRpcTab__speech_synthesis = (): string => 'Speech synthesis';

export const NaidanRpcTab__speech_recognition = (): string => 'Speech recognition';

export const NaidanRpcTab__audio_enhancement = (): string => 'Audio enhancement';

export const NaidanRpcTab__voice_conversation = (): string => 'Voice conversation';

export const RpcPeerProvision__speech_synthesis = (): string => 'Speech synthesis';

export const RpcPeerProvision__speech_recognition = (): string => 'Speech recognition';

export const RpcPeerProvision__audio_enhancement = (): string => 'Audio enhancement';

export const RpcPeerProvision__voice_conversation = (): string => 'Voice conversation';

export const SubtitleEditor__open_subtitles = (): string => "Open subtitles";

export const SubtitleEditor__replace_subtitles_with_file = ({ fileName }: { fileName: string }): string => `Replace the current subtitles with “${fileName}”?`;

export const SubtitleEditor__replace_subtitles = (): string => "Replace subtitles";

export const SubtitleEditor__only_text_and_timing = (): string => "Only the text and timing are kept. Formatting and metadata will be omitted.";

export const SubtitleEditor__invalid_subtitles_at_line = ({ line }: { line: number }): string => `Check the subtitle file at line ${line}.`;

export const SubtitleEditor__could_not_open_subtitles = (): string => "Open a UTF-8 SRT or WebVTT file.";

export const SubtitleEditor__subtitle_file_too_large = (): string => "Choose a file up to 4 MiB with at most 10,000 subtitles.";
