export const LlamaCppBrowserErrorDetails__error_details = (): string => "오류 세부정보";

export const LlamaCppBrowserFirefoxWebGpuWarning__firefox_webgpu_can_slow_model_execution = (): string => (
  'Firefox의 WebGPU 구현에 알려진 문제가 있어 모델 실행이 크게 느려질 수 있습니다.'
);

export const LlamaCppBrowserFirefoxWebGpuWarning__gpu_completion_timer_polling = (): string => '타이머 기반의 주기적 확인으로 GPU 처리 완료 알림이 지연되는 문제입니다.';

export const LlamaCppBrowserFirefoxWebGpuWarning__gpu_readback_latency_report = (): string => 'mapAsync()로 GPU에서 데이터를 읽어오는 속도가 느린 문제의 재현 보고서입니다.';

export const LlamaCppBrowserFirefoxWebGpuWarning__mozilla_bug_reports_in_english = (): string => 'Mozilla 버그 보고서(영어)';

export const LlamaCppBrowserFirefoxWebGpuWarning__recommend_chromium_for_faster_performance = (): string => (
  '더 빠른 실행을 위해 Chrome, Edge, Brave 등 Chromium 기반 브라우저를 권장합니다.'
);

export const LlamaCppBrowserFirefoxWebGpuWarning__technical_details = (): string => '기술 세부정보';

export const LlamaCppBrowserHuggingFaceManager__about_hours_and_minutes_remaining = ({ hours, minutes }: { hours: number, minutes: number }): string => `약 ${hours}시간 ${minutes}분 남음`;

export const LlamaCppBrowserHuggingFaceManager__about_hours_remaining = ({ hours }: { hours: number }): string => `약 ${hours}시간 남음`;

export const LlamaCppBrowserHuggingFaceManager__about_minutes_remaining = ({ minutes }: { minutes: number }): string => `약 ${minutes}분 남음`;

export const LlamaCppBrowserHuggingFaceManager__about_seconds_remaining = ({ seconds }: { seconds: number }): string => `약 ${seconds}초 남음`;

export const LlamaCppBrowserHuggingFaceManager__another_download_already_exists = (): string => "이 저장소에 다른 다운로드가 남아 있습니다. 이 다운로드를 시작하려면 기존 다운로드를 취소하고 삭제하세요.";

export const LlamaCppBrowserHuggingFaceManager__cancel_and_delete = (): string => "취소하고 삭제";

export const LlamaCppBrowserHuggingFaceManager__check_model = (): string => "모델 확인";

export const LlamaCppBrowserHuggingFaceManager__checking_model = (): string => "모델 확인 중";

export const LlamaCppBrowserHuggingFaceManager__choose_between_variants_in_download_details = (): string => "여러 종류가 있습니다. 다운로드 세부정보에서 선택하세요.";

export const LlamaCppBrowserHuggingFaceManager__choose_companion_file = (): string => "추가 파일 선택";

export const LlamaCppBrowserHuggingFaceManager__choose_model_files = (): string => "모델 파일 선택";

export const LlamaCppBrowserHuggingFaceManager__companion_file = (): string => "추가 파일";

export const LlamaCppBrowserHuggingFaceManager__copy_failed = (): string => "복사하지 못했습니다. URL을 선택하여 직접 복사하세요.";

export const LlamaCppBrowserHuggingFaceManager__copy_url = (): string => "URL 복사";

export const LlamaCppBrowserHuggingFaceManager__download = (): string => "다운로드";

export const LlamaCppBrowserHuggingFaceManager__download_companion_files_for_supported_models = (): string => "멀티모달 모델의 추가 파일을 포함합니다. 사용 가능한 입력은 모델과 앱에 따라 다릅니다.";

export const LlamaCppBrowserHuggingFaceManager__download_details = (): string => "다운로드 세부정보";

export const LlamaCppBrowserHuggingFaceManager__download_failed_retry_or_resume = (): string => "작업에 실패했습니다. 다시 시도하거나 다운로드를 계속하세요.";

export const LlamaCppBrowserHuggingFaceManager__download_paused = (): string => "다운로드 일시 중지됨";

export const LlamaCppBrowserHuggingFaceManager__downloaded = (): string => "다운로드됨";

export const LlamaCppBrowserHuggingFaceManager__downloading_model = (): string => "모델 다운로드 중";

