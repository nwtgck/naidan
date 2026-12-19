export const ImageInfoDisplay__size = (): string => '크기';

export const ImageInfoDisplay__steps = (): string => '단계';

export const ImageInputControls__add_reference_images = (): string => "참조 이미지 추가";

export const ImageInputControls__change_strength = (): string => "변경 강도";

export const ImageInputControls__choose_image = (): string => "이미지 선택";

export const ImageInputControls__choose_png_jpeg_or_webp = (): string => "비어 있지 않은 PNG, JPEG 또는 WebP 이미지를 선택하세요.";

export const ImageInputControls__clipboard_failed = (): string => "Could not read the clipboard. Check browser permissions or focus this area and use Ctrl+V or ⌘V.";

export const ImageInputControls__clipboard_no_image = (): string => "There is no PNG, JPEG or WebP image on the clipboard.";

export const ImageInputControls__clipboard_unavailable = (): string => "Clipboard reading is unavailable. Focus this area and use Ctrl+V or ⌘V instead.";

export const ImageInputControls__drop_image_here = (): string => "여기에 이미지를 놓거나 파일을 선택하세요";

export const ImageInputControls__expand_image = (): string => "이미지 확대";

export const ImageInputControls__image_count = ({ count }: { count: number }): string => `이미지 ${count}개`;

export const ImageInputControls__initial_image = (): string => "초기 이미지 (이미지에서 생성)";

export const ImageInputControls__initial_image_help = (): string => "초기 이미지는 출력 크기로 조정됩니다. 강도가 높을수록 더 많이 바뀝니다. 투명 픽셀에는 흰색 배경을 사용합니다.";

export const ImageInputControls__input_images = (): string => "입력 이미지";

export const ImageInputControls__model_support_required = (): string => "참조 이미지는 이미지 조건을 지원하도록 학습된 모델이 필요합니다. 생성 성공만으로 참조 사용을 확인할 수는 없습니다. 초기 이미지와 참조 이미지를 함께 사용할 수 있습니다.";

export const ImageInputControls__move_earlier = (): string => "앞으로";

export const ImageInputControls__move_later = (): string => "뒤로";

export const ImageInputControls__paste_help = (): string => "Focus this area and paste an image with Ctrl+V or ⌘V. Plain text is not imported.";

export const ImageInputControls__paste_image = (): string => "Paste image";

export const ImageInputControls__preview_unavailable = (): string => "이 이미지를 미리 볼 수 없습니다. 다른 이미지를 선택하세요.";

export const ImageInputControls__reading_clipboard = (): string => "Reading clipboard…";

export const ImageInputControls__reference_images = (): string => "참조 이미지 (생성 조건)";

export const ImageInputControls__reference_images_help = (): string => "참조 이미지는 이 순서대로 모델에 전달됩니다. 이미지 지원 여부는 모델마다 다릅니다.";

export const ImageInputControls__remove = (): string => "삭제";

export const ImageInputControls__replace_image = (): string => "교체";

export const ImageLoraControls__add_adapter = (): string => "어댑터 추가";

export const ImageLoraControls__choose_adapters_for_selected_model = (): string => '선택한 모델용 어댑터를 지정하세요. 이미지 생성 성공이 LoRA 적용을 의미하지는 않습니다. 디버그 모드에서 실행 로그를 확인할 수 있습니다. 선택 내용은 저장되지 않습니다.';

export const ImageLoraControls__choose_files = (): string => '파일 선택';

export const ImageLoraControls__choose_saved_adapter = (): string => "저장된 어댑터 선택";

export const ImageLoraControls__choose_up_to_16_gguf_or_safetensors_files = (): string => '비어 있지 않은 GGUF 또는 safetensors 파일을 최대 16개 선택하세요.';

export const ImageLoraControls__enabled = (): string => '사용';

export const ImageLoraControls__lora_adapters = (): string => 'LoRA';

export const ImageLoraControls__remove = (): string => '제거';

export const ImageLoraControls__saved_adapter_compatibility_unverified = (): string => "선택한 모델과의 호환성은 확인되지 않았습니다. 직접 선택한 어댑터만 추가됩니다.";

export const ImageLoraControls__saved_adapters = (): string => "저장된 어댑터";

export const ImageLoraControls__selected_adapters = ({ count }: { count: number }): string => `${count}개 활성화`;

export const ImageLoraControls__strength = (): string => '강도';

export const ImageModelCatalog__checking_saved_models = (): string => '저장된 모델을 확인하고 있습니다. 확인이 끝나면 다운로드할 수 있습니다.';

