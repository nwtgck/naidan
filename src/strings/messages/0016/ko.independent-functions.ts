export const fileExplorer__addition_count = ({ count }: { count: number }): string => `추가 ${count.toLocaleString()}개`;

export const fileExplorer__analyzing_zip = (): string => 'ZIP 아카이브 분석 중…';

export const fileExplorer__archive_name = (): string => '아카이브 이름';

export const fileExplorer__binary_file = (): string => '바이너리 파일';

export const fileExplorer__blocked_count = ({ count }: { count: number }): string => `배치 불가 ${count.toLocaleString()}개`;

export const fileExplorer__browse_archive_contents = (): string => "내용 보기";

export const fileExplorer__byte_count = ({ count }: { count: number }): string => `${count.toLocaleString()}바이트`;

export const fileExplorer__cannot_be_placed = (): string => '배치할 수 없음';

export const fileExplorer__chat_file_system = (): string => '채팅 파일 시스템';

export const fileExplorer__close = (): string => '닫기';

export const fileExplorer__close_preview = (): string => '미리보기 닫기';

export const fileExplorer__column_view = (): string => '열 보기';

export const fileExplorer__copy = (): string => '복사';

export const fileExplorer__could_not_save_file = (): string => '파일을 저장할 수 없습니다.';

export const fileExplorer__create = (): string => '만들기';

export const fileExplorer__creating_archive = (): string => '만드는 중…';

export const fileExplorer__cut = (): string => '잘라내기';

export const fileExplorer__delete = (): string => '삭제';

export const fileExplorer__delete_confirmation = ({ label }: { label: string }): string => `"${label}" 항목을 영구적으로 삭제하시겠어요? 이 작업은 되돌릴 수 없습니다.`;

export const fileExplorer__delete_file = (): string => '파일 삭제';

export const fileExplorer__delete_folder = (): string => '폴더 삭제';

export const fileExplorer__delete_items = (): string => '항목 삭제';

export const fileExplorer__discard_changes = (): string => '변경사항 삭제';

export const fileExplorer__download = (): string => '다운로드';

export const fileExplorer__download_directory = (): string => '디렉터리 다운로드';

export const fileExplorer__edit_as_text = (): string => '텍스트로 편집';

export const fileExplorer__edit_source = (): string => '원본 편집';

export const fileExplorer__empty = (): string => '비어 있음';

export const fileExplorer__empty_folder = (): string => '이 폴더는 비어 있습니다';

export const fileExplorer__enter_a_name_for_the_new_file = (): string => '새 파일의 이름을 입력하세요:';

export const fileExplorer__enter_a_name_for_the_new_folder = (): string => '새 폴더의 이름을 입력하세요:';

export const fileExplorer__enter_the_file_path = (): string => '이 파일 탐색기에서 저장할 경로를 입력하세요.';

export const fileExplorer__entry_info = ({ name, kind, size, path }: { name: string; kind: string; size: string; path: string }): string => `${name}\n종류: ${kind}\n크기: ${size}\n경로: ${path}`;

export const fileExplorer__exclude_items = (): string => '항목 제외';

export const fileExplorer__exclude_items_help = (): string => '제외할 파일 또는 하위 디렉터리를 선택하세요. 디렉터리를 제외하면 그 아래의 모든 항목도 제외됩니다.';

export const fileExplorer__existing = (): string => '기존';

export const fileExplorer__extract_and_place = (): string => '압축 해제 후 배치';

export const fileExplorer__extract_and_place_description = (): string => 'ZIP 파일은 보관하지 않고 아카이브 내용을 압축 해제합니다.';

export const fileExplorer__failed_to_copy_items = ({ errorMessage }: { errorMessage: string }): string => `항목을 복사하지 못했습니다: ${errorMessage}`;

export const fileExplorer__failed_to_create_file = ({ errorMessage }: { errorMessage: string }): string => `파일을 만들지 못했습니다: ${errorMessage}`;