export const LlamaCppBrowserHuggingFaceManager__estimating_remaining_time = (): string => "남은 시간 계산 중…";

export const LlamaCppBrowserHuggingFaceManager__link_to_open_in_naidan = (): string => "Naidan에서 여는 링크";

export const LlamaCppBrowserHuggingFaceManager__model_files_already_exist = (): string => "이 저장소의 모델 파일이 이미 있습니다. 다시 다운로드하려면 기존 모델을 먼저 삭제하세요.";

export const LlamaCppBrowserHuggingFaceManager__model_size = ({ size }: { size: string }): string => `본체 ${size}`;

export const LlamaCppBrowserHuggingFaceManager__model_size_choose_an_additional_file_to_see_the_total = (): string => "모델 본체 크기입니다. 추가 파일을 선택하면 전체 크기가 표시됩니다.";

export const LlamaCppBrowserHuggingFaceManager__model_variant = (): string => "모델 종류";

export const LlamaCppBrowserHuggingFaceManager__multimodal_quantization = (): string => "멀티모달 양자화";

export const LlamaCppBrowserHuggingFaceManager__multimodal_support = (): string => "멀티모달 지원";

export const LlamaCppBrowserHuggingFaceManager__no_companion_files_available = (): string => "이 저장소에는 멀티모달 추가 파일이 없습니다.";

export const LlamaCppBrowserHuggingFaceManager__no_complete_gguf_models_found = (): string => "완전한 GGUF 모델을 찾을 수 없습니다";

export const LlamaCppBrowserHuggingFaceManager__pause = (): string => "일시 중지";

export const LlamaCppBrowserHuggingFaceManager__performing_final_checks = (): string => "최종 확인 중…";

export const LlamaCppBrowserHuggingFaceManager__quantization = (): string => "양자화";

export const LlamaCppBrowserHuggingFaceManager__requested_variant_needs_selection = (): string => "요청한 변형을 하나로 특정할 수 없습니다. 모델 변형을 선택하세요.";

export const LlamaCppBrowserHuggingFaceManager__resume = (): string => "계속";

export const LlamaCppBrowserHuggingFaceManager__shared_multimodal_file_conflict = (): string => "다른 멀티모달 파일이 이미 있습니다. 기존 파일을 사용하거나 삭제한 후 다른 파일을 선택하세요.";

export const LlamaCppBrowserHuggingFaceManager__total_download_size = (): string => "총 다운로드 크기";

export const LlamaCppBrowserHuggingFaceManager__unspecified_quantization = (): string => "양자화 방식 미지정";

export const LlamaCppBrowserHuggingFaceManager__url_copied = (): string => "URL을 복사했습니다.";

export const LlamaCppBrowserHuggingFaceSearch__architecture = (): string => "아키텍처";

export const LlamaCppBrowserHuggingFaceSearch__check_model = (): string => "모델 확인";

export const LlamaCppBrowserHuggingFaceSearch__choose = (): string => "선택";

export const LlamaCppBrowserHuggingFaceSearch__could_not_load_more_models_try_again = (): string => "추가 모델을 불러오지 못했습니다. 다시 시도해 주세요.";

export const LlamaCppBrowserHuggingFaceSearch__could_not_search_models_try_again = (): string => "모델을 검색하지 못했습니다. 다시 시도해 주세요.";

export const LlamaCppBrowserHuggingFaceSearch__downloads = (): string => "다운로드 수";

export const LlamaCppBrowserHuggingFaceSearch__enter_a_valid_parameter_range = (): string => "0 이상의 숫자로 최솟값이 최댓값 이하가 되도록 입력해 주세요.";

export const LlamaCppBrowserHuggingFaceSearch__filters = (): string => "검색 필터";

export const LlamaCppBrowserHuggingFaceSearch__find_or_open_models_on_hugging_face = (): string => "Hugging Face 모델 검색 또는 지정";

export const LlamaCppBrowserHuggingFaceSearch__likes = (): string => "좋아요 수";

export const LlamaCppBrowserHuggingFaceSearch__loading_more_models = (): string => "추가 모델 불러오는 중…";

export const LlamaCppBrowserHuggingFaceSearch__new_results_start_here = (): string => "여기부터 추가된 결과";

export const LlamaCppBrowserHuggingFaceSearch__no_models_found = (): string => "모델을 찾을 수 없습니다.";

