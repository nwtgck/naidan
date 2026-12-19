export const naidanRpc__responder = (): string => "Aguardar a conexão";

export const naidanRpc__rpc_connections_stopped = (): string => "As conexões RPC foram interrompidas.";

export const naidanRpc__save_connection = (): string => "Salvar as configurações sem conectar";

export const naidanRpc__saved = (): string => "Confiança e configurações de conexão salvas";

export const naidanRpc__saving = (): string => "Salvando…";

export const naidanRpc__server = (): string => "Origem do servidor Piping";

export const naidanRpc__start = (): string => "Iniciar pareamento";

export const naidanRpc__stop_not_confirmed_check_managing_tab = (): string => "Não foi possível confirmar a interrupção. Verifique a aba que gerencia as conexões.";

export const naidanRpc__stopping = (): string => "Parando; aguardando o término das operações em andamento";

export const naidanRpc__summary = (): string => "Conecte a outro Naidan e escolha o que disponibilizar. O conteúdo da comunicação é criptografado entre as instâncias do Naidan.";

export const naidanRpc__temporary = (): string => "Somente esta conexão";

export const naidanRpc__title = (): string => "Naidan RPC";

export const naidanRpc__transport = (): string => "Transporte";

export const naidanRpc__use_help = (): string => "Escolha esta conexão nas configurações de chat ou como destino de processamento para gerar imagens. O outro dispositivo decide o que disponibiliza.";

export const naidanRpc__waiting_for_capacity = (): string => "Aguardando uma conexão disponível com este servidor";

export const stableDiffusionCppBrowser__add_models = (): string => "Adicionar modelos";

export const stableDiffusionCppBrowser__advanced_parameters = (): string => "Parâmetros avançados";

export const stableDiffusionCppBrowser__advanced_parameters_help = (): string => "auto usa os padrões do modelo. A semente -1 é aleatória. O cache de prefixos do Qwen Image 2.1 pode consumir muita memória; use qwen_image_2_1_prefix_cache=false nos argumentos do modelo para desativá-lo.";

export const stableDiffusionCppBrowser__apply_recommended_settings = (): string => "Aplicar configurações recomendadas";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__artifact_not_installed = (): string => "Image runtime artifacts are not installed in this Naidan build. See the feature README for the lcore artifact installation step.";

export const stableDiffusionCppBrowser__bf16_retention_requires_an_updated_image_engine = (): string => "Atualize o mecanismo de geração de imagens para manter os pesos em BF16.";

export const stableDiffusionCppBrowser__bf16_weight_conversion = (): string => "Conversão de pesos BF16";

export const stableDiffusionCppBrowser__bf16_weight_conversion_help = (): string => "F32 preserva os valores BF16 e duplica a memória desses pesos. F16 usa a mesma memória, mas pode perder precisão e intervalo numérico. A quantização existente não muda.";

export const stableDiffusionCppBrowser__bf16_weight_storage = (): string => "Armazenamento de pesos BF16";

export const stableDiffusionCppBrowser__bf16_weight_storage_help = (): string => "F32 preserva os valores BF16 e dobra a memória dos pesos. F16 usa menos memória, mas pode perder precisão e faixa numérica. BF16 mantém os pesos de matrizes e embeddings compatíveis; pesos de normalização e vieses ainda podem usar F32. A quantização existente não muda.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__cancel = (): string => "Cancel";

export const stableDiffusionCppBrowser__cancel_wait_help = (): string => "Aguarde a operação nativa retornar para manter o modelo carregado. A parada forçada o libera.";

export const stableDiffusionCppBrowser__cancelled = (): string => "Geração cancelada.";

export const stableDiffusionCppBrowser__catalog_download = (): string => "Baixar arquivo";

export const stableDiffusionCppBrowser__catalog_drop_help = (): string => "Crie as três pastas de repositório acima e preserve os caminhos internos. Arraste as três pastas juntas ou separadamente para a biblioteca local, não a pasta pai comum. Selecione o modelo de difusão; os componentes compatíveis serão procurados nos repositórios importados.";

export const stableDiffusionCppBrowser__catalog_file_notice = (): string => "Apenas os arquivos selecionados são baixados. Confira os termos de cada distribuidor. Os tamanhos estimam armazenamento, não memória de execução.";

export const stableDiffusionCppBrowser__catalog_help = (): string => "Escolha o modelo de difusão, decodificador e codificador de texto. Baixar e selecionar obtém apenas os arquivos escolhidos no armazenamento local. Abrir o catálogo e mudar opções não usa a rede. Arquivos salvos são selecionados offline.";

