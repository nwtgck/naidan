export const NotFoundPage__returning_to_home = (): string => "Voltando ao início…";

export const OllamaManagementView__ollama_runtime = (): string => 'Runtime do Ollama';

export const OllamaManagementView__view_and_unload_models_currently_held_in_memory_by_this_ollama_server = (): string => 'Visualize e remova da memória os modelos atualmente mantidos por este servidor Ollama.';

export const OllamaPsView__checking = (): string => 'Verificando…';

export const OllamaPsView__context_length = ({ length }: { length: string }): string => `${length} de contexto`;

export const OllamaPsView__could_not_load_running_models = (): string => 'Não foi possível carregar os modelos em execução.';

export const OllamaPsView__digest = (): string => 'Digest';

export const OllamaPsView__enter_an_ollama_endpoint_url_to_view_running_models = (): string => 'Insira a URL de um endpoint do Ollama para ver os modelos em execução.';

export const OllamaPsView__expires_at = ({ dateTime }: { dateTime: string }): string => `Expira em ${dateTime}`;

export const OllamaPsView__expires_in_minutes = ({ minutes }: { minutes: number }): string => `Expira em ${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`;

export const OllamaPsView__expires_soon = (): string => 'Expira em breve';

export const OllamaPsView__families = (): string => 'Famílias';

export const OllamaPsView__family = (): string => 'Família';

export const OllamaPsView__format = (): string => 'Formato';

export const OllamaPsView__kept_indefinitely = (): string => 'Mantido indefinidamente';

