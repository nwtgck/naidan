export const ImageEditor__discard = (): string => '버리기';

export const ImageEditor__discard_changes = (): string => '변경 사항을 버리시겠어요?';

export const ImageEditor__elliptical_selection = (): string => '타원형 선택';

export const ImageEditor__fill_everything_outside_selection = (): string => '선택 영역 바깥 전체 채우기';

export const ImageEditor__fill_selection_area = (): string => '선택 영역 채우기';

export const ImageEditor__finish = (): string => '완료';

export const ImageEditor__flip_horizontal = (): string => '가로로 뒤집기';

export const ImageEditor__flip_vertical = (): string => '세로로 뒤집기';

export const ImageEditor__free_resizing = (): string => '자유 크기 조정';

export const ImageEditor__image_editor = (): string => '이미지 편집기';

export const ImageEditor__maintain_aspect_ratio = (): string => '가로세로 비율 유지';

export const ImageEditor__mask_in = (): string => '마스크 인';

export const ImageEditor__mask_out = (): string => '마스크 아웃';

export const ImageEditor__original = (): string => '원본';

export const ImageEditor__output_format = (): string => '출력 형식';

export const ImageEditor__pick_color_from_canvas = (): string => '캔버스에서 색상 선택';

export const ImageEditor__recent = (): string => '최근';

export const ImageEditor__rectangular_selection = (): string => '사각형 선택';

export const ImageEditor__redo = (): string => '다시 실행';

export const ImageEditor__reset = (): string => '재설정';

export const ImageEditor__reset_image = (): string => '이미지 재설정';

export const ImageEditor__reset_zoom = (): string => '확대/축소 재설정';

export const ImageEditor__resize_px = (): string => '크기 조정 (px)';

export const ImageEditor__rotate_left = (): string => '왼쪽으로 회전';

export const ImageEditor__rotate_right = (): string => '오른쪽으로 회전';

export const ImageEditor__selection = (): string => '선택 영역';

export const ImageEditor__toggle_tools_sidebar = (): string => '도구 사이드바 전환';

export const ImageEditor__tools = (): string => '도구';

export const ImageEditor__transform = (): string => '변형';

export const ImageEditor__transparent = (): string => '투명';

export const ImageEditor__undo = (): string => '실행 취소';

export const ImageEditor__wheel_to_zoom_middle_click_or_alt_plus_drag_to_pan = (): string => '휠로 확대/축소합니다. 가운데 클릭 또는 Alt+드래그로 이동합니다.';

export const ImageEditor__white = (): string => '흰색';

export const ImageEditor__zoom = (): string => '확대/축소';

export const ImageEditor__zoom_in = (): string => '확대';

export const ImageEditor__zoom_out = (): string => '축소';

export const ImageEngineState__busy_during_generation = ({ phase }: { phase: string }): string => `이미지를 생성 중입니다(${phase}). 엔진이 유휴 상태가 될 때까지 값을 새로고침할 수 없습니다.`;

export const ImageEngineState__could_not_read_state = (): string => "엔진 상태를 읽지 못했습니다.";

export const ImageEngineState__detail_label = ({ detail }: { detail: "model" | "profile" | "source" | "threads" }): string => {
  switch (detail) {
  case "model": return "모델 버전";
  case "profile": return "런타임 프로필";
  case "source": return "아티팩트 소스";
  case "threads": return "실제 CPU 스레드 수";
  default: {
    const exhaustive: never = detail;
    throw new Error(String(exhaustive));
  }
  }
};

export const ImageEngineState__engine_busy_until_idle = (): string => "엔진이 작업 중입니다. 유휴 상태가 되면 새로고침하세요.";

export const ImageEngineState__engine_state = (): string => "엔진 상태";

