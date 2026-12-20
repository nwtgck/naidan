export const workflow__runtime_type_check = (): string => "The type will be checked when this value is available.";

export const workflow__save = (): string => "Save";

export const workflow__save_as_part = (): string => "Save selected steps as a part";

export const workflow__save_copy = (): string => "Save a copy";

export const workflow__save_error = (): string => "Could not complete the operation.";

export const workflow__saved = (): string => "Saved";

export const workflow__saving_unavailable = (): string => "Saving workflows requires OPFS storage and Web Locks. You can still edit and export the definition.";

export const workflow__search_query = (): string => "Search query";

export const workflow__select_models = (): string => "Select models";

export const workflow__select_step = (): string => "Select a step to configure its inputs.";

export const workflow__selected = (): string => "Selected";

export const workflow__settings = (): string => "Step settings";

export const workflow__share_structure = (): string => "Export structure only";

export const workflow__share_structure_notice = (): string => "Removes entered content, names, model connections, folder references, and tool arguments. References and control structure are retained with fresh identifiers. This is a template, not a runnable backup; review it before sharing.";

export const workflow__shell_mount_notice = (): string => "A fresh shell uses only the selected folder at /workspace. Other Naidan folders and chat files are not mounted.";

export const workflow__shell_script = (): string => "Shell script";

export const workflow__shell_timeout_milliseconds = (): string => "Shell timeout (milliseconds)";

export const workflow__source = (): string => "Source";

export const workflow__start_value = (): string => "Start";

export const workflow__state_notice = (): string => "Loop state, emitted items and branch outputs can be configured in the step JSON.";

export const workflow__stderr_limit_bytes = (): string => "Standard error limit (bytes)";

export const workflow__stdout_limit_bytes = (): string => "Standard output limit (bytes)";

export const workflow__step_executions = (): string => 'Step executions';

export const workflow__step_reference = (): string => "Step output";

export const workflow__steps = (): string => "Steps";

export const workflow__stop = (): string => "Stop generation";

export const workflow__stop_after_iteration = (): string => 'Stop after this iteration when';

export const workflow__stop_on_tool_failure = (): string => "Stop with an error";

export const workflow__structured_input = (): string => "Structured input (JSON)";

export const workflow__subtract_numbers = (): string => 'Subtract (−)';

export const workflow__system_prompt = (): string => "System prompt override";

export const workflow__temperature = (): string => "Temperature";

export const workflow__temporary_results_notice = (): string => "Result files use temporary storage and may expire. This snapshot remains available for copying even after the files are gone.";

export const workflow__text_generation = (): string => "Generate text";

export const workflow__text_preview_unavailable = (): string => "Output is not valid UTF-8 text. Use its binary output instead.";

export const workflow__then = (): string => "When true";

export const workflow__time_limit = (): string => 'Time limit';

export const workflow__timeout_includes_waiting = (): string => 'Includes time spent waiting for input and permission. Completed outputs remain available after the time limit.';

export const workflow__timeout_seconds = (): string => 'Time limit (seconds)';

export const workflow__tool = (): string => "Tool";

export const workflow__tool_arguments = (): string => "Tool arguments";

export const workflow__tool_call_id = (): string => "Tool call identifier";

export const workflow__tool_call_limit = (): string => "Maximum tool calls";

export const workflow__tool_failure_policy = (): string => "When the tool fails";

export const workflow__tool_history_notice = (): string => "These parts describe past calls and results. Identifiers must match; they grant no permission and do not execute tools.";

export const workflow__tool_name = (): string => "Tool name";

export const workflow__tool_permission = (): string => "Allow this tool call?";

export const workflow__tool_permission_notice = (): string => "Review the exact arguments below. Permission applies only to this call. Shell changes already made cannot be undone by stopping.";

export const workflow__tool_raw_arguments = (): string => "Original argument text";

export const workflow__tool_result_code = (): string => "Tool error code";

export const workflow__tool_result_status = (): string => "Tool result status";

export const workflow__tool_round_limit = (): string => "Maximum generation rounds";

export const workflow__tools_notice = (): string => "Tool calls, image generation, audio generation and assistant-prefix continuation are not integrated in this editor yet.";

export const workflow__total_loop_iterations = (): string => 'Total loop iterations';

export const workflow__undo = (): string => "Undo";

export const workflow__unfinished_run = (): string => "Completion was not recorded";

export const workflow__unreadable_history = (): string => "Some history records could not be read. Their files have been kept.";

export const workflow__unsaved = (): string => "Unsaved changes";

export const workflow__untitled = (): string => "Untitled workflow";

export const workflow__use_current_model = (): string => "Use current connection settings";

export const workflow__use_default_limits = (): string => 'Use default limits';

export const workflow__validation = (): string => "Check before running";

export const workflow__value = (): string => "Value";

export const workflow__value_evaluations = (): string => 'Value evaluations';