export const OllamaPsView__loaded_count = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'carregado' : 'carregados'}`;

export const OllamaPsView__loaded_models = (): string => 'Modelos carregados';

export const OllamaPsView__loaded_models_remain_available_until_their_keep_alive_period_expires = (): string => 'Os modelos carregados permanecem disponíveis até o período de keep-alive expirar.';

export const OllamaPsView__loading_models = (): string => 'Carregando modelos…';

export const OllamaPsView__memory_size = ({ size }: { size: string }): string => `${size} de memória`;

export const OllamaPsView__model = (): string => 'Modelo';

export const OllamaPsView__model_details = (): string => 'Detalhes do modelo';

export const OllamaPsView__model_details_aria = ({ modelName }: { modelName: string }): string => `Detalhes de ${modelName}`;

export const OllamaPsView__model_unload_requested = ({ modelName }: { modelName: string }): string => `Foi solicitada a remoção de ${modelName} da memória`;

export const OllamaPsView__model_unloaded = ({ modelName }: { modelName: string }): string => `${modelName} removido da memória`;

export const OllamaPsView__models_appear_here_after_ollama_loads_them_for_a_request = (): string => 'Os modelos aparecem aqui depois que o Ollama os carrega para uma solicitação.';

export const OllamaPsView__models_currently_using_system_or_video_memory = (): string => 'Modelos que estão usando memória do sistema ou de vídeo no momento.';

export const OllamaPsView__no_models_are_currently_loaded = (): string => 'Nenhum modelo está carregado no momento.';

export const OllamaPsView__not_checked = (): string => 'Não verificado';

export const OllamaPsView__parent_model = (): string => 'Modelo pai';

export const OllamaPsView__refresh = (): string => 'Atualizar';

export const OllamaPsView__refresh_to_check_this_ollama_server = (): string => 'Atualize para verificar este servidor Ollama.';

export const OllamaPsView__refreshing = (): string => 'Atualizando…';

export const OllamaPsView__running_models = (): string => 'Modelos em execução';

export const OllamaPsView__running_ollama_models = (): string => 'Modelos Ollama em execução';

export const OllamaPsView__try_again = (): string => 'Tentar novamente';

export const OllamaPsView__unavailable = (): string => 'Indisponível';

export const OllamaPsView__unload = (): string => 'Remover da memória';

export const OllamaPsView__unload_requested = (): string => 'Remoção da memória solicitada';

export const OllamaPsView__unload_requested_ollama_may_keep_showing_this_model_until_active_requests_finish_refresh_to_check_again = (): string => 'Remoção da memória solicitada. O Ollama pode continuar mostrando este modelo até as solicitações ativas terminarem; atualize para verificar novamente.';

export const OllamaPsView__unloading = (): string => 'Removendo da memória…';

export const OllamaPsView__vram_size = ({ size }: { size: string }): string => `${size} de VRAM`;

export const OnBoardingModalV2LocalModelInput__could_not_open_local_model_files = (): string => 'Não foi possível abrir os arquivos do modelo.';

export const OnBoardingModalV2LocalModelInput__load_model = (): string => 'Carregar modelo';

export const OnBoardingModalV2ModelSources__download_a_model = (): string => "Baixar um modelo";

export const OnBoardingModalV2ModelSources__download_and_run_models_in_these_naidan_sites = (): string => "Os sites do Naidan abaixo permitem baixar e executar modelos no próprio app.";

export const OnBoardingModalV2ModelSources__download_and_use_in_naidan = (): string => "Baixar e usar no Naidan";

export const OnBoardingModalV2ModelSources__download_from_hugging_face = (): string => "Baixar do Hugging Face";

export const OnBoardingModalV2ModelSources__enter_a_valid_parameter_range = (): string => "Insira um intervalo válido de parâmetros.";

export const OnBoardingModalV2ModelSources__find_models_on_hugging_face = (): string => "Buscar modelos no Hugging Face";

export const OnBoardingModalV2ModelSources__find_models_with_a_parameter_range_on_hugging_face = ({ minimum, maximum }: { minimum: string, maximum: string }): string => `Buscar modelos com ${minimum}–${maximum}B de parâmetros no Hugging Face`;

export const OnBoardingModalV2ModelSources__find_models_with_at_least_billion_parameters_on_hugging_face = ({ count }: { count: string }): string => `Buscar modelos com pelo menos ${count}B de parâmetros no Hugging Face`;

export const OnBoardingModalV2ModelSources__find_models_with_up_to_billion_parameters_on_hugging_face = ({ count }: { count: string }): string => `Buscar modelos com até ${count}B de parâmetros no Hugging Face`;

export const OnBoardingModalV2ModelSources__load_the_downloaded_gguf_files_here = (): string => 'Você pode carregar na área acima os arquivos GGUF baixados fora do Naidan.';

export const OnBoardingModalV2__could_not_open_connection_settings = (): string => "Não foi possível abrir as configurações de conexão. Tente novamente.";

export const OnBoardingModalV2__could_not_open_model_files_view = (): string => "Não foi possível abrir a tela de arquivos de modelo. Tente novamente.";

export const OnBoardingModalV2__download_and_run_in_naidan = (): string => "Baixe e execute modelos no Naidan.";

export const OnBoardingModalV2__model_files = (): string => "Arquivos de modelo";

export const OnBoardingModalV2__model_source = (): string => "Origem do modelo";

export const OnBoardingModalV2__try_a_model = (): string => "Testar um modelo";

export const OnBoardingModalV2__use_downloaded_model_files = (): string => "Use arquivos de modelo já baixados.";

export const OnboardingModal__add_header = (): string => 'Adicionar cabeçalho';

export const OnboardingModal__back = (): string => 'Voltar';

export const OnboardingModal__cancel = (): string => 'Cancelar';

export const OnboardingModal__check_connection = (): string => 'Verificar conexão';

export const OnboardingModal__connecting = (): string => 'Conectando...';

export const OnboardingModal__connection_attempt_cancelled = (): string => 'Tentativa de conexão cancelada.';

export const OnboardingModal__custom_http_headers = (): string => 'Cabeçalhos HTTP personalizados';

export const OnboardingModal__default_model = (): string => 'Modelo padrão';

export const OnboardingModal__do_not_have_a_server = (): string => 'Ainda não tem um servidor?';

export const OnboardingModal__endpoint_configuration = (): string => 'Configuração do endpoint';

export const OnboardingModal__enter_existing_server_url = (): string => '* Se o Ollama ou o llama-server já estiver em execução, basta inserir a URL à esquerda.';

export const OnboardingModal__enter_valid_url = (): string => 'Insira uma URL válida (ex.: localhost:11434)';

export const OnboardingModal__experimental = (): string => 'Experimental';

export const OnboardingModal__failed_to_connect = (): string => 'Falha ao conectar ao endpoint.';

export const OnboardingModal__failed_to_save_settings = (): string => 'Falha ao salvar as configurações.';

export const OnboardingModal__get_started = (): string => 'Começar';

export const OnboardingModal__help_and_guide = (): string => 'Ajuda e guia';

export const OnboardingModal__in_browser_ai = (): string => 'IA no navegador';

export const OnboardingModal__llama_cpp_browser = (): string => "llama.cpp";

export const OnboardingModal__name = (): string => 'Nome';

export const OnboardingModal__ollama = (): string => 'Ollama';

export const OnboardingModal__openai_compatible = (): string => 'Compatível com OpenAI';

export const OnboardingModal__quick_presets = (): string => 'Predefinições rápidas';

export const OnboardingModal__run_models_in_browser = (): string => 'Execute modelos localmente no navegador usando Transformers.js. Nenhum servidor é necessário.';

export const OnboardingModal__select_a_model = (): string => 'Selecionar um modelo';

export const OnboardingModal__settings_can_be_changed_later = (): string => 'Você pode alterar estas configurações mais tarde no menu de configurações.';

export const OnboardingModal__settings_saved_for_local_inference = (): string => 'As configurações serão salvas para inferência local.';

export const OnboardingModal__setup_endpoint = (): string => 'Configurar endpoint';

export const OnboardingModal__setup_endpoint_description = (): string => 'Configure seu endpoint de LM local ou remoto para começar a conversar.';

export const OnboardingModal__successfully_connected = (): string => 'Conectado com sucesso!';

export const OnboardingModal__transformers_js = (): string => 'Transformers.js';

export const OnboardingModal__value = (): string => 'Valor';

export const OpenSourceLicenseFilter__clear_search = (): string => 'Limpar busca';

export const OpenSourceLicenseFilter__filter_by_name = (): string => 'Filtrar por nome…';

export const OpenSourceLicenseFilter__filter_licenses = (): string => 'Filtrar licenças';

export const OpenSourceLicenses__matching_packages = ({ count, total }: { count: number; total: number }): string => `${count} de ${total} pacotes`;

export const OpenSourceLicenses__no_matching_packages = (): string => 'Nenhum pacote correspondente.';

export const PWAManager__app_ready_to_work_offline = (): string => 'App pronto para funcionar offline';

export const PWAManager__reopen_to_use_offline = (): string => "Os arquivos para uso off-line estão prontos. Abra o app novamente para usá-lo off-line.";

export const PWAUpdateNotification__applying_update = (): string => 'Aplicando atualização…';

export const PWAUpdateNotification__preparing_update = (): string => 'Atualização encontrada — preparando…';

export const PWAUpdateNotification__reload_to_update = (): string => 'Recarregar todas as abas do Naidan para atualizar';

export const PWAUpdateNotification__temporary_online_update = (): string => "Mudar agora pela rede. O uso offline pode ficar temporariamente indisponível.";

export const PromptApiPreparationProgress__downloading_browser_provided_model = (): string => 'Baixando modelo fornecido pelo navegador…';

export const PromptApiPreparationProgress__downloading_browser_provided_model_progress = ({ progress }: { progress: number }): string => (
  `Baixando modelo fornecido pelo navegador: ${progress}%`
);

export const PromptApiPreparationProgress__preparing_browser_provided_model = (): string => 'Preparando modelo fornecido pelo navegador…';

export const PromptApiStatus__browser_provided_language_models_are_not_available_in_this_browser = (): string => 'Modelos de linguagem fornecidos pelo navegador não estão disponíveis neste navegador.';

export const PromptApiStatus__browser_provided_model_is_not_available_on_this_device = (): string => 'O modelo fornecido pelo navegador não está disponível neste dispositivo no momento.';

export const PromptApiStatus__browser_provided_model_is_ready = (): string => 'O modelo fornecido pelo navegador está pronto.';

export const PromptApiStatus__browser_reported_model_unavailable = (): string => 'Seu navegador oferece suporte à API LanguageModel, mas não consegue fornecer um modelo de linguagem no momento. O navegador não informa o motivo exato.';

export const PromptApiStatus__browser_returned_an_error_while_checking_availability = (): string => 'O navegador retornou um erro ao verificar se o modelo pode ser usado.';

export const PromptApiStatus__browser_returned_an_error_while_preparing_model = (): string => 'O navegador retornou um erro ao baixar ou preparar o modelo.';

export const PromptApiStatus__checking_browser_provided_language_model_availability = (): string => 'Verificando a disponibilidade do modelo de linguagem fornecido pelo navegador…';

export const PromptApiStatus__chrome_148_or_later_desktop = (): string => 'Google Chrome 148 ou posterior (desktop)';

export const PromptApiStatus__chrome_gpu_with_4_gb_vram_or_less = (): string => 'Uma GPU com 4 GB de VRAM ou menos.';

export const PromptApiStatus__common_reasons_include = (): string => 'Motivos comuns incluem:';

export const PromptApiStatus__could_not_check_browser_provided_model_availability = (): string => 'Não foi possível verificar a disponibilidade do modelo fornecido pelo navegador.';

export const PromptApiStatus__edge_canary_or_dev_138_or_later_with_prompt_api_flag = (): string => 'Microsoft Edge Canary ou Dev 138.0.3309.2 ou posterior, com a opção Prompt API ativada';

export const PromptApiStatus__edge_gpu_with_less_than_5_5_gb_vram_for_phi_4_mini = (): string => 'Uma GPU com menos de 5,5 GB de VRAM ao usar o modelo padrão Phi-4-mini.';

export const PromptApiStatus__if_unavailable_in_a_supported_browser = (): string => 'Se estiver indisponível em um navegador compatível';

export const PromptApiStatus__language_model_api_was_not_detected = (): string => 'A API LanguageModel não foi detectada neste navegador.';

export const PromptApiStatus__less_than_16_gb_ram_or_fewer_than_4_cpu_cores_for_cpu_inference = (): string => 'Menos de 16 GB de RAM ou menos de 4 núcleos de CPU ao usar inferência por CPU.';

export const PromptApiStatus__less_than_required_free_space_on_browser_profile_volume = ({ browser, gigabytes }: { browser: string; gigabytes: number }): string => (
  `Menos de ${gigabytes} GB de espaço livre no volume que contém o perfil do ${browser}.`
);

export const PromptApiStatus__metered_or_unavailable_network_during_initial_download = (): string => 'Uma conexão de rede limitada por franquia de dados ou indisponível durante o download inicial.';

export const PromptApiStatus__model_download_may_require_an_unmetered_network = (): string => 'Talvez não seja possível baixar o modelo na conexão de rede atual.';

export const PromptApiStatus__model_download_may_require_more_free_space = (): string => 'Talvez não haja espaço de armazenamento livre suficiente para baixar e manter o modelo.';

export const PromptApiStatus__model_preparation_failed = (): string => 'Falha ao preparar o modelo fornecido pelo navegador.';

export const PromptApiStatus__operating_system_or_hardware_requirements_may_not_be_met = (): string => 'Os requisitos de sistema operacional ou hardware podem não ser atendidos.';

export const PromptApiStatus__prepare_browser_provided_model = (): string => 'Preparar modelo fornecido pelo navegador';

export const PromptApiStatus__prompt_api_may_be_disabled_by_browser_settings_flags_or_policy = (): string => 'A Prompt API pode estar desativada pelas configurações do navegador, opções experimentais ou política da organização.';

export const PromptApiStatus__required_edge_experimental_flags_are_not_enabled = (): string => 'As opções experimentais necessárias do Edge não estão ativadas.';

export const PromptApiStatus__supported_browsers = (): string => 'Os seguintes navegadores são compatíveis.';

export const PromptApiStatus__supported_browsers_and_requirements = (): string => 'Navegadores compatíveis e requisitos';

export const PromptApiStatus__technical_details = (): string => 'Detalhes técnicos';

export const PromptApiStatus__try_again = (): string => 'Tentar novamente';

export const PromptApiStatus__unsupported_operating_system_or_device = (): string => 'Um sistema operacional ou dispositivo não compatível.';

export const PromptApiStatus__unsupported_operating_system_or_device_performance_class = (): string => 'Um sistema operacional ou classe de desempenho do dispositivo não compatível.';

export const ProviderProfilePreview__configuration_preview = (): string => 'Prévia da configuração';

export const ProviderProfilePreview__endpoint_url = (): string => 'URL do endpoint';

export const ProviderProfilePreview__headers = (): string => 'Cabeçalhos';

export const ProviderProfilePreview__lm_params = (): string => 'Parâmetros do LM';

export const ProviderProfilePreview__none = (): string => 'Nenhum';

export const ProviderProfilePreview__provider_and_model = (): string => 'Provedor e modelo';

export const ProviderProfilePreview__system_prompt = (): string => 'Prompt de sistema';

export const ProviderProfilesTab__delete_profile = (): string => 'Excluir perfil';

export const ProviderProfilesTab__go_to_connection_to_create_one = (): string => 'Vá para Conexão para criar um';

export const ProviderProfilesTab__no_default_model = (): string => 'Nenhum modelo padrão';

export const ProviderProfilesTab__no_profiles_saved_yet = (): string => 'Nenhum perfil salvo ainda.';

export const ProviderProfilesTab__profile_was_deleted = ({ profileName }: { profileName: string }): string => (
  `Perfil "${profileName}" excluído`
);

export const ProviderProfilesTab__provider_profiles = (): string => 'Perfis de provedores';

export const ProviderProfilesTab__rename_profile = (): string => 'Renomear perfil';

export const ProviderProfilesTab__save_and_switch_provider_configurations = (): string => 'Salve e alterne facilmente entre diferentes configurações de provedores de IA.';

export const ProviderProfilesTab__title_model = ({ modelId }: { modelId: string }): string => (
  `Título: ${modelId}`
);

export const ProviderProfilesTab__undo = (): string => 'Desfazer';

export const ReasoningSettings__default = (): string => 'Padrão';

export const ReasoningSettings__effort_levels_may_be_ignored_by_some_models = (): string => '* Os níveis de esforço podem ser ignorados por alguns modelos.';

export const ReasoningSettings__high = (): string => 'Alto';

export const ReasoningSettings__low = (): string => 'Baixo';

export const ReasoningSettings__med = (): string => 'Méd.';

export const ReasoningSettings__medium = (): string => 'Médio';

export const ReasoningSettings__off = (): string => 'Desativado';

export const ReasoningSettings__think = (): string => 'Pensar';

export const RecentChatsModal__filter = (): string => 'Filtrar';

export const RecentChatsModal__filter_recent_chats = (): string => 'Filtrar conversas recentes...';

export const RecentChatsModal__navigate = (): string => 'NAVEGAR';

export const RecentChatsModal__no_chats_match_filter = (): string => 'Nenhuma conversa corresponde ao filtro.';

export const RecentChatsModal__no_recent_chats = (): string => 'Nenhuma conversa recente.';

export const RecentChatsModal__off = (): string => 'desativado';

export const RecentChatsModal__on = (): string => 'ativado';

export const RecentChatsModal__peek = (): string => 'Visualização rápida';

export const RecentChatsModal__preview = (): string => 'PRÉVIA';

export const RecentChatsModal__select = (): string => 'SELECIONAR';

export const RecipeExportModal__aa = (): string => 'Aa';

export const RecipeExportModal__add_rule = (): string => 'Adicionar regra';

export const RecipeExportModal__append = (): string => 'Adicionar ao final';

export const RecipeExportModal__clear = (): string => 'Limpar';

export const RecipeExportModal__copied_to_clipboard = (): string => 'Copiado para a área de transferência!';

export const RecipeExportModal__copy_recipe_json = (): string => 'Copiar JSON da receita';

export const RecipeExportModal__description = (): string => 'Descrição';

export const RecipeExportModal__include_custom_instructions_in_the_recipe = (): string => 'Incluir instruções personalizadas na receita...';

export const RecipeExportModal__invalid_regular_expression = (): string => 'Expressão regular inválida';

export const RecipeExportModal__live_recipe_preview = (): string => 'Prévia da receita em tempo real';

export const RecipeExportModal__model_matching_rules_regex = (): string => 'Regras de correspondência de modelo (Regex)';

export const RecipeExportModal__no_matching_rules_recipe_will_use_the_default_model = (): string => 'Nenhuma regra de correspondência. A receita usará o modelo padrão.';

export const RecipeExportModal__override = (): string => 'Sobrescrever';

export const RecipeExportModal__parent_prompt_cleared = (): string => 'Prompt superior limpo';

export const RecipeExportModal__recipe_editor = (): string => 'Editor de receita';

export const RecipeExportModal__recipe_name = (): string => 'Nome da receita';

export const RecipeExportModal__recipe_system_prompt = (): string => 'Prompt de sistema da receita';

export const RecipeExportModal__regex = (): string => 'Regex';

export const RecipeExportModal__temperature_top_p_and_other_lm_parameters_are_automatically_included_from_your_current_group_overrides = (): string => 'Temperatura, Top-P e outros parâmetros do LM são incluídos automaticamente a partir das sobrescritas atuais do grupo.';

export const RecipeExportModal__this_recipe_will_explicitly_clear_any_inherited_system_instructions = (): string => 'Esta receita limpará explicitamente todas as instruções de sistema herdadas.';

export const RecipeExportModal__toggle_case_sensitivity = (): string => 'Alternar diferenciação entre maiúsculas e minúsculas';

export const RecipeExportModal__what_makes_this_recipe_special = (): string => 'O que torna esta receita especial?';

export const RecipeImportTab__chat_group_name = (): string => 'Nome do grupo de conversas';

export const RecipeImportTab__detected_recipes = ({ recipeCount }: { recipeCount: number }): string => (
  `Receitas detectadas (${recipeCount})`
);

export const RecipeImportTab__import_chat_group_recipes = (): string => 'Importe do JSON configurações predefinidas de grupos de conversas (prompts, parâmetros e regras de modelo).';

export const RecipeImportTab__import_selected = (): string => 'Importar selecionados';

export const RecipeImportTab__model_selection = (): string => 'Seleção de modelo';