export const ImageModelCatalog__download_queue = (): string => "다운로드 대기열";

export const ImageModelCatalog__int8_convrot_download_and_use_are_unavailable = (): string => '현재 이미지 생성 엔진은 INT8 ConvRot을 지원하지 않으므로 앱에서 이 구성을 다운로드하거나 사용할 수 없습니다.';

export const ImageModelCatalog__optional_lora = (): string => "선택적 LoRA";

export const ImageModelCatalog__queued = (): string => "대기 중";

export const ImageModelCatalog__recommended = (): string => '권장';

export const ImageModelCatalog__reference_style_lora_help = (): string => "Krea 2 Turbo용 스타일 참조/편집 어댑터입니다. 참조 이미지가 필요합니다. 다운로드 후 LoRA 설정에서 직접 추가하세요. 네이티브 적용은 확인되지 않았습니다.";

export const ImageModelCatalog__saved_choose_in_lora_controls = (): string => "저장됨 — LoRA 설정에서 선택";

export const ImageModelCatalog__update_the_image_engine_to_use_this_quantization = (): string => '앱에서 이 양자화 모델을 다운로드하고 사용하려면 이미지 생성 엔진을 업데이트해야 합니다.';

export const ImageModelLocalFileRecovery__add_image_model_files_then_select_the_model = (): string => 'Add image model files already on your device or link their folder, then select the model in image generation.';

export const ImageModelLocalFileRecovery__could_not_open_local_image_model_files = (): string => 'Could not open the local image model files.';

export const ImageModelNumberInput__automatic = (): string => '자동';

export const ImageModelNumberInput__fixed = (): string => '고정';

export const ImageModelNumberInput__model_recommended_value = (): string => '모델 권장값';

export const ImageModelNumberInput__naidan_standard_value = (): string => 'Naidan 기본값';

export const ImageModelPicker__choose_a_model = (): string => "모델 선택";

export const ImageModelPicker__search_choices = (): string => "항목 검색";

export const ImageModelPicker__use_built_in_component = (): string => '모델에 포함된 구성 요소 사용';

export const ImageNumberPreferenceMenu__change_with_model = (): string => '모델에 맞게 변경';

export const ImageNumberPreferenceMenu__keep_using_this_number = (): string => '이 숫자를 계속 사용';

export const ImagePendingHistory__discard = (): string => "저장되지 않은 데이터 삭제";

export const ImagePendingHistory__discard_warning = (): string => "저장되지 않은 이 이미지를 삭제할까요? 저장된 이미지는 삭제되지 않습니다.";

export const ImagePendingHistory__download_image = (): string => "이미지 다운로드";

export const ImagePendingHistory__save_without_generating_again = (): string => "다시 생성하지 않고 원본 이미지를 다시 저장합니다. 이 브라우저 탭을 닫으면 저장되지 않은 이미지가 사라집니다.";

export const ImagePendingHistory__unsaved_images = (): string => "저장되지 않은 이미지";

export const ImagePendingRuns__completion_unconfirmed = (): string => "완료가 확인되지 않았습니다. 저장해도 이 실행이 성공한 것으로 처리되지 않습니다.";

export const ImagePendingRuns__discard_pending_save = (): string => "저장 대기 데이터 삭제";

export const ImagePendingRuns__discard_warning = (): string => "저장 대기 데이터를 삭제할까요? 저장되지 않은 데이터가 사라집니다. 이미 저장된 이미지는 삭제되지 않습니다.";

export const ImagePendingRuns__download_image = (): string => "이미지 다운로드";

export const ImagePendingRuns__run_information_pending = (): string => "생성 상태가 저장되지 않았습니다. 이미지 데이터는 이미 저장되었을 수 있습니다.";

export const ImagePendingRuns__save_without_generating_again = (): string => "다시 생성하지 않고 원래 저장소에 저장을 재시도합니다. 이 탭을 닫으면 저장되지 않은 데이터가 사라집니다.";

export const ImagePendingRuns__unsaved_runs = (): string => "저장되지 않은 생성 결과";

export const ImageRecoveredOutputs__discard_image = (): string => "회수한 이미지 버리기";

export const ImageRecoveredOutputs__discard_warning = (): string => "회수한 이미지를 메모리에서 버릴까요? 이미 저장된 이미지는 삭제되지 않습니다. 진행 중인 저장이 끝날 때까지 기다려 주세요.";

