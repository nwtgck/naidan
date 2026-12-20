export const Narration__audio_generation = (): string => 'Geração de áudio';

export const Narration__switch_to_llama_cpp = (): string => 'Usar llama.cpp';

export const Narration__loading_session = (): string => 'Carregando sessão…';

export const Narration__text_to_read_aloud = (): string => 'Texto para leitura em voz alta';

export const Narration__reading_language = (): string => 'Idioma da leitura';

export const Narration__enter_text_to_read_aloud = (): string => 'Digite o texto para ler em voz alta…';

export const Narration__clear_text = (): string => 'Limpar texto';

export const Narration__voice = (): string => 'Voz';

export const Narration__built_in_voice = (): string => 'Voz integrada ao modelo';

export const Narration__choose_a_reference_file = (): string => 'Escolha um arquivo de referência.';

export const Narration__choose_reference_file_again = (): string => 'Para gerar o áudio, selecione novamente o arquivo de referência.';

export const Narration__voice_description = (): string => 'Descrição da voz';

export const Narration__voice_description_example = (): string => 'Exemplo: voz grave, suave e clara';

export const Narration__speaking_style = (): string => 'Estilo de fala';

export const Narration__speaking_style_example = (): string => 'Exemplo: devagar, em tom de conversa';

export const Narration__voice_library_and_new_voices = (): string => 'Biblioteca de vozes e novas vozes';

export const Narration__irodori_voice_help = (): string => 'Use vozes salvas ou arquivos de referência com o Irodori-TTS.';

export const Narration__create_a_new_voice = (): string => 'Criar uma nova voz';

export const Narration__add_reference_audio_or_gguf = (): string => 'Adicionar áudio de referência ou GGUF de voz';

export const Narration__advanced_settings = (): string => 'Configurações avançadas';

export const Narration__seed = (): string => 'Semente';

export const Narration__random = (): string => 'Aleatória';

export const Narration__downloading_model = (): string => 'Baixando modelo';

export const Narration__generating_audio = (): string => 'Gerando áudio';

export const Narration__download_and_generate = (): string => 'Baixar e gerar';

export const Narration__generate_with_new_voice = (): string => 'Gerar com uma nova voz';

export const Narration__generate_audio = (): string => 'Gerar áudio';

export const Narration__generated_audio = (): string => 'Áudio gerado';

export const Narration__model_length_limit = (): string => 'A geração atingiu o limite de duração do modelo. O fim do texto pode ter ficado de fora.';

export const Narration__favorite = (): string => 'Favorito';

export const Narration__export_audio = (): string => 'Exportar áudio';

export const Narration__script_and_generation_settings = (): string => 'Roteiro e configurações de geração';

export const Narration__restore_script_and_settings = (): string => 'Restaurar este roteiro e as configurações';

export const Narration__save_this_voice = (): string => 'Salvar esta voz';

export const Narration__voice_name = (): string => 'Nome da voz';

export const Narration__add = (): string => 'Adicionar';

export const Narration__generation_history = (): string => 'Histórico de gerações';

export const Narration__preparing_audio = (): string => 'Preparando áudio…';

export const Narration__generated_audio_appears_here = (): string => 'Os áudios gerados aparecerão aqui.';

export const Narration__character_count = ({ count }: { count: number }): string => String(count) + ' caracteres';

export const audioStudio__new_session = (): string => "Nova sessão";

export const audioStudio__memory_only = (): string => "Este modo não salva rascunhos nem gravações. Exporte o áudio antes de sair.";

export const audioStudio__cannot_read = (): string => "Não foi possível abrir as sessões. O salvamento automático está desativado para proteger seu trabalho.";

export const audioStudio__cannot_save = (): string => "Não foi possível salvar as alterações. Confira o espaço disponível antes de sair.";

export const audioStudio__another_editor = (): string => "As sessões mudaram em outra janela. Copie seu trabalho antes de recarregar.";

export const Narration__new_voice = (): string => "Nova voz";

export const Narration__reference_audio = (): string => "Áudio de referência";

export const Narration__voice_library = (): string => "Biblioteca de vozes";

export const Narration__from_description = (): string => "A partir de uma descrição";

export const Narration__without_a_reference = (): string => "Sem áudio de referência";

