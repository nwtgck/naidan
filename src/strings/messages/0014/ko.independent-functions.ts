export const ToolConfigHierarchySettings__choices = (): string => '선택 항목';

export const ToolConfigHierarchySettings__choose_from_model_provided_options = (): string => '모델이 제공한 옵션에서 선택';

export const ToolConfigHierarchySettings__off = (): string => '꺼짐';

export const ToolConfigHierarchySettings__on = (): string => '켜짐';

export const ToolConfigHierarchySettings__reset_to_defaults = (): string => '기본값으로 재설정';

export const ToolConfigHierarchySettings__shell = (): string => '셸';

export const ToolConfigHierarchySettings__shell_in_browser = (): string => '브라우저 내 셸';

export const ToolConfigHierarchySettings__shell_settings = (): string => '셸 설정';

export const ToolConfigHierarchySettings__solve_math_expressions = (): string => '수학 표현식 계산';

export const ToolConfigHierarchySettings__tool_config_persistence_is_disabled_saved_settings_remain_active_but_changes_cannot_be_saved_here = (): string => '도구 구성 영구 저장이 비활성화되어 있습니다. 저장된 설정은 계속 적용되지만 여기에서 변경 사항을 저장할 수 없습니다.';

export const ToolConfigHierarchySettings__turn_off_tool = ({ toolName }: { toolName: string }): string => (
  `${toolName} 끄기`
);

export const ToolConfigHierarchySettings__turn_on_tool = ({ toolName }: { toolName: string }): string => (
  `${toolName} 켜기`
);

export const ToolConfigHierarchySettings__use_global = (): string => '전역 설정 사용';

export const ToolConfigHierarchySettings__use_group = (): string => '그룹 설정 사용';

export const ToolConfigHierarchySettings__wikipedia = (): string => '위키백과';

export const TransformersJsLoadingIndicator__downloading_model = ({ modelName }: { modelName: string }): string => `${modelName} 다운로드 중...`;

export const TransformersJsLoadingIndicator__downloading_model_weights_from_hugging_face_this_only_happens_once_per_model = (): string => 'Hugging Face에서 모델 가중치를 다운로드하는 중입니다. 모델당 한 번만 수행됩니다.';

export const TransformersJsLoadingIndicator__initializing_model = ({ modelName }: { modelName: string }): string => `${modelName} 초기화 중...`;

export const TransformersJsLoadingIndicator__loading_model_progress = ({ progress }: { progress: number }): string => `(${progress}%) 모델 로드 중...`;

export const TransformersJsLoadingIndicator__loading_model_weights_into_browser_memory_for_local_inference = (): string => '로컬 추론을 위해 모델 가중치를 브라우저 메모리에 로드하는 중입니다.';

export const TransformersJsLoadingIndicator__model = (): string => '모델';

export const TransformersJsLoadingIndicator__on_device_execution = (): string => '기기 내 실행';

export const TransformersJsLoadingIndicator__transformers_js_error = (): string => 'Transformers.js 오류';

export const TransformersJsManager__about_time_remaining = ({ seconds }: { seconds: number }): string => {
  if (seconds >= 3600) {
    return `약 ${Math.ceil(seconds / 3600)}시간 남음`;
  }
  if (seconds >= 60) {
    return `약 ${Math.ceil(seconds / 60)}분 남음`;
  }
  return `약 ${Math.max(5, Math.ceil(seconds / 5) * 5)}초 남음`;
};

export const TransformersJsManager__active = (): string => '사용 중';

export const TransformersJsManager__active_model = ({ modelId }: { modelId: string }): string => `사용 중인 모델: ${modelId}`;

export const TransformersJsManager__add_new_models = (): string => '새 모델 추가';

export const TransformersJsManager__ai_engine_worker_restarted_successfully = (): string => 'AI 엔진 Worker를 다시 시작했습니다.';

export const TransformersJsManager__asset_details = (): string => '에셋 세부정보';

export const TransformersJsManager__browsers_often_disable_the = (): string => '브라우저는 로컬 파일 URL에서';

