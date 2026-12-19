export const translation__detect_language = (): string => "Detectar idioma";

export const translation__easy_japanese = (): string => "Japonês simplificado";

export const translation__enter_source_text = (): string => "Digite o texto para traduzir";

export const translation__find_translation_models = (): string => "Encontrar modelos de tradução";

export const translation__glossary = (): string => "Glossário";

export const translation__japanese_style = (): string => "Estilo do japonês";

export const translation__model_selection_help = (): string => "Após adicionar um modelo, selecione “Usar para traduzir”. O modelo padrão das conversas não é alterado.";

export const translation__model_unreadable = (): string => "Não foi possível ler o modelo. Verifique se os arquivos ainda estão disponíveis.";

export const translation__models_on_your_device = (): string => 'Modelos no seu dispositivo';

export const translation__no_matching_languages = (): string => 'Nenhum idioma correspondente';

export const translation__plain_style = (): string => "Informal";

export const translation__polite_style = (): string => "Formal";

export const translation__preferences_not_saved = (): string => "Não foi possível salvar as preferências. A seleção anterior foi mantida. Selecione novamente.";

export const translation__preparing_model = (): string => "Preparando o modelo…";

export const translation__previous_translation = (): string => 'Tradução anterior';

export const translation__privacy_notice = (): string => "Somente o modelo e os idiomas são salvos. O texto original, as traduções e as opções adicionais não são salvos.";

export const translation__processing_source = (): string => "Processando o texto original…";

export const translation__reference_context = (): string => "Contexto de referência";

export const translation__remove_term = (): string => "Remover termo";

export const translation__reserved_tokens_not_allowed = (): string => "O texto, o contexto e o glossário não podem conter tokens reservados que comecem com <|plamo:.";

export const translation__runtime_busy = (): string => "Outra tarefa está usando o mecanismo do modelo.";

export const translation__runtime_unavailable = (): string => "Este ambiente não pode executar o mecanismo selecionado. Verifique as configurações do modelo de tradução.";

export const translation__search_languages = (): string => 'Pesquisar idiomas';

export const translation__selected_model = (): string => "Selecionado";

export const translation__source_language = (): string => "Idioma de origem";

export const translation__source_term = (): string => "Termo original";

export const translation__source_text = (): string => "Texto original";

export const translation__source_too_long = (): string => "A entrada e a saída excedem o contexto do modelo. Divida o texto ou ajuste o limite de contexto nas configurações.";

export const translation__stop = (): string => "Interromper";

export const translation__stopping = (): string => "Interrompendo…";

export const translation__supported_models_help = (): string => "PLaMo 3 Translate é compatível. O modelo de prompt de tradução é verificado ao selecionar um modelo. A biblioteca compartilhada também mostra modelos para outros usos.";

export const translation__swap_languages = (): string => "Trocar idiomas (é necessário indicar o idioma de origem)";

export const translation__target_language = (): string => "Idioma de destino";

export const translation__translate = (): string => "Traduzir";

export const translation__translated_term = (): string => "Termo traduzido";

export const translation__translated_text = (): string => "Tradução";

export const translation__translating = (): string => "Traduzindo…";

export const translation__translation = (): string => "Tradução";

export const translation__translation_appears_here = (): string => "A tradução aparecerá aqui";

export const translation__translation_complete = (): string => "Tradução concluída";

export const translation__translation_failed = (): string => "A tradução falhou. Verifique o modelo e as configurações de execução e tente novamente.";

export const translation__translation_options = (): string => "Opções de tradução";

export const translation__translation_stopped = (): string => "Interrompido. A tradução exibida está incompleta.";

export const translation__translation_truncated = (): string => "O limite de saída foi atingido. Divida o texto original e traduza novamente.";

export const translation__unexpected_model_output = (): string => "O modelo retornou uma resposta não compatível em vez de uma tradução.";

export const translation__unsupported_model = (): string => "Este modelo não contém um modelo de prompt de tradução compatível. Selecione um modelo GGUF do PLaMo 3 Translate.";

