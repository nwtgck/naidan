export const naidanRpc__responder = (): string => "연결 대기";

export const naidanRpc__rpc_connections_stopped = (): string => "RPC 연결이 중지되었습니다.";

export const naidanRpc__save_connection = (): string => "연결하지 않고 연결 설정 저장";

export const naidanRpc__saved = (): string => "신뢰 및 연결 설정이 저장됨";

export const naidanRpc__saving = (): string => "저장 중…";

export const naidanRpc__server = (): string => "Piping Server 오리진";

export const naidanRpc__start = (): string => "페어링 시작";

export const naidanRpc__stop_not_confirmed_check_managing_tab = (): string => "중지를 확인할 수 없습니다. 연결을 관리하는 탭을 확인하세요.";

export const naidanRpc__stopping = (): string => "중지 중, 진행 중인 작업이 끝나기를 기다리는 중";

export const naidanRpc__summary = (): string => "다른 Naidan에 연결하고 제공할 기능을 선택하세요. 통신 내용은 Naidan 간에 암호화됩니다.";

export const naidanRpc__temporary = (): string => "이번 연결에만 적용";

export const naidanRpc__title = (): string => "Naidan RPC";

export const naidanRpc__transport = (): string => "통신 방식";

export const naidanRpc__use_help = (): string => "채팅 설정이나 이미지 생성의 계산 대상에서 이 연결을 선택하세요. 원격 기능의 제공 여부는 상대가 결정합니다.";

export const naidanRpc__waiting_for_capacity = (): string => "이 서버의 연결 슬롯이 비기를 기다리고 있습니다";

export const stableDiffusionCppBrowser__add_models = (): string => "모델 추가";

export const stableDiffusionCppBrowser__advanced_parameters = (): string => "고급 매개변수";

export const stableDiffusionCppBrowser__advanced_parameters_help = (): string => "auto는 모델 기본값을 사용합니다. 시드 -1은 무작위입니다. Qwen Image 2.1의 접두사 캐시는 많은 메모리를 사용할 수 있으며, 모델 인수 qwen_image_2_1_prefix_cache=false로 비활성화할 수 있습니다.";

export const stableDiffusionCppBrowser__apply_recommended_settings = (): string => "권장 설정 적용";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__artifact_not_installed = (): string => "Image runtime artifacts are not installed in this Naidan build. See the feature README for the lcore artifact installation step.";

export const stableDiffusionCppBrowser__bf16_retention_requires_an_updated_image_engine = (): string => "가중치를 BF16으로 유지하려면 이미지 생성 엔진을 업데이트해야 합니다.";

export const stableDiffusionCppBrowser__bf16_weight_conversion = (): string => "BF16 가중치 변환";

export const stableDiffusionCppBrowser__bf16_weight_conversion_help = (): string => "F32는 BF16 값을 보존하며 해당 가중치 메모리를 두 배로 사용합니다. F16은 같은 메모리를 사용하지만 정밀도와 수치 범위가 줄어들 수 있습니다. 기존 양자화는 변경되지 않습니다.";

export const stableDiffusionCppBrowser__bf16_weight_storage = (): string => "BF16 가중치 저장 형식";

export const stableDiffusionCppBrowser__bf16_weight_storage_help = (): string => "F32는 BF16 값을 유지하며 가중치 메모리를 두 배로 사용합니다. F16은 메모리를 절약하지만 정밀도와 수치 범위가 줄어들 수 있습니다. BF16은 지원되는 행렬 및 임베딩 가중치를 유지하며 정규화 가중치와 편향에는 F32가 사용될 수 있습니다. 기존 양자화는 변경하지 않습니다.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__cancel = (): string => "Cancel";

export const stableDiffusionCppBrowser__cancel_wait_help = (): string => "모델을 유지하려면 현재 네이티브 작업이 안전하게 반환될 때까지 기다립니다. 강제 종료하면 모델을 해제합니다.";

export const stableDiffusionCppBrowser__cancelled = (): string => "생성을 중지했습니다.";

export const stableDiffusionCppBrowser__catalog_download = (): string => "파일 다운로드";