export const ImageRecoveredOutputs__download_image = (): string => "이미지 다운로드";

export const ImageRecoveredOutputs__managed_by_pending_run = (): string => "이 이미지는 저장되지 않은 실행에 포함되어 있습니다. 저장 재시도나 실행 폐기는 미저장 실행 패널에서 하세요.";

export const ImageRecoveredOutputs__recovery_explanation = (): string => "이미지 데이터는 모두 수신했지만 생성 완료를 확인하지 못했습니다. 저장하거나 다운로드해도 실행이 성공한 것으로 처리되지 않습니다. 작업 공간을 닫아도 데이터는 유지되지만 이 브라우저 탭을 닫으면 사라집니다.";

export const ImageRecoveredOutputs__unconfirmed = (): string => "완료 확인 안 됨";

export const ImageRecoveredOutputs__unconfirmed_images = (): string => "회수한 이미지 — 완료 확인 안 됨";

export const ImageRemoteModelConfiguration__select_automatically = (): string => "자동으로 선택";

export const ImageRepositoryImport__choose_files = (): string => "모델 파일 선택";

export const ImageRepositoryImport__drop_help = (): string => "모델 폴더 또는 GGUF나 safetensors 파일을 여기에 놓으세요.";

export const ImageSamplingReceipt__name_not_reported = (): string => '이름 기록 없음';

export const ImageSamplingReceipt__used_for_generation = (): string => '생성에 사용된 설정';

export const ImageVaeTileSizeInput__automatic = (): string => '자동';

export const ImageVaeTileSizeInput__fixed = (): string => '고정';

export const ImportExportModal__add_new = (): string => '새로 추가';

export const ImportExportModal__also_in_this_zip = (): string => "이 ZIP에 포함된 기타 데이터";

export const ImportExportModal__analyzing_file = (): string => '파일 분석 중...';

export const ImportExportModal__append_keeps_current_data = (): string => '현재 데이터를 그대로 유지하면서 ZIP 파일의 새 항목을 추가합니다.';

export const ImportExportModal__append_merge = (): string => '추가(병합)';

export const ImportExportModal__append_preset = (): string => '프리셋 추가';

export const ImportExportModal__append_restores_initial_settings = (): string => '아직 초기 설정을 사용 중이면 추가 모드에서도 ZIP의 설정을 복원합니다.';

export const ImportExportModal__back = (): string => '뒤로';

export const ImportExportModal__back_to_menu = (): string => '← 메뉴로 돌아가기';

export const ImportExportModal__base64_contains_the_same_zip_data_without_a_url = (): string => "Prepare the same selected ZIP data as a Base64 string, then copy it. The data is not placed in a URL.";

export const ImportExportModal__base64_copied = (): string => "Base64 copied.";

export const ImportExportModal__base64_string = (): string => "Base64 string";

export const ImportExportModal__cancel = (): string => '취소';

export const ImportExportModal__chat_count = ({ count }: { count: number }): string => (
  `채팅 ${count}개`
);

export const ImportExportModal__chat_title_prefix = (): string => '채팅 제목 접두사';

export const ImportExportModal__chats = (): string => '채팅';

export const ImportExportModal__compressing_data = (): string => '데이터 압축 중...';

export const ImportExportModal__content_preview = (): string => '콘텐츠 미리 보기';

export const ImportExportModal__copy_base64 = (): string => "Copy Base64";

export const ImportExportModal__copy_zip_as_base64 = (): string => "Copy ZIP as Base64";

export const ImportExportModal__could_not_copy_base64 = (): string => "Could not copy Base64.";

export const ImportExportModal__could_not_prepare_base64 = (): string => "Could not prepare Base64.";

export const ImportExportModal__could_not_read_base64_zip = (): string => "Could not read the ZIP from Base64.";

export const ImportExportModal__custom_click_to_reset = (): string => '사용자 지정(클릭하여 재설정)';

export const ImportExportModal__default_marker = (): string => '(기본값)';

export const ImportExportModal__default_model = (): string => '기본 모델';

export const ImportExportModal__download_full_backup = (): string => "Naidan 데이터를 ZIP 백업으로 다운로드합니다.";

export const ImportExportModal__download_zip = (): string => 'ZIP 다운로드';

export const ImportExportModal__drop_one_zip_at_a_time = (): string => 'ZIP 파일을 한 번에 하나씩 끌어다 놓으세요.';

export const ImportExportModal__error = (): string => '오류';

export const ImportExportModal__exclude_chat_files = (): string => "채팅 파일 제외";