export const stableDiffusionCppBrowser__catalog_layout = (): string => "Estrutura de pastas locais";

export const stableDiffusionCppBrowser__catalog_qwen_image = (): string => "Para texto em imagem, são necessários três arquivos: modelo de difusão, VAE específico do Qwen Image 2.1 e codificador Qwen3-VL-8B. Não use o VAE do Qwen Image anterior. Texto em imagem não precisa de mmproj; esta tela não oferece edição de imagens.";

export const stableDiffusionCppBrowser__catalog_source = (): string => "Arquivo e condições de uso";

export const stableDiffusionCppBrowser__catalog_title = (): string => "Catálogo de modelos";

export const stableDiffusionCppBrowser__catalog_validation = (): string => "São configurações baseadas no projeto original, não resultados de inferência certificados no navegador. A geração e a memória dependem do navegador e do dispositivo. Os tamanhos são downloads aproximados, não requisitos de memória de GPU.";

export const stableDiffusionCppBrowser__catalog_z_image = (): string => "São necessários três arquivos: modelo de difusão, VAE compatível com Z-Image/FLUX.1 e codificador de texto Qwen3-4B. Comece com 8 etapas e orientação 1. O VAE abaixo vem da distribuição Z-Image.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__check_inputs = (): string => "Check the selected files and parameter ranges.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__checkpoint = (): string => "Self-contained checkpoint";

export const stableDiffusionCppBrowser__choose_repository_folder = (): string => "Escolher pasta";

export const stableDiffusionCppBrowser__clear_previews = (): string => "Limpar prévias";

export const stableDiffusionCppBrowser__clear_results = (): string => "Limpar resultados";

export const stableDiffusionCppBrowser__clip_g_file = (): string => "Codificador de texto CLIP-G";

export const stableDiffusionCppBrowser__clip_l_file = (): string => "Codificador de texto CLIP-L";

export const stableDiffusionCppBrowser__companion_files_help = (): string => "Arquivos manuais ignoram a seleção automática. Use GGUF ou safetensors compatíveis. Para fragmentos ou índices, importe a pasta completa acima.";

export const stableDiffusionCppBrowser__component_evidence_help = (): string => "A seleção automática usa estruturas de tensores. Variantes da mesma estrutura podem alterar os resultados. Projetores de edição não são usados aqui.";

export const stableDiffusionCppBrowser__component_required = (): string => "Obrigatório";

export const stableDiffusionCppBrowser__components_detected = (): string => "Componentes do modelo";

export const stableDiffusionCppBrowser__conditioning_cache = (): string => "Entradas de cache de condicionamento";

export const stableDiffusionCppBrowser__copy_logs = (): string => "Copiar logs";

export const stableDiffusionCppBrowser__debug_help = (): string => "Ative ao lado de Gerar antes de iniciar para registrar tempos por geração/etapa, bytes transferidos e esperas existentes da GPU. Esperas não são tempos de execução da GPU e podem se sobrepor; não as some sem descontar sobreposições. Os registros são limitados e locais; textos e despejos de tokens são ocultados. Revise nomes de arquivos e detalhes técnicos antes de compartilhar.";

export const stableDiffusionCppBrowser__debug_mode = (): string => "Modo de depuração (logs detalhados)";

export const stableDiffusionCppBrowser__decoding_image = (): string => 'Decodificando imagem…';

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__diagnostics = (): string => "Diagnostics";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__diffusion_file = (): string => "Diffusion model file";

export const stableDiffusionCppBrowser__distilled_guidance = (): string => "Orientação destilada";

export const stableDiffusionCppBrowser__download_and_select = (): string => "Baixar e selecionar";

export const stableDiffusionCppBrowser__download_cancelled = (): string => "Download cancelado. Arquivos completos são mantidos; ao tentar novamente, o arquivo incompleto reinicia.";

export const stableDiffusionCppBrowser__download_complete = (): string => "Baixado";

export const stableDiffusionCppBrowser__download_failed = (): string => "Falha no download. Veja o erro da biblioteca abaixo; os arquivos existentes não foram sobrescritos.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__download_png = (): string => "Download PNG";

export const stableDiffusionCppBrowser__downloaded_but_incomplete = (): string => "Os arquivos foram salvos, mas os componentes necessários não foram identificados. Confira os detalhes.";

export const stableDiffusionCppBrowser__downloading_selected = (): string => "Baixando…";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__encoding = (): string => "Encoding image…";

export const stableDiffusionCppBrowser__experimental_local_workspace = (): string => "Gere imagens localmente no navegador.";

export const stableDiffusionCppBrowser__file_count = ({ count }: { count: number }): string => `${count} arquivos`;

