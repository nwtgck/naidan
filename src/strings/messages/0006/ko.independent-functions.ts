export const FeatureFlagsSettings__move_chat_on_send = (): string => '전송 후 채팅 이동';

export const FeatureFlagsSettings__moves_active_chat_after_send = (): string => '메시지를 보낸 후 활성 채팅을 이동합니다.';

export const FeatureFlagsSettings__saves_tool_settings = (): string => '전역, 채팅 그룹 및 채팅 도구 설정을 저장합니다.';

export const FeatureFlagsSettings__shell_disabled_details = (): string => '이 브라우저 프로필에서 비활성화되어 있습니다. 활성화하면 채팅 도구 메뉴에 브라우저 내 셸이 다시 표시됩니다.';

export const FeatureFlagsSettings__shell_enabled_details = (): string => '이 브라우저 프로필에서 기본적으로 활성화되어 있습니다. 채팅 도구 메뉴에서 브라우저 내 셸을 숨기려면 비활성화하세요.';

export const FeatureFlagsSettings__shell_in_browser = (): string => '브라우저 내 셸';

export const FeatureFlagsSettings__shows_folders_tab = (): string => '설정에 폴더 탭을 표시합니다.';

export const FeatureFlagsSettings__shows_generation_speed_in_chat = (): string => "채팅 메시지 옆에 생성 속도를 표시합니다.";

export const FeatureFlagsSettings__shows_shell_in_chat_tools = (): string => '채팅 도구 메뉴에 브라우저 내 셸을 표시합니다.';

export const FeatureFlagsSettings__tool_config_persistence = (): string => '도구 구성 영구 저장';

export const FeatureFlagsSettings__tool_persistence_disabled_details = (): string => '저장된 설정은 계속 적용됩니다. 전역 및 채팅 그룹 설정은 읽기 전용이며 새 채팅 변경 사항은 현재 브라우저 세션 동안만 유지됩니다.';

export const FeatureFlagsSettings__tool_persistence_enabled_details = (): string => '전역, 채팅 그룹 및 채팅 재정의가 영구 저장됩니다. 저장된 설정은 유지하면서 새 채팅 변경 사항을 런타임에만 적용하려면 비활성화하세요.';

export const FeatureFlagsSettings__use_fake_lm_endpoint = ({ endpointUrl }: { endpointUrl: string }): string => (
  `OpenAI 호환 또는 Ollama 엔드포인트로 다음 URL을 사용합니다: ${endpointUrl}`
);

export const FeatureFlagsSettings__uses_bundled_fake_lm = (): string => '번들된 Fake LM을 엔드포인트 테스트에 사용합니다.';

export const FeatureFlagsSettings__view_token_counts_and_measurement_intervals = (): string => "출력 토큰 수와 측정 구간도 확인할 수 있습니다. 측정값은 새로고침할 때까지 유지됩니다.";

export const FileExplorerBinaryPreview__byte_offset = (): string => "바이트 위치";

export const FileExplorerBinaryPreview__byte_range = ({ start, end }: { start: number, end: number }): string => `${start.toLocaleString("ko")}~${end.toLocaleString("ko")} 바이트`;

export const FileExplorerBinaryPreview__file_changed = (): string => "파일이 변경되었습니다. 바이트를 더 보려면 파일을 다시 여세요.";

export const FileExplorerBinaryPreview__first_bytes = ({ count }: { count: number }): string => `처음 ${count.toLocaleString('ko')}바이트를 표시합니다`;

export const FileExplorerBinaryPreview__go_to_offset = (): string => "이동";

export const FileExplorerBinaryPreview__show_as_text = (): string => '텍스트로 보기';

export const FileExplorerBinaryPreview__show_more = (): string => "더 보기";

export const FileExplorerDelimitedView__could_not_display_as_a_table = (): string => '표로 표시할 수 없습니다.';

export const FileExplorerDelimitedView__no_complete_rows_to_display = (): string => '표시할 수 있는 완전한 행이 없습니다.';

export const FileExplorerDelimitedView__row_column = ({ row, column }: { row: number; column: number }): string => `${row}행 ${column}열`;

