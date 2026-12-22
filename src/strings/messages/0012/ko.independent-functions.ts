export const NotFoundPage__returning_to_home = (): string => "홈으로 이동 중…";

export const OllamaManagementView__ollama_runtime = (): string => 'Ollama 런타임';

export const OllamaManagementView__view_and_unload_models_currently_held_in_memory_by_this_ollama_server = (): string => '이 Ollama 서버가 현재 메모리에 보관 중인 모델을 확인하고 언로드합니다.';

export const OllamaPsView__checking = (): string => '확인 중…';

export const OllamaPsView__context_length = ({ length }: { length: string }): string => `컨텍스트 ${length}`;

export const OllamaPsView__could_not_load_running_models = (): string => '실행 중인 모델을 불러올 수 없습니다.';

export const OllamaPsView__digest = (): string => '다이제스트';

export const OllamaPsView__enter_an_ollama_endpoint_url_to_view_running_models = (): string => '실행 중인 모델을 보려면 Ollama 엔드포인트 URL을 입력하세요.';

export const OllamaPsView__expires_at = ({ dateTime }: { dateTime: string }): string => `만료: ${dateTime}`;

export const OllamaPsView__expires_in_minutes = ({ minutes }: { minutes: number }): string => `${minutes}분 후 만료`;

export const OllamaPsView__expires_soon = (): string => '곧 만료';

export const OllamaPsView__families = (): string => '계열';

export const OllamaPsView__family = (): string => '계열';

export const OllamaPsView__format = (): string => '형식';

export const OllamaPsView__kept_indefinitely = (): string => '무기한 유지';

export const OllamaPsView__loaded_count = ({ count }: { count: number }): string => `${count}개 로드됨`;

export const OllamaPsView__loaded_models = (): string => '로드된 모델';

export const OllamaPsView__loaded_models_remain_available_until_their_keep_alive_period_expires = (): string => '로드된 모델은 keep-alive 기간이 만료될 때까지 사용할 수 있습니다.';

export const OllamaPsView__loading_models = (): string => '모델 로드 중…';

export const OllamaPsView__memory_size = ({ size }: { size: string }): string => `메모리 ${size}`;

export const OllamaPsView__model = (): string => '모델';

export const OllamaPsView__model_details = (): string => '모델 세부정보';

export const OllamaPsView__model_details_aria = ({ modelName }: { modelName: string }): string => `${modelName} 세부정보`;

export const OllamaPsView__model_unload_requested = ({ modelName }: { modelName: string }): string => `${modelName} 언로드 요청됨`;

export const OllamaPsView__model_unloaded = ({ modelName }: { modelName: string }): string => `${modelName} 언로드됨`;

export const OllamaPsView__models_appear_here_after_ollama_loads_them_for_a_request = (): string => 'Ollama가 요청을 위해 모델을 로드하면 여기에 표시됩니다.';

export const OllamaPsView__models_currently_using_system_or_video_memory = (): string => '현재 시스템 메모리 또는 비디오 메모리를 사용하는 모델입니다.';

export const OllamaPsView__no_models_are_currently_loaded = (): string => '현재 로드된 모델이 없습니다.';

export const OllamaPsView__not_checked = (): string => '확인 안 됨';

export const OllamaPsView__parent_model = (): string => '상위 모델';

export const OllamaPsView__refresh = (): string => '새로고침';

export const OllamaPsView__refresh_to_check_this_ollama_server = (): string => '이 Ollama 서버를 확인하려면 새로고침하세요.';

export const OllamaPsView__refreshing = (): string => '새로고침 중…';

export const OllamaPsView__running_models = (): string => '실행 중인 모델';

export const OllamaPsView__running_ollama_models = (): string => '실행 중인 Ollama 모델';

export const OllamaPsView__try_again = (): string => '다시 시도';

export const OllamaPsView__unavailable = (): string => '사용 불가';