export const stableDiffusionCppBrowser__files_available = ({ available, total }: { available: number, total: number }): string => `${available}/${total} disponíveis`;

export const stableDiffusionCppBrowser__filter_components = (): string => "Filtrar arquivos e repositórios";

export const stableDiffusionCppBrowser__flash_attention = (): string => "Flash Attention (experimental)";

export const stableDiffusionCppBrowser__force_stop = (): string => "Forçar parada e liberar modelo";

export const stableDiffusionCppBrowser__gallery_budget = (): string => "As imagens mais antigas são removidas ao atingir o limite ou orçamento: resultados 256 MiB, prévias 64 MiB. Salve as imagens desejadas.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__generate = (): string => "Generate";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__generated_images = (): string => "Generated images";

export const stableDiffusionCppBrowser__generation_time = (): string => "Tempo";

export const stableDiffusionCppBrowser__gpu_budget = (): string => "Meta de memória de trabalho da GPU (MiB)";

export const stableDiffusionCppBrowser__gpu_budget_help = (): string => "Deixe vazio para usar os limites de alocação do dispositivo sem um orçamento gerenciado. O orçamento opcional inclui pesos residentes e buffers de trabalho, não o tamanho do arquivo do modelo. Um valor muito baixo pode impedir a geração ou aumentar transferências; um valor maior não garante memória disponível. Orçamentos explícitos de Wasm32 devem ser inferiores a 4096 MiB.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__guidance = (): string => "Guidance scale";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__height = (): string => "Height";

export const stableDiffusionCppBrowser__history_is_temporary = (): string => "As imagens são temporárias nesta página. Salve-as antes de sair.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__hosted_build_required = (): string => "This experiment currently requires the hosted version. Other Naidan features remain available in the standalone version.";

export const stableDiffusionCppBrowser__image_generation_lab = (): string => 'Geração de imagens';

export const stableDiffusionCppBrowser__import_models = (): string => "Importar modelos locais";

export const stableDiffusionCppBrowser__import_repository_help = (): string => "Solte uma pasta de modelo aqui ou selecione uma para adicioná-la.";

export const stableDiffusionCppBrowser__importing_repository = (): string => "Copiando repositório para o armazenamento local…";

export const stableDiffusionCppBrowser__incompatible_candidate = (): string => "Não selecionável";

export const stableDiffusionCppBrowser__incomplete_components = (): string => "Selecione os componentes de modelo necessários.";

export const stableDiffusionCppBrowser__inspection_issues = (): string => "Arquivos que precisam de atenção";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__jspi_unavailable = (): string => "This browser does not expose JSPI (JavaScript Promise Integration). Select the Asyncify profile.";

export const stableDiffusionCppBrowser__keep_model_loaded = (): string => "Manter o modelo carregado";

export const stableDiffusionCppBrowser__keep_previews = (): string => "Manter histórico de prévias";

export const stableDiffusionCppBrowser__listing_repositories = (): string => "Listando arquivos de modelos salvos…";

export const stableDiffusionCppBrowser__lm_file = (): string => "Codificador de texto (modelo de linguagem)";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__loading_model = (): string => "Loading model…";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__loading_runtime = (): string => "Loading runtime…";

export const stableDiffusionCppBrowser__local_files_only = (): string => "A obtenção exige uma ação explícita. A geração lê arquivos locais e não baixa componentes ausentes.";

export const stableDiffusionCppBrowser__local_library = (): string => "Repositórios de modelos locais";

export const stableDiffusionCppBrowser__logs_copied = (): string => "Logs copiados.";

export const stableDiffusionCppBrowser__logs_copy_failed = (): string => "Não foi possível copiar. Use Salvar logs.";

export const stableDiffusionCppBrowser__main_image_model = (): string => "Modelo de imagem";

export const stableDiffusionCppBrowser__manual_model_files = (): string => "Seleção manual de arquivos (avançado)";

export const stableDiffusionCppBrowser__memory64_unavailable = (): string => "Este navegador não suporta WebAssembly de 64 bits. Selecione um perfil Wasm32.";

export const stableDiffusionCppBrowser__memory_and_cancellation = (): string => "O modelo pode permanecer carregado após parada normal. Parada forçada, falha ou saída libera o runtime, não os arquivos salvos.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__model_and_runtime = (): string => "Model and runtime";

export const stableDiffusionCppBrowser__model_arguments = (): string => "Argumentos do modelo";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__model_file = (): string => "Checkpoint file";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__model_layout = (): string => "Model layout";

export const stableDiffusionCppBrowser__model_resident = (): string => "Modelo carregado";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__negative_prompt = (): string => "Negative prompt";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__no_images_yet = (): string => "No images generated yet.";

