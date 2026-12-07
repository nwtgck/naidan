export const RecipeImportTab__paste_recipe_json_concatenated_json_objects_supported = (): string => '레시피 JSON 붙여넣기(연결된 JSON 객체 지원)';

export const RecipeImportTab__recipes = (): string => '레시피';

export const RecipeImportTab__system_prompt = ({ behavior }: { behavior: string }): string => (
  `시스템 프롬프트(${behavior})`
);

export const RecipeImportTab__use_default_model = (): string => '기본 모델 사용';

export const RelativeTime__days_ago = ({ days }: { days: number }): string => `${days}일 전`;

export const RelativeTime__hours_ago = ({ hours }: { hours: number }): string => `${hours}시간 전`;

export const RelativeTime__just_now = (): string => '방금';

export const RelativeTime__minutes_ago = ({ minutes }: { minutes: number }): string => `${minutes}분 전`;

export const RelativeTime__seconds_ago = ({ seconds }: { seconds: number }): string => `${seconds}초 전`;

export const RpcPeerProvision__available_from_peer = (): string => "상대가 제공하는 기능";

export const RpcPeerProvision__chat_inference = (): string => "채팅 추론";

export const RpcPeerProvision__checking_provided_functions = (): string => "제공 상태 확인 중…";

export const RpcPeerProvision__connect_to_check = (): string => "연결하면 상대가 제공하는 기능을 확인할 수 있습니다";

export const RpcPeerProvision__could_not_check = (): string => "제공 상태를 확인하지 못했습니다. 새로고침하여 다시 확인하세요.";

export const RpcPeerProvision__image_generation = (): string => "이미지 생성";

export const RpcPeerProvision__not_provided = (): string => "제공 안 함";

export const RpcPeerProvision__partially_provided = (): string => "일부 제공";

export const RpcPeerProvision__provided = (): string => "제공 중";

export const ScopedMountSettings__files = (): string => "파일";

export const ScopedMountSettings__folder_operation_failed = (): string => "폴더 작업에 실패했습니다";

export const ScopedMountSettings__folder_permissions = ({ path }: { path: string }): string => `${path} 권한`;

export const ScopedMountSettings__folder_unavailable = (): string => "이 폴더를 사용할 수 없습니다";

export const ScopedMountSettings__folders = (): string => "폴더";

export const ScopedMountSettings__inherited_folders = (): string => "상위 설정의 폴더";

export const ScopedMountSettings__overridden_here = (): string => "이 설정에 같은 경로가 있습니다";

export const ScopedMountSettings__read_and_write = (): string => "읽기 및 쓰기";

export const ScopedMountSettings__read_only = (): string => "읽기 전용";

export const ScopedMountSettings__remove = (): string => "해제";

export const ScopedMountSettings__remove_folder = ({ path }: { path: string }): string => `이 설정에서 ${path} 해제`;

export const ScopedMountSettings__remove_from_this_chat = (): string => "이 채팅의 개별 설정에서 폴더를 해제합니다. 폴더 등록과 파일은 삭제되지 않습니다. 상위 설정에서 상속한 폴더 설정은 변경되지 않습니다.";

export const ScopedMountSettings__remove_from_this_chat_group = (): string => "이 채팅 그룹의 개별 설정에서 폴더를 해제합니다. 폴더 등록과 파일은 삭제되지 않습니다. 상위 설정에서 상속한 폴더 설정은 변경되지 않습니다.";

export const ScopedMountSettings__removing_a_folder_does_not_delete_files = (): string => "여기서 해제해도 파일은 삭제되지 않습니다. 상위 설정의 폴더는 여기서 변경할 수 없습니다.";

export const SearchPreview__alt_branch = (): string => '다른 브랜치';

export const SearchPreview__conversation_match = (): string => '대화 일치';

export const SearchPreview__following_messages = (): string => '... 다음 메시지 ...';

export const SearchPreview__message_count = ({ count }: { count: number }): string => `${count}개 메시지`;

export const SearchPreview__previous_messages = (): string => '... 이전 메시지 ...';

export const SearchPreview__recent_history = (): string => '최근 기록';

export const SearchPreview__select_an_item_to_preview = (): string => '미리 볼 항목을 선택하세요';

export const ServerSetupGuide__download_the_installer_from_the_official_website = (): string => '공식 웹사이트에서 설치 프로그램을 다운로드하세요.';

