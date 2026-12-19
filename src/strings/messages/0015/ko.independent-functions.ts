export const audioGeneration__copy_text = (): string => "본문 복사";

export const audioGeneration__cpu_audio = (): string => "CPU (conservative starting point)";

export const audioGeneration__decoding_audio = (): string => "생성된 오디오를 디코딩하는 중…";

export const audioGeneration__delete_all_audio = (): string => "모든 음성 삭제";

export const audioGeneration__delete_all_references = (): string => "Delete all references";

export const audioGeneration__delete_audio = (): string => "이 음성 삭제";

export const audioGeneration__delete_reference = (): string => "Delete reference audio";

export const audioGeneration__deselect_all_references = (): string => "Use no reference audio";

export const audioGeneration__discard_recording = (): string => "Discard recording";

export const audioGeneration__drop_reference_audio = (): string => "Drop audio files here, or choose files";

export const audioGeneration__empty_audio = (): string => "The model produced no audio samples. Check the model pair and try a short sentence with a different seed.";

export const audioGeneration__finish_and_keep_audio = (): string => "Finish generation and keep audio";

export const audioGeneration__finish_audio_help = (): string => "Finish generation and keep audio ends further steps. Cancel and discard drops audio not yet captured. Audio already added to history remains.";

export const audioGeneration__finished_early = (): string => "Finished early at your request. This audio may end in the middle of a word.";

export const audioGeneration__finishing_current_step = (): string => "Finishing the current step, then converting the audio…";

export const audioGeneration__generate_audio = (): string => "Generate audio";

export const audioGeneration__generated_audio = (): string => "Generated audio";

export const audioGeneration__generation_failed = (): string => "Audio generation failed. Report the code below and the [llama-cpp-browser] console diagnostics. GPU failures may require selecting CPU and trying again.";

export const audioGeneration__generation_settings = (): string => "생성 시 설정";

export const audioGeneration__generation_stopped = (): string => "Generation stopped. No partial audio was published.";

export const audioGeneration__history_memory_usage = ({ count, mebibytes }: { count: number, mebibytes: string }): string => `${count}개 · 음성 데이터 ${mebibytes} MiB (재생용 메모리 별도)`;

export const audioGeneration__input_placeholder = (): string => "Enter a short sentence for the first test.";

export const audioGeneration__input_text = (): string => "Text to speak";

export const audioGeneration__integer_range = ({ minimum, maximum }: { minimum: number; maximum: number }): string => `${minimum}~${maximum} 사이의 정수를 입력하세요.`;

export const audioGeneration__introduction = (): string => "음성은 브라우저에서 오프라인으로 생성됩니다. 텍스트와 참조 오디오는 서버로 전송되지 않습니다.";

export const audioGeneration__invalid_reference = (): string => "The reference could not be decoded, is not audio, or exceeds 30 seconds. Use a short WAV, MP3 or FLAC recording.";

export const audioGeneration__invalid_text = (): string => "공백만이 아닌 1~8192자의 텍스트를 입력하세요. 널 문자는 사용할 수 없습니다.";

export const audioGeneration__invalid_top_p = (): string => "0보다 크고 1 이하인 숫자를 입력하세요.";

export const audioGeneration__language = (): string => "Language";

export const audioGeneration__language_help = (): string => "지원되는 경우 초기 언어는 앱의 표시 언어를 따릅니다. 읽을 언어를 직접 선택하세요. Qwen의 모델 기본값은 영어이며 자동 감지가 아닙니다. Pocket은 이 설정과 관계없이 모델이 학습한 언어로 생성합니다.";

export const audioGeneration__limit_reached = (): string => "Stopped at the configured step or context limit. This audio may end before the text is complete. Increase the limit or shorten the text before trying again.";

export const audioGeneration__manage_models_and_runtime = (): string => "Models and runtime";

export const audioGeneration__maximum_steps = (): string => "Maximum generation steps";