export const OllamaPsView__unload = (): string => '언로드';

export const OllamaPsView__unload_requested = (): string => '언로드 요청됨';

export const OllamaPsView__unload_requested_ollama_may_keep_showing_this_model_until_active_requests_finish_refresh_to_check_again = (): string => '언로드를 요청했습니다. 활성 요청이 끝날 때까지 Ollama에 이 모델이 계속 표시될 수 있습니다. 다시 확인하려면 새로고침하세요.';

export const OllamaPsView__unloading = (): string => '언로드 중…';

export const OllamaPsView__vram_size = ({ size }: { size: string }): string => `VRAM ${size}`;

export const OnBoardingModalV2LocalModelInput__could_not_open_local_model_files = (): string => '모델 파일을 열지 못했습니다.';

export const OnBoardingModalV2LocalModelInput__load_model = (): string => '모델 불러오기';

export const OnBoardingModalV2ModelSources__download_a_model = (): string => "모델 다운로드";

export const OnBoardingModalV2ModelSources__download_and_run_models_in_these_naidan_sites = (): string => "아래 Naidan 사이트에서는 앱 내에서 모델을 다운로드하고 실행할 수 있습니다.";

export const OnBoardingModalV2ModelSources__download_and_use_in_naidan = (): string => "Naidan에서 다운로드하여 사용";

export const OnBoardingModalV2ModelSources__download_from_hugging_face = (): string => "Hugging Face에서 다운로드";

export const OnBoardingModalV2ModelSources__enter_a_valid_parameter_range = (): string => "올바른 파라미터 수 범위를 입력하세요.";

export const OnBoardingModalV2ModelSources__find_models_on_hugging_face = (): string => "Hugging Face에서 모델 찾기";

export const OnBoardingModalV2ModelSources__find_models_with_a_parameter_range_on_hugging_face = ({ minimum, maximum }: { minimum: string, maximum: string }): string => `Hugging Face에서 파라미터가 ${minimum}~${maximum}B인 모델 찾기`;

export const OnBoardingModalV2ModelSources__find_models_with_at_least_billion_parameters_on_hugging_face = ({ count }: { count: string }): string => `Hugging Face에서 파라미터가 ${count}B 이상인 모델 찾기`;

export const OnBoardingModalV2ModelSources__find_models_with_up_to_billion_parameters_on_hugging_face = ({ count }: { count: string }): string => `Hugging Face에서 파라미터가 ${count}B 이하인 모델 찾기`;

export const OnBoardingModalV2ModelSources__load_the_downloaded_gguf_files_here = (): string => 'Naidan 외부에서 다운로드한 GGUF 파일을 위 영역에서 불러올 수 있습니다.';

export const OnBoardingModalV2__could_not_open_connection_settings = (): string => "연결 설정을 열지 못했습니다. 다시 시도해 주세요.";

export const OnBoardingModalV2__could_not_open_model_files_view = (): string => "모델 파일 화면을 열지 못했습니다. 다시 시도해 주세요.";

export const OnBoardingModalV2__download_and_run_in_naidan = (): string => "Naidan에서 모델을 다운로드하고 실행합니다.";

export const OnBoardingModalV2__model_files = (): string => "모델 파일";

export const OnBoardingModalV2__model_source = (): string => "모델 소스";

export const OnBoardingModalV2__try_a_model = (): string => "모델 사용해 보기";

export const OnBoardingModalV2__use_downloaded_model_files = (): string => "다운로드한 모델 파일을 사용합니다.";

export const OnboardingModal__add_header = (): string => '헤더 추가';

export const OnboardingModal__back = (): string => '뒤로';

export const OnboardingModal__cancel = (): string => '취소';

export const OnboardingModal__check_connection = (): string => '연결 확인';

export const OnboardingModal__connecting = (): string => '연결 중...';

export const OnboardingModal__connection_attempt_cancelled = (): string => '연결 시도가 취소되었습니다.';

