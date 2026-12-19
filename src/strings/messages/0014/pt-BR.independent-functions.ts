export const ToolConfigHierarchySettings__choices = (): string => 'Opções';

export const ToolConfigHierarchySettings__choose_from_model_provided_options = (): string => 'Escolher entre as opções fornecidas pelo modelo';

export const ToolConfigHierarchySettings__off = (): string => 'DESATIVADO';

export const ToolConfigHierarchySettings__on = (): string => 'ATIVADO';

export const ToolConfigHierarchySettings__reset_to_defaults = (): string => 'Redefinir para os padrões';

export const ToolConfigHierarchySettings__shell = (): string => 'Shell';

export const ToolConfigHierarchySettings__shell_in_browser = (): string => 'Shell no navegador';

export const ToolConfigHierarchySettings__shell_settings = (): string => 'Configurações do shell';

export const ToolConfigHierarchySettings__solve_math_expressions = (): string => 'Resolver expressões matemáticas';

export const ToolConfigHierarchySettings__tool_config_persistence_is_disabled_saved_settings_remain_active_but_changes_cannot_be_saved_here = (): string => 'A persistência da configuração de ferramentas está desativada. As configurações salvas continuam ativas, mas as alterações não podem ser salvas aqui.';

export const ToolConfigHierarchySettings__turn_off_tool = ({ toolName }: { toolName: string }): string => (
  `Desativar ${toolName}`
);

export const ToolConfigHierarchySettings__turn_on_tool = ({ toolName }: { toolName: string }): string => (
  `Ativar ${toolName}`
);

export const ToolConfigHierarchySettings__use_global = (): string => 'Usar global';

export const ToolConfigHierarchySettings__use_group = (): string => 'Usar grupo';

export const ToolConfigHierarchySettings__wikipedia = (): string => 'Wikipédia';

export const TransformersJsLoadingIndicator__downloading_model = ({ modelName }: { modelName: string }): string => `Baixando ${modelName}...`;

export const TransformersJsLoadingIndicator__downloading_model_weights_from_hugging_face_this_only_happens_once_per_model = (): string => 'Baixando os pesos do modelo do Hugging Face. Isso acontece apenas uma vez por modelo.';

export const TransformersJsLoadingIndicator__initializing_model = ({ modelName }: { modelName: string }): string => `Inicializando ${modelName}...`;

export const TransformersJsLoadingIndicator__loading_model_progress = ({ progress }: { progress: number }): string => `(${progress}%) Carregando modelo...`;

export const TransformersJsLoadingIndicator__loading_model_weights_into_browser_memory_for_local_inference = (): string => 'Carregando os pesos do modelo na memória do navegador para inferência local.';

export const TransformersJsLoadingIndicator__model = (): string => 'modelo';

export const TransformersJsLoadingIndicator__on_device_execution = (): string => 'Execução no dispositivo';

export const TransformersJsLoadingIndicator__transformers_js_error = (): string => 'Erro do Transformers.js';

export const TransformersJsManager__about_time_remaining = ({ seconds }: { seconds: number }): string => {
  if (seconds >= 3600) {
    return `Cerca de ${Math.ceil(seconds / 3600)} h restantes`;
  }
  if (seconds >= 60) {
    return `Cerca de ${Math.ceil(seconds / 60)} min restantes`;
  }
  return `Cerca de ${Math.max(5, Math.ceil(seconds / 5) * 5)} s restantes`;
};

export const TransformersJsManager__active = (): string => 'Ativo';

export const TransformersJsManager__active_model = ({ modelId }: { modelId: string }): string => `Modelo ativo: ${modelId}`;

export const TransformersJsManager__add_new_models = (): string => 'Adicionar novos modelos';

export const TransformersJsManager__ai_engine_worker_restarted_successfully = (): string => 'O worker do mecanismo de IA foi reiniciado com sucesso.';

export const TransformersJsManager__asset_details = (): string => 'Detalhes do recurso';

