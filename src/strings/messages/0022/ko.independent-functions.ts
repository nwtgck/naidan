export const translation__detect_language = (): string => "언어 감지";

export const translation__easy_japanese = (): string => "쉬운 일본어";

export const translation__enter_source_text = (): string => "번역할 텍스트 입력";

export const translation__find_translation_models = (): string => "번역 모델 찾기";

export const translation__glossary = (): string => "용어집";

export const translation__japanese_style = (): string => "일본어 문체";

export const translation__model_selection_help = (): string => "모델을 추가한 후 “번역에 사용”을 선택하세요. 채팅의 기본 모델은 변경되지 않습니다.";

export const translation__model_unreadable = (): string => "모델을 읽을 수 없습니다. 모델 파일을 사용할 수 있는지 확인하세요.";

export const translation__models_on_your_device = (): string => '기기의 모델';

export const translation__no_matching_languages = (): string => '일치하는 언어가 없습니다';

export const translation__plain_style = (): string => "상체";

export const translation__polite_style = (): string => "경체";

export const translation__preferences_not_saved = (): string => "설정을 저장할 수 없습니다. 이전 선택은 변경되지 않았습니다. 다시 선택하세요.";

export const translation__preparing_model = (): string => "모델 준비 중…";

export const translation__previous_translation = (): string => '이전 번역';

export const translation__privacy_notice = (): string => "모델과 언어만 저장합니다. 원문, 번역문 및 추가 옵션은 저장하지 않습니다.";

export const translation__processing_source = (): string => "원문 처리 중…";

export const translation__reference_context = (): string => "참고 문맥";

export const translation__remove_term = (): string => "용어 삭제";

export const translation__reserved_tokens_not_allowed = (): string => "원문, 문맥 및 용어집에는 <|plamo:로 시작하는 예약 토큰을 사용할 수 없습니다.";

export const translation__runtime_busy = (): string => "다른 작업이 모델 실행 환경을 사용하고 있습니다.";

export const translation__runtime_unavailable = (): string => "이 환경에서는 실행할 수 없습니다. 번역 모델 설정을 확인하세요.";

export const translation__search_languages = (): string => '언어 검색';

export const translation__selected_model = (): string => "선택됨";

export const translation__source_language = (): string => "원문 언어";

export const translation__source_term = (): string => "원어";

export const translation__source_text = (): string => "원문";

export const translation__source_too_long = (): string => "입력과 출력이 모델의 문맥 길이를 초과합니다. 원문을 나누거나 모델 설정에서 문맥 길이를 조정하세요.";

export const translation__stop = (): string => "중지";

export const translation__stopping = (): string => "중지 중…";

export const translation__supported_models_help = (): string => "PLaMo 3 Translate를 지원합니다. 모델 선택 시 내장 번역 템플릿을 확인합니다. 공용 목록에는 다른 용도의 모델도 표시됩니다.";

export const translation__swap_languages = (): string => "언어 바꾸기(원문 언어를 지정해야 합니다)";

export const translation__target_language = (): string => "번역 언어";

export const translation__translate = (): string => "번역하기";

export const translation__translated_term = (): string => "번역어";

export const translation__translated_text = (): string => "번역문";

export const translation__translating = (): string => "번역 중…";

export const translation__translation = (): string => "번역";

export const translation__translation_appears_here = (): string => "번역문이 여기에 표시됩니다";

export const translation__translation_complete = (): string => "번역 완료";

export const translation__translation_failed = (): string => "번역에 실패했습니다. 모델과 실행 환경 설정을 확인한 후 다시 시도하세요.";

export const translation__translation_options = (): string => "번역 옵션";

export const translation__translation_stopped = (): string => "중지되었습니다. 표시된 번역은 미완성입니다.";

export const translation__translation_truncated = (): string => "출력 한도에 도달했습니다. 원문을 나누어 다시 번역하세요.";

export const translation__unexpected_model_output = (): string => "모델이 번역 대신 지원되지 않는 응답을 반환했습니다.";

export const translation__unsupported_model = (): string => "지원되는 번역 템플릿을 확인할 수 없습니다. PLaMo 3 Translate GGUF 모델을 선택하세요.";

