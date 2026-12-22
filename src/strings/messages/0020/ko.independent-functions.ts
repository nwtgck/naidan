export const llamaCppBrowser__prefill = (): string => "입력 처리 중";

export const llamaCppBrowser__profile = (): string => "실행 프로필";

export const llamaCppBrowser__ready = (): string => "준비됨";

export const llamaCppBrowser__refresh_models = (): string => "모델 목록 새로고침";

export const llamaCppBrowser__release_runtime = (): string => "런타임 해제";

export const llamaCppBrowser__resident_model_limit_reached = (): string => "워커에서 새 모델을 위한 공간을 확보하지 못했습니다. 엔진 리소스에서 모델을 해제한 후 다시 시도하세요.";

export const llamaCppBrowser__runs_in_your_browser = (): string => "브라우저에서 실행";

export const llamaCppBrowser__runs_llama_cpp_in_the_browser_and_supports_many_gguf_models = (): string => "브라우저에서 llama.cpp를 실행하므로 다양한 GGUF 모델을 지원합니다.";

export const llamaCppBrowser__size_not_checked = (): string => "크기 확인 안 됨";

export const llamaCppBrowser__unavailable_feature = ({ feature }: { feature: string }): string => `사용할 수 없음: ${feature}`;

export const llamaCppBrowser__unavailable_in_standalone = (): string => "독립 실행 버전에서는 사용할 수 없습니다. 호스팅 버전을 사용하세요.";

export const llamaCppDiagnostics__chat_sampling = (): string => '채팅 샘플링';

export const llamaCppDiagnostics__context_tokens = (): string => "컨텍스트 토큰 수";

export const llamaCppDiagnostics__go_back = (): string => "뒤로";

export const llamaCppDiagnostics__image_bf16_storage = (): string => "이미지 BF16 저장 방식";

export const llamaCppDiagnostics__inference_diagnostics = (): string => "추론 진단";

export const llamaCppDiagnostics__layer_embedding_placement = ({ placement }: { placement: 'gpu-resident' | 'file-backed' }): string => ({
  'gpu-resident': '레이어별 임베딩을 GPU 메모리에 상주시킴',
  'file-backed': '레이어별 임베딩을 파일에서 읽음',
})[placement];

export const llamaCppDiagnostics__open_diagnostics = (): string => "진단 열기";

export const llamaCppDiagnostics__profiling_requires_wasm64_profile = (): string => "GPU 프로파일링에는 wasm64/JSPI 기준 프로필이 필요합니다. 일반 측정 모드에서 auto 또는 webgpu-wasm64-jspi를 선택하거나 설정을 초기화하세요.";

export const llamaCppDiagnostics__reset_settings = (): string => "설정 초기화";

export const llamaCppDiagnostics__retry_url_update = (): string => "URL 업데이트 재시도";

export const llamaCppDiagnostics__runtime_default = (): string => "런타임 기본값 (지정 안 함)";

export const llamaCppDiagnostics__runtime_options = (): string => "런타임 설정";

export const llamaCppDiagnostics__select_all_saved_models = (): string => "저장된 모델 모두 선택";

export const llamaCppDiagnostics__select_search_results = (): string => "검색 결과 선택";

export const llamaCppDiagnostics__settings_are_in_the_url = (): string => "변경한 설정(메모와 모델 이름 포함)은 URL에 포함됩니다. 공유 전에 내용을 확인하세요. 측정 결과는 포함되지 않습니다.";

export const llamaCppDiagnostics__show_more_results = (): string => "결과 더 보기";

export const llamaCppDiagnostics__starting_diagnostics_stops_cpp_engines = (): string => '진단을 시작하면 llama.cpp, stable-diffusion.cpp, speech.cpp에서 실행 중인 추론을 중지하고 모델을 해제합니다.';

export const llamaCppDiagnostics__stop_and_go_back = (): string => "중지하고 돌아가기";

export const llamaCppDiagnostics__swa_cache_url_conflict = ({ parameters }: { parameters: string }): string => `SWA A/B와 함께 사용할 수 없는 URL 설정이 있습니다. ${parameters} 항목을 URL에서 삭제하거나 설정을 초기화하세요.`;

export const llamaCppDiagnostics__url_update_failed = (): string => "URL을 업데이트하지 못했습니다. 주소에 현재 설정이 반영되지 않았습니다.";

