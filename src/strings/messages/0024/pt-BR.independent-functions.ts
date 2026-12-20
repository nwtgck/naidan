export const workflow__runtime_type_check = (): string => "O tipo será verificado quando o valor estiver disponível.";

export const workflow__save = (): string => "Save";

export const workflow__save_as_part = (): string => "Save selected steps as a part";

export const workflow__save_copy = (): string => "Save a copy";

export const workflow__save_error = (): string => "Could not complete the operation.";

export const workflow__saved = (): string => "Saved";

export const workflow__saving_unavailable = (): string => "Saving workflows requires OPFS storage and Web Locks. You can still edit and export the definition.";

export const workflow__search_query = (): string => "Termo de pesquisa";

export const workflow__select_models = (): string => "Selecionar modelos";

export const workflow__select_step = (): string => "Select a step to configure its inputs.";

export const workflow__selected = (): string => "Selected";

export const workflow__settings = (): string => "Step settings";

export const workflow__share_structure = (): string => "Exportar apenas a estrutura";

export const workflow__share_structure_notice = (): string => "Remove o conteúdo inserido, nomes, conexões de modelos, referências a pastas e argumentos de ferramentas. As referências e a estrutura de controle são mantidas com novos identificadores. É um modelo para configuração, não um backup executável. Revise antes de compartilhar.";

export const workflow__shell_mount_notice = (): string => "Um novo shell usa apenas a pasta selecionada em /workspace. Outras pastas do Naidan e arquivos de conversas não são montados.";

export const workflow__shell_script = (): string => "Script de shell";

export const workflow__shell_timeout_milliseconds = (): string => "Tempo limite do shell (milissegundos)";

export const workflow__source = (): string => "Source";

export const workflow__start_value = (): string => "Início";

export const workflow__state_notice = (): string => "Loop state, emitted items and branch outputs can be configured in the step JSON.";

export const workflow__stderr_limit_bytes = (): string => "Limite da saída de erro (bytes)";

export const workflow__stdout_limit_bytes = (): string => "Limite da saída padrão (bytes)";

export const workflow__step_executions = (): string => 'Step executions';

export const workflow__step_reference = (): string => "Step output";

export const workflow__steps = (): string => "Steps";

export const workflow__stop = (): string => "Stop generation";

export const workflow__stop_after_iteration = (): string => 'Stop after this iteration when';

export const workflow__stop_on_tool_failure = (): string => "Parar com erro";

export const workflow__structured_input = (): string => "Structured input (JSON)";

export const workflow__subtract_numbers = (): string => 'Subtract (−)';

export const workflow__system_prompt = (): string => "System prompt override";

export const workflow__temperature = (): string => "Temperature";

export const workflow__temporary_results_notice = (): string => "Result files use temporary storage and may expire. This snapshot remains available for copying even after the files are gone.";

export const workflow__text_generation = (): string => "Generate text";

export const workflow__text_preview_unavailable = (): string => "A saída não é um texto UTF-8 válido. Use a saída binária.";

export const workflow__then = (): string => "When true";

export const workflow__time_limit = (): string => 'Time limit';

export const workflow__timeout_includes_waiting = (): string => 'Includes time spent waiting for input and permission. Completed outputs remain available after the time limit.';

export const workflow__timeout_seconds = (): string => 'Time limit (seconds)';

export const workflow__tool = (): string => "Ferramenta";

export const workflow__tool_arguments = (): string => "Argumentos da ferramenta";

export const workflow__tool_call_id = (): string => "Identificador da chamada de ferramenta";

export const workflow__tool_call_limit = (): string => "Máximo de chamadas de ferramentas";

export const workflow__tool_failure_policy = (): string => "Quando a ferramenta falhar";

export const workflow__tool_history_notice = (): string => "Estas partes descrevem chamadas e resultados anteriores. Os identificadores devem corresponder; eles não concedem permissões nem executam ferramentas.";

export const workflow__tool_name = (): string => "Nome da ferramenta";

export const workflow__tool_permission = (): string => "Permitir esta chamada de ferramenta?";

