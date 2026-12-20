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

export const AppSidebar__new_studio_session = (): string => '새 세션';

export const AudioDrama__acting_direction = (): string => '연기 지시';

export const AudioDrama__add = (): string => '추가';

export const AudioDrama__add_line = (): string => '대사 추가';

export const AudioDrama__calmly = (): string => '차분하게';

export const AudioDrama__cast = (): string => '등장인물';

export const AudioDrama__character = (): string => '등장인물';

export const AudioDrama__character_number = ({ number }: { number: number }): string => `등장인물 ${number}`;

export const AudioDrama__cheerfully = (): string => '밝게';

export const AudioDrama__choose_a_new_voice = (): string => '목소리 다시 선택';

export const AudioDrama__choose_automatically = (): string => '자동 선택';

export const AudioDrama__choose_matching_model = (): string => '전체 대본에는 Drama 3을, 개별 대사에는 음성 합성 모델을 선택하세요.';

export const AudioDrama__choose_voices_for = ({ names }: { names: string }): string => `${names}에 저장한 음성을 지정하세요.`;

export const AudioDrama__confused = (): string => '당황해서';

export const AudioDrama__could_not_mix_lines = (): string => '대사를 합치지 못했습니다. 오디오와 대본 길이를 확인해 주세요.';

export const AudioDrama__delete_line = (): string => '대사 삭제';

export const AudioDrama__direction = (): string => '연출';

export const AudioDrama__direction_for_line = ({ number }: { number: number }): string => `대사 ${number} 연기 지시`;

export const AudioDrama__download_and_generate = (): string => '다운로드 후 생성';

export const AudioDrama__edited = (): string => '수정됨';

export const AudioDrama__enter_a_line = (): string => '대사 입력…';

export const AudioDrama__first_sixteen_characters = (): string => 'Drama 3에서는 처음 16명만 지원합니다. 나머지 대사의 등장인물을 변경하세요.';

export const AudioDrama__forcefully = (): string => '힘차게';

export const AudioDrama__generate_all = (): string => '전체 생성';

export const AudioDrama__generate_line = (): string => '이 대사 생성';

export const AudioDrama__generating = (): string => '생성 중…';

export const AudioDrama__generating_audio = (): string => '오디오 생성 중';

export const AudioDrama__go_to_line = (): string => '대사 위치로 이동';

export const AudioDrama__last_generated_audio = (): string => '마지막으로 생성한 오디오를 재생하고 저장합니다. 새 대사와 수정 사항은 아직 반영되지 않았습니다.';

export const AudioDrama__laughing = (): string => '웃으며';

export const AudioDrama__line = ({ number }: { number: number }): string => `대사 ${number}`;

export const AudioDrama__line_by_line = (): string => '대사별 생성';

export const AudioDrama__line_count = ({ count }: { count: number }): string => `대사 ${count}개`;

export const AudioDrama__loading_session = (): string => '세션을 불러오는 중…';

export const AudioDrama__model_selects_the_voice = (): string => '모델이 음성 선택';

export const AudioDrama__move_down = (): string => '아래로 이동';

export const AudioDrama__move_up = (): string => '위로 이동';

export const AudioDrama__name = (): string => '이름';

export const AudioDrama__new_script = (): string => '새 대본';

export const AudioDrama__no_reference = (): string => '참조 음성 없음';

export const AudioDrama__pause_after_line = ({ number }: { number: number }): string => `대사 ${number} 뒤의 간격`;

export const AudioDrama__play_line = (): string => '이 대사 재생';

export const AudioDrama__preparing_voice = (): string => '목소리 준비 중…';

export const AudioDrama__preview_voice = (): string => '목소리 미리 듣기';

export const AudioDrama__regenerate = (): string => '다시 생성';

export const AudioDrama__save_a_voice_first = (): string => '오디오 생성에서 음성을 저장한 후 등장인물에 지정하세요.';

export const AudioDrama__save_audio = (): string => '오디오 저장';

export const AudioDrama__script = (): string => '대본';

export const AudioDrama__script_voice = (): string => '이 대본의 목소리';

export const AudioDrama__seconds = ({ seconds }: { seconds: string }): string => `${seconds}초`;

