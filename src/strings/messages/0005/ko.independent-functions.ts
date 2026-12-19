export const DeveloperCspDiagnostics__none = (): string => 'None';

export const DeveloperCspDiagnostics__observed_headers = (): string => 'HTTP headers from this host';

export const DeveloperCspDiagnostics__only_for_development_never_for_security = (): string => 'Only for testing Naidan during development. This does not improve security and must never be used for security purposes.';

export const DeveloperCspDiagnostics__only_meta_added_through_naidan_is_listed = (): string => 'This records meta CSP actually added to the page through the Naidan API. Meta added manually in developer tools is outside its scope.';

export const DeveloperCspDiagnostics__only_part_of_the_policy_was_added = (): string => 'Only part of the policy was added. Reload before trying again.';

export const DeveloperCspDiagnostics__original_value_length = (): string => 'Original value length:';

export const DeveloperCspDiagnostics__parse_result = (): string => 'Parse result';

export const DeveloperCspDiagnostics__policy_could_not_be_observed = (): string => 'The policy could not be observed. Ordinary UI hints are omitted.';

export const DeveloperCspDiagnostics__policy_has_not_been_fetched = (): string => 'The policy has not been fetched.';

export const DeveloperCspDiagnostics__privacy_fetch_additions_confirmed = (): string => 'Additions confirmed';

export const DeveloperCspDiagnostics__privacy_fetch_confirmation_pending = (): string => 'Awaiting confirmation';

export const DeveloperCspDiagnostics__privacy_fetch_confirmation_pending_description = (): string => 'The addition result is not yet confirmed. Sending the policies alone does not confirm their addition.';

export const DeveloperCspDiagnostics__privacy_fetch_confirmation_unavailable = (): string => 'Confirmation unavailable';

export const DeveloperCspDiagnostics__privacy_fetch_confirmation_unavailable_description = (): string => 'Only the prefix shown here is confirmed. The state of later additions could not be confirmed.';

export const DeveloperCspDiagnostics__privacy_fetch_confirmed_meta_prefix = ({ confirmed, requested }: { confirmed: number, requested: number }): string => `Confirmed meta prefix: ${confirmed} of ${requested}.`;

export const DeveloperCspDiagnostics__privacy_fetch_meta_application = (): string => 'Meta additions to privacy-fetch';

export const DeveloperCspDiagnostics__privacy_fetch_meta_confirmation_limits = (): string => 'This confirms meta additions only. It does not reproduce restrictions before initial document loading, separate Workers, or directives unsupported in meta.';

export const DeveloperCspDiagnostics__privacy_fetch_not_ready = (): string => 'Not ready';

export const DeveloperCspDiagnostics__privacy_fetch_not_ready_description = (): string => 'The document has not been created or is still preparing. Changing this setting does not create it.';

export const DeveloperCspDiagnostics__report_only_does_not_block = (): string => 'Report-only policies do not block connections.';

export const DeveloperCspDiagnostics__save_and_add_meta_csp = (): string => 'Save and add meta CSP';

export const DeveloperCspDiagnostics__saved_development_meta_csp_value = (): string => 'Saved development meta CSP';

export const DeveloperCspDiagnostics__saved_meta_csp_display_is_truncated = (): string => 'The saved value is long; only the first 65,536 characters are shown.';

export const DeveloperCspDiagnostics__saved_meta_is_added_now_and_on_future_loads = (): string => 'Saving adds meta CSP to this page and applies the latest saved value on future page loads.';

export const DeveloperCspDiagnostics__saving_meta_csp = (): string => 'Saving…';

export const DeveloperCspDiagnostics__setting_saved = (): string => 'Setting saved.';

export const DeveloperOpenStateLinks__choose_data_to_omit = (): string => '생성된 URL에서 제외할 데이터를 선택하세요.';

export const DeveloperOpenStateLinks__copied_url_for_host = ({ host }: { host: string }): string => (
  `${host}용 URL 복사됨`
);

