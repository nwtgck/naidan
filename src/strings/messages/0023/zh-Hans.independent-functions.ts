export const workflow__connection_permission = (): string => "Allow this model connection?";

export const workflow__connections_notice = (): string => "Connections are stored with the definition. Changing app settings does not rewrite them.";

export const workflow__content = (): string => "Content";

export const workflow__continue = (): string => "Continue";

export const workflow__continue_in_chat = (): string => "复制到新聊天";

export const workflow__continue_with_error_output = (): string => "以 ok = false 继续";

export const workflow__continue_without_history_save = (): string => "Stop retrying the completion record? The saved start snapshot remains, but history will show that completion was not recorded.";

export const workflow__conversation = (): string => "Conversation";

export const workflow__copy_conversation_notice = (): string => "将包含工具结果的已完成对话复制到新聊天？新聊天使用当前应用的模型设置，并禁用工具和自动标题。原始结果保持不变，复制过程中不会运行模型或工具。";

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

export const workflow__dynamic_connection_review_scope = (): string => "此连接或模型来自模型回复、文件、运行时输入或未知来源。仅在本次运行中允许使用完全相同的连接和模型。下次运行时需要重新确认。";

export const workflow__edit_base_json = (): string => "编辑固定 JSON";

export const workflow__edit_reference = (): string => "编辑引用";

export const workflow__else = (): string => "Otherwise";

export const workflow__empty_steps = (): string => "Add a step or paste a workflow definition in JSON.";

export const workflow__end_exclusive = (): string => "结束值（不包含）";

export const workflow__endpoint = (): string => "Endpoint";

export const workflow__equals = (): string => "比较是否相等";

export const workflow__error = (): string => "Stop with an error";

export const workflow__execution_limits = (): string => 'Execution limits';

export const workflow__execution_limits_hint = (): string => 'Limits apply to the entire run, including nested loops. Reaching a limit fails the run; a loop’s stop condition ends it normally.';

export const workflow__experimental_notice = (): string => "This feature is experimental. Future Naidan updates may make saved workflows unreadable. Keep important generated files separately.";

export const workflow__export_definition = (): string => "Export definition";

export const workflow__export_secret_warning = (): string => "The definition may include connection URLs, authentication headers, prompts and file references. Export only to a trusted location.";

export const workflow__expression = (): string => "表达式";

export const workflow__fail_on_incomplete_audio = (): string => "失败且不输出未完成音频";

export const workflow__failed = (): string => "Failed";

export const workflow__file_name = (): string => "文件名";

export const workflow__finalizing_history = (): string => "Saving results and history…";

export const workflow__fixed_choices = (): string => "固定选项";

export const workflow__fixed_connection_review_scope = (): string => "此固定连接尚未在当前编辑会话中确认。允许后，在打开其他工作流或JSON定义、清除已确认的连接或重新加载页面之前，使用固定值访问同一连接和模型时将不再询问。这不代表允许动态获取的目标。";

export const workflow__fixed_value = (): string => "固定值";

export const workflow__folder = (): string => "Folder";

export const workflow__folder_permission = (): string => "Allow access to this folder?";

export const workflow__for_each = (): string => "For each item";

export const workflow__forget_model_connection_reviews = (): string => "清除已确认的模型连接";

export const workflow__format = (): string => "Format";

export const workflow__format_number = (): string => "格式化数字";

export const workflow__get_field = (): string => "获取字段";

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

export const workflow__header_names_values_hidden = (): string => "标头名称（值已隐藏）";

export const workflow__historical_tool_call = (): string => "历史工具调用";

export const workflow__historical_tool_result = (): string => "历史工具结果";

export const workflow__history_contains_private_data = (): string => "This local snapshot may contain prompts and connection settings. Review it before sharing.";

export const workflow__history_preview_notice = (): string => "Only the last 200 step entries and up to 4,096 characters per preview are recorded here. Full exported outputs are in the result folder.";

export const workflow__history_save_failed = (): string => "Run history could not be saved. Retry before starting another run.";

export const workflow__if = (): string => "Condition";

export const workflow__image_connection_permission = (): string => "允许使用此本地图像模型吗？";

export const workflow__image_generation = (): string => "图像生成";

export const workflow__image_inputs = (): string => "图像输入";

export const workflow__image_inputs_help = (): string => "连接 PNG、JPEG 或 WebP 二进制输出。最多 8 张参考图像；每个文件不超过 16 MiB，总计不超过 64 MiB，单边不超过 8,192 像素，总像素不超过 16,777,216。不支持动画图像。模型也必须支持图像输入。";

