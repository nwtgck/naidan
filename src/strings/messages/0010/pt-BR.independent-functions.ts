export const LmParametersEditor__presence_penalty = (): string => 'Penalidade de presença';

export const LmParametersEditor__reset_all = (): string => 'Redefinir tudo';

export const LmParametersEditor__reset_to_default = (): string => 'Redefinir para o padrão';

export const LmParametersEditor__stop_sequences_json_array = (): string => 'Sequências de parada (array JSON)';

export const LmParametersEditor__temperature = (): string => 'Temperatura';

export const LmParametersEditor__top_p = (): string => 'Top P';

export const LmToolsSettings__changes_apply_to_this_browser_session_only_while_tool_config_persistence_is_disabled = (): string => 'As alterações se aplicam somente a esta sessão do navegador enquanto a persistência da configuração de ferramentas estiver desativada.';

export const LmToolsSettings__failed_to_save_chat_tool_settings = (): string => 'Falha ao salvar as configurações das ferramentas do chat.';

export const LocalModelPreparation__local_files = (): string => "Arquivos locais";

export const LocalModelSelectionDialog__cancel = (): string => 'Cancelar';

export const LocalModelSelectionDialog__choose_a_model_configuration = (): string => 'Escolha uma configuração de modelo';

export const LocalModelSelectionDialog__could_not_start_the_model_try_again = (): string => 'Não foi possível iniciar o modelo. Tente novamente.';

export const LocalModelSelectionDialog__start = (): string => 'Iniciar';

export const LocalModelSelectionDialog__these_files_contain_multiple_model_configurations = (): string => 'Escolha a configuração que deseja usar destes arquivos.';

export const Logo__naidan_logo = (): string => 'Logotipo do Naidan';

export const MessageActions__compare_versions = (): string => 'Comparar versões';

export const MessageActions__copied = (): string => 'Copiado!';

export const MessageActions__copy_link = (): string => 'Copiar link';

export const MessageActions__copy_message = (): string => 'Copiar mensagem';

export const MessageActions__copy_raw = (): string => 'Copiar dados brutos';

export const MessageActions__edit_message = (): string => 'Editar mensagem';

export const MessageActions__failed_to_copy_message_link = (): string => 'Falha ao copiar o link da mensagem.';

export const MessageActions__fork_chat = (): string => 'Ramificar conversa';

export const MessageActions__message_link_copied = (): string => 'Link da mensagem copiado para a área de transferência.';

export const MessageActions__more_actions = (): string => 'Mais ações';

export const MessageActions__more_message_tools = (): string => 'Mais ferramentas de mensagem';

export const MessageActions__regenerate_response = (): string => 'Gerar resposta novamente';

export const MessageActions__resend_message = (): string => 'Reenviar mensagem';

export const MessageDiffModal__base = (): string => 'Base';

export const MessageDiffModal__comparing_base_version = ({ version }: { version: number }): string => (
  `Comparando base v${version}`
);

export const MessageDiffModal__copied = (): string => 'Copiado!';

export const MessageDiffModal__copy_result = (): string => 'Copiar resultado';

export const MessageDiffModal__copy_this_version = (): string => 'Copiar esta versão';

export const MessageDiffModal__diff_on = (): string => 'Diff ativado';

export const MessageDiffModal__exclude_from_diff = (): string => 'Não incluir no diff';

export const MessageDiffModal__include = (): string => 'Incluir';

export const MessageDiffModal__include_in_diff = (): string => 'Incluir no diff';

export const MessageDiffModal__loading_more_versions = (): string => 'Carregando mais versões...';

export const MessageDiffModal__message_history_and_compare = (): string => 'Histórico de mensagens e comparação';

export const MessageDiffModal__off = (): string => 'Desativado';

export const MessageDiffModal__reset_selection = (): string => 'Redefinir seleção';

export const MessageDiffModal__select_versions_to_compare_differences = (): string => 'Selecione versões para comparar diferenças';

export const MessageDiffModal__skip = (): string => 'Ignorar';

export const MessageDiffModal__target = (): string => 'Destino';

export const MessageDiffModal__target_version = ({ version }: { version: number }): string => (
  `Destino v${version}`
);

export const MessageEditBranchAction__choose_how_to_branch = (): string => "Escolher como criar a ramificação";

export const MessageEditBranchAction__generate_a_reply_after_saving = (): string => "Gerar uma resposta após salvar.";