export const AudioDrama__select_a_speech_model = (): string => '지원되는 음성 모델을 선택하세요.';

export const AudioDrama__select_voice = (): string => '음성 선택';

export const AudioDrama__slowly = (): string => '천천히';

export const AudioDrama__stop_preview = (): string => '미리 듣기 중지';

export const AudioDrama__surprised = (): string => '놀라서';

export const AudioDrama__timeline = (): string => '타임라인';

export const AudioDrama__use_a_line_or_sample = (): string => '적절한 대사를 참조 음성으로 사용합니다. 적절한 대사가 없으면 예문으로 별도의 음성을 생성합니다.';

export const AudioDrama__use_this_voice = (): string => '이 대사의 목소리를 등장인물에 적용';

export const AudioDrama__voice_for = ({ name }: { name: string }): string => `${name}의 음성`;

export const AudioDrama__whisper = (): string => '속삭이듯';

export const AudioDrama__whole_script = (): string => '전체 대본 생성';

export const AudioTarget__compute_with = (): string => '처리 기기';

export const AudioTarget__connect_in_rpc_settings = (): string => 'Naidan RPC 설정에서 선택한 기기에 연결하세요.';

export const AudioTarget__connection_unavailable = (): string => 'Naidan RPC 연결을 사용할 수 없음';

export const AudioTarget__could_not_check_permissions = (): string => '선택한 기기의 권한을 확인할 수 없습니다. 모델 목록을 새로고침한 후 다시 시도하세요.';

export const AudioTarget__could_not_load_models = (): string => '모델 목록을 불러오지 못했습니다. 연결과 권한을 확인한 다음 새로고침하세요.';

export const AudioTarget__input_sent_to_selected_device = (): string => '시작하면 입력 내용이 선택한 기기로 전송됩니다.';

export const AudioTarget__loading_models = (): string => '모델 목록을 불러오는 중…';

export const AudioTarget__local_audio_unavailable_in_portable_html = (): string => '휴대용 HTML 버전에서는 이 기기에서 오디오를 처리할 수 없습니다. Naidan RPC를 사용하거나 호스팅 버전을 여세요.';

export const AudioTarget__no_models_available = (): string => '선택한 기기에 이 작업에 사용할 수 있는 모델이 없습니다.';

export const AudioTarget__not_allowed_on_selected_device = (): string => '선택한 기기에서 이 작업이 허용되지 않습니다. 해당 기기의 Naidan RPC 설정에서 권한을 확인한 후 모델 목록을 새로고침하세요.';

export const AudioTarget__refresh_models = (): string => '모델 목록 새로고침';

export const AudioTarget__this_device = (): string => '이 기기';

export const DramaScriptDialog__actor_voice = ({ name, voice }: { name: string; voice: string }): string => `${name}(${voice})`;

export const DramaScriptDialog__apply_to_script = (): string => '대본에 적용';

export const DramaScriptDialog__applying_replaces_takes = (): string => '현재 대본에 적용하면 생성한 오디오가 삭제됩니다. 유지하려면 ‘새 대본으로 열기’를 선택하세요.';

export const DramaScriptDialog__bulk_edit = (): string => '일괄 편집';

export const DramaScriptDialog__close = (): string => '닫기';

export const DramaScriptDialog__copied = (): string => '복사됨';

export const DramaScriptDialog__copy = (): string => '복사';

export const DramaScriptDialog__copy_manually = (): string => '선택한 대본을 직접 복사하세요.';

export const DramaScriptDialog__edit_entire_script = (): string => '전체 대본 편집';

export const DramaScriptDialog__edit_raw_drama_3 = (): string => 'Drama 3 원문 편집';

export const DramaScriptDialog__edit_script_formats = (): string => 'JSONL, JSON, YAML 또는 Drama 3 원문 편집';

export const DramaScriptDialog__example_line = (): string => '{"speaker":"미나","text":"들려?","instructions":"속삭이듯","pause":0.5}';

export const DramaScriptDialog__generate_per_line = (): string => '대사별로 생성';

export const DramaScriptDialog__generate_together = (): string => '한 번에 생성';

export const DramaScriptDialog__keep_cues_in_speaker_lines = (): string => '화자 태그로 대사를 구분합니다. 연출 지시는 본문에 그대로 남습니다.';

