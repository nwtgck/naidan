export const workflow__connection_permission = (): string => "Allow this model connection?";

export const workflow__connections_notice = (): string => "Connections are stored with the definition. Changing app settings does not rewrite them.";

export const workflow__content = (): string => "Content";

export const workflow__continue = (): string => "Continue";

export const workflow__continue_in_chat = (): string => "Copy to a new chat";

export const workflow__continue_with_error_output = (): string => "Continue with ok = false";

export const workflow__continue_without_history_save = (): string => "Stop retrying the completion record? The saved start snapshot remains, but history will show that completion was not recorded.";

export const workflow__conversation = (): string => "Conversation";

export const workflow__copy_conversation_notice = (): string => "Copy the completed conversation, including tool results, to a new chat? The new chat uses the current application model settings with tools and automatic titles disabled. Original results are unchanged; copying runs no model or tool.";

export const workflow__copy_snapshot_to_edit = (): string => "Copy snapshot to edit";

export const workflow__count = (): string => "Repeat count";

export const workflow__definition_name = (): string => "Workflow or part name";

export const workflow__delete = (): string => "Delete";

export const workflow__delete_run_history = (): string => "Delete this history record? The workflow and saved files will not be deleted.";

export const workflow__deny = (): string => "Deny";

export const workflow__discard = (): string => "Discard";

export const workflow__divide_numbers = (): string => 'Divide (÷)';

export const workflow__download_zip = (): string => "Download ZIP";

export const workflow__drag_step = (): string => "Drag to move this step";

export const workflow__drop_here = (): string => "Drop a step here";

export const workflow__duplicate = (): string => "Duplicate";

export const workflow__dynamic_connection_review_scope = (): string => "This connection or model came from a model response, file, interactive input, or an unknown source. Allow only this exact connection and model for this run. Future runs require another review.";

export const workflow__edit_base_json = (): string => "Edit fixed JSON";

export const workflow__edit_reference = (): string => "Edit reference";

export const workflow__else = (): string => "Otherwise";

export const workflow__empty_steps = (): string => "Add a step or paste a workflow definition in JSON.";

export const workflow__end_exclusive = (): string => "End (not included)";

export const workflow__endpoint = (): string => "Endpoint";

export const workflow__equals = (): string => "Equals";

export const workflow__error = (): string => "Stop with an error";

export const workflow__execution_limits = (): string => 'Execution limits';

export const workflow__execution_limits_hint = (): string => 'Limits apply to the entire run, including nested loops. Reaching a limit fails the run; a loop’s stop condition ends it normally.';

export const workflow__experimental_notice = (): string => "This feature is experimental. Future Naidan updates may make saved workflows unreadable. Keep important generated files separately.";

export const workflow__export_definition = (): string => "Export definition";

export const workflow__export_secret_warning = (): string => "The definition may include connection URLs, authentication headers, prompts and file references. Export only to a trusted location.";

export const workflow__expression = (): string => "Expression";

export const workflow__fail_on_incomplete_audio = (): string => "Fail without publishing incomplete audio";

export const workflow__failed = (): string => "Failed";

export const workflow__file_name = (): string => "File name";

export const workflow__finalizing_history = (): string => "Saving results and history…";

export const workflow__fixed_choices = (): string => "Fixed choices";

export const workflow__fixed_connection_review_scope = (): string => "This fixed connection has not been reviewed in this editor session. Allowing it covers this exact connection and model for fixed values until another workflow or JSON definition is opened, reviews are cleared, or the page is reloaded. This does not authorize dynamically derived targets.";

export const workflow__fixed_value = (): string => "Fixed value";

export const workflow__folder = (): string => "Folder";

export const workflow__folder_permission = (): string => "Allow access to this folder?";

export const workflow__for_each = (): string => "For each item";

export const workflow__forget_model_connection_reviews = (): string => "Clear reviewed model connections";

export const workflow__format = (): string => "Format";

export const workflow__format_number = (): string => "Format number";

export const workflow__get_field = (): string => "Get a field";

export const workflow__graph = (): string => "Dependencies";