export const llamaCppDiagnostics__use_global_memory_preference = (): string => '전역 설정 사용';

export const llamaCppPerformance__add_models = (): string => "Add models";

export const llamaCppPerformance__advanced_conditions = (): string => "Detailed conditions";

export const llamaCppPerformance__back_to_settings = (): string => "Back to settings";

export const llamaCppPerformance__checking_profiling_support = (): string => "GPU 프로파일링 지원 여부 확인 중…";

export const llamaCppPerformance__clear_selection = (): string => "Clear selection";

export const llamaCppPerformance__compare_qwen4_optimization = (): string => 'Qwen4 최적화';

export const llamaCppPerformance__completed_trials = (): string => "Completed attempts";

export const llamaCppPerformance__copy_model_list = (): string => "Copy selected model names";

export const llamaCppPerformance__creating_zip = (): string => "Creating ZIP…";

export const llamaCppPerformance__download_requested = (): string => "Download requested. Results remain available for saving again.";

export const llamaCppPerformance__elapsed_ms = (): string => "Total (ms)";

export const llamaCppPerformance__environment_notes = (): string => "Environment / commit / comparison notes";

export const llamaCppPerformance__first_received_ms = (): string => "First received (ms)";

export const llamaCppPerformance__fixed_image_measurement_help = (): string => "고정된 512 × 512 이미지로 최대 32개의 출력 토큰을 생성합니다. 첫 이미지 요청과 프로젝터를 불러온 뒤의 요청을 따로 기록합니다. 이미지 입력을 지원하지 않는 모델은 이미지 측정을 건너뜁니다. ZIP에 이미지 데이터가 포함되지 않습니다.";

export const llamaCppPerformance__generation_tokens_per_second = (): string => "Generation (token/s)";

export const llamaCppPerformance__gpu_pass_time_ms = (): string => "관측된 GPU 패스 시간(ms)";

export const llamaCppPerformance__gpu_profiling = (): string => "GPU 프로파일링";

export const llamaCppPerformance__gpu_profiling_help = (): string => "64비트 WebGPU 진단 런타임으로 셰이더 실행 시간을 측정합니다. 프로파일링으로 추가 부하가 발생하므로 이 실행은 일반 속도 집계에서 제외됩니다.";

export const llamaCppPerformance__image_input = (): string => 'Image input';

export const llamaCppPerformance__image_residency = ({ value }: { value: 'cold' | 'warm' }): string => ({ cold: 'Image: initial load', warm: 'Image: resident' }[value]);

export const llamaCppPerformance__image_skip_reason = ({ value }: { value: 'missing-projector' | 'native-no-vision' }): string => ({ 'missing-projector': 'Skipped: no image projector is configured.', 'native-no-vision': 'Skipped: the loaded projector does not support image input.' }[value]);

export const llamaCppPerformance__initial_short_long_or_continuation = ({ value }: { value: 'initial' | 'short' | 'long' | 'continuation' | 'placement' | 'tool-call' | 'tool-continuation' }): string => ({ "placement": 'Operation placement diagnostic', "initial": "Initial response", "short": "Resident / short", "long": "Resident / long", "continuation": "Continuation", 'tool-call': '도구 호출', 'tool-continuation': '도구 결과 이후 응답' }[value]);

export const llamaCppPerformance__interrupt_current_and_continue = (): string => "현재 측정을 중단하고 계속";

export const llamaCppPerformance__interrupt_current_help = (): string => "중단해도 부분 결과가 유지되며, 이에 의존하는 이어쓰기 측정은 건너뜁니다. 다음 독립 측정에서 모델을 다시 불러옵니다. 측정 중지는 전체 실행을 종료합니다.";

export const llamaCppPerformance__interrupting_and_preparing_next = (): string => "중단 처리 및 다음 측정 준비 중…";

export const llamaCppPerformance__keep_page_visible = (): string => "Keep this tab visible. A hidden-page trial is retained but excluded from the standard summary; the next trial waits for the page to become visible.";

export const llamaCppPerformance__loading_models = (): string => "Loading model list…";

export const llamaCppPerformance__long_context_result = ({ confirmed, input, capacity, kv }: { confirmed: boolean, input: string, capacity: string, kv: string }): string => `${confirmed ? "16K 디코딩 확인됨" : "16K 디코딩 미확인"} · 입력 토큰 ${input} · 유효 컨텍스트 ${capacity} · 패딩 포함 KV 행 ${kv}`;