export const FileExplorerDelimitedView__save_table_changes = (): string => '표 변경사항 저장';

export const FileExplorerDelimitedView__show_more_rows = (): string => '행 더 보기';

export const FileExplorerDelimitedView__showing_part_of_the_file = (): string => '파일의 일부를 표시하고 있습니다.';

export const FileExplorerFileContent__save_as_utf8 = (): string => '원본 파일을 유지하려면 UTF-8 사본으로 저장하세요.';

export const FileExplorerFileContent__use_one_of_these_file_extensions = ({ extensions }: { extensions: string }): string => (
  `다음 파일 확장자 중 하나를 사용하세요(${extensions}).`
);

export const FileExplorerFileView__resize_tree = (): string => '폴더 트리 너비 조절';

export const FileExplorerImageView__could_not_load_image = (): string => '이미지를 불러올 수 없습니다.';

export const FileExplorerImageView__edit_image = (): string => '이미지 편집';

export const FileExplorerImageView__fit_image = (): string => '이미지 맞춤';

export const FileExplorerImageView__zoom_in = (): string => '확대';

export const FileExplorerImageView__zoom_out = (): string => '축소';

export const FileExplorerModelView__architecture = (): string => '아키텍처';

export const FileExplorerModelView__copied = (): string => '복사됨';

export const FileExplorerModelView__copy_value = (): string => '값 복사';

export const FileExplorerModelView__edit_value = (): string => '값 수정';

export const FileExplorerModelView__failed_to_copy_value = (): string => '값을 복사할 수 없습니다';

export const FileExplorerModelView__failed_to_prepare_metadata_changes = (): string => '메타데이터 변경을 준비할 수 없습니다';

export const FileExplorerModelView__failed_to_read_metadata_value = (): string => '메타데이터 값을 읽을 수 없습니다';

export const FileExplorerModelView__failed_to_read_model = (): string => '모델 세부정보를 읽을 수 없습니다';

export const FileExplorerModelView__file_offset = (): string => '파일 오프셋';

export const FileExplorerModelView__gguf_version = (): string => 'GGUF 버전';

export const FileExplorerModelView__metadata = (): string => '메타데이터';

export const FileExplorerModelView__next_page = (): string => '다음 페이지';

export const FileExplorerModelView__original_shape = (): string => '원래 형상';

export const FileExplorerModelView__original_value = (): string => '원래 값';

export const FileExplorerModelView__overview = (): string => '개요';

export const FileExplorerModelView__previous_page = (): string => '이전 페이지';

export const FileExplorerModelView__review_and_save = (): string => '검토 후 저장';

export const FileExplorerModelView__shard = (): string => '샤드';

export const FileExplorerModelView__tensor_shape = (): string => '형상';

export const FileExplorerModelView__tensors = (): string => '텐서';

export const FileExplorerModelView__tokenizer = (): string => '토크나이저';

export const FileExplorerModelView__value = (): string => '값';

export const FileExplorerModelView__value_is_not_set = (): string => '설정된 값이 없습니다';

export const FileExplorerNewFileDialog__an_empty_file_with_this_name_exists = (): string => '이 폴더에 같은 이름의 빈 파일이 있습니다. 다른 이름으로 다시 시도하세요.';

export const FileExplorerNewFileDialog__paste_one_file_at_a_time = (): string => '파일은 한 번에 하나씩 붙여넣으세요.';

export const FileExplorerNewFileDialog__paste_text_or_a_file = (): string => '여기에 텍스트나 파일 붙여넣기';

export const FileExplorerNewFileDialog__remove_attachment = (): string => '첨부 파일 삭제';

export const FileExplorerPatchView__change = (): string => '변경 내용';

export const FileExplorerPatchView__new_line = (): string => '변경 후 줄';

export const FileExplorerPatchView__no_newline_at_end_of_file = (): string => '파일 끝에 줄 바꿈이 없습니다';

export const FileExplorerPatchView__old_line = (): string => '변경 전 줄';

