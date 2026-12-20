export const Narration__audio_generation = (): string => '음성 생성';

export const Narration__switch_to_llama_cpp = (): string => 'llama.cpp 버전으로';

export const Narration__loading_session = (): string => '세션을 불러오는 중…';

export const Narration__text_to_read_aloud = (): string => '읽을 내용';

export const Narration__reading_language = (): string => '읽기 언어';

export const Narration__enter_text_to_read_aloud = (): string => '읽을 내용을 입력하세요…';

export const Narration__clear_text = (): string => '내용 지우기';

export const Narration__voice = (): string => '목소리';

export const Narration__built_in_voice = (): string => '모델에 내장된 목소리';

export const Narration__choose_a_reference_file = (): string => '참조 파일을 선택하세요.';

export const Narration__choose_reference_file_again = (): string => '음성을 다시 생성하려면 참조 파일을 다시 선택하세요.';

export const Narration__voice_description = (): string => '목소리 설명';

export const Narration__voice_description_example = (): string => '예: 부드럽고 맑은 중저음의 목소리';

export const Narration__speaking_style = (): string => '말투';

export const Narration__speaking_style_example = (): string => '예: 천천히 말을 건네듯이';

export const Narration__voice_library_and_new_voices = (): string => '목소리 라이브러리 및 목소리 추가';

export const Narration__irodori_voice_help = (): string => 'Irodori-TTS에서 저장한 목소리와 참조 파일을 사용할 수 있습니다.';

export const Narration__create_a_new_voice = (): string => '새 목소리 만들기';

export const Narration__add_reference_audio_or_gguf = (): string => '참조 음성 또는 목소리 GGUF 추가';

export const Narration__advanced_settings = (): string => '고급 설정';

export const Narration__seed = (): string => '시드';

export const Narration__random = (): string => '무작위';

export const Narration__downloading_model = (): string => '모델 다운로드 중';

export const Narration__generating_audio = (): string => '음성 생성 중';

export const Narration__download_and_generate = (): string => '다운로드 후 생성';

export const Narration__generate_with_new_voice = (): string => '새 목소리로 생성';

export const Narration__generate_audio = (): string => '음성 생성';

export const Narration__generated_audio = (): string => '생성 결과';

export const Narration__model_length_limit = (): string => '모델의 길이 제한에 도달했습니다. 글의 마지막 부분이 생략되었을 수 있습니다.';

export const Narration__favorite = (): string => '즐겨찾기';

export const Narration__export_audio = (): string => '음성 내보내기';

export const Narration__script_and_generation_settings = (): string => '원고 및 생성 설정';

export const Narration__restore_script_and_settings = (): string => '이 원고 및 설정으로 복원';

export const Narration__save_this_voice = (): string => '이 목소리 저장';

export const Narration__voice_name = (): string => '목소리 이름';

export const Narration__add = (): string => '추가';

export const Narration__generation_history = (): string => '생성 기록';

export const Narration__preparing_audio = (): string => '음성 준비 중…';

export const Narration__generated_audio_appears_here = (): string => '생성된 음성이 여기에 표시됩니다.';

export const Narration__character_count = ({ count }: { count: number }): string => String(count) + '자';

export const audioStudio__new_session = (): string => "새 세션";

export const audioStudio__memory_only = (): string => "현재 저장 방식으로는 초안이나 테이크를 저장할 수 없습니다. 나가기 전에 오디오를 내보내세요.";

export const audioStudio__cannot_read = (): string => "저장된 세션을 열 수 없어 덮어쓰기를 방지하기 위해 자동 저장을 중지했습니다.";

export const audioStudio__cannot_save = (): string => "변경사항을 저장할 수 없습니다. 나가기 전에 저장 공간을 확인하세요.";

export const audioStudio__another_editor = (): string => "다른 창에서 세션이 변경되었습니다. 새로고침하기 전에 작업 내용을 복사하세요.";

export const Narration__new_voice = (): string => "새 목소리";

export const Narration__reference_audio = (): string => "참조 음성";

export const Narration__voice_library = (): string => "목소리 보관함";

export const Narration__from_description = (): string => "설명으로 만들기";

export const Narration__without_a_reference = (): string => "참조 음성 없음";