export const TransformersJsManager__browsers_often_disable_the = (): string => 'Os navegadores costumam desativar a';

export const TransformersJsManager__cache_api = (): string => 'Cache API';

export const TransformersJsManager__cached = (): string => "Em cache";

export const TransformersJsManager__candidate_number = ({ number, count }: { number: number; count: number }): string => `Candidato ${number} de ${count}`;

export const TransformersJsManager__checking_cache = (): string => "Verificando cache";

export const TransformersJsManager__checking_required_files = (): string => "Verificando arquivos necessários";

export const TransformersJsManager__checking_runtime = (): string => "Verificando a usabilidade do modelo";

export const TransformersJsManager__close_error_details = (): string => "Fechar detalhes do erro";

export const TransformersJsManager__complete = (): string => "Concluído";

export const TransformersJsManager__could_not_determine_a_valid_model_name_from_folder_structure = (): string => 'Não foi possível determinar um nome de modelo válido pela estrutura da pasta.';

export const TransformersJsManager__current_candidate_download_time_remaining = ({ seconds }: { seconds: number }): string => {
  if (seconds >= 3600) {
    return `Download do candidato atual: cerca de ${Math.ceil(seconds / 3600)} h restantes`;
  }
  if (seconds >= 60) {
    return `Download do candidato atual: cerca de ${Math.ceil(seconds / 60)} min restantes`;
  }
  return `Download do candidato atual: cerca de ${Math.max(5, Math.ceil(seconds / 5) * 5)} s restantes`;
};

export const TransformersJsManager__current_candidate_preparation_includes_cached_files = (): string => "Progresso de preparação do candidato atual, incluindo a reutilização de arquivos já baixados.";

export const TransformersJsManager__current_candidate_received_and_cached_bytes = ({ received, cached }: { received: string; cached: string }): string => `Candidato atual — Recebido: ${received}; Em cache: ${cached}`;

export const TransformersJsManager__delete = (): string => 'Excluir';

export const TransformersJsManager__delete_downloaded_model = (): string => 'Excluir modelo baixado';

export const TransformersJsManager__delete_failed = ({ errorMessage }: { errorMessage: string }): string => `Falha ao excluir: ${errorMessage}`;

export const TransformersJsManager__delete_model = (): string => 'Excluir modelo';

export const TransformersJsManager__delete_model_warning = ({ modelId }: { modelId: string }): string => `Tem certeza de que deseja excluir “${modelId}”? Isso removerá todos os arquivos associados do armazenamento local do navegador.`;

export const TransformersJsManager__deleted_model = ({ modelId }: { modelId: string }): string => `Modelo excluído: ${modelId}`;

export const TransformersJsManager__download_complete = (): string => "Download concluído";

export const TransformersJsManager__download_failed = (): string => 'Falha no download';

export const TransformersJsManager__download_failed_check_details_in_the_section_below = (): string => 'O download falhou. Verifique os detalhes na seção abaixo.';

export const TransformersJsManager__download_from_hugging_face = (): string => 'Baixar do Hugging Face';

export const TransformersJsManager__download_model = (): string => 'Baixar modelo';

export const TransformersJsManager__downloaded_models = (): string => 'Modelos baixados';

export const TransformersJsManager__downloading_and_compiling = ({ progress }: { progress: number }): string => `Baixando e compilando... ${progress}%`;

export const TransformersJsManager__engine_control = (): string => 'Controle do mecanismo';

export const TransformersJsManager__engine_idle = (): string => 'Mecanismo ocioso';

export const TransformersJsManager__engine_ready = (): string => 'Mecanismo pronto';

export const TransformersJsManager__engine_unloaded_and_resources_released = (): string => 'Mecanismo removido da memória e recursos liberados.';

export const TransformersJsManager__enter_hugging_face_model_id_e_g_onnx_community_phi_4 = (): string => 'Digite o ID do modelo no Hugging Face (ex.: onnx-community/phi-4)';