export const translation__use_for_translation = (): string => "Usar para traduzir";

export const translation__waiting_for_translation = (): string => "Aguardando o primeiro trecho traduzido…";

export const useAppEntry__could_not_open_model_browser = () => "Não foi possível abrir a lista de modelos.";

// TODO: Translate this message into Brazilian Portuguese.
export const useAudioTranscriptionPreferences__could_not_save_auto_copy = (): string => 'Could not save the automatic copy setting. Try again.';

// TODO: Translate this message into Brazilian Portuguese.
export const useAudioTranscriptionPreferences__could_not_save_microphone_segment_length = (): string => "Could not save the microphone segment length.";

// TODO: Translate this message into Brazilian Portuguese.
export const useAudioTranscriptionPreferences__could_not_save_model_auto_load = (): string => "Could not save the automatic model loading setting.";

// TODO: Translate this message into Brazilian Portuguese.
export const useAudioTranscriptionPreferences__could_not_save_model_selection = (): string => "Could not save the selected transcription model.";

// TODO: Translate this message into Brazilian Portuguese.
export const useAudioTranscriptionPreferences__could_not_save_recognition_language = (): string => "Could not save the audio language.";

export const useBinaryActions__delete_binary_object = (): string => 'Excluir objeto binário?';

export const useBinaryActions__delete_binary_object_warning = ({ name }: { name: string }): string => `Tem certeza de que deseja excluir "${name}"? Esta ação não pode ser desfeita. Qualquer mensagem de chat que faça referência a este arquivo o mostrará como ausente.`;

export const useBinaryActions__delete_permanently = (): string => 'Excluir permanentemente';

export const useChatLifecycle__chat_was_deleted = ({ chatTitle }: {
  readonly chatTitle:
    | { readonly type: 'titled', readonly value: string }
    | { readonly type: 'untitled' },
}): string => {
  switch (chatTitle.type) {
  case 'titled':
    return `Chat "${chatTitle.value}" excluído`;
  case 'untitled':
    return 'Chat "Sem título" excluído';
  default: {
    const _ex: never = chatTitle;
    return _ex;
  }
  }
};

export const useChatLifecycle__undo = (): string => 'Desfazer';

export const useChatOrganization__copy_of_chat_group = ({ groupName }: { groupName: string }): string => `Cópia de ${groupName}`;

export const useImageGeneration__failed_to_generate_image = (): string => 'Falha ao gerar imagem.';

export const useImageGeneration__failed_to_reencode_image = ({ format }: { format: string }): string => `Falha ao recodificar a imagem para ${format}; usando o original`;

export const useImageGeneration__no_suitable_image_generation_model_found = (): string => 'Nenhum modelo de geração de imagem adequado encontrado (começando com x/z-image-turbo:)';

export const useLocalModelStart__could_not_save_the_default_model_your_chat_is_ready = (): string => 'Não foi possível salvar o modelo padrão. Seu chat está pronto.';

export const usePrompt__prompt = (): string => 'Prompt';

export const useSettings__data_successfully_imported_from_url = (): string => 'Dados importados com sucesso da URL.';

export const useSettings__failed_to_fetch_models_for_settings = (): string => 'Falha ao buscar modelos para as configurações';

export const useSettings__failed_to_import_data_from_url = (): string => 'Falha ao importar dados da URL.';

export const useSettings__invalid_storage_type_falling_back_to_default_detection = (): string => 'Tipo de armazenamento inválido encontrado no localStorage. Voltando à detecção padrão.';

export const useSettings__ok = (): string => 'OK';

export const useSettings__request_to_use_storage_type_was_ignored = ({ savedStorageType, requestedStorageType }: { savedStorageType: string; requestedStorageType: string }): string => `O tipo de armazenamento já está definido como "${savedStorageType}". A solicitação para usar "${requestedStorageType}" via parâmetro de consulta foi ignorada.`;

export const useSettings__storage_already_initialized = (): string => 'Armazenamento já inicializado';