export const workflow__graph_add = (): string => "Add Step in this scope";

export const workflow__graph_body = (): string => "Loop body";

export const workflow__graph_connect = (): string => "Connect an input";

export const workflow__graph_current = (): string => "Current expression";

export const workflow__graph_destination = (): string => "Destination scope";

export const workflow__graph_drag = (): string => "Drag to move this Step";

export const workflow__graph_drop = (): string => "Drop here to append";

export const workflow__graph_edit_notice = (): string => "Steps run from top to bottom. Solid curves show data references; dashed lines show execution order. Open a loop or branch to edit its contents.";

export const workflow__graph_else = (): string => "When false";

export const workflow__graph_empty = (): string => "This scope has no Steps. Add a Step here.";

export const workflow__graph_input = (): string => "Input expression";

export const workflow__graph_move = (): string => "Move selected Step";

export const workflow__graph_move_notice = (): string => "Moves preserve order and references. A move that introduces an invalid reference or type is rejected.";

export const workflow__graph_next = (): string => "Next page";

export const workflow__graph_no_inputs = (): string => "This Step has no connectable expressions yet. Add an input in the inspector.";

export const workflow__graph_no_sources = (): string => "No compatible output is available here. Add an earlier Step or edit this expression in the inspector.";

export const workflow__graph_page_notice = (): string => "The diagram shows up to 40 Steps and 200 reference curves per page. All inputs, including references outside this page, remain available in the connection editor.";

export const workflow__graph_position = (): string => "Insert before position (1 = first)";

export const workflow__graph_previous = (): string => "Previous page";

export const workflow__graph_replace_notice = (): string => "Apply replaces the selected expression, not the whole Step. Undo restores it. Edit the expression in the inspector to use a fixed value again.";

export const workflow__graph_root = (): string => "Workflow root";

export const workflow__graph_scope = (): string => "Displayed scope";

export const workflow__graph_source = (): string => "Available output";

export const workflow__graph_then = (): string => "When true";

export const workflow__graph_unknown_type = (): string => "This output has a dynamic type. The input is checked again during execution.";

export const workflow__greater_than = (): string => 'Greater than (>)';

export const workflow__header_names_values_hidden = (): string => "Header names (values hidden)";

export const workflow__historical_tool_call = (): string => "Historical tool call";

export const workflow__historical_tool_result = (): string => "Historical tool result";

export const workflow__history_contains_private_data = (): string => "This local snapshot may contain prompts and connection settings. Review it before sharing.";

export const workflow__history_preview_notice = (): string => "Only the last 200 step entries and up to 4,096 characters per preview are recorded here. Full exported outputs are in the result folder.";

export const workflow__history_save_failed = (): string => "Run history could not be saved. Retry before starting another run.";

export const workflow__if = (): string => "Condition";

export const workflow__image_connection_permission = (): string => "Allow this local image model?";

export const workflow__image_generation = (): string => "Image generation";

export const workflow__image_inputs = (): string => "Image inputs";

export const workflow__image_inputs_help = (): string => "Connect PNG, JPEG, or WebP binary outputs. Up to eight references; 16 MiB per file, 64 MiB total, 8,192 pixels per side and 16,777,216 pixels in total. Animated images are rejected. Model support is required.";

export const workflow__image_model_selection_help = (): string => "Refreshing only lists local files. Apply the selection to fix the primary model, each component, and adapters. Execution never replaces missing files or downloads models.";

export const workflow__image_outputs_help = (): string => "image is a PNG binary output; metadata contains dimensions and the requested seed. Save images inside a loop rather than collecting binary outputs into JSON. Stop discards the unfinished image.";

export const workflow__image_strength = (): string => "Transformation strength";

export const workflow__incompatible_value = (): string => "This value cannot be used here. Choose a compatible source.";

export const workflow__increment = (): string => "Increment";

export const workflow__initial_image = (): string => "Initial image";

export const workflow__initial_value = (): string => "Initial value";

export const workflow__input = (): string => "Input";

export const workflow__input_preview = (): string => "Input sent to the model";

