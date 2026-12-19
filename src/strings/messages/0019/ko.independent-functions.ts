export const liveConversation__model_finished_before_all_input = (): string => "예정된 입력을 모두 보내기 전에 모델이 대화를 종료했습니다.";

export const liveConversation__model_inventory_failed = (): string => 'Could not find the selected model. Refresh the model list or choose another model.';

export const liveConversation__model_load_estimate_uses_stage_weights = (): string => "모델 준비 및 불러오기 단계에 따른 예상 진행률입니다.";

export const liveConversation__model_loaded = (): string => 'Model loaded';

export const liveConversation__model_loading_time = (): string => "모델 불러오기(최근)";

export const liveConversation__model_preference_failed = (): string => 'Could not save the model selection. You can still use it for this conversation.';

export const liveConversation__model_read_bytes = ({ loaded, total }: { loaded: string, total: string }): string => `읽음: ${loaded} / ${total} MiB`;

export const liveConversation__model_setup = (): string => 'Choose a model and its companion file together. These conversations require a WebGPU JSPI runtime.';

export const liveConversation__mute_microphone = (): string => "마이크 음소거";

export const liveConversation__mute_playback = (): string => 'Mute playback (still generates audio)';

export const liveConversation__new_conversation = (): string => 'New conversation';

export const liveConversation__new_conversation_confirmation = (): string => "새 대화를 시작할까요? 현재 대화, 초안, 전송 대기 메시지, 보관된 오디오, 조사 도구의 입력과 결과가 지워집니다. 불러온 모델은 메모리에 유지됩니다. 모델을 바꾸려면 선택한 모델을 별도로 불러오세요. 브라우저 셸에서 작성한 파일은 삭제되지 않습니다.";

export const liveConversation__no_folder = (): string => 'Choose an existing folder';

export const liveConversation__no_text_recognized = (): string => "텍스트를 인식하지 못했습니다. 입력 오디오를 들어 보고 다른 모델로도 시도해 보세요.";

export const liveConversation__open_transcription_tools = (): string => "받아쓰기 열기";

export const liveConversation__output_audio_cannot_keep_up = (): string => "응답 오디오를 제때 재생하지 못해 대화를 중지했습니다. 다시 시작하세요.";

export const liveConversation__output_audio_length = (): string => "출력 오디오 길이";

export const liveConversation__output_channels = (): string => 'Generate for the next response';

export const liveConversation__output_lateness_includes_input_and_queue = (): string => "초기 프레임을 제외하고, 해당 입력의 전송 예정 시각부터 출력 수신까지 측정합니다. 입력 전송 지연, 처리 대기 및 수신 시간을 포함하며, 음성에 답하기까지의 시간은 아닙니다.";

export const liveConversation__overall_model_load_estimate = (): string => "전체 예상 진행률";

export const liveConversation__partial_audio = (): string => 'Partial audio from an interrupted turn';

export const liveConversation__partial_conversation_audio = (): string => '이 음성에는 대화의 일부만 포함되어 있을 수 있습니다.';

export const liveConversation__partial_generation_saved = (): string => "이 결과에는 취소 또는 오류가 발생하기 전까지 생성된 오디오가 포함되어 있습니다.";

export const liveConversation__partial_microphone_recording = (): string => "녹음이 불완전할 수 있습니다. 오디오를 들어 확인하세요.";

export const liveConversation__peak_volume_help = (): string => "녹음 전체의 피크가 80%가 되도록 전체에 동일한 배율을 적용합니다. 처리 중 배율은 바뀌지 않으며 무음은 그대로 유지됩니다.";

export const liveConversation__pending_failed = (): string => 'The message could not be sent. Review it and retry, or remove it from the queue.';

export const liveConversation__pending_input_audio = (): string => "처리 대기 입력";

export const liveConversation__pending_limit = (): string => 'You can queue up to 8 messages. Your draft has been kept.';

export const liveConversation__pending_messages = (): string => 'Send after the response';

export const liveConversation__playback_muted = (): string => "재생 음소거됨";

export const liveConversation__playing = (): string => 'Playing response';

export const liveConversation__prepare_next_message = (): string => 'You can prepare the next message while the model responds. Send queues it; the microphone interrupts.';

export const liveConversation__preparing_audio = (): string => 'Preparing audio…';

export const liveConversation__preparing_model = (): string => "모델 준비 중…";

export const liveConversation__preparing_output_audio = (): string => "출력 음성 준비 중…";

