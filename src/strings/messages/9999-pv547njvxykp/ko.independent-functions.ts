export const AudioDrama__script_voice = (): string => '이 대본의 목소리';

export const AudioDrama__choose_automatically = (): string => '자동 선택';

export const AudioDrama__use_a_line_or_sample = (): string => '적절한 대사를 참조 음성으로 사용합니다. 적절한 대사가 없으면 예문으로 별도의 음성을 생성합니다.';

export const AudioDrama__choose_a_new_voice = (): string => '목소리 다시 선택';

export const AudioDrama__use_this_voice = (): string => '이 대사의 목소리를 등장인물에 적용';

export const AudioDrama__preview_voice = (): string => '목소리 미리 듣기';

export const AudioDrama__preparing_voice = (): string => '목소리 준비 중…';

export const generateDrama__could_not_establish_voice = (): string => '참조 음성을 만들지 못했습니다. 다시 시도하거나 저장한 음성을 선택하세요.';

export const scriptData__line = ({ line, message }: { line: number; message: string }): string => `${line}행 — ${message}`;

export const scriptData__entry = ({ entry, message }: { entry: number; message: string }): string => `항목 ${entry} — ${message}`;

export const scriptData__enter_script = (): string => '원고를 입력하세요.';

export const scriptData__check_yaml = (): string => 'YAML 형식을 확인하세요.';

export const scriptData__check_json = (): string => 'JSON 형식을 확인하세요.';

export const scriptData__specify_either_model_id_or_models = (): string => 'modelId와 models 중 하나만 지정하세요.';

export const scriptData__model_id_must_be_nonempty = (): string => 'modelId에 비어 있지 않은 문자열을 입력하세요.';

export const scriptData__one_model_request_per_import = (): string => '최상위에 모델 조건을 한 번만 지정하세요.';

export const scriptData__check_model_pattern = ({ index }: { index: number | undefined }): string => (
  `${index === undefined ? 'models' : 'models[' + (index - 1) + ']'} 항목을 확인하세요. type은 regex, pattern은 문자열을 사용하고 flags는 [i]로 지정하거나 생략하세요.`
);

export const scriptData__use_a_top_level_array = ({ key }: { key: string }): string => `${key} 항목을 최상위 배열로 지정하세요.`;

export const scriptData__enter_at_least_one_script = (): string => '원고를 한 개 이상 입력하세요.';

export const scriptData__enter_dialogue = (): string => '대사를 한 줄 이상 입력하세요.';

export const scriptData__seed_must_be_a_nonnegative_integer = (): string => 'seed에 0 이상의 정수를 입력하세요.';

export const scriptData__use_speaker_name_or_number = (): string => 'speaker에 이름이나 0~15 사이의 숫자를 입력하세요.';

export const scriptData__pause_in_seconds = (): string => 'pause를 0~3초 사이로 지정하세요.';

export const scriptData__check_speaker_tags = (): string => '화자 태그를 확인하세요. 번호는 0~15입니다.';

export const scriptData__use_speaker_or_tags = (): string => 'speaker를 지정하거나 화자 태그가 있는 원문 전체를 붙여넣으세요.';

export const scriptData__must_be_a_string = ({ key }: { key: string }): string => `${key} 항목을 문자열로 지정하세요.`;

export const scriptData__unsupported_fields = ({ keys }: { keys: string }): string => `지원하지 않는 항목 — ${keys}`;

export const ScriptModelChoice__current_model = (): string => '현재 모델';

export const ScriptModelChoice__model_id_matched = (): string => 'modelId 일치';

export const ScriptModelChoice__model_id_not_found = (): string => '지정한 modelId를 찾을 수 없습니다';

export const ScriptModelChoice__select_a_model = (): string => '모델을 선택하세요';

export const ScriptModelChoice__no_matching_models = (): string => '조건에 맞는 모델이 없습니다';

export const ScriptModelChoice__matched_pattern = ({ index }: { index: number }): string => `${index}번째 조건과 일치`;

export const ScriptModelChoice__check_pattern = ({ index }: { index: number }): string => `${index}번째 정규식을 확인하세요`;

export const ScriptModelChoice__selected_manually = (): string => '직접 선택함';

export const ScriptModelChoice__reset = (): string => '원고 설정 사용';

export const ScriptModelChoice__model_to_use = (): string => '사용할 모델';

export const ScriptModelChoice__specify_a_model = (): string => '모델 지정 방법';

export const ScriptModelChoice__matching_order = (): string => 'modelId에 전체 ID를 입력하거나 models에 정규식을 우선순위대로 나열하세요.';

export const ScriptModelChoice__provider_models_only = (): string => '선택한 기기의 모델만 검색합니다.';

export const ScriptModelChoice__prefer_local_models = (): string => '같은 조건에서는 이 기기에 있는 모델을 우선합니다.';

export const ScriptModelChoice__it_was_a_quiet_night = (): string => '고요한 밤이었어요.';

export const ScriptJson__edit_json_jsonl_or_yaml = (): string => 'JSON, JSONL 또는 YAML로 원고 편집';