export const OnboardingModal__custom_http_headers = (): string => '사용자 지정 HTTP 헤더';

export const OnboardingModal__default_model = (): string => '기본 모델';

export const OnboardingModal__do_not_have_a_server = (): string => '아직 서버가 없으신가요?';

export const OnboardingModal__endpoint_configuration = (): string => '엔드포인트 설정';

export const OnboardingModal__enter_existing_server_url = (): string => '* Ollama 또는 llama-server가 이미 실행 중이면 왼쪽에 URL만 입력하세요.';

export const OnboardingModal__enter_valid_url = (): string => '유효한 URL을 입력하세요(예: localhost:11434)';

export const OnboardingModal__experimental = (): string => '실험적';

export const OnboardingModal__failed_to_connect = (): string => '엔드포인트에 연결하지 못했습니다.';

export const OnboardingModal__failed_to_save_settings = (): string => '설정을 저장하지 못했습니다.';

export const OnboardingModal__get_started = (): string => '시작하기';

export const OnboardingModal__help_and_guide = (): string => '도움말 및 가이드';

export const OnboardingModal__in_browser_ai = (): string => '브라우저 내 AI';

export const OnboardingModal__llama_cpp_browser = (): string => "llama.cpp";

export const OnboardingModal__name = (): string => '이름';

export const OnboardingModal__ollama = (): string => 'Ollama';

export const OnboardingModal__openai_compatible = (): string => 'OpenAI 호환';

export const OnboardingModal__quick_presets = (): string => '빠른 프리셋';

export const OnboardingModal__run_models_in_browser = (): string => 'Transformers.js를 사용하여 브라우저에서 모델을 로컬로 실행합니다. 서버가 필요하지 않습니다.';

export const OnboardingModal__select_a_model = (): string => '모델 선택';

export const OnboardingModal__settings_can_be_changed_later = (): string => '이 설정은 나중에 설정 메뉴에서 변경할 수 있습니다.';

export const OnboardingModal__settings_saved_for_local_inference = (): string => '설정이 로컬 추론용으로 저장됩니다.';

export const OnboardingModal__setup_endpoint = (): string => '엔드포인트 설정';

export const OnboardingModal__setup_endpoint_description = (): string => '채팅을 시작하려면 로컬 또는 원격 LM 엔드포인트를 설정하세요.';

export const OnboardingModal__successfully_connected = (): string => '연결 성공!';

export const OnboardingModal__transformers_js = (): string => 'Transformers.js';

export const OnboardingModal__value = (): string => '값';

export const OpenSourceLicenseFilter__clear_search = (): string => '검색 지우기';

export const OpenSourceLicenseFilter__filter_by_name = (): string => '이름으로 필터…';

export const OpenSourceLicenseFilter__filter_licenses = (): string => '라이선스 필터';

export const OpenSourceLicenses__matching_packages = ({ count, total }: { count: number; total: number }): string => `${total}개 중 ${count}개`;

export const OpenSourceLicenses__no_matching_packages = (): string => '일치하는 패키지가 없습니다.';

export const PWAManager__app_ready_to_work_offline = (): string => '앱을 오프라인에서 사용할 수 있습니다';

export const PWAManager__reopen_to_use_offline = (): string => "오프라인 파일이 준비되었습니다. 오프라인에서 사용하려면 앱을 다시 여세요.";

export const PWAUpdateNotification__applying_update = (): string => '업데이트 적용 중…';

export const PWAUpdateNotification__preparing_update = (): string => '업데이트 발견 — 준비 중…';

export const PWAUpdateNotification__reload_to_update = (): string => '모든 Naidan 탭을 새로고침하여 업데이트';

export const PWAUpdateNotification__temporary_online_update = (): string => "네트워크를 통해 새 버전으로 전환합니다. 일시적으로 오프라인 사용이 불가능할 수 있습니다.";

