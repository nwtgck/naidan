export const FeatureFlagsSettings__move_chat_on_send = (): string => 'Mover conversa ao enviar';

export const FeatureFlagsSettings__moves_active_chat_after_send = (): string => 'Move a conversa ativa depois que você envia uma mensagem.';

export const FeatureFlagsSettings__saves_tool_settings = (): string => 'Salva as configurações de ferramentas globais, de grupo de conversas e de conversa.';

export const FeatureFlagsSettings__shell_disabled_details = (): string => 'Desativado para este perfil do navegador. Ative para voltar a exibir o Shell no navegador no menu de ferramentas da conversa.';

export const FeatureFlagsSettings__shell_enabled_details = (): string => 'Ativado por padrão para este perfil do navegador. Desative para remover o Shell no navegador do menu de ferramentas da conversa.';

export const FeatureFlagsSettings__shell_in_browser = (): string => 'Shell no navegador';

export const FeatureFlagsSettings__shows_folders_tab = (): string => 'Mostra a aba Pastas em Configurações.';

export const FeatureFlagsSettings__shows_generation_speed_in_chat = (): string => "Mostra a velocidade de geração ao lado das mensagens do chat.";

export const FeatureFlagsSettings__shows_shell_in_chat_tools = (): string => 'Mostra o Shell no navegador no menu de ferramentas da conversa.';

export const FeatureFlagsSettings__tool_config_persistence = (): string => 'Persistência da configuração de ferramentas';

export const FeatureFlagsSettings__tool_persistence_disabled_details = (): string => 'As configurações salvas continuam ativas. As configurações globais e de grupo de conversas são somente leitura, enquanto novas alterações de conversa duram apenas durante a sessão atual do navegador.';

export const FeatureFlagsSettings__tool_persistence_enabled_details = (): string => 'Sobrescritas globais, de grupos de conversas e de chats são persistidas. Desative para que novas alterações do chat valham apenas durante a execução, mantendo as configurações salvas ativas.';

export const FeatureFlagsSettings__use_fake_lm_endpoint = ({ endpointUrl }: { endpointUrl: string }): string => (
  `Use ${endpointUrl} como endpoint compatível com OpenAI ou Ollama.`
);

export const FeatureFlagsSettings__uses_bundled_fake_lm = (): string => 'Usa o Fake LM incluído para testar endpoints.';

export const FeatureFlagsSettings__view_token_counts_and_measurement_intervals = (): string => "Permite consultar tokens de saída e intervalos medidos. As medições ficam visíveis até recarregar.";

export const FileExplorerBinaryPreview__byte_offset = (): string => "Posição do byte";

export const FileExplorerBinaryPreview__byte_range = ({ start, end }: { start: number, end: number }): string => `Bytes ${start.toLocaleString("pt-BR")}–${end.toLocaleString("pt-BR")}`;

export const FileExplorerBinaryPreview__file_changed = (): string => "O arquivo foi alterado. Abra-o novamente para ler mais bytes.";

export const FileExplorerBinaryPreview__first_bytes = ({ count }: { count: number }): string => `Mostrando os primeiros ${count.toLocaleString('pt-BR')} bytes`;

export const FileExplorerBinaryPreview__go_to_offset = (): string => "Ir";

export const FileExplorerBinaryPreview__show_as_text = (): string => 'Mostrar como texto';

export const FileExplorerBinaryPreview__show_more = (): string => "Mostrar mais";

export const FileExplorerDelimitedView__could_not_display_as_a_table = (): string => 'Não foi possível exibir como tabela.';

export const FileExplorerDelimitedView__no_complete_rows_to_display = (): string => 'Não há linhas completas para exibir.';

export const FileExplorerDelimitedView__row_column = ({ row, column }: { row: number; column: number }): string => `Linha ${row}, coluna ${column}`;

export const FileExplorerDelimitedView__save_table_changes = (): string => 'Salvar alterações na tabela';