export const LlamaCppBrowserHuggingFaceSearch__open_repository_on_hugging_face = ({ repository }: { repository: string }): string => `Hugging Face에서 ${repository} 열기`;

export const LlamaCppBrowserHuggingFaceSearch__parameters = (): string => "매개변수 수";

export const LlamaCppBrowserHuggingFaceSearch__results_for = ({ query }: { query: string }): string => `“${query}” 검색 결과`;

export const LlamaCppBrowserHuggingFaceSearch__search = (): string => "검색";

export const LlamaCppBrowserHuggingFaceSearch__search_by_model_name_or_paste_a_url = (): string => "모델 이름으로 검색하거나 URL 붙여넣기";

export const LlamaCppBrowserHuggingFaceSearch__searching_models = (): string => "모델 검색 중…";

export const LlamaCppBrowserHuggingFaceSearch__select_a_repository_to_check_model_files = (): string => "저장소를 선택하면 모델 파일을 확인할 수 있습니다.";

export const LlamaCppBrowserHuggingFaceSearch__show_more = (): string => "더 보기";

export const LlamaCppBrowserHuggingFaceSearch__show_trending_models = (): string => "인기 모델 표시";

export const LlamaCppBrowserHuggingFaceSearch__task = (): string => "작업";

export const LlamaCppBrowserHuggingFaceSearch__updated = ({ time }: { time: string }): string => `${time} 업데이트`;

export const LlamaCppBrowserImportedModelRow__details = (): string => "세부정보";

export const LlamaCppBrowserImportedModelRow__file = (): string => "파일";

export const LlamaCppBrowserImportedModelRow__folder = (): string => "폴더";

export const LlamaCppBrowserImportedModelRow__model_id = (): string => '모델 ID';

export const LlamaCppBrowserImportedModelRow__remove_temporary_model = (): string => "임시 모델 등록 해제";

export const LlamaCppBrowserImportedModelRow__repository = (): string => "저장소";

export const LlamaCppBrowserImportedModelRow__temporary = (): string => "임시";

export const LlamaCppBrowserLocalFileRecovery__choose_the_added_model_from_the_model_list = (): string => 'After adding files or linking a folder, choose the model from the model list.';

export const LlamaCppBrowserLocalFileRecovery__could_not_open_local_model_files = (): string => 'Could not open the local model files.';

export const LlamaCppBrowserLocalFileRecovery__use_downloaded_gguf_files_or_link_a_model_folder = (): string => 'Load downloaded GGUF files or link a folder containing your models.';

export const LlamaCppBrowserLocalFileRecovery__use_local_model_files = (): string => 'Use local model files';

export const LlamaCppBrowserLocalFiles__copy_model_files_into_the_browser = (): string => "모델 파일을 브라우저에 복사";

export const LlamaCppBrowserLocalFiles__no_gguf_files = (): string => "추가할 수 있는 GGUF 파일을 찾지 못했습니다.";

export const LlamaCppBrowserLocalFiles__save_in_browser = (): string => "추가한 파일을 이 브라우저에 저장합니다.";

export const LlamaCppBrowserLocalFiles__start_now_and_save_in_background = (): string => "원본 파일로 사용을 시작하면서 이 브라우저에 사본을 만듭니다.";

export const LlamaCppBrowserLocalFiles__start_without_copying_and_save_later = (): string => "파일을 복사하지 않고 시작하고 나중에 브라우저에 저장할 수 있습니다.";

export const LlamaCppBrowserLocalFiles__use_until_page_closes = (): string => "이 페이지가 열려 있는 동안 추가한 파일을 사용할 수 있습니다.";

export const LlamaCppBrowserMemorySettings__applies_when_a_model_loads = (): string => '모델을 불러올 때 적용됩니다. 효과는 모델과 기기에 따라 달라집니다. 즉시 적용하려면 메모리에서 모델을 해제한 뒤 다시 불러오세요.';

export const LlamaCppBrowserMemorySettings__balanced = (): string => '균형';

export const LlamaCppBrowserMemorySettings__could_not_save_memory_preference = (): string => '모델 메모리 설정을 저장하지 못했습니다.';

export const LlamaCppBrowserMemorySettings__memory_saving = (): string => '메모리 절약';

export const LlamaCppBrowserMemorySettings__model_memory_preference = (): string => '모델 메모리 설정';

