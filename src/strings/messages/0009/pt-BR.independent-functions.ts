export const LlamaCppBrowserErrorDetails__error_details = (): string => "Detalhes do erro";

export const LlamaCppBrowserFirefoxWebGpuWarning__firefox_webgpu_can_slow_model_execution = (): string => (
  'Um problema conhecido na implementação do WebGPU no Firefox pode tornar a execução do modelo muito mais lenta.'
);

export const LlamaCppBrowserFirefoxWebGpuWarning__gpu_completion_timer_polling = (): string => (
  'Acompanha atrasos nas notificações de conclusão da GPU causados por consultas periódicas.'
);

export const LlamaCppBrowserFirefoxWebGpuWarning__gpu_readback_latency_report = (): string => (
  'Relatório de reprodução da leitura lenta de dados da GPU com mapAsync().'
);

export const LlamaCppBrowserFirefoxWebGpuWarning__mozilla_bug_reports_in_english = (): string => 'Relatórios de erros da Mozilla (em inglês)';

export const LlamaCppBrowserFirefoxWebGpuWarning__recommend_chromium_for_faster_performance = (): string => (
  'Para uma execução mais rápida, recomendamos um navegador baseado no Chromium, como Chrome, Edge ou Brave.'
);

export const LlamaCppBrowserFirefoxWebGpuWarning__technical_details = (): string => 'Detalhes técnicos';

export const LlamaCppBrowserHuggingFaceManager__about_hours_and_minutes_remaining = ({ hours, minutes }: { hours: number, minutes: number }): string => `Restam cerca de ${hours} h ${minutes} min`;

export const LlamaCppBrowserHuggingFaceManager__about_hours_remaining = ({ hours }: { hours: number }): string => `Restam cerca de ${hours} h`;

export const LlamaCppBrowserHuggingFaceManager__about_minutes_remaining = ({ minutes }: { minutes: number }): string => `Restam cerca de ${minutes} min`;

export const LlamaCppBrowserHuggingFaceManager__about_seconds_remaining = ({ seconds }: { seconds: number }): string => `Restam cerca de ${seconds} segundos`;

export const LlamaCppBrowserHuggingFaceManager__another_download_already_exists = (): string => "Já existe outro download para este repositório. Cancele e exclua esse download antes de iniciar este.";

export const LlamaCppBrowserHuggingFaceManager__cancel_and_delete = (): string => "Cancelar e excluir";

export const LlamaCppBrowserHuggingFaceManager__check_model = (): string => "Verificar modelo";

export const LlamaCppBrowserHuggingFaceManager__checking_model = (): string => "Verificando modelo";

export const LlamaCppBrowserHuggingFaceManager__choose_between_variants_in_download_details = (): string => "Há várias variantes disponíveis. Escolha uma nos detalhes do download.";

export const LlamaCppBrowserHuggingFaceManager__choose_companion_file = (): string => "Escolher um arquivo complementar";

export const LlamaCppBrowserHuggingFaceManager__choose_model_files = (): string => "Escolher arquivos do modelo";

export const LlamaCppBrowserHuggingFaceManager__companion_file = (): string => "Arquivo complementar";

export const LlamaCppBrowserHuggingFaceManager__copy_failed = (): string => "Não foi possível copiar. Selecione a URL para copiá-la manualmente.";

export const LlamaCppBrowserHuggingFaceManager__copy_url = (): string => "Copiar URL";

export const LlamaCppBrowserHuggingFaceManager__download = (): string => "Baixar";

export const LlamaCppBrowserHuggingFaceManager__download_companion_files_for_supported_models = (): string => "Incluir arquivos complementares para modelos multimodais. As entradas disponíveis dependem do modelo e do aplicativo.";

export const LlamaCppBrowserHuggingFaceManager__download_details = (): string => "Detalhes do download";

export const LlamaCppBrowserHuggingFaceManager__download_failed_retry_or_resume = (): string => "A operação falhou. Tente novamente ou retome o download.";

export const LlamaCppBrowserHuggingFaceManager__download_paused = (): string => "Download pausado";

export const LlamaCppBrowserHuggingFaceManager__downloaded = (): string => "Baixado";

