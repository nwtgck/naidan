export const RecipeImportTab__paste_recipe_json_concatenated_json_objects_supported = (): string => 'Cole o JSON da receita (objetos JSON concatenados são compatíveis)';

export const RecipeImportTab__recipes = (): string => 'Receitas';

export const RecipeImportTab__system_prompt = ({ behavior }: { behavior: string }): string => (
  `Prompt de sistema (${behavior})`
);

export const RecipeImportTab__use_default_model = (): string => 'Usar modelo padrão';

export const RelativeTime__days_ago = ({ days }: { days: number }): string => `há ${days} d`;

export const RelativeTime__hours_ago = ({ hours }: { hours: number }): string => `há ${hours} h`;

export const RelativeTime__just_now = (): string => 'agora mesmo';

export const RelativeTime__minutes_ago = ({ minutes }: { minutes: number }): string => `há ${minutes} min`;

export const RelativeTime__seconds_ago = ({ seconds }: { seconds: number }): string => `há ${seconds} s`;

export const RpcPeerProvision__available_from_peer = (): string => "Funções disponíveis no outro dispositivo";

export const RpcPeerProvision__chat_inference = (): string => "Inferência de chat";

export const RpcPeerProvision__checking_provided_functions = (): string => "Consultando as funções disponíveis…";

export const RpcPeerProvision__connect_to_check = (): string => "Conecte para consultar as funções oferecidas pelo outro dispositivo";

export const RpcPeerProvision__could_not_check = (): string => "Não foi possível consultar as funções. Atualize para tentar novamente.";

export const RpcPeerProvision__image_generation = (): string => "Geração de imagens";

export const RpcPeerProvision__not_provided = (): string => "Não disponível";

export const RpcPeerProvision__partially_provided = (): string => "Disponível parcialmente";

export const RpcPeerProvision__provided = (): string => "Disponível";

export const ScopedMountSettings__files = (): string => "Arquivos";

export const ScopedMountSettings__folder_operation_failed = (): string => "Falha na operação da pasta";

export const ScopedMountSettings__folder_permissions = ({ path }: { path: string }): string => `Permissões para ${path}`;

export const ScopedMountSettings__folder_unavailable = (): string => "Esta pasta está indisponível";

export const ScopedMountSettings__folders = (): string => "Pastas";

export const ScopedMountSettings__inherited_folders = (): string => "Pastas das configurações superiores";

export const ScopedMountSettings__overridden_here = (): string => "O mesmo caminho está configurado aqui";

export const ScopedMountSettings__read_and_write = (): string => "Leitura e gravação";

export const ScopedMountSettings__read_only = (): string => "Somente leitura";

export const ScopedMountSettings__remove = (): string => "Remover";

export const ScopedMountSettings__remove_folder = ({ path }: { path: string }): string => `Remover ${path} destas configurações`;

export const ScopedMountSettings__remove_from_this_chat = (): string => "Remova esta pasta das configurações próprias deste chat. O registro da pasta e os arquivos serão mantidos. As configurações de pastas herdadas não serão alteradas.";

export const ScopedMountSettings__remove_from_this_chat_group = (): string => "Remova esta pasta das configurações próprias deste grupo de chats. O registro da pasta e os arquivos serão mantidos. As configurações de pastas herdadas não serão alteradas.";

export const ScopedMountSettings__removing_a_folder_does_not_delete_files = (): string => "Remover uma pasta aqui não exclui seus arquivos. Pastas superiores não podem ser editadas aqui.";

export const SearchPreview__alt_branch = (): string => 'OUTRA RAMIFICAÇÃO';

export const SearchPreview__conversation_match = (): string => 'Correspondência na conversa';

export const SearchPreview__following_messages = (): string => '... mensagens seguintes ...';

