export const AudioDrama__script_voice = (): string => 'Voz do roteiro';

export const AudioDrama__choose_automatically = (): string => 'Escolher automaticamente';

export const AudioDrama__use_a_line_or_sample = (): string => 'Usa uma fala como referência. Se não houver uma fala adequada, gera uma amostra separada.';

export const AudioDrama__choose_a_new_voice = (): string => 'Escolher uma nova voz';

export const AudioDrama__use_this_voice = (): string => 'Usar a voz desta fala para o personagem';

export const AudioDrama__preview_voice = (): string => 'Ouvir voz';

export const AudioDrama__preparing_voice = (): string => 'Preparando a voz…';

export const generateDrama__could_not_establish_voice = (): string => 'Não foi possível criar uma voz de referência. Tente novamente ou escolha uma voz salva.';

export const scriptData__line = ({ line, message }: { line: number; message: string }): string => `Linha ${line} — ${message}`;

export const scriptData__entry = ({ entry, message }: { entry: number; message: string }): string => `Entrada ${entry} — ${message}`;

export const scriptData__enter_script = (): string => 'Insira um roteiro.';

export const scriptData__check_yaml = (): string => 'Confira a sintaxe YAML.';

export const scriptData__check_json = (): string => 'Confira a sintaxe JSON.';

export const scriptData__specify_either_model_id_or_models = (): string => 'Use apenas modelId ou models.';

export const scriptData__model_id_must_be_nonempty = (): string => 'Insira uma string não vazia em modelId.';

export const scriptData__one_model_request_per_import = (): string => 'Defina os critérios de modelo uma vez no nível superior.';

export const scriptData__check_model_pattern = ({ index }: { index: number | undefined }): string => (
  `Confira ${index === undefined ? 'models' : 'models[' + (index - 1) + ']'}. Use regex para type e uma string para pattern. Use [i] em flags ou omita o campo.`
);

export const scriptData__use_a_top_level_array = ({ key }: { key: string }): string => `Use uma matriz no nível superior para ${key}.`;

export const scriptData__enter_at_least_one_script = (): string => 'Insira pelo menos um roteiro.';

export const scriptData__enter_dialogue = (): string => 'Insira pelo menos uma fala.';

export const scriptData__seed_must_be_a_nonnegative_integer = (): string => 'Use um número inteiro maior ou igual a 0 em seed.';

export const scriptData__use_speaker_name_or_number = (): string => 'Use um nome ou um número de 0 a 15 em speaker.';

export const scriptData__pause_in_seconds = (): string => 'Defina pause entre 0 e 3 segundos.';

export const scriptData__check_speaker_tags = (): string => 'Confira as tags de falante. Use números de 0 a 15.';

export const scriptData__use_speaker_or_tags = (): string => 'Use o campo speaker ou cole o roteiro completo com as tags de falante.';

export const scriptData__must_be_a_string = ({ key }: { key: string }): string => `Informe ${key} como uma string.`;

export const scriptData__unsupported_fields = ({ keys }: { keys: string }): string => `Campos incompatíveis — ${keys}`;

export const ScriptModelChoice__current_model = (): string => 'Modelo atual';

export const ScriptModelChoice__model_id_matched = (): string => 'modelId correspondente';

export const ScriptModelChoice__model_id_not_found = (): string => 'Nenhum modelo com este modelId';

export const ScriptModelChoice__select_a_model = (): string => 'Selecione um modelo';

export const ScriptModelChoice__no_matching_models = (): string => 'Nenhum modelo correspondente';

export const ScriptModelChoice__matched_pattern = ({ index }: { index: number }): string => `Corresponde ao padrão ${index}`;

export const ScriptModelChoice__check_pattern = ({ index }: { index: number }): string => `Confira a expressão regular ${index}`;

export const ScriptModelChoice__selected_manually = (): string => 'Seleção manual';

export const ScriptModelChoice__reset = (): string => 'Usar configurações do roteiro';

export const ScriptModelChoice__model_to_use = (): string => 'Modelo a usar';

export const ScriptModelChoice__specify_a_model = (): string => 'Como escolher um modelo';

export const ScriptModelChoice__matching_order = (): string => (
  'Use o ID exato em modelId ou liste expressões regulares por ordem de preferência em models.'
);

export const ScriptModelChoice__provider_models_only = (): string => 'Só os modelos do dispositivo selecionado são considerados.';

export const ScriptModelChoice__prefer_local_models = (): string => (
  'Se houver várias correspondências, os modelos neste dispositivo terão prioridade.'
);

export const ScriptModelChoice__it_was_a_quiet_night = (): string => 'Era uma noite tranquila.';

export const ScriptJson__edit_json_jsonl_or_yaml = (): string => 'Editar roteiro em JSON, JSONL ou YAML';

export const ScriptJson__script_data = (): string => 'Dados do roteiro';

export const ScriptJson__edit_script_and_settings = (): string => 'Editar roteiro e configurações';

export const ScriptJson__close = (): string => 'Fechar';

