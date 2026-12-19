export const launcher__back = (): string => "뒤로";

export const launcher__categories = (): string => "카테고리";

export const launcher__chat = (): string => "채팅";

export const launcher__close = (): string => "닫기";

export const launcher__connect_and_run_multiple_steps = (): string => "여러 단계를 연결해 실행";

export const launcher__create = (): string => "만들기";

export const launcher__create_images_from_text = (): string => "텍스트로 이미지 만들기";

export const launcher__create_subtitles_and_edit_video = (): string => "오디오와 동영상에 맞춰 자막 만들기 및 편집";

export const launcher__developer_tools = (): string => "개발자 도구";

export const launcher__edit = (): string => "편집";

export const launcher__features = (): string => "기능";

export const launcher__find_a_feature = (): string => "기능 찾기";

export const launcher__image_generation = (): string => "이미지 생성";

export const launcher__live_conversation = (): string => "실시간 대화";

export const launcher__long_form_dictation = (): string => "긴 글 받아쓰기";

export const launcher__more_features = (): string => "더 많은 기능";

export const launcher__no_matching_features = (): string => "일치하는 기능이 없습니다";

export const launcher__perform_a_script_with_multiple_voices = (): string => "여러 목소리로 대본 연기";

export const launcher__read_text_in_a_voice_you_choose = (): string => "원하는 목소리로 텍스트 읽기";

export const launcher__recording_enhancement = (): string => "녹음 개선";

export const launcher__reduce_noise_and_echo_in_recordings = (): string => "녹음의 잡음과 울림 줄이기";

export const launcher__return_to_your_conversation = (): string => "대화로 돌아가기";

export const launcher__speak_and_write = (): string => "말하기·쓰기";

export const launcher__talk_with_ai_using_your_voice = (): string => "음성으로 AI와 대화";

export const launcher__translate_text_into_another_language = (): string => "텍스트를 다른 언어로 번역";

export const launcher__translation = (): string => "번역";

export const launcher__turn_recordings_and_videos_into_text = (): string => "녹음과 동영상을 텍스트로 변환";

export const launcher__video_and_subtitle_editing = (): string => "자막 만들기 및 편집";

export const launcher__workflows = (): string => "워크플로";

export const launcher__write_by_speaking = (): string => "말하면서 글 쓰기";

export const liveConversation__add_attachment = (): string => 'Add an attachment';

export const liveConversation__allow_shell_tools = (): string => 'Allow browser shell tools';

export const liveConversation__allow_writes = (): string => 'Allow writes to this folder';

export const liveConversation__answer_text = (): string => 'Answer text';

export const liveConversation__applied_volume_multiplier = (): string => "적용된 배율";

export const liveConversation__approval = (): string => 'Waiting for tool approval';

export const liveConversation__approval_required = (): string => 'Review the commands before continuing';

export const liveConversation__approve_commands = (): string => 'Approve the listed commands';

export const liveConversation__as_fast_as_possible = (): string => "가능한 한 빠르게";

export const liveConversation__assistant = (): string => 'Model';

export const liveConversation__attach_images = (): string => 'Attach images to the next turn';

export const liveConversation__attachment_limits = (): string => 'Attach up to 4 images and 1 audio file (16 MiB each). Audio must be at most 3 minutes and supported by this browser.';

export const liveConversation__audio_details = (): string => 'Audio details';

export const liveConversation__audio_details_help = (): string => 'Measured from the samples sent to the model. Replay uses those same samples, after conversion to mono and the model sample rate. No loudness normalization is applied.';

export const liveConversation__audio_file = (): string => 'Audio file';

export const liveConversation__audio_file_generation_unavailable = (): string => "선택한 모델에서는 오디오 파일을 사용한 조사를 아직 지원하지 않습니다.";

export const liveConversation__audio_file_limits = (): string => "16 MiB 이하, 180초 이내의 오디오 파일 하나를 선택하세요.";

export const liveConversation__audio_input_method = (): string => "오디오 입력";

export const liveConversation__audio_retention_failed = (): string => 'Could not keep this audio for replay. The conversation can continue.';

export const liveConversation__audio_retention_limit = (): string => 'The 64 MiB audio retention limit was reached. This audio will not be kept for replay; the conversation can continue.';

export const liveConversation__audio_sent_to_model = (): string => 'Audio sent to the model';