export const stableDiffusionCppBrowser__catalog_drop_help = (): string => "위의 저장소별 폴더 세 개를 만들고 내부 경로를 그대로 유지하세요. 공통 상위 폴더가 아닌 세 폴더를 함께 또는 하나씩 로컬 라이브러리에 드롭하세요. 확산 모델을 선택하면 가져온 다른 저장소에서도 호환 구성 요소를 찾습니다.";

export const stableDiffusionCppBrowser__catalog_file_notice = (): string => "선택한 파일만 다운로드합니다. 각 배포처의 이용 조건을 확인하세요. 크기는 저장 공간의 예상치입니다.";

export const stableDiffusionCppBrowser__catalog_help = (): string => "확산 모델, 이미지 디코더와 텍스트 인코더를 선택하세요. 다운로드 후 선택은 선택한 파일만 로컬 저장소에 받습니다. 카탈로그 열기와 옵션 변경은 통신하지 않습니다. 저장된 파일은 오프라인으로 선택합니다.";

export const stableDiffusionCppBrowser__catalog_layout = (): string => "로컬 폴더 구성";

export const stableDiffusionCppBrowser__catalog_qwen_image = (): string => "텍스트 기반 생성에는 확산 모델, Qwen Image 2.1 전용 VAE, Qwen3-VL-8B 텍스트 인코더의 세 파일이 필요합니다. 이전 Qwen Image VAE는 사용할 수 없습니다. 텍스트 기반 생성에는 mmproj가 필요하지 않으며 이 화면은 이미지 편집을 지원하지 않습니다.";

export const stableDiffusionCppBrowser__catalog_source = (): string => "파일 및 이용 조건";

export const stableDiffusionCppBrowser__catalog_title = (): string => "모델 카탈로그";

export const stableDiffusionCppBrowser__catalog_validation = (): string => "상위 프로젝트의 지원 구성을 바탕으로 한 후보이며 브라우저 생성 동작을 보장하지 않습니다. 동작과 메모리 사용량은 환경에 따라 달라집니다. 표기된 크기는 대략적인 다운로드 용량이며 필요한 GPU 메모리가 아닙니다.";

export const stableDiffusionCppBrowser__catalog_z_image = (): string => "확산 모델, Z-Image/FLUX.1 호환 VAE, Qwen3-4B 텍스트 인코더의 세 파일이 필요합니다. 우선 8단계와 가이던스 1로 시도하세요. 아래 VAE는 Z-Image 배포 파일입니다.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__check_inputs = (): string => "Check the selected files and parameter ranges.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__checkpoint = (): string => "Self-contained checkpoint";

export const stableDiffusionCppBrowser__choose_repository_folder = (): string => "폴더 선택";

export const stableDiffusionCppBrowser__clear_previews = (): string => "미리보기 지우기";

export const stableDiffusionCppBrowser__clear_results = (): string => "결과 지우기";

export const stableDiffusionCppBrowser__clip_g_file = (): string => "CLIP-G 텍스트 인코더";

export const stableDiffusionCppBrowser__clip_l_file = (): string => "CLIP-L 텍스트 인코더";

export const stableDiffusionCppBrowser__companion_files_help = (): string => "수동 파일은 자동 구성 선택을 사용하지 않습니다. 지원되는 GGUF 또는 safetensors를 지정하세요. 샤드와 인덱스는 위에서 전체 폴더를 가져오세요.";

export const stableDiffusionCppBrowser__component_evidence_help = (): string => "자동 선택은 텐서 구조를 사용합니다. 구조가 같은 파생 모델도 결과가 달라질 수 있습니다. 이 텍스트 이미지 생성 화면에서는 편집용 프로젝터를 사용하지 않습니다.";

export const stableDiffusionCppBrowser__component_required = (): string => "필수";

export const stableDiffusionCppBrowser__components_detected = (): string => "모델 구성 요소";

export const stableDiffusionCppBrowser__conditioning_cache = (): string => "조건화 캐시 항목 수";

export const stableDiffusionCppBrowser__copy_logs = (): string => "로그 복사";