export const FileExplorerDelimitedView__show_more_rows = (): string => 'Mostrar mais linhas';

export const FileExplorerDelimitedView__showing_part_of_the_file = (): string => 'Exibindo parte do arquivo.';

export const FileExplorerFileContent__save_as_utf8 = (): string => 'Salve uma cópia em UTF-8 para preservar o arquivo original.';

export const FileExplorerFileContent__use_one_of_these_file_extensions = ({ extensions }: { extensions: string }): string => (
  `Use uma destas extensões de arquivo (${extensions}).`
);

export const FileExplorerFileView__resize_tree = (): string => 'Redimensionar a árvore de pastas';

export const FileExplorerImageView__could_not_load_image = (): string => 'Não foi possível carregar a imagem.';

export const FileExplorerImageView__edit_image = (): string => 'Editar imagem';

export const FileExplorerImageView__fit_image = (): string => 'Ajustar imagem';

export const FileExplorerImageView__zoom_in = (): string => 'Ampliar';

export const FileExplorerImageView__zoom_out = (): string => 'Reduzir';

export const FileExplorerModelView__architecture = (): string => 'Arquitetura';

export const FileExplorerModelView__copied = (): string => 'Copiado';

export const FileExplorerModelView__copy_value = (): string => 'Copiar valor';

export const FileExplorerModelView__edit_value = (): string => 'Editar valor';

export const FileExplorerModelView__failed_to_copy_value = (): string => 'Não foi possível copiar o valor';

export const FileExplorerModelView__failed_to_prepare_metadata_changes = (): string => 'Não foi possível preparar as alterações nos metadados';

export const FileExplorerModelView__failed_to_read_metadata_value = (): string => 'Não foi possível ler o valor dos metadados';

export const FileExplorerModelView__failed_to_read_model = (): string => 'Não foi possível ler os detalhes do modelo';

export const FileExplorerModelView__file_offset = (): string => 'Posição no arquivo';

export const FileExplorerModelView__gguf_version = (): string => 'Versão do GGUF';

export const FileExplorerModelView__metadata = (): string => 'Metadados';

export const FileExplorerModelView__next_page = (): string => 'Próxima página';

export const FileExplorerModelView__original_shape = (): string => 'Formato original';

export const FileExplorerModelView__original_value = (): string => 'Valor original';

export const FileExplorerModelView__overview = (): string => 'Visão geral';

export const FileExplorerModelView__previous_page = (): string => 'Página anterior';

export const FileExplorerModelView__review_and_save = (): string => 'Revisar e salvar';

export const FileExplorerModelView__shard = (): string => 'Fragmento';

export const FileExplorerModelView__tensor_shape = (): string => 'Formato';

export const FileExplorerModelView__tensors = (): string => 'Tensores';

export const FileExplorerModelView__tokenizer = (): string => 'Tokenizador';

export const FileExplorerModelView__value = (): string => 'Valor';

export const FileExplorerModelView__value_is_not_set = (): string => 'Nenhum valor definido';

export const FileExplorerNewFileDialog__an_empty_file_with_this_name_exists = (): string => 'Esta pasta já tem um arquivo vazio com esse nome. Escolha outro nome para tentar novamente.';

export const FileExplorerNewFileDialog__paste_one_file_at_a_time = (): string => 'Cole um arquivo de cada vez.';

export const FileExplorerNewFileDialog__paste_text_or_a_file = (): string => 'Cole texto ou um arquivo aqui';

export const FileExplorerNewFileDialog__remove_attachment = (): string => 'Remover anexo';

export const FileExplorerPatchView__change = (): string => 'Alteração';

export const FileExplorerPatchView__new_line = (): string => 'Nova linha';

export const FileExplorerPatchView__no_newline_at_end_of_file = (): string => 'Sem quebra de linha no fim do arquivo';

export const FileExplorerPatchView__old_line = (): string => 'Linha anterior';

export const FileExplorerPatchView__showing_source = (): string => 'Exibindo o texto original do patch';