export const FileExplorerPatchView__showing_source = (): string => '패치 원문을 표시하는 중';

export const FileExplorerPreviewPanel__resize_preview = (): string => '미리보기 너비 조절';

export const FileExplorerPreviewPanel__showing_the_beginning_of_this_file = (): string => "파일의 처음 부분을 표시하고 있습니다.";

export const FileExplorerTextWrapButton__wrap_text = (): string => '자동 줄 바꿈';

export const GenerationSpeed__always_show_token_count_and_interval = (): string => "출력 토큰 수와 측정 구간 항상 표시";

export const GenerationSpeed__could_not_save_display_settings = (): string => "표시 설정을 저장하지 못했습니다. 다시 시도해 주세요.";

export const GenerationSpeed__enable_again_in_developer_settings = (): string => "설정 > 개발자 > 실험적 기능에서 다시 표시할 수 있습니다.";

export const GenerationSpeed__generation_details = (): string => "생성 정보";

export const GenerationSpeed__generation_number = ({ n }: { n: number }): string => `${n}번째 생성`;

export const GenerationSpeed__input_tokens = (): string => "입력 토큰 수";

export const GenerationSpeed__llama_cpp_server_timings = (): string => "llama.cpp server 생성 중 측정";

export const GenerationSpeed__llama_cpp_server_timings_help = (): string => "생성 속도 표시가 켜져 있을 때 다음 응답부터 적용되는 전역 설정입니다. 자동 감지는 /props를 확인하며, 확인할 수 없으면 기존 측정 방식을 사용합니다.";

export const GenerationSpeed__llama_cpp_server_timings_mode = ({ mode }: { mode: 'auto' | 'enabled' | 'disabled' }): string => {
  switch (mode) {
  case 'auto': return "자동 감지";
  case 'enabled': return "항상 요청";
  case 'disabled': return "요청하지 않음";
  default: {
    const exhaustive: never = mode;
    throw new Error(`Unhandled timings mode: ${exhaustive}`);
  }
  }
};

export const GenerationSpeed__llama_cpp_server_timings_warning = (): string => "항상 요청은 채팅에 사용하는 모든 OpenAI 호환 연결에 timings_per_token을 보냅니다. 지원하지 않는 서버는 생성을 거부할 수 있습니다.";

export const GenerationSpeed__measured_interval = ({ value }: { value: string }): string => `측정 ${value}초`;

export const GenerationSpeed__measured_units = ({ unit }: { unit: 'tokens' | 'characters' }): string => ({ tokens: "측정 대상 토큰 수", characters: "수신 문자 수" }[unit]);

export const GenerationSpeed__measurement_description = ({ measurement }: { measurement: 'ollama_eval' | 'llama_cpp_predicted' | 'worker_sample_interval' | 'client_request' | 'received_text' }): string => ({
  ollama_eval: "Ollama가 보고한 출력 수와 생성 시간으로 계산합니다. 도구 실행과 입력 처리 시간은 제외합니다.",
  llama_cpp_predicted: "llama.cpp server의 생성 시간 측정값입니다. 도구 실행과 입력 처리 시간은 제외합니다.",
  worker_sample_interval: "Worker의 토큰 샘플 간격으로 계산하며 첫 토큰과 생성 종료 토큰은 제외합니다. 실행 환경과 전달 지연을 포함하므로 네이티브 연산만의 속도는 아닙니다.",
  client_request: "보고된 토큰 사용량과 요청 시간으로 계산한 대략적인 실효 속도입니다. 대기, 입력 처리, 네트워크, 클라이언트 처리를 포함하며 디코딩 속도가 아닙니다.",
  received_text: "수신 텍스트의 Unicode 코드 포인트 수에 따른 근삿값입니다. 가능한 경우 추론과 도구 인수도 포함합니다. 네트워크와 클라이언트 지연을 포함하며 토큰 생성 속도가 아닙니다.",
}[measurement]);

export const GenerationSpeed__measurement_interval = (): string => "측정 구간";

export const GenerationSpeed__not_measured = (): string => "측정 없음";