export const TransformersJsManager__cache_api = (): string => 'Cache API';

export const TransformersJsManager__cached = (): string => "캐시됨";

export const TransformersJsManager__candidate_number = ({ number, count }: { number: number; count: number }): string => `후보 ${number} / ${count}`;

export const TransformersJsManager__checking_cache = (): string => "캐시 확인 중";

export const TransformersJsManager__checking_required_files = (): string => "필요한 파일 확인 중";

export const TransformersJsManager__checking_runtime = (): string => "모델 사용 가능 여부 확인 중";

export const TransformersJsManager__close_error_details = (): string => "오류 세부정보 닫기";

export const TransformersJsManager__complete = (): string => "완료";

export const TransformersJsManager__could_not_determine_a_valid_model_name_from_folder_structure = (): string => '폴더 구조에서 유효한 모델 이름을 확인할 수 없습니다.';

export const TransformersJsManager__current_candidate_download_time_remaining = ({ seconds }: { seconds: number }): string => {
  if (seconds >= 3600) {
    return `현재 후보 다운로드: 약 ${Math.ceil(seconds / 3600)}시간 남음`;
  }
  if (seconds >= 60) {
    return `현재 후보 다운로드: 약 ${Math.ceil(seconds / 60)}분 남음`;
  }
  return `현재 후보 다운로드: 약 ${Math.max(5, Math.ceil(seconds / 5) * 5)}초 남음`;
};

export const TransformersJsManager__current_candidate_preparation_includes_cached_files = (): string => "다운로드한 파일의 재사용을 포함한 현재 후보의 준비 진행 상황입니다.";

export const TransformersJsManager__current_candidate_received_and_cached_bytes = ({ received, cached }: { received: string; cached: string }): string => `현재 후보 — 수신: ${received}; 캐시: ${cached}`;

export const TransformersJsManager__delete = (): string => '삭제';

export const TransformersJsManager__delete_downloaded_model = (): string => '다운로드한 모델 삭제';

export const TransformersJsManager__delete_failed = ({ errorMessage }: { errorMessage: string }): string => `삭제 실패: ${errorMessage}`;

export const TransformersJsManager__delete_model = (): string => '모델 삭제';

export const TransformersJsManager__delete_model_warning = ({ modelId }: { modelId: string }): string => `“${modelId}” 모델을 삭제하시겠어요? 브라우저의 로컬 저장소에서 관련 파일이 모두 제거됩니다.`;

export const TransformersJsManager__deleted_model = ({ modelId }: { modelId: string }): string => `모델 삭제됨: ${modelId}`;

export const TransformersJsManager__download_complete = (): string => "다운로드 완료";

export const TransformersJsManager__download_failed = (): string => '다운로드 실패';

export const TransformersJsManager__download_failed_check_details_in_the_section_below = (): string => '다운로드에 실패했습니다. 아래 섹션에서 세부정보를 확인하세요.';

export const TransformersJsManager__download_from_hugging_face = (): string => 'Hugging Face에서 다운로드';

export const TransformersJsManager__download_model = (): string => '모델 다운로드';

export const TransformersJsManager__downloaded_models = (): string => '다운로드한 모델';

export const TransformersJsManager__downloading_and_compiling = ({ progress }: { progress: number }): string => `다운로드 및 컴파일 중... ${progress}%`;

export const TransformersJsManager__engine_control = (): string => '엔진 제어';

export const TransformersJsManager__engine_idle = (): string => '엔진 대기 중';

export const TransformersJsManager__engine_ready = (): string => '엔진 준비 완료';

export const TransformersJsManager__engine_unloaded_and_resources_released = (): string => '엔진을 언로드하고 리소스를 해제했습니다.';

export const TransformersJsManager__enter_hugging_face_model_id_e_g_onnx_community_phi_4 = (): string => 'Hugging Face 모델 ID 입력 (예: onnx-community/phi-4)';

export const TransformersJsManager__error = (): string => '오류';

export const TransformersJsManager__estimating_download_time = (): string => "다운로드 남은 시간 계산 중…";