export const llamaCppPerformance__maximum_output_tokens = (): string => "Short-input output limit (other cases use smaller limits)";

export const llamaCppPerformance__measure_both = (): string => "둘 다 측정";

export const llamaCppPerformance__measure_both_help = (): string => "공통 측정 항목을 일반 64비트 WebGPU로 먼저 실행한 뒤 GPU 진단 버전으로 실행합니다. 실행할 때마다 모델을 별도로 불러옵니다. GPU 진단에는 시간이 더 걸릴 수 있습니다.";

export const llamaCppPerformance__measure_saved_models = (): string => "Measure loading, prompt processing and generation of saved models. Export results as a ZIP without saving chat history.";

export const llamaCppPerformance__measurement_mode = (): string => "측정 모드";

export const llamaCppPerformance__memory_and_context = (): string => "메모리 및 컨텍스트";

export const llamaCppPerformance__memory_and_context_details = (): string => "세부 내역 보기";

export const llamaCppPerformance__memory_and_context_metric = ({ metric }: { metric: 'webgpuEnd' | 'wasmEnd' | 'wasmMax' | 'context' | 'checkpoint' | 'weights' | 'state' | 'kv' | 'kvPart' | 'compute' | 'projector' | 'remaining' | 'input' | 'images' | 'reused' | 'outputLimit' | 'output' }): string => ({
  webgpuEnd: "종료 시 WebGPU 버퍼",
  wasmEnd: "종료 시 Wasm 선형 메모리",
  wasmMax: "관측된 최대 Wasm 용량",
  context: "입력 컨텍스트 사용량",
  checkpoint: "관측 지점",
  weights: "모델 가중치",
  state: "추론 상태",
  kv: "KV 캐시",
  kvPart: "그중 KV 캐시",
  compute: "연산 버퍼",
  projector: "모델 프로젝터",
  remaining: "남은 컨텍스트 용량",
  input: "입력 토큰",
  images: "이미지 입력 토큰",
  reused: "재사용된 입력 토큰",
  outputLimit: "실제 출력 토큰 한도",
  output: "출력 토큰",
}[metric]);

export const llamaCppPerformance__memory_checkpoints = (): string => "단계별 메모리 관측";

export const llamaCppPerformance__model_input = (): string => "Model names or IDs, one per line";

export const llamaCppPerformance__model_input_help = (): string => "Paste multiple saved-model names or IDs. Enter adds the list; Shift+Enter inserts a line. Models must already be stored here; this input never downloads them.";

export const llamaCppPerformance__no_saved_models = (): string => "No saved models. Return to settings to add a model.";

export const llamaCppPerformance__not_collected = (): string => "Not collected";

export const llamaCppPerformance__notes_help = (): string => "Record your Mac model, power mode and the source revision being measured. App version alone does not identify source changes.";

export const llamaCppPerformance__open_speed_investigation = (): string => "Open speed investigation";

export const llamaCppPerformance__operation_diagnostic = (): string => "Collect operation placement metadata";

export const llamaCppPerformance__operation_diagnostic_help = (): string => "최대 두 토큰으로 별도 진단을 수행합니다. 연산 유형과 형태를 기록하고, 가능한 경우 버퍼 위치와 WebGPU 지원 여부도 기록합니다. 이 진단에서는 Qwen4의 다음 토큰을 미리 계산하지 않습니다. 속도 집계에서 제외되며 커널 실행 시간이나 정확한 CPU 및 GPU 사용률은 측정하지 않습니다.";

export const llamaCppPerformance__output_preview = (): string => "Output preview (latest excerpt)";

export const llamaCppPerformance__partially_measured_capacity = ({ capacity }: { capacity: string }): string => `${capacity}(측정된 일부)`;

export const llamaCppPerformance__per_request_timeout_minutes = (): string => "Per-request time limit (minutes)";

export const llamaCppPerformance__planned_calls = ({ models, calls }: { models: number; calls: number }): string => `${models} models · ${calls} generations including preparation`;

export const llamaCppPerformance__preparation_or_measurement = ({ value }: { value: 'preparation' | 'measurement' }): string => ({ "preparation": "Preparation", "measurement": "Measurement" }[value]);