export const fileExplorer__failed_to_create_folder = ({ errorMessage }: { errorMessage: string }): string => `폴더를 만들지 못했습니다: ${errorMessage}`;

export const fileExplorer__failed_to_delete = ({ errorMessage }: { errorMessage: string }): string => `삭제하지 못했습니다: ${errorMessage}`;

export const fileExplorer__failed_to_download = ({ errorMessage }: { errorMessage: string }): string => `다운로드하지 못했습니다: ${errorMessage}`;

export const fileExplorer__failed_to_load_directory = ({ errorMessage }: { errorMessage: string }): string => `디렉터리를 불러오지 못했습니다: ${errorMessage}`;

export const fileExplorer__failed_to_load_exclusion_suggestions = (): string => '제외 제안을 불러오지 못했습니다';

export const fileExplorer__failed_to_move_items = ({ errorMessage }: { errorMessage: string }): string => `항목을 이동하지 못했습니다: ${errorMessage}`;

export const fileExplorer__failed_to_rename = ({ errorMessage }: { errorMessage: string }): string => `이름을 변경하지 못했습니다: ${errorMessage}`;

export const fileExplorer__failed_to_upload_files = ({ errorMessage }: { errorMessage: string }): string => `파일을 업로드하지 못했습니다: ${errorMessage}`;

export const fileExplorer__file = (): string => '파일';

export const fileExplorer__file_explorer_opfs = (): string => '파일 탐색기 (OPFS)';

export const fileExplorer__file_information = (): string => '파일 정보';

export const fileExplorer__file_is_empty = (): string => '이 파일은 비어 있습니다.';

export const fileExplorer__file_is_too_large_to_preview = (): string => '파일이 너무 커서 미리 볼 수 없습니다';

export const fileExplorer__file_saved = (): string => '파일을 저장했습니다';

export const fileExplorer__file_tree = (): string => '파일 트리';

export const fileExplorer__file_view = (): string => '트리와 내용';

export const fileExplorer__filter_by_name = (): string => '이름으로 필터링...';

export const fileExplorer__folder = (): string => '폴더';

export const fileExplorer__folder_is_no_longer_available = (): string => '이 폴더는 더 이상 사용할 수 없습니다. 이동 또는 삭제되었거나 브라우저에서 접근 권한이 취소되었을 수 있습니다.';

export const fileExplorer__format = (): string => '형식';

export const fileExplorer__get_info = (): string => '정보 보기';

export const fileExplorer__go_back = (): string => '뒤로';

export const fileExplorer__hide_preview = (): string => '미리보기 숨기기';

export const fileExplorer__icon_view = (): string => '아이콘 보기';

export const fileExplorer__invalid_file_path = (): string => '잘못된 파일 경로';

export const fileExplorer__item_count_label = ({ count }: { count: number }): string => `${count}개 항목`;

export const fileExplorer__list_view = (): string => '목록 보기';

export const fileExplorer__load_anyway = (): string => '그래도 불러오기';

export const fileExplorer__locked_click_to_unlock = (): string => '잠김 — 클릭하여 잠금 해제';

export const fileExplorer__maximize_editor = (): string => '편집기 최대화';

export const fileExplorer__merge_count = ({ count }: { count: number }): string => `병합 ${count.toLocaleString()}개`;

export const fileExplorer__modified = (): string => '수정됨';

export const fileExplorer__modified_label = (): string => '수정됨:';

export const fileExplorer__name = (): string => '이름';

export const fileExplorer__new_file = (): string => '새 파일';

export const fileExplorer__new_file_unlock_to_enable = (): string => '새 파일 (잠금 해제 후 사용)';

export const fileExplorer__new_folder = (): string => '새 폴더';

export const fileExplorer__new_folder_unlock_to_enable = (): string => '새 폴더 (잠금 해제 후 사용)';

export const fileExplorer__next_zip = (): string => '다음 ZIP';