export const liveConversation__preparing_runtime = (): string => "실행 환경 준비 중…";

export const liveConversation__preview_image = ({ name }: { name: string }): string => `Preview image: ${name}`;

export const liveConversation__processing_after_input = (): string => "입력 전송 후 처리 시간";

export const liveConversation__processing_remaining_input = (): string => "남은 입력 처리 중…";

export const liveConversation__random_seed = (): string => "난수 시드";

export const liveConversation__reading_model_file = (): string => "모델 파일을 읽는 중…";

export const liveConversation__ready = (): string => 'Ready for your next turn';

export const liveConversation__ready_for_continuous_conversation = (): string => "모델이 준비되었습니다. 아래 버튼으로 대화를 시작할 수 있습니다.";

export const liveConversation__ready_to_talk = (): string => 'Ready. Talk, type a message, or add an image or audio file.';

export const liveConversation__real_time_input_pacing_help = (): string => "원래 음성의 길이에 맞춰 보냅니다. 대기 시간도 실행 시간에 포함됩니다. 마이크 녹음이나 실시간 재생은 하지 않습니다.";

export const liveConversation__real_time_pace = (): string => "실시간 속도";

export const liveConversation__recognition_language = (): string => "오디오 언어";

export const liveConversation__recorded_audio = (): string => 'Recorded audio';

export const liveConversation__recorded_microphone_audio = (): string => "녹음된 오디오";

export const liveConversation__recording = (): string => 'Recording — press finish to send';

export const liveConversation__recording_limit_reached = (): string => "3분 한도에 도달해 녹음을 중지했습니다.";

export const liveConversation__refresh_folders = (): string => 'Refresh folders';

export const liveConversation__release_model = (): string => 'Release model';

export const liveConversation__release_model_confirmation = (): string => 'Release the model from memory? Any active response and queued messages will stop. Starting again will reload the model. Downloaded model files and browser shell files will remain.';

export const liveConversation__release_to_change_session_setup = (): string => 'To change the instructions or folder permissions, release the model and start again.';

export const liveConversation__releasing_model = (): string => 'Releasing model…';

export const liveConversation__remaining_conditions_not_run = ({ count }: { count: number }): string => `남은 ${count}개 조건은 실행하지 않았습니다.`;

export const liveConversation__remove = (): string => 'Remove';

export const liveConversation__remove_audio_to_talk = (): string => 'Remove the attached audio file before using the microphone';

export const liveConversation__responding = (): string => 'Generating a response…';

export const liveConversation__response_condition_progress = ({ completed, total }: { completed: number, total: number }): string => `${total}개 조건 중 ${completed}개 처리 완료`;

export const liveConversation__response_microphone_recording_help = (): string => "모델을 불러오기 전에도 최대 3분까지 녹음할 수 있습니다. 중지한 뒤 ‘응답 생성’을 선택하면 녹음이 모델로 전송됩니다. 실시간 대화와는 별개입니다.";

export const liveConversation__retained_conversation_audio = (): string => '보관된 대화 음성';

export const liveConversation__retained_conversation_audio_help = (): string => '다시 들으려면 먼저 대화를 종료하세요. 입력 음성에는 모델로 전송하기 위해 접수된 PCM이 들어 있습니다. 모델이 모든 샘플을 처리했다는 뜻은 아닙니다. 중지하거나 오류가 발생하면 전송 대기 중이거나 완료되지 않은 입력이 포함될 수 있습니다. 응답 음성은 재생 전 모델 출력입니다.';

export const liveConversation__retry_pending = (): string => 'Retry';

export const liveConversation__run_total = (): string => "입력 준비를 포함한 전체 실행 시간";

export const liveConversation__runtime_loading_bytes = ({ fetched, loaded, total }: { fetched: string, loaded: string, total: string }): string => `수신: ${fetched} MiB · Wasm ${loaded} / ${total} MiB`;

export const liveConversation__save_input_audio_wav = (): string => '입력 음성을 WAV로 저장';

export const liveConversation__save_investigation_zip = (): string => "ZIP 저장";

export const liveConversation__save_recorded_audio = (): string => "녹음을 WAV로 저장";

export const liveConversation__save_response_wav = (): string => "응답을 WAV로 저장";

export const liveConversation__save_submitted_input_wav = (): string => "전송 요청이 접수된 입력을 WAV로 저장";

export const liveConversation__send = (): string => 'Send';