export const ServerSetupGuide__download_the_latest_binary_or_build_from_source = (): string => 'llama.cpp 릴리스 페이지에서 최신 바이너리를 다운로드하거나 소스에서 빌드하세요.';

export const ServerSetupGuide__external = (): string => '외부';

export const ServerSetupGuide__install_using_homebrew = (): string => 'Homebrew로 설치:';

export const ServerSetupGuide__releases = (): string => '릴리스';

export const ServerSetupGuide__run_gemma_3n = (): string => 'Gemma 3n 실행:';

export const ServerSetupGuide__run_the_installation_script = (): string => '설치 스크립트 실행:';

export const ServerSetupGuide__start_server = (): string => '서버 시작:';

export const SettingsModal__about = (): string => '정보';

export const SettingsModal__connection = (): string => '연결';

export const SettingsModal__developer = (): string => '개발자';

export const SettingsModal__discard = (): string => '버리기';

export const SettingsModal__discard_unsaved_changes = (): string => '저장하지 않은 변경 사항을 버리시겠습니까?';

export const SettingsModal__discard_unsaved_connection_changes = (): string => '연결 설정에 저장하지 않은 변경 사항이 있습니다. 변경 사항을 버리시겠습니까?';

export const SettingsModal__failed_to_import_recipes = ({ errorMessage }: { errorMessage: string }): string => (
  `레시피를 가져오지 못했습니다: ${errorMessage}`
);

export const SettingsModal__files = (): string => '파일';

export const SettingsModal__folders = (): string => '폴더';

export const SettingsModal__keep_editing = (): string => '계속 편집';

export const SettingsModal__llama_cpp_browser = (): string => "브라우저 내 llama.cpp";

export const SettingsModal__provider_profiles = (): string => '프로바이더 프로필';

export const SettingsModal__recipes = (): string => '레시피';

export const SettingsModal__settings = (): string => '설정';

export const SettingsModal__storage = (): string => '저장소';

export const SettingsModal__successfully_imported_recipes_as_chat_groups = ({ recipeCount }: { recipeCount: number }): string => (
  `${recipeCount}개의 레시피를 채팅 그룹으로 가져왔습니다`
);

export const SettingsModal__tools = (): string => '도구';

export const SettingsModal__transformers_js = (): string => 'Transformers.js';

export const SettingsSourceBadge__chat_group = (): string => "채팅 그룹";

export const SettingsSourceBadge__follows_changes_to_source = ({ source }: { source: string | undefined }): string => `${source} 변경 사항 적용`;

export const SettingsSourceBadge__global = (): string => "전역";

export const SettingsSourceBadge__same_chat = (): string => "이 채팅과 동일";

export const SidebarDebugControls__debug_events = (): string => '디버그 이벤트';

export const SidebarDebugControls__file_explorer = (): string => '파일 탐색기';

export const SidebarDebugControls__more_actions = (): string => '추가 작업';

export const SidebarDebugControls__quick_access = (): string => '빠른 액세스';

export const SidebarDebugControls__recent_chats = (): string => '최근 채팅';

export const SidebarDebugControls__wesh_terminal = (): string => 'Wesh 터미널';

export const Sidebar__add_chat = (): string => '채팅 추가';

export const Sidebar__cancel = (): string => '취소';

export const Sidebar__close_sidebar = (): string => '사이드바 닫기';

export const Sidebar__create_chat_group = (): string => '채팅 그룹 만들기';

export const Sidebar__current_group = (): string => '현재 그룹';

export const Sidebar__default_model = (): string => '기본 모델';

export const Sidebar__delete_group = (): string => '그룹 삭제';

export const Sidebar__delete_group_question = (): string => '그룹을 삭제하시겠습니까?';

export const Sidebar__delete_group_warning = ({ groupName, chatCount }: { groupName: string; chatCount: number }): string => (
  `"${groupName}" 그룹을 삭제하시겠습니까? 그룹 안의 채팅 ${chatCount}개가 모두 영구적으로 삭제됩니다.`
);

export const Sidebar__ephemeral_session = (): string => '임시 세션';

export const Sidebar__failed_to_save_reasoning = (): string => "기본 추론 설정을 저장하지 못했습니다. 다시 시도하세요.";

export const Sidebar__find_models = (): string => "모델 찾기";

export const Sidebar__group_name = (): string => '그룹 이름...';