export const ScriptJson__script_data = (): string => '원고 데이터';

export const ScriptJson__edit_script_and_settings = (): string => '원고 및 설정 편집';

export const ScriptJson__close = (): string => '닫기';

export const ScriptJson__create_a_session_per_script = (): string => '선택한 모델로 원고마다 새 세션을 만듭니다.';

export const ScriptJson__paste_multiple_scripts = (): string => 'JSON, JSONL 또는 YAML로 원고 여러 개를 붙여넣을 수 있습니다.';

export const ScriptJson__ignored_fields = ({ fields }: { fields: string }): string => `현재 설정에서 무시되는 항목 — ${fields}`;

export const ScriptJson__copied = (): string => '복사됨';

export const ScriptJson__copy_script_data = (): string => '원고 데이터 복사';

export const ScriptJson__copy_manually = (): string => '선택한 텍스트를 직접 복사하세요.';

export const ScriptJson__add_scripts = ({ count }: { count: number }): string => `원고 ${count}개 추가`;

export const ScriptJson__add_as_new = (): string => '새 원고로 추가';

export const ScriptJson__apply_to_script = (): string => '원고에 적용';

export const DramaScriptDialog__speaker_number = ({ name, number }: { name: string; number: number }): string => `${name}(화자 ${number})`;

export const DramaScriptDialog__actor_voice = ({ name, voice }: { name: string; voice: string }): string => `${name}(${voice})`;

export const DramaScriptDialog__edit_raw_drama_3 = (): string => 'Drama 3 원문 편집';

export const DramaScriptDialog__edit_script_formats = (): string => 'JSONL, JSON, YAML 또는 Drama 3 원문 편집';

export const DramaScriptDialog__bulk_edit = (): string => '일괄 편집';

export const DramaScriptDialog__edit_entire_script = (): string => '전체 대본 편집';

export const DramaScriptDialog__close = (): string => '닫기';

export const DramaScriptDialog__script_formats = (): string => 'JSONL, JSON, YAML 또는 Drama 3 원문';

export const DramaScriptDialog__copied = (): string => '복사됨';

export const DramaScriptDialog__copy = (): string => '복사';

export const DramaScriptDialog__script_data = (): string => '대본 데이터';

export const DramaScriptDialog__example_line = (): string => '{"speaker":"미나","text":"들려?","instructions":"속삭이듯","pause":0.5}';

export const DramaScriptDialog__copy_manually = (): string => '선택한 대본을 직접 복사하세요.';

export const DramaScriptDialog__line_count = ({ count }: { count: number }): string => `대사 ${count}개`;

export const DramaScriptDialog__keep_cues_in_speaker_lines = (): string => '화자 태그로 대사를 구분합니다. 연출 지시는 본문에 그대로 남습니다.';

export const DramaScriptDialog__speaker_and_text_help = (): string => (
  'speaker에 등장인물 이름을, text에 대사를 입력하세요. 이름이 같으면 같은 배역으로 지정됩니다. instructions에는 연기 지시를, pause에는 대사 뒤에 쉴 시간을 초 단위로 입력하세요.'
);

export const DramaScriptDialog__generate_together = (): string => '한 번에 생성';

export const DramaScriptDialog__generate_per_line = (): string => '대사별로 생성';

export const DramaScriptDialog__applying_replaces_takes = (): string => '현재 대본에 적용하면 생성한 오디오가 삭제됩니다. 유지하려면 ‘새 대본으로 열기’를 선택하세요.';

export const DramaScriptDialog__open_as_new_script = (): string => '새 대본으로 열기';

export const DramaScriptDialog__apply_to_script = (): string => '대본에 적용';

export const MediaSource__change = (): string => '변경';

export const MediaSource__choose_file = (): string => '파일 선택';

export const MediaSource__drop_an_audio_or_video_file = (): string => "오디오 또는 동영상 파일 놓기";

export const MediaSource__drop_an_audio_file = (): string => '오디오 파일 놓기';

export const MediaSource__drop_here = (): string => '여기에 놓기';

export const RecordingEnhancement__after = (): string => '복원 후';

export const RecordingEnhancement__apply_to = (): string => '적용 범위';

export const RecordingEnhancement__before = (): string => '복원 전';

export const RecordingEnhancement__choose_a_recording_to_show_waveform = (): string => '녹음을 선택하면 파형이 표시됩니다.';

export const RecordingEnhancement__choose_range = (): string => '구간 지정';

export const RecordingEnhancement__clearer_speech = (): string => '말소리 선명하게';

export const RecordingEnhancement__compare = (): string => '비교해 듣기';

export const RecordingEnhancement__could_not_enhance = (): string => '녹음을 복원할 수 없습니다.';

export const RecordingEnhancement__download_and_enhance = (): string => '다운로드 후 복원';

export const RecordingEnhancement__end = (): string => '종료';

export const RecordingEnhancement__enhance_recording = (): string => '녹음 복원';

export const RecordingEnhancement__enhanced_playback_position = (): string => '복원 후 재생 위치';