export const liveConversation__send_after_response = (): string => 'Send after the response';

export const liveConversation__sending_input_audio = (): string => "입력 음성 전송 중…";

export const liveConversation__session_ended = (): string => "대화 종료";

export const liveConversation__session_setup = (): string => 'Session setup';

export const liveConversation__set_volume_multiplier = (): string => "배율 지정";

export const liveConversation__setting_unknown = (): string => "확인되지 않음";

export const liveConversation__shell_in_browser = (): string => 'Shell in browser';

export const liveConversation__speech_cpp_in_browser = (): string => "브라우저 내 speech.cpp";

export const liveConversation__speech_model_setup = (): string => "Haru 대화용 GGUF 모델 파일 하나를 선택하세요. 불러온 뒤 연속 음성 대화를 시작할 수 있습니다.";

export const liveConversation__speech_requires_hosted_version = (): string => "음성 대화를 사용하려면 호스팅 버전이 필요합니다.";

export const liveConversation__speech_runtime_unavailable = (): string => "이 환경에서는 음성 대화를 사용할 수 없습니다.";

export const liveConversation__speech_sdk_not_available = (): string => "이 버전에는 음성 대화 실행 환경이 아직 포함되어 있지 않습니다.";

export const liveConversation__start_continuous_conversation = (): string => "대화 시작";

export const liveConversation__start_microphone_recording = (): string => "녹음 시작";

export const liveConversation__start_recording = (): string => 'Start recording';

export const liveConversation__start_session = (): string => 'Start session';

export const liveConversation__starting_dialogue = (): string => "대화 시작 중…";

export const liveConversation__stop_and_send = (): string => 'Finish speaking and send';

export const liveConversation__stop_continuous_conversation = (): string => "대화 중지";

export const liveConversation__stop_microphone_recording = (): string => "녹음 중지";

export const liveConversation__stop_response = (): string => 'Interrupt';

export const liveConversation__stopping = (): string => 'Stopping safely…';

export const liveConversation__submitted_input_audio = (): string => "전송 접수된 입력 음성";

export const liveConversation__talk = (): string => 'Talk';

export const liveConversation__text_input = (): string => 'Text input';

export const liveConversation__text_to_speech = (): string => "텍스트 → 음성";

export const liveConversation__text_to_speech_unavailable = (): string => "이 모델에서는 텍스트로 음성을 생성하는 조사를 아직 지원하지 않습니다.";

export const liveConversation__time_to_first_output = (): string => "생성 시작부터 첫 출력까지";

export const liveConversation__timings = (): string => "시간 측정";

export const liveConversation__transcribe_again = (): string => "다시 받아쓰기";

export const liveConversation__transcribe_audio_file = (): string => "오디오 받아쓰기";

export const liveConversation__transcribe_audio_file_help = (): string => "불러온 모델로 오디오 파일이나 마이크 녹음을 받아쓰고, 인식 결과와 처리 시간을 확인할 수 있습니다.";

export const liveConversation__transcribe_file = (): string => "받아쓰기";

export const liveConversation__transcribe_my_audio = (): string => 'Transcribe my audio on this turn';

export const liveConversation__transcribing = (): string => 'Transcribing with the same model…';

export const liveConversation__transcribing_audio_file = (): string => "받아쓰기 중…";

export const liveConversation__transcript = (): string => 'Input transcript';

export const liveConversation__transcription_cancelled = (): string => "받아쓰기를 취소했습니다.";

export const liveConversation__transcription_copied = (): string => "복사했습니다";

export const liveConversation__transcription_cost = (): string => 'Optional extra inference with the same model before answering. Audio is understood directly even when this is off.';

export const liveConversation__transcription_model_is_not_for_conversation = (): string => "이 모델은 음성 인식용입니다. 조사 도구를 열어 오디오 파일이나 마이크 녹음을 받아쓸 수 있습니다.";

export const liveConversation__transcription_model_limit = (): string => "모델의 처리 한도에 도달했습니다. 더 짧은 오디오로 다시 시도하세요.";

export const liveConversation__transcription_model_required = (): string => "받아쓰기를 지원하는 모델을 선택해 불러오세요.";

export const liveConversation__transcription_processing_time = (): string => "받아쓰기 처리 시간";

export const liveConversation__transcription_processing_time_help = (): string => "오디오를 인식 처리에 전달한 시점부터 완료될 때까지의 경과 시간으로, 전송과 입력 데이터 복사 시간이 포함됩니다. 모델 불러오기와 입력 준비 시간은 별도로 측정합니다.";