export const ImportExportModal__exclude_chat_history = (): string => '채팅 기록 제외';

export const ImportExportModal__exclude_chats = (): string => '채팅 제외';

export const ImportExportModal__experimental = (): string => '실험적';

export const ImportExportModal__export = (): string => '내보내기';

export const ImportExportModal__export_failed = (): string => '내보내기 실패';

export const ImportExportModal__export_now = (): string => '지금 내보내기';

export const ImportExportModal__export_options = (): string => '내보내기 옵션';

export const ImportExportModal__export_successful = (): string => '내보내기 성공!';

export const ImportExportModal__failed_to_analyze_file = (): string => '파일 분석 실패';

export const ImportExportModal__filename_tag_example = (): string => '예: before-update';

export const ImportExportModal__filename_tag_optional = (): string => '파일 이름 태그(선택 사항)';

export const ImportExportModal__files = (): string => '파일';

export const ImportExportModal__folders = (): string => "폴더";

export const ImportExportModal__global_system_prompt = (): string => '전역 시스템 프롬프트';

export const ImportExportModal__group_name_prefix = (): string => '그룹 이름 접두사';

export const ImportExportModal__groups = (): string => '그룹';

export const ImportExportModal__ignore = (): string => '무시';

export const ImportExportModal__image_generation_data = (): string => "이미지 생성 데이터";

export const ImportExportModal__image_generation_files_are_still_included = (): string => "저장된 이미지 생성에 사용된 파일은 ZIP에 계속 포함됩니다.";

export const ImportExportModal__import = (): string => '가져오기';

export const ImportExportModal__import_export = (): string => '가져오기 / 내보내기';

export const ImportExportModal__import_failed = (): string => '가져오기 실패';

export const ImportExportModal__import_successful = (): string => '가져오기 성공!';

export const ImportExportModal__importing_data = (): string => '데이터 가져오는 중...';

export const ImportExportModal__keep_current = (): string => '현재 값 유지';

export const ImportExportModal__linked_folders_need_access_on_this_device = (): string => "연결된 폴더의 파일은 해당 폴더에 그대로 남습니다. 복원된 링크를 사용하려면 이 기기에서 폴더에 접근할 수 있어야 합니다.";

export const ImportExportModal__lm_parameters = (): string => 'LM 매개변수(온도 등)';

export const ImportExportModal__mode_and_data_strategy = (): string => '모드 및 데이터 전략';

export const ImportExportModal__model_graph_definitions = (): string => "모델 그래프 정의";

export const ImportExportModal__next = (): string => '다음';

export const ImportExportModal__no_settings_or_profiles = (): string => '이 백업에서 설정 또는 프로필을 찾을 수 없습니다.';

export const ImportExportModal__output_filename = (): string => '출력 파일 이름';

export const ImportExportModal__overwrite = (): string => '덮어쓰기';

export const ImportExportModal__paste_base64_to_import = (): string => "Paste Base64 to import";

export const ImportExportModal__paste_the_base64_zip_to_review_before_importing = (): string => "Paste the copied Base64 string. Review the restored ZIP and import settings before importing.";

export const ImportExportModal__portable_data = (): string => '휴대용 데이터';

export const ImportExportModal__prepare_base64 = (): string => "Prepare Base64";

export const ImportExportModal__preparing_base64 = (): string => "Preparing Base64…";

export const ImportExportModal__profiles = (): string => '프로필';

export const ImportExportModal__provider_profiles = (): string => '프로바이더 프로필';

export const ImportExportModal__read_base64 = (): string => "Read Base64";

export const ImportExportModal__ready_to_export = (): string => '내보내기 준비 완료';

export const ImportExportModal__replace_clears_current_data = (): string => "현재 채팅, 설정, 워크플로, 이미지 생성 데이터, 브라우저 폴더, 폴더 링크, 모델 그래프 정의 및 RPC 연결을 지운 뒤 ZIP의 데이터를 복원합니다. ZIP에 없는 현재 항목은 삭제됩니다.";

export const ImportExportModal__replace_restore = (): string => '교체(복원)';

export const ImportExportModal__restore_if_initial = (): string => '변경하지 않았으면 복원';

export const ImportExportModal__restore_preset = (): string => '프리셋 복원';

export const ImportExportModal__rpc_connections = (): string => "RPC 연결";

export const ImportExportModal__rpc_private_keys_stay_in_the_original_browser = (): string => "RPC 개인 키는 키를 생성한 브라우저에 그대로 남습니다.";