export const MessageEditBranchAction__save_and_branch = (): string => "Salvar e criar ramificação";

export const MessageEditBranchAction__save_without_generating_a_reply = (): string => "Salvar sem gerar uma resposta.";

export const MessageItem__cancel = (): string => 'Cancelar';

export const MessageItem__clear = (): string => 'Limpar';

export const MessageItem__clear_all_text = (): string => 'Limpar todo o texto';

export const MessageItem__download_image = (): string => 'Baixar imagem';

export const MessageItem__generation_failed = (): string => 'Falha na geração';

export const MessageItem__high = (): string => 'Alto';

export const MessageItem__image_generated = (): string => 'Imagem gerada.';

export const MessageItem__image_missing = ({ fileName, fileSize }: { fileName: string; fileSize: string }): string => (
  `Imagem ausente (${fileName}) - ${fileSize}`
);

export const MessageItem__low = (): string => 'Baixo';

export const MessageItem__medium = (): string => 'Médio';

export const MessageItem__more_message_tools = (): string => 'Mais ferramentas de mensagem';

export const MessageItem__off = (): string => 'Desativado';

export const MessageItem__open_advanced_editor = (): string => 'Abrir editor avançado';

export const MessageItem__options_tools = (): string => 'Opções/Ferramentas';

export const MessageItem__retry = (): string => 'Tentar novamente';

export const MessageItem__send_and_branch = (): string => 'Enviar e ramificar';

export const MessageItem__stop_generation = (): string => 'Parar geração';

export const MessageItem__think = (): string => 'Pensar';

export const MessageItem__think_disabled = (): string => 'Pensar: desativado';

export const MessageItem__think_effort_note = ({ effortLabel }: { effortLabel: string }): string => (
  `Pensar: esforço ${effortLabel}\n(Observação: alguns modelos podem ignorar níveis de esforço específicos)`
);

export const MessageItem__tools = (): string => 'Ferramentas';

export const MessageItem__update_and_branch = (): string => 'Atualizar e ramificar';

export const MessageItem__you = (): string => 'Você';

export const MessagePartsEditor__add_part = (): string => "Adicionar parte";

export const MessagePartsEditor__arguments_are_not_valid_json = (): string => "Os argumentos não são JSON válido.";

export const MessagePartsEditor__arguments_json = (): string => "Argumentos (JSON)";

export const MessagePartsEditor__attachment = (): string => "Anexo";

export const MessagePartsEditor__call_id = (): string => "ID da chamada";

export const MessagePartsEditor__cancelled = (): string => "Cancelado";

export const MessagePartsEditor__complete = (): string => "Completo";

export const MessagePartsEditor__could_not_apply_the_edit_your_draft_is_kept = (): string => "Não foi possível aplicar a edição. Seu rascunho foi mantido.";

export const MessagePartsEditor__created_at = (): string => "Data de criação";

export const MessagePartsEditor__duplicate_part = (): string => "Duplicar";

export const MessagePartsEditor__error_code = (): string => "Código de erro";

export const MessagePartsEditor__executing = (): string => "Em execução";

export const MessagePartsEditor__failed = (): string => "Falhou";

export const MessagePartsEditor__file_name = (): string => "Nome do arquivo";

export const MessagePartsEditor__file_unavailable = (): string => "Arquivo indisponível";

export const MessagePartsEditor__interruption = (): string => "Interrupção";

export const MessagePartsEditor__message_details = (): string => "Detalhes da mensagem";

export const MessagePartsEditor__move_part_down = (): string => "Mover parte para baixo";

export const MessagePartsEditor__move_part_up = (): string => "Mover parte para cima";

export const MessagePartsEditor__next_version = (): string => "Próxima versão";

export const MessagePartsEditor__no_matching_tool_call_in_this_branch = (): string => "Não há uma chamada de ferramenta correspondente nesta ramificação.";

export const MessagePartsEditor__no_recorded_model = (): string => "Sem modelo registrado";

export const MessagePartsEditor__part_actions = (): string => "Ações da parte";

export const MessagePartsEditor__partial = (): string => "Parcial";

export const MessagePartsEditor__previous_version = (): string => "Versão anterior";

export const MessagePartsEditor__reading_file = (): string => "Lendo arquivo…";

export const MessagePartsEditor__recorded_model = (): string => "Modelo registrado";

export const MessagePartsEditor__remove_part = (): string => "Remover parte";