export const workflow__input_response = (): string => "Response";

export const workflow__insert_part = (): string => "Insert part";

export const workflow__interrupted = (): string => "Interrupted";

export const workflow__interrupted_run_notice = (): string => "This history was marked as interrupted. Previews reflect the last saved checkpoint, not necessarily the last completed effect. No steps were resumed and temporary files were not restored.";

export const workflow__interruption_recorded_at = (): string => "Interruption recorded at";

export const workflow__iterable_hint = (): string => "Choose a list or number range. Each item is processed in order.";

export const workflow__join_text = (): string => "Join text";

export const workflow__json = (): string => "JSON";

export const workflow__json_notice = (): string => "Edit the workflow definition, not storage metadata. Apply to update the form.";

export const workflow__keep_incomplete_audio = (): string => "Keep incomplete audio and mark it as incomplete";

export const workflow__key = (): string => "Key";

export const workflow__language_code = (): string => "Language code";

export const workflow__last_saved_progress = (): string => "Last saved progress";

export const workflow__latest_run = (): string => "Latest run";

export const workflow__less_than = (): string => 'Less than (<)';

export const workflow__limits_apply_next_run = (): string => 'Changes apply to the next run, not the run in progress.';

export const workflow__literal_json = (): string => "Fixed JSON value";

export const workflow__literal_text = (): string => "Fixed text";

export const workflow__live_image_preview = (): string => "Image generation preview";

export const workflow__loading = (): string => "Loading…";

export const workflow__local_audio_help = (): string => "Generate audio with a locally stored llama.cpp browser model. Model discovery reads local metadata only; it does not download or load a model for inference.";

export const workflow__local_image_help = (): string => "Generate one image with stable-diffusion.cpp browser. Use a loop for multiple prompts or seeds. Models must already be available in the local model library.";

export const workflow__local_image_unavailable = (): string => "Local image generation is unavailable in this build. You can still edit this step.";

export const workflow__loop_index = (): string => "Loop index (zero-based)";

export const workflow__loop_item = (): string => "Current loop item";

export const workflow__loop_state = (): string => "Loop state";

export const workflow__loop_stop_hint = (): string => 'Use this iteration’s outputs or incoming state. When true, save this iteration’s result and next state, then stop this loop successfully.';

export const workflow__mark_interrupted = (): string => "Mark as interrupted";

export const workflow__mark_interrupted_notice = (): string => "Mark this run as interrupted? Only the last saved progress will be kept. This does not resume or repeat any steps, restore temporary files, or undo effects. The recorded time is when you mark it, not the unknown time it stopped.";

export const workflow__max_tokens = (): string => "Maximum completion tokens";

export const workflow__model = (): string => "Model connection";

export const workflow__model_candidates_failed = (): string => "Could not load model suggestions. You can enter a model ID directly.";

export const workflow__model_id = (): string => "Model ID";

export const workflow__model_tools = (): string => "Model-selected tools";

export const workflow__model_tools_folder_help = (): string => "The shell can use only this folder at /workspace. Chat data and global mounts are not shared.";

export const workflow__model_tools_notice = (): string => "Enabled tools may be called by the model. Each Wikipedia request and shell script requires a separate review. Historical calls are never executed again.";

export const workflow__more_results = (): string => "Show more results";

export const workflow__move_down = (): string => "Move down";

export const workflow__move_up = (): string => "Move up";

export const workflow__multiply_numbers = (): string => 'Multiply (×)';

export const workflow__name = (): string => "Name";

export const workflow__negate_condition = (): string => 'Invert a condition';

export const workflow__new_part = (): string => "New part";

export const workflow__new_sample = (): string => "Example: sequential prompts";

export const workflow__new_workflow = (): string => "New workflow";

export const workflow__next_value = (): string => "Value for the next iteration";

export const workflow__no_documents = (): string => "No saved workflows or parts.";

export const workflow__no_end = (): string => "No end value";

export const workflow__no_results = (): string => "No execution results yet.";

export const workflow__no_run_history = (): string => "No run history yet. Run a workflow to record its snapshot.";