export const useSettings__storage_type_is_already_set_and_requested_type_was_ignored = ({ savedStorageType, requestedStorageType }: { savedStorageType: string; requestedStorageType: string }): string => `O tipo de armazenamento já está definido como "${savedStorageType}". O tipo solicitado "${requestedStorageType}" via parâmetro de consulta foi ignorado.`;

export const volumes__access_mode = (): string => 'Modo de acesso';

export const volumes__active_count = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'ativo' : 'ativos'}`;

export const volumes__add_folder = (): string => 'Adicionar pasta';

export const volumes__add_folder_requires_chromium = (): string => 'Adicionar pasta requer um navegador baseado em Chromium';

export const volumes__add_or_copy_folder_into_browser_storage = (): string => 'Adicione uma pasta ou copie uma para o armazenamento do navegador.';

export const volumes__ai_can_read_and_modify_files = (): string => 'A IA pode ler e modificar arquivos';

export const volumes__ai_can_read_not_write = (): string => 'A IA pode ler arquivos, mas não gravar';

export const volumes__cancel = (): string => 'Cancelar';

export const volumes__change_access_later = (): string => 'Você pode alterar isso depois nas configurações da pasta.';

export const volumes__choose_access_level = (): string => 'Escolher nível de acesso';

export const volumes__chromium_browser_over_https = (): string => 'Use Chrome, Edge, Brave, Opera, Vivaldi ou Arc por HTTPS.';

export const volumes__configure = (): string => 'Configurar';

export const volumes__copied = (): string => 'Copiado';

export const volumes__copied_folder = (): string => 'Pasta copiada';

export const volumes__copy_does_not_change_disk_files = (): string => 'Uma cópia é criada; seus arquivos no disco permanecem exatamente como estão.';

export const volumes__copy_folder = (): string => 'Copiar pasta';

export const volumes__copy_is_stored_in_browser_opfs = (): string => (
  'A cópia fica armazenada no armazenamento privado isolado por origem do navegador (OPFS), persiste entre sessões e funciona offline.'
);

export const volumes__copy_single_file_instead = (): string => 'Copiar um único arquivo em vez disso';

export const volumes__copying_file_to_browser = (): string => 'Copiando arquivo para o navegador...';

export const volumes__copying_folder_to_browser = (): string => 'Copiando pasta para o navegador...';

export const volumes__delete = (): string => 'Excluir';

export const volumes__delete_folder = (): string => 'Excluir pasta';

export const volumes__delete_folder_warning = ({ name }: { name: string }): string => (
  `Tem certeza de que deseja excluir “${name}”? Isso excluirá permanentemente todos os dados copiados do navegador.`
);

export const volumes__drop_to_copy_to_browser = (): string => 'Solte para copiar para o navegador';

export const volumes__failed_to_add_folder = (): string => 'Falha ao adicionar pasta';

export const volumes__failed_to_add_folder_with_error = ({ errorMessage }: { errorMessage: string }): string => `Falha ao adicionar pasta: ${errorMessage}`;

export const volumes__failed_to_copy = ({ errorMessage }: { errorMessage: string }): string => `Falha ao copiar: ${errorMessage}`;

export const volumes__failed_to_copy_file = ({ errorMessage }: { errorMessage: string }): string => `Falha ao copiar arquivo: ${errorMessage}`;

export const volumes__failed_to_copy_folder = ({ errorMessage }: { errorMessage: string }): string => `Falha ao copiar pasta: ${errorMessage}`;

export const volumes__failed_to_delete_folder = (): string => 'Falha ao excluir pasta';

export const volumes__failed_to_load_folders = (): string => 'Falha ao carregar pastas';

export const volumes__failed_to_remove_folder = (): string => 'Falha ao remover pasta';

export const volumes__failed_to_rename_folder = (): string => 'Falha ao renomear pasta';

export const volumes__failed_to_update_path_settings = (): string => 'Falha ao atualizar configurações de caminho';

export const volumes__file_copied_to_your_folders = ({ name }: { name: string }): string => `“${name}” foi copiado para suas pastas`;

export const volumes__file_progress = ({ processed, total }: { processed: number; total: number }): string => `${processed} / ${total} ${total === 1 ? 'arquivo' : 'arquivos'}`;

export const volumes__folder_added_to_your_folders = ({ name }: { name: string }): string => `“${name}” foi adicionado às suas pastas`;

export const volumes__folder_deleted = (): string => 'Pasta excluída';

export const volumes__folder_is_no_longer_in_use = ({ name }: { name: string }): string => `“${name}” não está mais em uso`;

export const volumes__folder_is_now_in_use = ({ name }: { name: string }): string => `“${name}” agora está em uso`;

export const volumes__folder_or_file = (): string => 'Pasta ou arquivo';

export const volumes__folder_removed = (): string => 'Pasta removida';

export const volumes__folders = (): string => 'Pastas';

export const volumes__give_ai_access_to_files_in_your_folders = (): string => 'Dê à IA acesso aos arquivos em suas pastas';

export const volumes__imported_folder = (): string => 'Pasta importada';

export const volumes__in_use = (): string => 'Em uso';

export const volumes__in_use_globally = (): string => 'Em uso globalmente';

export const volumes__linked = (): string => 'Vinculado';

export const volumes__linked_folder = (): string => 'Pasta vinculada';

export const volumes__linking_external_folders_not_supported = (): string => 'Este navegador não oferece suporte à vinculação de pastas externas.';

export const volumes__more_actions = (): string => 'Mais ações';

export const volumes__mount_path_already_in_use = (): string => 'O caminho de montagem já está em uso';

export const volumes__name_cannot_be_empty = (): string => 'O nome não pode ficar vazio';

export const volumes__no_folders_configured = (): string => 'Nenhuma pasta configurada';

export const volumes__not_in_use = (): string => 'Não em uso';

export const volumes__not_in_use_globally = (): string => 'Não em uso globalmente';

export const volumes__not_supported_in_browser_or_context = (): string => 'Não é compatível com este navegador ou contexto.';

export const volumes__opfs_not_supported = (): string => 'Este navegador não oferece suporte a OPFS.';

export const volumes__original_folder_is_never_touched = (): string => 'Sua pasta original nunca é alterada';

export const volumes__path = (): string => 'Caminho';

export const volumes__path_settings_updated = (): string => 'Configurações de caminho atualizadas';

export const volumes__permission_denied_folder_may_not_be_accessible = (): string => 'Permissão negada. A pasta pode não estar acessível.';

export const volumes__read_only = (): string => 'Somente leitura';

export const volumes__read_write = (): string => 'Leitura/gravação';

export const volumes__remove = (): string => 'Remover';

export const volumes__remove_folder = (): string => 'Remover pasta';

export const volumes__remove_folder_warning = ({ name }: { name: string }): string => (
  `Tem certeza de que deseja remover “${name}”? Isso interromperá o uso da pasta. Seus arquivos originais não serão afetados.`
);

export const volumes__rename = (): string => 'Renomear';

export const volumes__save = (): string => 'Salvar';

export const volumes__save_changes = (): string => 'Salvar alterações';

export const volumes__stop_using = (): string => 'Parar de usar';

export const volumes__use = (): string => 'Usar';

export const volumes__what_is_copy_folder = (): string => 'O que é Copiar pasta?';

export const volumes__why_add_folder_disabled = (): string => 'Por que Adicionar pasta está desativado?';

export const weshTerminal__cancel = (): string => 'Cancelar';

export const weshTerminal__close_session = (): string => 'Fechar sessão';

export const weshTerminal__close_session_aria = (): string => 'Fechar sessão';

export const weshTerminal__close_session_question = (): string => 'Fechar sessão?';

export const weshTerminal__close_terminal = (): string => 'Fechar terminal';

export const weshTerminal__debug_terminal = (): string => 'Terminal de depuração';

export const weshTerminal__initializing_worker = (): string => 'Inicializando worker…';

export const weshTerminal__new = (): string => 'Novo';

export const weshTerminal__no_sessions_press_new_to_start_a_worker_backed_shell = (): string => 'Nenhuma sessão. Pressione “Novo” para iniciar um shell baseado em um worker.';

export const weshTerminal__session = ({ sessionNumber }: { sessionNumber: number }): string => `Sessão ${sessionNumber}`;

export const weshTerminal__this_will_dispose_the_worker_and_lose_the_session_history_continue = (): string => 'Isso encerrará o worker, e o histórico da sessão será perdido. Continuar?';

export const weshTerminal__wesh_terminal = (): string => 'Terminal Wesh';

export const workflow__add_field = (): string => "Adicionar campo";

export const workflow__add_item = (): string => "Adicionar item";

export const workflow__add_message = (): string => "Add message";

export const workflow__add_numbers = (): string => 'Add (+)';

export const workflow__add_reference_image = (): string => "Adicionar imagem de referência";

export const workflow__add_step = (): string => "Add step";

export const workflow__add_text_part = (): string => "Adicionar texto";

export const workflow__all_conditions = (): string => 'All conditions are true';

export const workflow__allow = (): string => "Allow for this run";

export const workflow__any_condition = (): string => 'Any condition is true';

export const workflow__append_messages = (): string => "Append messages before generation";

export const workflow__apply = (): string => "Apply";

export const workflow__apply_image_model_selection = (): string => "Aplicar esta seleção de modelo";

export const workflow__arithmetic = (): string => 'Calculate a number';

export const workflow__array = (): string => "Lista";

export const workflow__at_least = (): string => 'At least (≥)';

export const workflow__at_most = (): string => 'At most (≤)';

export const workflow__audio_connection_permission = (): string => "Permitir a geração local de áudio?";

export const workflow__audio_generation_limit = (): string => "Quando o áudio atinge um limite de geração";

export const workflow__audio_outputs_help = (): string => "Saídas: audio (arquivo WAV), metadata (formato real e motivo do término) e complete (se a geração terminou normalmente). Interromper o fluxo sempre descarta o áudio ainda em geração.";

export const workflow__audio_reference_help = (): string => "Conecte uma saída binária de Ler arquivo ou de uma etapa de áudio anterior. O áudio de referência deve ter até 16 MiB e 30 segundos; ele não é cortado automaticamente.";

export const workflow__back_to_chats = (): string => "Back to chats";

export const workflow__back_to_editor = (): string => "Back to editor";

export const workflow__backup_contains_content = (): string => "Exportações completas contêm o conteúdo inserido, configurações de conexão e possíveis credenciais. Revise antes de compartilhar.";

export const workflow__body = (): string => "Steps to repeat";

export const workflow__boolean = (): string => "Verdadeiro ou falso";

export const workflow__call_tool = (): string => "Chamar ferramenta";

export const workflow__cancel = (): string => "Cancel";

export const workflow__cancelled = (): string => "Stopped";

export const workflow__choices_help = (): string => "Forneça de 2 a 10 opções de texto diferentes, cada uma em uma única linha. O texto selecionado será a saída.";

export const workflow__choose_value = (): string => "Escolher valor";

export const workflow__clear_results = (): string => "Fechar resultados";

export const workflow__close_result = (): string => "Fechar resultado";

export const workflow__collect_results = (): string => "Coletar cada resultado";

export const workflow__compare_numbers = (): string => 'Compare numbers';

export const workflow__completed = (): string => "Completed";

export const workflow__compose_json = (): string => "Compor JSON";

export const workflow__condition = (): string => "Condition";

export const workflow__confirm_clear = (): string => "Fechar a visualização atual dos resultados? O histórico salvo e os arquivos gravados em pastas serão mantidos. Os arquivos temporários seguirão seu ciclo de vida normal.";

export const workflow__confirm_delete = (): string => "Delete this saved definition? Generated files will not be deleted.";

export const workflow__confirm_discard = (): string => "Discard unapplied JSON or unsaved changes?";