export const llamaCppPerformance__profile_checkpoint = ({ stage }: { stage: 'runtime-ready' | 'before-model-load' | 'model-loaded' | 'model-load-failed' | 'context-ready' | 'prefill-start' | 'prefill-complete' | 'decode' | 'generation-complete' | 'generation-interrupted' | 'generation-cleaned' | 'model-released' | 'runtime-released' | 'measurement-ended' | 'prefill' | 'checkpoint' | 'other' }): string => ({
  'runtime-ready': "런타임 준비 완료",
  'before-model-load': "모델 로드 전",
  'model-loaded': "모델 로드 완료",
  'model-load-failed': "모델 로드 실패",
  'context-ready': "컨텍스트 준비 완료",
  'prefill-start': "프리필 시작",
  'prefill-complete': "프리필 완료",
  decode: "디코딩",
  'generation-complete': "생성 완료",
  'generation-interrupted': "생성 중단",
  'generation-cleaned': "생성 후 정리 완료",
  'model-released': "모델 해제",
  'runtime-released': "런타임 해제",
  'measurement-ended': "측정 종료",
  prefill: "프리필",
  checkpoint: "캐시 체크포인트",
  other: "기타",
}[stage]);

export const llamaCppPerformance__profiling_requires_hosted_mode = (): string => "GPU 프로파일링은 Hosted 모드에서만 사용할 수 있습니다. Standalone에는 진단 런타임이 포함되지 않습니다.";

export const llamaCppPerformance__profiling_runtime_not_installed = (): string => "설치된 런타임 패키지에 GPU 진단 버전이 없습니다. 진단 프로파일이 포함된 browser-inference-core 빌드 결과물로 업데이트하면 사용할 수 있습니다.";

export const llamaCppPerformance__qwen4_comparison_uses_matched_sampling = (): string => "일반 텍스트 비교에서는 두 측정에 기본 채팅 샘플링 설정과 같은 난수 시드를 사용합니다. Qwen4 최적화를 켜도 입력과 실행 조건에 따라 다음 토큰을 미리 계산할지 결정합니다.";

export function llamaCppPerformance__qwen4_optimization_status({ state }: { state: 'option-on' | 'option-off' | 'checking' | 'planned-on' | 'planned-off' | 'profile-unavailable' | 'compare-off-first' | 'compare-on-first' | 'using' | 'using-placement' | 'using-single-token' | 'using-lookahead' | 'off' | 'fallback' }) {
  return {
    'option-on': '켜기',
    'option-off': '끄기',
    'checking': 'Qwen4 최적화 설정 확인 중…',
    'planned-on': '호환 모델에서 Qwen4 최적화가 켜져 있습니다',
    'planned-off': '이번 측정에서는 Qwen4 최적화가 꺼져 있습니다',
    'profile-unavailable': '이 실행 프로필에서는 Qwen4 최적화가 꺼져 있습니다',
    'compare-off-first': 'Qwen4 최적화 비교 (끔 → 켬)',
    'compare-on-first': 'Qwen4 최적화 비교 (켬 → 끔)',
    'using': '이 모델에 Qwen4 최적화가 활성화됨',
    'using-placement': 'Qwen4 모델 최적화가 켜져 있습니다. 이 진단에서는 다음 토큰을 미리 계산하지 않습니다.',
    'using-single-token': 'Qwen4 최적화가 켜져 있습니다. 다음 토큰을 미리 계산하지 않고 한 번에 한 토큰씩 생성하는 방식을 선택했습니다.',
    'using-lookahead': 'Qwen4 최적화가 켜져 있습니다. 다음 토큰을 미리 계산했습니다.',
    'off': 'Qwen4 최적화 꺼짐',
    'fallback': 'Qwen4 기본 경로',
  }[state];
}

export const llamaCppPerformance__refresh_models = (): string => "Refresh models";

export const llamaCppPerformance__remove_model = (): string => "Remove";

export const llamaCppPerformance__repeats = (): string => "Measurement blocks";

export const llamaCppPerformance__replace_results_and_measure = (): string => "Replace results and start a new measurement";

export const llamaCppPerformance__result_details = (): string => "Result details and exclusions";