export const MessagePartsEditor__replace_file = (): string => "Substituir arquivo";

export const MessagePartsEditor__role = (): string => "Papel";

export const MessagePartsEditor__some_parts_need_the_current_role = (): string => "Algumas partes exigem o papel atual.";

export const MessagePartsEditor__status = (): string => "Status";

export const MessagePartsEditor__succeeded = (): string => "Concluído";

export const MessagePartsEditor__text = (): string => "Texto";

export const MessagePartsEditor__tool_call = (): string => "Chamada de ferramenta";

export const MessagePartsEditor__tool_name = (): string => "Nome da ferramenta";

export const MessagePartsEditor__tool_result = (): string => "Resultado da ferramenta";

export const MessagePartsEditor__use_super_edit_for_other_roles = (): string => "Use o Super Edit para adicionar partes de outros papéis.";

export const MessageThinking__hide_thought_process = (): string => 'Ocultar processo de raciocínio';

export const MessageThinking__show_thought_process = (): string => 'Mostrar processo de raciocínio';

export const MessageThinking__thinking = (): string => 'Pensando...';

export const MessageThinking__thought_process = (): string => 'Processo de raciocínio';

export const ModelDiscoveryPanel__back_to_model_list = (): string => "Voltar à lista de modelos";

export const ModelDiscoveryPanel__candidate_models = (): string => "Modelos sugeridos";

export const ModelDiscoveryPanel__close = (): string => "Fechar";

export const ModelDiscoveryPanel__could_not_load_models = (): string => "Não foi possível carregar as ferramentas de modelos.";

export const ModelDiscoveryPanel__enter_a_model_page_url = (): string => "Insira a URL da página do modelo no Hugging Face.";

export const ModelDiscoveryPanel__filter_by_model_or_developer = (): string => "Filtrar por modelo ou desenvolvedor";

export const ModelDiscoveryPanel__filter_candidate_models = (): string => "Filtrar modelos sugeridos";

export const ModelDiscoveryPanel__find_models = (): string => "Encontrar modelos";

export const ModelDiscoveryPanel__find_on_hugging_face = (): string => "Buscar no Hugging Face";

export const ModelDiscoveryPanel__find_other_models_on_hugging_face = (): string => "Encontrar outros modelos no Hugging Face";

export const ModelDiscoveryPanel__in_use_in_this_chat = (): string => "Em uso nesta conversa";

export const ModelDiscoveryPanel__memory_depends_on_context_and_settings = (): string => "A memória necessária depende do tamanho da conversa e das configurações.";

export const ModelDiscoveryPanel__memory_hint = (): string => "Estimativa de memória";

export const ModelDiscoveryPanel__model_size = (): string => "Tamanho do modelo";

export const ModelDiscoveryPanel__models_on_your_device = (): string => "Modelos locais";

export const ModelDiscoveryPanel__no_matching_candidates = (): string => "Nenhum modelo sugerido corresponde à busca.";

export const ModelDiscoveryPanel__prepare_this_model_in_a_new_chat = (): string => "Preparar este modelo em uma nova conversa.";

export const ModelDiscoveryPanel__saved = (): string => "Salvo";

export const ModelDiscoveryPanel__start_a_new_chat_with_the_saved_model = (): string => "Iniciar uma nova conversa com o modelo salvo.";

export const ModelDiscoveryPanel__ways_to_find_models = (): string => "Formas de encontrar modelos";

export const ModelDownloads__activity = ({ active, queued }: { active: number; queued: number }): string => `${active} baixando · ${queued} aguardando`;

export const ModelDownloads__back_to_list = (): string => "Voltar à lista";

export const ModelDownloads__cancel = (): string => "Cancelar";

export const ModelDownloads__cancelling = (): string => "Cancelando";

export const ModelDownloads__checking = (): string => "Verificando arquivos salvos";

export const ModelDownloads__clear_completed = (): string => "Limpar histórico concluído";

export const ModelDownloads__close = (): string => "Fechar";

export const ModelDownloads__complete = (): string => "Concluído";

export const ModelDownloads__completed_count = ({ count }: { count: number }): string => `Concluídos · ${count}`;

export const ModelDownloads__destination = (): string => "Destino";

export const ModelDownloads__details = (): string => "Detalhes";

export const ModelDownloads__download_status = (): string => "Status dos downloads";

export const ModelDownloads__download_url = (): string => "URL do download";