export const TransformersJsManager__files_complete = ({ completed, total }: { completed: number; total: number }): string => `${total}개 파일 중 ${completed}개 완료`;

export const TransformersJsManager__filter_downloaded_models = (): string => '다운로드한 모델 필터링...';

export const TransformersJsManager__find_more_models = (): string => '더 많은 모델 찾기';

export const TransformersJsManager__for_local_file_urls_to_avoid_downloading_models_on_every_reload_use_a_local_web_server_or_the_hosted_version = (): string => '기능을 비활성화하는 경우가 많습니다. 다시 로드할 때마다 모델을 다운로드하지 않으려면 로컬 웹 서버 또는 Hosted 버전을 사용하세요.';

export const TransformersJsManager__get_hosted_version_github = (): string => 'Hosted 버전 받기 (GitHub)';

export const TransformersJsManager__hard_restart_ai_worker_engine = (): string => 'AI Worker 엔진 강제 재시작';

export const TransformersJsManager__import_failed = ({ errorMessage }: { errorMessage: string }): string => `가져오기 실패: ${errorMessage}`;

export const TransformersJsManager__import_from_local_files = (): string => '로컬 파일에서 가져오기';

export const TransformersJsManager__importing_local_model = ({ progress }: { progress: number }): string => `로컬 모델 가져오는 중... ${progress}%`;

export const TransformersJsManager__in_browser_ai_transformers_js_is_not_available_because_the_browser_does_not_support_or_allow_access_to = (): string => '브라우저가 다음 기능을 지원하지 않거나 접근을 허용하지 않아 브라우저 내 AI(Transformers.js)를 사용할 수 없습니다:';

export const TransformersJsManager__in_browser_ai_transformers_js_is_not_available_in_the_standalone_build_due_to_browser_restrictions_on_web_workers_and_webassembly_when_running_from_a_local_file = (): string => '로컬 파일에서 실행할 때 Web Worker와 WebAssembly에 대한 브라우저 제한 때문에 Standalone 빌드에서는 브라우저 내 AI(Transformers.js)를 사용할 수 없습니다.';

export const TransformersJsManager__incomplete = (): string => '미완료';

export const TransformersJsManager__initializing_engine = (): string => '엔진 초기화 중...';

export const TransformersJsManager__investigate = (): string => '조사';

export const TransformersJsManager__load = (): string => '불러오기';

export const TransformersJsManager__load_a_model_from_the_list_below_to_start_in_browser_inference = (): string => '아래 목록에서 모델을 불러오면 브라우저 내 추론을 시작할 수 있습니다.';

export const TransformersJsManager__loading_from_local_storage = ({ progress }: { progress: number }): string => `로컬 저장소에서 불러오는 중... ${progress > 0 ? `${progress}%` : ''}`;

export const TransformersJsManager__local_cache = (): string => '로컬 캐시';

export const TransformersJsManager__model_is_already_downloaded = (): string => '모델이 이미 다운로드되어 있습니다.';

export const TransformersJsManager__models_are_cached_locally_in_the_browser_opfs_for_offline_use = (): string => '모델은 오프라인 사용을 위해 브라우저 내부(OPFS)에 로컬로 캐시됩니다.';

export const TransformersJsManager__no_models_downloaded_yet = (): string => '아직 다운로드한 모델이 없습니다.';

export const TransformersJsManager__no_models_match_your_filter = (): string => '필터와 일치하는 모델이 없습니다.';

export const TransformersJsManager__note = (): string => '참고:';

export const TransformersJsManager__origin_private_file_system_opfs = (): string => 'Origin Private File System (OPFS)';

export const TransformersJsManager__overall_progress = (): string => '전체 진행률';

export const TransformersJsManager__preparing_metadata = (): string => "메타데이터 준비 중";

export const TransformersJsManager__preset_model_paths = (): string => '사전 설정 모델 경로';

export const TransformersJsManager__queued = (): string => "대기 중";

export const TransformersJsManager__recalculated_after_download_restart = (): string => "파일 다운로드가 다시 시작되어 진행률을 다시 계산했습니다.";