export const llamaCppPerformance__results_are_memory_only = (): string => "결과는 이 페이지를 열어 둔 동안에만 메모리에 유지됩니다. 페이지를 떠나거나 새로고침하기 전에 ZIP을 저장하세요. ZIP에는 테스트 입력, 생성된 텍스트, 추론 과정 및 측정값이 포함됩니다.";

export const llamaCppPerformance__runtime_profile = (): string => "Runtime profile";

export const llamaCppPerformance__save_partial_results_zip = (): string => "중간 결과를 ZIP으로 저장";

export const llamaCppPerformance__save_zip = (): string => "Save results ZIP";

export const llamaCppPerformance__saved_models = (): string => "Saved models";

export const llamaCppPerformance__search_models = (): string => "Search models";

export const llamaCppPerformance__select_all = (): string => "Select all shown";

export const llamaCppPerformance__speed_investigation = (): string => "Speed investigation";

export const llamaCppPerformance__standard_measurement = (): string => "Standard measurement";

export const llamaCppPerformance__standard_measurement_help = (): string => "Text measurements cover initial load, short input, its continuation, long input, and the same short input again. Text diagnostics also cover tool calls and responses after a tool result. Generating the synthetic tool call has a separate limit of 512 tokens. A separate operation diagnostic runs by default.";

export const llamaCppPerformance__standard_runtime_measurement_help = (): string => "GPU 프로파일링 없이 일반 런타임으로 생성 속도와 응답 시간을 측정합니다.";

export const llamaCppPerformance__start_measurement = (): string => "Start measurement";

export const llamaCppPerformance__stop_and_return_to_settings = (): string => "Stop and return to settings";

export const llamaCppPerformance__stop_measurement = (): string => "Stop measurement";

export const llamaCppPerformance__stopping = (): string => "Stopping and releasing the runtime…";

export const llamaCppPerformance__text = (): string => 'Text';

export const llamaCppPerformance__trial_status = ({ value }: { value: 'running' | 'succeeded' | 'failed' | 'cancelled' | 'skipped' | 'interrupted' }): string => ({ "running": "Running", "succeeded": "Succeeded", "failed": "Failed", "cancelled": "Cancelled", "skipped": "Skipped", "interrupted": "중단됨" }[value]);

export const llamaCppPerformance__use_a_16k_long_context_trial = (): string => "16K 긴 컨텍스트 측정 사용";

export const llamaCppPerformance__wait_for_other_work = (): string => "Wait for the current inference, import or model download to finish.";

export const llamaCppPerformance__waiting_for_visible_page = (): string => "Waiting for the page to become visible";

export const llamaCppPerformance__webgpu_buffer_requests_since_previous_checkpoint = (): string => "이전 관측 이후 WebGPU 버퍼 요청량";

export const llamaCppPerformance__webgpu_capacity_unavailable = ({ status }: { status: 'not_used' | 'unsupported' | 'unavailable' }): string => ({
  not_used: "WebGPU 사용 안 함",
  unsupported: "지원되지 않음",
  unavailable: "가져올 수 없음",
}[status]);

export const llamaCppPerformance__workload = (): string => 'Workload';

export const modelGraphDefinitionRegistry__add_files = (): string => "Add files";

export const modelGraphDefinitionRegistry__architecture_is_already_in_use = (): string => "이 아키텍처에는 이미 사용 중인 정의가 있습니다. 아래 목록에서 사용을 해제한 후 다른 정의를 등록하세요.";

export const modelGraphDefinitionRegistry__changes_apply_to_the_next_request = (): string => "Usage rules apply globally from the next request. Existing chats keep their current controls. A selected graph never silently falls back to the native implementation.";

export const modelGraphDefinitionRegistry__choose_one_definition_per_architecture = (): string => "같은 아키텍처를 대상으로 하는 정의가 여러 개 있습니다. 사용할 정의를 개별적으로 등록하세요.";

export const modelGraphDefinitionRegistry__clear_input = (): string => "Clear input";

export const modelGraphDefinitionRegistry__confirm_native_replacement = (): string => "Replace the native implementation?";

export const modelGraphDefinitionRegistry__copied = (): string => "Copied";

export const modelGraphDefinitionRegistry__copy_definitions = (): string => "Copy definitions";

export const modelGraphDefinitionRegistry__delete_definition = (): string => "Delete definition";

export const modelGraphDefinitionRegistry__delete_definition_question = (): string => "Delete this registered definition and its usage rule?";

