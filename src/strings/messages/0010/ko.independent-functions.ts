export const LmParametersEditor__presence_penalty = (): string => '존재 페널티';

export const LmParametersEditor__reset_all = (): string => '모두 재설정';

export const LmParametersEditor__reset_to_default = (): string => '기본값으로 재설정';

export const LmParametersEditor__stop_sequences_json_array = (): string => '중지 시퀀스(JSON 배열)';

export const LmParametersEditor__temperature = (): string => '온도';

export const LmParametersEditor__top_p = (): string => 'Top P';

export const LmToolsSettings__changes_apply_to_this_browser_session_only_while_tool_config_persistence_is_disabled = (): string => '도구 구성 저장이 비활성화된 동안 변경 사항은 이 브라우저 세션에만 적용됩니다.';

export const LmToolsSettings__failed_to_save_chat_tool_settings = (): string => '채팅 도구 설정을 저장하지 못했습니다.';

export const LocalModelPreparation__local_files = (): string => "로컬 파일";

export const LocalModelSelectionDialog__cancel = (): string => '취소';

export const LocalModelSelectionDialog__choose_a_model_configuration = (): string => '모델 구성 선택';

export const LocalModelSelectionDialog__could_not_start_the_model_try_again = (): string => '모델을 시작하지 못했습니다. 다시 시도하세요.';

export const LocalModelSelectionDialog__start = (): string => '시작';

export const LocalModelSelectionDialog__these_files_contain_multiple_model_configurations = (): string => '이 파일에서 사용할 모델 구성을 선택하세요.';

export const Logo__naidan_logo = (): string => 'Naidan 로고';

export const MessageActions__compare_versions = (): string => '버전 비교';

export const MessageActions__copied = (): string => '복사됨!';

export const MessageActions__copy_link = (): string => '링크 복사';

export const MessageActions__copy_message = (): string => '메시지 복사';

export const MessageActions__copy_raw = (): string => '원본 복사';

export const MessageActions__edit_message = (): string => '메시지 편집';

export const MessageActions__failed_to_copy_message_link = (): string => '메시지 링크를 복사하지 못했습니다.';

export const MessageActions__fork_chat = (): string => '채팅 분기';

export const MessageActions__message_link_copied = (): string => '메시지 링크를 클립보드에 복사했습니다.';

export const MessageActions__more_actions = (): string => '추가 작업';

export const MessageActions__more_message_tools = (): string => '추가 메시지 도구';

export const MessageActions__regenerate_response = (): string => '응답 다시 생성';

export const MessageActions__resend_message = (): string => '메시지 다시 보내기';

export const MessageDiffModal__base = (): string => '기준';

export const MessageDiffModal__comparing_base_version = ({ version }: { version: number }): string => (
  `기준 v${version} 비교 중`
);

export const MessageDiffModal__copied = (): string => '복사됨!';

export const MessageDiffModal__copy_result = (): string => '결과 복사';

export const MessageDiffModal__copy_this_version = (): string => '이 버전 복사';

export const MessageDiffModal__diff_on = (): string => 'Diff 켜짐';

export const MessageDiffModal__exclude_from_diff = (): string => 'Diff에서 제외';

export const MessageDiffModal__include = (): string => '포함';

export const MessageDiffModal__include_in_diff = (): string => 'Diff에 포함';

export const MessageDiffModal__loading_more_versions = (): string => '더 많은 버전을 불러오는 중...';

export const MessageDiffModal__message_history_and_compare = (): string => '메시지 기록 및 비교';

export const MessageDiffModal__off = (): string => '꺼짐';

export const MessageDiffModal__reset_selection = (): string => '선택 재설정';

export const MessageDiffModal__select_versions_to_compare_differences = (): string => '차이를 비교할 버전을 선택하세요';

export const MessageDiffModal__skip = (): string => '건너뛰기';

export const MessageDiffModal__target = (): string => '대상';

export const MessageDiffModal__target_version = ({ version }: { version: number }): string => (
  `대상 v${version}`
);

export const MessageEditBranchAction__choose_how_to_branch = (): string => "분기 방식 선택";

export const MessageEditBranchAction__generate_a_reply_after_saving = (): string => "저장 후 답변을 생성합니다.";

export const MessageEditBranchAction__save_and_branch = (): string => "저장하고 분기";