export const fileExplorer__no_file_preview = (): string => '이 파일은 미리 볼 수 없습니다.';

export const fileExplorer__no_matching_items = (): string => '일치하는 항목이 없습니다';

export const fileExplorer__not_changed_yet = (): string => '아직 변경되지 않음';

export const fileExplorer__open = (): string => '열기';

export const fileExplorer__open_in_transcription = (): string => '텍스트 변환에서 열기';

export const fileExplorer__optional = (): string => '선택 사항';

export const fileExplorer__overwrite_count = ({ count }: { count: number }): string => `덮어쓰기 ${count.toLocaleString()}개`;

export const fileExplorer__paste = (): string => '붙여넣기';

export const fileExplorer__place_contents_here = (): string => '내용을 여기에 배치';

export const fileExplorer__place_contents_here_description = ({ name }: { name: string }): string => `다음 디렉터리는 만들지 않고 그 내용을 여기에 직접 배치합니다: ${name}/`;

export const fileExplorer__place_directory_itself = (): string => '디렉터리 자체 배치';

export const fileExplorer__place_directory_itself_description = ({ name }: { name: string }): string => `다음 디렉터리를 만들고 그 안에 내용을 배치합니다: ${name}/`;

export const fileExplorer__place_zip_file_as_is = (): string => 'ZIP 파일 그대로 배치';

export const fileExplorer__place_zip_file_as_is_description = (): string => '아카이브를 압축 해제하지 않고 저장합니다.';

export const fileExplorer__placement_method = (): string => '배치 방법';

export const fileExplorer__placement_preview = (): string => '배치 미리보기';

export const fileExplorer__planned_addition = (): string => '추가 예정';

export const fileExplorer__planned_merge = (): string => '병합 예정';

export const fileExplorer__planned_overwrite = (): string => '덮어쓰기 예정';

export const fileExplorer__preview = (): string => '미리보기';

export const fileExplorer__read_only = (): string => '읽기 전용';

export const fileExplorer__refresh = (): string => '새로고침';

export const fileExplorer__relative_path = (): string => '상대 경로 입력';

export const fileExplorer__rename = (): string => '이름 변경';

export const fileExplorer__restore_editor_size = (): string => '편집기 크기 복원';

export const fileExplorer__root_directory_handling = ({ name }: { name: string }): string => `${name}/ 처리 방법`;

export const fileExplorer__save = (): string => '저장';

export const fileExplorer__save_as = (): string => '다른 이름으로 저장';

export const fileExplorer__save_changes_before_leaving = (): string => '이동하기 전에 변경사항을 저장할까요?';

export const fileExplorer__search = (): string => '검색';

export const fileExplorer__select_a_file = (): string => '파일 선택';

export const fileExplorer__select_all = (): string => '모두 선택';

export const fileExplorer__selected_count_label = ({ count }: { count: number }): string => `${count}개 선택됨`;

export const fileExplorer__show_preview = (): string => '미리보기 표시';

export const fileExplorer__size = (): string => '크기';

export const fileExplorer__size_label = (): string => '크기:';

export const fileExplorer__status = (): string => '상태';

export const fileExplorer__type = (): string => '유형';

export const fileExplorer__type_to_narrow_results = (): string => '입력하여 결과 범위 좁히기';

export const fileExplorer__unlock_to_enable = (): string => '잠금 해제 후 사용';

export const fileExplorer__unlocked_click_to_lock = (): string => '잠금 해제됨 — 클릭하여 잠그기';

export const fileExplorer__unsupported_items_were_skipped = ({ count }: { count: number }): string => `지원되지 않는 항목 ${count.toLocaleString()}개를 건너뛰었습니다.`;

export const fileExplorer__upload_files = (): string => '파일 업로드';

export const fileExplorer__upload_files_unlock_to_enable = (): string => '파일 업로드 (잠금 해제 후 사용)';

export const fileExplorer__uploading = (): string => '업로드 중…';

export const fileExplorer__view_bytes = (): string => "바이트 보기";