export const modelGraphDefinitionRegistry__discard_unsaved_model_graph_input = (): string => "There is unsaved model graph input or connection configuration. Discard it?";

export const modelGraphDefinitionRegistry__download_json = (): string => "JSON 다운로드";

export const modelGraphDefinitionRegistry__experimental_model_graph_definitions = (): string => "Experimental model graph definitions";

export const modelGraphDefinitionRegistry__format_may_change_without_migration = (): string => "This format may change without compatibility or automatic migration. Keep a copy of your definitions and the working Naidan version.";

export const modelGraphDefinitionRegistry__input_changed_review_again = (): string => "입력 내용이 변경되었습니다. 정의를 확인한 후 다시 시도하세요.";

export const modelGraphDefinitionRegistry__native_replacement_changes_all_matching_requests = (): string => "This changes all matching model requests, including speed investigations. It does not apply only to the current chat. Failures will stop generation instead of falling back.";

export const modelGraphDefinitionRegistry__no_definitions_registered = (): string => "No definitions registered";

export const modelGraphDefinitionRegistry__objects_can_span_multiple_lines = (): string => "Paste consecutive objects, separated by whitespace if needed. Each object may span multiple lines; do not wrap them in an array.";

export const modelGraphDefinitionRegistry__paste_multiple_json_objects = (): string => "Paste one or more JSON objects";

export const modelGraphDefinitionRegistry__preview = (): string => "입력 내용 확인";

export const modelGraphDefinitionRegistry__read_only_registry = (): string => "Saving is unavailable until the registry can be read safely. The saved data has not been replaced.";

export const modelGraphDefinitionRegistry__register_and_use = (): string => "등록하고 사용";

export const modelGraphDefinitionRegistry__register_definitions = (): string => "모두 등록하고 사용";

export const modelGraphDefinitionRegistry__register_only = (): string => "Registered only — do not use";

export const modelGraphDefinitionRegistry__registered = (): string => "등록됨";

export const modelGraphDefinitionRegistry__registered_definitions = (): string => "Registered definitions";

export const modelGraphDefinitionRegistry__registration_enables_native_replacement = (): string => "등록 시 해당 모델의 기본 구현 대신 이 정의를 사용하도록 설정됩니다.";

export const modelGraphDefinitionRegistry__reload_registry = (): string => "Reload registry";

export const modelGraphDefinitionRegistry__replace_from_input = (): string => "Replace with the input";

export const modelGraphDefinitionRegistry__replace_native_implementation = (): string => "Use this definition instead of the native implementation";

export const modelGraphDefinitionRegistry__replacement_requires_new_approval = (): string => "Replacing this definition disables its usage rule. Review and enable the new content separately.";

export const modelGraphDefinitionRegistry__session_only_storage = (): string => "These definitions are stored only for this page session. Copy them before closing Naidan.";

export const modelGraphDefinitionRegistry__source = (): string => "Definition source";

export const modelGraphDefinitionRegistry__unregistered = (): string => "등록되지 않음";

export const modelGraphDefinitionRegistry__usage_rule = (): string => "Usage rule";

export const modelGraphDefinitionRegistry__use_definition = (): string => "Use definition";

export const modelGraphDefinitionRegistry__use_registered_graphs_before_native_support = (): string => "JSON 모델 구조 정의를 등록하고 해당 모델에 사용할 구현을 선택할 수 있습니다. 정의는 데이터로 취급되며 외부 JavaScript는 실행되지 않습니다.";

export const modelGraphDefinitionRegistry__use_when_architecture_unknown = (): string => "Use when the native architecture is unknown";

export const naidanRpc__add_header = (): string => "헤더 추가";

export const naidanRpc__apply_methods = (): string => "제공 메서드 적용";

export const naidanRpc__chat = (): string => "채팅 추론";

export const naidanRpc__check_stop_again = (): string => "중지 상태 다시 확인";

export const naidanRpc__checking_response = (): string => "응답 확인 중";

export const naidanRpc__checking_stop_status = (): string => "RPC 연결의 중지 상태를 확인하는 중…";

export const naidanRpc__choose_connection = (): string => "저장된 연결 선택";

export const naidanRpc__code = (): string => "두 기기에 동일한 만남 코드를 입력하세요";