export const FileExplorerPreviewPanel__resize_preview = (): string => 'Redimensionar a prévia';

export const FileExplorerPreviewPanel__showing_the_beginning_of_this_file = (): string => "Mostrando o início do arquivo.";

export const FileExplorerTextWrapButton__wrap_text = (): string => 'Quebra de linha';

export const GenerationSpeed__always_show_token_count_and_interval = (): string => "Sempre mostrar tokens de saída e intervalo medido";

export const GenerationSpeed__could_not_save_display_settings = (): string => "Não foi possível salvar as configurações de exibição. Tente novamente.";

export const GenerationSpeed__enable_again_in_developer_settings = (): string => "Você pode reativar a exibição em Configurações > Desenvolvedor > Recursos experimentais.";

export const GenerationSpeed__generation_details = (): string => "Detalhes da geração";

export const GenerationSpeed__generation_number = ({ n }: { n: number }): string => `Geração ${n}`;

export const GenerationSpeed__input_tokens = (): string => "Tokens de entrada";

export const GenerationSpeed__llama_cpp_server_timings = (): string => "Medição ao vivo do llama.cpp server";

export const GenerationSpeed__llama_cpp_server_timings_help = (): string => "Configuração global aplicada a partir da próxima resposta quando a velocidade é exibida. A detecção automática consulta /props; se indisponível, usa a medição habitual.";

export const GenerationSpeed__llama_cpp_server_timings_mode = ({ mode }: { mode: 'auto' | 'enabled' | 'disabled' }): string => {
  switch (mode) {
  case 'auto': return "Detectar automaticamente";
  case 'enabled': return "Sempre solicitar";
  case 'disabled': return "Não solicitar";
  default: {
    const exhaustive: never = mode;
    throw new Error(`Unhandled timings mode: ${exhaustive}`);
  }
  }
};

export const GenerationSpeed__llama_cpp_server_timings_warning = (): string => "“Sempre solicitar” envia timings_per_token a todas as conexões compatíveis com OpenAI usadas no chat. Servidores sem suporte podem rejeitar a geração.";

export const GenerationSpeed__measured_interval = ({ value }: { value: string }): string => `Medição ${value} s`;

export const GenerationSpeed__measured_units = ({ unit }: { unit: 'tokens' | 'characters' }): string => ({ tokens: "Tokens medidos", characters: "Caracteres recebidos" }[unit]);

export const GenerationSpeed__measurement_description = ({ measurement }: { measurement: 'ollama_eval' | 'llama_cpp_predicted' | 'worker_sample_interval' | 'client_request' | 'received_text' }): string => ({
  ollama_eval: "Quantidade de saída e tempo de geração informados pelo Ollama. Exclui ferramentas e processamento da entrada.",
  llama_cpp_predicted: "Tempos de geração do llama.cpp server. Exclui ferramentas e processamento da entrada.",
  worker_sample_interval: "Intervalos de amostragem de tokens no Worker, sem o primeiro token e os de fim. Inclui execução e entrega, não apenas computação nativa.",
  client_request: "Taxa efetiva aproximada com base no uso informado e na duração da solicitação. Inclui espera, entrada, rede e cliente; não é velocidade de decodificação.",
  received_text: "Taxa de recepção aproximada em pontos de código Unicode, incluindo raciocínio e argumentos de ferramentas disponíveis. Inclui atrasos de rede e cliente; não é velocidade de tokens.",
}[measurement]);

export const GenerationSpeed__measurement_interval = (): string => "Intervalo medido";

export const GenerationSpeed__not_measured = (): string => "Não medido";

export const GenerationSpeed__output_token_count = ({ value }: { value: string }): string => `Saída ${value} tok`;

export const GenerationSpeed__output_tokens = (): string => "Tokens de saída";

export const GenerationSpeed__rate = ({ value, unit, approximate }: { value: string, unit: 'tokens' | 'characters', approximate: boolean }): string => `${approximate ? '≈' : ''}${value} ${{ tokens: 'tok/s', characters: "caract./s" }[unit]}`;