export const PromptApiPreparationProgress__downloading_browser_provided_model = (): string => '브라우저 제공 모델 다운로드 중…';

export const PromptApiPreparationProgress__downloading_browser_provided_model_progress = ({ progress }: { progress: number }): string => (
  `브라우저 제공 모델 다운로드 중: ${progress}%`
);

export const PromptApiPreparationProgress__preparing_browser_provided_model = (): string => '브라우저 제공 모델 준비 중…';

export const PromptApiStatus__browser_provided_language_models_are_not_available_in_this_browser = (): string => '이 브라우저에서는 브라우저 제공 언어 모델을 사용할 수 없습니다.';

export const PromptApiStatus__browser_provided_model_is_not_available_on_this_device = (): string => '브라우저 제공 모델은 현재 이 기기에서 사용할 수 없습니다.';

export const PromptApiStatus__browser_provided_model_is_ready = (): string => '브라우저 제공 모델이 준비되었습니다.';

export const PromptApiStatus__browser_reported_model_unavailable = (): string => '브라우저가 LanguageModel API를 지원하지만 현재 언어 모델을 제공할 수 없습니다. 브라우저는 정확한 이유를 보고하지 않습니다.';

export const PromptApiStatus__browser_returned_an_error_while_checking_availability = (): string => '모델 사용 가능 여부를 확인하는 동안 브라우저에서 오류가 반환되었습니다.';

export const PromptApiStatus__browser_returned_an_error_while_preparing_model = (): string => '모델을 다운로드하거나 준비하는 동안 브라우저에서 오류가 반환되었습니다.';

export const PromptApiStatus__checking_browser_provided_language_model_availability = (): string => '브라우저 제공 언어 모델의 사용 가능 여부를 확인하는 중…';

export const PromptApiStatus__chrome_148_or_later_desktop = (): string => 'Google Chrome 148 이상(데스크톱)';

export const PromptApiStatus__chrome_gpu_with_4_gb_vram_or_less = (): string => 'VRAM이 4GB 이하인 GPU.';

export const PromptApiStatus__common_reasons_include = (): string => '일반적인 원인은 다음과 같습니다:';

export const PromptApiStatus__could_not_check_browser_provided_model_availability = (): string => '브라우저 제공 모델의 사용 가능 여부를 확인할 수 없습니다.';

export const PromptApiStatus__edge_canary_or_dev_138_or_later_with_prompt_api_flag = (): string => 'Prompt API 플래그가 활성화된 Microsoft Edge Canary 또는 Dev 138.0.3309.2 이상';

export const PromptApiStatus__edge_gpu_with_less_than_5_5_gb_vram_for_phi_4_mini = (): string => '기본 Phi-4-mini 모델 사용 시 VRAM이 5.5GB 미만인 GPU.';

export const PromptApiStatus__if_unavailable_in_a_supported_browser = (): string => '지원되는 브라우저에서도 사용할 수 없는 경우';

export const PromptApiStatus__language_model_api_was_not_detected = (): string => '이 브라우저에서 LanguageModel API가 감지되지 않았습니다.';

export const PromptApiStatus__less_than_16_gb_ram_or_fewer_than_4_cpu_cores_for_cpu_inference = (): string => 'CPU 추론 사용 시 RAM이 16GB 미만이거나 CPU 코어가 4개 미만인 경우.';

export const PromptApiStatus__less_than_required_free_space_on_browser_profile_volume = ({ browser, gigabytes }: { browser: string; gigabytes: number }): string => (
  `${browser} 프로필이 있는 볼륨의 여유 공간이 ${gigabytes}GB 미만입니다.`
);

export const PromptApiStatus__metered_or_unavailable_network_during_initial_download = (): string => '초기 다운로드 중 데이터 요금이 부과되는 네트워크이거나 네트워크를 사용할 수 없는 경우.';