export const TransformersJsManager__error = (): string => 'Erro';

export const TransformersJsManager__estimating_download_time = (): string => "Estimando o tempo restante de download…";

export const TransformersJsManager__files_complete = ({ completed, total }: { completed: number; total: number }): string => `${completed} de ${total} arquivos concluídos`;

export const TransformersJsManager__filter_downloaded_models = (): string => 'Filtrar modelos baixados...';

export const TransformersJsManager__find_more_models = (): string => 'Encontrar mais modelos';

export const TransformersJsManager__for_local_file_urls_to_avoid_downloading_models_on_every_reload_use_a_local_web_server_or_the_hosted_version = (): string => 'para URLs de arquivos locais. Para evitar baixar os modelos a cada recarregamento, use um servidor web local ou a versão Hosted.';

export const TransformersJsManager__get_hosted_version_github = (): string => 'Obter versão Hosted (GitHub)';

export const TransformersJsManager__hard_restart_ai_worker_engine = (): string => 'Reiniciar à força o mecanismo do worker de IA';

export const TransformersJsManager__import_failed = ({ errorMessage }: { errorMessage: string }): string => `Falha ao importar: ${errorMessage}`;

export const TransformersJsManager__import_from_local_files = (): string => 'Importar de arquivos locais';

export const TransformersJsManager__importing_local_model = ({ progress }: { progress: number }): string => `Importando modelo local... ${progress}%`;

export const TransformersJsManager__in_browser_ai_transformers_js_is_not_available_because_the_browser_does_not_support_or_allow_access_to = (): string => 'A IA no navegador (Transformers.js) não está disponível porque o navegador não oferece suporte nem permite acesso a';

export const TransformersJsManager__in_browser_ai_transformers_js_is_not_available_in_the_standalone_build_due_to_browser_restrictions_on_web_workers_and_webassembly_when_running_from_a_local_file = (): string => 'A IA no navegador (Transformers.js) não está disponível na versão Standalone devido às restrições do navegador a Web Workers e WebAssembly ao executar a partir de um arquivo local.';

export const TransformersJsManager__incomplete = (): string => 'Incompleto';

export const TransformersJsManager__initializing_engine = (): string => 'Inicializando mecanismo...';

export const TransformersJsManager__investigate = (): string => 'Investigar';

export const TransformersJsManager__load = (): string => 'Carregar';

export const TransformersJsManager__load_a_model_from_the_list_below_to_start_in_browser_inference = (): string => 'Carregue um modelo da lista abaixo para iniciar a inferência no navegador.';

export const TransformersJsManager__loading_from_local_storage = ({ progress }: { progress: number }): string => `Carregando do armazenamento local... ${progress > 0 ? `${progress}%` : ''}`;

export const TransformersJsManager__local_cache = (): string => 'Cache local';

export const TransformersJsManager__model_is_already_downloaded = (): string => 'O modelo já foi baixado.';

export const TransformersJsManager__models_are_cached_locally_in_the_browser_opfs_for_offline_use = (): string => 'Os modelos são armazenados em cache localmente no navegador (OPFS) para uso offline.';

export const TransformersJsManager__no_models_downloaded_yet = (): string => 'Nenhum modelo foi baixado ainda.';

export const TransformersJsManager__no_models_match_your_filter = (): string => 'Nenhum modelo corresponde ao filtro.';

export const TransformersJsManager__note = (): string => 'Observação:';

export const TransformersJsManager__origin_private_file_system_opfs = (): string => 'Origin Private File System (OPFS)';

export const TransformersJsManager__overall_progress = (): string => 'Progresso geral';

export const TransformersJsManager__preparing_metadata = (): string => "Preparando metadados";

export const TransformersJsManager__preset_model_paths = (): string => 'Caminhos de modelos predefinidos';

export const TransformersJsManager__queued = (): string => "Na fila";

export const TransformersJsManager__recalculated_after_download_restart = (): string => "Progresso recalculado após reiniciar o download de um arquivo.";