export const fileExplorer__view_source = (): string => '원본 보기';

export const fileExplorer__zip_archive = (): string => 'ZIP 아카이브';

export const fileExplorer__zip_cannot_be_extracted = (): string => '이 아카이브는 압축 해제할 수 없습니다. ZIP 파일로 업로드할 수는 있습니다.';

export const fileExplorer__zip_file_upload = (): string => 'ZIP 파일 업로드';

export const fileExplorer__zip_upload_preview_outdated = (): string => '대상 위치가 변경되어 미리보기를 새로고침했습니다.';

export const formatSettingsSourceLabel__default = (): string => '기본값';

export const formatSettingsSourceLabel__none = (): string => '없음';

export const formatSettingsSourceLabel__value_from_chat = ({ value }: { value: string }): string => `채팅: ${value}`;

export const formatSettingsSourceLabel__value_from_global = ({ value }: { value: string }): string => `전역: ${value}`;

export const formatSettingsSourceLabel__value_from_group = ({ value }: { value: string }): string => `채팅 그룹: ${value}`;

export const imageBenchmark__archive_saved = (): string => "측정 ZIP 저장됨";

export const imageBenchmark__available_models = (): string => "로컬 모델 구성";

export const imageBenchmark__cancelled = (): string => "취소됨";

export const imageBenchmark__check_plan = (): string => "완전한 모델과 유효한 설정을 선택하세요(최대 100회, 고정 시드). 다시 측정하려면 이전 결과를 지우세요.";

export const imageBenchmark__cold = (): string => "새 Worker";

export const imageBenchmark__cold_then_warm = (): string => "모델별 첫 실행 후 유지";

export const imageBenchmark__cooldown = (): string => "실행 전 대기(초)";

export const imageBenchmark__defaults_help = (): string => "개별 변경이 없으면 크기, 스텝, 프롬프트, 시드는 공통입니다. 같은 스텝 수가 같은 연산량이나 품질을 뜻하지는 않습니다. 모델별 인수는 실제 요청에서 확인할 수 있습니다.";

export const imageBenchmark__diagnostics = (): string => '진단 도구';

export const imageBenchmark__download_zip = (): string => "측정 결과 ZIP 저장";

export const imageBenchmark__effective_request = (): string => "실제 설정 및 구성 파일";

export const imageBenchmark__elapsed = (): string => "경과 시간";

export const imageBenchmark__environment_notes = (): string => "환경 메모(기기, 전원 모드, 다른 작업)";

export const imageBenchmark__export_privacy = (): string => "ZIP에는 로컬 파일명, 설정, 모델 인수, 환경 메모와 선택한 이미지가 포함됩니다. 공유 전에 확인하세요. 프롬프트는 기본적으로 제외됩니다.";

export const imageBenchmark__exporting = (): string => "ZIP 생성 중…";

export const imageBenchmark__failed = (): string => "실패";

export const imageBenchmark__fairness = (): string => "측정 전에 일반 생성 모델을 해제하고 모델 변경 시 Worker를 종료합니다. 브라우저/OS 캐시, 다른 앱, 온도, GPU 메모리 회수 시점은 제어하지 않습니다.";

export const imageBenchmark__fresh_each = (): string => "매 실행마다 새 Worker";

export const imageBenchmark__freshness_warning = (): string => "Worker 재사용이 계획과 다릅니다. 로그를 확인하세요.";

export const imageBenchmark__include_input_images_in_zip = (): string => "ZIP에 원본 입력 이미지 포함";

export const imageBenchmark__include_prompts = (): string => "내보낼 설정에 프롬프트 포함";

export const imageBenchmark__introduction = (): string => "로컬 모델을 순서대로 실행하고 새 Worker와 유지된 Worker를 비교합니다. 시작을 눌러야 실행됩니다.";

export const imageBenchmark__keep_images = (): string => "ZIP용 최종 PNG 유지";