export const naidanRpc__code_help = (): string => "이 코드는 연결을 위한 만남 지점입니다. 전화 등 신뢰할 수 있는 다른 수단으로 두 기기에 표시된 확인 문자열 전체를 비교하여 상대를 확인하세요. 두 기기에서 서로 반대 역할을 선택하세요.";

export const naidanRpc__compare = (): string => "확인 문자열 전체 비교";

export const naidanRpc__compare_help = (): string => "전화 등 신뢰할 수 있는 경로로 모든 문자를 비교하세요. 전체 문자열이 일치할 때만 승인하세요.";

export const naidanRpc__connect = (): string => "연결";

export const naidanRpc__connected = (): string => "연결됨";

export const naidanRpc__connecting = (): string => "연결 중, 상대 기기를 기다리는 중";

export const naidanRpc__connections = (): string => "연결";

export const naidanRpc__disable = (): string => "Naidan RPC 비활성화";

export const naidanRpc__disabled = (): string => "Naidan RPC가 비활성화되어 있습니다";

export const naidanRpc__disconnect = (): string => "연결 해제";

export const naidanRpc__disconnect_confirm = (): string => "연결을 해제하면 이 연결을 사용하는 모든 요청이 중지됩니다. 계속할까요?";

export const naidanRpc__disconnected = (): string => "연결 끊김";

export const naidanRpc__enable = (): string => "Naidan RPC 활성화";

export const naidanRpc__enable_first = (): string => "먼저 개발자 설정에서 Naidan RPC를 활성화하세요.";

export const naidanRpc__failed = (): string => "작업에 실패했습니다. 다시 시도하기 전에 현재 연결 및 저장 상태를 확인하세요.";

export const naidanRpc__feature_details = (): string => "Naidan RPC 설정 탭을 추가합니다. 활성화해도 연결하거나 추론을 시작하지 않습니다.";

export const naidanRpc__forget = (): string => "저장된 연결 삭제";

export const naidanRpc__forget_confirm = (): string => "이 연결을 삭제하고 이 연결을 사용하는 모든 호출을 중지할까요?";

export const naidanRpc__header_name = (): string => "헤더 이름";

export const naidanRpc__header_value = (): string => "값(숨김)";

export const naidanRpc__headers = (): string => "요청 헤더";

export const naidanRpc__images = (): string => "이미지 생성";

export const naidanRpc__initiator = (): string => "연결 시작";

export const naidanRpc__label = (): string => "표시 이름(선택 사항)";

export const naidanRpc__manage = (): string => "Naidan RPC 설정 열기";

export const naidanRpc__matches = (): string => "전체 문자열이 일치합니다";

export const naidanRpc__methods_empty = (): string => "명시적으로 활성화하기 전에는 어떤 메서드도 제공하지 않습니다.";

export const naidanRpc__methods_pending = (): string => "변경 사항이 저장되지 않았습니다. 제한은 이미 적용되었으며 추가 허용은 활성화되지 않았습니다.";

export const naidanRpc__native_unavailable = (): string => "이 빌드는 원격 기기를 이용할 수 있지만 로컬 추론을 제공할 수는 없습니다.";

export const naidanRpc__new_calls_blocked_waiting_for_completion = (): string => "새 호출을 차단했습니다. 실행 중인 작업이 끝나기를 기다리고 있습니다.";

export const naidanRpc__new_connection = (): string => "새 상대 기기에 연결";

export const naidanRpc__no_connections = (): string => "저장된 연결이 없습니다. Naidan RPC 설정 탭에서 등록하세요.";

export const naidanRpc__provide = (): string => "이 연결로 상대가 이 기기에서 사용할 수 있는 기능";

export const naidanRpc__provide_help = (): string => "이 설정은 상대가 이 기기를 사용하도록 허용합니다. 상대가 나에게 제공하는 기능을 제어하지는 않습니다.";

export const naidanRpc__refresh = (): string => "저장된 연결 다시 불러오기";

export const naidanRpc__reject = (): string => "연결하지 않음";

export const naidanRpc__remember = (): string => "다음에도 이 상대를 신뢰하고 연결 저장";

export const naidanRpc__remember_help = (): string => "연결되었습니다. 저장은 선택 사항이며, 자동으로 다시 연결하거나 추가 메서드를 활성화하지 않습니다.";

export const naidanRpc__remove_header = (): string => "헤더 삭제";