export const workflow__not_empty = (): string => "Is not empty";

export const workflow__not_selected = (): string => "Not selected";

export const workflow__number = (): string => "Number";

export const workflow__number_range = (): string => "Number range";

export const workflow__object = (): string => "Object";

export const workflow__on_conflict = (): string => "When the file exists";

export const workflow__open_folder = (): string => "Open folder";

export const workflow__open_results = (): string => "Open results folder";

export const workflow__operation = (): string => 'Operation';

export const workflow__output = (): string => "Output name";

export const workflow__output_preview = (): string => "Output";

export const workflow__overwrite = (): string => "Overwrite";

export const workflow__page_id = (): string => "Page ID";

export const workflow__parameters = (): string => "Generation settings";

export const workflow__parse_json = (): string => "Parse JSON";

export const workflow__part_copy_notice = (): string => "Parts are copied on insertion. External references must be assigned in the destination workflow.";

export const workflow__partial_json = (): string => "Set this step with partial JSON";

export const workflow__partial_notice = (): string => "Only supplied fields are merged; arrays are replaced. Step identity and type stay unchanged.";

export const workflow__parts = (): string => "Saved parts";

export const workflow__path = (): string => "Relative path";

export const workflow__preview_interval = (): string => "Preview interval in steps";

export const workflow__preview_limit = (): string => "The log keeps the most recent 200 steps and short previews. Save full results with file-output steps.";

export const workflow__preview_max_edge = (): string => "Maximum preview edge";

export const workflow__preview_notice = (): string => "This is a temporary preview, not a completed result. It is not saved or exported.";

export const workflow__preview_start = (): string => "First preview step";

export const workflow__range_limits_hint = (): string => "Open-ended ranges stop only on cancellation or an execution limit.";

export const workflow__read_file = (): string => "Read file";

export const workflow__read_only = (): string => "Read only";

export const workflow__read_write = (): string => "Read and write";

export const workflow__reasoning_part = (): string => "Reasoning";

export const workflow__redo = (): string => "Redo";

export const workflow__reference_images = (): string => "Reference images";

export const workflow__refresh = (): string => "Refresh list";

export const workflow__refresh_image_models = (): string => "Refresh local image models";

export const workflow__remainder = (): string => 'Remainder (%)';

export const workflow__remove_reference = (): string => "Use fixed value instead";

export const workflow__repeat = (): string => "Repeat";

export const workflow__request_input = (): string => "Request input";

export const workflow__result_files_unavailable = (): string => "Result files are no longer available. The workflow snapshot and recorded previews remain.";

export const workflow__result_unavailable = (): string => "This result is unavailable or exceeds the viewing limit.";

export const workflow__result_view_limit = (): string => "Images are loaded only when opened, up to 16 MiB; audio up to 64 MiB. Text and conversation display is limited to 2 MiB. Use files or ZIP for larger results.";

export const workflow__results = (): string => "Execution results";

export const workflow__retry_history_save = (): string => "Retry saving history";

export const workflow__role = (): string => "Role";

export const workflow__run = (): string => "Run sequentially";

export const workflow__run_activity_cannot_be_verified = (): string => "The owner of this run cannot be verified. It may still be active in another tab or an older version. Opening this history does not resume it.";

export const workflow__run_has_no_active_owner = (): string => "No active owner was found for this saved run. You can mark it as interrupted; ownership will be checked again before saving.";

export const workflow__run_history = (): string => "Run history";

export const workflow__run_is_active_or_awaiting_save = (): string => "Active or awaiting history save";

export const workflow__run_notice = (): string => "Each run uses a fixed copy of the definition. With OPFS storage, its snapshot and bounded previews are saved in run history. Result files are temporary unless explicitly saved or downloaded. Reloading ends the run; it does not resume automatically.";

export const workflow__run_part_notice = (): string => "A saved part is a reusable selection of steps, not a standalone workflow. Insert it into a workflow to run it.";

export const workflow__run_snapshot = (): string => "Workflow at run start";

export const workflow__running = (): string => "Running";