export const translation__use_for_translation = (): string => "번역에 사용";

export const translation__waiting_for_translation = (): string => "첫 번역문을 기다리는 중…";

export const useAppEntry__could_not_open_model_browser = () => "모델 목록을 열 수 없습니다.";

// TODO: Translate this message into Korean.
export const useAudioTranscriptionPreferences__could_not_save_auto_copy = (): string => 'Could not save the automatic copy setting. Try again.';

// TODO: Translate this message into Korean.
export const useAudioTranscriptionPreferences__could_not_save_microphone_segment_length = (): string => "Could not save the microphone segment length.";

// TODO: Translate this message into Korean.
export const useAudioTranscriptionPreferences__could_not_save_model_auto_load = (): string => "Could not save the automatic model loading setting.";

// TODO: Translate this message into Korean.
export const useAudioTranscriptionPreferences__could_not_save_model_selection = (): string => "Could not save the selected transcription model.";

// TODO: Translate this message into Korean.
export const useAudioTranscriptionPreferences__could_not_save_recognition_language = (): string => "Could not save the audio language.";

export const useBinaryActions__delete_binary_object = (): string => '바이너리 객체를 삭제할까요?';

export const useBinaryActions__delete_binary_object_warning = ({ name }: { name: string }): string => `"${name}" 파일을 삭제하시겠습니까? 이 작업은 실행 취소할 수 없습니다. 이 파일을 참조하는 채팅 메시지에서는 파일이 누락된 것으로 표시됩니다.`;

export const useBinaryActions__delete_permanently = (): string => '영구 삭제';

export const useChatLifecycle__chat_was_deleted = ({ chatTitle }: {
  readonly chatTitle:
    | { readonly type: 'titled', readonly value: string }
    | { readonly type: 'untitled' },
}): string => {
  switch (chatTitle.type) {
  case 'titled':
    return `채팅 "${chatTitle.value}" 삭제됨`;
  case 'untitled':
    return '채팅 "제목 없음" 삭제됨';
  default: {
    const _ex: never = chatTitle;
    return _ex;
  }
  }
};

export const useChatLifecycle__undo = (): string => '실행 취소';

export const useChatOrganization__copy_of_chat_group = ({ groupName }: { groupName: string }): string => `${groupName}의 복사본`;

export const useImageGeneration__failed_to_generate_image = (): string => '이미지 생성 실패.';

export const useImageGeneration__failed_to_reencode_image = ({ format }: { format: string }): string => `이미지 재인코딩에 실패해 원본을 사용합니다. 대상 형식: ${format}`;

export const useImageGeneration__no_suitable_image_generation_model_found = (): string => '적합한 이미지 생성 모델을 찾을 수 없습니다(x/z-image-turbo:로 시작하는 모델)';

export const useLocalModelStart__could_not_save_the_default_model_your_chat_is_ready = (): string => '기본 모델을 저장하지 못했습니다. 채팅은 사용할 수 있습니다.';

export const usePrompt__prompt = (): string => '프롬프트';

export const useSettings__data_successfully_imported_from_url = (): string => 'URL에서 데이터를 성공적으로 가져왔습니다.';

export const useSettings__failed_to_fetch_models_for_settings = (): string => '설정용 모델을 가져오지 못했습니다';

export const useSettings__failed_to_import_data_from_url = (): string => 'URL에서 데이터를 가져오지 못했습니다.';

export const useSettings__invalid_storage_type_falling_back_to_default_detection = (): string => 'localStorage에서 잘못된 저장소 유형을 찾았습니다. 기본 감지로 돌아갑니다.';

export const useSettings__ok = (): string => '확인';

export const useSettings__request_to_use_storage_type_was_ignored = ({ savedStorageType, requestedStorageType }: { savedStorageType: string; requestedStorageType: string }): string => `현재 저장소 유형: "${savedStorageType}". 쿼리 매개변수에서 요청한 저장소 유형은 적용되지 않았습니다: "${requestedStorageType}".`;

export const useSettings__storage_already_initialized = (): string => '저장소가 이미 초기화됨';

