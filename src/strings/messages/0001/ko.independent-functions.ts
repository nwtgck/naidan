export const SHARED__all_chats = (): string => '모든 채팅';

export const SHARED__assistant = (): string => '어시스턴트';

export const SHARED__browser_provided = (): string => '브라우저 제공';

export const SHARED__cancel = (): string => '취소';

export const SHARED__choose_which_chats_are_visible_to_the_shell = (): string => '셸에서 볼 수 있는 채팅을 선택합니다.';

export const SHARED__configure_browser_based_shell_access = (): string => '브라우저 내 셸 액세스를 구성합니다.';

export const SHARED__confirm = (): string => '확인';

export const SHARED__connection_failed_check_url_or_provider = (): string => '연결에 실패했습니다. URL 또는 프로바이더를 확인하세요.';

export const SHARED__current_chat = (): string => '현재 채팅';

export const SHARED__current_chat_plus_chat_group = (): string => '현재 채팅 + 채팅 그룹';

export const SHARED__download_portable_html_edition = (): string => "포터블 HTML 버전 다운로드";

export const SHARED__expose_chat_discovery_paths = (): string => '채팅 탐색 경로 노출';

export const SHARED__extract_the_zip_and_open_index_html_no_http_server_required = (): string => "ZIP 파일의 압축을 풀고 브라우저에서 index.html을 직접 열어 사용할 수 있습니다(file://). HTTP 서버가 필요하지 않습니다.";

export const SHARED__generated_image = (): string => '생성된 이미지';

export const SHARED__local_and_memory_storage_expose_wesh_as_read_only_without_tmp = (): string => '로컬 및 메모리 저장소에서는 Wesh가 읽기 전용으로 제공되며 /tmp는 사용할 수 없습니다.';

export const SHARED__model_folders_choose_folder_above_owner = (): string => 'Hugging Face 소유자 폴더들을 포함하는 상위 폴더를 선택하세요. 각 저장소의 파일 경로는 그대로 유지합니다.';

export const SHARED__model_folders_choose_one_parent_folder_not_a_file = (): string => "개별 파일이 아닌 소유자/저장소 폴더가 포함된 상위 폴더 하나를 선택하세요.";

export const SHARED__model_folders_folder_access = ({ access }: { access: 'readwrite' | 'read' | 'prompt' | 'missing' | 'error' | 'unsupported' }): string => ({
  readwrite: '읽기 및 쓰기 가능',
  read: '쓰기 권한 필요',
  prompt: '권한 필요',
  missing: '폴더를 다시 선택하세요',
  error: '폴더에 접근할 수 없음',
  unsupported: '이 브라우저 또는 빌드에서 사용할 수 없음',
})[access];

export const SHARED__model_folders_linked_folders_unavailable = (): string => 'Linking folders on your device is not available in this environment.';

export const SHARED__model_folders_reconnect = (): string => '다시 연결';

export const SHARED__model_folders_unlink = (): string => '연결 해제';

export const SHARED__model_folders_unlink_keeps_files = (): string => '연결을 해제해도 폴더의 파일은 삭제되지 않습니다.';

export const SHARED__model_folders_use_models_directly_from_your_device = (): string => 'Use model files directly from a folder on your device. No copy is stored in the browser, saving browser storage space.';

export const SHARED__model_folders_use_the_folder_button_to_link_this_folder = (): string => "폴더 선택 버튼으로 연결하세요. 지속적으로 접근할 수 있는 디렉터리 참조가 필요합니다.";

export const SHARED__model_import_how_to_use_files = (): string => "모델 파일 사용 방법";

export const SHARED__model_import_link_folder = (): string => '폴더 연결';

export const SHARED__model_import_save_for_after_reload = (): string => "브라우저에 복사본을 저장합니다. 새로고침 후에도 사용할 수 있습니다.";

export const SHARED__model_import_save_in_browser = (): string => "브라우저에 저장";

export const SHARED__model_import_temporary_until_reload = (): string => "복사본을 저장하지 않고 파일을 사용합니다. 이 페이지를 새로고침하거나 닫을 때까지 사용할 수 있습니다.";

export const SHARED__model_import_unavailable = (): string => 'Unavailable';

export const SHARED__model_import_use_temporarily = (): string => "임시로 사용";

export const SHARED__mount = (): string => '마운트';