export const TransformersJsManager__recalculated_after_size_update = (): string => "Progresso recalculado após a atualização dos tamanhos dos arquivos.";

export const TransformersJsManager__recalculating_download_time = (): string => "Recalculando o tempo restante de download…";

export const TransformersJsManager__received_and_reused_bytes = ({ received, reused }: { received: string; reused: string }): string => `Recebidos: ${received}; Downloads reutilizados: ${reused}`;

export const TransformersJsManager__refresh = (): string => 'Atualizar';

export const TransformersJsManager__resolving_revision = (): string => "Resolvendo revisão";

export const TransformersJsManager__restart = (): string => 'Reiniciar';

export const TransformersJsManager__restart_ai_engine = (): string => 'Reiniciar mecanismo de IA';

export const TransformersJsManager__resume = (): string => 'Retomar';

export const TransformersJsManager__retrying_with_another_candidate = (): string => "Tentando novamente com outro candidato";

export const TransformersJsManager__reusing_downloaded_file = (): string => "Reutilizando arquivo baixado";

export const TransformersJsManager__saving = (): string => "Salvando";

export const TransformersJsManager__saving_and_checks_not_included = (): string => "Não inclui o tempo para salvar e verificar se o modelo pode ser usado.";

export const TransformersJsManager__select_a_folder_containing_onnx_model_files_to_import_it_into_the_browsers_storage = (): string => `Selecione uma pasta com arquivos de modelo ONNX para importá-la para o armazenamento do navegador.`;

export const TransformersJsManager__select_model_folder = (): string => 'Selecionar pasta do modelo';

export const TransformersJsManager__successfully_downloaded_model = ({ modelId }: { modelId: string }): string => `Baixado com sucesso: ${modelId}`;

export const TransformersJsManager__successfully_imported_model = ({ modelId }: { modelId: string }): string => `Modelo importado com sucesso: ${modelId}`;

export const TransformersJsManager__this_will_terminate_the_current_background_worker_and_start_a_fresh_one_use_this_if_the_engine_becomes_unresponsive_or_shows_fatal_errors = (): string => 'Isso encerrará o worker atual em segundo plano e iniciará um novo. Use esta opção se o mecanismo parar de responder ou apresentar erros fatais.';

export const TransformersJsManager__total_size_unknown = (): string => "Tamanho total desconhecido";

export const TransformersJsManager__transferring = (): string => "Baixando";

export const TransformersJsManager__unknown = (): string => 'Desconhecido';

export const TransformersJsManager__unload_model_and_release_resources = (): string => 'Remover modelo da memória e liberar recursos';

export const TransformersJsManager__use_custom_id = ({ modelId }: { modelId: string }): string => `Usar ID personalizado: “${modelId}”`;

export const TransformersJsManager__which_is_required_for_storing_model_files_this_often_happens_in_private_browsing_modes_or_insecure_contexts = (): string => ', necessário para armazenar arquivos de modelo. Isso costuma ocorrer em modos de navegação privada ou contextos inseguros.';

export const TransformersJsManager__writing_model_files_to_browser_local_storage_opfs = (): string => 'Gravando arquivos de modelo no armazenamento local do navegador (OPFS)...';

export const TransformersJsUpsell__add_manage_models = (): string => 'Adicionar / Gerenciar modelos';

export const TransformersJsUpsell__local_browser_models = (): string => 'Modelos locais do navegador';

export const TransformersJsUpsell__need_more_models_you_can_download_and_manage_local_llms_to_run_directly_in_your_browser = (): string => 'Precisa de mais modelos? Você pode baixar e gerenciar LLMs locais para executá-los diretamente no navegador.';

export const UnselectedChatPane__select_or_create_a_chat_to_start = (): string => 'Selecione ou crie um chat para começar';

export const VolumeCopyProgress__copy_paused_name = ({ name }: { name: string }): string => `Cópia pausada: “${name}”`;

