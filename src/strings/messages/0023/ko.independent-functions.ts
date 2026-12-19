export const workflow__connection_permission = (): string => "Allow this model connection?";

export const workflow__connections_notice = (): string => "Connections are stored with the definition. Changing app settings does not rewrite them.";

export const workflow__content = (): string => "Content";

export const workflow__continue = (): string => "Continue";

export const workflow__continue_in_chat = (): string => "새 채팅으로 복사";

export const workflow__continue_with_error_output = (): string => "ok = false로 계속";

export const workflow__continue_without_history_save = (): string => "Stop retrying the completion record? The saved start snapshot remains, but history will show that completion was not recorded.";

export const workflow__conversation = (): string => "Conversation";

export const workflow__copy_conversation_notice = (): string => "도구 결과를 포함한 완료된 대화를 새 채팅으로 복사할까요? 새 채팅은 현재 앱의 모델 설정을 사용하며 도구와 자동 제목 생성을 비활성화합니다. 원래 결과는 변경하지 않고, 복사 중에 모델이나 도구를 실행하지 않습니다.";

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

export const workflow__dynamic_connection_review_scope = (): string => "이 연결 또는 모델은 모델 응답, 파일, 실행 중 입력 또는 알 수 없는 출처에서 얻었습니다. 이번 실행에 한해 동일한 연결과 모델만 허용합니다. 다음 실행에서는 다시 확인합니다.";

export const workflow__edit_base_json = (): string => "고정 JSON 편집";

export const workflow__edit_reference = (): string => "참조 편집";

export const workflow__else = (): string => "Otherwise";

export const workflow__empty_steps = (): string => "Add a step or paste a workflow definition in JSON.";

export const workflow__end_exclusive = (): string => "끝 값 (제외)";

export const workflow__endpoint = (): string => "Endpoint";

export const workflow__equals = (): string => "같은지 비교";

export const workflow__error = (): string => "Stop with an error";

export const workflow__execution_limits = (): string => 'Execution limits';

export const workflow__execution_limits_hint = (): string => 'Limits apply to the entire run, including nested loops. Reaching a limit fails the run; a loop’s stop condition ends it normally.';

export const workflow__experimental_notice = (): string => "This feature is experimental. Future Naidan updates may make saved workflows unreadable. Keep important generated files separately.";

export const workflow__export_definition = (): string => "Export definition";

export const workflow__export_secret_warning = (): string => "The definition may include connection URLs, authentication headers, prompts and file references. Export only to a trusted location.";

export const workflow__expression = (): string => "계산식";

export const workflow__fail_on_incomplete_audio = (): string => "불완전한 음성을 출력하지 않고 실패 처리";

export const workflow__failed = (): string => "Failed";

export const workflow__file_name = (): string => "파일 이름";

export const workflow__finalizing_history = (): string => "Saving results and history…";

export const workflow__fixed_choices = (): string => "선택지에서 답변";

export const workflow__fixed_connection_review_scope = (): string => "이 고정 연결은 현재 편집 세션에서 아직 확인하지 않았습니다. 허용하면 다른 워크플로 또는 JSON 정의를 열거나, 확인한 연결을 초기화하거나, 페이지를 새로고침할 때까지 고정값에서 사용하는 동일한 연결과 모델의 확인을 생략합니다. 동적으로 얻은 대상은 허용되지 않습니다.";

export const workflow__fixed_value = (): string => "고정 값";

export const workflow__folder = (): string => "Folder";

export const workflow__folder_permission = (): string => "Allow access to this folder?";

export const workflow__for_each = (): string => "For each item";

export const workflow__forget_model_connection_reviews = (): string => "확인한 모델 연결 초기화";

export const workflow__format = (): string => "Format";

export const workflow__format_number = (): string => "숫자 형식";

export const workflow__get_field = (): string => "필드 가져오기";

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

export const workflow__header_names_values_hidden = (): string => "헤더 이름 (값 숨김)";

export const workflow__historical_tool_call = (): string => "과거 도구 호출";