export const GenerationSpeed__output_token_count = ({ value }: { value: string }): string => `출력 ${value} tok`;

export const GenerationSpeed__output_tokens = (): string => "출력 토큰 수";

export const GenerationSpeed__rate = ({ value, unit, approximate }: { value: string, unit: 'tokens' | 'characters', approximate: boolean }): string => `${approximate ? '≈' : ''}${value} ${{ tokens: 'tok/s', characters: "문자/s" }[unit]}`;

export const GenerationSpeed__scope = ({ scope, live, nCalls }: { scope: 'current' | 'turn' | 'last' | 'last_sample', live: boolean, nCalls: number }): string  => {
  if (live) {
    return "측정 중 · 현재 생성";
  }
  switch (scope) {
  case 'last_sample': return "완료 · 마지막 측정값";
  case 'turn': return "완료 · 모델 호출 합산";
  case 'current': case 'last': return nCalls === 1 ? "생성 완료" : "완료 · 마지막 모델 호출";
  default: {
    const exhaustive: never = scope;
    throw new Error(`Unhandled scope: ${exhaustive}`);
  }
  }
};

export const GenerationSpeed__seconds = ({ value }: { value: string }): string => `${value} 초`;

export const GenerationSpeed__show_generation_speed = (): string => "생성 속도 표시";

export const GenerationSpeed__speed = (): string => "속도";

export const GenerationSpeed__token_count_and_measurement_interval = (): string => "토큰 수와 측정 구간";

export const GlobalSearchModal__all = (): string => '모두';

export const GlobalSearchModal__alt_branch = (): string => '다른 브랜치';

export const GlobalSearchModal__assistant = (): string => '어시스턴트';

export const GlobalSearchModal__chat = (): string => '채팅';

export const GlobalSearchModal__chat_count = ({ count }: { count: number }): string => (
  `채팅 ${count}개`
);

export const GlobalSearchModal__chats_found = ({ count }: { count: number }): string => (
  `채팅 ${count}개`
);

export const GlobalSearchModal__clear_all_filters = (): string => '모든 필터 지우기';

export const GlobalSearchModal__context = (): string => '컨텍스트';

export const GlobalSearchModal__current_thread = (): string => '현재 스레드';

export const GlobalSearchModal__filter_by_group = (): string => '그룹으로 필터링';

export const GlobalSearchModal__filtered_chat = (): string => '필터링된 채팅';

export const GlobalSearchModal__full = (): string => '전체';

export const GlobalSearchModal__groups = (): string => '그룹';

export const GlobalSearchModal__navigate = (): string => '이동';

export const GlobalSearchModal__no_groups_available = (): string => '사용 가능한 그룹이 없습니다';

export const GlobalSearchModal__no_results_for = ({ query }: { query: string }): string => (
  `"${query}"에 대한 결과가 없습니다`
);

export const GlobalSearchModal__off = (): string => '꺼짐';

export const GlobalSearchModal__on = (): string => '켜짐';

export const GlobalSearchModal__peek = (): string => '빠른 보기';

export const GlobalSearchModal__preview = (): string => '미리 보기';

export const GlobalSearchModal__role = (): string => '역할';

export const GlobalSearchModal__scanning_content = (): string => '콘텐츠 검색 중...';

export const GlobalSearchModal__search = (): string => '검색';

export const GlobalSearchModal__search_chats_and_messages = (): string => '채팅 및 메시지 검색...';

export const GlobalSearchModal__select = (): string => '선택';

export const GlobalSearchModal__title_only = (): string => '제목만';

export const GlobalSearchModal__total_matches = ({ count }: { count: number }): string => (
  `총 ${count}개 일치`
);

export const GlobalSearchModal__type_to_search = (): string => '검색어를 입력하세요...';

export const GlobalSearchModal__user = (): string => '사용자';

export const GlobalToolsSettings__global_settings = (): string => '전역 설정';

export const GlobalToolsSettings__tool_defaults_can_be_overridden = (): string => '모든 채팅의 기본값을 설정합니다. 채팅 그룹과 개별 채팅에서 각 도구를 독립적으로 재정의할 수 있습니다.';