export const stableDiffusionCppBrowser__debug_help = (): string => "생성 버튼 옆에서 시작 전에 활성화하면 생성·스텝별 경과 시간, 전송량, 기존 GPU 대기를 기록합니다. 대기 시간은 GPU 연산 시간이 아니며 서로 겹칠 수 있으므로 단순 합산하지 마세요. 로그는 용량 제한을 두고 기기에만 보관합니다. 프롬프트와 토큰 출력은 숨기지만 공유 전 파일명 등 기술 정보를 확인하세요.";

export const stableDiffusionCppBrowser__debug_mode = (): string => "디버그 모드 (상세 로그)";

export const stableDiffusionCppBrowser__decoding_image = (): string => '이미지 복원 중…';

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__diagnostics = (): string => "Diagnostics";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__diffusion_file = (): string => "Diffusion model file";

export const stableDiffusionCppBrowser__distilled_guidance = (): string => "증류 가이던스";

export const stableDiffusionCppBrowser__download_and_select = (): string => "다운로드 후 선택";

export const stableDiffusionCppBrowser__download_cancelled = (): string => "다운로드를 취소했습니다. 완료된 파일은 유지되며 미완료 파일은 재시도 시 처음부터 받습니다.";

export const stableDiffusionCppBrowser__download_complete = (): string => "다운로드됨";

export const stableDiffusionCppBrowser__download_failed = (): string => "다운로드 실패. 아래 라이브러리 오류를 확인하세요. 기존 파일은 덮어쓰지 않았습니다.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__download_png = (): string => "Download PNG";

export const stableDiffusionCppBrowser__downloaded_but_incomplete = (): string => "파일은 저장되었지만 필수 모델 구성을 확인하지 못했습니다. 검사 결과를 확인하세요.";

export const stableDiffusionCppBrowser__downloading_selected = (): string => "다운로드 중…";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__encoding = (): string => "Encoding image…";

export const stableDiffusionCppBrowser__experimental_local_workspace = (): string => "브라우저에서 로컬로 이미지를 생성합니다.";

export const stableDiffusionCppBrowser__file_count = ({ count }: { count: number }): string => `파일 ${count}개`;

export const stableDiffusionCppBrowser__files_available = ({ available, total }: { available: number, total: number }): string => `${available}/${total} 준비됨`;

export const stableDiffusionCppBrowser__filter_components = (): string => "파일·저장소 필터";

export const stableDiffusionCppBrowser__flash_attention = (): string => "Flash Attention (실험적)";

export const stableDiffusionCppBrowser__force_stop = (): string => "강제 종료 및 모델 해제";

export const stableDiffusionCppBrowser__gallery_budget = (): string => "개수 제한이나 메모리 예산(결과 256 MiB, 미리보기 64 MiB)을 초과하면 오래된 이미지부터 해제합니다. 필요한 이미지는 저장하세요.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__generate = (): string => "Generate";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__generated_images = (): string => "Generated images";

export const stableDiffusionCppBrowser__generation_time = (): string => "시간";

export const stableDiffusionCppBrowser__gpu_budget = (): string => "GPU 작업 메모리 목표(MiB)";

export const stableDiffusionCppBrowser__gpu_budget_help = (): string => "비워 두면 관리 예산 없이 장치의 할당 제한을 따릅니다. 선택적으로 지정하는 예산은 상주 가중치와 작업 버퍼에 적용되며 모델 파일 크기 제한이 아닙니다. 너무 작으면 생성이 실패하거나 전송이 늘어날 수 있으며, 더 큰 값이 가용 메모리를 보장하지는 않습니다. Wasm32에서 지정하는 예산은 4096 MiB 미만이어야 합니다.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__guidance = (): string => "Guidance scale";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__height = (): string => "Height";

export const stableDiffusionCppBrowser__history_is_temporary = (): string => "이미지는 이 페이지에서 임시로 유지됩니다. 페이지를 떠나기 전에 필요한 이미지를 저장하세요.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__hosted_build_required = (): string => "This experiment currently requires the hosted version. Other Naidan features remain available in the standalone version.";

export const stableDiffusionCppBrowser__image_generation_lab = (): string => '이미지 생성';

export const stableDiffusionCppBrowser__import_models = (): string => "로컬 모델 추가";