export const DeveloperOpenStateLinks__copy_url_for_host = ({ host }: { host: string }): string => (
  `${host}용 URL 복사`
);

export const DeveloperOpenStateLinks__curated = (): string => '선별됨';

export const DeveloperOpenStateLinks__develop_branch = (): string => 'develop 브랜치';

export const DeveloperOpenStateLinks__exclude_attachments = (): string => '첨부 파일 제외';

export const DeveloperOpenStateLinks__exclude_chat_history = (): string => '채팅 기록 제외';

export const DeveloperOpenStateLinks__exclude_chats = (): string => '채팅 제외';

export const DeveloperOpenStateLinks__excluded_data = (): string => '제외된 데이터';

export const DeveloperOpenStateLinks__failed_to_copy_state_url = ({ errorMessage }: { errorMessage: string }): string => (
  `현재 상태 URL을 복사하지 못했습니다: ${errorMessage}`
);

export const DeveloperOpenStateLinks__failed_to_open_state_url = ({ errorMessage }: { errorMessage: string }): string => (
  `현재 상태 URL을 열지 못했습니다: ${errorMessage}`
);

export const DeveloperOpenStateLinks__local_only = (): string => '로컬 전용';

export const DeveloperOpenStateLinks__open_current_state = (): string => '현재 상태 열기';

export const DeveloperOpenStateLinks__open_host = ({ host }: { host: string }): string => (
  `${host} 열기`
);

export const DeveloperOpenStateLinks__open_state_description = (): string => 'URL로 공유와 동일한 URL 가져오기 형식을 사용하여 다른 배포에서 이 저장소 상태를 엽니다.';

export const DeveloperOpenStateLinks__production = (): string => '프로덕션';

export const DeveloperOpenStateLinks__standard = (): string => '표준';

export const DeveloperOpenStateLinks__state_contents = (): string => '상태 내용';

export const DeveloperTab__clear_all = (): string => '모두 지우기';

export const DeveloperTab__clear_all_cache_storage = (): string => '모든 캐시 저장소 지우기';

export const DeveloperTab__clear_cache_storage_warning = (): string => '브라우저의 Cache Storage API에 있는 모든 항목을 삭제하시겠습니까? 다음에 다시 로드할 때 애플리케이션이 모든 리소스를 다시 다운로드합니다.';

export const DeveloperTab__confirm_data_reset = (): string => '데이터 재설정 확인';

export const DeveloperTab__could_not_save_offline_files = (): string => "오프라인 파일을 저장하지 못했습니다. 앱을 업데이트하거나 온라인 상태에서 다시 시도하세요.";

export const DeveloperTab__create_long_sample_chat = (): string => '긴 샘플 채팅 만들기';

export const DeveloperTab__create_sample_chat = (): string => '샘플 채팅 만들기';

export const DeveloperTab__danger_zone = (): string => '위험 영역';

export const DeveloperTab__debug_and_testing = (): string => '디버그 및 테스트';

export const DeveloperTab__deletes_cache_storage_entries = (): string => '브라우저 Cache Storage API의 모든 항목을 삭제합니다';

export const DeveloperTab__developer_tools = (): string => '개발자 도구';

export const DeveloperTab__execute_reset = (): string => '재설정 실행';

export const DeveloperTab__experimental_features = (): string => '실험적 기능';

export const DeveloperTab__offline_files_saved = (): string => "오프라인 파일을 저장했습니다";

export const DeveloperTab__perform_window_reload = (): string => '창을 간단히 다시 로드합니다';

export const DeveloperTab__reload_application = (): string => '애플리케이션 다시 로드';

export const DeveloperTab__reset = (): string => '재설정';

export const DeveloperTab__reset_all_app_data_warning = (): string => '모든 앱 데이터를 재설정하시겠습니까? 현재 저장 위치의 모든 채팅, 채팅 그룹 및 설정이 삭제됩니다.';