export const workflow__historical_tool_result = (): string => "과거 도구 결과";

export const workflow__history_contains_private_data = (): string => "This local snapshot may contain prompts and connection settings. Review it before sharing.";

export const workflow__history_preview_notice = (): string => "Only the last 200 step entries and up to 4,096 characters per preview are recorded here. Full exported outputs are in the result folder.";

export const workflow__history_save_failed = (): string => "Run history could not be saved. Retry before starting another run.";

export const workflow__if = (): string => "Condition";

export const workflow__image_connection_permission = (): string => "이 로컬 이미지 모델을 허용할까요?";

export const workflow__image_generation = (): string => "이미지 생성";

export const workflow__image_inputs = (): string => "이미지 입력";

export const workflow__image_inputs_help = (): string => "PNG, JPEG, WebP 바이너리 출력을 연결하세요. 참조 이미지는 최대 8개이며 파일당 16 MiB, 전체 64 MiB, 한 변 8,192픽셀, 전체 16,777,216픽셀까지 가능합니다. 애니메이션 이미지는 사용할 수 없습니다. 모델도 이미지 입력을 지원해야 합니다.";

export const workflow__image_model_selection_help = (): string => "새로고침은 로컬 파일 목록만 표시합니다. 선택을 적용하면 기본 모델, 구성 파일, 어댑터가 고정됩니다. 실행 중에 누락된 파일을 다른 파일로 바꾸거나 모델을 다운로드하지 않습니다.";

export const workflow__image_outputs_help = (): string => "image는 PNG 형식의 바이너리 출력이며 metadata에는 크기와 지정한 시드가 포함됩니다. 바이너리를 JSON에 모으는 대신 반복 안에서 이미지를 저장하세요. 중지하면 미완성 이미지는 버립니다.";

export const workflow__image_strength = (): string => "변환 강도";

export const workflow__incompatible_value = (): string => "이 값은 여기에서 사용할 수 없습니다. 호환되는 값을 선택하세요.";

export const workflow__increment = (): string => "증가량";

export const workflow__initial_image = (): string => "초기 이미지";

export const workflow__initial_value = (): string => "초기 값";

export const workflow__input = (): string => "Input";

export const workflow__input_preview = (): string => "모델에 전달한 입력";

export const workflow__input_response = (): string => "Response";

export const workflow__insert_part = (): string => "Insert part";

export const workflow__interrupted = (): string => "중단됨";

export const workflow__interrupted_run_notice = (): string => "이 기록은 중단으로 표시되었습니다. 미리 보기는 마지막으로 저장된 진행 상황이며, 마지막으로 완료된 작업과 다를 수 있습니다. 단계 재개나 임시 파일 복원은 수행하지 않았습니다.";

export const workflow__interruption_recorded_at = (): string => "중단 기록 시각";

export const workflow__iterable_hint = (): string => "목록이나 수열을 선택하세요. 각 항목을 순서대로 처리합니다.";

export const workflow__join_text = (): string => "텍스트 연결";

export const workflow__json = (): string => "JSON";

export const workflow__json_notice = (): string => "Edit the workflow definition, not storage metadata. Apply to update the form.";

export const workflow__keep_incomplete_audio = (): string => "불완전한 음성을 보관하고 미완료로 표시";

export const workflow__key = (): string => "Key";

export const workflow__language_code = (): string => "언어 코드";

export const workflow__last_saved_progress = (): string => "마지막 진행 상황 저장";

export const workflow__latest_run = (): string => "Latest run";

export const workflow__less_than = (): string => 'Less than (<)';

export const workflow__limits_apply_next_run = (): string => 'Changes apply to the next run, not the run in progress.';

export const workflow__literal_json = (): string => "Fixed JSON value";

export const workflow__literal_text = (): string => "Fixed text";

export const workflow__live_image_preview = (): string => "이미지 생성 중 미리보기";

export const workflow__loading = (): string => "Loading…";