export const ImageEngineState__memory_label = ({ measure }: { measure: "wasm" | "file-cache" | "model-tensors" | "host-buffers" | "non-host-buffers" | "last-cpu-buffers" | "last-non-cpu-buffers" | "last-unknown-buffers" }): string => {
  switch (measure) {
  case "wasm": return "Wasm 메모리 용량";
  case "file-cache": return "모델 파일 읽기 캐시";
  case "model-tensors": return "모델 텐서의 논리적 크기";
  case "host-buffers": return "관리 중인 호스트 버퍼";
  case "non-host-buffers": return "관리 중인 비호스트 버퍼";
  case "last-cpu-buffers": return "마지막으로 보고된 CPU 런타임 버퍼";
  case "last-non-cpu-buffers": return "마지막으로 보고된 비CPU 런타임 버퍼";
  case "last-unknown-buffers": return "마지막으로 보고된 런타임 버퍼(장치 알 수 없음)";
  default: {
    const exhaustive: never = measure;
    throw new Error(String(exhaustive));
  }
  }
};

export const ImageEngineState__memory_observations = (): string => "메모리 측정값";

export const ImageEngineState__memory_values_are_not_total_gpu_memory = (): string => "이 값들은 서로 겹칠 수 있습니다. 총 사용량이나 실제 GPU 메모리 사용량 또는 여유 메모리를 뜻하지 않습니다.";

export const ImageEngineState__no_model_loaded = (): string => "엔진에 로드된 모델이 없습니다.";

export const ImageEngineState__not_observed_yet = (): string => "엔진 상태를 아직 가져오지 않았습니다.";

export const ImageEngineState__observed_at = ({ time }: { time: string }): string => `관측 시각: ${time}`;

export const ImageEngineState__refresh_state = (): string => "상태 새로고침";

export const ImageEngineState__refreshing = (): string => "새로고침 중…";

export const ImageEngineState__released = (): string => "엔진 리소스가 해제되었습니다.";

export const ImageEngineState__runtime_and_model = (): string => "런타임 및 모델";

export const ImageEngineState__runtime_buffer_reports_may_be_missing = (): string => "런타임 버퍼 값은 기존 보고를 바탕으로 하므로 오래된 값일 수 있습니다. 0 B는 보고된 값이 없다는 뜻일 수도 있습니다.";

export const ImageEngineState__some_counters_saturated = (): string => "하나 이상의 내부 카운터가 최댓값에 도달했습니다.";

export const ImageEngineState__unavailable = (): string => "이 빌드에서는 엔진 상태를 확인할 수 없습니다.";

export const ImageEngineState__unknown_model = (): string => "알 수 없는 모델";

export const ImageGenerationEditor__choose_model_to_begin = (): string => '저장된 모델을 선택하거나 모델에서 준비하세요. 아래에서 로컬 파일을 선택할 수도 있습니다.';

export const ImageGenerationEditor__custom_size = (): string => "직접 입력";

export const ImageGenerationEditor__edits_apply_to_next_generation = (): string => "편집 내용은 다음 생성부터 적용됩니다.";

export const ImageGenerationEditor__fixed_seed = (): string => "시드 고정";

export const ImageGenerationEditor__image_size = (): string => "이미지 크기";

export const ImageGenerationEditor__model_configuration = (): string => "구성";

export const ImageGenerationEditor__new_seed_each_time = (): string => "매번 무작위";

export const ImageGenerationEditor__pick_new_seed = (): string => "새 시드를 뽑아 고정";

export const ImageGenerationEditor__prepare_model = (): string => "모델 준비";

export const ImageGenerationEditor__remote_catalog_is_out_of_date = (): string => "원격 모델 목록이 최신 상태가 아닙니다. 자동 선택을 사용하기 전에 목록을 새로고침하세요.";

export const ImageGenerationEditor__remote_catalog_requires_manual_selection = (): string => "이 원격 모델 목록은 자동 선택을 지원하지 않습니다. 모델과 구성 요소를 수동으로 선택하세요.";