export const useSettings__storage_type_is_already_set_and_requested_type_was_ignored = ({ savedStorageType, requestedStorageType }: { savedStorageType: string; requestedStorageType: string }): string => `현재 저장소 유형: "${savedStorageType}". 쿼리 매개변수에서 요청한 유형은 적용되지 않았습니다: "${requestedStorageType}".`;

export const volumes__access_mode = (): string => '접근 모드';

export const volumes__active_count = ({ count }: { count: number }): string => `${count}개 사용 중`;

export const volumes__add_folder = (): string => '폴더 추가';

export const volumes__add_folder_requires_chromium = (): string => '폴더 추가에는 Chromium 기반 브라우저가 필요합니다';

export const volumes__add_or_copy_folder_into_browser_storage = (): string => '폴더를 추가하거나 브라우저 저장소로 복사하세요.';

export const volumes__ai_can_read_and_modify_files = (): string => 'AI가 파일을 읽고 수정할 수 있습니다';

export const volumes__ai_can_read_not_write = (): string => 'AI가 파일을 읽을 수 있지만 쓸 수는 없습니다';

export const volumes__cancel = (): string => '취소';

export const volumes__change_access_later = (): string => '나중에 폴더 설정에서 변경할 수 있습니다.';

export const volumes__choose_access_level = (): string => '접근 수준 선택';

export const volumes__chromium_browser_over_https = (): string => 'HTTPS에서 Chrome, Edge, Brave, Opera, Vivaldi 또는 Arc를 사용하세요.';

export const volumes__configure = (): string => '설정';

export const volumes__copied = (): string => '복사됨';

export const volumes__copied_folder = (): string => '복사된 폴더';

export const volumes__copy_does_not_change_disk_files = (): string => '복사본이 만들어지며 디스크의 원본 파일은 그대로 유지됩니다.';

export const volumes__copy_folder = (): string => '폴더 복사';

export const volumes__copy_is_stored_in_browser_opfs = (): string => (
  '복사본은 브라우저의 출처 격리 비공개 저장소(OPFS)에 저장되며 세션 간 유지되고 오프라인에서도 작동합니다.'
);

export const volumes__copy_single_file_instead = (): string => '대신 단일 파일 복사';

export const volumes__copying_file_to_browser = (): string => '파일을 브라우저로 복사 중...';

export const volumes__copying_folder_to_browser = (): string => '폴더를 브라우저로 복사 중...';

export const volumes__delete = (): string => '삭제';

export const volumes__delete_folder = (): string => '폴더 삭제';

export const volumes__delete_folder_warning = ({ name }: { name: string }): string => (
  `“${name}” 폴더를 삭제하시겠어요? 브라우저에 복사된 모든 데이터가 영구적으로 삭제됩니다.`
);

export const volumes__drop_to_copy_to_browser = (): string => '드롭하여 브라우저로 복사';

export const volumes__failed_to_add_folder = (): string => '폴더를 추가하지 못했습니다';

export const volumes__failed_to_add_folder_with_error = ({ errorMessage }: { errorMessage: string }): string => `폴더를 추가하지 못했습니다: ${errorMessage}`;

export const volumes__failed_to_copy = ({ errorMessage }: { errorMessage: string }): string => `복사하지 못했습니다: ${errorMessage}`;

export const volumes__failed_to_copy_file = ({ errorMessage }: { errorMessage: string }): string => `파일을 복사하지 못했습니다: ${errorMessage}`;

export const volumes__failed_to_copy_folder = ({ errorMessage }: { errorMessage: string }): string => `폴더를 복사하지 못했습니다: ${errorMessage}`;

export const volumes__failed_to_delete_folder = (): string => '폴더를 삭제하지 못했습니다';

export const volumes__failed_to_load_folders = (): string => '폴더를 불러오지 못했습니다';

export const volumes__failed_to_remove_folder = (): string => '폴더 사용을 해제하지 못했습니다';

export const volumes__failed_to_rename_folder = (): string => '폴더 이름을 변경하지 못했습니다';

export const volumes__failed_to_update_path_settings = (): string => '경로 설정을 업데이트하지 못했습니다';