export const DeveloperTab__reset_all_application_data = (): string => '모든 애플리케이션 데이터 재설정';

export const DeveloperTab__reset_data_provider_warning = ({ storageType }: { storageType: string }): string => (
  `이 작업은 취소할 수 없습니다. ${storageType} 프로바이더에 저장된 모든 채팅 기록, 채팅 그룹 및 설정이 영구적으로 삭제됩니다.`
);

export const DeveloperTab__sample_conversations_description = (): string => '렌더링 확인 및 긴 스레드 탐색 테스트를 위한 샘플 대화를 추가합니다.';

export const DeveloperTab__save_remaining_app_files_for_offline_use = (): string => "나머지 앱 파일을 오프라인 사용을 위해 저장";

export const DeveloperTab__saving_offline_files = (): string => "오프라인 파일을 저장하는 중…";

export const DeveloperTab__simulate_pwa_update = (): string => 'PWA 업데이트 시뮬레이션';

export const DeveloperTab__toggle_update_notification = (): string => '테스트용 업데이트 알림 전환';

export const DeveloperToolsPanel__audio_response_investigation = (): string => "음성 응답 조사";

export const DeveloperToolsPanel__check_the_standalone_runtime = (): string => "독립 실행형 버전의 동작을 확인합니다.";

export const DeveloperToolsPanel__check_transformers_model_compatibility = (): string => "모델 전체를 다운로드하지 않고 지원 여부를 살펴봅니다.";

export const DeveloperToolsPanel__compare_audio_responses = (): string => "같은 음성에서 생성된 응답을 비교합니다.";

export const DeveloperToolsPanel__developer_settings = (): string => "개발자 설정";

export const DeveloperToolsPanel__hosted_version_only = (): string => "호스팅 버전에서만 사용할 수 있습니다.";

export const DeveloperToolsPanel__image_generation_investigation = (): string => "이미지 생성 조사";

export const DeveloperToolsPanel__investigations = (): string => "조사";

export const DeveloperToolsPanel__llama_cpp_inference_diagnostics = (): string => "llama.cpp 추론 진단";

export const DeveloperToolsPanel__measure_audio_transcription = (): string => "오디오 파일이나 녹음의 인식 결과와 처리 시간을 확인합니다.";

export const DeveloperToolsPanel__measure_image_generation = (): string => "생성 속도와 실행 상태를 살펴봅니다.";

export const DeveloperToolsPanel__measure_saved_lm_models = (): string => "저장된 모델의 성능과 실행 상태를 살펴봅니다.";

export const DeveloperToolsPanel__open_advanced_settings = (): string => "고급 설정과 개발자 기능을 엽니다.";

export const DeveloperToolsPanel__settings = (): string => "설정";

export const DeveloperToolsPanel__standalone_verification = (): string => "독립 실행형 검증";

export const DeveloperToolsPanel__standalone_version_only = (): string => "독립 실행형 버전에서만 사용할 수 있습니다.";

export const DeveloperToolsPanel__transcription_investigation = (): string => "음성 받아쓰기 조사";

export const DeveloperToolsPanel__transformers_model_support_investigation = (): string => "Transformers.js 모델 지원 조사";

export const DevelopmentMetaCspRecovery__clear_saved_meta_csp_setting = (): string => 'Clear saved setting';

export const DevelopmentMetaCspRecovery__clearing_saved_meta_csp = (): string => 'Clearing…';

export const DevelopmentMetaCspRecovery__close_notice = (): string => '안내 닫기';

export const DevelopmentMetaCspRecovery__could_not_clear_saved_setting = (): string => 'The saved setting could not be cleared. Try again.';

export const DevelopmentMetaCspRecovery__development_meta_csp = (): string => 'Development CSP';

export const DevelopmentMetaCspRecovery__development_only_never_for_security = (): string => 'Not for security use';