export const imageBenchmark__limits = (): string => "배치당 최대 100회입니다. PNG는 합계 128 MiB까지 유지하며 생략 내역도 기록합니다. 내보내기 전까지 결과는 메모리에만 있습니다.";

export const imageBenchmark__listed_order = (): string => "표시 순서";

export const imageBenchmark__model_load = (): string => "모델 로드";

export const imageBenchmark__model_sampling_defaults = (): string => "모델별 가이던스와 샘플러 사용";

export const imageBenchmark__new_measurement = (): string => "결과를 지우고 새로 측정";

export const imageBenchmark__no_models = (): string => "로컬 이미지 모델이 없습니다. 먼저 생성 탭에서 가져오거나 다운로드하세요.";

export const imageBenchmark__order = (): string => "모델 순서";

export const imageBenchmark__override = (): string => "개별 변경";

export const imageBenchmark__overrides = (): string => "모델별 개별 설정";

export const imageBenchmark__protocol = (): string => "측정 방식";

export const imageBenchmark__queued = (): string => "대기 중";

export const imageBenchmark__results = (): string => "측정 결과";

export const imageBenchmark__reverse_order = (): string => "역순";

export const imageBenchmark__run = (): string => "실행";

export const imageBenchmark__running = (): string => "실행 중";

export const imageBenchmark__runs_per_model = (): string => "모델별 실행 횟수(첫 실행 포함)";

export const imageBenchmark__sampling = (): string => "샘플링";

export const imageBenchmark__select_all = (): string => "사용 가능한 모델 모두 선택";

export const imageBenchmark__select_none = (): string => "선택 해제";

export const imageBenchmark__shared_settings = (): string => "공통 설정";

export const imageBenchmark__skipped = (): string => "건너뜀";

export const imageBenchmark__start = (): string => "측정 시작";

export const imageBenchmark__stop = (): string => "중지하고 Worker 해제";

export const imageBenchmark__succeeded = (): string => "성공";

export const imageBenchmark__timeout = (): string => "실행별 제한 시간(초, 0은 무제한)";

export const imageBenchmark__unavailable_components = (): string => "구성 파일 부족 또는 비호환";

export const imageBenchmark__warm = (): string => "유지된 Worker";

export const imageComposition__add = (): string => "요청 추가";

export const imageComposition__append = (): string => "목록에 추가";

export const imageComposition__assign = (): string => "현재 모델 구성 할당";

export const imageComposition__assigned = (): string => "할당됨";

export const imageComposition__auto = (): string => "자동";

export const imageComposition__copy_example = ({ format }: { format: string }): string => `${format} 예시 복사`;

export const imageComposition__down = (): string => "아래로 이동";

export const imageComposition__download_results = (): string => "결과 ZIP 다운로드";

export const imageComposition__duplicate = (): string => "복제";

export const imageComposition__export_notice = (): string => "이 작업의 저장 및 생성 확인된 이미지(보관된 이미지 포함)를 다운로드하시겠습니까? 입력 이미지, 미리보기, 연결 정보, 모델 경로는 제외됩니다. 프롬프트와 생성 매개변수는 포함됩니다. 이 ZIP에는 저장 시작 시점에 저장된 이미지가 포함됩니다. 이후에 완성된 이미지는 다음 ZIP에 저장할 수 있습니다.";

export const imageComposition__generate = (): string => "모든 요청 생성";

export const imageComposition__help = (): string => "개별 지정한 항목 외에는 공통 설정을 사용합니다. 목록 순서대로 실행하며 실패하거나 취소하면 이후 요청도 중지합니다.";

export const imageComposition__inherit = (): string => "공통 설정 사용";

export const imageComposition__input_examples = (): string => "입력 형식 및 예시";

export const imageComposition__input_models_help = (): string => "다른 모델 구성을 사용하려면 uiModelConfigurationSlot을 지정하고 가져온 뒤 화면에서 해당 슬롯에 모델 구성을 할당하세요.";