export const SearchPreview__message_count = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'mensagem' : 'mensagens'}`;

export const SearchPreview__previous_messages = (): string => '... mensagens anteriores ...';

export const SearchPreview__recent_history = (): string => 'Histórico recente';

export const SearchPreview__select_an_item_to_preview = (): string => 'Selecione um item para visualizar';

export const ServerSetupGuide__download_the_installer_from_the_official_website = (): string => 'Baixe o instalador do site oficial.';

export const ServerSetupGuide__download_the_latest_binary_or_build_from_source = (): string => 'Baixe o binário mais recente da página de releases do llama.cpp ou compile a partir do código-fonte.';

export const ServerSetupGuide__external = (): string => 'Externo';

export const ServerSetupGuide__install_using_homebrew = (): string => 'Instale usando Homebrew:';

export const ServerSetupGuide__releases = (): string => 'Releases';

export const ServerSetupGuide__run_gemma_3n = (): string => 'Execute Gemma 3n:';

export const ServerSetupGuide__run_the_installation_script = (): string => 'Execute o script de instalação:';

export const ServerSetupGuide__start_server = (): string => 'Iniciar servidor:';

export const SettingsModal__about = (): string => 'Sobre';

export const SettingsModal__connection = (): string => 'Conexão';

export const SettingsModal__developer = (): string => 'Desenvolvedor';

export const SettingsModal__discard = (): string => 'Descartar';

export const SettingsModal__discard_unsaved_changes = (): string => 'Descartar alterações não salvas?';

export const SettingsModal__discard_unsaved_connection_changes = (): string => 'Há alterações não salvas nas configurações de conexão. Tem certeza de que deseja descartá-las?';

export const SettingsModal__failed_to_import_recipes = ({ errorMessage }: { errorMessage: string }): string => (
  `Falha ao importar receitas: ${errorMessage}`
);

export const SettingsModal__files = (): string => 'Arquivos';

export const SettingsModal__folders = (): string => 'Pastas';

export const SettingsModal__keep_editing = (): string => 'Continuar editando';

export const SettingsModal__llama_cpp_browser = (): string => "llama.cpp no navegador";

export const SettingsModal__provider_profiles = (): string => 'Perfis de provedores';

export const SettingsModal__recipes = (): string => 'Receitas';

export const SettingsModal__settings = (): string => 'Configurações';

export const SettingsModal__storage = (): string => 'Armazenamento';

export const SettingsModal__successfully_imported_recipes_as_chat_groups = ({ recipeCount }: { recipeCount: number }): string => recipeCount === 1
  ? '1 receita foi importada com sucesso como grupo de conversas'
  : `${recipeCount} receitas foram importadas com sucesso como grupos de conversas`;

export const SettingsModal__tools = (): string => 'Ferramentas';

export const SettingsModal__transformers_js = (): string => 'Transformers.js';

export const SettingsSourceBadge__chat_group = (): string => "Grupo de chats";

export const SettingsSourceBadge__follows_changes_to_source = ({ source }: { source: string | undefined }): string => `Acompanha alterações em ${source}`;

export const SettingsSourceBadge__global = (): string => "Global";

export const SettingsSourceBadge__same_chat = (): string => "Mesmo chat";

export const SidebarDebugControls__debug_events = (): string => 'Eventos de depuração';

export const SidebarDebugControls__file_explorer = (): string => 'Explorador de arquivos';

export const SidebarDebugControls__more_actions = (): string => 'Mais ações';

export const SidebarDebugControls__quick_access = (): string => 'Acesso rápido';

export const SidebarDebugControls__recent_chats = (): string => 'Chats recentes';

export const SidebarDebugControls__wesh_terminal = (): string => 'Terminal Wesh';

export const Sidebar__add_chat = (): string => 'Adicionar chat';

export const Sidebar__cancel = (): string => 'Cancelar';

export const Sidebar__close_sidebar = (): string => 'Fechar barra lateral';

export const Sidebar__create_chat_group = (): string => 'Criar grupo de conversas';

export const Sidebar__current_group = (): string => 'grupo atual';

export const Sidebar__default_model = (): string => 'Modelo padrão';

export const Sidebar__delete_group = (): string => 'Excluir grupo';

export const Sidebar__delete_group_question = (): string => 'Excluir grupo?';

export const Sidebar__delete_group_warning = ({ groupName, chatCount }: { groupName: string; chatCount: number }): string => (
  `Tem certeza de que deseja excluir "${groupName}"? Isso excluirá permanentemente ${chatCount === 1 ? 'a única conversa contida nele' : `as ${chatCount} conversas contidas nele`}.`
);

export const Sidebar__ephemeral_session = (): string => 'Sessão efêmera';

export const Sidebar__failed_to_save_reasoning = (): string => "Não foi possível salvar a configuração de raciocínio padrão. Tente novamente.";

export const Sidebar__find_models = (): string => "Encontrar modelos";

export const Sidebar__group_name = (): string => 'Nome do grupo...';

export const Sidebar__model_selection_is_unavailable_for_this_connection = (): string => 'Você não pode alterar o modelo desta conexão. A configuração de raciocínio continua disponível.';

export const Sidebar__new_chat_in_group = ({ groupName }: { groupName: string }): string => (
  `Novo chat em ${groupName}`
);

export const Sidebar__none = (): string => 'Nenhum';

export const Sidebar__open_sidebar = (): string => 'Abrir barra lateral';

export const Sidebar__rename_group = (): string => 'Renomear grupo';

export const Sidebar__search_cmd_k = (): string => 'Pesquisar (Cmd+K)';

export const Sidebar__select_default_model = (): string => 'Selecionar modelo padrão';

export const Sidebar__settings = (): string => 'Configurações';

export const Sidebar__show_less = (): string => 'Mostrar menos';

export const Sidebar__show_more = ({ count }: { count: number }): string => (
  `Mostrar mais ${count}`
);

export const SpeechControl__pause = (): string => 'Pausar';

export const SpeechControl__read_aloud = (): string => 'Ler em voz alta';

export const SpeechControl__restart = (): string => 'Reiniciar';

export const SpeechControl__resume = (): string => 'Retomar';

export const SpeechControl__stop = (): string => 'Parar';

export const SpeechLanguageSelector__auto = (): string => 'Automático';

export const SpeechLanguageSelector__auto_detect = (): string => 'Detecção automática';

export const SpeechLanguageSelector__auto_detect_with_language = ({ language }: { language: string }): string => `Detecção automática (${language})`;

export const SpeechLanguageSelector__english = (): string => 'Inglês';

export const SpeechLanguageSelector__language = (): string => 'Idioma';

export const SpeechLanguageSelector__redetect_language = (): string => 'Detectar idioma novamente';

export const StandaloneVerificationPage__checks_file_protocol_startup_routing_styles_lazy_chunks_systemjs_and_repeated_worker_creation_without_changing_chats_or_settings = (): string => 'Verifica a inicialização pelo protocolo file, roteamento, estilos, chunks carregados sob demanda, SystemJS e criação repetida de Worker sem alterar conversas ou configurações.';

export const StandaloneVerificationPage__copied_diagnostics_may_contain_local_file_paths_in_browser_provided_error_stacks_or_resource_timing_entries = (): string => 'Os diagnósticos copiados podem conter caminhos de arquivos locais em pilhas de erros ou entradas de tempo de recursos fornecidas pelo navegador.';

export const StandaloneVerificationPage__copy_json = (): string => 'Copiar JSON';

export const StandaloneVerificationPage__failed_to_copy_verification_json = ({ errorMessage }: { errorMessage: string }): string => (
  `Falha ao copiar o JSON de verificação Standalone: ${errorMessage}`
);

export const StandaloneVerificationPage__run_standalone_verification = (): string => 'Executar verificação Standalone';

export const StandaloneVerificationPage__running = (): string => 'Executando…';

export const StandaloneVerificationPage__standalone_verification = (): string => 'Verificação Standalone';

export const StandaloneVerificationPage__standalone_verification_json_copied = (): string => 'JSON de verificação Standalone copiado';

export const StandaloneVerificationPage__these_checks_require_a_standalone_build_opened_through_file = (): string => 'Estas verificações exigem uma versão Standalone aberta por file://.';

export const StandaloneVerificationPage__verification_failed_to_run = ({ errorMessage }: { errorMessage: string }): string => (
  `Falha ao executar a verificação Standalone: ${errorMessage}`
);

export const StandaloneVerificationPage__verification_summary = ({ status, passed, failed }: { status: string; passed: number; failed: number }): string => (
  `${status} — ${passed} ${passed === 1 ? 'aprovada' : 'aprovadas'} / ${failed} ${failed === 1 ? 'falhou' : 'falharam'}`
);

export const StorageService__an_error_occurred_during_a_storage_operation = (): string => 'Ocorreu um erro durante uma operação de armazenamento.';

export const StorageTab__active = (): string => 'Ativo';

export const StorageTab__active_storage_provider = (): string => 'Provedor de armazenamento ativo';

export const StorageTab__attachments_will_be_inaccessible = (): string => 'Os anexos ficarão inacessíveis';

export const StorageTab__backup_and_restore = (): string => 'Backup e restauração';

export const StorageTab__backup_restore_description = (): string => 'Faça backup de todo o histórico de conversas e das configurações em um arquivo ZIP ou restaure a partir de uma exportação anterior.';

export const StorageTab__best_effort = (): string => 'Best Effort';

export const StorageTab__browser_declined_persistence = (): string => 'O navegador recusou a solicitação de armazenamento persistente. Isso pode acontecer se o site ainda tiver pouco uso ou se as configurações do navegador impedirem a persistência.';

export const StorageTab__checking = (): string => 'Verificando...';

export const StorageTab__clear_all = (): string => 'Limpar tudo';

export const StorageTab__clear_all_conversation_history = (): string => 'Limpar todo o histórico de conversas';

export const StorageTab__clear_conversation_history = (): string => 'Limpar histórico de conversas';

export const StorageTab__clear_history = (): string => 'Limpar histórico';

export const StorageTab__clear_history_description = (): string => 'Isso excluirá permanentemente todas as conversas e grupos de conversas. Suas configurações e perfis de provedores serão preservados.';

export const StorageTab__confirm_storage_switch = (): string => 'Confirmar troca de armazenamento';

export const StorageTab__confirm_switch_to_storage = ({ storageName }: { storageName: string }): string => (
  `Tem certeza de que deseja mudar para ${storageName}? Todos os dados serão migrados e o aplicativo será recarregado.`
);

export const StorageTab__copy_link = (): string => 'Copiar link';

export const StorageTab__data_cleanup = (): string => 'Limpeza de dados';

export const StorageTab__data_durability = (): string => 'Durabilidade dos dados';

export const StorageTab__delete_all_chats_warning = (): string => 'Tem certeza absoluta de que deseja excluir TODAS as conversas e grupos de conversas? Esta ação não pode ser desfeita.';

export const StorageTab__enable = (): string => 'Ativar';

export const StorageTab__ephemeral = (): string => 'Efêmero';

export const StorageTab__ephemeral_description = (): string => 'Armazenamento somente em memória. Todos os dados serão perdidos ao recarregar a página ou fechar a aba. Nenhum dado persistente será deixado.';

export const StorageTab__error = (): string => 'Erro';

export const StorageTab__exclude_attachments = (): string => 'Não incluir anexos';

export const StorageTab__exclude_chat_history = (): string => 'Não incluir histórico de conversas';

export const StorageTab__exclude_chats = (): string => 'Não incluir conversas';

export const StorageTab__experimental = (): string => 'Experimental';

export const StorageTab__export_import = (): string => 'Exportar / Importar';

export const StorageTab__export_url_copied = (): string => 'URL de exportação copiada para a área de transferência!';

export const StorageTab__failed_to_enable_persistence = ({ errorMessage }: { errorMessage: string }): string => (
  `Ocorreu um erro ao ativar o armazenamento persistente: ${errorMessage}`
);

export const StorageTab__failed_to_generate_export_url = ({ errorMessage }: { errorMessage: string }): string => (
  `Falha ao gerar a URL de exportação: ${errorMessage}`
);

export const StorageTab__failed_to_migrate_data = ({ errorMessage }: { errorMessage: string }): string => (
  `Falha ao migrar os dados. ${errorMessage}`
);

export const StorageTab__generating = (): string => 'Gerando...';

export const StorageTab__large_storage_link_warning = (): string => 'Observação: se o armazenamento for grande demais, pode não ser possível copiar ou abrir o link.';

export const StorageTab__local_storage = (): string => 'Local Storage';

export const StorageTab__local_storage_description = (): string => 'Salva localmente no armazenamento padrão do navegador. Tamanho limitado (5–10 MB). As imagens enviadas NÃO são persistidas.';

export const StorageTab__local_storage_loses_attachments = (): string => 'O Local Storage não oferece armazenamento permanente de arquivos, portanto os anexos atuais não estarão acessíveis após a troca. Tem certeza de que deseja continuar?';

export const StorageTab__manage_data = (): string => 'Gerenciar dados';

export const StorageTab__migration_failed = (): string => 'Falha na migração';

export const StorageTab__not_supported = (): string => 'Não compatível';

export const StorageTab__opfs_description = (): string => 'Salva localmente no sistema de arquivos de alta capacidade do navegador. Otimizado para grandes volumes de dados e anexos.';

export const StorageTab__origin_private_file_system = (): string => 'Origin Private File System (OPFS)';

export const StorageTab__persistence_denied = (): string => 'Persistência negada';

export const StorageTab__persistent_storage = (): string => 'Armazenamento persistente';

export const StorageTab__persistent_storage_description = (): string => 'Ative o armazenamento persistente para impedir que o navegador exclua automaticamente o histórico de conversas e as configurações quando houver pressão de armazenamento.';

export const StorageTab__persistent_storage_not_supported = (): string => 'O navegador não oferece suporte a armazenamento persistente.';

export const StorageTab__protected = (): string => 'Protegido';

export const StorageTab__recommended = (): string => 'Recomendado';

export const StorageTab__share_url_description = (): string => 'Gere um link contendo todo o histórico de conversas codificado em Base64 e copie-o para a área de transferência.';

export const StorageTab__share_via_url = (): string => 'Compartilhar via URL';

export const StorageTab__storage_management = (): string => 'Gerenciamento de armazenamento';

export const StorageTab__storage_migration_description = (): string => 'Ao trocar o armazenamento, todas as conversas, grupos de conversas e configurações serão migrados para o novo local. O processo será iniciado automaticamente após a confirmação.';

export const StorageTab__switch_and_lose_attachments = (): string => 'Trocar e perder anexos';

export const StorageTab__switch_and_migrate = (): string => 'Trocar e migrar';

export const StorageTab__understand = (): string => 'Entendi';

export const StorageTab__unsupported = (): string => 'Não compatível';

export const TemporaryModelFolders__help = (): string => "A geração de texto e imagens compartilha estas pastas nesta página. Ao remover o registro, a pasta sai de ambas as listas; os arquivos originais e as cópias salvas no navegador são mantidos.";

export const TemporaryModelFolders__title = (): string => "Pastas de modelos abertas nesta página";

export const TemporaryModelFolders__unregister = (): string => "Remover registro da pasta";

export const TemporaryModelSaveNotice__available_after_page_reload = (): string => "Ao salvar, este modelo continuará disponível após recarregar esta página.";

export const TemporaryModelSaveNotice__close_save_notice = (): string => "Fechar o aviso de salvamento";

export const TemporaryModelSaveNotice__could_not_save_model = (): string => "Não foi possível concluir o salvamento deste modelo.";

export const TemporaryModelSaveNotice__finishing_model_settings = (): string => "Finalizando as configurações do modelo";

export const TemporaryModelSaveNotice__keep_chatting_while_saving = (): string => "Você pode continuar conversando.";

export const TemporaryModelSaveNotice__model_storage = (): string => "Armazenamento de modelos";

export const TemporaryModelSaveNotice__save_in_browser = (): string => "Salvar no navegador";

export const TemporaryModelSaveNotice__save_this_model_in_your_browser = (): string => "Salvar este modelo no navegador?";

export const TemporaryModelSaveNotice__saved_in_your_browser = (): string => "Salvo no navegador";

export const TemporaryModelSaveNotice__saved_model_available_after_page_reload = (): string => "O modelo salvo estará disponível após recarregar esta página.";

export const TemporaryModelSaveNotice__saving_in_your_browser = (): string => "Salvando no navegador";

export const TemporaryModelSaveNotice__saving_to_browser = (): string => "Salvando no navegador";

export const TemporaryModelSaveNotice__use_until_page_reload = (): string => "Usar até recarregar esta página";

export const ThemeToggle__dark_mode = (): string => 'Modo escuro';

export const ThemeToggle__light_mode = (): string => 'Modo claro';

export const ThemeToggle__system_mode = (): string => 'Modo do sistema';

export const ToolCallDraftItem__generating_tool_call = (): string => 'Gerando chamada de ferramenta…';

export const ToolCallGroupItem__used_tools = ({ toolNames, remainingCount }: { toolNames: readonly string[]; remainingCount: number }): string => {
  const displayedNames = toolNames.join(', ');
  return remainingCount > 0 ? `Usou ${displayedNames} e mais ${remainingCount}` : `Usou ${displayedNames}`;
};

export const ToolConfigHierarchySettings__access_global_knowledge = (): string => 'Acessar conhecimento global';

export const ToolConfigHierarchySettings__calculator = (): string => 'Calculadora';