export const Narration__select_audio = (): string => "Escolher arquivo de áudio";

export const Narration__no_compatible_voice_model = (): string => "Não há modelo de voz compatível neste dispositivo.";

export const Narration__take = ({ number }: { number: string }): string => `Tomada ${number}`;

export const Narration__script = ({ number }: { number: number }): string => `Roteiro ${number}`;

export const AudioDrama__select_voice = (): string => 'Selecionar voz';

export const AudioDrama__choose_voices_for = ({ names }: { names: string }): string => `Escolha uma voz salva para ${names}.`;

export const AudioDrama__save_a_voice_first = (): string => 'Salve uma voz em Geração de áudio e atribua-a aos personagens.';

export const AudioDrama__acting_direction = (): string => 'Indicação de interpretação';

export const AudioDrama__add = (): string => 'Adicionar';

export const AudioDrama__add_line = (): string => 'Adicionar fala';

export const AudioDrama__calmly = (): string => 'Com calma';

export const AudioDrama__cast = (): string => 'Personagens';

export const AudioDrama__character = (): string => 'Personagem';

export const AudioDrama__character_number = ({ number }: { number: number }): string => `Personagem ${number}`;

export const AudioDrama__cheerfully = (): string => 'Com alegria';

export const AudioDrama__choose_matching_model = (): string => 'Escolha Drama 3 para o roteiro inteiro ou um modelo de síntese de voz para cada fala.';

export const AudioDrama__confused = (): string => 'Com hesitação';

export const AudioDrama__could_not_mix_lines = (): string => 'Não foi possível juntar as falas. Verifique o áudio e a duração do roteiro.';

export const AudioDrama__delete_line = (): string => 'Excluir fala';

export const AudioDrama__direction = (): string => 'Direção';

export const AudioDrama__direction_for_line = ({ number }: { number: number }): string => `Direção da fala ${number}`;

export const AudioDrama__download_and_generate = (): string => 'Baixar e gerar';

export const AudioDrama__edited = (): string => 'Editada';

export const AudioDrama__enter_a_line = (): string => 'Digite uma fala…';

export const AudioDrama__first_sixteen_characters = (): string => 'Drama 3 aceita os primeiros 16 personagens. Reatribua as outras falas.';

export const AudioDrama__forcefully = (): string => 'Com firmeza';

export const AudioDrama__generate_all = (): string => 'Gerar tudo';

export const AudioDrama__generate_line = (): string => 'Gerar fala';

export const AudioDrama__generating = (): string => 'Gerando…';

export const AudioDrama__generating_audio = (): string => 'Gerando áudio';

export const AudioDrama__go_to_line = (): string => 'Ir para a fala';

export const AudioDrama__last_generated_audio = (): string => 'A reprodução e a exportação usam o último áudio gerado, sem as novas falas e alterações.';

export const AudioDrama__laughing = (): string => 'Rindo';

export const AudioDrama__line = ({ number }: { number: number }): string => `Fala ${number}`;

export const AudioDrama__line_by_line = (): string => 'Fala por fala';

export const AudioDrama__line_count = ({ count }: { count: number }): string => count === 1 ? '1 fala' : `${count} falas`;

export const AudioDrama__loading_session = (): string => 'Carregando sessão…';

export const AudioDrama__model_selects_the_voice = (): string => 'O modelo escolhe a voz';

export const AudioDrama__move_down = (): string => 'Mover para baixo';

export const AudioDrama__move_up = (): string => 'Mover para cima';

export const AudioDrama__name = (): string => 'Nome';

export const AudioDrama__new_script = (): string => 'Novo roteiro';

export const AudioDrama__no_reference = (): string => 'Sem referência';

export const AudioDrama__pause_after_line = ({ number }: { number: number }): string => `Pausa após a fala ${number}`;

export const AudioDrama__play_line = (): string => 'Reproduzir fala';

export const AudioDrama__regenerate = (): string => 'Gerar novamente';

export const AudioDrama__save_audio = (): string => 'Salvar áudio';

export const AudioDrama__script = (): string => 'Roteiro';

export const AudioDrama__seconds = ({ seconds }: { seconds: string }): string => `${seconds} s`;

export const AudioDrama__select_a_speech_model = (): string => 'Selecione um modelo de voz compatível.';