export const Narration__select_audio = (): string => "오디오 파일 선택";

export const Narration__no_compatible_voice_model = (): string => "선택한 기기에 호환되는 음성 모델이 없습니다.";

export const Narration__take = ({ number }: { number: string }): string => `테이크 ${number}`;

export const Narration__script = ({ number }: { number: number }): string => `원고 ${number}`;

export const AudioDrama__select_voice = (): string => '음성 선택';

export const AudioDrama__choose_voices_for = ({ names }: { names: string }): string => `${names}에 저장한 음성을 지정하세요.`;

export const AudioDrama__save_a_voice_first = (): string => '오디오 생성에서 음성을 저장한 후 등장인물에 지정하세요.';

export const AudioDrama__acting_direction = (): string => '연기 지시';

export const AudioDrama__add = (): string => '추가';

export const AudioDrama__add_line = (): string => '대사 추가';

export const AudioDrama__calmly = (): string => '차분하게';

export const AudioDrama__cast = (): string => '등장인물';

export const AudioDrama__character = (): string => '등장인물';

export const AudioDrama__character_number = ({ number }: { number: number }): string => `등장인물 ${number}`;

export const AudioDrama__cheerfully = (): string => '밝게';

export const AudioDrama__choose_matching_model = (): string => '전체 대본에는 Drama 3을, 개별 대사에는 음성 합성 모델을 선택하세요.';

export const AudioDrama__confused = (): string => '당황해서';

export const AudioDrama__could_not_mix_lines = (): string => '대사를 합치지 못했습니다. 오디오와 대본 길이를 확인해 주세요.';

export const AudioDrama__delete_line = (): string => '대사 삭제';

export const AudioDrama__direction = (): string => '연출';

export const AudioDrama__direction_for_line = ({ number }: { number: number }): string => `대사 ${number} 연기 지시`;

export const AudioDrama__download_and_generate = (): string => '다운로드 후 생성';

export const AudioDrama__edited = (): string => '수정됨';

export const AudioDrama__enter_a_line = (): string => '대사 입력…';

export const AudioDrama__first_sixteen_characters = (): string => 'Drama 3에서는 처음 16명만 지원합니다. 나머지 대사의 등장인물을 변경하세요.';

export const AudioDrama__forcefully = (): string => '힘차게';

export const AudioDrama__generate_all = (): string => '전체 생성';

export const AudioDrama__generate_line = (): string => '이 대사 생성';

export const AudioDrama__generating = (): string => '생성 중…';

export const AudioDrama__generating_audio = (): string => '오디오 생성 중';

export const AudioDrama__go_to_line = (): string => '대사 위치로 이동';

export const AudioDrama__last_generated_audio = (): string => '마지막으로 생성한 오디오를 재생하고 저장합니다. 새 대사와 수정 사항은 아직 반영되지 않았습니다.';

export const AudioDrama__laughing = (): string => '웃으며';

export const AudioDrama__line = ({ number }: { number: number }): string => `대사 ${number}`;

export const AudioDrama__line_by_line = (): string => '대사별 생성';

export const AudioDrama__line_count = ({ count }: { count: number }): string => `대사 ${count}개`;

export const AudioDrama__loading_session = (): string => '세션을 불러오는 중…';

export const AudioDrama__model_selects_the_voice = (): string => '모델이 음성 선택';

export const AudioDrama__move_down = (): string => '아래로 이동';

export const AudioDrama__move_up = (): string => '위로 이동';

export const AudioDrama__name = (): string => '이름';

export const AudioDrama__new_script = (): string => '새 대본';

export const AudioDrama__no_reference = (): string => '참조 음성 없음';

export const AudioDrama__pause_after_line = ({ number }: { number: number }): string => `대사 ${number} 뒤의 간격`;

export const AudioDrama__play_line = (): string => '이 대사 재생';

export const AudioDrama__regenerate = (): string => '다시 생성';

export const AudioDrama__save_audio = (): string => '오디오 저장';

export const AudioDrama__script = (): string => '대본';

export const AudioDrama__seconds = ({ seconds }: { seconds: string }): string => `${seconds}초`;

export const AudioDrama__select_a_speech_model = (): string => '지원되는 음성 모델을 선택하세요.';