export const workflow__local_audio_help = (): string => "로컬에 저장된 llama.cpp browser 모델로 음성을 생성합니다. 후보 검색은 로컬 메타데이터만 읽으며 모델을 다운로드하거나 추론용으로 로드하지 않습니다.";

export const workflow__local_image_help = (): string => "stable-diffusion.cpp browser로 이미지 한 장을 생성합니다. 여러 프롬프트나 시드에는 반복을 사용하세요. 모델은 로컬 모델 라이브러리에 미리 준비되어 있어야 합니다.";

export const workflow__local_image_unavailable = (): string => "이 빌드에서는 로컬 이미지 생성을 사용할 수 없습니다. 이 단계는 계속 편집할 수 있습니다.";

export const workflow__loop_index = (): string => "Loop index (zero-based)";

export const workflow__loop_item = (): string => "Current loop item";

export const workflow__loop_state = (): string => "Loop state";

export const workflow__loop_stop_hint = (): string => 'Use this iteration’s outputs or incoming state. When true, save this iteration’s result and next state, then stop this loop successfully.';

export const workflow__mark_interrupted = (): string => "중단으로 기록";

export const workflow__mark_interrupted_notice = (): string => "이 실행을 중단으로 기록할까요? 마지막으로 저장된 진행 상황만 유지됩니다. 단계를 재개하거나 반복하거나 임시 파일을 복원하거나 작업을 되돌리지 않습니다. 기록 시각은 이 작업을 수행한 시각이며, 알 수 없는 실제 중단 시각이 아닙니다.";

export const workflow__max_tokens = (): string => "Maximum completion tokens";

export const workflow__model = (): string => "Model connection";

export const workflow__model_candidates_failed = (): string => "모델 목록을 불러오지 못했습니다. 모델 ID를 직접 입력할 수 있습니다.";

export const workflow__model_id = (): string => "Model ID";

export const workflow__model_tools = (): string => "모델이 선택하는 도구";

export const workflow__model_tools_folder_help = (): string => "셸은 /workspace에 연결한 이 폴더만 사용할 수 있습니다. 채팅 데이터와 전역 마운트는 공유하지 않습니다.";

export const workflow__model_tools_notice = (): string => "모델이 활성화된 도구를 호출할 수 있습니다. Wikipedia 요청과 셸 스크립트는 매번 별도로 확인합니다. 과거 호출 기록은 다시 실행하지 않습니다.";

export const workflow__more_results = (): string => "결과 더 보기";

export const workflow__move_down = (): string => "Move down";

export const workflow__move_up = (): string => "Move up";

export const workflow__multiply_numbers = (): string => 'Multiply (×)';

export const workflow__name = (): string => "Name";

export const workflow__negate_condition = (): string => 'Invert a condition';

export const workflow__new_part = (): string => "New part";

export const workflow__new_sample = (): string => "Example: sequential prompts";

export const workflow__new_workflow = (): string => "New workflow";

export const workflow__next_value = (): string => "다음 반복에 전달할 값";

export const workflow__no_documents = (): string => "No saved workflows or parts.";

export const workflow__no_end = (): string => "끝 값 없음";

export const workflow__no_results = (): string => "No execution results yet.";

export const workflow__no_run_history = (): string => "No run history yet. Run a workflow to record its snapshot.";

export const workflow__not_empty = (): string => "비어 있지 않은지 확인";

export const workflow__not_selected = (): string => "Not selected";

export const workflow__number = (): string => "숫자";

export const workflow__number_range = (): string => "수열";

export const workflow__object = (): string => "객체";

export const workflow__on_conflict = (): string => "When the file exists";

export const workflow__open_folder = (): string => "Open folder";

export const workflow__open_results = (): string => "Open results folder";

export const workflow__operation = (): string => 'Operation';

export const workflow__output = (): string => "Output name";

export const workflow__output_preview = (): string => "출력";

export const workflow__overwrite = (): string => "Overwrite";

export const workflow__page_id = (): string => "페이지 ID";