export const ScriptJson__create_a_session_per_script = (): string => (
  'Cada roteiro será aberto em uma nova sessão com o modelo selecionado.'
);

export const ScriptJson__paste_multiple_scripts = (): string => 'Cole um ou mais roteiros em JSON, JSONL ou YAML.';

export const ScriptJson__ignored_fields = ({ fields }: { fields: string }): string => (
  `Estes campos serão ignorados nas configurações atuais — ${fields}`
);

export const ScriptJson__copied = (): string => 'Copiado';

export const ScriptJson__copy_script_data = (): string => 'Copiar dados do roteiro';

export const ScriptJson__copy_manually = (): string => 'Copie o texto selecionado manualmente.';

export const ScriptJson__add_scripts = ({ count }: { count: number }): string => `Adicionar ${count} roteiros`;

export const ScriptJson__add_as_new = (): string => 'Adicionar como novo';

export const ScriptJson__apply_to_script = (): string => 'Aplicar ao roteiro';

export const DramaScriptDialog__speaker_number = ({ name, number }: { name: string; number: number }): string => (
  `${name} (falante ${number})`
);

export const DramaScriptDialog__actor_voice = ({ name, voice }: { name: string; voice: string }): string => `${name} (${voice})`;

export const DramaScriptDialog__edit_raw_drama_3 = (): string => 'Editar o texto original do Drama 3';

export const DramaScriptDialog__edit_script_formats = (): string => 'Editar JSONL, JSON, YAML ou texto original do Drama 3';

export const DramaScriptDialog__bulk_edit = (): string => 'Editar em lote';

export const DramaScriptDialog__edit_entire_script = (): string => 'Editar todo o roteiro';

export const DramaScriptDialog__close = (): string => 'Fechar';

export const DramaScriptDialog__script_formats = (): string => 'JSONL, JSON, YAML ou texto original do Drama 3';

export const DramaScriptDialog__copied = (): string => 'Copiado';

export const DramaScriptDialog__copy = (): string => 'Copiar';

export const DramaScriptDialog__script_data = (): string => 'Dados do roteiro';

export const DramaScriptDialog__example_line = (): string => (
  '{"speaker":"Mina","text":"Está me ouvindo?","instructions":"Sussurre","pause":0.5}'
);

export const DramaScriptDialog__copy_manually = (): string => 'Copie o roteiro selecionado manualmente.';

export const DramaScriptDialog__line_count = ({ count }: { count: number }): string => count === 1 ? '1 fala' : `${count} falas`;

export const DramaScriptDialog__keep_cues_in_speaker_lines = (): string => (
  'As tags de falante separam as falas. As indicações permanecem no texto.'
);

export const DramaScriptDialog__speaker_and_text_help = (): string => (
  'Use speaker para o personagem e text para a fala. Falas com o mesmo nome usam o mesmo personagem. Use instructions para orientar a interpretação e pause para o intervalo em segundos após cada fala.'
);

export const DramaScriptDialog__generate_together = (): string => 'Gerar em conjunto';

export const DramaScriptDialog__generate_per_line = (): string => 'Gerar fala por fala';

export const DramaScriptDialog__applying_replaces_takes = (): string => (
  'Aplicar estas alterações apagará o áudio gerado. Para mantê-lo, escolha “Abrir como novo roteiro”.'
);

export const DramaScriptDialog__open_as_new_script = (): string => 'Abrir como novo roteiro';

export const DramaScriptDialog__apply_to_script = (): string => 'Aplicar ao roteiro';

export const MediaSource__change = (): string => 'Alterar';

export const MediaSource__choose_file = (): string => 'Escolher arquivo';

export const MediaSource__drop_an_audio_or_video_file = (): string => "Solte um arquivo de áudio ou vídeo";

export const MediaSource__drop_an_audio_file = (): string => 'Solte um arquivo de áudio';

export const MediaSource__drop_here = (): string => 'Solte aqui';

export const RecordingEnhancement__after = (): string => 'Depois';

export const RecordingEnhancement__apply_to = (): string => 'Aplicar a';

export const RecordingEnhancement__before = (): string => 'Antes';

export const RecordingEnhancement__choose_a_recording_to_show_waveform = (): string => 'Selecione uma gravação para ver a forma de onda.';

export const RecordingEnhancement__choose_range = (): string => 'Selecionar trecho';

export const RecordingEnhancement__clearer_speech = (): string => 'Fala mais clara';

export const RecordingEnhancement__compare = (): string => 'Comparar';

export const RecordingEnhancement__could_not_enhance = (): string => 'Não foi possível melhorar esta gravação.';

export const RecordingEnhancement__download_and_enhance = (): string => 'Baixar e melhorar';

export const RecordingEnhancement__end = (): string => 'Fim';

export const RecordingEnhancement__enhance_recording = (): string => 'Melhorar gravação';

export const RecordingEnhancement__enhanced_playback_position = (): string => 'Posição na gravação melhorada';

export const RecordingEnhancement__enhancement_method = (): string => 'Método de melhoria';

export const RecordingEnhancement__enhancing = (): string => 'Melhorando';