export const TransformersJsManager__recalculated_after_size_update = (): string => "파일 크기 정보가 변경되어 진행률을 다시 계산했습니다.";

export const TransformersJsManager__recalculating_download_time = (): string => "다운로드 남은 시간 다시 계산 중…";

export const TransformersJsManager__received_and_reused_bytes = ({ received, reused }: { received: string; reused: string }): string => `이번에 수신: ${received}; 다운로드한 파일 재사용: ${reused}`;

export const TransformersJsManager__refresh = (): string => '새로고침';

export const TransformersJsManager__resolving_revision = (): string => "리비전 확인 중";

export const TransformersJsManager__restart = (): string => '다시 시작';

export const TransformersJsManager__restart_ai_engine = (): string => 'AI 엔진 다시 시작';

export const TransformersJsManager__resume = (): string => '계속';

export const TransformersJsManager__retrying_with_another_candidate = (): string => "다른 후보로 다시 시도 중";

export const TransformersJsManager__reusing_downloaded_file = (): string => "다운로드한 파일 재사용";

export const TransformersJsManager__saving = (): string => "저장 중";

export const TransformersJsManager__saving_and_checks_not_included = (): string => "저장 및 모델 사용 가능 여부 확인 시간은 포함하지 않습니다.";

export const TransformersJsManager__select_a_folder_containing_onnx_model_files_to_import_it_into_the_browsers_storage = (): string => `ONNX 모델 파일이 포함된 폴더를 선택하여 브라우저 저장소로 가져옵니다.`;

export const TransformersJsManager__select_model_folder = (): string => '모델 폴더 선택';

export const TransformersJsManager__successfully_downloaded_model = ({ modelId }: { modelId: string }): string => `다운로드 완료: ${modelId}`;

export const TransformersJsManager__successfully_imported_model = ({ modelId }: { modelId: string }): string => `모델 가져오기 완료: ${modelId}`;

export const TransformersJsManager__this_will_terminate_the_current_background_worker_and_start_a_fresh_one_use_this_if_the_engine_becomes_unresponsive_or_shows_fatal_errors = (): string => '현재 백그라운드 Worker를 종료하고 새 Worker를 시작합니다. 엔진이 응답하지 않거나 치명적인 오류가 표시될 때 사용하세요.';

export const TransformersJsManager__total_size_unknown = (): string => "전체 크기 알 수 없음";

export const TransformersJsManager__transferring = (): string => "다운로드 중";

export const TransformersJsManager__unknown = (): string => '알 수 없음';

export const TransformersJsManager__unload_model_and_release_resources = (): string => '모델 언로드 및 리소스 해제';

export const TransformersJsManager__use_custom_id = ({ modelId }: { modelId: string }): string => `사용자 지정 ID 사용: “${modelId}”`;

export const TransformersJsManager__which_is_required_for_storing_model_files_this_often_happens_in_private_browsing_modes_or_insecure_contexts = (): string => '이며 모델 파일을 저장하는 데 필요합니다. 시크릿 브라우징 모드나 안전하지 않은 컨텍스트에서 자주 발생합니다.';

export const TransformersJsManager__writing_model_files_to_browser_local_storage_opfs = (): string => '모델 파일을 브라우저 로컬 저장소(OPFS)에 쓰는 중...';

export const TransformersJsUpsell__add_manage_models = (): string => '모델 추가/관리';

export const TransformersJsUpsell__local_browser_models = (): string => '로컬 브라우저 모델';

export const TransformersJsUpsell__need_more_models_you_can_download_and_manage_local_llms_to_run_directly_in_your_browser = (): string => '더 많은 모델이 필요한가요? 브라우저에서 직접 실행할 로컬 LLM을 다운로드하고 관리할 수 있습니다.';

export const UnselectedChatPane__select_or_create_a_chat_to_start = (): string => '시작하려면 채팅을 선택하거나 만드세요';

export const VolumeCopyProgress__copy_paused_name = ({ name }: { name: string }): string => `복사 일시중지: “${name}”`;