export const SHARED__no_models_found_at_this_endpoint = (): string => '이 엔드포인트에서 모델을 찾을 수 없습니다.';

export const SHARED__portable_html_edition = (): string => "포터블 HTML 버전";

export const SHARED__run_in_your_browser = (): string => "브라우저 안에서 실행";

export const SHARED__unsupported_experimental_endpoint = (): string => '지원되지 않는 실험적 엔드포인트';

export const SHARED__use_model_in_this_chat = (): string => "Use in this chat";

export const SHARED__uses_a_language_model_provided_and_managed_by_the_browser = (): string => '브라우저에서 제공하고 관리하는 언어 모델을 사용합니다.';

export const SHARED__visibility = (): string => '표시 범위';

export const SHARED__writable_tmp_is_available_with_opfs_storage = (): string => 'OPFS 저장소에서는 쓰기 가능한 /tmp를 사용할 수 있습니다.';

export const AboutPortableEditionHelp__how_to_use_the_portable_html_edition = (): string => '포터블 HTML 버전 사용 방법';

export const AboutTab__about_naidan = (): string => 'Naidan 정보';

export const AboutTab__built_with_open_source_software = (): string => 'Naidan은 훌륭한 오픈 소스 소프트웨어로 만들어졌습니다. 커뮤니티의 기여에 감사드립니다.';

export const AboutTab__documentation = (): string => '문서';

export const AboutTab__download_zip = (): string => 'ZIP 다운로드';

export const AboutTab__github_repository = (): string => 'GitHub 저장소';

export const AboutTab__learn_how_to_use_naidan = (): string => 'Naidan 사용 방법을 확인하세요.';

export const AboutTab__loading_licenses = (): string => '라이선스 불러오는 중...';

export const AboutTab__open_source_licenses = (): string => '오픈 소스 라이선스';

export const AboutTab__privacy_focused_local_lm_interface = (): string => '로컬 사용을 위한 개인정보 보호 중심의 LLM 인터페이스로, 이동식 디렉터리에서 직접 실행되도록 설계되었습니다.';

export const AboutTab__unknown_package = (): string => '알 수 없는 패키지';

export const AboutTab__version = ({ version }: { version: string }): string => (
  `버전 ${version}`
);

export const AboutTab__view_license_text = (): string => '라이선스 텍스트 보기';

export const AboutTab__view_source_code = (): string => '소스 코드 보기';

export const AppCommandRuntime__could_not_create_chat = (): string => "채팅을 만들 수 없습니다.";

export const AppCommandRuntime__retry = (): string => "다시 시도";

export const AppEntrySurface__could_not_open_local_model = (): string => "이 로컬 모델을 열 수 없습니다. 선택한 GGUF 파일을 확인하고 다시 시도하세요.";

export const AppEntrySurface__drop_gguf_files_or_model_folders = (): string => "GGUF 파일이나 모델 폴더를 여기에 놓으세요";

export const AppSidebar__back_to_chats = (): string => "채팅으로 돌아가기";

export const AppSidebar__could_not_load_sidebar = (): string => "사이드바를 불러오지 못했습니다.";

export const AppSidebar__model_preview = (): string => "모델 미리보기";

export const AppSidebar__preparing_sidebar = (): string => "준비 중…";

export const AppSidebar__retry = (): string => "다시 시도";

export const AssistantProcessSequence__and_more = ({ count }: { count: number }): string => `외 ${count}개`;

export const AssistantProcessSequence__less = (): string => '접기';

export const AssistantProcessSequence__process_details = (): string => '처리 세부 정보';

export const AssistantProcessSequence__show = (): string => '표시';

export const AssistantProcessSequence__thinking_steps = ({ count }: { count: number }): string => `사고 단계 ${count}개`;

export const AssistantProcessSequence__tool_executions = ({ count }: { count: number }): string => `도구 실행 ${count}회`;

export const AssistantProcessSequence__used_tools = ({ toolNames }: { toolNames: string }): string => `${toolNames} 사용`;

export const AssistantWaitingIndicator__waiting_for_response = (): string => '응답을 기다리는 중...';

export const AudioTranscriptionModelSelector__compatibility_unconfirmed = (): string => "호환성 미확인";

export const AudioTranscriptionModelSelector__could_not_get_quantizations = (): string => "양자화 목록을 가져올 수 없습니다.";