export const ImageGenerationEditor__remote_presets_only_apply_shared_settings = (): string => "원격 권장 설정은 이미지 RPC 메서드가 지원하는 설정에만 적용됩니다. 기기별 설정은 제공자가 관리합니다.";

export const ImageGenerationEditor__resolution_must_use_supported_dimensions = (): string => "너비와 높이는 128~2048픽셀 범위에서 64의 배수여야 합니다.";

export const ImageGenerationEditor__sampling_settings = (): string => '샘플링 설정';

export const ImageGenerationEditor__selected_remote_files_are_unavailable_or_changed = (): string => "선택한 원격 파일 중 일부를 사용할 수 없거나 파일이 변경되었거나 호환되지 않습니다. 모델 구성을 확인하세요. 고정한 파일은 교체하지 않았습니다.";

export const ImageGenerationEditor__swap_width_and_height = (): string => "가로·세로 바꾸기";

export const ImageGenerationEditor__view_result = (): string => "결과 보기";

export const ImageGenerationHistory__close_details = (): string => '상세 닫기';

export const ImageGenerationHistory__delete_image_file = (): string => '이미지 파일 삭제';

export const ImageGenerationHistory__deleting_image_file_affects_other_records = (): string => '생성된 이미지 파일만 삭제합니다. 기록, 미리보기 이미지, 입력 이미지는 남습니다. 이 파일을 참조하는 다른 기록에서는 이미지를 더 이상 표시할 수 없습니다.';

export const ImageGenerationHistory__experimental_history_notice = (): string => '생성 기록 저장은 실험적 기능입니다. Naidan 업데이트로 저장된 이미지나 생성 정보가 손실될 수 있습니다. 보관할 이미지는 다운로드하세요.';

export const ImageGenerationHistory__first_page = (): string => '첫 페이지';

export const ImageGenerationHistory__generation_details = (): string => '생성 세부정보';

export const ImageGenerationHistory__include_settings_in_png = (): string => 'PNG에 생성 설정 포함';

export const ImageGenerationHistory__last_page = (): string => '마지막 페이지';

export const ImageGenerationHistory__load_more = (): string => '더 보기';

export const ImageGenerationHistory__loading_history = (): string => '기록 불러오는 중…';

export const ImageGenerationHistory__next_page = (): string => '다음 페이지';

export const ImageGenerationHistory__no_history_found = (): string => '저장된 생성 기록이 없습니다.';

export const ImageGenerationHistory__opfs_required = (): string => 'Naidan이 OPFS 저장소를 사용할 때 기록을 이용할 수 있습니다. 그 외에도 이미지 생성과 다운로드는 가능합니다.';

export const ImageGenerationHistory__page_of_total = ({ page, total }: { page: number; total: number }): string => `${total}페이지 중 ${page}페이지`;

export const ImageGenerationHistory__previous_page = (): string => '이전 페이지';

export const ImageGenerationHistory__read_warnings = ({ shown, total }: { shown: number; total: number }): string => `읽기 경고 (${total}개 중 ${shown}개)`;

export const ImageGenerationHistory__readable_matches = ({ shown, total }: { shown: number; total: number }): string => `읽을 수 있는 검색 결과: ${total}개 중 ${shown}개`;

export const ImageGenerationHistory__refresh = (): string => '새로고침';

export const ImageGenerationHistory__remove_from_history = (): string => '기록에서 삭제';

export const ImageGenerationHistory__removing_keeps_image_files = (): string => '이 기록 항목만 삭제합니다. 다른 기록에서 사용할 수 있으므로 이미지 파일은 유지됩니다.';

export const ImageGenerationHistory__requested_seed = (): string => '요청한 시드';

export const ImageGenerationHistory__requested_settings = (): string => '요청한 설정';

export const ImageGenerationHistory__reuse_does_not_download_models = (): string => '설정 재사용은 모델을 다운로드하지 않습니다. 누락된 파일은 다시 선택하세요. 요청한 시드 -1은 실제 사용된 무작위 시드를 나타내지 않습니다.';