export const AudioDrama__slowly = (): string => '천천히';

export const AudioDrama__stop_preview = (): string => '미리 듣기 중지';

export const AudioDrama__surprised = (): string => '놀라서';

export const AudioDrama__timeline = (): string => '타임라인';

export const AudioDrama__voice_for = ({ name }: { name: string }): string => `${name}의 음성`;

export const AudioDrama__whisper = (): string => '속삭이듯';

export const AudioDrama__whole_script = (): string => '전체 대본 생성';

export const speechCues__pause = (): string => '잠시 멈춤';

export const speechCues__emphasis = (): string => '강조';

export const speechCues__whisper = (): string => '속삭임';

export const speechCues__slow = (): string => '느리게';

export const speechCues__fast = (): string => '빠르게';

export const speechCues__soft = (): string => '부드럽게';

export const speechCues__stress = (): string => '강세';

export const speechCues__forceful = (): string => '힘차게';

export const speechCues__calm_narration = (): string => '차분하게 읽기';

export const speechCues__giggle = (): string => '살짝 웃기';

export const speechCues__inhale = (): string => '숨 들이쉬기';

export const speechCues__sigh = (): string => '한숨';

export const speechCues__laugh = (): string => '웃기';

export const speechCues__speaker = ({ number }: { number: number }): string => `화자 ${number}`;

export const SpeechScriptEditor__edit_cue = ({ label }: { label: string }): string => `${label} 연출 편집`;

export const SpeechScriptEditor__edit_end_of_cue = ({ label }: { label: string }): string => `${label} 연출 끝 편집`;

export const SpeechScriptEditor__apply_to_selection = ({ label }: { label: string }): string => `선택 영역에 ${label} 적용`;

export const SpeechScriptEditor__cues = (): string => '연출';

export const SpeechScriptEditor__edit = (): string => '편집';

export const SpeechScriptEditor__raw = (): string => '원문';

export const SpeechCuePalette__change_cue = (): string => '연출 변경';

export const SpeechCuePalette__add_cue = (): string => '연출 추가';

export const SpeechCuePalette__speaker_tag = (): string => '화자 태그';

export const SpeechCuePalette__change_range_cue = (): string => '범위 연출 변경';

export const SpeechCuePalette__close = (): string => '닫기';

export const SpeechCuePalette__at_cursor = (): string => '커서 위치';

export const SpeechCuePalette__custom_cue = (): string => '사용자 지정 연출';

export const SpeechCuePalette__in_english_for_example_calm = (): string => '영어로 입력 (예시 calm)';

export const SpeechCuePalette__for_example_whisper_softly = (): string => '예시 작게 속삭이기';

export const SpeechCuePalette__change = (): string => '변경';

export const SpeechCuePalette__insert = (): string => '삽입';

export const SpeechCuePalette__selected_range = (): string => '선택 영역';

export const SpeechCuePalette__edit_in_raw = (): string => '원문 편집';

export const SpeechCuePalette__remove_speaker_tag = (): string => '화자 태그 제거';

export const SpeechCuePalette__remove_cue = (): string => '연출 제거';

export const AppSidebar__new_studio_session = (): string => '새 세션';

export const MediaSessions__sessions = (): string => '세션';

export const MediaSessions__delete_session = (): string => '세션 삭제';

export const MediaSessions__delete_session_and_its_contents = ({ name }: { name: string }): string => `‘${name}’ 세션과 그 내용을 삭제할까요? 이 작업은 취소할 수 없습니다.`;

export const StudioLayout__session_name = (): string => '세션 이름';

export const StudioLayout__rename_session = ({ name }: { name: string }): string => `‘${name}’ 이름 변경`;

export const StudioRunButton__stop = (): string => '중지';

export const StudioSelect__filter_options = (): string => '옵션 필터링';

export const StudioSelect__no_matching_options = (): string => '일치하는 옵션이 없습니다';

export const audioGeneration__switch_to_speech_cpp = (): string => 'speech.cpp로 전환';

export const StudioModelSelector__model = (): string => "모델";

export const StudioModelSelector__for_speech_synthesis = (): string => "음성 생성용";

export const StudioModelSelector__for_audio_enhancement = (): string => "녹음 복원용";