export const liveConversation__audio_statistics = ({ seconds, sampleRate, peak, rms, clipped }: { seconds: string, sampleRate: number, peak: string, rms: string, clipped: number }): string => `${seconds}s · ${sampleRate} Hz · peak ${peak} · RMS ${rms} · clipped ${clipped}`;

export const liveConversation__audio_to_response = (): string => "음성 → 응답";

export const liveConversation__audio_to_transcription = (): string => "음성 → 받아쓰기";

export const liveConversation__automatic_recognition_language = (): string => "자동 / 모델 기본값";

export const liveConversation__back_to_chats = (): string => "채팅으로 돌아가기";

export const liveConversation__cancel_generation = (): string => "생성 취소";

export const liveConversation__cancel_model_loading = (): string => "불러오기 취소";

export const liveConversation__cancel_pending = (): string => 'Remove from queue';

export const liveConversation__cancel_transcription = (): string => "받아쓰기 취소";

export const liveConversation__capture_processing = (): string => "브라우저 오디오 처리";

export const liveConversation__catch_up_input_frames = (): string => "지연을 따라잡기 위해 전송한 프레임 수";

export const liveConversation__channels_and_playback = (): string => 'Channels and playback';

export const liveConversation__channels_help = (): string => 'Captured when you send or start talking. Queued messages keep their choices. Changing channels does not reload the model.';

export const liveConversation__checking_loaded_model = (): string => "불러온 모델 확인 중…";

export const liveConversation__checking_model = (): string => "모델 확인 중…";

export const liveConversation__choose_a_valid_seed = (): string => "조사 설정에서 난수 시드를 0 이상의 정수로 지정하세요.";

export const liveConversation__choose_a_valid_session_duration = (): string => "설정에서 대화의 최대 길이를 1~3600초로 지정하세요.";

export const liveConversation__choose_audio_file = (): string => "오디오 파일 선택";

export const liveConversation__choose_model = (): string => 'Choose a local model';

export const liveConversation__choose_output_channel = (): string => 'Choose voice, text, or both for the next response.';

export const liveConversation__clear_conversation = (): string => 'Clear conversation';

export const liveConversation__clear_investigation_record = (): string => "기록 지우기";

export const liveConversation__close_settings = (): string => 'Close settings';

export const liveConversation__closing = (): string => 'Ending session…';

export const liveConversation__compare_the_same_audio = (): string => "같은 오디오를 불러온 모델에 입력한 뒤 응답을 듣거나 저장해 확인할 수 있습니다. 마이크는 사용하지 않습니다.";

export const liveConversation__comparison_audio_retention_limit = (): string => "오디오 임시 보관 한도에 도달해 생성을 중지했습니다. 보관할 수 있었던 오디오만 남아 있습니다.";

export const liveConversation__comparison_retention_limit_reached = (): string => "비교 결과 보관 한도에 도달해 생성을 중지했습니다.";

export const liveConversation__continuous_audio_session = (): string => "연속 음성 세션";

export const liveConversation__continuous_conversation = (): string => "연속 음성 대화";

export const liveConversation__continuous_conversation_help = (): string => '헤드폰을 사용하는 것이 좋습니다. 듣기 준비가 되면 짧게 말한 뒤 중지하지 말고 응답을 기다리세요. 중지하면 응답을 포함한 전체 대화가 종료됩니다. 마이크 대화에서는 텍스트 입력, 첨부, 음성 받아쓰기, 셸 도구를 사용할 수 없습니다.';

export const liveConversation__continuous_conversation_running = (): string => "대화 중";

export const liveConversation__conversation = (): string => 'Conversation';

export const liveConversation__conversation_and_responses = (): string => "선택한 모델과 대화하기";

export const liveConversation__conversation_language = (): string => "대화 언어";

export const liveConversation__conversation_language_help = (): string => '대화 언어를 지정하려면 지침도 입력하세요. 지침을 비워 두면 모델이 다른 언어로 응답할 수 있습니다.';

export const liveConversation__conversation_settings = (): string => 'Conversation settings';

export const liveConversation__conversation_stopped = (): string => "대화가 중지되었습니다. 모델은 불러온 상태로 유지됩니다.";

export const liveConversation__conversation_time_limit_reached = (): string => "대화의 제한 시간에 도달했습니다. 계속하려면 다시 시작하세요.";