export const volumes__file_copied_to_your_folders = ({ name }: { name: string }): string => `“${name}” 파일을 폴더에 복사했습니다`;

export const volumes__file_progress = ({ processed, total }: { processed: number; total: number }): string => `${processed} / ${total}개 파일`;

export const volumes__folder_added_to_your_folders = ({ name }: { name: string }): string => `“${name}” 폴더를 추가했습니다`;

export const volumes__folder_deleted = (): string => '폴더가 삭제되었습니다';

export const volumes__folder_is_no_longer_in_use = ({ name }: { name: string }): string => `“${name}” 폴더 사용을 중지했습니다`;

export const volumes__folder_is_now_in_use = ({ name }: { name: string }): string => `“${name}” 폴더를 사용 중입니다`;

export const volumes__folder_or_file = (): string => '폴더 또는 파일';

export const volumes__folder_removed = (): string => '폴더 사용이 해제되었습니다';

export const volumes__folders = (): string => '폴더';

export const volumes__give_ai_access_to_files_in_your_folders = (): string => 'AI가 폴더의 파일에 접근하도록 허용합니다';

export const volumes__imported_folder = (): string => '가져온 폴더';

export const volumes__in_use = (): string => '사용 중';

export const volumes__in_use_globally = (): string => '전체에서 사용 중';

export const volumes__linked = (): string => '연결됨';

export const volumes__linked_folder = (): string => '연결된 폴더';

export const volumes__linking_external_folders_not_supported = (): string => '이 브라우저는 외부 폴더 연결을 지원하지 않습니다.';

export const volumes__more_actions = (): string => '추가 작업';

export const volumes__mount_path_already_in_use = (): string => '마운트 경로가 이미 사용 중입니다';

export const volumes__name_cannot_be_empty = (): string => '이름은 비워 둘 수 없습니다';

export const volumes__no_folders_configured = (): string => '설정된 폴더가 없습니다';

export const volumes__not_in_use = (): string => '사용하지 않음';

export const volumes__not_in_use_globally = (): string => '전체에서 사용하지 않음';

export const volumes__not_supported_in_browser_or_context = (): string => '이 브라우저 또는 실행 환경에서는 지원되지 않습니다.';

export const volumes__opfs_not_supported = (): string => '이 브라우저는 OPFS를 지원하지 않습니다.';

export const volumes__original_folder_is_never_touched = (): string => '원본 폴더는 변경되지 않습니다';

export const volumes__path = (): string => '경로';

export const volumes__path_settings_updated = (): string => '경로 설정이 업데이트되었습니다';

export const volumes__permission_denied_folder_may_not_be_accessible = (): string => '권한이 거부되었습니다. 폴더에 접근할 수 없을 수 있습니다.';

export const volumes__read_only = (): string => '읽기 전용';

export const volumes__read_write = (): string => '읽기/쓰기';

export const volumes__remove = (): string => '사용 해제';

export const volumes__remove_folder = (): string => '폴더 사용 해제';

export const volumes__remove_folder_warning = ({ name }: { name: string }): string => (
  `“${name}” 폴더 사용을 해제하시겠어요? 이 폴더 사용은 중지되지만 원본 파일에는 영향을 주지 않습니다.`
);

export const volumes__rename = (): string => '이름 변경';

export const volumes__save = (): string => '저장';

export const volumes__save_changes = (): string => '변경 사항 저장';

export const volumes__stop_using = (): string => '사용 중지';

export const volumes__use = (): string => '사용';

export const volumes__what_is_copy_folder = (): string => '폴더 복사란 무엇인가요?';

export const volumes__why_add_folder_disabled = (): string => '폴더 추가를 사용할 수 없는 이유';

export const weshTerminal__cancel = (): string => '취소';

export const weshTerminal__close_session = (): string => '세션 닫기';

export const weshTerminal__close_session_aria = (): string => '세션 닫기';

export const weshTerminal__close_session_question = (): string => '세션을 닫으시겠어요?';

export const weshTerminal__close_terminal = (): string => '터미널 닫기';

export const weshTerminal__debug_terminal = (): string => '디버그 터미널';