export const AudioDrama__slowly = (): string => 'Devagar';

export const AudioDrama__stop_preview = (): string => 'Parar prévia';

export const AudioDrama__surprised = (): string => 'Com surpresa';

export const AudioDrama__timeline = (): string => 'Linha do tempo';

export const AudioDrama__voice_for = ({ name }: { name: string }): string => `Voz de ${name}`;

export const AudioDrama__whisper = (): string => 'Sussurrando';

export const AudioDrama__whole_script = (): string => 'Roteiro inteiro';

export const speechCues__pause = (): string => 'Pausa';

export const speechCues__emphasis = (): string => 'Ênfase';

export const speechCues__whisper = (): string => 'Sussurro';

export const speechCues__slow = (): string => 'Devagar';

export const speechCues__fast = (): string => 'Rápido';

export const speechCues__soft = (): string => 'Suave';

export const speechCues__stress = (): string => 'Acentuação';

export const speechCues__forceful = (): string => 'Com firmeza';

export const speechCues__calm_narration = (): string => 'Narração calma';

export const speechCues__giggle = (): string => 'Risadinha';

export const speechCues__inhale = (): string => 'Inspirar';

export const speechCues__sigh = (): string => 'Suspiro';

export const speechCues__laugh = (): string => 'Rir';

export const speechCues__speaker = ({ number }: { number: number }): string => `Falante ${number}`;

export const SpeechScriptEditor__edit_cue = ({ label }: { label: string }): string => `Editar indicação (${label})`;

export const SpeechScriptEditor__edit_end_of_cue = ({ label }: { label: string }): string => (
  `Editar fim da indicação (${label})`
);

export const SpeechScriptEditor__apply_to_selection = ({ label }: { label: string }): string => (
  `Aplicar ${label} à seleção`
);

export const SpeechScriptEditor__cues = (): string => 'Indicações';

export const SpeechScriptEditor__edit = (): string => 'Editar';

export const SpeechScriptEditor__raw = (): string => 'Texto bruto';

export const SpeechCuePalette__change_cue = (): string => 'Alterar indicação';

export const SpeechCuePalette__add_cue = (): string => 'Adicionar indicação';

export const SpeechCuePalette__speaker_tag = (): string => 'Tag de falante';

export const SpeechCuePalette__change_range_cue = (): string => 'Alterar indicação do trecho';

export const SpeechCuePalette__close = (): string => 'Fechar';

export const SpeechCuePalette__at_cursor = (): string => 'Na posição do cursor';

export const SpeechCuePalette__custom_cue = (): string => 'Indicação personalizada';

export const SpeechCuePalette__in_english_for_example_calm = (): string => 'Em inglês, por exemplo calm';

export const SpeechCuePalette__for_example_whisper_softly = (): string => 'Por exemplo, sussurrar baixinho';

export const SpeechCuePalette__change = (): string => 'Alterar';

export const SpeechCuePalette__insert = (): string => 'Inserir';

export const SpeechCuePalette__selected_range = (): string => 'Trecho selecionado';

export const SpeechCuePalette__edit_in_raw = (): string => 'Editar texto bruto';

export const SpeechCuePalette__remove_speaker_tag = (): string => 'Remover tag de falante';

export const SpeechCuePalette__remove_cue = (): string => 'Remover indicação';

export const AppSidebar__new_studio_session = (): string => 'Nova sessão';

export const MediaSessions__sessions = (): string => 'Sessões';

export const MediaSessions__delete_session = (): string => 'Excluir sessão';

export const MediaSessions__delete_session_and_its_contents = ({ name }: { name: string }): string => `Excluir “${name}” e seu conteúdo? Não é possível desfazer essa ação.`;

export const StudioLayout__session_name = (): string => 'Nome da sessão';

export const StudioLayout__rename_session = ({ name }: { name: string }): string => `Renomear “${name}”`;

export const StudioRunButton__stop = (): string => 'Parar';

export const StudioSelect__filter_options = (): string => 'Filtrar opções';

export const StudioSelect__no_matching_options = (): string => 'Nenhuma opção correspondente';

export const audioGeneration__switch_to_speech_cpp = (): string => 'Mudar para speech.cpp';

export const StudioModelSelector__model = (): string => "Modelo";