export const workflow__parameters = (): string => "생성 설정";

export const workflow__parse_json = (): string => "Parse JSON";

export const workflow__part_copy_notice = (): string => "Parts are copied on insertion. External references must be assigned in the destination workflow.";

export const workflow__partial_json = (): string => "Set this step with partial JSON";

export const workflow__partial_notice = (): string => "Only supplied fields are merged; arrays are replaced. Step identity and type stay unchanged.";

export const workflow__parts = (): string => "Saved parts";

export const workflow__path = (): string => "Relative path";

export const workflow__preview_interval = (): string => "미리보기 간격(단계 수)";

export const workflow__preview_limit = (): string => "The log keeps the most recent 200 steps and short previews. Save full results with file-output steps.";

export const workflow__preview_max_edge = (): string => "미리보기 최대 변 길이";

export const workflow__preview_notice = (): string => "이것은 임시 미리보기이며 완성된 결과가 아닙니다. 저장하거나 내보내지 않습니다.";

export const workflow__preview_start = (): string => "미리보기를 시작할 단계";

export const workflow__range_limits_hint = (): string => "끝이 없는 수열은 중지하거나 실행 한도에 도달하면 종료됩니다.";

export const workflow__read_file = (): string => "Read file";

export const workflow__read_only = (): string => "읽기 전용";

export const workflow__read_write = (): string => "읽기 및 쓰기";

export const workflow__reasoning_part = (): string => "추론";

export const workflow__redo = (): string => "Redo";

export const workflow__reference_images = (): string => "참조 이미지";

export const workflow__refresh = (): string => "Refresh list";

export const workflow__refresh_image_models = (): string => "로컬 이미지 모델 새로고침";

export const workflow__remainder = (): string => 'Remainder (%)';

export const workflow__remove_reference = (): string => "고정 값으로 되돌리기";

export const workflow__repeat = (): string => "Repeat";

export const workflow__request_input = (): string => "Request input";

export const workflow__result_files_unavailable = (): string => "Result files are no longer available. The workflow snapshot and recorded previews remain.";

export const workflow__result_unavailable = (): string => "이 결과를 사용할 수 없거나 표시 한도를 초과했습니다.";

export const workflow__result_view_limit = (): string => "미디어는 열 때만 불러옵니다. 이미지는 16 MiB, 오디오는 64 MiB, 텍스트와 대화 표시는 2 MiB까지 지원합니다. 더 큰 결과는 파일이나 ZIP으로 확인하세요.";

export const workflow__results = (): string => "Execution results";

export const workflow__retry_history_save = (): string => "Retry saving history";

export const workflow__role = (): string => "Role";

export const workflow__run = (): string => "Run sequentially";

export const workflow__run_activity_cannot_be_verified = (): string => "이 실행의 소유자를 확인할 수 없습니다. 다른 탭이나 이전 버전에서 실행 중일 수 있습니다. 기록을 열어도 실행이 재개되지 않습니다.";

export const workflow__run_has_no_active_owner = (): string => "저장된 실행의 활성 소유자를 찾지 못했습니다. 중단으로 기록할 수 있으며, 저장 전에 소유권을 다시 확인합니다.";

export const workflow__run_history = (): string => "Run history";

export const workflow__run_is_active_or_awaiting_save = (): string => "실행 중 또는 기록 저장 대기 중";

export const workflow__run_notice = (): string => "각 실행은 시작 시점의 정의 사본을 사용합니다. OPFS 저장소에서는 스냅샷과 제한된 미리 보기를 실행 기록에 저장합니다. 결과 파일은 명시적으로 저장하거나 다운로드하지 않으면 임시 파일입니다. 새로고침하면 실행이 종료되며 자동으로 재개되지 않습니다.";

export const workflow__run_part_notice = (): string => "A saved part is a reusable selection of steps, not a standalone workflow. Insert it into a workflow to run it.";

export const workflow__run_snapshot = (): string => "Workflow at run start";

export const workflow__running = (): string => "Running";