export const MessageEditBranchAction__save_without_generating_a_reply = (): string => "답변을 생성하지 않고 저장합니다.";

export const MessageItem__cancel = (): string => '취소';

export const MessageItem__clear = (): string => '지우기';

export const MessageItem__clear_all_text = (): string => '모든 텍스트 지우기';

export const MessageItem__download_image = (): string => '이미지 다운로드';

export const MessageItem__generation_failed = (): string => '생성 실패';

export const MessageItem__high = (): string => '높음';

export const MessageItem__image_generated = (): string => '이미지가 생성되었습니다.';

export const MessageItem__image_missing = ({ fileName, fileSize }: { fileName: string; fileSize: string }): string => (
  `이미지 없음(${fileName}) - ${fileSize}`
);

export const MessageItem__low = (): string => '낮음';

export const MessageItem__medium = (): string => '중간';

export const MessageItem__more_message_tools = (): string => '추가 메시지 도구';

export const MessageItem__off = (): string => '꺼짐';

export const MessageItem__open_advanced_editor = (): string => '고급 편집기 열기';

export const MessageItem__options_tools = (): string => '옵션/도구';

export const MessageItem__retry = (): string => '다시 시도';

export const MessageItem__send_and_branch = (): string => '전송 및 분기';

export const MessageItem__stop_generation = (): string => '생성 중지';

export const MessageItem__think = (): string => '생각';

export const MessageItem__think_disabled = (): string => '생각: 비활성';

export const MessageItem__think_effort_note = ({ effortLabel }: { effortLabel: string }): string => (
  `생각: ${effortLabel} 강도\n(참고: 일부 모델은 특정 강도 수준을 무시할 수 있습니다)`
);

export const MessageItem__tools = (): string => '도구';

export const MessageItem__update_and_branch = (): string => '업데이트 및 분기';

export const MessageItem__you = (): string => '나';

export const MessagePartsEditor__add_part = (): string => "파트 추가";

export const MessagePartsEditor__arguments_are_not_valid_json = (): string => "인수가 올바른 JSON이 아닙니다.";

export const MessagePartsEditor__arguments_json = (): string => "인수(JSON)";

export const MessagePartsEditor__attachment = (): string => "첨부 파일";

export const MessagePartsEditor__call_id = (): string => "호출 ID";

export const MessagePartsEditor__cancelled = (): string => "취소됨";

export const MessagePartsEditor__complete = (): string => "완료";

export const MessagePartsEditor__could_not_apply_the_edit_your_draft_is_kept = (): string => "편집 내용을 적용하지 못했습니다. 초안은 유지됩니다.";

export const MessagePartsEditor__created_at = (): string => "생성 일시";

export const MessagePartsEditor__duplicate_part = (): string => "복제";

export const MessagePartsEditor__error_code = (): string => "오류 코드";

export const MessagePartsEditor__executing = (): string => "실행 중";

export const MessagePartsEditor__failed = (): string => "실패";

export const MessagePartsEditor__file_name = (): string => "파일 이름";

export const MessagePartsEditor__file_unavailable = (): string => "파일을 사용할 수 없음";

export const MessagePartsEditor__interruption = (): string => "생성 중단";

export const MessagePartsEditor__message_details = (): string => "메시지 세부 정보";

export const MessagePartsEditor__move_part_down = (): string => "파트 아래로 이동";

export const MessagePartsEditor__move_part_up = (): string => "파트 위로 이동";

export const MessagePartsEditor__next_version = (): string => "다음 버전";

export const MessagePartsEditor__no_matching_tool_call_in_this_branch = (): string => "이 분기에 일치하는 도구 호출이 없습니다.";

export const MessagePartsEditor__no_recorded_model = (): string => "기록된 모델 없음";

export const MessagePartsEditor__part_actions = (): string => "파트 작업";

export const MessagePartsEditor__partial = (): string => "미완료";

export const MessagePartsEditor__previous_version = (): string => "이전 버전";

export const MessagePartsEditor__reading_file = (): string => "파일을 읽는 중…";

export const MessagePartsEditor__recorded_model = (): string => "기록된 모델";

export const MessagePartsEditor__remove_part = (): string => "파트 삭제";

export const MessagePartsEditor__replace_file = (): string => "파일 교체";

export const MessagePartsEditor__role = (): string => "역할";