export const workflow__tool_permission_notice = (): string => "Confira os argumentos abaixo. A permissão vale apenas para esta chamada. Parar não desfaz alterações já feitas pelo shell.";

export const workflow__tool_raw_arguments = (): string => "Texto original dos argumentos";

export const workflow__tool_result_code = (): string => "Código de erro da ferramenta";

export const workflow__tool_result_status = (): string => "Estado do resultado da ferramenta";

export const workflow__tool_round_limit = (): string => "Máximo de rodadas de geração";

export const workflow__tools_notice = (): string => "Tool calls, image generation, audio generation and assistant-prefix continuation are not integrated in this editor yet.";

export const workflow__total_loop_iterations = (): string => 'Total loop iterations';

export const workflow__undo = (): string => "Undo";

export const workflow__unfinished_run = (): string => "Completion was not recorded";

export const workflow__unreadable_history = (): string => "Some history records could not be read. Their files have been kept.";

export const workflow__unsaved = (): string => "Unsaved changes";

export const workflow__untitled = (): string => "Untitled workflow";

export const workflow__use_current_model = (): string => "Use current connection settings";

export const workflow__use_default_limits = (): string => 'Use default limits';

export const workflow__validation = (): string => "Check before running";

export const workflow__value = (): string => "Value";

export const workflow__value_evaluations = (): string => 'Value evaluations';

export function workflow__value_sources({ sources }: { sources: readonly ('definition' | 'tool_output' | 'model_output' | 'file_input' | 'interactive_input' | 'unknown')[] }): string {
  const labels = {
    tool_output: "Resultado da ferramenta",
    definition: "Definição fixa",
    model_output: "Resposta do modelo",
    file_input: "Arquivo",
    interactive_input: "Entrada interativa",
    unknown: "Desconhecida",
  };
  return "Origem dos valores: " + sources.map(source => labels[source]).join(', ');
}

export const workflow__view_result = (): string => "Ver resultado";

export const workflow__waiting = (): string => "Waiting for input";

export const workflow__workflows = (): string => "Workflows";

export const workflow__write_file = (): string => "Write file";

export const workflow__written_files = (): string => "Files saved during this run. Downloads capture their contents when first opened.";

export const AppSidebar__new_studio_session = (): string => 'Nova sessão';

export const AudioDrama__acting_direction = (): string => 'Indicação de interpretação';

export const AudioDrama__add = (): string => 'Adicionar';

export const AudioDrama__add_line = (): string => 'Adicionar fala';

export const AudioDrama__calmly = (): string => 'Com calma';

export const AudioDrama__cast = (): string => 'Personagens';

export const AudioDrama__character = (): string => 'Personagem';

export const AudioDrama__character_number = ({ number }: { number: number }): string => `Personagem ${number}`;

export const AudioDrama__cheerfully = (): string => 'Com alegria';

export const AudioDrama__choose_a_new_voice = (): string => 'Escolher uma nova voz';

export const AudioDrama__choose_automatically = (): string => 'Escolher automaticamente';

export const AudioDrama__choose_matching_model = (): string => 'Escolha Drama 3 para o roteiro inteiro ou um modelo de síntese de voz para cada fala.';

export const AudioDrama__choose_voices_for = ({ names }: { names: string }): string => `Escolha uma voz salva para ${names}.`;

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

export const AudioDrama__preparing_voice = (): string => 'Preparando a voz…';

export const AudioDrama__preview_voice = (): string => 'Ouvir voz';

export const AudioDrama__regenerate = (): string => 'Gerar novamente';

export const AudioDrama__save_a_voice_first = (): string => 'Salve uma voz em Geração de áudio e atribua-a aos personagens.';

export const AudioDrama__save_audio = (): string => 'Salvar áudio';

export const AudioDrama__script = (): string => 'Roteiro';

export const AudioDrama__script_voice = (): string => 'Voz do roteiro';

export const AudioDrama__seconds = ({ seconds }: { seconds: string }): string => `${seconds} s`;

export const AudioDrama__select_a_speech_model = (): string => 'Selecione um modelo de voz compatível.';

export const AudioDrama__select_voice = (): string => 'Selecionar voz';