export const liveConversation__copy_transcription = (): string => "전체 텍스트 복사";

export const liveConversation__could_not_copy_transcription = (): string => "받아쓰기 결과를 복사하지 못했습니다. 텍스트를 선택해 직접 복사하세요.";

export const liveConversation__creating_investigation_zip = (): string => "ZIP 생성 중…";

export const liveConversation__ctrl_or_cmd_enter_to_send = (): string => 'Ctrl / Cmd + Enter to send';

export const liveConversation__deny_commands = (): string => 'Decline commands';

export const liveConversation__diagnostics = (): string => "조사 도구";

export const liveConversation__dialogue_start_ready_time = (): string => "대화 시작 완료까지";

export const liveConversation__discard_microphone_recording = (): string => "녹음 버리기";

export const liveConversation__discarded = (): string => 'Discarded from model memory';

export const liveConversation__download_then_start = (): string => 'Download a model from the catalog, or select an existing one, then start the conversation. You can prepare a message below.';

export const liveConversation__draft_channel_disabled = (): string => 'This draft includes a disabled or unsupported input channel. Enable it or remove the attachment before sending.';

export const liveConversation__drop_attachments = (): string => 'Drop images or an audio file';

export const liveConversation__drop_or_choose_audio = (): string => "오디오 파일을 여기에 놓거나 파일을 선택하세요.";

export const liveConversation__edit_pending_message = (): string => 'Next message';

export const liveConversation__empty_conversation = (): string => 'Start a session, then speak, type, or add an image. Microphone access starts only when you press record.';

export const liveConversation__end_session = (): string => 'End session';

export const liveConversation__enter_to_send = (): string => 'Enter to send · Shift+Enter for a new line';

export const liveConversation__ephemeral_session = (): string => 'Conversation and audio disappear on reload. Files written by the browser shell remain.';

export const liveConversation__execution_interruption = (): string => "실행 중단 이유";

export const liveConversation__execution_rtf = (): string => "실행 RTF";

export const liveConversation__execution_rtf_includes_waits = (): string => "실행 RTF는 출력 음성 1초당 실행 시간입니다. 입력 속도 조절, 처리 및 전송 대기 시간을 포함하므로 추론만의 속도는 아닙니다. 모델 로드와 입력 준비는 별도로 측정합니다.";

export const liveConversation__execution_time = (): string => "실행 시간";

export const liveConversation__failed = (): string => 'The operation could not be completed. Check the details below.';

export const liveConversation__fast_input_pacing_help = (): string => "처리 가능한 순서대로, 입력 속도를 맞추기 위한 대기 없이 보냅니다.";

export const liveConversation__file_generation_statistics = ({ submitted, frames, seconds, tail, gaps }: { submitted: number, frames: number, seconds: string, tail: string, gaps: number }): string => `전송 접수: ${submitted}개 샘플 · 출력: ${frames}프레임 · 경과 시간: ${seconds}초 · 끝부분 무음: ${tail}초 · 연속 번호 누락: ${gaps}`;

export const liveConversation__first_output_frame = (): string => "첫 출력 프레임";

export const liveConversation__first_output_may_precede_input = (): string => "첫 출력은 입력을 보내기 전의 초기 프레임일 수 있습니다. 음성에 답하기까지 걸린 시간이 아닙니다.";

export const liveConversation__fixed_seed_help = (): string => "기본값은 0입니다. 실행 결과를 비교할 때는 같은 시드를 사용하세요. 실행 환경에 따라 결과가 달라질 수 있습니다.";

export const liveConversation__folder = (): string => 'Folder';

export const liveConversation__generate_again = (): string => "다시 생성";

export const liveConversation__generate_from_audio_file = (): string => "오디오 파일에서 생성";

export const liveConversation__generate_response = (): string => "응답 생성";

export const liveConversation__generated_response = (): string => "생성된 응답";

export const liveConversation__generating_response = (): string => "응답 생성 중…";

export const liveConversation__generation_cancelled = (): string => "생성을 취소했습니다";

export const liveConversation__generation_complete = (): string => "생성 완료";

export const liveConversation__generation_stopped = (): string => "생성이 중지되었습니다";

export const liveConversation__hide_answer_text = (): string => 'Hide generated answer text';

export const liveConversation__idle = (): string => 'Not started';