export const DevelopmentMetaCspRecovery__setting_cleared_current_meta_remains = (): string => 'Setting cleared; meta on this page remains active.';

export const DevelopmentMetaCspRecovery__storage_changed_try_again = (): string => 'The storage changed. Try again.';

export const EditorV4__close_find = (): string => '찾기 닫기';

export const EditorV4__document_counts = ({ lines, characters, words }: { lines: number, characters: number, words: number }): string => (
  `${lines}줄 · ${characters}자 · ${words}단어`
);

export const EditorV4__document_statistics = (): string => '문서 통계';

export const EditorV4__editor_options = (): string => '편집기 옵션';

export const EditorV4__emacs_key_bindings = (): string => 'Emacs 키 바인딩';

export const EditorV4__find_in_document = (): string => '문서에서 찾기';

export const EditorV4__find_match_position = ({ index, count }: { index: number, count: number }): string => (
  `${count}개 중 ${index}번째`
);

export const EditorV4__find_next = (): string => '다음 일치 항목';

export const EditorV4__find_previous = (): string => '이전 일치 항목';

export const EditorV4__invalid_regular_expression = (): string => '잘못된 정규 표현식입니다';

export const EditorV4__line_and_column = ({ line, column }: { line: number, column: number }): string => (
  `${line}줄, ${column}열`
);

export const EditorV4__line_numbers = (): string => '줄 번호';

export const EditorV4__match_case = (): string => '대소문자 구분';

export const EditorV4__redo = (): string => '다시 실행';

export const EditorV4__replace_all = (): string => '모두 바꾸기';

export const EditorV4__replace_current = (): string => '현재 일치 항목 바꾸기';

export const EditorV4__replace_with = (): string => '바꿀 내용';

export const EditorV4__replacement_too_large = (): string => '한 번에 바꿀 수 있는 문자 수를 초과했습니다';

export const EditorV4__search_timed_out = (): string => '검색 시간이 초과되었습니다';

export const EditorV4__search_unavailable = (): string => '검색을 사용할 수 없습니다';

export const EditorV4__select_all_occurrences = (): string => '모든 일치 항목 선택';

export const EditorV4__select_next_occurrence = (): string => '다음 일치 항목을 선택에 추가';

export const EditorV4__selected_characters = ({ count }: { count: number }): string => (
  `${count}자 선택`
);

export const EditorV4__text_editor = (): string => '텍스트 편집기';

export const EditorV4__toggle_replace_field = (): string => '바꾸기 입력란 표시 또는 숨기기';

export const EditorV4__undo = (): string => '실행 취소';

export const EditorV4__use_regular_expression = (): string => '정규 표현식 사용';

export const EditorV4__word_wrap = (): string => '줄 바꿈';

export const EndpointPresetButtons__connection_presets = (): string => '연결 사전 설정';

export const EngineResourcesPanel__about_memory_sampling = (): string => '메모리 측정 정보';

export const EngineResourcesPanel__by_engine = (): string => '엔진별';

export const EngineResourcesPanel__compute_buffers = (): string => '연산 버퍼';

export const EngineResourcesPanel__could_not_release_engine = (): string => "엔진 리소스를 해제할 수 없습니다.";

export const EngineResourcesPanel__could_not_release_model = (): string => '이 모델을 해제할 수 없습니다.';

export const EngineResourcesPanel__could_not_stop_engine_yet = (): string => "엔진을 아직 중지할 수 없습니다. 다시 시도하세요.";

export const EngineResourcesPanel__dedicated_worker = (): string => "전용 Worker";

export const EngineResourcesPanel__engine_wide_webgpu_buffers = (): string => '엔진 공용 WebGPU 버퍼';

export const EngineResourcesPanel__image_model = (): string => '이미지 생성 모델';

export const EngineResourcesPanel__inference_running = (): string => "추론 실행 중";

export const EngineResourcesPanel__inference_state = (): string => '추론 상태';