export const stableDiffusionCppBrowser__preset_policy = (): string => "Usa estrutura e metadados ou recibo verificado, não nomes. Prévia, resolução e memória são padrões do Naidan. Preserva textos, semente, ativação da prévia, perfil e orçamento.";

export const stableDiffusionCppBrowser__preset_sources = (): string => "Fontes e padrões do aplicativo";

export const stableDiffusionCppBrowser__preset_unknown = (): string => "Sem predefinição verificada para este modelo ou variante. Configure manualmente; o nome não basta.";

export const stableDiffusionCppBrowser__preview_after_step = (): string => "Após a etapa";

export const stableDiffusionCppBrowser__preview_empty = (): string => "A prévia aparecerá na etapa correspondente.";

export const stableDiffusionCppBrowser__preview_enabled = (): string => "Mostrar prévia durante a geração";

export const stableDiffusionCppBrowser__preview_help = (): string => "É possível mudar a ativação, o intervalo e o lado máximo durante a geração. Projeções pequenas são ampliadas apenas na tela, sem acrescentar detalhes ou pixels à imagem salva. Prévias detalhadas exigem decodificação extra; uma exibição menor não reduz esse trabalho.";

export const stableDiffusionCppBrowser__preview_interval = (): string => "Intervalo de etapas (1 = todas)";

export const stableDiffusionCppBrowser__preview_limit = (): string => "Limite de prévias salvas";

export const stableDiffusionCppBrowser__preview_max_edge = (): string => "Maior lado da prévia";

export const stableDiffusionCppBrowser__preview_mode = (): string => "Método da prévia";

export const stableDiffusionCppBrowser__preview_mode_locked = (): string => "Este runtime fixa o decodificador no início da amostragem. Mude o modo antes da próxima geração; outros controles continuam ativos.";

export const stableDiffusionCppBrowser__preview_original = (): string => "Tamanho original da prévia";

export const stableDiffusionCppBrowser__preview_projection = (): string => "Projeção leve";

export const stableDiffusionCppBrowser__preview_start_step = (): string => "Pré-visualizar a partir da etapa";

export const stableDiffusionCppBrowser__preview_title = (): string => "Prévia da geração";

export const stableDiffusionCppBrowser__preview_vae = (): string => "Detalhada (decodificador)";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__profile = (): string => "Execution profile";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__prompt = (): string => "Prompt";

export const stableDiffusionCppBrowser__qwen_preset_policy = (): string => "Qwen: guidance 6 e Euler vêm do exemplo original. Vinte etapas e o limiar da prévia são padrões do Naidan.";

export const stableDiffusionCppBrowser__qwen_vae_bounded = (): string => "Limitar blocos VAE do Qwen a 16 × 16";

export const stableDiffusionCppBrowser__qwen_vae_help = (): string => "Para Qwen Image 2.1 com blocos ativados. Mantém a resolução e evita a decodificação de um único bloco grande. É uma medida de compatibilidade, não uma garantia contra imagens uniformes.";

export const stableDiffusionCppBrowser__recommended_preview_summary = (): string => "Valores recomendados de pré-visualização:";

export const stableDiffusionCppBrowser__recommended_settings = (): string => "Configurações recomendadas";

export const stableDiffusionCppBrowser__refresh_repositories = (): string => "Atualizar modelos locais";

export const stableDiffusionCppBrowser__release_model = (): string => "Liberar modelo";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__remove = (): string => "Remove";

export const stableDiffusionCppBrowser__result_limit = (): string => "Limite de resultados salvos";

export const stableDiffusionCppBrowser__runtime_settings = (): string => "Ambiente e configurações avançadas";

export const stableDiffusionCppBrowser__sampler = (): string => "Amostrador";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__sampling = (): string => "Generating image…";

export const stableDiffusionCppBrowser__save_logs = (): string => "Salvar logs";

export const stableDiffusionCppBrowser__scanning_repositories = (): string => "Inspecionando cabeçalhos locais…";

export const stableDiffusionCppBrowser__scheduler = (): string => "Agendador";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__seed = (): string => "Seed";

export const stableDiffusionCppBrowser__select_component = (): string => "Selecionar arquivo de modelo";

export const stableDiffusionCppBrowser__select_saved_recipe = (): string => "Selecionar arquivos salvos";

export const stableDiffusionCppBrowser__selected = (): string => "Selecionado";

export const stableDiffusionCppBrowser__selected_model = (): string => "Modelo a usar";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__separate_components = (): string => "Separate components (advanced)";