export const PromptApiStatus__model_download_may_require_an_unmetered_network = (): string => '현재 네트워크 연결에서는 모델을 다운로드하지 못할 수 있습니다.';

export const PromptApiStatus__model_download_may_require_more_free_space = (): string => '모델을 다운로드하고 유지할 여유 저장 공간이 부족할 수 있습니다.';

export const PromptApiStatus__model_preparation_failed = (): string => '브라우저 제공 모델을 준비하지 못했습니다.';

export const PromptApiStatus__operating_system_or_hardware_requirements_may_not_be_met = (): string => '운영 체제 또는 하드웨어 요구 사항을 충족하지 못할 수 있습니다.';

export const PromptApiStatus__prepare_browser_provided_model = (): string => '브라우저 제공 모델 준비';

export const PromptApiStatus__prompt_api_may_be_disabled_by_browser_settings_flags_or_policy = (): string => '브라우저 설정, 실험적 플래그 또는 조직 정책에 의해 Prompt API가 비활성화되었을 수 있습니다.';

export const PromptApiStatus__required_edge_experimental_flags_are_not_enabled = (): string => '필요한 Edge 실험적 플래그가 활성화되어 있지 않습니다.';

export const PromptApiStatus__supported_browsers = (): string => '다음 브라우저가 지원됩니다.';

export const PromptApiStatus__supported_browsers_and_requirements = (): string => '지원 브라우저 및 요구 사항';

export const PromptApiStatus__technical_details = (): string => '기술 세부 정보';

export const PromptApiStatus__try_again = (): string => '다시 시도';

export const PromptApiStatus__unsupported_operating_system_or_device = (): string => '지원되지 않는 운영 체제 또는 기기.';

export const PromptApiStatus__unsupported_operating_system_or_device_performance_class = (): string => '지원되지 않는 운영 체제 또는 기기 성능 등급.';

export const ProviderProfilePreview__configuration_preview = (): string => '구성 미리보기';

export const ProviderProfilePreview__endpoint_url = (): string => '엔드포인트 URL';

export const ProviderProfilePreview__headers = (): string => '헤더';

export const ProviderProfilePreview__lm_params = (): string => 'LM 매개변수';

export const ProviderProfilePreview__none = (): string => '없음';

export const ProviderProfilePreview__provider_and_model = (): string => '프로바이더 및 모델';

export const ProviderProfilePreview__system_prompt = (): string => '시스템 프롬프트';

export const ProviderProfilesTab__delete_profile = (): string => '프로필 삭제';

export const ProviderProfilesTab__go_to_connection_to_create_one = (): string => '연결로 이동하여 만들기';

export const ProviderProfilesTab__no_default_model = (): string => '기본 모델 없음';

export const ProviderProfilesTab__no_profiles_saved_yet = (): string => '아직 저장된 프로필이 없습니다.';

export const ProviderProfilesTab__profile_was_deleted = ({ profileName }: { profileName: string }): string => (
  `"${profileName}" 프로필을 삭제했습니다`
);

export const ProviderProfilesTab__provider_profiles = (): string => '프로바이더 프로필';

export const ProviderProfilesTab__rename_profile = (): string => '프로필 이름 변경';

export const ProviderProfilesTab__save_and_switch_provider_configurations = (): string => '여러 AI 프로바이더 구성을 저장하고 쉽게 전환할 수 있습니다.';

export const ProviderProfilesTab__title_model = ({ modelId }: { modelId: string }): string => (
  `제목: ${modelId}`
);

export const ProviderProfilesTab__undo = (): string => '실행 취소';

export const ReasoningSettings__default = (): string => '기본값';

export const ReasoningSettings__effort_levels_may_be_ignored_by_some_models = (): string => '* 일부 모델에서는 추론 강도 수준이 무시될 수 있습니다.';

export const ReasoningSettings__high = (): string => '높음';

export const ReasoningSettings__low = (): string => '낮음';