export const ModelDownloads__downloading = (): string => "Baixando";

export const ModelDownloads__downloads = (): string => "Downloads";

export const ModelDownloads__failed = (): string => "Falha no download";

export const ModelDownloads__file = (): string => "Arquivo";

export const ModelDownloads__file_details = (): string => "Detalhes dos arquivos";

export const ModelDownloads__files = ({ count }: { count: number }): string => `${count} arquivos`;

export const ModelDownloads__history_is_session_only = (): string => "Recarregar limpa o histórico, mas mantém os arquivos.";

export const ModelDownloads__image_model = (): string => "Modelo de imagem";

export const ModelDownloads__language_model = (): string => "Modelo de linguagem";

export const ModelDownloads__linked_folder = (): string => "Pasta vinculada";

export const ModelDownloads__no_pending_downloads = (): string => "Nenhum download pendente";

export const ModelDownloads__pause = (): string => "Pausar";

export const ModelDownloads__paused = (): string => "Pausado";

export const ModelDownloads__pausing = (): string => "Pausando";

export const ModelDownloads__preparing = (): string => "Preparando";

export const ModelDownloads__queue_position = ({ position }: { position: number }): string => `Aguardando · posição ${position}`;

export const ModelDownloads__resume = (): string => "Retomar";

export const ModelDownloads__retry = (): string => "Tentar novamente";

export const ModelDownloads__unknown_size = (): string => "Tamanho desconhecido";

export const ModelDownloads__verifying = (): string => "Verificando";

export const ModelDownloads__waiting = (): string => "Aguardando";

export function ModelExecutionBadge__execution_not_observed() {
  return 'Execution method not observed';
}

export function ModelExecutionBadge__native_architecture() {
  return 'Standard implementation';
}

export function ModelExecutionBadge__registered_model_graph() {
  return 'Registered model graph';
}

export const ModelSelectorConfigurationSummary__change = (): string => "Alterar";

export const ModelSelectorConfigurationSummary__change_configuration = (): string => "Alterar configuração";

export const ModelSelectorConfigurationSummary__choose = (): string => "Escolha uma configuração";

export const ModelSelectorConfigurationSummary__multimodal_excluded = (): string => "Sem multimodal";

export const ModelSelectorConfigurationSummary__multimodal_included = (): string => "Com multimodal";

export const ModelSelectorConfigurationSummary__selected = (): string => "Configuração selecionada";

export const ModelSelectorConfigurationSummary__standard = (): string => "Configuração padrão";

export const ModelSelectorConfiguration__collapse = (): string => "Recolher configuração do modelo";

export const ModelSelectorDownloadAction__complete = (): string => "Download concluído";

export const ModelSelectorDownloadAction__download = (): string => "Baixar agora";

export const ModelSelectorDownloadAction__download_model = ({ model }: { model: string }): string => `Baixar ${model}`;

export const ModelSelectorDownloadAction__downloaded = (): string => "Download concluído";

export const ModelSelectorDownloadAction__downloading = (): string => "Baixando";

export const ModelSelectorDownloadAction__failed = (): string => "Não foi possível baixar";

export const ModelSelectorDownloadAction__paused = (): string => "Pausado";

export const ModelSelectorDownloadAction__preparing = (): string => "Preparando";

export const ModelSelectorDownloadAction__progress_for_model = ({ model }: { model: string }): string => `Progresso do download de ${model}`;

export const ModelSelectorDownloadAction__queued = (): string => "Na fila";

export const ModelSelectorDownloadAction__resume = (): string => "Retomar download";

export const ModelSelectorDownloadAction__retry = (): string => "Tentar baixar novamente";

export const ModelSelectorDownloadAction__stop = (): string => "Parar download";

export const ModelSelectorDownloadAction__stop_for_model = ({ model }: { model: string }): string => `Parar download de ${model}`;

export const ModelSelectorDownloadAction__stopping = (): string => "Parando";

export const ModelSelectorDownloadAction__verifying = (): string => "Verificando";

export const ModelSelectorFileImport__add_model_options = (): string => "Opções para adicionar modelos";

export const ModelSelectorFileImport__added_models = (): string => "Modelos adicionados";

export const ModelSelectorFileImport__cancel_import = (): string => "Parar";

export const ModelSelectorFileImport__checking_files = (): string => "Verificando arquivos de modelo…";

export const ModelSelectorFileImport__choose_files = (): string => "Escolher arquivos";