export function workflow__value_sources({ sources }: { sources: readonly ('definition' | 'tool_output' | 'model_output' | 'file_input' | 'interactive_input' | 'unknown')[] }): string {
  const labels = {
    tool_output: 'Tool result',
    definition: "Fixed definition",
    model_output: "Model response",
    file_input: "File",
    interactive_input: "Interactive input",
    unknown: "Unknown",
  };
  return "Value sources: " + sources.map(source => labels[source]).join(', ');
}

export const workflow__view_result = (): string => "View result";

export const workflow__waiting = (): string => "Waiting for input";

export const workflow__workflows = (): string => "Workflows";

export const workflow__write_file = (): string => "Write file";

export const workflow__written_files = (): string => "Files saved during this run. Downloads capture their contents when first opened.";

export const AppSidebar__new_studio_session = (): string => 'New session';

export const AudioDrama__acting_direction = (): string => 'Acting direction';

export const AudioDrama__add = (): string => 'Add';

export const AudioDrama__add_line = (): string => 'Add line';

export const AudioDrama__calmly = (): string => 'Calmly';

export const AudioDrama__cast = (): string => 'Cast';

export const AudioDrama__character = (): string => 'Character';

export const AudioDrama__character_number = ({ number }: { number: number }): string => `Character ${number}`;

export const AudioDrama__cheerfully = (): string => 'Cheerfully';

export const AudioDrama__choose_a_new_voice = (): string => 'Choose a new voice';

export const AudioDrama__choose_automatically = (): string => 'Choose automatically';

export const AudioDrama__choose_matching_model = (): string => 'Choose Drama 3 for the whole script or a speech synthesis model for individual lines.';

export const AudioDrama__choose_voices_for = ({ names }: { names: string }): string => `Choose a saved voice for ${names}.`;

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

export const AudioDrama__preparing_voice = (): string => 'Preparing voice…';

export const AudioDrama__preview_voice = (): string => 'Preview voice';

export const AudioDrama__regenerate = (): string => 'Regenerate';

export const AudioDrama__save_a_voice_first = (): string => 'Save a voice in Audio generation, then assign it to the characters.';

export const AudioDrama__save_audio = (): string => 'Save audio';

export const AudioDrama__script = (): string => 'Script';

export const AudioDrama__script_voice = (): string => 'Script voice';

export const AudioDrama__seconds = ({ seconds }: { seconds: string }): string => `${seconds} s`;

export const AudioDrama__select_a_speech_model = (): string => 'Select a supported speech model.';

export const AudioDrama__select_voice = (): string => 'Select voice';

export const AudioDrama__slowly = (): string => 'Slowly';

export const AudioDrama__stop_preview = (): string => 'Stop preview';

export const AudioDrama__surprised = (): string => 'Surprised';

export const AudioDrama__timeline = (): string => 'Timeline';

export const AudioDrama__use_a_line_or_sample = (): string => 'Use a suitable line as the voice reference. If none fits, generate a separate sample.';

export const AudioDrama__use_this_voice = (): string => 'Use this line as the character’s voice';

export const AudioDrama__voice_for = ({ name }: { name: string }): string => `Voice for ${name}`;

export const AudioDrama__whisper = (): string => 'Whisper';

export const AudioDrama__whole_script = (): string => 'Whole script';

export const AudioTarget__compute_with = (): string => 'Compute with';

export const AudioTarget__connect_in_rpc_settings = (): string => 'Connect to the selected device in Naidan RPC settings.';

export const AudioTarget__connection_unavailable = (): string => 'Naidan RPC connection unavailable';

export const AudioTarget__could_not_check_permissions = (): string => 'Could not confirm permissions on the selected device. Refresh the model list and try again.';

export const AudioTarget__could_not_load_models = (): string => 'Could not load the model list. Check the connection and permissions, then refresh.';

export const AudioTarget__input_sent_to_selected_device = (): string => 'When you start, your input is sent to the selected device.';

export const AudioTarget__loading_models = (): string => 'Loading models…';

export const AudioTarget__local_audio_unavailable_in_portable_html = (): string => 'The portable HTML edition cannot process audio on this device. Use Naidan RPC or open the hosted edition.';

export const AudioTarget__no_models_available = (): string => 'No models for this task are available on the selected device.';

export const AudioTarget__not_allowed_on_selected_device = (): string => 'The selected device does not allow this task. Check Naidan RPC permissions on that device, then refresh the model list.';

export const AudioTarget__refresh_models = (): string => 'Refresh models';

export const AudioTarget__this_device = (): string => 'This device';

export const DramaScriptDialog__actor_voice = ({ name, voice }: { name: string; voice: string }): string => `${name} (${voice})`;

export const DramaScriptDialog__apply_to_script = (): string => 'Apply to script';

export const DramaScriptDialog__applying_replaces_takes = (): string => (
  'Applying these changes will clear generated audio. Choose “Open as new script” to keep it.'
);

export const DramaScriptDialog__bulk_edit = (): string => 'Bulk edit';