export const LlamaCppBrowserHuggingFaceManager__downloading_model = (): string => "Baixando modelo";

export const LlamaCppBrowserHuggingFaceManager__estimating_remaining_time = (): string => "Estimando o tempo restante…";

export const LlamaCppBrowserHuggingFaceManager__link_to_open_in_naidan = (): string => "Link para abrir no Naidan";

export const LlamaCppBrowserHuggingFaceManager__model_files_already_exist = (): string => "Já existem arquivos do modelo para este repositório. Exclua o modelo existente antes de baixá-lo novamente.";

export const LlamaCppBrowserHuggingFaceManager__model_size = ({ size }: { size: string }): string => `Modelo ${size}`;

export const LlamaCppBrowserHuggingFaceManager__model_size_choose_an_additional_file_to_see_the_total = (): string => "Tamanho do modelo; selecione um arquivo adicional para ver o total.";

export const LlamaCppBrowserHuggingFaceManager__model_variant = (): string => "Variante do modelo";

export const LlamaCppBrowserHuggingFaceManager__multimodal_quantization = (): string => "Quantização multimodal";

export const LlamaCppBrowserHuggingFaceManager__multimodal_support = (): string => "Suporte multimodal";

export const LlamaCppBrowserHuggingFaceManager__no_companion_files_available = (): string => "Este repositório não contém arquivos complementares multimodais.";

export const LlamaCppBrowserHuggingFaceManager__no_complete_gguf_models_found = (): string => "Nenhum modelo GGUF completo encontrado";

export const LlamaCppBrowserHuggingFaceManager__pause = (): string => "Pausar";

export const LlamaCppBrowserHuggingFaceManager__performing_final_checks = (): string => "Realizando as verificações finais…";

export const LlamaCppBrowserHuggingFaceManager__quantization = (): string => "Quantização";

export const LlamaCppBrowserHuggingFaceManager__requested_variant_needs_selection = (): string => "Não foi possível selecionar uma única variante solicitada. Escolha uma variante do modelo.";

export const LlamaCppBrowserHuggingFaceManager__resume = (): string => "Retomar";

export const LlamaCppBrowserHuggingFaceManager__shared_multimodal_file_conflict = (): string => "Já existe um arquivo multimodal diferente. Use o arquivo existente ou exclua-o antes de escolher outro.";

export const LlamaCppBrowserHuggingFaceManager__total_download_size = (): string => "Tamanho total do download";

export const LlamaCppBrowserHuggingFaceManager__unspecified_quantization = (): string => "Quantização não especificada";

export const LlamaCppBrowserHuggingFaceManager__url_copied = (): string => "URL copiada.";

export const LlamaCppBrowserHuggingFaceSearch__architecture = (): string => "Arquitetura";

export const LlamaCppBrowserHuggingFaceSearch__check_model = (): string => "Verificar modelo";

export const LlamaCppBrowserHuggingFaceSearch__choose = (): string => "Escolher";

export const LlamaCppBrowserHuggingFaceSearch__could_not_load_more_models_try_again = (): string => "Não foi possível carregar mais modelos. Tente novamente.";

export const LlamaCppBrowserHuggingFaceSearch__could_not_search_models_try_again = (): string => "Não foi possível buscar modelos. Tente novamente.";

export const LlamaCppBrowserHuggingFaceSearch__downloads = (): string => "Downloads";

export const LlamaCppBrowserHuggingFaceSearch__enter_a_valid_parameter_range = (): string => "Insira um intervalo válido com números não negativos. O mínimo não pode exceder o máximo.";

export const LlamaCppBrowserHuggingFaceSearch__filters = (): string => "Filtros de busca";

export const LlamaCppBrowserHuggingFaceSearch__find_or_open_models_on_hugging_face = (): string => "Buscar ou abrir modelos no Hugging Face";

export const LlamaCppBrowserHuggingFaceSearch__likes = (): string => "Curtidas";

export const LlamaCppBrowserHuggingFaceSearch__loading_more_models = (): string => "Carregando mais modelos…";

export const LlamaCppBrowserHuggingFaceSearch__new_results_start_here = (): string => "Novos resultados começam aqui";

export const LlamaCppBrowserHuggingFaceSearch__no_models_found = (): string => "Nenhum modelo encontrado.";