export const RecordingEnhancement__enhancement_method = (): string => '복원 방법';

export const RecordingEnhancement__enhancing = (): string => '복원 중';

export const RecordingEnhancement__keep_laughter = (): string => '웃음소리 유지';

export const RecordingEnhancement__model_file = (): string => '모델 파일';

export const RecordingEnhancement__original_playback_position = (): string => '복원 전 재생 위치';

export const RecordingEnhancement__original_recording = (): string => '원본 녹음';

export const RecordingEnhancement__reduce_noise_and_echo = (): string => '잡음과 울림을 줄여 말소리를 선명하게 합니다';

export const RecordingEnhancement__reduce_noise_and_keep_laughter = (): string => '웃음소리를 유지하면서 잡음을 줄입니다';

export const RecordingEnhancement__save_enhanced_recording = (): string => '복원한 녹음 저장';

export const RecordingEnhancement__start = (): string => '시작';

export const RecordingEnhancement__undo_enhancement = (): string => '복원 실행 취소';

export const RecordingEnhancement__whole_recording = (): string => '전체';

export const SubtitleEditor__add_subtitle = (): string => '자막 추가';

export const SubtitleEditor__automatic = (): string => '자동';

export const SubtitleEditor__automatic_subtitles = (): string => '자막 자동 생성';

export const SubtitleEditor__could_not_generate_subtitles = (): string => '자막을 생성할 수 없습니다.';

export const SubtitleEditor__could_not_read_media = (): string => "오디오 또는 동영상을 불러올 수 없습니다.";

export const SubtitleEditor__delete_subtitle = (): string => '자막 삭제';

export const SubtitleEditor__download_and_generate_subtitles = (): string => '다운로드 후 자막 생성';

export const SubtitleEditor__drop_srt_or_webvtt = (): string => "여기에 SRT 또는 WebVTT 파일 놓기";

export const SubtitleEditor__end_seconds = (): string => '종료(초)';

export const SubtitleEditor__enter_subtitle = (): string => '자막 입력';

export const SubtitleEditor__generate_subtitles = (): string => '자막 생성';

export const SubtitleEditor__generating_subtitles = (): string => '자막 생성 중';

export const SubtitleEditor__no_speech_recognized = (): string => '음성을 인식하지 못했습니다.';

export const SubtitleEditor__regenerate_subtitles = (): string => '자막 다시 생성';

export const SubtitleEditor__save_subtitles = (): string => '자막 저장';

export const SubtitleEditor__show_subtitles = (): string => '자막 표시';

export const SubtitleEditor__spoken_language = (): string => '음성 언어';

export const SubtitleEditor__start_seconds = (): string => '시작(초)';

export const SubtitleEditor__subtitle_number = ({ number }: { number: number }): string => `자막 ${number}`;

export const SubtitleEditor__subtitle_text = (): string => '자막 내용';

export const SubtitleEditor__subtitles = (): string => '자막';

export const SubtitleEditor__timing_follows_audio_segments = (): string => '자막 시간은 인식에 사용한 오디오 구간을 기준으로 하며 생성 후 조정할 수 있습니다.';

export const SubtitleEditor__transcription_model = (): string => '받아쓰기 모델';

export const audioStudio__could_not_read_audio = (): string => '오디오 트랙을 읽을 수 없습니다.';

export const audioStudio__loading_model = (): string => '모델 로드 중';

export const audioStudio__reading_audio = (): string => '오디오 읽는 중…';

export const NaidanRpcTab__speech_synthesis = (): string => '음성 합성';

export const NaidanRpcTab__speech_recognition = (): string => '음성 인식';

export const NaidanRpcTab__audio_enhancement = (): string => '오디오 향상';

export const NaidanRpcTab__voice_conversation = (): string => '음성 대화';

export const RpcPeerProvision__speech_synthesis = (): string => '음성 합성';

export const RpcPeerProvision__speech_recognition = (): string => '음성 인식';

export const RpcPeerProvision__audio_enhancement = (): string => '오디오 향상';

export const RpcPeerProvision__voice_conversation = (): string => '음성 대화';

export const SubtitleEditor__open_subtitles = (): string => "자막 열기";

export const SubtitleEditor__replace_subtitles_with_file = ({ fileName }: { fileName: string }): string => `현재 자막을 ‘${fileName}’의 내용으로 바꿀까요?`;

export const SubtitleEditor__replace_subtitles = (): string => "바꾸기";

export const SubtitleEditor__only_text_and_timing = (): string => "텍스트와 시간만 유지됩니다. 서식과 메타데이터는 제외됩니다.";

export const SubtitleEditor__invalid_subtitles_at_line = ({ line }: { line: number }): string => `자막 파일의 ${line}번째 줄을 확인하세요.`;

export const SubtitleEditor__could_not_open_subtitles = (): string => "UTF-8로 인코딩된 SRT 또는 WebVTT 파일을 선택하세요.";

export const SubtitleEditor__subtitle_file_too_large = (): string => "자막이 10,000개 이하인 4 MiB 이하의 파일을 선택하세요.";