export const weshTerminal__initializing_worker = (): string => 'Worker 초기화 중…';

export const weshTerminal__new = (): string => '새로 만들기';

export const weshTerminal__no_sessions_press_new_to_start_a_worker_backed_shell = (): string => '세션이 없습니다. “새로 만들기”를 눌러 Worker 기반 셸을 시작하세요.';

export const weshTerminal__session = ({ sessionNumber }: { sessionNumber: number }): string => `세션 ${sessionNumber}`;

export const weshTerminal__this_will_dispose_the_worker_and_lose_the_session_history_continue = (): string => 'Worker가 종료되고 세션 기록이 사라집니다. 계속하시겠어요?';

export const weshTerminal__wesh_terminal = (): string => 'Wesh 터미널';

export const workflow__add_field = (): string => "필드 추가";

export const workflow__add_item = (): string => "항목 추가";

export const workflow__add_message = (): string => "Add message";

export const workflow__add_numbers = (): string => 'Add (+)';

export const workflow__add_reference_image = (): string => "참조 이미지 추가";

export const workflow__add_step = (): string => "Add step";

export const workflow__add_text_part = (): string => "텍스트 추가";

export const workflow__all_conditions = (): string => 'All conditions are true';

export const workflow__allow = (): string => "Allow for this run";

export const workflow__any_condition = (): string => 'Any condition is true';

export const workflow__append_messages = (): string => "Append messages before generation";

export const workflow__apply = (): string => "Apply";

export const workflow__apply_image_model_selection = (): string => "이 모델 선택 적용";

export const workflow__arithmetic = (): string => 'Calculate a number';

export const workflow__array = (): string => "목록";

export const workflow__at_least = (): string => 'At least (≥)';

export const workflow__at_most = (): string => 'At most (≤)';

export const workflow__audio_connection_permission = (): string => "로컬 음성 생성을 허용할까요?";

export const workflow__audio_generation_limit = (): string => "음성 생성 한도에 도달했을 때";

export const workflow__audio_outputs_help = (): string => "출력은 audio(WAV 파일), metadata(실제 형식과 종료 사유), complete(정상 생성 완료 여부)입니다. 워크플로를 중지하면 생성 중인 음성은 항상 버립니다.";

export const workflow__audio_reference_help = (): string => "파일 읽기 또는 이전 음성 생성 단계의 바이너리 출력을 연결합니다. 참조 음성은 16 MiB 이하, 30초 이하여야 하며 자동으로 잘리지 않습니다.";

export const workflow__back_to_chats = (): string => "Back to chats";

export const workflow__back_to_editor = (): string => "Back to editor";

export const workflow__backup_contains_content = (): string => "전체 내보내기에는 입력한 내용, 연결 설정, 인증 정보가 포함될 수 있습니다. 공유 전에 확인하세요.";

export const workflow__body = (): string => "Steps to repeat";

export const workflow__boolean = (): string => "참 또는 거짓";

export const workflow__call_tool = (): string => "도구 호출";

export const workflow__cancel = (): string => "Cancel";

export const workflow__cancelled = (): string => "Stopped";

export const workflow__choices_help = (): string => "서로 다른 한 줄 문자열로 선택지를 2~10개 지정하세요. 선택한 문자열이 출력됩니다.";

export const workflow__choose_value = (): string => "값 선택";

export const workflow__clear_results = (): string => "결과 보기 닫기";

export const workflow__close_result = (): string => "결과 닫기";

export const workflow__collect_results = (): string => "각 결과 수집";

export const workflow__compare_numbers = (): string => 'Compare numbers';

export const workflow__completed = (): string => "Completed";

export const workflow__compose_json = (): string => "JSON 구성";

export const workflow__condition = (): string => "Condition";

export const workflow__confirm_clear = (): string => "현재 결과 보기를 닫을까요? 저장된 실행 기록과 폴더에 기록한 파일은 유지됩니다. 임시 파일은 일반적인 수명 주기를 따릅니다.";

export const workflow__confirm_delete = (): string => "Delete this saved definition? Generated files will not be deleted.";

export const workflow__confirm_discard = (): string => "Discard unapplied JSON or unsaved changes?";