export const liveConversation__image_limit = (): string => 'Use up to four images, each no larger than 16 MiB.';

export const liveConversation__images = (): string => 'Images';

export const liveConversation__images_require_omni = (): string => 'Image input is available after an Omni model has loaded. Video is not included.';

export const liveConversation__include_input_audio = (): string => "입력 오디오 포함";

export const liveConversation__include_instruction_text = (): string => "지시문 원문 포함";

export const liveConversation__inference_engine = (): string => "추론 엔진";

export const liveConversation__input_after_volume_adjustment = (): string => "음량 조정 후 입력 오디오";

export const liveConversation__input_after_volume_adjustment_help = (): string => "원본 오디오 파일은 변경하지 않습니다. 입력 음량 설정을 적용한 후 전송 요청이 접수된 오디오를 재생하거나 저장할 수 있습니다. 일찍 중지하면 모델이 아직 처리하지 않은 오디오가 포함될 수 있습니다.";

export const liveConversation__input_audio = (): string => "입력 오디오";

export const liveConversation__input_audio_cannot_keep_up = (): string => "마이크 오디오를 제때 처리하지 못했습니다. 오디오 누락을 막기 위해 대화를 중지했습니다. 다시 시작하세요.";

export const liveConversation__input_audio_length = (): string => "입력 오디오 길이";

export const liveConversation__input_before_volume_adjustment = (): string => "음량 조정 전 입력 오디오";

export const liveConversation__input_channels = (): string => 'Input channels';

export const liveConversation__input_finished_early = (): string => "예정된 음성을 모두 보내기 전에 입력이 종료되었습니다.";

export const liveConversation__input_level_not_observed = (): string => "아직 측정되지 않음";

export const liveConversation__input_pacing = (): string => "입력 전송 방식";

export const liveConversation__input_pacing_measurements = (): string => "입력 속도 측정";

export const liveConversation__input_preparation_time = (): string => "입력 준비";

export const liveConversation__input_processed_offline = (): string => '음성과 메시지는 브라우저에서 오프라인으로 처리됩니다.';

export const liveConversation__input_queue_limit_reached = (): string => "처리 대기 입력이 한도에 도달해 중단되었습니다. 처리가 이 입력 속도를 따라가지 못했습니다.";

export const liveConversation__input_submission_time = (): string => "입력 전송 시간";

export const liveConversation__input_text = (): string => 'Message';

export const liveConversation__input_volume = (): string => "입력 음량";

export const liveConversation__input_volume_clipped = ({ count }: { count: number }): string => `음량 조정으로 ${count}개 샘플에서 클리핑이 발생했습니다. 왜곡을 피하려면 배율을 낮춰 다시 실행하세요.`;

export const liveConversation__input_volume_comparison = (): string => "입력 음량 비교";

export const liveConversation__input_volume_comparison_help = (): string => "입력 음량을 하나 이상 선택하세요. 같은 모델, 설정, 오디오로 순서대로 응답을 생성합니다.";

export const liveConversation__input_volume_help = (): string => "선택한 배율로 입력 음량을 조정합니다. 1배는 변경하지 않습니다. 음량을 자동으로 조정하지 않습니다.";

export const liveConversation__instructions = (): string => 'Conversation instructions';

export const liveConversation__interrupt = (): string => 'Interrupt / discard this turn';

export const liveConversation__interrupt_and_talk = (): string => 'Interrupt and talk';

export const liveConversation__interrupted_when_page_hidden = (): string => "페이지가 숨겨져 중단되었습니다. 실시간 속도를 비교할 때는 이 페이지를 표시한 상태로 유지하세요.";

export const liveConversation__interruption_help = (): string => 'Stop playback and discard the current turn from the model context, including your input. Browser shell file changes are not undone.';

export const liveConversation__introduction = (): string => 'Talk with one local LFM3-Audio or Omni model. Add text or images without changing your existing chats.';

export const liveConversation__investigation_record = (): string => "조사 기록";

export const liveConversation__investigation_record_after_run = (): string => "조사를 실행하면 기록을 저장할 수 있습니다.";

export const liveConversation__investigation_settings = (): string => "조사 설정";

export const liveConversation__investigation_task = (): string => "조사할 기능";

export const liveConversation__investigation_zip_contents = (): string => "결과 텍스트, 모델 정보, 측정값과 수집된 로그를 저장합니다. 입력 오디오와 지시문 원문은 기본적으로 제외됩니다.";