export const audioGeneration__microphone_permission_denied = (): string => "Microphone permission was denied. Check your browser’s microphone permission or add an audio file.";

export const audioGeneration__microphone_unavailable = (): string => "The microphone could not be opened. Check the device and whether another application is using it.";

export const audioGeneration__model_default = (): string => "Model default";

export const audioGeneration__model_detection_help = (): string => "로컬 모델과 선택된 음성 보조 모델의 메타데이터로 후보를 찾습니다. 호환성이나 음질을 보장하지는 않습니다. 확인 과정에서 추론용 모델을 로드하거나 다운로드하지 않습니다.";

export const audioGeneration__model_setup_help = (): string => "Import a matching backbone GGUF and audio mmproj together as one model folder, or download the pair with the repository browser below. Keep only one backbone (or its shards) and one matching mmproj in the folder. Chat model suggestions are not shown here.";

export const audioGeneration__model_support_help = (): string => "Supported native pipelines: Qwen3-TTS Base and Pocket TTS. CustomVoice and VoiceDesign are not supported by this screen. Compatibility is checked after loading, not guessed from filenames. Runtime profile settings are shared with browser chat inference.";

export const audioGeneration__models_for_audio_generation = (): string => "음성 생성용";

export const audioGeneration__native_diagnostics = (): string => "Detailed native diagnostics in the console";

export const audioGeneration__no_audio_models_detected = (): string => "음성 생성 후보를 감지하지 못했습니다.";

export const audioGeneration__no_reference_selected = (): string => "No reference is selected. Models requiring reference audio still need a selection.";

export const audioGeneration__not_detected_as_audio = (): string => "음성 생성 모델로 감지되지 않음";

export const audioGeneration__number_range = ({ minimum, maximum }: { minimum: number; maximum: number }): string => `${minimum}~${maximum} 사이의 숫자를 입력하세요.`;

export const audioGeneration__output_lifetime = (): string => "완성된 음성과 설정은 다음 생성 중에도 이 페이지가 열려 있는 동안 메모리에 남습니다. 개별 또는 전체 삭제로 해제할 수 있습니다. 자동 저장하지 않으므로 페이지를 떠나거나 새로고침하기 전에 필요한 WAV를 저장하세요. 자동 재생은 하지 않습니다.";

export const audioGeneration__preparing_model = (): string => "모델 준비 중…";

export const audioGeneration__preparing_recording = (): string => "Preparing recorded audio…";

export const audioGeneration__preparing_references = (): string => "Preparing selected reference audio…";

export const audioGeneration__preview_help = (): string => "Adds audio so far to history without ending generation. Qwen waits for a completed waveform block; short requests may finish before a preview is available. No automatic playback.";

export const audioGeneration__preview_pending = (): string => "Waiting for a safe audio boundary. Generation will continue.";

export const audioGeneration__preview_result = (): string => "Intermediate audio. Generation continued after this snapshot.";

export const audioGeneration__processor_help = (): string => "이 설정은 음성 보조 모델에만 적용되며 본체는 공통 실행 프로파일을 따릅니다. 프로파일을 따르면 사용 가능한 경우 WebGPU를 사용하지만 일부 연산은 CPU에서 실행될 수 있습니다. CPU 고정은 더 느릴 수 있으며 비교나 문제 확인에 사용할 수 있습니다.";

export const audioGeneration__random_seed = (): string => "무작위 (실제 값 미기록)";

export const audioGeneration__record_reference = (): string => "Record with microphone";

export const audioGeneration__recorded_settings_help = (): string => "생성 시작 시 요청한 설정입니다. 실제 할당된 컨텍스트나 자동 선택된 프로필은 다를 수 있습니다. 참조 음성은 이 기록에 보관하지 않으며, 무작위 시드의 실제 값은 이 기록으로 복원할 수 없습니다.";

export const audioGeneration__recording_audio = (): string => "Recording";

export const audioGeneration__recording_failed = (): string => "Recording failed. The microphone was released; try again or add an audio file.";