export const workflow__image_model_selection_help = (): string => "刷新只会列出本地文件。应用选择后，将固定主模型、各组件和适配器。执行时不会替换缺失的文件，也不会下载模型。";

export const workflow__image_outputs_help = (): string => "image 是 PNG 格式的二进制输出；metadata 包含图像尺寸和指定的种子。请在循环内保存图像，而不是将二进制输出汇总到 JSON。停止时会丢弃尚未完成的图像。";

export const workflow__image_strength = (): string => "转换强度";

export const workflow__incompatible_value = (): string => "此处无法使用该值，请选择兼容的数据源。";

export const workflow__increment = (): string => "增量";

export const workflow__initial_image = (): string => "初始图像";

export const workflow__initial_value = (): string => "初始值";

export const workflow__input = (): string => "Input";

export const workflow__input_preview = (): string => "发送给模型的输入";

export const workflow__input_response = (): string => "Response";

export const workflow__insert_part = (): string => "Insert part";

export const workflow__interrupted = (): string => "已中断";

export const workflow__interrupted_run_notice = (): string => "此历史记录已标记为中断。预览反映最后保存的进度，不一定包括最后完成的操作。未恢复任何步骤或临时文件。";

export const workflow__interruption_recorded_at = (): string => "中断标记时间";

export const workflow__iterable_hint = (): string => "选择列表或数列，依次处理每个项目。";

export const workflow__join_text = (): string => "连接文本";

export const workflow__json = (): string => "JSON";

export const workflow__json_notice = (): string => "Edit the workflow definition, not storage metadata. Apply to update the form.";

export const workflow__keep_incomplete_audio = (): string => "保留未完成音频并标记为未完成";

export const workflow__key = (): string => "Key";

export const workflow__language_code = (): string => "语言代码";

export const workflow__last_saved_progress = (): string => "最后保存的进度";

export const workflow__latest_run = (): string => "Latest run";

export const workflow__less_than = (): string => 'Less than (<)';

export const workflow__limits_apply_next_run = (): string => 'Changes apply to the next run, not the run in progress.';

export const workflow__literal_json = (): string => "Fixed JSON value";

export const workflow__literal_text = (): string => "Fixed text";

export const workflow__live_image_preview = (): string => "图像生成预览";

export const workflow__loading = (): string => "Loading…";

export const workflow__local_audio_help = (): string => "使用本地保存的 llama.cpp browser 模型生成音频。查找候选模型时仅读取本地元数据，不会下载模型或将其加载用于推理。";

export const workflow__local_image_help = (): string => "使用 stable-diffusion.cpp browser 生成一张图像。多个提示词或种子可通过循环处理。模型必须已在本地模型库中可用。";

export const workflow__local_image_unavailable = (): string => "此构建版本不支持本地图像生成，但仍可编辑此步骤。";

export const workflow__loop_index = (): string => "Loop index (zero-based)";

export const workflow__loop_item = (): string => "Current loop item";

export const workflow__loop_state = (): string => "Loop state";

export const workflow__loop_stop_hint = (): string => 'Use this iteration’s outputs or incoming state. When true, save this iteration’s result and next state, then stop this loop successfully.';

export const workflow__mark_interrupted = (): string => "标记为已中断";

export const workflow__mark_interrupted_notice = (): string => "将此运行标记为已中断？仅保留最后保存的进度。不会恢复或重复步骤、恢复临时文件或撤销已发生的操作。记录的时间是标记时间，并非未知的停止时间。";

export const workflow__max_tokens = (): string => "Maximum completion tokens";

export const workflow__model = (): string => "Model connection";

export const workflow__model_candidates_failed = (): string => "无法加载模型候选项，您可以直接输入模型 ID。";

export const workflow__model_id = (): string => "Model ID";

export const workflow__model_tools = (): string => "模型选择的工具";

export const workflow__model_tools_folder_help = (): string => "Shell 只能使用挂载到 /workspace 的此文件夹。不会共享聊天数据或全局挂载。";

export const workflow__model_tools_notice = (): string => "模型可以调用已启用的工具。每次 Wikipedia 请求和 Shell 脚本都需要单独确认。历史调用不会重新执行。";

export const workflow__more_results = (): string => "显示更多结果";

export const workflow__move_down = (): string => "Move down";

export const workflow__move_up = (): string => "Move up";

export const workflow__multiply_numbers = (): string => 'Multiply (×)';

export const workflow__name = (): string => "Name";

export const workflow__negate_condition = (): string => 'Invert a condition';

export const workflow__new_part = (): string => "New part";