export const MessagePartsEditor__some_parts_need_the_current_role = (): string => "일부 파트에는 현재 역할이 필요합니다.";

export const MessagePartsEditor__status = (): string => "상태";

export const MessagePartsEditor__succeeded = (): string => "성공";

export const MessagePartsEditor__text = (): string => "본문";

export const MessagePartsEditor__tool_call = (): string => "도구 호출";

export const MessagePartsEditor__tool_name = (): string => "도구 이름";

export const MessagePartsEditor__tool_result = (): string => "도구 실행 결과";

export const MessagePartsEditor__use_super_edit_for_other_roles = (): string => "다른 역할의 파트는 Super Edit에서 추가할 수 있습니다.";

export const MessageThinking__hide_thought_process = (): string => '사고 과정 숨기기';

export const MessageThinking__show_thought_process = (): string => '사고 과정 표시';

export const MessageThinking__thinking = (): string => '생각 중...';

export const MessageThinking__thought_process = (): string => '사고 과정';

export const ModelDiscoveryPanel__back_to_model_list = (): string => "모델 목록으로 돌아가기";

export const ModelDiscoveryPanel__candidate_models = (): string => "추천 모델";

export const ModelDiscoveryPanel__close = (): string => "닫기";

export const ModelDiscoveryPanel__could_not_load_models = (): string => "모델 도구를 불러올 수 없습니다.";

export const ModelDiscoveryPanel__enter_a_model_page_url = (): string => "Hugging Face 모델 페이지의 URL을 입력하세요.";

export const ModelDiscoveryPanel__filter_by_model_or_developer = (): string => "모델 또는 개발자로 필터링";

export const ModelDiscoveryPanel__filter_candidate_models = (): string => "추천 모델 필터링";

export const ModelDiscoveryPanel__find_models = (): string => "모델 찾기";

export const ModelDiscoveryPanel__find_on_hugging_face = (): string => "Hugging Face에서 찾기";

export const ModelDiscoveryPanel__find_other_models_on_hugging_face = (): string => "Hugging Face에서 다른 모델 찾기";

export const ModelDiscoveryPanel__in_use_in_this_chat = (): string => "이 채팅에서 사용 중";

export const ModelDiscoveryPanel__memory_depends_on_context_and_settings = (): string => "필요한 메모리는 대화 길이와 설정에 따라 달라집니다.";

export const ModelDiscoveryPanel__memory_hint = (): string => "예상 메모리";

export const ModelDiscoveryPanel__model_size = (): string => "모델 크기";

export const ModelDiscoveryPanel__models_on_your_device = (): string => "로컬 모델";

export const ModelDiscoveryPanel__no_matching_candidates = (): string => "일치하는 추천 모델이 없습니다.";

export const ModelDiscoveryPanel__prepare_this_model_in_a_new_chat = (): string => "새 채팅에서 이 모델을 준비합니다.";

export const ModelDiscoveryPanel__saved = (): string => "저장됨";

export const ModelDiscoveryPanel__start_a_new_chat_with_the_saved_model = (): string => "저장된 모델로 새 채팅을 시작합니다.";

export const ModelDiscoveryPanel__ways_to_find_models = (): string => "모델을 찾는 방법";

export const ModelDownloads__activity = ({ active, queued }: { active: number; queued: number }): string => `${active}개 다운로드 중 · ${queued}개 대기 중`;

export const ModelDownloads__back_to_list = (): string => "목록으로 돌아가기";

export const ModelDownloads__cancel = (): string => "취소";

export const ModelDownloads__cancelling = (): string => "취소 중";

export const ModelDownloads__checking = (): string => "저장된 파일 확인 중";

export const ModelDownloads__clear_completed = (): string => "완료 기록 지우기";

export const ModelDownloads__close = (): string => "닫기";

export const ModelDownloads__complete = (): string => "완료";

export const ModelDownloads__completed_count = ({ count }: { count: number }): string => `완료 ${count}개`;

export const ModelDownloads__destination = (): string => "저장 위치";

export const ModelDownloads__details = (): string => "세부정보";

export const ModelDownloads__download_status = (): string => "다운로드 상태";

export const ModelDownloads__download_url = (): string => "다운로드 URL";

export const ModelDownloads__downloading = (): string => "다운로드 중";

export const ModelDownloads__downloads = (): string => "다운로드";