export const audioGeneration__recording_help = (): string => "Recording starts only after you press Record and allow microphone access. It stops automatically at about 30 seconds. No recording is sent to a server.";

export const audioGeneration__recording_limited_to_thirty_seconds = (): string => "The recording exceeded 30 seconds before capture stopped; only the first 30 seconds were added.";

export const audioGeneration__recording_unavailable = (): string => "Microphone recording or browser audio decoding is unavailable here. Use a supported browser on HTTPS or localhost, or add a WAV, MP3 or FLAC file.";

export const audioGeneration__reference_collection_help = (): string => "References stay in this page’s memory only. The newest file is selected; check others to join them in displayed order (not simultaneous mixing, 30 seconds total). Prefer recordings of the same speaker. Adding speakers does not guarantee a useful blended voice.";

export const audioGeneration__reference_decode_failed = (): string => "This browser could not decode the audio. Use WAV, MP3 or FLAC; a single file in these formats can also use native decoding.";

export const audioGeneration__reference_empty = (): string => "The audio is empty. Choose another file or record again.";

export const audioGeneration__reference_help = (): string => "Qwen Base에서는 선택 사항이며 Pocket에서는 필수입니다. 파일당 최대 16 MiB, 선택한 음성의 총 길이는 최대 30초입니다. WAV, MP3, FLAC은 한 개일 때 직접 사용할 수 있습니다. 다른 형식이나 여러 음성의 연결에는 브라우저 디코딩 기능이 필요합니다. 사용 권한이 있는 음성만 지정하세요.";

export const audioGeneration__reference_library_full = (): string => "Reference memory is full (up to 32 files / 64 MiB). Delete unused references before adding more.";

export const audioGeneration__reference_required = (): string => "Pocket requires a reference voice. Choose an audio file and try again.";

export const audioGeneration__reference_too_large = (): string => "Each input file or recording must be no larger than 16 MiB.";

export const audioGeneration__reference_too_long = (): string => "Selected reference audio exceeds 30 seconds in total. Deselect clips or use shorter files. Nothing was trimmed automatically.";

export const audioGeneration__reference_usage_notes = (): string => "참조 음성 선택 및 연결 안내";

export const audioGeneration__reference_voice = (): string => "Reference voice";

export const audioGeneration__reinitialize_runtime = (): string => "실행 환경 다시 초기화";

export const audioGeneration__reinitialize_runtime_help = (): string => "오류 발생 후 페이지를 새로고침하지 않고 다시 초기화할 수 있습니다. 저장된 모델, 본문, 음성 기록은 유지되며 다른 실행 중인 작업은 중단하지 않습니다.";

export const audioGeneration__reinitializing_runtime = (): string => "실행 환경 다시 초기화 중…";

export const audioGeneration__requested_profile = (): string => "요청한 실행 프로필";

export const audioGeneration__requesting_microphone = (): string => "Waiting for microphone permission…";

export const audioGeneration__runtime_audio = (): string => "Use selected runtime profile (experimental)";

export const audioGeneration__runtime_settings = (): string => "실행 환경 설정";

export const audioGeneration__runtime_unavailable = (): string => "Open Models and runtime to select an available runtime and import a matching model pair.";

export const audioGeneration__sampling_help = (): string => "Token sampling controls apply to Qwen’s backbone. Top K, top P and seed also pass to the native audio helper. Pocket ignores token sampling and uses its native defaults. Temperature 0 does not guarantee deterministic audio. Step counts are not a predicted completion percentage or a fixed duration.";

export const audioGeneration__save_wav = (): string => "Save WAV";

export const audioGeneration__seed = (): string => "Seed (4294967295 = random)";

export const audioGeneration__selected_references = (): string => "Selected references";

export const audioGeneration__settings = (): string => "설정";

export const audioGeneration__show_all_llama_cpp_browser_models = (): string => "브라우저 내 llama.cpp용으로 저장된 모델 모두 표시";

export const audioGeneration__show_all_models = (): string => "모든 모델에서 선택";