export const liveConversation__transcription_result = (): string => "받아쓰기 결과";

export const liveConversation__unmute_microphone = (): string => "마이크 음소거 해제";

export const liveConversation__unmute_playback = (): string => "재생 음소거 해제";

export const liveConversation__voice = (): string => 'Voice';

export const liveConversation__voice_message = (): string => 'Voice message';

export const liveConversation__voice_response = (): string => 'Voice response';

export const liveConversation__wait_for_response_after_input = ({ seconds }: { seconds: number }): string => `입력 후 ${seconds}초 동안 무음을 보내 응답을 기다립니다. 같은 오디오로 반복해서 생성할 수 있습니다.`;

export const liveConversation__waiting_for_audio = (): string => "응답 오디오 대기 중";

export const liveConversation__wav_contains_generated_audio = (): string => "WAV에는 재생 전의 모델 출력이 들어 있습니다. 다른 플레이어에서 비교하거나 조사용으로 공유할 수 있습니다.";

export const liveConversation__wesh_help = (): string => 'Choose a folder before starting. Every command requires approval. Only /workspace is mounted; chat data is not exposed.';

export const liveConversation__wesh_tools = (): string => 'Allow Wesh tool requests';

export const liveConversation__working = (): string => 'Running approved commands…';

export const liveConversation__you = (): string => 'You';

export const llamaCppBrowserDownloads__active_downloads = ({ count }: { count: number }): string => `${count}개 진행 중`;

export const llamaCppBrowserDownloads__all = (): string => "전체";

export const llamaCppBrowserDownloads__approximately_size = ({ size }: { size: string }): string => `약 ${size}`;

export const llamaCppBrowserDownloads__change_default_model = (): string => "기본 모델을 변경할까요?";

export const llamaCppBrowserDownloads__check_download_contents = (): string => '내용 확인';

export const llamaCppBrowserDownloads__checking_hugging_face = (): string => "Hugging Face 확인 중…";

export const llamaCppBrowserDownloads__clear_search = (): string => "검색 지우기";

export const llamaCppBrowserDownloads__default_model = (): string => "기본 모델";

export const llamaCppBrowserDownloads__details = (): string => "세부정보";

export const llamaCppBrowserDownloads__download = (): string => "다운로드";

export const llamaCppBrowserDownloads__download_contents = (): string => '다운로드 내용';

export const llamaCppBrowserDownloads__endpoint_type = (): string => "엔드포인트 유형";

export const llamaCppBrowserDownloads__global_settings_scope = (): string => "기본 설정이 변경됩니다. 개별 설정이 있는 채팅과 그룹은 변경되지 않습니다.";

export const llamaCppBrowserDownloads__in_use = (): string => "사용 중";

export const llamaCppBrowserDownloads__memory = (): string => "메모리";

export const llamaCppBrowserDownloads__model_catalog = (): string => '모델 카탈로그';

export const llamaCppBrowserDownloads__no_matching_models = (): string => "일치하는 모델이 없습니다";

export const llamaCppBrowserDownloads__not_set = (): string => "설정되지 않음";

export const llamaCppBrowserDownloads__pause = (): string => "일시중지";

export const llamaCppBrowserDownloads__paused = (): string => "다운로드 일시중지됨";

export const llamaCppBrowserDownloads__pausing = (): string => "일시중지 중…";

export const llamaCppBrowserDownloads__plan_needs_review = (): string => "파일을 자동으로 선택할 수 없습니다. 다운로드 내용을 확인하거나 저장소 입력란에서 파일을 선택하세요.";

export const llamaCppBrowserDownloads__queue_position = ({ position }: { position: number }): string => `대기 중 · ${position}번째`;

export const llamaCppBrowserDownloads__refresh_download_contents = (): string => '내용 새로고침';

export const llamaCppBrowserDownloads__required_companion_included = (): string => "Required companion included";

export const llamaCppBrowserDownloads__resume = (): string => "다시 시작";

export const llamaCppBrowserDownloads__retry = (): string => "다시 시도";

export const llamaCppBrowserDownloads__save_file_to_device = (): string => "기기에 파일 저장";

export const llamaCppBrowserDownloads__set_as_default = (): string => "기본값으로 설정";

export const llamaCppBrowserDownloads__settings_changed_review_again = (): string => "확인 중 설정이 변경되었습니다. 새 값을 확인하고 다시 시도하세요.";