export const ImportExportModal__settings_and_profiles = (): string => '설정 및 프로필';

export const ImportExportModal__title_generation_model = (): string => '제목 생성 모델';

export const ImportExportModal__untitled_chat = (): string => '제목 없는 채팅';

export const ImportExportModal__upload_backup_to_restore_or_merge = (): string => '데이터를 복원하거나 병합하려면 백업 ZIP을 선택하거나 여기에 끌어다 놓으세요.';

export const ImportExportModal__url_and_http_headers = (): string => 'URL 및 HTTP 헤더';

export const ImportExportModal__verifying_integrity = (): string => '무결성 확인 중...';

export const ImportExportModal__view_in_file_explorer = (): string => '파일 탐색기에서 보기';

export const ImportExportModal__workflow_run_history = (): string => "워크플로 실행 기록";

export const ImportExportModal__workflows = (): string => "워크플로";

export const ImportExportModal__zip_may_include_connection_credentials = (): string => "ZIP에 연결 설정에 저장된 인증 정보가 포함될 수 있습니다.";

export const ImportExportService__export_dump_failed = (): string => '덤프 내보내기 실패';

export const ImportExportService__invalid_zip_file = (): string => '잘못된 ZIP 파일';

export const LanguageSelector__language = (): string => '언어';

export const LauncherSettings__could_not_save_display_settings = (): string => '표시 설정을 저장하지 못했습니다. 다시 시도해 주세요.';

export const LauncherSettings__only_changes_visibility_on_home_and_in_the_launcher = (): string => '홈과 런처에서 항목을 표시할지만 변경합니다.';

export const LauncherSettings__show_unimplemented_launcher_entries = (): string => '아직 구현되지 않은 런처 항목 표시';

export const LlamaCppBrowserArchitectureSettings__applies_on_next_qwen4_use = (): string => '호환되는 Qwen4 모델을 다음에 사용할 때 적용됩니다. 생성이 크게 느려지면 이 설정을 꺼 보세요.';

export const LlamaCppBrowserArchitectureSettings__could_not_save_optimization_settings = (): string => '추론 최적화 설정을 저장할 수 없습니다.';

export const LlamaCppBrowserArchitectureSettings__optimize_qwen4_inference = (): string => 'Qwen4 추론 최적화';

export const LlamaCppBrowserDeletionDialog__also_delete_shared_multimodal_files = (): string => "공유 멀티모달 파일도 삭제";

export const LlamaCppBrowserDeletionDialog__other_variants_will_lose_multimodal_support = (): string => "이 저장소의 다른 모델도 이 파일을 사용합니다. 삭제하면 해당 모델의 멀티모달 기능도 사용할 수 없습니다.";

export const LlamaCppBrowserDownloadDestination__browser_storage = (): string => '브라우저 저장소 (OPFS)';

export const LlamaCppBrowserDownloadDestination__download_to = (): string => '다운로드 위치';

export const LlamaCppBrowserDownloadDestination__linked_folder = (): string => '연결된 폴더';

export const LlamaCppBrowserDownloadDestination__not_linked = (): string => 'Not linked';

export const LlamaCppBrowserDownloadDestination__reconnect_in_folder_settings = (): string => 'Open Link folder beside a download destination to reconnect.';

export const LlamaCppBrowserDownloadSources__copy_failed = (): string => "복사하지 못했습니다. URL을 선택하여 직접 복사하세요.";

export const LlamaCppBrowserDownloadSources__copy_url = (): string => "URL 복사";

export const LlamaCppBrowserDownloadSources__current_file = (): string => "현재 처리 중인 파일";

export const LlamaCppBrowserDownloadSources__files_and_sources = (): string => "파일 및 다운로드 출처";

export const LlamaCppBrowserDownloadSources__request_urls_help = (): string => "Naidan이 요청하는 파일 URL입니다.";

export const LlamaCppBrowserDownloadSources__revision = (): string => "리비전";

export const LlamaCppBrowserDownloadSources__url_copied = (): string => "URL을 복사했습니다.";

export const LlamaCppBrowserErrorDetails__copied = (): string => "복사됨";

export const LlamaCppBrowserErrorDetails__copy_details = (): string => "세부정보 복사";

export const LlamaCppBrowserErrorDetails__copy_failed_select_the_text = (): string => "복사할 수 없습니다. 텍스트를 선택하여 복사하세요.";

export const LlamaCppBrowserErrorDetails__details = (): string => "세부정보";