export const DramaScriptDialog__line_count = ({ count }: { count: number }): string => `대사 ${count}개`;

export const DramaScriptDialog__open_as_new_script = (): string => '새 대본으로 열기';

export const DramaScriptDialog__script_data = (): string => '대본 데이터';

export const DramaScriptDialog__script_formats = (): string => 'JSONL, JSON, YAML 또는 Drama 3 원문';

export const DramaScriptDialog__speaker_and_text_help = (): string => (
  'speaker에 등장인물 이름을, text에 대사를 입력하세요. 이름이 같으면 같은 배역으로 지정됩니다. instructions에는 연기 지시를, pause에는 대사 뒤에 쉴 시간을 초 단위로 입력하세요.'
);

export const DramaScriptDialog__speaker_number = ({ name, number }: { name: string; number: number }): string => `${name}(화자 ${number})`;

export const ExportOptions__check_subtitle_times = (): string => '각 자막의 시작 시간과 종료 시간을 확인하세요.';

export const ExportOptions__could_not_export_file = (): string => '파일을 내보낼 수 없습니다.';

export const ExportOptions__export = (): string => '내보내기';

export const ExportOptions__file_name = (): string => '파일 이름';

export const ExportOptions__plain_text = (): string => '일반 텍스트';

export const LlamaCppBrowserGenerationPreferences__disabled = (): string => "사용 안 함";

export const LlamaCppBrowserGenerationPreferences__image_input = (): string => "이미지 입력";

export const LlamaCppBrowserGenerationPreferences__inherit = ({ value }: { value: string | undefined }): string => value === undefined ? "상속" : "상속: " + value;

export const LlamaCppBrowserGenerationPreferences__mtp_support_is_pending = (): string => "채팅의 MTP 지원은 준비 중입니다. 이 설정은 저장됩니다.";

export const LlamaCppBrowserGenerationPreferences__multi_token_prediction = (): string => "다중 토큰 예측(MTP)";

export const LlamaCppBrowserGenerationPreferences__when_available = (): string => "사용 가능한 경우";

export const LlamaCppBrowserGlobalGenerationPreferences__could_not_save = (): string => "이 설정을 저장할 수 없습니다.";

export const MediaSessions__delete_session = (): string => '세션 삭제';

export const MediaSessions__delete_session_and_its_contents = ({ name }: { name: string }): string => `‘${name}’ 세션과 그 내용을 삭제할까요? 이 작업은 취소할 수 없습니다.`;

export const MediaSessions__sessions = (): string => '세션';

export const MediaSource__change = (): string => '변경';

export const MediaSource__choose_file = (): string => '파일 선택';

export const MediaSource__drop_an_audio_file = (): string => '오디오 파일 놓기';

export const MediaSource__drop_an_audio_or_video_file = (): string => "오디오 또는 동영상 파일 놓기";

export const MediaSource__drop_here = (): string => '여기에 놓기';

export const NaidanRpcTab__audio_enhancement = (): string => '오디오 향상';

export const NaidanRpcTab__speech_recognition = (): string => '음성 인식';

export const NaidanRpcTab__speech_synthesis = (): string => '음성 합성';

export const NaidanRpcTab__voice_conversation = (): string => '음성 대화';

export const Narration__add = (): string => '추가';

export const Narration__add_reference_audio_or_gguf = (): string => '참조 음성 또는 목소리 GGUF 추가';

export const Narration__advanced_settings = (): string => '고급 설정';

export const Narration__audio_generation = (): string => '음성 생성';

export const Narration__built_in_voice = (): string => '모델에 내장된 목소리';

export const Narration__character_count = ({ count }: { count: number }): string => String(count) + '자';

export const Narration__choose_a_reference_file = (): string => '참조 파일을 선택하세요.';

export const Narration__choose_reference_file_again = (): string => '음성을 다시 생성하려면 참조 파일을 다시 선택하세요.';

export const Narration__clear_text = (): string => '내용 지우기';

export const Narration__create_a_new_voice = (): string => '새 목소리 만들기';

export const Narration__download_and_generate = (): string => '다운로드 후 생성';

export const Narration__downloading_model = (): string => '모델 다운로드 중';