export const DramaScriptDialog__close = (): string => 'Close';

export const DramaScriptDialog__copied = (): string => 'Copied';

export const DramaScriptDialog__copy = (): string => 'Copy';

export const DramaScriptDialog__copy_manually = (): string => 'Copy the selected script manually.';

export const DramaScriptDialog__edit_entire_script = (): string => 'Edit entire script';

export const DramaScriptDialog__edit_raw_drama_3 = (): string => 'Edit raw Drama 3 text';

export const DramaScriptDialog__edit_script_formats = (): string => 'Edit JSONL, JSON, YAML or raw Drama 3 text';

export const DramaScriptDialog__example_line = (): string => (
  '{"speaker":"Mina","text":"Can you hear me?","instructions":"Whisper","pause":0.5}'
);

export const DramaScriptDialog__generate_per_line = (): string => 'Generate line by line';

export const DramaScriptDialog__generate_together = (): string => 'Generate together';

export const DramaScriptDialog__keep_cues_in_speaker_lines = (): string => (
  'Speaker tags start a new line of dialogue. Cues stay in the text.'
);

export const DramaScriptDialog__line_count = ({ count }: { count: number }): string => count === 1 ? '1 line' : `${count} lines`;

export const DramaScriptDialog__open_as_new_script = (): string => 'Open as new script';

export const DramaScriptDialog__script_data = (): string => 'Script data';

export const DramaScriptDialog__script_formats = (): string => 'JSONL, JSON, YAML or raw Drama 3 text';

export const DramaScriptDialog__speaker_and_text_help = (): string => (
  'Set speaker to the character name and text to the line. Lines with the same name share a role. Use instructions for acting directions and pause for the gap in seconds after each line.'
);

export const DramaScriptDialog__speaker_number = ({ name, number }: { name: string; number: number }): string => (
  `${name} (speaker ${number})`
);

export const ExportOptions__check_subtitle_times = (): string => 'Check the start and end times of each subtitle.';

export const ExportOptions__could_not_export_file = (): string => 'Could not export the file.';

export const ExportOptions__export = (): string => 'Export';

export const ExportOptions__file_name = (): string => 'File name';

export const ExportOptions__plain_text = (): string => 'Plain text';

export const LlamaCppBrowserGenerationPreferences__disabled = (): string => "Disabled";

export const LlamaCppBrowserGenerationPreferences__image_input = (): string => "Image input";

export const LlamaCppBrowserGenerationPreferences__inherit = ({ value }: { value: string | undefined }): string => value === undefined ? "Inherit" : "Inherit: " + value;

export const LlamaCppBrowserGenerationPreferences__mtp_support_is_pending = (): string => "Support for MTP in chat is pending. This preference is saved.";

export const LlamaCppBrowserGenerationPreferences__multi_token_prediction = (): string => "Multi-token prediction (MTP)";

export const LlamaCppBrowserGenerationPreferences__when_available = (): string => "When available";

export const LlamaCppBrowserGlobalGenerationPreferences__could_not_save = (): string => "Could not save these preferences.";

export const MediaSessions__delete_session = (): string => 'Delete session';

export const MediaSessions__delete_session_and_its_contents = ({ name }: { name: string }): string => `Delete “${name}” and its contents? This can’t be undone.`;

export const MediaSessions__sessions = (): string => 'Sessions';

export const MediaSource__change = (): string => 'Change';

export const MediaSource__choose_file = (): string => 'Choose file';

export const MediaSource__drop_an_audio_file = (): string => 'Drop an audio file';

export const MediaSource__drop_an_audio_or_video_file = (): string => "Drop an audio or video file";

export const MediaSource__drop_here = (): string => 'Drop here';

export const NaidanRpcTab__audio_enhancement = (): string => 'Audio enhancement';

export const NaidanRpcTab__speech_recognition = (): string => 'Speech recognition';

export const NaidanRpcTab__speech_synthesis = (): string => 'Speech synthesis';

export const NaidanRpcTab__voice_conversation = (): string => 'Voice conversation';

export const Narration__add = (): string => 'Add';

export const Narration__add_reference_audio_or_gguf = (): string => 'Add reference audio or voice GGUF';

export const Narration__advanced_settings = (): string => 'Advanced settings';

export const Narration__audio_generation = (): string => 'Audio generation';

export const Narration__built_in_voice = (): string => 'Built-in voice';

export const Narration__character_count = ({ count }: { count: number }): string => String(count) + (count === 1 ? ' character' : ' characters');

export const Narration__choose_a_reference_file = (): string => 'Choose a reference file.';

export const Narration__choose_reference_file_again = (): string => 'Choose the reference file again to generate audio.';

export const Narration__clear_text = (): string => 'Clear text';

export const Narration__create_a_new_voice = (): string => 'Create a new voice';

export const Narration__download_and_generate = (): string => 'Download and generate';

export const Narration__downloading_model = (): string => 'Downloading model';