export const AudioDrama__slowly = (): string => 'Devagar';

export const AudioDrama__stop_preview = (): string => 'Parar prévia';

export const AudioDrama__surprised = (): string => 'Com surpresa';

export const AudioDrama__timeline = (): string => 'Linha do tempo';

export const AudioDrama__use_a_line_or_sample = (): string => 'Usa uma fala como referência. Se não houver uma fala adequada, gera uma amostra separada.';

export const AudioDrama__use_this_voice = (): string => 'Usar a voz desta fala para o personagem';

export const AudioDrama__voice_for = ({ name }: { name: string }): string => `Voz de ${name}`;

export const AudioDrama__whisper = (): string => 'Sussurrando';

export const AudioDrama__whole_script = (): string => 'Roteiro inteiro';

export const AudioTarget__compute_with = (): string => 'Processar em';

export const AudioTarget__connect_in_rpc_settings = (): string => 'Conecte-se ao dispositivo selecionado nas configurações do Naidan RPC.';

export const AudioTarget__connection_unavailable = (): string => 'Conexão do Naidan RPC indisponível';

export const AudioTarget__could_not_check_permissions = (): string => 'Não foi possível confirmar as permissões no dispositivo selecionado. Atualize a lista de modelos e tente novamente.';

export const AudioTarget__could_not_load_models = (): string => 'Não foi possível carregar a lista de modelos. Verifique a conexão e as permissões e atualize a lista.';

export const AudioTarget__input_sent_to_selected_device = (): string => 'Ao iniciar, os dados de entrada serão enviados ao dispositivo selecionado.';

export const AudioTarget__loading_models = (): string => 'Carregando modelos…';

export const AudioTarget__local_audio_unavailable_in_portable_html = (): string => 'A edição HTML portátil não pode processar áudio neste dispositivo. Use o Naidan RPC ou abra a edição hospedada.';

export const AudioTarget__no_models_available = (): string => 'O dispositivo selecionado não tem modelos disponíveis para esta tarefa.';

export const AudioTarget__not_allowed_on_selected_device = (): string => 'O dispositivo selecionado não permite esta tarefa. Confira as permissões do Naidan RPC nesse dispositivo e atualize a lista de modelos.';

export const AudioTarget__refresh_models = (): string => 'Atualizar modelos';

export const AudioTarget__this_device = (): string => 'Este dispositivo';

export const DramaScriptDialog__actor_voice = ({ name, voice }: { name: string; voice: string }): string => `${name} (${voice})`;

export const DramaScriptDialog__apply_to_script = (): string => 'Aplicar ao roteiro';

export const DramaScriptDialog__applying_replaces_takes = (): string => (
  'Aplicar estas alterações apagará o áudio gerado. Para mantê-lo, escolha “Abrir como novo roteiro”.'
);

export const DramaScriptDialog__bulk_edit = (): string => 'Editar em lote';

export const DramaScriptDialog__close = (): string => 'Fechar';

export const DramaScriptDialog__copied = (): string => 'Copiado';

export const DramaScriptDialog__copy = (): string => 'Copiar';

export const DramaScriptDialog__copy_manually = (): string => 'Copie o roteiro selecionado manualmente.';

export const DramaScriptDialog__edit_entire_script = (): string => 'Editar todo o roteiro';

export const DramaScriptDialog__edit_raw_drama_3 = (): string => 'Editar o texto original do Drama 3';

export const DramaScriptDialog__edit_script_formats = (): string => 'Editar JSONL, JSON, YAML ou texto original do Drama 3';

export const DramaScriptDialog__example_line = (): string => (
  '{"speaker":"Mina","text":"Está me ouvindo?","instructions":"Sussurre","pause":0.5}'
);

export const DramaScriptDialog__generate_per_line = (): string => 'Gerar fala por fala';

export const DramaScriptDialog__generate_together = (): string => 'Gerar em conjunto';

export const DramaScriptDialog__keep_cues_in_speaker_lines = (): string => (
  'As tags de falante separam as falas. As indicações permanecem no texto.'
);

export const DramaScriptDialog__line_count = ({ count }: { count: number }): string => count === 1 ? '1 fala' : `${count} falas`;