export const stableDiffusionCppBrowser__show_all_weights = (): string => "Mostrar pesos locais não verificados (avançado)";

export const stableDiffusionCppBrowser__show_logs = (): string => "Mostrar logs registrados";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__steps = (): string => "Sampling steps";

export const stableDiffusionCppBrowser__stopping_retained = (): string => "Parando com segurança…";

export const stableDiffusionCppBrowser__structural_match = (): string => "Estrutura compatível; pesos não verificados";

export const stableDiffusionCppBrowser__t5_file = (): string => "Codificador de texto T5";

export const stableDiffusionCppBrowser__uniform_image_warning = (): string => "Os pixels retornados são uniformes. Se não for intencional, consulte o diagnóstico. Não houve nova geração automática.";

export const stableDiffusionCppBrowser__unverified_candidate = (): string => "Não verificado";

export const stableDiffusionCppBrowser__vae_file = (): string => "Decodificador de imagens (VAE)";

export const stableDiffusionCppBrowser__vae_tile_size = (): string => "Tamanho do bloco VAE (pixels latentes)";

export const stableDiffusionCppBrowser__vae_tiling = (): string => "Decodificação VAE em blocos";

export const stableDiffusionCppBrowser__validation_limits = (): string => "Comece com Stable Diffusion 1.5 e uma imagem de 256–512 pixels. A integração é experimental e não garante inferência na GPU para todos os modelos ou tamanhos selecionáveis.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__webgpu_required = (): string => "WebGPU, secure context, gzip decompression and canvas support are required.";

export const stableDiffusionCppBrowser__weight_residency = (): string => 'Residência dos pesos';

export const stableDiffusionCppBrowser__weight_residency_auto = (): string => 'Automático (recomendado)';

export const stableDiffusionCppBrowser__weight_residency_cpu = (): string => 'Pesos mantidos na CPU';

export const stableDiffusionCppBrowser__weight_residency_disk = (): string => 'Pesos a partir do disco';

export const stableDiffusionCppBrowser__weight_residency_help = (): string => "Automático carrega os pesos compatíveis na GPU antes da geração e os mantém nela durante a operação. CPU, híbrido e disco continuam disponíveis como alternativas manuais. Operações nativas não compatíveis ainda podem usar a CPU.";

export const stableDiffusionCppBrowser__weight_residency_hybrid = (): string => 'Híbrido (texto/VAE na CPU, difusão do disco)';

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__width = (): string => "Width";

export const toolCall__arguments = (): string => 'Argumentos';

export const toolCall__code = (): string => 'Código:';

export const toolCall__disable_wrap = (): string => 'Desativar quebra de linha';

export const toolCall__enable_wrap = (): string => 'Ativar quebra de linha';

export const toolCall__error = (): string => 'Erro';

export const toolCall__executing = (): string => 'Executando...';

export const toolCall__hide_tool_executions = (): string => 'Ocultar execuções de ferramentas';

export const toolCall__live_output = (): string => 'Saída em tempo real';

export const toolCall__loading_large_result = (): string => 'Carregando resultado grande...';

export const toolCall__raw_json = (): string => 'JSON bruto';

export const toolCall__result = (): string => 'Resultado';

export const toolCall__show_tools_count = ({ count }: { count: number }): string => `Mostrar ferramentas (${count})`;

export const toolCall__tool_executions = (): string => 'Execuções de ferramentas';

export const translation__add_term = (): string => "Adicionar termo";

export const translation__automatic_translation = (): string => 'Tradução automática';

export const translation__automatic_translation_settings = (): string => 'Configurações de tradução automática';

export const translation__back_to_chats = (): string => "Voltar às conversas";

export const translation__back_to_translation = (): string => "Voltar à tradução";

export const translation__candidate_models = (): string => 'Modelos sugeridos';

export const translation__check_again = (): string => "Verificar novamente";

export const translation__checking_model = (): string => "Verificando o modelo…";

export const translation__choose_model_to_start = (): string => "Escolha um modelo de tradução para começar.";

export const translation__choose_supported_languages = (): string => "Escolha idiomas compatíveis com este modelo.";

export const translation__clear = (): string => "Limpar";

export const translation__complete_glossary_entries = (): string => "Preencha o termo original e sua tradução em cada entrada do glossário.";

export const translation__copied = (): string => "Copiado";

export const translation__copy = (): string => "Copiar";

export const translation__copy_failed_select_text = (): string => "Não foi possível copiar. Selecione a tradução e copie manualmente.";

export const translation__default_style = (): string => "Padrão do modelo";

export const translation__delay_after_editing_ms = (): string => 'Espera após editar (ms)';