export const LlamaCppBrowserMemorySettings__speed_priority = (): string => '속도 우선';

export const LlamaCppBrowserModelAction__create_a_chat_close_settings_and_open_it = (): string => "채팅도 하나 만들고 설정을 닫은 뒤 해당 채팅으로 이동합니다.";

export const LlamaCppBrowserModelAction__create_chat_group = (): string => "채팅 그룹 만들기";

export const LlamaCppBrowserModelAction__model_actions = (): string => "모델 작업";

export const LlamaCppBrowserModelAction__set_this_model_as_the_global_default = (): string => "이 모델을 전역 기본 모델로 설정합니다.";

export const LlamaCppBrowserModelLaunchEntry__check_the_model_link = (): string => "모델 링크 확인";

export const LlamaCppBrowserModelLaunchEntry__enter_owner_model_or_a_model_page_url = (): string => "owner/model 또는 모델 페이지 URL 입력";

export const LlamaCppBrowserModelLaunchEntry__repository_or_hugging_face_model_url = (): string => "리포지토리 또는 Hugging Face 모델 URL";

export const LlamaCppBrowserModelLaunchPrivacy__browser_not_cloud_or_native_server = (): string => "네이티브 앱을 설치하거나 로컬 추론 서버를 설정할 필요가 없습니다.";

export const LlamaCppBrowserModelLaunchPrivacy__inference_in_this_browser = (): string => "클라우드가 아닌 이 브라우저 안에서 추론합니다.";

export const LlamaCppBrowserModelLaunchPrivacy__model_files_are_downloaded = (): string => "모델 파일은 이 기기의 브라우저 안에 저장됩니다. 다운로드할 때는 네트워크를 사용합니다.";

export const LlamaCppBrowserModelLaunchPrivacy__model_files_from_hugging_face = (): string => "Hugging Face에서 모델 파일 받기";

export const LlamaCppBrowserModelLaunchPrivacy__no_apps_or_servers = (): string => "별도 앱이나 서버 불필요";

export const LlamaCppBrowserModelLaunchPrivacy__runs_on_your_device = (): string => "내 기기에서, 브라우저 안에서 실행";

export const LlamaCppBrowserModelLaunchPrivacy__tools_and_other_connections = (): string => "이 설명은 이 모델의 추론에 관한 것입니다. 도구와 다른 모델 연결은 네트워크를 사용할 수 있습니다.";

export const LlamaCppBrowserModelLaunch__chat_settings_changed = (): string => "이 채팅의 설정이 변경되었습니다. 모델 링크로 덮어쓰지 않습니다.";

export const LlamaCppBrowserModelLaunch__checking_model = (): string => "모델 확인 중…";

export const LlamaCppBrowserModelLaunch__companion_needs_selection = (): string => "보조 파일을 선택해야 합니다. 설정에서 파일을 확인하세요.";

export const LlamaCppBrowserModelLaunch__could_not_prepare_model = (): string => "모델을 준비하지 못했습니다. 다시 시도하거나 설정에서 파일을 확인하세요.";

export const LlamaCppBrowserModelLaunch__global_defaults_not_saved = (): string => "채팅 그룹은 준비되었지만 전역 기본값을 저장하지 못했습니다.";

export const LlamaCppBrowserModelLaunch__initializing_runtime_and_context = ({ stage }: { stage: 'runtime' | 'model-files' | 'projector' | 'context' | 'context-retry' | 'context-check' | 'lookahead' | undefined }): string => {
  switch (stage) {
  case 'runtime': return "실행 환경 준비 중…";
  case 'model-files': return "모델 파일 여는 중…";
  case 'projector': return "보조 모델 불러오는 중…";
  case 'context': return "모델 컨텍스트 초기화 중…";
  case 'context-retry': return "컨텍스트 초기화 재시도 중…";
  case 'context-check': return "컨텍스트 캐시 확인 중…";
  case 'lookahead': return "다음 토큰을 미리 계산할 준비 중…";
  case undefined: return "실행 환경 및 모델 컨텍스트 초기화 중…";
  }
};

export const LlamaCppBrowserModelLaunch__loading_model = (): string => "모델 로드 중…";

export const LlamaCppBrowserModelLaunch__loading_model_weights = (): string => "모델 가중치를 읽는 중";