export const GlobalToolsSettings__tool_settings_may_reset_after_updates = (): string => '도구 설정은 실험적 기능이며 Naidan 업데이트 후 기본값으로 초기화될 수 있습니다.';

export const GlobalToolsSettings__tools = (): string => '도구';

export const HistoryManipulationModal__add_first_message = (): string => '첫 메시지 추가';

export const HistoryManipulationModal__add_message_after = (): string => '뒤에 메시지 추가';

export const HistoryManipulationModal__append_message = (): string => '메시지 끝에 추가';

export const HistoryManipulationModal__apply_changes = (): string => '변경 사항 적용';

export const HistoryManipulationModal__applying_changes_creates_a = (): string => '변경 사항을 적용하면 루트에서';

export const HistoryManipulationModal__attach_media = (): string => '미디어 첨부';

export const HistoryManipulationModal__branch_saved_retry_system_prompt = (): string => "분기가 저장되었습니다. 시스템 프롬프트를 다시 적용하세요.";

export const HistoryManipulationModal__chat_changed_your_edits_are_kept = (): string => '채팅이 변경되었거나 아직 업데이트 중이어서 편집 내용을 저장하지 못했습니다. 편집 내용은 이 화면에 남아 있습니다. 필요한 내용을 복사한 뒤 닫고 편집기를 다시 여세요.';

export const HistoryManipulationModal__chat_system_prompt = (): string => '채팅 시스템 프롬프트';

export const HistoryManipulationModal__copy_message = (): string => '메시지 복사';

export const HistoryManipulationModal__discard = (): string => '버리기';

export const HistoryManipulationModal__enter_system_prompt_content = (): string => '시스템 프롬프트 내용을 입력하세요...';

export const HistoryManipulationModal__forge_empty_history = (): string => '빈 기록 만들기';

export const HistoryManipulationModal__from_the_root_the_original_conversation_remains_preserved = (): string => '생성됩니다. 원래 대화는 그대로 유지됩니다.';

export const HistoryManipulationModal__inherited = (): string => '상속됨';

export const HistoryManipulationModal__manipulate_full_chat_history_a_new_branch_will_be_created = (): string => '전체 채팅 기록을 편집합니다. 새 브랜치가 생성됩니다.';

export const HistoryManipulationModal__message_list = (): string => '메시지 목록';

export const HistoryManipulationModal__new_branch = (): string => '새 브랜치가';

export const HistoryManipulationModal__no_system_prompt_inherited = (): string => '상속된 시스템 프롬프트가 없습니다.';

export const HistoryManipulationModal__parent_prompt_cleared = (): string => '상위 프롬프트 지워짐';

export const HistoryManipulationModal__remove_message = (): string => '메시지 삭제';

export const HistoryManipulationModal__retry_system_prompt = (): string => "시스템 프롬프트 다시 적용";

export const HistoryManipulationModal__super_edit = (): string => '슈퍼 편집';

export const HistoryManipulationModal__switch_role = (): string => '역할 전환';

export const HistoryManipulationModal__system_prompt_changes_apply_to_all_branches = (): string => "시스템 프롬프트 변경 사항은 이 채팅의 모든 분기에 적용됩니다.";

export const HistoryManipulationModal__system_prompt_resolution = (): string => '시스템 프롬프트 해석 결과';

export const HistoryManipulationModal__this_chat_will_not_use_any_system_instructions = (): string => '이 채팅에서는 시스템 지침을 사용하지 않습니다.';

export const HistoryManipulationModal__thoughts = (): string => '생각';

export const HistoryManipulationModal__type_message_content = (): string => '메시지 내용을 입력하세요...';

export const HomeWelcome__chat_groups = (): string => "채팅 그룹";

export const HomeWelcome__conversations_are_stored_on_this_device = (): string => "대화는 이 기기에 저장됩니다.";

export const HomeWelcome__conversations_in_memory_are_cleared_on_reload = (): string => "대화는 메모리에 저장되며 이 페이지를 새로고침하면 삭제됩니다.";