export const ModelDownloads__failed = (): string => "다운로드 실패";

export const ModelDownloads__file = (): string => "파일";

export const ModelDownloads__file_details = (): string => "파일 세부정보";

export const ModelDownloads__files = ({ count }: { count: number }): string => `${count}개 파일`;

export const ModelDownloads__history_is_session_only = (): string => "새로고침하면 기록은 사라지지만 파일은 유지됩니다.";

export const ModelDownloads__image_model = (): string => "이미지 모델";

export const ModelDownloads__language_model = (): string => "언어 모델";

export const ModelDownloads__linked_folder = (): string => "연결된 폴더";

export const ModelDownloads__no_pending_downloads = (): string => "대기 중인 다운로드가 없습니다";

export const ModelDownloads__pause = (): string => "일시정지";

export const ModelDownloads__paused = (): string => "일시정지됨";

export const ModelDownloads__pausing = (): string => "일시정지 중";

export const ModelDownloads__preparing = (): string => "준비 중";

export const ModelDownloads__queue_position = ({ position }: { position: number }): string => `대기 중 · 순서 ${position}`;

export const ModelDownloads__resume = (): string => "재개";

export const ModelDownloads__retry = (): string => "다시 시도";

export const ModelDownloads__unknown_size = (): string => "크기 미확정";

export const ModelDownloads__verifying = (): string => "검증 중";

export const ModelDownloads__waiting = (): string => "대기 중";

export function ModelExecutionBadge__execution_not_observed() {
  return 'Execution method not observed';
}

export function ModelExecutionBadge__native_architecture() {
  return 'Standard implementation';
}

export function ModelExecutionBadge__registered_model_graph() {
  return 'Registered model graph';
}

export const ModelSelectorConfigurationSummary__change = (): string => "변경";

export const ModelSelectorConfigurationSummary__change_configuration = (): string => "구성 변경";

export const ModelSelectorConfigurationSummary__choose = (): string => "구성 선택";

export const ModelSelectorConfigurationSummary__multimodal_excluded = (): string => "멀티모달 제외";

export const ModelSelectorConfigurationSummary__multimodal_included = (): string => "멀티모달 포함";

export const ModelSelectorConfigurationSummary__selected = (): string => "선택한 구성";

export const ModelSelectorConfigurationSummary__standard = (): string => "기본 구성";

export const ModelSelectorConfiguration__collapse = (): string => "모델 구성 접기";

export const ModelSelectorDownloadAction__complete = (): string => "다운로드 완료";

export const ModelSelectorDownloadAction__download = (): string => "지금 다운로드";

export const ModelSelectorDownloadAction__download_model = ({ model }: { model: string }): string => `${model} 다운로드`;

export const ModelSelectorDownloadAction__downloaded = (): string => "다운로드됨";

export const ModelSelectorDownloadAction__downloading = (): string => "다운로드 중";

export const ModelSelectorDownloadAction__failed = (): string => "다운로드할 수 없습니다";

export const ModelSelectorDownloadAction__paused = (): string => "일시 중지됨";

export const ModelSelectorDownloadAction__preparing = (): string => "준비 중";

export const ModelSelectorDownloadAction__progress_for_model = ({ model }: { model: string }): string => `${model} 다운로드 진행률`;

export const ModelSelectorDownloadAction__queued = (): string => "대기 중";

export const ModelSelectorDownloadAction__resume = (): string => "다운로드 재개";

export const ModelSelectorDownloadAction__retry = (): string => "다운로드 다시 시도";

export const ModelSelectorDownloadAction__stop = (): string => "다운로드 중지";

export const ModelSelectorDownloadAction__stop_for_model = ({ model }: { model: string }): string => `${model} 다운로드 중지`;

export const ModelSelectorDownloadAction__stopping = (): string => "중지 중";

export const ModelSelectorDownloadAction__verifying = (): string => "확인 중";

export const ModelSelectorFileImport__add_model_options = (): string => "모델 추가 방법";

export const ModelSelectorFileImport__added_models = (): string => "추가한 모델";

export const ModelSelectorFileImport__cancel_import = (): string => "중지";

export const ModelSelectorFileImport__checking_files = (): string => "모델 파일 확인 중…";

export const ModelSelectorFileImport__choose_files = (): string => "파일 선택";