export const LlamaCppBrowserModelLaunch__model_link_could_not_be_opened = (): string => "모델 링크를 열지 못했습니다. 저장소와 변형을 확인한 후 다시 시도하세요.";

export const LlamaCppBrowserModelLaunch__model_not_ready = (): string => "링크의 모델이 준비되지 않았습니다. 전송 전에 파일을 다운로드하거나 복구하세요.";

export const LlamaCppBrowserModelLaunch__no_installation_or_environment_setup = (): string => "설치도 환경 설정도 필요 없어요.";

export const LlamaCppBrowserModelLaunch__quantization = (): string => "양자화";

export const LlamaCppBrowserModelLaunch__ready_when_you_are = (): string => "채팅할 준비가 되었습니다.";

export const LlamaCppBrowserModelLaunch__refresh_choices = (): string => "사용 가능한 변형 확인";

export const LlamaCppBrowserModelLaunch__retry = (): string => "다시 시도";

export const LlamaCppBrowserModelLaunch__runs_privately_in_your_browser = (): string => "브라우저 안에서 비공개로";

export const LlamaCppBrowserModelLaunch__unavailable_here = (): string => "이 환경에서는 실행할 수 없습니다. 설정에서 자세히 확인하세요.";

export const LlamaCppBrowserModelLaunch__variant_not_found = (): string => "요청한 변형이 없거나 명확하지 않습니다. 다른 모델을 선택하지 않았습니다.";

export const LlamaCppBrowserModelLibrary__could_not_create_or_open_chat_group = (): string => "채팅 그룹을 만들거나 열 수 없습니다. 다시 시도하세요.";

export const LlamaCppBrowserModelLibrary__dismiss_just_added_models = (): string => "방금 추가한 모델 표시 닫기";

export const LlamaCppBrowserModelLibrary__just_added_models = (): string => "방금 추가한 모델";

export const LlamaCppBrowserModelLibrary__search_models = (): string => '모델 검색';

export const LlamaCppBrowserModelParameterFilter__at_least = (): string => "이상";

export const LlamaCppBrowserModelParameterFilter__at_least_parameters = ({ count }: { count: string }): string => `${count}B 이상`;

export const LlamaCppBrowserModelParameterFilter__at_most = (): string => "이하";

export const LlamaCppBrowserModelParameterFilter__maximum_parameters_in_billions = (): string => "최대 매개변수 수(B)";

export const LlamaCppBrowserModelParameterFilter__minimum_parameters_in_billions = (): string => "최소 매개변수 수(B)";

export const LlamaCppBrowserModelParameterFilter__no_maximum = (): string => "상한 없음";

export const LlamaCppBrowserModelParameterFilter__no_minimum = (): string => "하한 없음";

export const LlamaCppBrowserModelParameterFilter__no_parameter_limit = (): string => "제한 없음";

export const LlamaCppBrowserModelParameterFilter__parameter_count_in_billions = (): string => "매개변수 수(B)";

export const LlamaCppBrowserModelParameterFilter__parameters_between = ({ minimum, maximum }: { minimum: string, maximum: string }): string => `${minimum}~${maximum}B`;

export const LlamaCppBrowserModelParameterFilter__up_to_parameters = ({ count }: { count: string }): string => `${count}B 이하`;

export const LlamaCppBrowserNgramTableSelect__ngram_table = (): string => 'n-gram 테이블';

export const LlamaCppBrowserQuantizationPicker__could_not_fetch_options = (): string => "옵션을 가져올 수 없습니다. 다시 시도하세요.";

export const LlamaCppBrowserQuantizationPicker__fetch_options = (): string => "옵션 가져오기";

export const LlamaCppBrowserQuantizationPicker__fetching_options = (): string => "옵션 가져오는 중…";

export const LlamaCppBrowserRepositoryLayout__confirm_folder_layout = (): string => "폴더 구조 확인";

export const LlamaCppBrowserRepositoryLayout__keep_models_and_companion_files_in_the_same_repository = (): string => "모델과 부속 파일은 같은 저장소 안에 있는 것만 조합합니다.";

export const LlamaCppBrowserRepositoryLayout__open_each_child_folder_as_a_repository = (): string => "하위 폴더별로 저장소 열기";

export const LlamaCppBrowserRepositoryLayout__open_repositories_inside_owner_folders = (): string => "소유자 폴더 안의 저장소별로 열기";