export const GenerationSpeed__scope = ({ scope, live, nCalls }: { scope: 'current' | 'turn' | 'last' | 'last_sample', live: boolean, nCalls: number }): string  => {
  if (live) {
    return "Medindo · Geração atual";
  }
  switch (scope) {
  case 'last_sample': return "Concluído · Última medição";
  case 'turn': return "Concluído · Chamadas ao modelo combinadas";
  case 'current': case 'last': return nCalls === 1 ? "Geração concluída" : "Concluído · Última chamada ao modelo";
  default: {
    const exhaustive: never = scope;
    throw new Error(`Unhandled scope: ${exhaustive}`);
  }
  }
};

export const GenerationSpeed__seconds = ({ value }: { value: string }): string => `${value} s`;

export const GenerationSpeed__show_generation_speed = (): string => "Mostrar velocidade de geração";

export const GenerationSpeed__speed = (): string => "Velocidade";

export const GenerationSpeed__token_count_and_measurement_interval = (): string => "Quantidade de tokens e intervalo medido";

export const GlobalSearchModal__all = (): string => 'todos';

export const GlobalSearchModal__alt_branch = (): string => 'OUTRA RAMIFICAÇÃO';

export const GlobalSearchModal__assistant = (): string => 'assistente';

export const GlobalSearchModal__chat = (): string => 'Chat';

export const GlobalSearchModal__chat_count = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'conversa' : 'conversas'}`;

export const GlobalSearchModal__chats_found = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'CONVERSA ENCONTRADA' : 'CONVERSAS ENCONTRADAS'}`;

export const GlobalSearchModal__clear_all_filters = (): string => 'Limpar todos os filtros';

export const GlobalSearchModal__context = (): string => 'CONTEXTO';

export const GlobalSearchModal__current_thread = (): string => 'thread atual';

export const GlobalSearchModal__filter_by_group = (): string => 'Filtrar por grupo';

export const GlobalSearchModal__filtered_chat = (): string => 'Conversa filtrada';

export const GlobalSearchModal__full = (): string => 'COMPLETO';

export const GlobalSearchModal__groups = (): string => 'Grupos';

export const GlobalSearchModal__navigate = (): string => 'NAVEGAR';

export const GlobalSearchModal__no_groups_available = (): string => 'Nenhum grupo disponível';

export const GlobalSearchModal__no_results_for = ({ query }: { query: string }): string => (
  `Nenhum resultado encontrado para "${query}"`
);

export const GlobalSearchModal__off = (): string => 'desativado';

export const GlobalSearchModal__on = (): string => 'ativado';

export const GlobalSearchModal__peek = (): string => 'visualização rápida';

export const GlobalSearchModal__preview = (): string => 'PRÉVIA';

export const GlobalSearchModal__role = (): string => 'Função';

export const GlobalSearchModal__scanning_content = (): string => 'VERIFICANDO CONTEÚDO...';

export const GlobalSearchModal__search = (): string => 'Pesquisar';

export const GlobalSearchModal__search_chats_and_messages = (): string => 'Pesquisar conversas e mensagens...';

export const GlobalSearchModal__select = (): string => 'SELECIONAR';

export const GlobalSearchModal__title_only = (): string => 'somente título';