export const LlamaCppBrowserHuggingFaceSearch__open_repository_on_hugging_face = ({ repository }: { repository: string }): string => `Abrir ${repository} no Hugging Face`;

export const LlamaCppBrowserHuggingFaceSearch__parameters = (): string => "Parâmetros";

export const LlamaCppBrowserHuggingFaceSearch__results_for = ({ query }: { query: string }): string => `Resultados para “${query}”`;

export const LlamaCppBrowserHuggingFaceSearch__search = (): string => "Buscar";

export const LlamaCppBrowserHuggingFaceSearch__search_by_model_name_or_paste_a_url = (): string => "Busque pelo nome do modelo ou cole uma URL";

export const LlamaCppBrowserHuggingFaceSearch__searching_models = (): string => "Buscando modelos…";

export const LlamaCppBrowserHuggingFaceSearch__select_a_repository_to_check_model_files = (): string => "Selecione um repositório para verificar os arquivos do modelo.";

export const LlamaCppBrowserHuggingFaceSearch__show_more = (): string => "Mostrar mais";

export const LlamaCppBrowserHuggingFaceSearch__show_trending_models = (): string => "Mostrar modelos em alta";

export const LlamaCppBrowserHuggingFaceSearch__task = (): string => "Tarefa";

export const LlamaCppBrowserHuggingFaceSearch__updated = ({ time }: { time: string }): string => `Atualizado ${time}`;

export const LlamaCppBrowserImportedModelRow__details = (): string => "Detalhes";

export const LlamaCppBrowserImportedModelRow__file = (): string => "Arquivo";

export const LlamaCppBrowserImportedModelRow__folder = (): string => "Pasta";

export const LlamaCppBrowserImportedModelRow__model_id = (): string => 'ID do modelo';

export const LlamaCppBrowserImportedModelRow__remove_temporary_model = (): string => "Remover modelo temporário";

export const LlamaCppBrowserImportedModelRow__repository = (): string => "Repositório";

export const LlamaCppBrowserImportedModelRow__temporary = (): string => "Temporário";

export const LlamaCppBrowserLocalFileRecovery__choose_the_added_model_from_the_model_list = (): string => 'After adding files or linking a folder, choose the model from the model list.';

export const LlamaCppBrowserLocalFileRecovery__could_not_open_local_model_files = (): string => 'Could not open the local model files.';

export const LlamaCppBrowserLocalFileRecovery__use_downloaded_gguf_files_or_link_a_model_folder = (): string => 'Load downloaded GGUF files or link a folder containing your models.';

export const LlamaCppBrowserLocalFileRecovery__use_local_model_files = (): string => 'Use local model files';

export const LlamaCppBrowserLocalFiles__copy_model_files_into_the_browser = (): string => "Copiar os arquivos do modelo para o navegador";

export const LlamaCppBrowserLocalFiles__no_gguf_files = (): string => "Não foi possível adicionar arquivos GGUF.";

export const LlamaCppBrowserLocalFiles__save_in_browser = (): string => "Os arquivos adicionados serão salvos neste navegador.";

export const LlamaCppBrowserLocalFiles__start_now_and_save_in_background = (): string => "Comece a usar os arquivos originais enquanto uma cópia é criada neste navegador.";

export const LlamaCppBrowserLocalFiles__start_without_copying_and_save_later = (): string => "Comece sem copiar arquivos e salve uma cópia no navegador depois.";

export const LlamaCppBrowserLocalFiles__use_until_page_closes = (): string => "Você pode usar os arquivos adicionados enquanto esta página estiver aberta.";

export const LlamaCppBrowserMemorySettings__applies_when_a_model_loads = (): string => 'É aplicada ao carregar um modelo. O efeito depende do modelo e do dispositivo. Para aplicar a alteração imediatamente, remova o modelo da memória e carregue-o novamente.';

export const LlamaCppBrowserMemorySettings__balanced = (): string => 'Equilibrado';

export const LlamaCppBrowserMemorySettings__could_not_save_memory_preference = (): string => 'Não foi possível salvar a preferência de memória do modelo.';

export const LlamaCppBrowserMemorySettings__memory_saving = (): string => 'Economizar memória';