export const audioGeneration__step_limit_help = (): string => "스텝 수는 목표 길이가 아니라 안전 상한입니다. 모델이 종료를 반환하면 더 일찍 멈춥니다. 높이면 더 긴 음성을 만들 수 있지만 모델이 종료하지 않을 때 대기 시간이 늘어납니다.";

export const audioGeneration__steps_completed = ({ completed, maximum }: { completed: number; maximum: number }): string => `${completed} / ${maximum} steps (limit)`;

export const audioGeneration__stop_and_use_recording = (): string => "Stop and use recording";

export const audioGeneration__stop_generation = (): string => "Stop";

export const audioGeneration__stopping = (): string => "Stopping and releasing the model…";

export const audioGeneration__text_copied = (): string => "본문을 복사했습니다";

export const audioGeneration__unsupported_model = (): string => "This model pair does not expose a supported audio-generation pipeline. Choose matching Qwen3-TTS Base or Pocket files, not a chat model or vision projector.";

export const audioGeneration__waiting = (): string => "Waiting for the inference lane…";

export const binaryObjects__binary_objects = (): string => '바이너리 객체';

export const binaryObjects__close_with_escape = (): string => '닫기 (Esc)';

export const binaryObjects__copy_name = (): string => '이름 복사';

export const binaryObjects__date = (): string => '날짜';

export const binaryObjects__delete = (): string => '삭제';

export const binaryObjects__download = (): string => '다운로드';

export const binaryObjects__file_type_cannot_be_previewed = (): string => '이 파일 형식은 직접 미리 볼 수 없습니다.';

export const binaryObjects__loading = (): string => '로드 중...';

export const binaryObjects__loading_more = (): string => '더 불러오는 중... (직접 불러오려면 클릭)';

export const binaryObjects__loading_objects = (): string => '객체 로드 중...';

export const binaryObjects__manage_persisted_files = (): string => '영구 저장된 파일 관리 및 탐색';

export const binaryObjects__name = (): string => '이름';

export const binaryObjects__no_objects_found = (): string => '객체를 찾을 수 없습니다';

export const binaryObjects__preview_unavailable = (): string => '미리보기 사용 불가';

export const binaryObjects__reset_zoom = (): string => '확대/축소 재설정';

export const binaryObjects__search_by_name_id_or_type = (): string => '이름, ID 또는 유형으로 검색...';

export const binaryObjects__size = (): string => '크기';

export const binaryObjects__unnamed = (): string => '이름 없음';

export const binaryObjects__zoom_in = (): string => '확대';

export const binaryObjects__zoom_out = (): string => '축소';

export const blockMarkdown__allow_all_external_images_in_this_session = (): string => '이 세션의 모든 외부 이미지 허용';

export const blockMarkdown__code = (): string => '코드';

export const blockMarkdown__copied = (): string => '복사됨';

export const blockMarkdown__copy_code = (): string => '코드 복사';

export const blockMarkdown__copy_source = (): string => '소스 복사';

export const blockMarkdown__external_image = (): string => '외부 이미지';

export const blockMarkdown__failed_to_embed_metadata_in_image = (): string => '이미지에 메타데이터를 삽입하지 못했습니다.';

export const blockMarkdown__failed_to_load_image = (): string => '이미지를 불러오지 못했습니다';

export const blockMarkdown__failed_to_render_mermaid_diagram = (): string => 'Mermaid 다이어그램을 렌더링하지 못했습니다';

export const blockMarkdown__image_not_found_in_storage = (): string => '저장소에서 이미지를 찾을 수 없습니다';

export const blockMarkdown__invalid_image_block_data = (): string => '잘못된 이미지 블록 데이터';

export const blockMarkdown__preview = (): string => '미리보기';

export const blockMarkdown__split_view = (): string => '분할 보기';

export const blockMarkdown__toggle_line_wrap = (): string => '줄 바꿈 전환';