export const ImageGenerationHistory__reuse_settings = (): string => '설정 재사용';

export const ImageGenerationHistory__search_history = (): string => '프롬프트 및 모델 검색';

export const ImageGenerationHistory__some_history_files_could_not_be_read = (): string => "일부 기록 파일을 읽을 수 없습니다. 읽을 수 있는 기록만 표시하며 원본 파일은 변경하지 않았습니다.";

export const ImageGenerationHistory__use_as_initial_image = (): string => '초기 이미지로 사용';

export const ImageGenerationHistory__use_as_reference_image = (): string => '참조 이미지로 사용';

export const ImageGenerationHistory__zip_backups_include_saved_history = (): string => "새 ZIP 백업에는 저장된 생성 기록과 사용 가능한 이미지 파일이 포함됩니다. 기록을 복원하려면 ‘교체’를 선택하세요.";

export const ImageGenerationLab__back_to_generation = (): string => '생성으로 돌아가기';

export const ImageGenerationLab__continue_without_missing_files = (): string => '누락된 파일 없이 계속';

export const ImageGenerationLab__debug = (): string => '디버그';

export const ImageGenerationLab__disabled_loras_not_restored = (): string => "비활성화된 다음 LoRA를 찾을 수 없어 복원하지 않았습니다. 생성은 계속할 수 있습니다.";

export const ImageGenerationLab__history = (): string => "만든 이미지";

export const ImageGenerationLab__image_generation_entirely_in_browser = (): string => '브라우저에서만 이미지 생성';

export const ImageGenerationLab__models = (): string => '모델';

export const ImageGenerationLab__prepare_models_help = (): string => '모델을 다운로드하거나 폴더를 추가한 후 생성 화면에서 설정을 선택하세요.';

export const ImageGenerationLab__record_detailed_logs = (): string => '상세 로그 기록';

export const ImageGenerationLab__saved_models = (): string => "저장된 모델";

export const ImageGenerationLab__select_missing_files = (): string => '일부 파일을 복원할 수 없습니다. 다시 선택하거나 누락된 파일 없이 계속 진행하세요.';

export const ImageGenerationMonitor__images_generated = ({ completed, total }: { completed: number, total: number }): string => `${completed} / ${total}개 이미지 생성됨`;

export const ImageGenerationMonitor__preparing_generation = (): string => "생성 준비 중…";

export const ImageGenerationMonitor__request_position = ({ current, total, image, images }: { current: number, total: number, image: number, images: number }): string => `프롬프트 ${current} / ${total} · 이미지 ${image} / ${images}`;

export const ImageGenerationMonitor__saving_results = (): string => "생성 결과 저장 중…";

export const ImageGenerationMonitor__unsaved_images = ({ count }: { count: number }): string => `저장되지 않은 이미지 ${count}개`;

export const ImageGenerationOperationActions__no_completed_images = (): string => "아직 저장할 수 있는 완성된 이미지가 없습니다.";

export const ImageGenerationOperationActions__saving_results = (): string => "결과 저장 중…";

export const ImageGenerationPreview__preview_from_cancelled_generation = (): string => '중지한 생성의 미리보기 (미완성)';

export const ImageGenerationPreview__preview_from_failed_generation = (): string => '실패한 생성의 미리보기 (미완성)';

export const ImageGenerationProgress__processing_step = ({ current, total }: { current: number; total: number }): string => `${current} / ${total} 단계 처리 중`;

export const ImageGenerationProgress__steps_completed = ({ current, total }: { current: number; total: number }): string => `${current} / ${total} 단계 완료`;

export const ImageGenerationResults__about_saved_history = (): string => '기록 저장 안내';

export const ImageGenerationResults__current_images_are_temporary = (): string => "이 화면의 이미지는 임시 이미지입니다. 저장된 생성 결과는 만든 이미지에 남습니다.";

export const ImageGenerationResults__display_settings = (): string => "표시 설정";