export const workflow__new_sample = (): string => "Example: sequential prompts";

export const workflow__new_workflow = (): string => "New workflow";

export const workflow__next_value = (): string => "下一次迭代的值";

export const workflow__no_documents = (): string => "No saved workflows or parts.";

export const workflow__no_end = (): string => "不指定结束值";

export const workflow__no_results = (): string => "No execution results yet.";

export const workflow__no_run_history = (): string => "No run history yet. Run a workflow to record its snapshot.";

export const workflow__not_empty = (): string => "检查是否非空";

export const workflow__not_selected = (): string => "Not selected";

export const workflow__number = (): string => "数字";

export const workflow__number_range = (): string => "数列";

export const workflow__object = (): string => "对象";

export const workflow__on_conflict = (): string => "When the file exists";

export const workflow__open_folder = (): string => "Open folder";

export const workflow__open_results = (): string => "Open results folder";

export const workflow__operation = (): string => 'Operation';

export const workflow__output = (): string => "Output name";

export const workflow__output_preview = (): string => "输出";

export const workflow__overwrite = (): string => "Overwrite";

export const workflow__page_id = (): string => "页面ID";

export const workflow__parameters = (): string => "生成设置";

export const workflow__parse_json = (): string => "Parse JSON";

export const workflow__part_copy_notice = (): string => "Parts are copied on insertion. External references must be assigned in the destination workflow.";

export const workflow__partial_json = (): string => "Set this step with partial JSON";

export const workflow__partial_notice = (): string => "Only supplied fields are merged; arrays are replaced. Step identity and type stay unchanged.";

export const workflow__parts = (): string => "Saved parts";

export const workflow__path = (): string => "Relative path";

export const workflow__preview_interval = (): string => "预览间隔步数";

export const workflow__preview_limit = (): string => "The log keeps the most recent 200 steps and short previews. Save full results with file-output steps.";

export const workflow__preview_max_edge = (): string => "预览最大边长";

export const workflow__preview_notice = (): string => "这是临时预览，并非最终结果，不会保存或导出。";

export const workflow__preview_start = (): string => "首次预览步数";

export const workflow__range_limits_hint = (): string => "无终点的数列只会在取消或达到执行限制时停止。";

export const workflow__read_file = (): string => "Read file";

export const workflow__read_only = (): string => "只读";

export const workflow__read_write = (): string => "读写";

export const workflow__reasoning_part = (): string => "推理";

export const workflow__redo = (): string => "Redo";

export const workflow__reference_images = (): string => "参考图像";

export const workflow__refresh = (): string => "Refresh list";

export const workflow__refresh_image_models = (): string => "刷新本地图像模型";

export const workflow__remainder = (): string => 'Remainder (%)';

export const workflow__remove_reference = (): string => "恢复为固定值";

export const workflow__repeat = (): string => "Repeat";

export const workflow__request_input = (): string => "Request input";

export const workflow__result_files_unavailable = (): string => "Result files are no longer available. The workflow snapshot and recorded previews remain.";

export const workflow__result_unavailable = (): string => "此结果不可用或超出显示限制。";

export const workflow__result_view_limit = (): string => "仅在打开时加载媒体：图像最多 16 MiB，音频最多 64 MiB。文本和对话显示限制为 2 MiB。较大的结果请通过文件或 ZIP 获取。";

export const workflow__results = (): string => "Execution results";

export const workflow__retry_history_save = (): string => "Retry saving history";

export const workflow__role = (): string => "Role";

export const workflow__run = (): string => "Run sequentially";

export const workflow__run_activity_cannot_be_verified = (): string => "无法验证此运行的所有者。它可能仍在其他标签页或旧版本中运行。打开历史记录不会恢复运行。";

export const workflow__run_has_no_active_owner = (): string => "未找到此已保存运行的活动所有者。可以将其标记为已中断；保存前会再次检查所有者。";

export const workflow__run_history = (): string => "Run history";

export const workflow__run_is_active_or_awaiting_save = (): string => "正在运行或等待保存历史记录";

export const workflow__run_notice = (): string => "每次运行都使用开始时的定义副本。使用 OPFS 存储时，快照和有限的预览将保存到运行历史中。结果文件是临时文件，除非明确保存或下载。重新加载会结束运行，不会自动恢复。";

export const workflow__run_part_notice = (): string => "A saved part is a reusable selection of steps, not a standalone workflow. Insert it into a workflow to run it.";

export const workflow__run_snapshot = (): string => "Workflow at run start";

export const workflow__running = (): string => "Running";