export const VolumeCopyProgress__copying_name_to_browser = ({ name }: { name: string }): string => `“${name}”을(를) 브라우저 저장소에 복사 중`;

export const VolumeCopyProgress__could_not_copy_name = ({ name }: { name: string }): string => `“${name}”을(를) 복사하지 못했습니다`;

export const VolumeCopyProgress__current_file_finishes_before_pausing = (): string => "현재 복사 중인 파일이 완료된 후 일시중지됩니다.";

export const VolumeCopyProgress__pause = (): string => "일시중지";

export const VolumeCopyProgress__resume = (): string => "다시 시작";

export const VolumeCopyProgress__retry = (): string => "다시 시도";

export const VolumeCopyProgress__use_now_copy_is_not_finished = (): string => "지금 이 폴더를 사용할 수 있습니다. 브라우저 저장소로의 복사는 아직 완료되지 않았습니다.";

export const WelcomeScreen__all_conversations_are_stored_locally = (): string => '모든 대화는 로컬에 저장됩니다.';

export const WelcomeScreen__brainstorm = (): string => '브레인스토밍';

export const WelcomeScreen__code_help = (): string => '코드 도움';

export const WelcomeScreen__conversations_are_stored_in_memory = (): string => '대화는 메모리에 저장됩니다.';

export const WelcomeScreen__data_is_cleared_on_reload = (): string => '새로고침하면 데이터가 삭제됩니다.';

export const WelcomeScreen__explain_vue_composition_api = (): string => 'TypeScript에서 Vue 3 Composition API를 사용하는 방법을 간단한 예제와 함께 설명해 주세요.';

export const WelcomeScreen__home_automation_project_ideas = (): string => '홈 자동화를 활용한 주말 프로젝트 아이디어 5가지를 제안해 주세요.';

export const WelcomeScreen__summarize = (): string => '요약';

export const WelcomeScreen__summarize_local_lm_architectures = (): string => '다양한 로컬 LM 아키텍처의 주요 차이점을 요약해 주세요.';

export const WelcomeScreen__write_a_story = (): string => '이야기 쓰기';

export const WelcomeScreen__write_a_time_travel_detective_story = (): string => '사이버펑크 도시에서 시간 여행을 하는 탐정에 관한 단편 소설을 써 주세요.';

export const WelcomeScreen__your_data_stays_on_your_device = (): string => '데이터는 기기에 그대로 유지됩니다.';

export const WeshToolSettings__shell = (): string => '셸';

export const WeshToolSettings__shell_in_browser = (): string => '브라우저 내 셸';

export const WeshToolSettings__shell_settings = (): string => '셸 설정';

export const advancedTextEditor__aa = (): string => 'Aa';

export const advancedTextEditor__cancel_esc = (): string => '취소 (Esc)';

export const advancedTextEditor__chars = (): string => '문자';

export const advancedTextEditor__clear_all = (): string => '모두 지우기';

export const advancedTextEditor__close_editor_esc = (): string => '편집기 닫기 (Esc)';

export const advancedTextEditor__confirm_enter = (): string => '확인 (Enter)';

export const advancedTextEditor__copy_all = (): string => '모두 복사';

export const advancedTextEditor__enter = (): string => 'Enter';

export const advancedTextEditor__enter_to_find_next = (): string => 'Enter를 눌러 다음 항목 찾기';

export const advancedTextEditor__esc = (): string => 'Esc';

export const advancedTextEditor__find_and_replace_with_shortcut = ({ shortcut }: { shortcut: string }): string => `찾기 및 바꾸기 (${shortcut})`;

export const advancedTextEditor__instance_count = ({ count }: { count: number }): string => `${count}개 항목`;

export const advancedTextEditor__lines = (): string => '줄';

export const advancedTextEditor__match_case = (): string => '대소문자 구분';

export const advancedTextEditor__multi_edit_mode = (): string => '다중 편집 모드';

export const advancedTextEditor__multi_edit_occurrence_with_shortcut = ({ shortcut }: { shortcut: string }): string => `다중 편집 항목 (${shortcut})`;