export const AudioTranscriptionModelSelector__for_transcription = (): string => "받아쓰기용";

export const AudioTranscriptionModelSelector__model_groups = (): string => "모델 그룹";

export const AudioTranscriptionModelSelector__models_to_download = (): string => "다운로드할 모델";

export const AudioTranscriptionModelSelector__more_matching_models = ({ count }: { count: number }): string => `기타 저장된 모델(${count}개)`;

export const AudioTranscriptionModelSelector__no_gguf_choices = (): string => "선택할 수 있는 GGUF 파일이 없습니다.";

export const AudioTranscriptionModelSelector__no_saved_models = (): string => "저장된 모델이 없습니다";

export const AudioTranscriptionModelSelector__other_saved_models = (): string => "기타 저장된 모델";

export const AudioTranscriptionModelSelector__supports_transcription = (): string => "받아쓰기 지원";

export const AudioTranscriptionModelSources__checking_repository = (): string => "저장소 확인 중…";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__choose_a_file = (): string => "Choose a file";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__could_not_check_repository = (): string => "Could not check the repository. Try again.";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__could_not_prepare_model = (): string => "Could not prepare the model. Choose a complete speech recognition GGUF or try again.";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__model_file = (): string => "Model file";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__no_single_file_models = (): string => "No complete single-file GGUF models were found in this repository.";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__preparing_model = (): string => "Preparing model…";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__select_model = (): string => "Select model";

// TODO: Translate this message into Korean.
export const AudioTranscriptionSidebar__transcribe_a_file = (): string => 'Transcribe a file';

// TODO: Translate this message into Korean.
export const AudioTranscriptionSidebar__voice_input = (): string => 'Voice input';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__about_automatic_copy = (): string => 'About automatic copy';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__audio_language = (): string => 'Audio language';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__audio_source = (): string => 'Audio source';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__automatic_copy = (): string => 'Automatic copy';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__automatic_detection = (): string => 'Automatic detection';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__automatically_copy_recognized_text = (): string => 'Automatically copies recognized text to the clipboard so you can paste it into other apps. Your browser or the focused window may limit automatic copying.';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__cancel = (): string => "Cancel";

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__change_file = (): string => 'Change file';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__characters = ({ count }: { count: number }): string => `${count.toLocaleString('en')} ${count === 1 ? 'character' : 'characters'}`;

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__choose_audio_or_video_file = (): string => 'Choose an audio or video file';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__choose_file = (): string => 'Choose a file';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__clear_text = (): string => "Clear text";

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__copied = (): string => 'Copied';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__copy = (): string => 'Copy';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__could_not_auto_copy = (): string => "Could not copy automatically. You can use the Copy button.";

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__could_not_copy_select_the_text = (): string => 'Could not copy the text. Select it and copy it manually.';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__could_not_open_floating_window = (): string => "Could not open the floating window.";

export const AudioTranscriptionWorkspace__could_not_save_the_transcript = (): string => '텍스트 변환 결과를 저장할 수 없습니다.';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__drop_audio_or_video_file = (): string => 'Drop an audio or video file';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__edit_transcribed_text = (): string => 'Edit transcribed text';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__end_voice_input = (): string => 'End voice input';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__english = (): string => 'English';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__file = (): string => 'File';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__finishing_input = (): string => "Processing input…";

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__floating_window_unavailable = (): string => "The floating window is unavailable in this browser.";

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__full_transcription_copied = ({ count }: { count: number }): string => `${count.toLocaleString('en')} ${count === 1 ? 'character' : 'characters'} copied in full`;

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__full_transcription_not_copied = ({ count }: { count: number }): string => `${count.toLocaleString('en')} ${count === 1 ? 'character' : 'characters'} · full text not copied`;

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__input_stopped_backpressure = (): string => "Voice input stopped because there was too much audio waiting to be processed.";

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__input_stopped_text_limit = (): string => "Voice input stopped because the text limit was reached.";

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__japanese = (): string => 'Japanese';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__load_local_model_automatically = (): string => "Load the saved model automatically";

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__microphone = (): string => 'Microphone';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__microphone_input_active = (): string => "Microphone active";

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__microphone_segment_max_seconds = (): string => "Max. microphone segment (seconds)";

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__open_floating_window = (): string => "Open floating window";

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__or = (): string => 'or';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__partial_transcription = (): string => "Transcription in progress";

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__pause = (): string => 'Pause';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__pause_voice_input = (): string => 'Pause voice input';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__preparing_model = (): string => "Preparing model…";

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__remove_file = (): string => 'Remove file';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__resume = (): string => 'Resume';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__resume_voice_input = (): string => 'Resume voice input';