export const blockMarkdown__unknown_token_type = ({ tokenType }: { tokenType: string }): string => `알 수 없는 토큰 유형: ${tokenType}`;

export const chatApproval__allow_action = ({ actionLabel }: { actionLabel: string }): string => (
  `${actionLabel} 허용?`
);

export const chatApproval__allow_for_this_chat = (): string => '이 채팅에서 허용';

export const chatApproval__allow_globally = (): string => '전역 허용';

export const chatApproval__allow_once = (): string => '한 번 허용';

export const chatApproval__deny = (): string => '거부';

export const chatApproval__get_wikipedia_page = (): string => '위키백과 페이지 가져오기';

export const chatApproval__keyword_label = (): string => '키워드:';

export const chatApproval__page_id_label = (): string => '페이지 ID:';

export const chatApproval__search_wikipedia = (): string => '위키백과 검색';

export const chatGenerationFlow__attachments_cannot_be_saved = (): string => '첨부 파일을 저장할 수 없습니다';

export const chatGenerationFlow__cancel = (): string => '취소';

export const chatGenerationFlow__continue_anyway = (): string => '그래도 계속';

export const chatGenerationFlow__generation_failed_in_chat = ({ chatTitle }: { chatTitle: string }): string => `"${chatTitle}"에서 생성 실패`;

export const chatGenerationFlow__local_storage_attachments_are_only_available_during_this_session = (): string => '5MB 제한이 있는 로컬 저장소를 사용 중입니다. 첨부 파일은 이 세션 동안 사용할 수 있지만 기록에는 저장되지 않습니다. 영구 저장을 사용하려면 설정에서 OPFS 저장소로 전환하세요.';

export const chatGenerationFlow__no_image_generation_model_was_found = (): string => '이미지 생성 모델을 찾을 수 없습니다(x/z-image-turbo:로 시작하는 모델).';

export const chatGenerationFlow__view = (): string => '보기';

export const chatHistoryFlow__fork_of_chat = ({ chatTitle }: { chatTitle: string }): string => `${chatTitle}의 분기`;

export const chatModelFetch__failed_to_fetch_models_for_resolution = (): string => '설정 적용을 위한 모델을 가져오지 못했습니다';

export const contextCompact__aborted = (): string => '중단됨.';

export const contextCompact__applying_compact_branch = (): string => '압축 브랜치 적용 중.';

export const contextCompact__balanced = (): string => '균형';

export const contextCompact__building_compact_request = (): string => '압축 요청 생성 중.';

export const contextCompact__cancel = (): string => '취소';

export const contextCompact__compact = (): string => '압축';

export const contextCompact__compact_context = (): string => '컨텍스트 압축';

export const contextCompact__compact_now = (): string => '지금 압축';

export const contextCompact__compact_prompt = (): string => '압축 프롬프트';

export const contextCompact__compacting_context = (): string => '컨텍스트 압축 중';

export const contextCompact__compacting_context_failed = (): string => '컨텍스트 압축 실패';

export const contextCompact__compacting_will_condense_messages_into_a_single_summary = ({ count }: { count: number }): string => (
  `압축하면 처음 ${count}개 메시지가 하나의 요약으로 합쳐집니다. 핵심 컨텍스트를 유지하면서 토큰 사용량을 줄입니다.`
);

export const contextCompact__complete = (): string => '완료.';

export const contextCompact__deep = (): string => '심층';

export const contextCompact__editable_prompt = (): string => '편집 가능한 프롬프트';

export const contextCompact__generating_compact_context_with_characters_received = ({ outputChars }: { outputChars: number }): string => (
  `압축 컨텍스트 생성 중, ${outputChars}자 수신됨.`
);

export const contextCompact__memory_reconfiguration = (): string => '메모리 재구성';

export const contextCompact__messages_to_keep = (): string => '유지할 메시지';

export const contextCompact__more_context = (): string => '컨텍스트 더 많이';

export const contextCompact__more_history = (): string => '기록 더 많이';