export const Sidebar__model_selection_is_unavailable_for_this_connection = (): string => '이 연결에서는 모델을 변경할 수 없습니다. 사고 설정은 변경할 수 있습니다.';

export const Sidebar__new_chat_in_group = ({ groupName }: { groupName: string }): string => (
  `${groupName}에서 새 채팅`
);

export const Sidebar__none = (): string => '없음';

export const Sidebar__open_sidebar = (): string => '사이드바 열기';

export const Sidebar__rename_group = (): string => '그룹 이름 변경';

export const Sidebar__search_cmd_k = (): string => '검색(Cmd+K)';

export const Sidebar__select_default_model = (): string => '기본 모델 선택';

export const Sidebar__settings = (): string => '설정';

export const Sidebar__show_less = (): string => '간략히 보기';

export const Sidebar__show_more = ({ count }: { count: number }): string => (
  `${count}개 더 보기`
);

export const SpeechControl__pause = (): string => '일시 정지';

export const SpeechControl__read_aloud = (): string => '소리 내어 읽기';

export const SpeechControl__restart = (): string => '다시 시작';

export const SpeechControl__resume = (): string => '계속';

export const SpeechControl__stop = (): string => '중지';

export const SpeechLanguageSelector__auto = (): string => '자동';

export const SpeechLanguageSelector__auto_detect = (): string => '자동 감지';

export const SpeechLanguageSelector__auto_detect_with_language = ({ language }: { language: string }): string => `자동 감지 (${language})`;

export const SpeechLanguageSelector__english = (): string => '영어';

export const SpeechLanguageSelector__language = (): string => '언어';

export const SpeechLanguageSelector__redetect_language = (): string => '언어 다시 감지';

export const StandaloneVerificationPage__checks_file_protocol_startup_routing_styles_lazy_chunks_systemjs_and_repeated_worker_creation_without_changing_chats_or_settings = (): string => '채팅이나 설정을 변경하지 않고 file 프로토콜 시작, 라우팅, 스타일, 지연 로드 청크, SystemJS 및 반복적인 Worker 생성을 확인합니다.';

export const StandaloneVerificationPage__copied_diagnostics_may_contain_local_file_paths_in_browser_provided_error_stacks_or_resource_timing_entries = (): string => '복사된 진단 정보에는 브라우저 제공 오류 스택 또는 리소스 타이밍 항목의 로컬 파일 경로가 포함될 수 있습니다.';

export const StandaloneVerificationPage__copy_json = (): string => 'JSON 복사';

export const StandaloneVerificationPage__failed_to_copy_verification_json = ({ errorMessage }: { errorMessage: string }): string => (
  `스탠드얼론 검증 JSON을 복사하지 못했습니다: ${errorMessage}`
);

export const StandaloneVerificationPage__run_standalone_verification = (): string => '스탠드얼론 검증 실행';

export const StandaloneVerificationPage__running = (): string => '실행 중…';

export const StandaloneVerificationPage__standalone_verification = (): string => '스탠드얼론 검증';

export const StandaloneVerificationPage__standalone_verification_json_copied = (): string => '스탠드얼론 검증 JSON 복사됨';

export const StandaloneVerificationPage__these_checks_require_a_standalone_build_opened_through_file = (): string => '이 검사는 file://로 연 스탠드얼론 빌드가 필요합니다.';

export const StandaloneVerificationPage__verification_failed_to_run = ({ errorMessage }: { errorMessage: string }): string => (
  `스탠드얼론 검증을 실행하지 못했습니다: ${errorMessage}`
);

export const StandaloneVerificationPage__verification_summary = ({ status, passed, failed }: { status: string; passed: number; failed: number }): string => (
  `${status} — ${passed}개 통과 / ${failed}개 실패`
);

export const StorageService__an_error_occurred_during_a_storage_operation = (): string => '저장 작업 중 오류가 발생했습니다.';

export const StorageTab__active = (): string => '활성';

export const StorageTab__active_storage_provider = (): string => '활성 저장소 프로바이더';

export const StorageTab__attachments_will_be_inaccessible = (): string => '첨부 파일에 접근할 수 없게 됩니다';

export const StorageTab__backup_and_restore = (): string => '백업 및 복원';

export const StorageTab__backup_restore_description = (): string => '전체 채팅 기록과 설정을 ZIP 파일로 백업하거나 이전 내보내기에서 복원합니다.';