export const LlamaCppBrowserRepositoryLayout__open_this_folder_as_one_repository = (): string => "이 폴더를 하나의 저장소로 열기";

export const LlamaCppBrowserRepositoryPicker__back_to_search = (): string => "Back to search";

export const LlamaCppBrowserRepositoryPicker__back_to_suggestions = (): string => "추천으로 돌아가기";

export const LlamaCppBrowserRepositoryPicker__companion_files = (): string => "이미지 및 오디오용 보조 파일";

export const LlamaCppBrowserRepositoryPicker__could_not_check_repository = (): string => "Could not check the repository.";

export const LlamaCppBrowserRepositoryPicker__download_companion_files = (): string => "보조 파일도 다운로드";

export const LlamaCppBrowserRepositoryPicker__fetching_configuration = (): string => "모델 구성 가져오는 중…";

export const LlamaCppBrowserRepositoryPicker__saved = (): string => "Saved";

export const LlamaCppBrowserRepositoryPicker__this_model_will_be_saved_in_your_browser = (): string => "This model will be downloaded and saved in your browser.";

export const LlamaCppBrowserRepositoryPreview__not_estimated = (): string => '미산정';

export const LlamaCppBrowserRuntimeSettings__automatic_bf16_storage = (): string => 'Automatic';

export const LlamaCppBrowserRuntimeSettings__context_size_applies_to_all_chats = (): string => "다음 생성부터 모든 llama.cpp 채팅에 적용됩니다. 값이 클수록 메모리를 더 많이 사용합니다. 모델 또는 메모리 제한으로 실제 크기가 줄어들 수 있습니다.";

export const LlamaCppBrowserRuntimeSettings__context_size_tokens = (): string => "컨텍스트 크기(토큰)";

export const LlamaCppBrowserRuntimeSettings__could_not_save_context_size = (): string => "컨텍스트 크기를 저장하지 못했습니다. 다시 시도해 주세요.";

export const LlamaCppBrowserRuntimeSettings__could_not_save_vision_storage = (): string => 'Could not save image storage settings.';

export const LlamaCppBrowserRuntimeSettings__enter_a_whole_number_from_minimum_to_maximum = ({ minimum, maximum }: { minimum: number; maximum: number }): string => `${minimum}에서 ${maximum} 사이의 정수를 입력하세요.`;

export const LlamaCppBrowserRuntimeSettings__image_projector_bf16_storage = (): string => 'Image projector BF16 storage';

export const LlamaCppBrowserRuntimeSettings__legacy_expand = (): string => 'legacy-expand — existing storage path';

export const LlamaCppBrowserRuntimeSettings__reset_to_default = (): string => "기본값으로 재설정";

export const LlamaCppBrowserRuntimeSettings__retain_checked = (): string => 'retain-checked — request checked BF16 retention';

export const LlamaCppBrowserRuntimeSettings__save = (): string => "저장";

export const LlamaCppBrowserRuntimeSettings__vision_storage_applies_on_next_image_load = (): string => 'Applies when the image projector next loads. Automatic mode can retry once with legacy expansion after a BF16 retention refusal before weight allocation.';

export function LlamaCppBrowserRuntimeSettings__vision_storage_status({ capability, preference }: { capability: 'available' | 'absent' | 'incompatible' | undefined, preference: 'legacy-expand' | 'retain-checked' | undefined }): string {
  switch (capability) {
  case undefined: return 'Checking runtime storage support.';
  case 'incompatible': return 'This runtime storage API is incompatible. No other mode is used automatically.';
  case 'absent':
    switch (preference) {
    case undefined: return 'Automatic uses legacy expansion because this runtime has no retained-storage API.';
    case 'legacy-expand': return 'Selected: legacy-expand, using the existing runtime path.';
    case 'retain-checked': return 'retain-checked is selected but unavailable in this runtime. Choose legacy expansion or reset to default.';
    default: {
      const exhaustive: never = preference;
      throw new Error(String(exhaustive));
    }
    }
  case 'available':
    switch (preference) {
    case 'retain-checked': return 'Selected: retain-checked. BF16 retention is required on the next image load.';
    case 'legacy-expand': return 'Selected: legacy-expand. The existing storage path is requested on the next image load.';
    case undefined: return 'Automatic chooses a storage mode for the projector and runtime.';
    default: {
      const exhaustive: never = preference;
      throw new Error(String(exhaustive));
    }
    }
  default: {
    const exhaustive: never = capability;
    throw new Error(String(exhaustive));
  }
  }
}