export const stableDiffusionCppBrowser__import_repository_help = (): string => "모델 폴더를 여기에 놓거나 선택하여 추가하세요.";

export const stableDiffusionCppBrowser__importing_repository = (): string => "저장소를 로컬 저장소에 복사 중…";

export const stableDiffusionCppBrowser__incompatible_candidate = (): string => "선택 불가";

export const stableDiffusionCppBrowser__incomplete_components = (): string => "필수 모델 구성을 선택하세요.";

export const stableDiffusionCppBrowser__inspection_issues = (): string => "확인이 필요한 파일";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__jspi_unavailable = (): string => "This browser does not expose JSPI (JavaScript Promise Integration). Select the Asyncify profile.";

export const stableDiffusionCppBrowser__keep_model_loaded = (): string => "생성 후 모델 유지";

export const stableDiffusionCppBrowser__keep_previews = (): string => "미리보기 기록 유지";

export const stableDiffusionCppBrowser__listing_repositories = (): string => "저장된 모델 파일을 나열하는 중…";

export const stableDiffusionCppBrowser__lm_file = (): string => "텍스트 인코더(언어 모델)";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__loading_model = (): string => "Loading model…";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__loading_runtime = (): string => "Loading runtime…";

export const stableDiffusionCppBrowser__local_files_only = (): string => "모델은 명시적인 작업으로만 받습니다. 생성은 로컬 파일을 읽으며 누락된 구성 요소를 자동으로 받지 않습니다.";

export const stableDiffusionCppBrowser__local_library = (): string => "로컬 모델 저장소";

export const stableDiffusionCppBrowser__logs_copied = (): string => "로그를 복사했습니다.";

export const stableDiffusionCppBrowser__logs_copy_failed = (): string => "클립보드 접근 실패. 로그 저장을 사용하세요.";

export const stableDiffusionCppBrowser__main_image_model = (): string => "이미지 모델";

export const stableDiffusionCppBrowser__manual_model_files = (): string => "수동 파일 선택 (고급)";

export const stableDiffusionCppBrowser__memory64_unavailable = (): string => "이 브라우저에서는 64비트 WebAssembly를 사용할 수 없습니다. Wasm32 프로필을 선택하세요.";

export const stableDiffusionCppBrowser__memory_and_cancellation = (): string => "정상 중지 후에도 모델을 유지할 수 있습니다. 강제 종료, 실패, 페이지 이탈 시 런타임을 해제하지만 저장된 모델 파일은 삭제하지 않습니다.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__model_and_runtime = (): string => "Model and runtime";

export const stableDiffusionCppBrowser__model_arguments = (): string => "모델 인수";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__model_file = (): string => "Checkpoint file";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__model_layout = (): string => "Model layout";

export const stableDiffusionCppBrowser__model_resident = (): string => "모델 로드됨";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__negative_prompt = (): string => "Negative prompt";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__no_images_yet = (): string => "No images generated yet.";

export const stableDiffusionCppBrowser__preset_policy = (): string => "파일명이 아닌 텐서 구조와 변형 메타데이터 또는 검증된 다운로드 기록으로 판단합니다. 미리보기 시점, 해상도, 메모리는 Naidan 기본값입니다. 프롬프트, 시드, 미리보기 활성화, 프로필, 메모리 예산은 유지됩니다.";

export const stableDiffusionCppBrowser__preset_sources = (): string => "출처 및 앱 기본값";

export const stableDiffusionCppBrowser__preset_unknown = (): string => "이 모델 또는 변형의 권장값을 확인할 수 없습니다. 수동으로 설정하세요. 파일명만으로 판단하지 않습니다.";

export const stableDiffusionCppBrowser__preview_after_step = (): string => "이 스텝 이후";

export const stableDiffusionCppBrowser__preview_empty = (): string => "해당 단계에서 미리보기가 표시됩니다.";

export const stableDiffusionCppBrowser__preview_enabled = (): string => "생성 중 미리보기";

export const stableDiffusionCppBrowser__preview_help = (): string => "생성 중 켜기/끄기, 간격, 최대 변 길이를 변경할 수 있습니다. 작은 투영 미리보기는 화면에서만 확대하며 세부 정보나 저장 이미지의 픽셀 수는 늘어나지 않습니다. 상세 미리보기의 디코더 계산량은 표시 크기를 줄여도 줄지 않습니다.";