export const StorageTab__best_effort = (): string => 'Best Effort';

export const StorageTab__browser_declined_persistence = (): string => '브라우저가 영구 저장소 요청을 거부했습니다. 사이트 사용량이 충분하지 않거나 브라우저 설정에서 허용하지 않는 경우 발생할 수 있습니다.';

export const StorageTab__checking = (): string => '확인 중...';

export const StorageTab__clear_all = (): string => '모두 지우기';

export const StorageTab__clear_all_conversation_history = (): string => '모든 대화 기록 지우기';

export const StorageTab__clear_conversation_history = (): string => '대화 기록 지우기';

export const StorageTab__clear_history = (): string => '기록 지우기';

export const StorageTab__clear_history_description = (): string => '모든 채팅과 채팅 그룹이 영구적으로 삭제됩니다. 설정과 프로바이더 프로필은 유지됩니다.';

export const StorageTab__confirm_storage_switch = (): string => '저장소 전환 확인';

export const StorageTab__confirm_switch_to_storage = ({ storageName }: { storageName: string }): string => (
  `저장소를 전환하시겠습니까? 대상: ${storageName}. 모든 데이터가 마이그레이션되고 애플리케이션이 다시 로드됩니다.`
);

export const StorageTab__copy_link = (): string => '링크 복사';

export const StorageTab__data_cleanup = (): string => '데이터 정리';

export const StorageTab__data_durability = (): string => '데이터 내구성';

export const StorageTab__delete_all_chats_warning = (): string => '모든 채팅과 채팅 그룹을 삭제하시겠습니까? 이 작업은 취소할 수 없습니다.';

export const StorageTab__enable = (): string => '활성화';

export const StorageTab__ephemeral = (): string => '임시 저장';

export const StorageTab__ephemeral_description = (): string => '메모리에만 저장합니다. 페이지를 다시 로드하거나 탭을 닫으면 모든 데이터가 사라지며 영구 데이터는 남지 않습니다.';

export const StorageTab__error = (): string => '오류';

export const StorageTab__exclude_attachments = (): string => '첨부 파일 제외';

export const StorageTab__exclude_chat_history = (): string => '채팅 기록 제외';

export const StorageTab__exclude_chats = (): string => '채팅 제외';

export const StorageTab__experimental = (): string => '실험적';

export const StorageTab__export_import = (): string => '내보내기 / 가져오기';

export const StorageTab__export_url_copied = (): string => '내보내기 URL을 클립보드에 복사했습니다.';

export const StorageTab__failed_to_enable_persistence = ({ errorMessage }: { errorMessage: string }): string => (
  `영구 저장소를 활성화하는 중 오류가 발생했습니다: ${errorMessage}`
);

export const StorageTab__failed_to_generate_export_url = ({ errorMessage }: { errorMessage: string }): string => (
  `내보내기 URL을 생성하지 못했습니다: ${errorMessage}`
);

export const StorageTab__failed_to_migrate_data = ({ errorMessage }: { errorMessage: string }): string => (
  `데이터 마이그레이션에 실패했습니다. ${errorMessage}`
);

export const StorageTab__generating = (): string => '생성 중...';

export const StorageTab__large_storage_link_warning = (): string => '참고: 저장 데이터가 너무 크면 링크를 복사하거나 열지 못할 수 있습니다.';

export const StorageTab__local_storage = (): string => 'Local Storage';

export const StorageTab__local_storage_description = (): string => '표준 브라우저 저장소에 로컬로 저장합니다. 용량은 5~10MB로 제한됩니다. 전송한 이미지는 영구 저장되지 않습니다.';

export const StorageTab__local_storage_loses_attachments = (): string => 'Local Storage는 영구 파일 저장을 지원하지 않으므로 전환 후 현재 첨부 파일에 접근할 수 없습니다. 계속하시겠습니까?';

export const StorageTab__manage_data = (): string => '데이터 관리';

export const StorageTab__migration_failed = (): string => '마이그레이션 실패';

export const StorageTab__not_supported = (): string => '지원되지 않음';

export const StorageTab__opfs_description = (): string => '브라우저의 대용량 파일 시스템에 로컬로 저장합니다. 대용량 데이터와 첨부 파일에 최적화되어 있습니다.';

export const StorageTab__origin_private_file_system = (): string => 'Origin Private File System (OPFS)';

