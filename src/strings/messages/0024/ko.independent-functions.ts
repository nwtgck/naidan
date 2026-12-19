export const workflow__runtime_type_check = (): string => "값을 받으면 형식을 확인합니다.";

export const workflow__save = (): string => "Save";

export const workflow__save_as_part = (): string => "Save selected steps as a part";

export const workflow__save_copy = (): string => "Save a copy";

export const workflow__save_error = (): string => "Could not complete the operation.";

export const workflow__saved = (): string => "Saved";

export const workflow__saving_unavailable = (): string => "Saving workflows requires OPFS storage and Web Locks. You can still edit and export the definition.";

export const workflow__search_query = (): string => "검색어";

export const workflow__select_models = (): string => "모델 선택";

export const workflow__select_step = (): string => "Select a step to configure its inputs.";

export const workflow__selected = (): string => "Selected";

export const workflow__settings = (): string => "Step settings";

export const workflow__share_structure = (): string => "구조만 내보내기";

export const workflow__share_structure_notice = (): string => "입력한 내용, 이름, 모델 연결, 폴더 참조, 도구 인수를 제거합니다. 참조 관계와 제어 구조는 새 식별자로 유지합니다. 바로 실행할 수 있는 백업이 아니라 다시 설정할 템플릿입니다. 공유 전에 확인하세요.";

export const workflow__shell_mount_notice = (): string => "매번 새 셸에서 선택한 폴더만 /workspace에 연결합니다. 다른 Naidan 폴더나 채팅 파일은 연결하지 않습니다.";

export const workflow__shell_script = (): string => "셸 스크립트";

export const workflow__shell_timeout_milliseconds = (): string => "셸 시간 제한(밀리초)";

export const workflow__source = (): string => "Source";

export const workflow__start_value = (): string => "시작 값";

export const workflow__state_notice = (): string => "Loop state, emitted items and branch outputs can be configured in the step JSON.";

export const workflow__stderr_limit_bytes = (): string => "표준 오류 한도(바이트)";

export const workflow__stdout_limit_bytes = (): string => "표준 출력 한도(바이트)";

export const workflow__step_executions = (): string => 'Step executions';

export const workflow__step_reference = (): string => "Step output";

export const workflow__steps = (): string => "Steps";

export const workflow__stop = (): string => "Stop generation";

export const workflow__stop_after_iteration = (): string => 'Stop after this iteration when';

export const workflow__stop_on_tool_failure = (): string => "오류로 중지";

export const workflow__structured_input = (): string => "Structured input (JSON)";

export const workflow__subtract_numbers = (): string => 'Subtract (−)';

export const workflow__system_prompt = (): string => "System prompt override";

export const workflow__temperature = (): string => "Temperature";

export const workflow__temporary_results_notice = (): string => "Result files use temporary storage and may expire. This snapshot remains available for copying even after the files are gone.";

export const workflow__text_generation = (): string => "Generate text";

export const workflow__text_preview_unavailable = (): string => "출력이 올바른 UTF-8 텍스트가 아닙니다. 바이너리 출력을 사용하세요.";

export const workflow__then = (): string => "When true";

export const workflow__time_limit = (): string => 'Time limit';

export const workflow__timeout_includes_waiting = (): string => 'Includes time spent waiting for input and permission. Completed outputs remain available after the time limit.';

export const workflow__timeout_seconds = (): string => 'Time limit (seconds)';

export const workflow__tool = (): string => "도구";

export const workflow__tool_arguments = (): string => "도구 인수";

export const workflow__tool_call_id = (): string => "도구 호출 식별자";

export const workflow__tool_call_limit = (): string => "최대 도구 호출 수";

export const workflow__tool_failure_policy = (): string => "도구가 실패한 경우";

export const workflow__tool_history_notice = (): string => "이 부분은 과거 호출과 결과를 나타냅니다. 식별자를 일치시켜야 합니다. 권한을 부여하거나 도구를 실행하지 않습니다.";

export const workflow__tool_name = (): string => "도구 이름";

export const workflow__tool_permission = (): string => "이 도구 호출을 허용할까요?";

export const workflow__tool_permission_notice = (): string => "아래 인수를 확인하세요. 권한은 이번 호출에만 적용됩니다. 중지해도 셸이 이미 수행한 변경은 되돌리지 않습니다.";

export const workflow__tool_raw_arguments = (): string => "원래 인수 문자열";

export const workflow__tool_result_code = (): string => "도구 오류 코드";

export const workflow__tool_result_status = (): string => "도구 결과 상태";

export const workflow__tool_round_limit = (): string => "최대 생성 라운드 수";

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
    tool_output: '도구 결과',
    definition: "정의의 고정값",
    model_output: "모델 응답",
    file_input: "파일",
    interactive_input: "실행 중 입력",
    unknown: "알 수 없음",
  };
  return "값의 출처: " + sources.map(source => labels[source]).join(', ');
}

export const workflow__view_result = (): string => "결과 보기";

export const workflow__waiting = (): string => "Waiting for input";

export const workflow__workflows = (): string => "Workflows";

export const workflow__write_file = (): string => "Write file";

export const workflow__written_files = (): string => "Files saved during this run. Downloads capture their contents when first opened.";

export const LlamaCppBrowserGenerationPreferences__disabled = (): string => "사용 안 함";

export const LlamaCppBrowserGenerationPreferences__image_input = (): string => "이미지 입력";

export const LlamaCppBrowserGenerationPreferences__inherit = ({ value }: { value: string | undefined }): string => value === undefined ? "상속" : "상속: " + value;

export const LlamaCppBrowserGenerationPreferences__mtp_support_is_pending = (): string => "채팅의 MTP 지원은 준비 중입니다. 이 설정은 저장됩니다.";

export const LlamaCppBrowserGenerationPreferences__multi_token_prediction = (): string => "다중 토큰 예측(MTP)";

export const LlamaCppBrowserGenerationPreferences__when_available = (): string => "사용 가능한 경우";

export const LlamaCppBrowserGlobalGenerationPreferences__could_not_save = (): string => "이 설정을 저장할 수 없습니다.";

export const llamaCppBrowserChatPreferences__image_disabled_input = (): string => "이 채팅에서는 이미지 입력을 사용할 수 없습니다. 이미지를 삭제하거나 채팅 설정에서 이미지 입력을 허용하세요.";

export const llamaCppDiagnostics__checking_shared_worker = (): string => "SharedWorker 확인 중…";

export const llamaCppDiagnostics__diagnostics_worker = (): string => "진단용 Worker";

export const llamaCppDiagnostics__latest_completed_result = (): string => "최근 완료된 결과";

export const llamaCppDiagnostics__partial_results = (): string => "일부 결과";

export const llamaCppDiagnostics__results_by_model = (): string => "모델별 결과";

export const llamaCppDiagnostics__shared_worker_could_not_start = (): string => "SharedWorker를 시작하지 못했습니다. 다시 시도하려면 모델 목록을 새로고침하세요.";

export const llamaCppDiagnostics__shared_worker_unavailable = (): string => "이 환경에서는 SharedWorker를 사용할 수 없습니다.";

export const llamaCppDiagnostics__streaming_zip_unavailable = (): string => "이 환경에서는 모델별 ZIP을 스트리밍으로 저장할 수 없습니다. 아래 버튼으로 전체 결과를 저장할 수 있습니다.";

export const llamaCppDiagnostics__whole_model = (): string => "모델 전체";

export const llamaCppDiagnostics__zips_available = ({ count }: { count: number }): string => `저장할 수 있는 ZIP ${count}개`;