export const ImageGenerationResults__history_save_failed_download_image = (): string => '이미지는 생성되었지만 기록을 저장하지 못했습니다. 아래 이미지를 다운로드할 수 있습니다.';

export const ImageGenerationResults__history_setting_applies_to_next_generation = (): string => "변경 사항은 다음 생성부터 적용됩니다.";

export const ImageGenerationResults__image_generation_failed = (): string => '이미지를 생성하지 못했습니다';

export const ImageGenerationResults__images_kept_on_screen = (): string => "이 화면에 유지할 이미지 수";

export const ImageGenerationResults__latest_generation = (): string => '최근 생성';

export const ImageGenerationResults__no_final_image_was_created = (): string => '이번 시도에서는 완성된 이미지가 생성되지 않았습니다.';

export const ImageGenerationResults__previous_results = (): string => '이전 생성 결과';

export const ImageGenerationResults__retry_saving = (): string => '저장 다시 시도';

export const ImageGenerationResults__return_to_opfs_to_retry = (): string => "이 생성 기록을 다시 저장하려면 저장소를 OPFS로 되돌리세요.";

export const ImageGenerationResults__save_generation_history = (): string => '생성 기록 저장';

export const ImageGenerationResults__saved_to_history = (): string => "만든 이미지에 저장됨";

export const ImageGenerationResults__saving_history = (): string => '기록 저장 중…';

export const ImageGenerationResults__unsaved_generations = (): string => '저장되지 않은 생성';

export const ImageGenerationResults__view_diagnostics = (): string => '진단 정보 보기';

export const ImageGenerationResults__view_in_my_images = (): string => "만든 이미지에서 보기";

export const ImageGenerationSettings__auto = (): string => '자동';

export const ImageGenerationSettings__click_to_enter_specific_seed = (): string => '클릭하여 특정 시드 입력';

export const ImageGenerationSettings__create_image_experimental = (): string => '이미지 만들기(실험적)';

export const ImageGenerationSettings__explicitly_generate_random_seed_in_browser_for_each_image = (): string => '각 이미지마다 브라우저에서 임의 시드를 명시적으로 생성';

export const ImageGenerationSettings__height = (): string => '높이';

export const ImageGenerationSettings__image_model = (): string => '이미지 모델';

export const ImageGenerationSettings__jpeg = (): string => 'JPEG';

export const ImageGenerationSettings__no_tools_available_for_this_provider = (): string => '이 프로바이더에서 사용할 수 있는 도구가 없습니다';

export const ImageGenerationSettings__number_of_images = (): string => '이미지 수';

export const ImageGenerationSettings__original = (): string => '원본';

export const ImageGenerationSettings__png = (): string => 'PNG';

export const ImageGenerationSettings__qty = (): string => '수량';

export const ImageGenerationSettings__resolution = (): string => '해상도';

export const ImageGenerationSettings__save_format = (): string => '저장 형식';

export const ImageGenerationSettings__seed = (): string => '시드';

export const ImageGenerationSettings__select_image_model = (): string => '이미지 모델 선택';

export const ImageGenerationSettings__steps = (): string => '단계';

export const ImageGenerationSettings__swap_width_and_height = (): string => '너비와 높이 바꾸기';

export const ImageGenerationSettings__webp = (): string => 'WebP';

export const ImageGenerationSettings__width = (): string => '너비';

export const ImageGenerationViewer__close_preview = (): string => '미리보기 닫기';

export const ImageGenerationViewer__details = (): string => "Details and actions";

export const ImageGenerationViewer__image_preview = (): string => '이미지 보기';

export const ImageGenerationViewer__next_image = (): string => '다음 이미지';

export const ImageGenerationViewer__previous_image = (): string => '이전 이미지';

export const ImageGenerationViewer__reset_view = (): string => '이미지 맞춤';

export const ImageGenerationViewer__zoom_in = (): string => '확대';