export const contextCompact__preparing_messages_and_keeping_recent_messages = ({ compactedMessageCount, suffixMessageCount }: { compactedMessageCount: number; suffixMessageCount: number }): string => (
  `메시지 ${compactedMessageCount}개를 준비하고 최근 ${suffixMessageCount}개를 유지합니다.`
);

export const contextCompact__requires_a_configured_model_and_endpoint = (): string => '컨텍스트 압축에는 구성된 모델과 엔드포인트가 필요합니다.';

export const contextCompact__response_was_empty = (): string => '컨텍스트 압축 응답이 비어 있습니다.';

export const contextCompact__to_compact = ({ count }: { count: number }): string => `압축할 항목 ${count}개`;

export const contextCompact__to_keep = ({ count }: { count: number }): string => `유지할 항목 ${count}개`;

export const contextCompact__waiting_for_the_model = (): string => '모델을 기다리는 중.';

export const dataDeletion__advanced_mode = (): string => '고급 모드';

export const dataDeletion__checked_selectors_matching_entries = (): string => '선택한 선택기와 일치하는 항목을 표시합니다.';

export const dataDeletion__choose_a_preset_or_select_items_individually = (): string => '프리셋을 사용하거나 항목을 개별적으로 선택한 후 삭제 전에 미리보기를 확인하세요.';

export const dataDeletion__clear_all_selections = (): string => '모든 선택 해제';

export const dataDeletion__delete_application_data = (): string => '애플리케이션 데이터 삭제';

export const dataDeletion__delete_data_matched_by_selected_selectors = ({ selectedCount, storageType }: { selectedCount: number; storageType: string }): string => (
  `이 출처에서 선택한 선택기 ${selectedCount}개와 일치하는 데이터가 삭제됩니다. 현재 저장소 프로바이더: ${storageType}.`
);

export const dataDeletion__delete_selected_data = (): string => '선택한 데이터 삭제';

export const dataDeletion__delete_selected_data_and_reload = (): string => '선택한 데이터 삭제 후 다시 로드';

export const dataDeletion__delete_selected_data_question = (): string => '선택한 데이터를 삭제하시겠어요?';

export const dataDeletion__deletion_preview = (): string => '삭제 미리보기';

export const dataDeletion__developer_focused_deletion_controls_for_naidan_storage_selectors = (): string => 'Naidan 저장소 선택기를 위한 개발자 중심 삭제 제어입니다.';

export const dataDeletion__factory_reset = (): string => '초기화';

export const dataDeletion__no_matching_entries = (): string => '일치하는 항목이 없습니다.';

export const dataDeletion__not_available_in_this_runtime = (): string => '이 런타임에서는 사용할 수 없음';

export const dataDeletion__preview_entries = (): string => '항목 미리보기';

export const dataDeletion__scanning_storage = (): string => '저장소 검색 중...';

export const dataDeletion__select_all = (): string => '모두 선택';

export const dataDeletion__select_at_least_one_deletion_selector = (): string => '삭제 선택기를 하나 이상 선택하세요.';

export const dataDeletion__select_factory_reset_items = (): string => '초기화할 항목 선택';

export const dataDeletion__selection_presets = (): string => '선택 프리셋';

export const endpointTypeDescription__connect_to_an_ollama_server = (): string => 'Ollama 서버에 연결';

export const endpointTypeDescription__connect_to_an_openai_compatible_api = (): string => 'OpenAI 호환 API에 연결';

export const endpointTypeDescription__run_gguf_models_in_this_browser = (): string => '브라우저에서 GGUF 모델 실행';

export const endpointTypeDescription__run_onnx_models_in_this_browser = (): string => '브라우저에서 ONNX 모델 실행';

export const endpointTypeDescription__use_models_built_into_your_browser = (): string => '브라우저 내장 모델 사용';

export const endpointTypeDescription__use_models_from_a_registered_connection = (): string => '등록한 연결의 모델 사용';

export const fileExplorer__add = (): string => '추가';