export const DramaScriptDialog__open_as_new_script = (): string => 'Abrir como novo roteiro';

export const DramaScriptDialog__script_data = (): string => 'Dados do roteiro';

export const DramaScriptDialog__script_formats = (): string => 'JSONL, JSON, YAML ou texto original do Drama 3';

export const DramaScriptDialog__speaker_and_text_help = (): string => (
  'Use speaker para o personagem e text para a fala. Falas com o mesmo nome usam o mesmo personagem. Use instructions para orientar a interpretação e pause para o intervalo em segundos após cada fala.'
);

export const DramaScriptDialog__speaker_number = ({ name, number }: { name: string; number: number }): string => (
  `${name} (falante ${number})`
);

export const ExportOptions__check_subtitle_times = (): string => 'Verifique os tempos de início e fim de cada legenda.';

export const ExportOptions__could_not_export_file = (): string => 'Não foi possível exportar o arquivo.';

export const ExportOptions__export = (): string => 'Exportar';

export const ExportOptions__file_name = (): string => 'Nome do arquivo';

export const ExportOptions__plain_text = (): string => 'Texto simples';

export const LlamaCppBrowserGenerationPreferences__disabled = (): string => "Desativado";

export const LlamaCppBrowserGenerationPreferences__image_input = (): string => "Entrada de imagens";

export const LlamaCppBrowserGenerationPreferences__inherit = ({ value }: { value: string | undefined }): string => value === undefined ? "Herdar" : "Herdar: " + value;

export const LlamaCppBrowserGenerationPreferences__mtp_support_is_pending = (): string => "O suporte a MTP no chat está em preparação. Esta preferência é salva.";

export const LlamaCppBrowserGenerationPreferences__multi_token_prediction = (): string => "Previsão de vários tokens (MTP)";

export const LlamaCppBrowserGenerationPreferences__when_available = (): string => "Quando disponível";

export const LlamaCppBrowserGlobalGenerationPreferences__could_not_save = (): string => "Não foi possível salvar estas preferências.";

export const MediaSessions__delete_session = (): string => 'Excluir sessão';

export const MediaSessions__delete_session_and_its_contents = ({ name }: { name: string }): string => `Excluir “${name}” e seu conteúdo? Não é possível desfazer essa ação.`;

export const MediaSessions__sessions = (): string => 'Sessões';

export const MediaSource__change = (): string => 'Alterar';

export const MediaSource__choose_file = (): string => 'Escolher arquivo';

export const MediaSource__drop_an_audio_file = (): string => 'Solte um arquivo de áudio';

export const MediaSource__drop_an_audio_or_video_file = (): string => "Solte um arquivo de áudio ou vídeo";

export const MediaSource__drop_here = (): string => 'Solte aqui';

export const NaidanRpcTab__audio_enhancement = (): string => 'Melhoria de áudio';

export const NaidanRpcTab__speech_recognition = (): string => 'Reconhecimento de fala';

export const NaidanRpcTab__speech_synthesis = (): string => 'Síntese de voz';

export const NaidanRpcTab__voice_conversation = (): string => 'Conversa por voz';

export const Narration__add = (): string => 'Adicionar';

export const Narration__add_reference_audio_or_gguf = (): string => 'Adicionar áudio de referência ou GGUF de voz';

export const Narration__advanced_settings = (): string => 'Configurações avançadas';

export const Narration__audio_generation = (): string => 'Geração de áudio';

export const Narration__built_in_voice = (): string => 'Voz integrada ao modelo';

export const Narration__character_count = ({ count }: { count: number }): string => String(count) + ' caracteres';

export const Narration__choose_a_reference_file = (): string => 'Escolha um arquivo de referência.';

export const Narration__choose_reference_file_again = (): string => 'Para gerar o áudio, selecione novamente o arquivo de referência.';

export const Narration__clear_text = (): string => 'Limpar texto';

export const Narration__create_a_new_voice = (): string => 'Criar uma nova voz';

export const Narration__download_and_generate = (): string => 'Baixar e gerar';

export const Narration__downloading_model = (): string => 'Baixando modelo';