export const ReasoningSettings__med = (): string => '중';

export const ReasoningSettings__medium = (): string => '중간';

export const ReasoningSettings__off = (): string => '끄기';

export const ReasoningSettings__think = (): string => '생각';

export const RecentChatsModal__filter = (): string => '필터';

export const RecentChatsModal__filter_recent_chats = (): string => '최근 채팅 필터링...';

export const RecentChatsModal__navigate = (): string => '이동';

export const RecentChatsModal__no_chats_match_filter = (): string => '필터와 일치하는 채팅이 없습니다.';

export const RecentChatsModal__no_recent_chats = (): string => '최근 채팅이 없습니다.';

export const RecentChatsModal__off = (): string => '꺼짐';

export const RecentChatsModal__on = (): string => '켜짐';

export const RecentChatsModal__peek = (): string => '빠른 보기';

export const RecentChatsModal__preview = (): string => '미리 보기';

export const RecentChatsModal__select = (): string => '선택';

export const RecipeExportModal__aa = (): string => 'Aa';

export const RecipeExportModal__add_rule = (): string => '규칙 추가';

export const RecipeExportModal__append = (): string => '추가';

export const RecipeExportModal__clear = (): string => '지우기';

export const RecipeExportModal__copied_to_clipboard = (): string => '클립보드에 복사됨!';

export const RecipeExportModal__copy_recipe_json = (): string => '레시피 JSON 복사';

export const RecipeExportModal__description = (): string => '설명';

export const RecipeExportModal__include_custom_instructions_in_the_recipe = (): string => '레시피에 사용자 지정 지침 포함...';

export const RecipeExportModal__invalid_regular_expression = (): string => '잘못된 정규식';

export const RecipeExportModal__live_recipe_preview = (): string => '실시간 레시피 미리 보기';

export const RecipeExportModal__model_matching_rules_regex = (): string => '모델 일치 규칙(정규식)';

export const RecipeExportModal__no_matching_rules_recipe_will_use_the_default_model = (): string => '일치 규칙이 없습니다. 레시피가 기본 모델을 사용합니다.';

export const RecipeExportModal__override = (): string => '재정의';

export const RecipeExportModal__parent_prompt_cleared = (): string => '상위 프롬프트 지워짐';

export const RecipeExportModal__recipe_editor = (): string => '레시피 편집기';

export const RecipeExportModal__recipe_name = (): string => '레시피 이름';

export const RecipeExportModal__recipe_system_prompt = (): string => '레시피 시스템 프롬프트';

export const RecipeExportModal__regex = (): string => '정규식';

export const RecipeExportModal__temperature_top_p_and_other_lm_parameters_are_automatically_included_from_your_current_group_overrides = (): string => '현재 그룹에서 재정의한 온도, Top-P 및 기타 LM 매개변수가 자동으로 포함됩니다.';

export const RecipeExportModal__this_recipe_will_explicitly_clear_any_inherited_system_instructions = (): string => '이 레시피는 상속된 모든 시스템 지침을 명시적으로 지웁니다.';

export const RecipeExportModal__toggle_case_sensitivity = (): string => '대소문자 구분 전환';

export const RecipeExportModal__what_makes_this_recipe_special = (): string => '이 레시피의 특별한 점은 무엇인가요?';

export const RecipeImportTab__chat_group_name = (): string => '채팅 그룹 이름';

export const RecipeImportTab__detected_recipes = ({ recipeCount }: { recipeCount: number }): string => (
  `감지된 레시피(${recipeCount})`
);

export const RecipeImportTab__import_chat_group_recipes = (): string => 'JSON에서 사전 정의된 채팅 그룹 설정(프롬프트, 매개변수 및 모델 규칙)을 가져옵니다.';

export const RecipeImportTab__import_selected = (): string => '선택 항목 가져오기';

export const RecipeImportTab__model_selection = (): string => '모델 선택';