export const StudioModelSelector__for_subtitles = (): string => "자막 생성용";

export const StudioModelSelector__for_audio_drama = (): string => "오디오 드라마용";

export const StudioModelSelector__stored_on_this_device = (): string => "이 기기에 저장됨";

export const StudioModelSelector__select_the_model_again = (): string => "모델을 다시 선택하세요.";

export const StudioModelSelector__nine_built_in_voices = (): string => "내장 음성 9종";

export const StudioModelSelector__describe_the_speaking_style = (): string => "말투를 글로 지정";

export const StudioModelSelector__japanese_narration_with_cues = (): string => "대본 내 연출 지시가 가능한 일본어 낭독";

export const StudioModelSelector__voice_description_reference_audio_and_cues = (): string => "음성 설명, 참조 음성 및 대본 내 연출 지시";

export const StudioModelSelector__japanese_speech_synthesis = (): string => "일본어 음성 생성";

export const StudioModelSelector__generate_multiple_characters_together = (): string => "여러 등장인물의 음성을 한 번에 생성";

export const StudioModelSelector__multilingual_transcription = (): string => "다국어 받아쓰기";

export const StudioModelSelector__japanese_transcription = (): string => "일본어 받아쓰기";

export const StudioModelSelector__reduce_noise_and_echo = (): string => "잡음과 울림을 줄여 음성을 선명하게";

export const StudioModelSelector__reduce_noise_and_keep_laughter = (): string => "웃음소리를 유지하며 잡음 제거";

export const StudioModelSelector__download_to_check_compatibility = (): string => "다운로드하여 호환성 확인";

export const AudioTarget__compute_with = (): string => '처리 기기';

export const AudioTarget__this_device = (): string => '이 기기';

export const AudioTarget__connection_unavailable = (): string => 'Naidan RPC 연결을 사용할 수 없음';

export const AudioTarget__refresh_models = (): string => '모델 목록 새로고침';

export const AudioTarget__connect_in_rpc_settings = (): string => 'Naidan RPC 설정에서 선택한 기기에 연결하세요.';

export const AudioTarget__could_not_load_models = (): string => '모델 목록을 불러오지 못했습니다. 연결과 권한을 확인한 다음 새로고침하세요.';

export const AudioTarget__loading_models = (): string => '모델 목록을 불러오는 중…';

export const AudioTarget__no_models_available = (): string => '선택한 기기에 이 작업에 사용할 수 있는 모델이 없습니다.';

export const AudioTarget__input_sent_to_selected_device = (): string => '시작하면 입력 내용이 선택한 기기로 전송됩니다.';

export const AudioTarget__local_audio_unavailable_in_portable_html = (): string => '휴대용 HTML 버전에서는 이 기기에서 오디오를 처리할 수 없습니다. Naidan RPC를 사용하거나 호스팅 버전을 여세요.';

export const AudioTarget__could_not_check_permissions = (): string => '선택한 기기의 권한을 확인할 수 없습니다. 모델 목록을 새로고침한 후 다시 시도하세요.';

export const AudioTarget__not_allowed_on_selected_device = (): string => '선택한 기기에서 이 작업이 허용되지 않습니다. 해당 기기의 Naidan RPC 설정에서 권한을 확인한 후 모델 목록을 새로고침하세요.';

export const StudioPlayer__play = (): string => '재생';

export const StudioPlayer__pause = (): string => '일시중지';

export const StudioPlayer__go_back_5_seconds = (): string => '5초 뒤로';

export const StudioPlayer__skip_ahead_5_seconds = (): string => '5초 앞으로';

export const StudioPlayer__could_not_play_media = (): string => '이 미디어를 재생할 수 없습니다.';

export const StudioWaveform__playback_position = (): string => '재생 위치';

export const ExportOptions__file_name = (): string => '파일 이름';

export const ExportOptions__export = (): string => '내보내기';

export const ExportOptions__plain_text = (): string => '일반 텍스트';

export const ExportOptions__could_not_export_file = (): string => '파일을 내보낼 수 없습니다.';

export const ExportOptions__check_subtitle_times = (): string => '각 자막의 시작 시간과 종료 시간을 확인하세요.';