export const RecordingEnhancement__keep_laughter = (): string => 'Manter risadas';

export const RecordingEnhancement__model_file = (): string => 'Arquivo do modelo';

export const RecordingEnhancement__original_playback_position = (): string => 'Posição na gravação original';

export const RecordingEnhancement__original_recording = (): string => 'Gravação original';

export const RecordingEnhancement__reduce_noise_and_echo = (): string => 'Reduza o ruído e o eco para ouvir a fala com clareza';

export const RecordingEnhancement__reduce_noise_and_keep_laughter = (): string => 'Reduza o ruído sem perder as risadas';

export const RecordingEnhancement__save_enhanced_recording = (): string => 'Salvar gravação melhorada';

export const RecordingEnhancement__start = (): string => 'Início';

export const RecordingEnhancement__undo_enhancement = (): string => 'Desfazer melhoria';

export const RecordingEnhancement__whole_recording = (): string => 'Gravação inteira';

export const SubtitleEditor__add_subtitle = (): string => 'Adicionar legenda';

export const SubtitleEditor__automatic = (): string => 'Automático';

export const SubtitleEditor__automatic_subtitles = (): string => 'Legendas automáticas';

export const SubtitleEditor__could_not_generate_subtitles = (): string => 'Não foi possível gerar as legendas.';

export const SubtitleEditor__could_not_read_media = (): string => "Não foi possível carregar o áudio ou vídeo.";

export const SubtitleEditor__delete_subtitle = (): string => 'Excluir legenda';

export const SubtitleEditor__download_and_generate_subtitles = (): string => 'Baixar e gerar legendas';

export const SubtitleEditor__drop_srt_or_webvtt = (): string => "Solte um arquivo SRT ou WebVTT aqui";

export const SubtitleEditor__end_seconds = (): string => 'Fim (segundos)';

export const SubtitleEditor__enter_subtitle = (): string => 'Digite a legenda';

export const SubtitleEditor__generate_subtitles = (): string => 'Gerar legendas';

export const SubtitleEditor__generating_subtitles = (): string => 'Gerando legendas';

export const SubtitleEditor__no_speech_recognized = (): string => 'Nenhuma fala reconhecida.';

export const SubtitleEditor__regenerate_subtitles = (): string => 'Gerar legendas novamente';

export const SubtitleEditor__save_subtitles = (): string => 'Salvar legendas';

export const SubtitleEditor__show_subtitles = (): string => 'Mostrar legendas';

export const SubtitleEditor__spoken_language = (): string => 'Idioma falado';

export const SubtitleEditor__start_seconds = (): string => 'Início (segundos)';

export const SubtitleEditor__subtitle_number = ({ number }: { number: number }): string => `Legenda ${number}`;

export const SubtitleEditor__subtitle_text = (): string => 'Texto da legenda';

export const SubtitleEditor__subtitles = (): string => 'Legendas';

export const SubtitleEditor__timing_follows_audio_segments = (): string => 'O tempo das legendas segue os trechos de áudio usados no reconhecimento. Você pode ajustá-lo após a geração.';

export const SubtitleEditor__transcription_model = (): string => 'Modelo de transcrição';

export const audioStudio__could_not_read_audio = (): string => 'Não foi possível ler a faixa de áudio.';

export const audioStudio__loading_model = (): string => 'Carregando modelo';

export const audioStudio__reading_audio = (): string => 'Lendo áudio…';

export const NaidanRpcTab__speech_synthesis = (): string => 'Síntese de voz';

export const NaidanRpcTab__speech_recognition = (): string => 'Reconhecimento de fala';

export const NaidanRpcTab__audio_enhancement = (): string => 'Melhoria de áudio';

export const NaidanRpcTab__voice_conversation = (): string => 'Conversa por voz';

export const RpcPeerProvision__speech_synthesis = (): string => 'Síntese de voz';

export const RpcPeerProvision__speech_recognition = (): string => 'Reconhecimento de fala';

export const RpcPeerProvision__audio_enhancement = (): string => 'Melhoria de áudio';

export const RpcPeerProvision__voice_conversation = (): string => 'Conversa por voz';

export const SubtitleEditor__open_subtitles = (): string => "Abrir legendas";

export const SubtitleEditor__replace_subtitles_with_file = ({ fileName }: { fileName: string }): string => `Substituir as legendas atuais pelas de “${fileName}”?`;

export const SubtitleEditor__replace_subtitles = (): string => "Substituir";

export const SubtitleEditor__only_text_and_timing = (): string => "Apenas o texto e os tempos são mantidos. A formatação e os metadados serão omitidos.";

export const SubtitleEditor__invalid_subtitles_at_line = ({ line }: { line: number }): string => `Verifique a linha ${line} do arquivo de legendas.`;

export const SubtitleEditor__could_not_open_subtitles = (): string => "Selecione um arquivo SRT ou WebVTT em UTF-8.";

export const SubtitleEditor__subtitle_file_too_large = (): string => "Selecione um arquivo de até 4 MiB com no máximo 10.000 legendas.";