export const LlamaCppBrowserSavedModelPicker__available_models = (): string => "Available models";

export const LlamaCppBrowserSavedModelPicker__could_not_read_models = (): string => "Could not read models.";

export const LlamaCppBrowserSavedModelPicker__filter_models = (): string => "Filter models";

export const LlamaCppBrowserSavedModelPicker__find_on_hugging_face = (): string => "Find on Hugging Face";

export const LlamaCppBrowserSavedModelPicker__no_saved_models_yet = (): string => "No saved models yet.";

export const LlamaCppBrowserSavedModelPicker__refresh = (): string => "Refresh";

export const LlamaCppBrowserSavedModelPicker__use_files = (): string => "Use files";

export const LlamaCppBrowserSuggestedModelRows__filter = (): string => "모델 제안 필터링";

export const LlamaCppBrowserSuggestedModelRows__placeholder = (): string => "모델 이름 또는 개발자";

export const LlamaCppMemoryPanel__active_history = (): string => "기존 런타임 — 측정 시점에 업데이트";

export const LlamaCppMemoryPanel__change_since_latest_load_started = (): string => "최근 로드 시작 이후 용량 변화";

export const LlamaCppMemoryPanel__ended_history = (): string => "종료됨 — 이전 측정값";

export const LlamaCppMemoryPanel__gpu_request_note = (): string => 'GPU API request totals for this runtime. These are not current memory usage, physical RAM, VRAM, completed transfers or successful allocations. Totals do not decrease when buffers are released. 4 MiB is only a request-size bucket, not a detected browser transfer mode.';

export const LlamaCppMemoryPanel__gpu_request_totals = ({ bufferBytes, bufferCount, writeBytes, writeCount, largestWrite, largeWrites }: { bufferBytes: string, bufferCount: number, writeBytes: string, writeCount: number, largestWrite: string, largeWrites: number }): string => `GPU cumulative requests: createBuffer ${bufferBytes} / ${bufferCount} calls; writeBuffer ${writeBytes} / ${writeCount} calls; largest write ${largestWrite}; writes ≥ 4 MiB: ${largeWrites}`;

export const LlamaCppMemoryPanel__gpu_requests_since_load_started = ({ bufferBytes, bufferCount, writeBytes, writeCount }: { bufferBytes: string, bufferCount: number, writeBytes: string, writeCount: number }): string => `Requests since latest load started: createBuffer ${bufferBytes} / ${bufferCount} calls; writeBuffer ${writeBytes} / ${writeCount} calls`;

export const LlamaCppMemoryPanel__last_sample = (): string => "마지막 측정값";

export const LlamaCppMemoryPanel__linear_memory_capacity = (): string => "Wasm 선형 메모리 용량";

export const LlamaCppMemoryPanel__llama_cpp_browser = (): string => "브라우저 내 llama.cpp";

export const LlamaCppMemoryPanel__no_samples = (): string => "아직 측정값이 없습니다. 모델을 로드하면 측정이 시작됩니다.";

export const LlamaCppMemoryPanel__observation_note = (): string => "패널을 닫아도 로드 및 추론 중에 측정합니다. 용량은 힙 사용량이나 물리 RAM·GPU 메모리 사용량이 아닙니다. 관측 최댓값이 실제 최고치를 놓칠 수 있습니다. 이 패널은 워커를 시작하지 않습니다.";

export const LlamaCppMemoryPanel__observed_maximum = (): string => "관측 최댓값";

export const LmParametersEditor__default = (): string => '기본값';

export const LmParametersEditor__empty_fields_use_parent_settings = (): string => "미지정 항목은 상위 설정 사용";

export const LmParametersEditor__empty_fields_use_provider_defaults = (): string => '빈 필드는 프로바이더 기본값을 사용합니다';

export const LmParametersEditor__invalid_json = (): string => '잘못된 JSON';

export const LmParametersEditor__lm_parameters = (): string => 'LM 매개변수';

export const LmParametersEditor__max_tokens = (): string => '최대 토큰 수';

export const LmParametersEditor__must_be_an_array_of_strings = (): string => '문자열 배열이어야 합니다';