export const ImageGenerationViewer__zoom_out = (): string => '축소';

export const ImageGenerationWorkspace__generate_without_saving = (): string => "이 작업 공간에서 저장하지 않고 생성";

export const ImageHistoryImage__could_not_load_image = (): string => '이미지를 불러올 수 없습니다.';

export const ImageHistoryImage__image_unavailable = (): string => '이 이미지 파일을 찾을 수 없습니다.';

export const ImageHistoryImage__loading_image = (): string => '이미지 불러오는 중…';

export const ImageHostModelDirectories__browser_storage = (): string => '브라우저 저장소 (OPFS)';

export const ImageHostModelDirectories__browser_storage_unavailable = (): string => '이 브라우저에서는 브라우저 저장소(OPFS)에 모델을 다운로드할 수 없습니다.';

export const ImageHostModelDirectories__choose_folder_above_owner = (): string => 'Hugging Face 소유자 폴더들을 포함하는 상위 폴더를 선택하세요. 각 저장소의 파일 경로는 그대로 유지합니다.';

export const ImageHostModelDirectories__download_to = (): string => '다운로드 위치';

export const ImageHostModelDirectories__example_folder_layout = (): string => '폴더 및 파일 이름 예시';

export const ImageHostModelDirectories__folder_access = ({ access }: { access: 'readwrite' | 'read' | 'prompt' | 'missing' | 'error' | 'unsupported' }): string => ({
  readwrite: '읽기 및 쓰기 가능',
  read: '쓰기 권한 필요',
  prompt: '권한 필요',
  missing: '폴더를 다시 선택하세요',
  error: '폴더에 접근할 수 없음',
  unsupported: '이 브라우저 또는 빌드에서 사용할 수 없음',
})[access];

export const ImageHostModelDirectories__link_folder = (): string => '폴더 연결';

export const ImageHostModelDirectories__linked_folder = (): string => '연결된 폴더';

export const ImageHostModelDirectories__linked_folders = ({ count }: { count: number }): string => `연결된 폴더 (${count})`;

export const ImageHostModelDirectories__linked_folders_unavailable = (): string => '이 브라우저 또는 빌드에서는 폴더를 연결할 수 없습니다.';

export const ImageHostModelDirectories__reconnect = (): string => '다시 연결';

export const ImageHostModelDirectories__unlink = (): string => '연결 해제';

export const ImageHostModelDirectories__unlink_keeps_files = (): string => '연결을 해제해도 폴더의 파일은 삭제되지 않습니다.';

export const ImageInferenceLocation__compute_with = (): string => "계산에 사용할 대상";

export const ImageInferenceLocation__connect_in_rpc_settings = (): string => "생성하기 전에 Naidan RPC 설정에서 명시적으로 연결하세요.";

export const ImageInferenceLocation__explicit_model_configuration = (): string => "명시적 모델 구성";

export const ImageInferenceLocation__list_remote_models = (): string => "원격 모델 목록 가져오기";

export const ImageInferenceLocation__refresh_connections = (): string => "연결 목록 새로고침";

export const ImageInferenceLocation__remote_model = (): string => "원격 모델";

export const ImageInferenceLocation__remote_models_are_read_only = (): string => "원격 기기에 이미 있는 모델 파일만 선택할 수 있습니다. 다운로드, 가져오기, 제공자 설정 변경은 의도적으로 제공하지 않습니다.";

export const ImageInferenceLocation__this_device = (): string => "이 기기";

export const ImageInferenceLocation__use_configuration = (): string => "이 구성 사용";

export const ImageInfoDisplay__copy_prompt = (): string => '프롬프트 복사';

export const ImageInfoDisplay__copy_seed = (): string => '시드 복사';

export const ImageInfoDisplay__image_info = (): string => '이미지 정보';

export const ImageInfoDisplay__prompt = (): string => '프롬프트';

export const ImageInfoDisplay__seed = (): string => '시드';