export const LlamaCppBrowserMemorySettings__model_memory_preference = (): string => 'Preferência de memória do modelo';

export const LlamaCppBrowserMemorySettings__speed_priority = (): string => 'Priorizar velocidade';

export const LlamaCppBrowserModelAction__create_a_chat_close_settings_and_open_it = (): string => "Crie um chat, feche as configurações e abra o chat.";

export const LlamaCppBrowserModelAction__create_chat_group = (): string => "Criar grupo de chats";

export const LlamaCppBrowserModelAction__model_actions = (): string => "Ações do modelo";

export const LlamaCppBrowserModelAction__set_this_model_as_the_global_default = (): string => "Defina este modelo como padrão global.";

export const LlamaCppBrowserModelLaunchEntry__check_the_model_link = (): string => "Verificar o link do modelo";

export const LlamaCppBrowserModelLaunchEntry__enter_owner_model_or_a_model_page_url = (): string => "Insira owner/model ou a URL da página de um modelo";

export const LlamaCppBrowserModelLaunchEntry__repository_or_hugging_face_model_url = (): string => "Repositório ou URL de modelo do Hugging Face";

export const LlamaCppBrowserModelLaunchPrivacy__browser_not_cloud_or_native_server = (): string => "Não é preciso instalar um aplicativo nativo nem configurar um servidor de inferência local.";

export const LlamaCppBrowserModelLaunchPrivacy__inference_in_this_browser = (): string => "A inferência acontece neste navegador, não na nuvem.";

export const LlamaCppBrowserModelLaunchPrivacy__model_files_are_downloaded = (): string => "Os arquivos do modelo ficam no navegador deste dispositivo. O download usa a rede.";

export const LlamaCppBrowserModelLaunchPrivacy__model_files_from_hugging_face = (): string => "Arquivos do modelo do Hugging Face";

export const LlamaCppBrowserModelLaunchPrivacy__no_apps_or_servers = (): string => "Sem outro aplicativo ou servidor";

export const LlamaCppBrowserModelLaunchPrivacy__runs_on_your_device = (): string => "No seu dispositivo, dentro do navegador";

export const LlamaCppBrowserModelLaunchPrivacy__tools_and_other_connections = (): string => "Isso descreve a inferência com este modelo. Ferramentas e outras conexões de modelos podem usar a rede.";

export const LlamaCppBrowserModelLaunch__chat_settings_changed = (): string => "Este chat usa outras configurações. O link não as substituirá.";

export const LlamaCppBrowserModelLaunch__checking_model = (): string => "Verificando o modelo…";

export const LlamaCppBrowserModelLaunch__companion_needs_selection = (): string => "É necessário escolher um arquivo complementar. Revise os arquivos nas configurações.";

export const LlamaCppBrowserModelLaunch__could_not_prepare_model = (): string => "Não foi possível preparar o modelo. Tente novamente ou revise os arquivos nas configurações.";

export const LlamaCppBrowserModelLaunch__global_defaults_not_saved = (): string => "O grupo de chats está pronto, mas os padrões globais não foram salvos.";

export const LlamaCppBrowserModelLaunch__initializing_runtime_and_context = ({ stage }: { stage: 'runtime' | 'model-files' | 'projector' | 'context' | 'context-retry' | 'context-check' | 'lookahead' | undefined }): string => {
  switch (stage) {
  case 'runtime': return "Preparando o ambiente de execução…";
  case 'model-files': return "Abrindo os arquivos do modelo…";
  case 'projector': return "Carregando o modelo auxiliar…";
  case 'context': return "Inicializando o contexto do modelo…";
  case 'context-retry': return "Tentando inicializar o contexto novamente…";
  case 'context-check': return "Verificando o cache do contexto…";
  case 'lookahead': return "Preparando a geração antecipada…";
  case undefined: return "Inicializando o ambiente de execução e o contexto do modelo…";
  }
};

export const LlamaCppBrowserModelLaunch__loading_model = (): string => "Carregando o modelo…";

export const LlamaCppBrowserModelLaunch__loading_model_weights = (): string => "Carregando os pesos do modelo";

export const LlamaCppBrowserModelLaunch__model_link_could_not_be_opened = (): string => "Não foi possível abrir o link. Verifique o repositório e a variante e tente novamente.";