export const llamaCppBrowserDownloads__total = (): string => "합계";

export const llamaCppBrowserDownloads__use_this_model = (): string => "Use this model";

export const llamaCppBrowserDownloads__waiting = (): string => "대기 중";

export const llamaCppBrowser__approximately_gb = ({ size }: { size: string }): string => `약 ${size} GB`;

export const llamaCppBrowser__automatic_profile = ({ profile }: { profile: string | undefined }): string => profile === undefined ? '자동' : `자동 (${profile})`;

export const llamaCppBrowser__automatic_profile_description = (): string => "브라우저가 지원하면 WebGPU를 사용하고, 그렇지 않으면 호환되는 CPU 프로필을 선택합니다.";

export const llamaCppBrowser__automatic_recommended = (): string => "자동 (권장)";

export const llamaCppBrowser__check_browser_support = (): string => '브라우저 지원 확인';

export const llamaCppBrowser__checking_browser_support = (): string => '브라우저 지원 확인 중…';

export const llamaCppBrowser__checking_model_files = (): string => "모델 파일 확인 중…";

export const llamaCppBrowser__choose_gguf_files = (): string => "GGUF 파일 선택";

export const llamaCppBrowser__choose_model_folder = (): string => "모델 폴더 선택";

export const llamaCppBrowser__context_size = (): string => "컨텍스트 크기(토큰)";

export const llamaCppBrowser__delete_model = (): string => "모델 삭제";

export const llamaCppBrowser__delete_model_confirmation = (): string => "이 로컬 모델을 브라우저 저장소에서 영구적으로 삭제할까요?";

export const llamaCppBrowser__drop_model_folders_or_gguf_files_here = (): string => "모델 폴더 또는 GGUF 파일을 여기에 놓으세요";

export const llamaCppBrowser__endpoint_label = (): string => "브라우저 내 llama.cpp";

export const llamaCppBrowser__files_changed_review_before_deleting = (): string => "파일이 변경되어 삭제를 중단했습니다. 목록을 확인한 후 다시 시도하세요.";

export const llamaCppBrowser__files_to_delete = (): string => "삭제할 파일";

export const llamaCppBrowser__generating = (): string => "생성 중";

export const llamaCppBrowser__gguf_files_only = (): string => "GGUF 모델 파일(.gguf)을 선택하세요.";

export const llamaCppBrowser__gguf_model_files = (): string => "GGUF 모델 파일";

export const llamaCppBrowser__image_chat_requires_matching_projector = (): string => "이미지를 사용하려면 모델 폴더에 호환되는 mmproj GGUF를 넣으세요. 오디오 및 동영상 입력은 지원하지 않습니다.";

export const llamaCppBrowser__import_downloaded_gguf = (): string => "이미 다운로드한 GGUF 파일을 선택하세요. 브라우저의 비공개 저장소에 저장됩니다.";

export const llamaCppBrowser__import_gguf = (): string => "GGUF 가져오기";

export const llamaCppBrowser__import_then_select = (): string => "가져온 후 연결에서 브라우저 내 llama.cpp를 선택하고 해당 파일을 모델로 선택하세요. 파일 이름은 고유해야 합니다.";

export const llamaCppBrowser__imported_models = (): string => "가져온 모델";

export const llamaCppBrowser__importing = (): string => "가져오는 중";

export const llamaCppBrowser__inference_settings = (): string => "추론 설정";

export const llamaCppBrowser__initializing = (): string => "초기화 중";

export const llamaCppBrowser__loading = (): string => "모델 로딩 중";

export const llamaCppBrowser__loading_model_list = (): string => "모델 목록을 불러오는 중";

export const llamaCppBrowser__manage_gguf_models = (): string => "로컬 GGUF 모델";

export const llamaCppBrowser__memory_estimate_gib = ({ memory }: { memory: string }): string => `예상 메모리: ${memory} GiB`;

export const llamaCppBrowser__no_compatible_runtime = (): string => '이 브라우저에서 사용할 수 있는 실행 환경이 없습니다.';

export const llamaCppBrowser__no_imported_models = (): string => "가져온 모델이 없습니다";

export const llamaCppBrowser__not_checked = (): string => "확인 안 됨";

export const llamaCppBrowser__operation_failed = (): string => "작업에 실패했습니다";

export const llamaCppBrowser__or_choose_files_from_your_device = (): string => "또는 기기에 다운로드한 파일을 선택하세요.";