export const StorageTab__persistence_denied = (): string => '영구 저장이 거부됨';

export const StorageTab__persistent_storage = (): string => '영구 저장소';

export const StorageTab__persistent_storage_description = (): string => '저장 공간이 부족할 때 브라우저가 채팅 기록과 설정을 자동으로 삭제하지 않도록 영구 저장소를 활성화합니다.';

export const StorageTab__persistent_storage_not_supported = (): string => '브라우저가 영구 저장소를 지원하지 않습니다.';

export const StorageTab__protected = (): string => '보호됨';

export const StorageTab__recommended = (): string => '권장';

export const StorageTab__share_url_description = (): string => '전체 채팅 기록을 Base64로 인코딩한 링크를 생성하여 클립보드에 복사합니다.';

export const StorageTab__share_via_url = (): string => 'URL로 공유';

export const StorageTab__storage_management = (): string => '저장소 관리';

export const StorageTab__storage_migration_description = (): string => '저장소를 전환하면 모든 채팅, 채팅 그룹 및 설정이 새 위치로 마이그레이션됩니다. 전환을 확인하면 자동으로 시작됩니다.';

export const StorageTab__switch_and_lose_attachments = (): string => '첨부 파일을 잃고 전환';

export const StorageTab__switch_and_migrate = (): string => '전환 및 마이그레이션';

export const StorageTab__understand = (): string => '확인';

export const StorageTab__unsupported = (): string => '지원되지 않음';

export const TemporaryModelFolders__help = (): string => "이 페이지의 텍스트 및 이미지 생성에서 공유하는 폴더입니다. 등록을 해제하면 양쪽 목록에서 폴더가 제거되지만 원본 파일과 브라우저에 저장된 사본은 유지됩니다.";

export const TemporaryModelFolders__title = (): string => "이 페이지에서 열어 둔 모델 폴더";

export const TemporaryModelFolders__unregister = (): string => "폴더 등록 해제";

export const TemporaryModelSaveNotice__available_after_page_reload = (): string => "저장하면 이 페이지를 새로고침한 후에도 모델을 사용할 수 있습니다.";

export const TemporaryModelSaveNotice__close_save_notice = (): string => "저장 안내 닫기";

export const TemporaryModelSaveNotice__could_not_save_model = (): string => "이 모델의 저장을 완료할 수 없습니다.";

export const TemporaryModelSaveNotice__finishing_model_settings = (): string => "모델 설정 마무리 중";

export const TemporaryModelSaveNotice__keep_chatting_while_saving = (): string => "계속 대화할 수 있습니다.";

export const TemporaryModelSaveNotice__model_storage = (): string => "모델 저장소";

export const TemporaryModelSaveNotice__save_in_browser = (): string => "브라우저에 저장";

export const TemporaryModelSaveNotice__save_this_model_in_your_browser = (): string => "이 모델을 브라우저에 저장할까요?";

export const TemporaryModelSaveNotice__saved_in_your_browser = (): string => "브라우저에 저장됨";

export const TemporaryModelSaveNotice__saved_model_available_after_page_reload = (): string => "저장한 모델은 이 페이지를 새로고침한 후에도 사용할 수 있습니다.";

export const TemporaryModelSaveNotice__saving_in_your_browser = (): string => "브라우저에 저장 중";

export const TemporaryModelSaveNotice__saving_to_browser = (): string => "브라우저에 저장 중";

export const TemporaryModelSaveNotice__use_until_page_reload = (): string => "이 페이지를 새로고침할 때까지 사용";

export const ThemeToggle__dark_mode = (): string => '다크 모드';

export const ThemeToggle__light_mode = (): string => '라이트 모드';

export const ThemeToggle__system_mode = (): string => '시스템 모드';

export const ToolCallDraftItem__generating_tool_call = (): string => '도구 호출 생성 중…';

export const ToolCallGroupItem__used_tools = ({ toolNames, remainingCount }: { toolNames: readonly string[]; remainingCount: number }): string => {
  const displayedNames = toolNames.join(', ');
  return remainingCount > 0 ? `${displayedNames} 및 ${remainingCount}개 도구를 더 사용함` : `${displayedNames} 사용함`;
};

export const ToolConfigHierarchySettings__access_global_knowledge = (): string => '전역 지식에 접근';

export const ToolConfigHierarchySettings__calculator = (): string => '계산기';