export const LlamaCppBrowserModelLaunch__model_not_ready = (): string => "O modelo do link não está pronto. Baixe ou repare os arquivos antes de enviar.";

export const LlamaCppBrowserModelLaunch__no_installation_or_environment_setup = (): string => "Sem instalação nem configuração.";

export const LlamaCppBrowserModelLaunch__quantization = (): string => "Quantização";

export const LlamaCppBrowserModelLaunch__ready_when_you_are = (): string => "Tudo pronto para conversar.";

export const LlamaCppBrowserModelLaunch__refresh_choices = (): string => "Verificar variantes disponíveis";

export const LlamaCppBrowserModelLaunch__retry = (): string => "Tentar novamente";

export const LlamaCppBrowserModelLaunch__runs_privately_in_your_browser = (): string => "Com privacidade, no navegador";

export const LlamaCppBrowserModelLaunch__unavailable_here = (): string => "Não é possível executar neste ambiente. Consulte as configurações.";

export const LlamaCppBrowserModelLaunch__variant_not_found = (): string => "A variante solicitada não existe ou é ambígua. Nenhuma alternativa foi selecionada.";

export const LlamaCppBrowserModelLibrary__could_not_create_or_open_chat_group = (): string => "Não foi possível criar ou abrir o grupo de chats. Tente novamente.";

export const LlamaCppBrowserModelLibrary__dismiss_just_added_models = (): string => "Ocultar modelos recém-adicionados";

export const LlamaCppBrowserModelLibrary__just_added_models = (): string => "Modelos recém-adicionados";

export const LlamaCppBrowserModelLibrary__search_models = (): string => 'Buscar modelos';

export const LlamaCppBrowserModelParameterFilter__at_least = (): string => "No mínimo";

export const LlamaCppBrowserModelParameterFilter__at_least_parameters = ({ count }: { count: string }): string => `Pelo menos ${count}B`;

export const LlamaCppBrowserModelParameterFilter__at_most = (): string => "No máximo";

export const LlamaCppBrowserModelParameterFilter__maximum_parameters_in_billions = (): string => "Parâmetros máximos (B)";

export const LlamaCppBrowserModelParameterFilter__minimum_parameters_in_billions = (): string => "Parâmetros mínimos (B)";

export const LlamaCppBrowserModelParameterFilter__no_maximum = (): string => "Sem máximo";

export const LlamaCppBrowserModelParameterFilter__no_minimum = (): string => "Sem mínimo";

export const LlamaCppBrowserModelParameterFilter__no_parameter_limit = (): string => "Sem limite";

export const LlamaCppBrowserModelParameterFilter__parameter_count_in_billions = (): string => "Número de parâmetros (B)";

export const LlamaCppBrowserModelParameterFilter__parameters_between = ({ minimum, maximum }: { minimum: string, maximum: string }): string => `${minimum}–${maximum}B`;

export const LlamaCppBrowserModelParameterFilter__up_to_parameters = ({ count }: { count: string }): string => `Até ${count}B`;

export const LlamaCppBrowserNgramTableSelect__ngram_table = (): string => 'Tabela de n-gramas';

export const LlamaCppBrowserQuantizationPicker__could_not_fetch_options = (): string => "Não foi possível obter as opções. Tente novamente.";

export const LlamaCppBrowserQuantizationPicker__fetch_options = (): string => "Obter opções";

export const LlamaCppBrowserQuantizationPicker__fetching_options = (): string => "Obtendo opções…";

export const LlamaCppBrowserRepositoryLayout__confirm_folder_layout = (): string => "Confirmar a estrutura das pastas";

export const LlamaCppBrowserRepositoryLayout__keep_models_and_companion_files_in_the_same_repository = (): string => "Modelos e arquivos complementares são combinados apenas dentro do mesmo repositório.";

export const LlamaCppBrowserRepositoryLayout__open_each_child_folder_as_a_repository = (): string => "Abrir cada subpasta como um repositório";

export const LlamaCppBrowserRepositoryLayout__open_repositories_inside_owner_folders = (): string => "Abrir repositórios dentro das pastas dos proprietários";