export const advancedTextEditor__redo_with_shortcut = ({ shortcut }: { shortcut: string }): string => `다시 실행 (${shortcut})`;

export const advancedTextEditor__renaming_text = ({ text }: { text: string }): string => `이름 변경 중: “${text}”`;

export const advancedTextEditor__replace = (): string => '바꾸기';

export const advancedTextEditor__replace_all = (): string => '모두 바꾸기';

export const advancedTextEditor__replace_with = (): string => '바꿀 내용...';

export const advancedTextEditor__search = (): string => '검색...';

export const advancedTextEditor__selection = (): string => '선택 영역:';

export const advancedTextEditor__steps = (): string => '단계';

export const advancedTextEditor__switch_to_advanced_editor = (): string => '고급 편집기로 전환';

export const advancedTextEditor__switch_to_normal_textarea = (): string => '일반 텍스트 영역으로 전환';

export const advancedTextEditor__to_apply = (): string => '키로 적용하고,';

export const advancedTextEditor__to_cancel = (): string => '키로 취소합니다.';

export const advancedTextEditor__toggle_stats = (): string => '통계 표시 전환';

export const advancedTextEditor__toggle_word_wrap = (): string => '자동 줄 바꿈 전환';

export const advancedTextEditor__type_to_rename_all = (): string => '입력하여 모두 이름을 변경하세요.';

export const advancedTextEditor__type_to_replace_all = (): string => '입력하여 모두 바꾸세요...';

export const advancedTextEditor__undo_with_shortcut = ({ shortcut }: { shortcut: string }): string => `실행 취소 (${shortcut})`;

export const advancedTextEditor__updating = (): string => '업데이트 중...';

export const advancedTextEditor__use_regex = (): string => '정규식 사용';

export const advancedTextEditor__words = (): string => '단어';

export const audioGeneration__add_reference_files = (): string => "Add audio files";

export const audioGeneration__advanced_model_selection = (): string => "고급 모델 선택";

export const audioGeneration__advanced_settings = (): string => "Generation settings";

export const audioGeneration__all_models_help = (): string => "메타데이터가 없거나 형식을 알 수 없거나 읽지 못한 경우 사용하세요. 감지되지 않은 모델도 선택할 수 있지만, 생성 시 검증에서 지원되지 않는 모델로 표시될 수 있습니다.";

export const audioGeneration__audio_generation = (): string => "Audio generation";

export const audioGeneration__audio_model = (): string => "Audio model";

export const audioGeneration__audio_processor = (): string => "Audio companion processor";

export const audioGeneration__automatic_profile = (): string => "자동";

export const audioGeneration__backbone_temperature = (): string => "Backbone temperature";

export const audioGeneration__backbone_top_k = (): string => "Backbone top K";

export const audioGeneration__backbone_top_p = (): string => "Backbone top P";

export const audioGeneration__cancel_and_discard = (): string => "Cancel and discard";

export const audioGeneration__capture_preview = (): string => "Get audio so far";

export const audioGeneration__captured_steps = (): string => "Completed steps in this audio";

export const audioGeneration__check_parameters = (): string => "Check the model, text, reference file and numeric limits.";

export const audioGeneration__checking_local_model_metadata = (): string => "로컬 모델 메타데이터 확인 중…";

export const audioGeneration__choose_model = (): string => "Choose an imported model";

export const audioGeneration__clear_reference = (): string => "Clear reference";

export const audioGeneration__context_full = (): string => "The prompt needs more context. Shorten the text/reference or increase the context size.";

export const audioGeneration__context_help = (): string => "요청할 컨텍스트 크기입니다. 모델의 학습 컨텍스트를 상한으로 하며 메모리가 부족하면 줄어들 수 있습니다. 크게 설정하면 메모리를 더 사용하지만 생성 속도가 빨라지지는 않습니다. 음성 스텝 상한과는 별도 설정입니다.";

export const audioGeneration__context_tokens = (): string => "Context tokens";

export const audioGeneration__copy_failed_select_text = (): string => "자동으로 복사하지 못했습니다. 본문을 선택하여 직접 복사해 주세요.";