export const StudioModelSelector__for_speech_synthesis = (): string => "Para síntese de voz";

export const StudioModelSelector__for_audio_enhancement = (): string => "Para melhorar o áudio";

export const StudioModelSelector__for_subtitles = (): string => "Para legendas";

export const StudioModelSelector__for_audio_drama = (): string => "Para audiodrama";

export const StudioModelSelector__stored_on_this_device = (): string => "Salvo neste dispositivo";

export const StudioModelSelector__select_the_model_again = (): string => "Selecione o modelo novamente.";

export const StudioModelSelector__nine_built_in_voices = (): string => "Nove vozes integradas";

export const StudioModelSelector__describe_the_speaking_style = (): string => "Descreva o estilo da fala em palavras";

export const StudioModelSelector__japanese_narration_with_cues = (): string => "Narração em japonês com instruções no texto";

export const StudioModelSelector__voice_description_reference_audio_and_cues = (): string => "Descrição da voz, áudio de referência e instruções no texto";

export const StudioModelSelector__japanese_speech_synthesis = (): string => "Síntese de voz em japonês";

export const StudioModelSelector__generate_multiple_characters_together = (): string => "Gere as vozes de vários personagens de uma vez";

export const StudioModelSelector__multilingual_transcription = (): string => "Transcrição multilíngue";

export const StudioModelSelector__japanese_transcription = (): string => "Transcrição em japonês";

export const StudioModelSelector__reduce_noise_and_echo = (): string => "Reduza ruído e eco para deixar a fala mais clara";

export const StudioModelSelector__reduce_noise_and_keep_laughter = (): string => "Reduza ruído e preserve as risadas";

export const StudioModelSelector__download_to_check_compatibility = (): string => "Baixe para verificar a compatibilidade";

export const AudioTarget__compute_with = (): string => 'Processar em';

export const AudioTarget__this_device = (): string => 'Este dispositivo';

export const AudioTarget__connection_unavailable = (): string => 'Conexão do Naidan RPC indisponível';

export const AudioTarget__refresh_models = (): string => 'Atualizar modelos';

export const AudioTarget__connect_in_rpc_settings = (): string => 'Conecte-se ao dispositivo selecionado nas configurações do Naidan RPC.';

export const AudioTarget__could_not_load_models = (): string => 'Não foi possível carregar a lista de modelos. Verifique a conexão e as permissões e atualize a lista.';

export const AudioTarget__loading_models = (): string => 'Carregando modelos…';

export const AudioTarget__no_models_available = (): string => 'O dispositivo selecionado não tem modelos disponíveis para esta tarefa.';

export const AudioTarget__input_sent_to_selected_device = (): string => 'Ao iniciar, os dados de entrada serão enviados ao dispositivo selecionado.';

export const AudioTarget__local_audio_unavailable_in_portable_html = (): string => 'A edição HTML portátil não pode processar áudio neste dispositivo. Use o Naidan RPC ou abra a edição hospedada.';

export const AudioTarget__could_not_check_permissions = (): string => 'Não foi possível confirmar as permissões no dispositivo selecionado. Atualize a lista de modelos e tente novamente.';

export const AudioTarget__not_allowed_on_selected_device = (): string => 'O dispositivo selecionado não permite esta tarefa. Confira as permissões do Naidan RPC nesse dispositivo e atualize a lista de modelos.';

export const StudioPlayer__play = (): string => 'Reproduzir';

export const StudioPlayer__pause = (): string => 'Pausar';

export const StudioPlayer__go_back_5_seconds = (): string => 'Voltar 5 segundos';

export const StudioPlayer__skip_ahead_5_seconds = (): string => 'Avançar 5 segundos';

export const StudioPlayer__could_not_play_media = (): string => 'Não foi possível reproduzir esta mídia.';

export const StudioWaveform__playback_position = (): string => 'Posição da reprodução';

export const ExportOptions__file_name = (): string => 'Nome do arquivo';

export const ExportOptions__export = (): string => 'Exportar';

export const ExportOptions__plain_text = (): string => 'Texto simples';

export const ExportOptions__could_not_export_file = (): string => 'Não foi possível exportar o arquivo.';

export const ExportOptions__check_subtitle_times = (): string => 'Verifique os tempos de início e fim de cada legenda.';