export const AudioTranscriptionWorkspace__save_as_text_file = (): string => '텍스트 파일로 저장';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__start_voice_input = (): string => 'Start voice input';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__tap_to_resume_auto_copy = (): string => "Click or tap to retry auto-copy.";

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__text = (): string => 'Text';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__transcribe = (): string => 'Transcribe';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__transcribed_text = (): string => 'Transcribed text';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__transcription_result = (): string => 'Transcription result';

// TODO: Translate this message into Korean.
export const AudioTranscriptionWorkspace__use_audio_from_video = (): string => 'Use audio from the video';

export const BrowserConnectionSelection__api_key = (): string => 'API 키';

export const BrowserConnectionSelection__api_url = (): string => 'API URL';

export const BrowserConnectionSelection__available_in_this_browser = (): string => '이 브라우저에서 사용할 수 있습니다';

export const BrowserConnectionSelection__browser_managed_models = (): string => '브라우저가 관리하는 모델';

export const BrowserConnectionSelection__browser_provided_model = (): string => '브라우저 제공 모델';

export const BrowserConnectionSelection__checking_browser_model = (): string => '이 브라우저에서 사용할 수 있는지 확인하고 있습니다';

export const BrowserConnectionSelection__choose_model = (): string => '모델 선택';

export const BrowserConnectionSelection__configure_api_key = (): string => 'API 키 설정';

export const BrowserConnectionSelection__configured = (): string => '설정됨';

export const BrowserConnectionSelection__connect_to_ai_outside_the_browser_or_browser_provided_models = (): string => "웹 브라우저 외부 AI나 브라우저 제공 모델에 연결할 수 있습니다.";

export const BrowserConnectionSelection__connection = (): string => '연결 대상';

export const BrowserConnectionSelection__could_not_check_browser_model = (): string => '브라우저 제공 모델을 확인하지 못했습니다. 다시 시도해 주세요.';

export const BrowserConnectionSelection__could_not_fetch_models = (): string => '모델 목록을 가져오지 못했습니다. URL과 인증 설정을 확인하고 다시 시도해 주세요.';

export const BrowserConnectionSelection__could_not_prepare_browser_model = (): string => '브라우저 제공 모델을 준비하지 못했습니다. 다시 시도해 주세요.';

export const BrowserConnectionSelection__could_not_save_connection = (): string => '연결 대상을 저장하지 못했습니다. 입력 내용은 유지됩니다. 다시 시도해 주세요.';

export const BrowserConnectionSelection__enter_api_key = (): string => 'API 키 입력';

export const BrowserConnectionSelection__fetch_models = (): string => '모델 목록 가져오기';

export const BrowserConnectionSelection__first_preparation_required = (): string => '처음 사용할 때 준비가 필요합니다';

export const BrowserConnectionSelection__header_name_example = (): string => 'Authorization, X-API-Key 등';

export const BrowserConnectionSelection__hide_api_key = (): string => 'API 키 숨기기';

export const BrowserConnectionSelection__http_headers_optional = (): string => 'HTTP 헤더 (선택 사항)';

export const BrowserConnectionSelection__invalid_api_url = (): string => '유효한 HTTP 또는 HTTPS URL을 입력해 주세요.';

export const BrowserConnectionSelection__localhost_models_are_fetched_automatically = (): string => 'localhost URL에서만 모델 목록을 자동으로 가져옵니다.';

export const BrowserConnectionSelection__model = (): string => '모델';

export const BrowserConnectionSelection__model_selection = (): string => '모델 선택';

export const BrowserConnectionSelection__model_type_depends_on_browser = (): string => '모델 종류와 준비 방법은 브라우저에 따라 다릅니다.';

export const BrowserConnectionSelection__models_on_your_device_or_server = (): string => '기기 또는 서버에서 실행하는 모델';

export const BrowserConnectionSelection__no_models_returned = (): string => '모델을 찾지 못했습니다. 연결 대상을 확인하고 다시 시도해 주세요.';

export const BrowserConnectionSelection__ollama_url = (): string => 'Ollama URL';