export const HomeWelcome__could_not_create_chat_try_again = (): string => "채팅을 만들 수 없습니다. 다시 시도해 주세요.";

export const HomeWelcome__could_not_open_chat_try_again = (): string => "채팅을 열 수 없습니다. 다시 시도해 주세요.";

export const HomeWelcome__extract_zip_and_open_index_html_in_your_browser = (): string => "ZIP 파일의 압축을 풀고 index.html을 브라우저에서 직접 엽니다(file://).";

export const HomeWelcome__how_to_open_the_portable_html_edition = (): string => "포터블 HTML 버전 여는 방법";

export const HomeWelcome__most_recently_updated = (): string => "최근 업데이트순";

export const HomeWelcome__no_http_server_setup_required = (): string => "HTTP 서버를 준비할 필요가 없습니다.";

export const HomeWelcome__recent_chats = (): string => "최근 채팅";

export const HomeWelcome__start_a_new_chat = (): string => "새 채팅 시작";

export const HttpHeadersEditor__add_header = (): string => "헤더 추가";

export const HttpHeadersEditor__http_headers = (): string => "HTTP 헤더";

export const HttpHeadersEditor__name = (): string => "이름";

export const HttpHeadersEditor__remove_header = (): string => "헤더 삭제";

export const HttpHeadersEditor__value = (): string => "값";

export const HuggingFaceDownloadFailureHint__hints_for_resolving_this_error = (): string => 'Hints for resolving this error';

export const ImageBenchmarkResult__generated_image = (): string => '생성된 이미지';

export const ImageBenchmarkResult__image_memory_limit_reached = (): string => '일괄 실행의 이미지 메모리 한도에 도달하여 이미지를 보관하지 않았습니다.';

export const ImageBenchmarkResult__image_not_retained = (): string => '이 실행의 최종 이미지를 보관하지 않았습니다.';

export const ImageBenchmarkResult__no_image = (): string => '이 실행에 사용할 수 있는 최종 이미지가 없습니다.';

export const ImageCompositionFields__model_configuration_slot = (): string => "모델 구성 슬롯";

export const ImageCompositionFields__shared = (): string => "공통";

export const ImageCompositionModeSelect__input_mode = (): string => "입력 방식";

export const ImageConjuringLoader__generating_image = (): string => '이미지 생성 중...';

export const ImageConjuringLoader__generating_images = (): string => '이미지 생성 중...';

export const ImageConjuringLoader__image_count = ({ current, total }: { current: number; total: number }): string => `이미지 ${current} / ${total}`;

export const ImageConjuringLoader__steps = (): string => '단계';

export const ImageDownloadButton__download_image = (): string => '이미지 다운로드';

export const ImageDownloadButton__embed_prompt_seed_etc = (): string => '프롬프트, 시드 등 삽입';

export const ImageDownloadButton__more_options = (): string => '추가 옵션';

export const ImageDownloadButton__not_supported_for_this_format = (): string => '이 형식에서는 지원되지 않음';

export const ImageDownloadButton__with_metadata = (): string => '메타데이터 포함';

export const ImageDownloadMenu__download = (): string => "다운로드";

export const ImageDownloadMenu__download_options = (): string => "다운로드 옵션";

export const ImageDownloadMenu__downloaded_copy_only = (): string => "다운로드한 사본에만 적용됩니다. 저장된 이미지는 변경되지 않습니다.";

export const ImageDownloadMenu__image_format = (): string => "이미지 형식";

export const ImageDownloadMenu__include_generation_settings = (): string => "생성 설정 포함";

export const ImageEditor__apply_resize = (): string => '크기 조정 적용';

export const ImageEditor__black = (): string => '검정';

export const ImageEditor__close = (): string => '닫기';

export const ImageEditor__close_and_discard_unsaved_changes = (): string => '저장하지 않은 변경 사항이 있습니다. 닫고 변경 사항을 버리시겠어요?';

export const ImageEditor__crop = (): string => '자르기';

export const ImageEditor__crop_to_selection = (): string => '선택 영역으로 자르기';