export const EngineResourcesPanel__kv_cache = (): string => 'KV 캐시';

export const EngineResourcesPanel__kv_cache_within_state = (): string => '추론 상태 내 KV 캐시';

export const EngineResourcesPanel__loaded_models = ({ count }: { count: number }): string => `로드된 모델 ${count}개`;

export const EngineResourcesPanel__loading_model = (): string => '로드 중';

export const EngineResourcesPanel__memory_data_unavailable = (): string => '메모리 정보 없음';

export const EngineResourcesPanel__memory_details = (): string => '메모리 세부정보';

export const EngineResourcesPanel__memory_not_measured = (): string => '미측정';

export const EngineResourcesPanel__memory_sample_note = (): string => "이 탭에 연결된 리소스를 확인합니다. 메모리는 작업이 없을 때만 측정합니다. 이미지 모델 관리 장치 버퍼는 같은 모델을 마지막으로 수동 측정한 값입니다.";

export const EngineResourcesPanel__model_list_unavailable = (): string => '모델 목록을 확인할 수 없음';

export const EngineResourcesPanel__model_manager_device_buffers = (): string => '모델 관리 장치 버퍼';

export const EngineResourcesPanel__model_projector = (): string => '모델 프로젝터';

export const EngineResourcesPanel__model_webgpu_buffers = (): string => '모델의 WebGPU 버퍼';

export const EngineResourcesPanel__model_weights = (): string => '모델 가중치';

export const EngineResourcesPanel__no_loaded_models = (): string => '로드된 모델 없음';

export const EngineResourcesPanel__nothing_loaded = (): string => "로드된 리소스 없음";

export const EngineResourcesPanel__other_loaded_models = ({ count }: { count: number }): string => `그 외 로드된 모델 ${count}개`;

export const EngineResourcesPanel__partial_memory_capacity = ({ capacity }: { capacity: string }): string => `${capacity} (부분 측정)`;

export const EngineResourcesPanel__processing = (): string => "처리 중";

export const EngineResourcesPanel__refresh_information = (): string => '정보 새로고침';

export const EngineResourcesPanel__release = (): string => "해제";

export const EngineResourcesPanel__release_all = (): string => "모두 해제";

export const EngineResourcesPanel__releasing = (): string => "해제 중…";

export const EngineResourcesPanel__resources_loaded = (): string => "리소스 로드됨";

export const EngineResourcesPanel__shared_and_dedicated_workers = (): string => "공유 및 전용 Worker";

export const EngineResourcesPanel__shared_worker = (): string => "공유 Worker";

export const EngineResourcesPanel__speech_recognition_model = (): string => '음성 인식 모델';

export const EngineResourcesPanel__stop_and_release = (): string => "중지하고 해제";

export const EngineResourcesPanel__stop_and_release_all = (): string => "중지하고 모두 해제";

export const EngineResourcesPanel__stop_inference_and_release = (): string => "추론 중지 후 해제";

export const EngineResourcesPanel__stop_inference_and_release_all = (): string => "추론 중지 및 모두 해제";

export const EngineResourcesPanel__unavailable = (): string => "사용할 수 없음";

export const EngineResourcesPanel__voice_conversation_model = (): string => '음성 대화 모델';

export const EngineResourcesPanel__wasm_bar_scale = ({ capacity }: { capacity: string }): string => `Wasm 눈금: 0–${capacity}`;

export const EngineResourcesPanel__wasm_linear_memory = (): string => "Wasm 선형 메모리";

export const EngineResourcesPanel__webgpu_buffer_capacity_note = (): string => 'WebGPU 수치는 추적된 버퍼 용량입니다. 실제로 해제되는 물리 메모리 용량은 다를 수 있습니다.';

export const EngineResourcesPanel__webgpu_buffers_to_release = ({ capacity }: { capacity: string }): string => `해제 대상 WebGPU 버퍼 · ${capacity}`;