export const VolumeCopyProgress__copying_name_to_browser = ({ name }: { name: string }): string => `Copiando “${name}” para o armazenamento do navegador`;

export const VolumeCopyProgress__could_not_copy_name = ({ name }: { name: string }): string => `Não foi possível copiar “${name}”`;

export const VolumeCopyProgress__current_file_finishes_before_pausing = (): string => "O arquivo que está sendo copiado será concluído antes da pausa.";

export const VolumeCopyProgress__pause = (): string => "Pausar";

export const VolumeCopyProgress__resume = (): string => "Retomar";

export const VolumeCopyProgress__retry = (): string => "Tentar novamente";

export const VolumeCopyProgress__use_now_copy_is_not_finished = (): string => "Você já pode usar esta pasta. A cópia para o armazenamento do navegador ainda não terminou.";

export const WelcomeScreen__all_conversations_are_stored_locally = (): string => 'Todas as conversas são armazenadas localmente.';

export const WelcomeScreen__brainstorm = (): string => 'Brainstorming';

export const WelcomeScreen__code_help = (): string => 'Ajuda com código';

export const WelcomeScreen__conversations_are_stored_in_memory = (): string => 'As conversas são armazenadas na memória.';

export const WelcomeScreen__data_is_cleared_on_reload = (): string => 'Os dados são apagados ao recarregar.';

export const WelcomeScreen__explain_vue_composition_api = (): string => 'Explique como usar a Composition API do Vue 3 com TypeScript e forneça um pequeno exemplo.';

export const WelcomeScreen__home_automation_project_ideas = (): string => 'Dê 5 ideias criativas de projetos para um fim de semana envolvendo automação residencial.';

export const WelcomeScreen__summarize = (): string => 'Resumir';

export const WelcomeScreen__summarize_local_lm_architectures = (): string => 'Resuma as principais diferenças entre várias arquiteturas de LM locais.';

export const WelcomeScreen__write_a_story = (): string => 'Escrever uma história';

export const WelcomeScreen__write_a_time_travel_detective_story = (): string => 'Escreva uma história curta sobre um detetive que viaja no tempo em uma cidade cyberpunk.';

export const WelcomeScreen__your_data_stays_on_your_device = (): string => 'Seus dados permanecem no seu dispositivo.';

export const WeshToolSettings__shell = (): string => 'Shell';

export const WeshToolSettings__shell_in_browser = (): string => 'Shell no navegador';

export const WeshToolSettings__shell_settings = (): string => 'Configurações do shell';

export const advancedTextEditor__aa = (): string => 'Aa';

export const advancedTextEditor__cancel_esc = (): string => 'Cancelar (Esc)';

export const advancedTextEditor__chars = (): string => 'Caracteres';

export const advancedTextEditor__clear_all = (): string => 'Limpar tudo';

export const advancedTextEditor__close_editor_esc = (): string => 'Fechar editor (Esc)';

export const advancedTextEditor__confirm_enter = (): string => 'Confirmar (Enter)';

export const advancedTextEditor__copy_all = (): string => 'Copiar tudo';

export const advancedTextEditor__enter = (): string => 'Enter';

export const advancedTextEditor__enter_to_find_next = (): string => 'Enter para localizar o próximo';

export const advancedTextEditor__esc = (): string => 'Esc';

export const advancedTextEditor__find_and_replace_with_shortcut = ({ shortcut }: { shortcut: string }): string => `Localizar e substituir (${shortcut})`;