export const LlamaCppBrowserRepositoryLayout__open_this_folder_as_one_repository = (): string => "Abrir esta pasta como um repositório";

export const LlamaCppBrowserRepositoryPicker__back_to_search = (): string => "Back to search";

export const LlamaCppBrowserRepositoryPicker__back_to_suggestions = (): string => "Voltar às sugestões";

export const LlamaCppBrowserRepositoryPicker__companion_files = (): string => "Arquivos auxiliares para imagens e áudio";

export const LlamaCppBrowserRepositoryPicker__could_not_check_repository = (): string => "Could not check the repository.";

export const LlamaCppBrowserRepositoryPicker__download_companion_files = (): string => "Baixar arquivos auxiliares";

export const LlamaCppBrowserRepositoryPicker__fetching_configuration = (): string => "Obtendo configuração do modelo…";

export const LlamaCppBrowserRepositoryPicker__saved = (): string => "Saved";

export const LlamaCppBrowserRepositoryPicker__this_model_will_be_saved_in_your_browser = (): string => "This model will be downloaded and saved in your browser.";

export const LlamaCppBrowserRepositoryPreview__not_estimated = (): string => 'Não estimado';

export const LlamaCppBrowserRuntimeSettings__automatic_bf16_storage = (): string => 'Automatic';

export const LlamaCppBrowserRuntimeSettings__context_size_applies_to_all_chats = (): string => "Aplica-se a todos os chats llama.cpp a partir da próxima geração. Valores maiores usam mais memória. Limites do modelo ou da memória podem reduzir o tamanho real.";

export const LlamaCppBrowserRuntimeSettings__context_size_tokens = (): string => "Tamanho do contexto (tokens)";

export const LlamaCppBrowserRuntimeSettings__could_not_save_context_size = (): string => "Não foi possível salvar o tamanho do contexto. Tente novamente.";

export const LlamaCppBrowserRuntimeSettings__could_not_save_vision_storage = (): string => 'Could not save image storage settings.';

export const LlamaCppBrowserRuntimeSettings__enter_a_whole_number_from_minimum_to_maximum = ({ minimum, maximum }: { minimum: number; maximum: number }): string => `Insira um número inteiro de ${minimum} a ${maximum}.`;

export const LlamaCppBrowserRuntimeSettings__image_projector_bf16_storage = (): string => 'Image projector BF16 storage';

export const LlamaCppBrowserRuntimeSettings__legacy_expand = (): string => 'legacy-expand — existing storage path';

export const LlamaCppBrowserRuntimeSettings__reset_to_default = (): string => "Restaurar padrão";

export const LlamaCppBrowserRuntimeSettings__retain_checked = (): string => 'retain-checked — request checked BF16 retention';

export const LlamaCppBrowserRuntimeSettings__save = (): string => "Salvar";

export const LlamaCppBrowserRuntimeSettings__vision_storage_applies_on_next_image_load = (): string => 'Applies when the image projector next loads. Automatic mode can retry once with legacy expansion after a BF16 retention refusal before weight allocation.';

export function LlamaCppBrowserRuntimeSettings__vision_storage_status({ capability, preference }: { capability: 'available' | 'absent' | 'incompatible' | undefined, preference: 'legacy-expand' | 'retain-checked' | undefined }): string {
  switch (capability) {
  case undefined: return 'Checking runtime storage support.';
  case 'incompatible': return 'This runtime storage API is incompatible. No other mode is used automatically.';
  case 'absent':
    switch (preference) {
    case undefined: return 'Automatic uses legacy expansion because this runtime has no retained-storage API.';
    case 'legacy-expand': return 'Selected: legacy-expand, using the existing runtime path.';
    case 'retain-checked': return 'retain-checked is selected but unavailable in this runtime. Choose legacy expansion or reset to default.';
    default: {
      const exhaustive: never = preference;
      throw new Error(String(exhaustive));
    }
    }
  case 'available':
    switch (preference) {
    case 'retain-checked': return 'Selected: retain-checked. BF16 retention is required on the next image load.';
    case 'legacy-expand': return 'Selected: legacy-expand. The existing storage path is requested on the next image load.';
    case undefined: return 'Automatic chooses a storage mode for the projector and runtime.';
    default: {
      const exhaustive: never = preference;
      throw new Error(String(exhaustive));
    }
    }
  default: {
    const exhaustive: never = capability;
    throw new Error(String(exhaustive));
  }
  }
}