export const GlobalSearchModal__total_matches = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'CORRESPONDÊNCIA NO TOTAL' : 'CORRESPONDÊNCIAS NO TOTAL'}`;

export const GlobalSearchModal__type_to_search = (): string => 'Digite para pesquisar...';

export const GlobalSearchModal__user = (): string => 'usuário';

export const GlobalToolsSettings__global_settings = (): string => 'Configurações globais';

export const GlobalToolsSettings__tool_defaults_can_be_overridden = (): string => 'Defina os padrões para todos os chats. Grupos de conversas e chats individuais podem sobrescrever as configurações de cada ferramenta de forma independente.';

export const GlobalToolsSettings__tool_settings_may_reset_after_updates = (): string => 'As configurações de ferramentas são experimentais e podem voltar aos valores padrão após uma atualização do Naidan.';

export const GlobalToolsSettings__tools = (): string => 'Ferramentas';

export const HistoryManipulationModal__add_first_message = (): string => 'Adicionar primeira mensagem';

export const HistoryManipulationModal__add_message_after = (): string => 'Adicionar mensagem depois';

export const HistoryManipulationModal__append_message = (): string => 'Adicionar mensagem ao final';

export const HistoryManipulationModal__apply_changes = (): string => 'Aplicar alterações';

export const HistoryManipulationModal__applying_changes_creates_a = (): string => 'Aplicar as alterações cria uma';

export const HistoryManipulationModal__attach_media = (): string => 'Anexar mídia';

export const HistoryManipulationModal__branch_saved_retry_system_prompt = (): string => "A ramificação foi salva. Tente aplicar o prompt do sistema novamente.";

export const HistoryManipulationModal__chat_changed_your_edits_are_kept = (): string => 'A conversa mudou ou ainda está sendo atualizada, por isso estas edições não puderam ser salvas. Suas edições continuam aqui. Copie o que precisar antes de fechar e reabrir o editor.';

export const HistoryManipulationModal__chat_system_prompt = (): string => 'Prompt de sistema do chat';

export const HistoryManipulationModal__copy_message = (): string => 'Copiar mensagem';

export const HistoryManipulationModal__discard = (): string => 'Descartar';

export const HistoryManipulationModal__enter_system_prompt_content = (): string => 'Digite o conteúdo do prompt de sistema...';

export const HistoryManipulationModal__forge_empty_history = (): string => 'Criar histórico vazio';

export const HistoryManipulationModal__from_the_root_the_original_conversation_remains_preserved = (): string => 'a partir da raiz. A conversa original é preservada.';

export const HistoryManipulationModal__inherited = (): string => 'Herdado';

export const HistoryManipulationModal__manipulate_full_chat_history_a_new_branch_will_be_created = (): string => 'Manipule todo o histórico da conversa. Uma nova ramificação será criada.';

export const HistoryManipulationModal__message_list = (): string => 'Lista de mensagens';

export const HistoryManipulationModal__new_branch = (): string => 'nova ramificação';

export const HistoryManipulationModal__no_system_prompt_inherited = (): string => 'Nenhum prompt de sistema herdado.';

export const HistoryManipulationModal__parent_prompt_cleared = (): string => 'Prompt superior limpo';

export const HistoryManipulationModal__remove_message = (): string => 'Excluir mensagem';

export const HistoryManipulationModal__retry_system_prompt = (): string => "Reaplicar o prompt do sistema";

export const HistoryManipulationModal__super_edit = (): string => 'Superedição';

export const HistoryManipulationModal__switch_role = (): string => 'Trocar função';

export const HistoryManipulationModal__system_prompt_changes_apply_to_all_branches = (): string => "As mudanças na mensagem de sistema se aplicam a todas as ramificações deste chat.";

export const HistoryManipulationModal__system_prompt_resolution = (): string => 'Resolução do prompt de sistema';

export const HistoryManipulationModal__this_chat_will_not_use_any_system_instructions = (): string => 'Esta conversa não usará nenhuma instrução de sistema.';

export const HistoryManipulationModal__thoughts = (): string => 'Raciocínios';

export const HistoryManipulationModal__type_message_content = (): string => 'Digite o conteúdo da mensagem...';

export const HomeWelcome__chat_groups = (): string => "Grupos de chat";

export const HomeWelcome__conversations_are_stored_on_this_device = (): string => "As conversas são armazenadas neste dispositivo.";

export const HomeWelcome__conversations_in_memory_are_cleared_on_reload = (): string => "As conversas ficam na memória e são apagadas ao recarregar esta página.";

export const HomeWelcome__could_not_create_chat_try_again = (): string => "Não foi possível criar o chat. Tente novamente.";

export const HomeWelcome__could_not_open_chat_try_again = (): string => "Não foi possível abrir o chat. Tente novamente.";

export const HomeWelcome__extract_zip_and_open_index_html_in_your_browser = (): string => "Extraia o ZIP e abra index.html diretamente no navegador (file://).";

export const HomeWelcome__how_to_open_the_portable_html_edition = (): string => "Como abrir a edição HTML portátil";

export const HomeWelcome__most_recently_updated = (): string => "Atualizados recentemente";

export const HomeWelcome__no_http_server_setup_required = (): string => "Não é necessário configurar um servidor HTTP.";

export const HomeWelcome__recent_chats = (): string => "Chats recentes";

export const HomeWelcome__start_a_new_chat = (): string => "Iniciar um novo chat";

export const HttpHeadersEditor__add_header = (): string => "Adicionar cabeçalho";

export const HttpHeadersEditor__http_headers = (): string => "Cabeçalhos HTTP";

export const HttpHeadersEditor__name = (): string => "Nome";

export const HttpHeadersEditor__remove_header = (): string => "Remover cabeçalho";

export const HttpHeadersEditor__value = (): string => "Valor";

export const HuggingFaceDownloadFailureHint__hints_for_resolving_this_error = (): string => 'Hints for resolving this error';

export const ImageBenchmarkResult__generated_image = (): string => 'Imagem gerada';

export const ImageBenchmarkResult__image_memory_limit_reached = (): string => 'A imagem não foi mantida porque o limite de memória para imagens do lote foi atingido.';

export const ImageBenchmarkResult__image_not_retained = (): string => 'A imagem final desta execução não foi mantida.';

export const ImageBenchmarkResult__no_image = (): string => 'Não há imagem final disponível para esta execução.';

export const ImageCompositionFields__model_configuration_slot = (): string => "Slot de configuração do modelo";

export const ImageCompositionFields__shared = (): string => "Comum";

export const ImageCompositionModeSelect__input_mode = (): string => "Modo de entrada";

export const ImageConjuringLoader__generating_image = (): string => 'Gerando imagem...';

export const ImageConjuringLoader__generating_images = (): string => 'Gerando imagens...';

export const ImageConjuringLoader__image_count = ({ current, total }: { current: number; total: number }): string => `Imagem ${current} / ${total}`;

export const ImageConjuringLoader__steps = (): string => 'etapas';

export const ImageDownloadButton__download_image = (): string => 'Baixar imagem';

export const ImageDownloadButton__embed_prompt_seed_etc = (): string => 'Incorporar prompt, semente etc.';

export const ImageDownloadButton__more_options = (): string => 'Mais opções';

export const ImageDownloadButton__not_supported_for_this_format = (): string => 'Não compatível com este formato';

export const ImageDownloadButton__with_metadata = (): string => 'Com metadados';

export const ImageDownloadMenu__download = (): string => "Baixar";

export const ImageDownloadMenu__download_options = (): string => "Opções de download";

export const ImageDownloadMenu__downloaded_copy_only = (): string => "Aplica-se à cópia baixada. As imagens salvas não mudam.";

export const ImageDownloadMenu__image_format = (): string => "Formato da imagem";

export const ImageDownloadMenu__include_generation_settings = (): string => "Incluir configurações de geração";

export const ImageEditor__apply_resize = (): string => 'Aplicar redimensionamento';

export const ImageEditor__black = (): string => 'Preto';

export const ImageEditor__close = (): string => 'Fechar';

export const ImageEditor__close_and_discard_unsaved_changes = (): string => 'Há alterações não salvas. Tem certeza de que deseja fechar e descartá-las?';

export const ImageEditor__crop = (): string => 'Recortar';

export const ImageEditor__crop_to_selection = (): string => 'Recortar para a seleção';