export const EngineResourcesPanel__webgpu_measurement_unsupported = (): string => 'WebGPU 측정 미지원';

export const EngineResourcesPanel__webgpu_not_in_use = (): string => 'WebGPU 사용 안 함';

export const ExperimentalFeatureRow__details = (): string => '세부 정보';

export const ExperimentalFeatureRow__details_for = ({ title }: { title: string }): string => `${title} 세부 정보`;

export const ExperimentalFeatureRow__disabled = (): string => '비활성화';

export const ExperimentalFeatureRow__enabled = (): string => '활성화';

export const FeatureFlagsSettings__cancel = (): string => '취소';

export const FeatureFlagsSettings__disable_fake_lm = (): string => 'Fake LM 디버그 모드 비활성화';

export const FeatureFlagsSettings__disable_folders = (): string => '폴더 비활성화';

export const FeatureFlagsSettings__disable_move_chat_on_send = (): string => '전송 후 채팅 이동 비활성화';

export const FeatureFlagsSettings__disable_shell = (): string => '브라우저 내 셸 비활성화';

export const FeatureFlagsSettings__disable_tool_config_persistence = (): string => '도구 구성 영구 저장 비활성화';

export const FeatureFlagsSettings__enable = (): string => '활성화';

export const FeatureFlagsSettings__enable_experimental_feature = (): string => '실험적 기능을 활성화하시겠습니까?';

export const FeatureFlagsSettings__enable_fake_lm = (): string => 'Fake LM 디버그 모드 활성화';

export const FeatureFlagsSettings__enable_folders = (): string => '폴더 활성화';

export const FeatureFlagsSettings__enable_move_chat_on_send = (): string => '전송 후 채팅 이동 활성화';

export const FeatureFlagsSettings__enable_shell = (): string => '브라우저 내 셸 활성화';

export const FeatureFlagsSettings__enable_tool_config_persistence = (): string => '도구 구성 영구 저장 활성화';

export const FeatureFlagsSettings__experimental_feature_warning = (): string => '이 기능은 실험적입니다. 향후 업데이트에서 호환되지 않는 변경 사항이 생기거나 이 플래그로 도입된 데이터 및 동작과의 호환성이 제거될 수 있습니다.';

export const FeatureFlagsSettings__fake_lm_debug_mode = (): string => 'Fake LM 디버그 모드';

export const FeatureFlagsSettings__features_may_change = (): string => '실험적 기능은 향후 버전에서 변경되거나 제거될 수 있습니다. 활성화하기 전에 세부 정보를 확인하세요.';

export const FeatureFlagsSettings__folders = (): string => '폴더';

export const FeatureFlagsSettings__folders_disabled_details = (): string => '이 브라우저 프로필에서 비활성화되어 있습니다. 활성화하면 폴더 탭이 복원되고 저장된 폴더에 다시 접근할 수 있습니다.';

export const FeatureFlagsSettings__folders_enabled_details = (): string => '이 브라우저 프로필에서 기본적으로 활성화되어 있습니다. 저장된 폴더 데이터는 변경하지 않고 폴더 탭만 숨기려면 비활성화하세요.';

export const FeatureFlagsSettings__generation_speed = (): string => "생성 속도";

export const FeatureFlagsSettings__hosted_build_only = (): string => '호스팅 빌드에서만 사용할 수 있습니다. 스탠드얼론 빌드에는 Fake LM이 포함되지 않습니다.';

export const FeatureFlagsSettings__move_chat_disabled_details = (): string => '기본적으로 비활성화되어 있습니다. 긴 채팅 목록에서 활성 채팅을 찾기 어렵다면 활성화하세요.';

export const FeatureFlagsSettings__move_chat_enabled_details = (): string => '메시지를 보내면 채팅이 해당 그룹의 맨 위로 이동합니다. 최상위 채팅은 채팅 그룹 바로 아래로 이동합니다.';