export const stableDiffusionCppBrowser__preview_interval = (): string => "표시 간격 (1 = 매 단계)";

export const stableDiffusionCppBrowser__preview_limit = (): string => "미리보기 보관 수";

export const stableDiffusionCppBrowser__preview_max_edge = (): string => "미리보기 최대 변 길이";

export const stableDiffusionCppBrowser__preview_mode = (): string => "미리보기 방식";

export const stableDiffusionCppBrowser__preview_mode_locked = (): string => "이 런타임은 샘플링 시작 시 디코더를 고정합니다. 방식은 다음 생성 전에 변경하세요. 다른 미리보기 설정은 생성 중에도 변경할 수 있습니다.";

export const stableDiffusionCppBrowser__preview_original = (): string => "원본 미리보기 크기";

export const stableDiffusionCppBrowser__preview_projection = (): string => "경량 간이 표시";

export const stableDiffusionCppBrowser__preview_start_step = (): string => "미리보기 시작 스텝";

export const stableDiffusionCppBrowser__preview_title = (): string => "생성 미리보기";

export const stableDiffusionCppBrowser__preview_vae = (): string => "상세 (이미지 디코더)";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__profile = (): string => "Execution profile";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__prompt = (): string => "Prompt";

export const stableDiffusionCppBrowser__qwen_preset_policy = (): string => "Qwen의 가이던스 6과 Euler는 상위 사용 예시입니다. 20스텝과 미리보기 임계값은 Naidan 기본값이며 공개된 최적값이 아닙니다.";

export const stableDiffusionCppBrowser__qwen_vae_bounded = (): string => "Qwen 복원 타일을 16×16 이하로 제한";

export const stableDiffusionCppBrowser__qwen_vae_help = (): string => "타일 분할을 사용하는 Qwen Image 2.1에 적용합니다. 출력 해상도를 유지하며 큰 단일 타일 복원을 피합니다. 호환성 대책이며 단색 출력 해결을 보장하지는 않습니다.";

export const stableDiffusionCppBrowser__recommended_preview_summary = (): string => "권장 미리보기 값:";

export const stableDiffusionCppBrowser__recommended_settings = (): string => "권장 설정";

export const stableDiffusionCppBrowser__refresh_repositories = (): string => "로컬 모델 새로 고침";

export const stableDiffusionCppBrowser__release_model = (): string => "모델 해제";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__remove = (): string => "Remove";

export const stableDiffusionCppBrowser__result_limit = (): string => "생성 이미지 보관 수";

export const stableDiffusionCppBrowser__runtime_settings = (): string => "실행 환경 및 고급 설정";

export const stableDiffusionCppBrowser__sampler = (): string => "샘플러";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__sampling = (): string => "Generating image…";

export const stableDiffusionCppBrowser__save_logs = (): string => "로그 저장";

export const stableDiffusionCppBrowser__scanning_repositories = (): string => "로컬 파일 헤더 검사 중…";

export const stableDiffusionCppBrowser__scheduler = (): string => "스케줄러";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__seed = (): string => "Seed";

export const stableDiffusionCppBrowser__select_component = (): string => "모델 파일 선택";

export const stableDiffusionCppBrowser__select_saved_recipe = (): string => "저장된 파일에서 선택";

export const stableDiffusionCppBrowser__selected = (): string => "선택됨";

export const stableDiffusionCppBrowser__selected_model = (): string => "사용할 모델";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__separate_components = (): string => "Separate components (advanced)";

export const stableDiffusionCppBrowser__show_all_weights = (): string => "미검증 로컬 가중치도 표시 (고급)";

export const stableDiffusionCppBrowser__show_logs = (): string => "기록된 로그 표시";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__steps = (): string => "Sampling steps";

export const stableDiffusionCppBrowser__stopping_retained = (): string => "안전하게 중지하는 중…";

export const stableDiffusionCppBrowser__structural_match = (): string => "구조 일치 (가중치 동일성 미검증)";

export const stableDiffusionCppBrowser__t5_file = (): string => "T5 텍스트 인코더";