export const liveConversation__keep_audio_help = (): string => '기본값은 꺼짐입니다. 대화나 메시지를 시작하기 전에 켜세요. 음성은 다시 듣거나 WAV로 저장할 수 있도록 메모리에만 보관됩니다. 끄면 보관된 대화 음성이 삭제됩니다. 다시 켜면 다음 대화나 메시지부터 보관됩니다. 이 설정은 조사 결과를 삭제하지 않습니다. 새 대화를 시작하거나 페이지를 새로고침하면 보관된 음성이 삭제됩니다.';

export const liveConversation__keep_audio_in_memory = (): string => "다시 듣기 위해 오디오 보관";

export const liveConversation__latest_messages = (): string => 'Latest messages';

export const liveConversation__limit = (): string => 'Response reached its limit';

export const liveConversation__listening = (): string => 'Listening…';

export const liveConversation__live_conversation = (): string => 'Live conversation';

export const liveConversation__live_input_auto_gain_control = (): string => "자동 음량 조정(AGC)";

export const liveConversation__live_input_clipped = (): string => "음성 왜곡을 방지하려면 입력 음량 배율을 낮추세요.";

export const liveConversation__live_input_echo_cancellation = (): string => "에코 제거(AEC)";

export const liveConversation__live_input_level_help = (): string => "배율은 마이크 오디오에 적용됩니다. 이 패널이 열려 있는 동안에만 입력 음량을 측정합니다.";

export const liveConversation__live_input_noise_suppression = (): string => "노이즈 억제(NS)";

export const liveConversation__live_input_processing_off = (): string => "꺼짐";

export const liveConversation__live_input_processing_on = (): string => "켜짐";

export const liveConversation__llama_cpp_investigation_unavailable = (): string => "브라우저 내 llama.cpp(이 조사에서는 지원되지 않음)";

export const liveConversation__load_model = (): string => "모델 불러오기";

export const liveConversation__load_model_to_generate = (): string => "생성하려면 먼저 대화 설정에서 모델을 불러오세요.";

export const liveConversation__load_selected_model_to_switch = (): string => "모델을 바꾸려면 ‘모델 불러오기’를 선택하세요. 그전까지는 현재 모델을 불러온 상태로 유지합니다.";

export const liveConversation__loaded_model = ({ name }: { name: string }): string => `불러온 모델: ${name}`;

export const liveConversation__loading = (): string => 'Loading model…';

export const liveConversation__loading_runtime = (): string => "실행 환경(Wasm)을 불러오는 중…";

export const liveConversation__manage_models_and_runtime = (): string => 'Manage models and runtime';

export const liveConversation__match_peak_to_percent = ({ percent }: { percent: string }): string => `피크를 ${percent}%로 맞추기`;

export const liveConversation__maximum_input_schedule_delay = (): string => "입력 전송 예정 시각 대비 최대 지연";

export const liveConversation__maximum_output_lateness = (): string => "출력 수신 최대 지연";

export const liveConversation__maximum_pending_input = (): string => "처리 대기 입력 최대량";

export const liveConversation__maximum_session_seconds = (): string => "최대 대화 길이(초)";

export const liveConversation__message_placeholder = (): string => 'Type a message, paste an image, or talk…';

export const liveConversation__microphone = (): string => 'Microphone';

export const liveConversation__microphone_and_response_audio_run_together = (): string => '헤드폰을 사용하는 것이 좋습니다. 듣기 준비가 되면 짧게 말한 뒤 중지하지 말고 응답을 기다리세요. 중지하면 전체 대화가 종료됩니다.';

export const liveConversation__microphone_audio_delay = ({ seconds }: { seconds: string }): string => `마이크 오디오 처리가 ${seconds}초 지연되고 있습니다.`;

export const liveConversation__microphone_muted = (): string => "마이크 음소거됨";

export const liveConversation__microphone_recording_help = (): string => "녹음을 중지하면 불러온 음성 인식 모델로 받아쓰기를 실행합니다. 모델을 불러오지 않았다면 녹음을 다시 듣거나 저장할 수 있습니다. 녹음은 최대 3분입니다.";

export const liveConversation__microphone_recording_in_progress = (): string => "마이크 녹음 중";

export const liveConversation__model = (): string => 'Model';