export const LlamaCppBrowserSavedModelPicker__available_models = (): string => "Available models";

export const LlamaCppBrowserSavedModelPicker__could_not_read_models = (): string => "Could not read models.";

export const LlamaCppBrowserSavedModelPicker__filter_models = (): string => "Filter models";

export const LlamaCppBrowserSavedModelPicker__find_on_hugging_face = (): string => "Find on Hugging Face";

export const LlamaCppBrowserSavedModelPicker__no_saved_models_yet = (): string => "No saved models yet.";

export const LlamaCppBrowserSavedModelPicker__refresh = (): string => "Refresh";

export const LlamaCppBrowserSavedModelPicker__use_files = (): string => "Use files";

export const LlamaCppBrowserSuggestedModelRows__filter = (): string => "Filtrar sugestões de modelos";

export const LlamaCppBrowserSuggestedModelRows__placeholder = (): string => "Nome do modelo ou desenvolvedor";

export const LlamaCppMemoryPanel__active_history = (): string => "Runtime existente — atualiza em pontos de medição";

export const LlamaCppMemoryPanel__change_since_latest_load_started = (): string => "Alteração da capacidade desde o início do último carregamento";

export const LlamaCppMemoryPanel__ended_history = (): string => "Encerrado — amostras históricas";

export const LlamaCppMemoryPanel__gpu_request_note = (): string => 'GPU API request totals for this runtime. These are not current memory usage, physical RAM, VRAM, completed transfers or successful allocations. Totals do not decrease when buffers are released. 4 MiB is only a request-size bucket, not a detected browser transfer mode.';

export const LlamaCppMemoryPanel__gpu_request_totals = ({ bufferBytes, bufferCount, writeBytes, writeCount, largestWrite, largeWrites }: { bufferBytes: string, bufferCount: number, writeBytes: string, writeCount: number, largestWrite: string, largeWrites: number }): string => `GPU cumulative requests: createBuffer ${bufferBytes} / ${bufferCount} calls; writeBuffer ${writeBytes} / ${writeCount} calls; largest write ${largestWrite}; writes ≥ 4 MiB: ${largeWrites}`;

export const LlamaCppMemoryPanel__gpu_requests_since_load_started = ({ bufferBytes, bufferCount, writeBytes, writeCount }: { bufferBytes: string, bufferCount: number, writeBytes: string, writeCount: number }): string => `Requests since latest load started: createBuffer ${bufferBytes} / ${bufferCount} calls; writeBuffer ${writeBytes} / ${writeCount} calls`;

export const LlamaCppMemoryPanel__last_sample = (): string => "Última amostra";

export const LlamaCppMemoryPanel__linear_memory_capacity = (): string => "Capacidade de memória linear Wasm";

export const LlamaCppMemoryPanel__llama_cpp_browser = (): string => "llama.cpp no navegador";

export const LlamaCppMemoryPanel__no_samples = (): string => "Ainda não há amostras. Carregue um modelo para começar.";

export const LlamaCppMemoryPanel__observation_note = (): string => "As amostras são coletadas durante o carregamento e a inferência, mesmo com o painel fechado. Capacidade não é uso de heap, RAM física ou GPU. Picos podem não ser registrados. Este painel não inicia workers.";

export const LlamaCppMemoryPanel__observed_maximum = (): string => "Máximo observado";

export const LmParametersEditor__default = (): string => 'Padrão';

export const LmParametersEditor__empty_fields_use_parent_settings = (): string => "Campos vazios usam as configurações superiores";

export const LmParametersEditor__empty_fields_use_provider_defaults = (): string => 'Campos vazios usam os padrões do provedor';

export const LmParametersEditor__invalid_json = (): string => 'JSON inválido';

export const LmParametersEditor__lm_parameters = (): string => 'Parâmetros do LM';

export const LmParametersEditor__max_tokens = (): string => 'Máximo de tokens';

export const LmParametersEditor__must_be_an_array_of_strings = (): string => 'Deve ser um array de strings';