export const stableDiffusionCppBrowser__uniform_image_warning = (): string => "반환된 픽셀이 단색입니다. 의도한 결과가 아니면 진단 로그를 확인하세요. 자동 재생성은 하지 않았습니다.";

export const stableDiffusionCppBrowser__unverified_candidate = (): string => "미검증";

export const stableDiffusionCppBrowser__vae_file = (): string => "이미지 디코더(VAE)";

export const stableDiffusionCppBrowser__vae_tile_size = (): string => "VAE 타일 크기 (잠재 픽셀)";

export const stableDiffusionCppBrowser__vae_tiling = (): string => "VAE 타일 디코딩";

export const stableDiffusionCppBrowser__validation_limits = (): string => "Stable Diffusion 1.5로 256~512픽셀 이미지 한 장부터 확인하세요. 실험적 통합이므로 선택 가능한 크기와 모델의 GPU 추론 성공을 보장하지 않습니다.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__webgpu_required = (): string => "WebGPU, secure context, gzip decompression and canvas support are required.";

export const stableDiffusionCppBrowser__weight_residency = (): string => '가중치 상주 위치';

export const stableDiffusionCppBrowser__weight_residency_auto = (): string => '자동(권장)';

export const stableDiffusionCppBrowser__weight_residency_cpu = (): string => 'CPU 기반 가중치';

export const stableDiffusionCppBrowser__weight_residency_disk = (): string => '디스크 기반 가중치';

export const stableDiffusionCppBrowser__weight_residency_help = (): string => "자동은 생성 전에 지원되는 가중치를 GPU에 로드하고 작업 중 GPU에 유지합니다. CPU, 혼합 및 디스크는 수동으로 선택할 수 있습니다. 지원되지 않는 네이티브 연산은 여전히 CPU를 사용할 수 있습니다.";

export const stableDiffusionCppBrowser__weight_residency_hybrid = (): string => '혼합(텍스트/VAE는 CPU, 확산은 디스크)';

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__width = (): string => "Width";

export const toolCall__arguments = (): string => '인수';

export const toolCall__code = (): string => '코드:';

export const toolCall__disable_wrap = (): string => '줄 바꿈 사용 안 함';

export const toolCall__enable_wrap = (): string => '줄 바꿈 사용';

export const toolCall__error = (): string => '오류';

export const toolCall__executing = (): string => '실행 중...';

export const toolCall__hide_tool_executions = (): string => '도구 실행 숨기기';

export const toolCall__live_output = (): string => '실시간 출력';

export const toolCall__loading_large_result = (): string => '대용량 결과 로드 중...';

export const toolCall__raw_json = (): string => '원시 JSON';

export const toolCall__result = (): string => '결과';

export const toolCall__show_tools_count = ({ count }: { count: number }): string => `도구 표시 (${count})`;

export const toolCall__tool_executions = (): string => '도구 실행';

export const translation__add_term = (): string => "용어 추가";

export const translation__automatic_translation = (): string => '자동 번역';

export const translation__automatic_translation_settings = (): string => '자동 번역 설정';

export const translation__back_to_chats = (): string => "채팅으로 돌아가기";

export const translation__back_to_translation = (): string => "번역으로 돌아가기";

export const translation__candidate_models = (): string => '추천 모델';

export const translation__check_again = (): string => "다시 확인";

export const translation__checking_model = (): string => "모델 확인 중…";

export const translation__choose_model_to_start = (): string => "번역 모델을 선택하여 시작하세요.";

export const translation__choose_supported_languages = (): string => "이 모델이 지원하는 언어를 선택하세요.";

export const translation__clear = (): string => "지우기";

export const translation__complete_glossary_entries = (): string => "각 용어집 항목에 원어와 번역어를 모두 입력하세요.";

export const translation__copied = (): string => "복사됨";

export const translation__copy = (): string => "복사";

export const translation__copy_failed_select_text = (): string => "복사할 수 없습니다. 번역문을 선택하여 직접 복사하세요.";

export const translation__default_style = (): string => "모델 기본값";

export const translation__delay_after_editing_ms = (): string => '입력 후 대기 시간(밀리초)';