export const advancedTextEditor__instance_count = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'ocorrência' : 'ocorrências'}`;

export const advancedTextEditor__lines = (): string => 'Linhas';

export const advancedTextEditor__match_case = (): string => 'Diferenciar maiúsculas de minúsculas';

export const advancedTextEditor__multi_edit_mode = (): string => 'Modo de edição múltipla';

export const advancedTextEditor__multi_edit_occurrence_with_shortcut = ({ shortcut }: { shortcut: string }): string => `Editar ocorrência em vários pontos (${shortcut})`;

export const advancedTextEditor__redo_with_shortcut = ({ shortcut }: { shortcut: string }): string => `Refazer (${shortcut})`;

export const advancedTextEditor__renaming_text = ({ text }: { text: string }): string => `Renomeando: “${text}”`;

export const advancedTextEditor__replace = (): string => 'Substituir';

export const advancedTextEditor__replace_all = (): string => 'Substituir tudo';

export const advancedTextEditor__replace_with = (): string => 'Substituir por...';

export const advancedTextEditor__search = (): string => 'Pesquisar...';

export const advancedTextEditor__selection = (): string => 'Seleção:';

export const advancedTextEditor__steps = (): string => 'Etapas';

export const advancedTextEditor__switch_to_advanced_editor = (): string => 'Alternar para o editor avançado';

export const advancedTextEditor__switch_to_normal_textarea = (): string => 'Alternar para a área de texto normal';

export const advancedTextEditor__to_apply = (): string => 'para aplicar,';

export const advancedTextEditor__to_cancel = (): string => 'para cancelar.';

export const advancedTextEditor__toggle_stats = (): string => 'Alternar estatísticas';

export const advancedTextEditor__toggle_word_wrap = (): string => 'Alternar quebra de linha';

export const advancedTextEditor__type_to_rename_all = (): string => 'Digite para renomear tudo.';

export const advancedTextEditor__type_to_replace_all = (): string => 'Digite para substituir tudo...';

export const advancedTextEditor__undo_with_shortcut = ({ shortcut }: { shortcut: string }): string => `Desfazer (${shortcut})`;

export const advancedTextEditor__updating = (): string => 'Atualizando...';

export const advancedTextEditor__use_regex = (): string => 'Usar regex';

export const advancedTextEditor__words = (): string => 'Palavras';

export const audioGeneration__add_reference_files = (): string => "Add audio files";

export const audioGeneration__advanced_model_selection = (): string => "Seleção avançada de modelos";

export const audioGeneration__advanced_settings = (): string => "Generation settings";

export const audioGeneration__all_models_help = (): string => "Use quando os metadados estiverem ausentes, forem desconhecidos ou não puderem ser lidos. Modelos não detectados continuam selecionáveis; a geração ainda os verifica e pode informar que não são compatíveis.";

export const audioGeneration__audio_generation = (): string => "Audio generation";

export const audioGeneration__audio_model = (): string => "Audio model";

export const audioGeneration__audio_processor = (): string => "Audio companion processor";

export const audioGeneration__automatic_profile = (): string => "Automático";

export const audioGeneration__backbone_temperature = (): string => "Backbone temperature";

export const audioGeneration__backbone_top_k = (): string => "Backbone top K";

export const audioGeneration__backbone_top_p = (): string => "Backbone top P";

export const audioGeneration__cancel_and_discard = (): string => "Cancel and discard";

export const audioGeneration__capture_preview = (): string => "Get audio so far";

export const audioGeneration__captured_steps = (): string => "Completed steps in this audio";

export const audioGeneration__check_parameters = (): string => "Check the model, text, reference file and numeric limits.";

export const audioGeneration__checking_local_model_metadata = (): string => "Verificando os metadados dos modelos locais…";

export const audioGeneration__choose_model = (): string => "Choose an imported model";

export const audioGeneration__clear_reference = (): string => "Clear reference";

export const audioGeneration__context_full = (): string => "The prompt needs more context. Shorten the text/reference or increase the context size.";

export const audioGeneration__context_help = (): string => "Este é o tamanho de contexto solicitado. A alocação é limitada pelo contexto de treinamento do modelo e pode ser reduzida se faltar memória. Um contexto maior usa mais memória e não acelera a geração. É independente do limite de etapas de áudio.";

export const audioGeneration__context_tokens = (): string => "Context tokens";

export const audioGeneration__copy_failed_select_text = (): string => "Não foi possível copiar automaticamente. Selecione o texto e copie manualmente.";