export const BrowserConnectionSelection__openai_and_other_api_services = (): string => 'OpenAI 및 기타 API 서비스';

export const BrowserConnectionSelection__openai_compatible_api = (): string => 'OpenAI 호환 API';

export const BrowserConnectionSelection__optional = (): string => '(선택 사항)';

export const BrowserConnectionSelection__retry_check = (): string => '다시 확인';

export const BrowserConnectionSelection__run_on_your_device = (): string => '기기에서 실행';

export const BrowserConnectionSelection__show_api_key = (): string => 'API 키 표시';

export const BrowserConnectionSelection__unavailable_in_this_environment = (): string => '이 환경에서는 사용할 수 없습니다';

export const BrowserConnectionSelection__use_browser_managed_model = (): string => '브라우저가 제공하고 관리하는 모델을 이 기기에서 사용합니다.';

export const BrowserConnectionSelection__use_openai_ollama_and_more = (): string => 'OpenAI, Ollama 등 사용';

export const BrowserConnectionSelection__use_this_connection = (): string => '이 연결 사용';

export const BrowserInferenceWorkerSettings__could_not_save_inference_settings = (): string => '추론 설정을 저장할 수 없습니다.';

export const BrowserInferenceWorkerSettings__could_not_start_sharing_across_tabs = (): string => '탭 간 공유를 시작할 수 없습니다.';

export const BrowserInferenceWorkerSettings__currently_using_inference_mode = ({ engine, mode }: { engine: string, mode: string }): string => `${engine}은(는) 현재 ‘${mode}’를 사용합니다.`;

export const BrowserInferenceWorkerSettings__dedicatedworker_and_sharedworker = (): string => '탭별로 실행은 DedicatedWorker를 사용합니다. 탭 간에 공유는 SharedWorker를 사용합니다.';

export const BrowserInferenceWorkerSettings__default_model_limit = ({ count }: { count: number }): string => `기본값(${count})`;

export const BrowserInferenceWorkerSettings__how_browser_inference_runs = (): string => '브라우저 내 추론 실행 방식';

export const BrowserInferenceWorkerSettings__how_to_use_llama_cpp_models = (): string => 'llama.cpp 모델 사용 방식';

export const BrowserInferenceWorkerSettings__inference_settings_differ_by_engine = (): string => '엔진마다 추론 실행 방식이 다릅니다.';

export const BrowserInferenceWorkerSettings__keep_loaded_models_or_use_them_together = (): string => '모델을 전환해 사용하면 메모리가 허용하는 한 로드된 모델을 재사용하고 요청을 하나씩 처리합니다. 서로 다른 모델을 동시에 사용하면 메모리 사용량이 늘어날 수 있습니다.';

export const BrowserInferenceWorkerSettings__maximum_models_in_one_worker = (): string => "워커당 모델 수 상한";

export const BrowserInferenceWorkerSettings__model_limit_applies_when_models_use_one_worker = (): string => "워커에 새 모델을 불러올 공간이 부족하면 마지막으로 사용한 지 가장 오래된 모델을 해제합니다.";

export const BrowserInferenceWorkerSettings__no_model_limit = (): string => "제한 없음";

export const BrowserInferenceWorkerSettings__preset_applies_to_engines_that_can_share = (): string => '일괄 설정은 탭 간에 모델을 공유할 수 있는 엔진에만 적용됩니다.';

export const BrowserInferenceWorkerSettings__reuse_loaded_models_across_tabs = (): string => '탭 간에 공유하면 같은 빌드의 Naidan 탭에서 로드된 모델을 재사용해 메모리 사용량을 줄일 수 있습니다. 변경 사항은 진행 중인 작업이 끝난 뒤 적용됩니다.';

export const BrowserInferenceWorkerSettings__run_in_each_tab = (): string => '탭별로 실행';

export const BrowserInferenceWorkerSettings__share_across_tabs = (): string => '탭 간에 공유';

export const BrowserInferenceWorkerSettings__switch_between_models = (): string => '모델을 전환해 사용';

export const BrowserInferenceWorkerSettings__tab_sharing_unavailable = (): string => '이 환경에서는 탭 간에 공유할 수 없습니다.';

export const BrowserInferenceWorkerSettings__tab_sharing_unavailable_in_standalone = (): string => '독립 실행형 버전에서는 탭 간에 공유할 수 없습니다.';
