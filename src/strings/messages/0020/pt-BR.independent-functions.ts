export const llamaCppBrowser__prefill = (): string => "Processando entrada";

export const llamaCppBrowser__profile = (): string => "Perfil de execução";

export const llamaCppBrowser__ready = (): string => "Pronto";

export const llamaCppBrowser__refresh_models = (): string => "Atualizar modelos";

export const llamaCppBrowser__release_runtime = (): string => "Liberar runtime";

export const llamaCppBrowser__resident_model_limit_reached = (): string => "O worker não conseguiu abrir espaço para outro modelo. Libere um modelo em Recursos do mecanismo e tente novamente.";

export const llamaCppBrowser__runs_in_your_browser = (): string => "Executado no navegador";

export const llamaCppBrowser__runs_llama_cpp_in_the_browser_and_supports_many_gguf_models = (): string => "Ao executar llama.cpp no navegador, oferece suporte a diversos modelos GGUF.";

export const llamaCppBrowser__size_not_checked = (): string => "Tamanho não verificado";

export const llamaCppBrowser__unavailable_feature = ({ feature }: { feature: string }): string => `Indisponível: ${feature}`;

export const llamaCppBrowser__unavailable_in_standalone = (): string => "Indisponível na versão independente. Use a versão hospedada.";

export const llamaCppDiagnostics__chat_sampling = (): string => 'Amostragem de chat';

export const llamaCppDiagnostics__context_tokens = (): string => "Tokens de contexto";

export const llamaCppDiagnostics__go_back = (): string => "Voltar";

export const llamaCppDiagnostics__image_bf16_storage = (): string => "Armazenamento BF16 de imagens";

export const llamaCppDiagnostics__inference_diagnostics = (): string => "Diagnóstico de inferência";

export const llamaCppDiagnostics__layer_embedding_placement = ({ placement }: { placement: 'gpu-resident' | 'file-backed' }): string => ({
  'gpu-resident': 'Embeddings por camada na memória da GPU',
  'file-backed': 'Embeddings por camada lidos do arquivo',
})[placement];

export const llamaCppDiagnostics__open_diagnostics = (): string => "Abrir diagnóstico";

export const llamaCppDiagnostics__profiling_requires_wasm64_profile = (): string => "O perfilamento de GPU exige o perfil de referência wasm64/JSPI. Selecione auto ou webgpu-wasm64-jspi no modo padrão ou redefina as configurações.";

export const llamaCppDiagnostics__reset_settings = (): string => "Redefinir configurações";

export const llamaCppDiagnostics__retry_url_update = (): string => "Tentar atualizar a URL novamente";

export const llamaCppDiagnostics__runtime_default = (): string => "Padrão do ambiente (não especificado)";

export const llamaCppDiagnostics__runtime_options = (): string => "Opções do ambiente de execução";

export const llamaCppDiagnostics__select_all_saved_models = (): string => "Selecionar todos os modelos salvos";

export const llamaCppDiagnostics__select_search_results = (): string => "Selecionar resultados da busca";

export const llamaCppDiagnostics__settings_are_in_the_url = (): string => "As configurações alteradas, incluindo notas e nomes de modelos, ficam na URL. Revise antes de compartilhar. Os resultados não são incluídos.";

export const llamaCppDiagnostics__show_more_results = (): string => "Mostrar mais resultados";

export const llamaCppDiagnostics__starting_diagnostics_stops_cpp_engines = (): string => 'Ao iniciar o diagnóstico, as inferências em llama.cpp, stable-diffusion.cpp e speech.cpp são interrompidas e seus modelos são liberados.';

export const llamaCppDiagnostics__stop_and_go_back = (): string => "Parar e voltar";

export const llamaCppDiagnostics__swa_cache_url_conflict = ({ parameters }: { parameters: string }): string => `SWA A/B não pode ser usado com estes parâmetros da URL: ${parameters}. Remova-os ou redefina as configurações.`;

export const llamaCppDiagnostics__url_update_failed = (): string => "Não foi possível atualizar a URL. O endereço não reflete as configurações atuais.";

export const llamaCppDiagnostics__use_global_memory_preference = (): string => 'Usar a configuração global';

export const llamaCppPerformance__add_models = (): string => "Add models";

export const llamaCppPerformance__advanced_conditions = (): string => "Detailed conditions";

export const llamaCppPerformance__back_to_settings = (): string => "Back to settings";

export const llamaCppPerformance__checking_profiling_support = (): string => "Verificando o suporte ao perfilamento da GPU…";

export const llamaCppPerformance__clear_selection = (): string => "Clear selection";

export const llamaCppPerformance__compare_qwen4_optimization = (): string => 'Otimização do Qwen4';

export const llamaCppPerformance__completed_trials = (): string => "Completed attempts";

export const llamaCppPerformance__copy_model_list = (): string => "Copy selected model names";

export const llamaCppPerformance__creating_zip = (): string => "Creating ZIP…";

export const llamaCppPerformance__download_requested = (): string => "Download requested. Results remain available for saving again.";

export const llamaCppPerformance__elapsed_ms = (): string => "Total (ms)";

export const llamaCppPerformance__environment_notes = (): string => "Environment / commit / comparison notes";

export const llamaCppPerformance__first_received_ms = (): string => "First received (ms)";

export const llamaCppPerformance__fixed_image_measurement_help = (): string => "Usa uma imagem fixa de 512 × 512 e até 32 tokens de saída. Registra separadamente a primeira solicitação com imagem e as seguintes, com o projetor carregado. Os testes com imagem são ignorados em modelos sem esse suporte. O ZIP não contém os dados da imagem.";

export const llamaCppPerformance__generation_tokens_per_second = (): string => "Generation (token/s)";

export const llamaCppPerformance__gpu_pass_time_ms = (): string => "Tempo observado dos passes de GPU (ms)";

export const llamaCppPerformance__gpu_profiling = (): string => "Perfilamento da GPU";

export const llamaCppPerformance__gpu_profiling_help = (): string => "Mede o tempo dos shaders com o runtime de diagnóstico WebGPU de 64 bits. O perfilamento adiciona sobrecarga, por isso essas execuções são excluídas dos resumos de velocidade normal.";

export const llamaCppPerformance__image_input = (): string => 'Image input';

export const llamaCppPerformance__image_residency = ({ value }: { value: 'cold' | 'warm' }): string => ({ cold: 'Image: initial load', warm: 'Image: resident' }[value]);

export const llamaCppPerformance__image_skip_reason = ({ value }: { value: 'missing-projector' | 'native-no-vision' }): string => ({ 'missing-projector': 'Skipped: no image projector is configured.', 'native-no-vision': 'Skipped: the loaded projector does not support image input.' }[value]);

export const llamaCppPerformance__initial_short_long_or_continuation = ({ value }: { value: 'initial' | 'short' | 'long' | 'continuation' | 'placement' | 'tool-call' | 'tool-continuation' }): string => ({ "placement": 'Operation placement diagnostic', "initial": "Initial response", "short": "Resident / short", "long": "Resident / long", "continuation": "Continuation", 'tool-call': 'Chamada de ferramenta', 'tool-continuation': 'Continuação após o resultado da ferramenta' }[value]);

export const llamaCppPerformance__interrupt_current_and_continue = (): string => "Interromper a medição atual e continuar";

export const llamaCppPerformance__interrupt_current_help = (): string => "A interrupção preserva os resultados parciais e pula continuações dependentes. A próxima medição independente recarrega o modelo; parar a medição encerra toda a execução.";

export const llamaCppPerformance__interrupting_and_preparing_next = (): string => "Interrompendo e preparando a próxima medição…";

export const llamaCppPerformance__keep_page_visible = (): string => "Keep this tab visible. A hidden-page trial is retained but excluded from the standard summary; the next trial waits for the page to become visible.";

export const llamaCppPerformance__loading_models = (): string => "Loading model list…";

export const llamaCppPerformance__long_context_result = ({ confirmed, input, capacity, kv }: { confirmed: boolean, input: string, capacity: string, kv: string }): string => `${confirmed ? "Decodificação em 16K confirmada" : "Decodificação em 16K não confirmada"} · tokens de entrada ${input} · contexto efetivo ${capacity} · linhas KV com preenchimento ${kv}`;

export const llamaCppPerformance__maximum_output_tokens = (): string => "Short-input output limit (other cases use smaller limits)";

export const llamaCppPerformance__measure_both = (): string => "Medir ambos";

export const llamaCppPerformance__measure_both_help = (): string => "Executa os testes em comum primeiro com WebGPU normal de 64 bits e depois com perfilamento da GPU. O modelo é carregado separadamente em cada execução. O perfilamento da GPU pode demorar mais.";

export const llamaCppPerformance__measure_saved_models = (): string => "Measure loading, prompt processing and generation of saved models. Export results as a ZIP without saving chat history.";

export const llamaCppPerformance__measurement_mode = (): string => "Modo de medição";

export const llamaCppPerformance__memory_and_context = (): string => "Memória e contexto";

export const llamaCppPerformance__memory_and_context_details = (): string => "Ver detalhamento";

export const llamaCppPerformance__memory_and_context_metric = ({ metric }: { metric: 'webgpuEnd' | 'wasmEnd' | 'wasmMax' | 'context' | 'checkpoint' | 'weights' | 'state' | 'kv' | 'kvPart' | 'compute' | 'projector' | 'remaining' | 'input' | 'images' | 'reused' | 'outputLimit' | 'output' }): string => ({
  webgpuEnd: "Buffers WebGPU ao final",
  wasmEnd: "Memória linear do Wasm ao final",
  wasmMax: "Capacidade máxima observada do Wasm",
  context: "Uso do contexto pela entrada",
  checkpoint: "Ponto de observação",
  weights: "Pesos do modelo",
  state: "Estado da inferência",
  kv: "Cache KV",
  kvPart: "Dos quais, cache KV",
  compute: "Buffers de cálculo",
  projector: "Projetor do modelo",
  remaining: "Capacidade de contexto restante",
  input: "Tokens de entrada",
  images: "Tokens de entrada de imagem",
  reused: "Tokens de entrada reutilizados",
  outputLimit: "Limite efetivo de tokens de saída",
  output: "Tokens de saída",
}[metric]);

export const llamaCppPerformance__memory_checkpoints = (): string => "Pontos de observação de memória";

export const llamaCppPerformance__model_input = (): string => "Model names or IDs, one per line";

export const llamaCppPerformance__model_input_help = (): string => "Paste multiple saved-model names or IDs. Enter adds the list; Shift+Enter inserts a line. Models must already be stored here; this input never downloads them.";

export const llamaCppPerformance__no_saved_models = (): string => "No saved models. Return to settings to add a model.";

export const llamaCppPerformance__not_collected = (): string => "Not collected";

export const llamaCppPerformance__notes_help = (): string => "Record your Mac model, power mode and the source revision being measured. App version alone does not identify source changes.";

export const llamaCppPerformance__open_speed_investigation = (): string => "Open speed investigation";

export const llamaCppPerformance__operation_diagnostic = (): string => "Collect operation placement metadata";

export const llamaCppPerformance__operation_diagnostic_help = (): string => "Adiciona um diagnóstico separado de até dois tokens. Registra os tipos e as formas das operações e, quando disponíveis, a localização dos buffers e o suporte a WebGPU. A geração antecipada do Qwen4 fica desativada no diagnóstico. Ele é excluído do resumo de velocidade e não mede os tempos dos kernels nem a utilização exata da CPU ou da GPU.";

export const llamaCppPerformance__output_preview = (): string => "Output preview (latest excerpt)";

export const llamaCppPerformance__partially_measured_capacity = ({ capacity }: { capacity: string }): string => `${capacity} (parcial)`;

export const llamaCppPerformance__per_request_timeout_minutes = (): string => "Per-request time limit (minutes)";

export const llamaCppPerformance__planned_calls = ({ models, calls }: { models: number; calls: number }): string => `${models} models · ${calls} generations including preparation`;

export const llamaCppPerformance__preparation_or_measurement = ({ value }: { value: 'preparation' | 'measurement' }): string => ({ "preparation": "Preparation", "measurement": "Measurement" }[value]);

export const llamaCppPerformance__profile_checkpoint = ({ stage }: { stage: 'runtime-ready' | 'before-model-load' | 'model-loaded' | 'model-load-failed' | 'context-ready' | 'prefill-start' | 'prefill-complete' | 'decode' | 'generation-complete' | 'generation-interrupted' | 'generation-cleaned' | 'model-released' | 'runtime-released' | 'measurement-ended' | 'prefill' | 'checkpoint' | 'other' }): string => ({
  'runtime-ready': "Runtime pronto",
  'before-model-load': "Antes de carregar o modelo",
  'model-loaded': "Modelo carregado",
  'model-load-failed': "Falha ao carregar o modelo",
  'context-ready': "Contexto pronto",
  'prefill-start': "Início do preenchimento",
  'prefill-complete': "Fim do preenchimento",
  decode: "Decodificação",
  'generation-complete': "Geração concluída",
  'generation-interrupted': "Geração interrompida",
  'generation-cleaned': "Limpeza concluída",
  'model-released': "Modelo liberado",
  'runtime-released': "Runtime liberado",
  'measurement-ended': "Medição encerrada",
  prefill: "Preenchimento",
  checkpoint: "Ponto de controle do cache",
  other: "Outros",
}[stage]);

export const llamaCppPerformance__profiling_requires_hosted_mode = (): string => "O perfilamento da GPU está disponível apenas no modo Hosted. O Standalone não inclui o runtime de diagnóstico.";

export const llamaCppPerformance__profiling_runtime_not_installed = (): string => "O pacote de runtime instalado não inclui o perfilamento da GPU. Atualize para um artefato do browser-inference-core que contenha o perfil de diagnóstico para ativá-lo.";

export const llamaCppPerformance__qwen4_comparison_uses_matched_sampling = (): string => "As comparações de texto comum usam a amostragem padrão do chat e a mesma semente aleatória nas duas medições. Mesmo com a otimização do Qwen4 ativa, o uso da geração antecipada depende da entrada e das condições de execução.";

export function llamaCppPerformance__qwen4_optimization_status({ state }: { state: 'option-on' | 'option-off' | 'checking' | 'planned-on' | 'planned-off' | 'profile-unavailable' | 'compare-off-first' | 'compare-on-first' | 'using' | 'using-placement' | 'using-single-token' | 'using-lookahead' | 'off' | 'fallback' }) {
  return {
    'option-on': 'Ativada',
    'option-off': 'Desativada',
    'checking': 'Verificando a configuração de otimização do Qwen4…',
    'planned-on': 'A otimização do Qwen4 está ativada para os modelos compatíveis',
    'planned-off': 'A otimização do Qwen4 está desativada nesta medição',
    'profile-unavailable': 'A otimização do Qwen4 está desativada neste perfil de execução',
    'compare-off-first': 'Comparar a otimização do Qwen4 (desativada → ativada)',
    'compare-on-first': 'Comparar a otimização do Qwen4 (ativada → desativada)',
    'using': 'A otimização do Qwen4 está ativada para este modelo',
    'using-placement': 'A otimização do modelo Qwen4 está ativa. Este diagnóstico não usa geração antecipada.',
    'using-single-token': 'A otimização do Qwen4 está ativa. Foi selecionada a geração de um token por vez, sem antecipação.',
    'using-lookahead': 'A otimização do Qwen4 está ativa. Foi usada a geração antecipada.',
    'off': 'A otimização do Qwen4 está desativada',
    'fallback': 'Caminho padrão do Qwen4',
  }[state];
}

export const llamaCppPerformance__refresh_models = (): string => "Refresh models";

export const llamaCppPerformance__remove_model = (): string => "Remove";

export const llamaCppPerformance__repeats = (): string => "Measurement blocks";

export const llamaCppPerformance__replace_results_and_measure = (): string => "Replace results and start a new measurement";

export const llamaCppPerformance__result_details = (): string => "Result details and exclusions";

export const llamaCppPerformance__results_are_memory_only = (): string => "Os resultados ficam na memória apenas enquanto esta página está aberta. Salve o ZIP antes de sair ou recarregar. Ele contém entradas de teste, texto gerado, raciocínio e medições de tempo.";

export const llamaCppPerformance__runtime_profile = (): string => "Runtime profile";

export const llamaCppPerformance__save_partial_results_zip = (): string => "Salvar resultados parciais em ZIP";

export const llamaCppPerformance__save_zip = (): string => "Save results ZIP";

export const llamaCppPerformance__saved_models = (): string => "Saved models";

export const llamaCppPerformance__search_models = (): string => "Search models";

export const llamaCppPerformance__select_all = (): string => "Select all shown";

export const llamaCppPerformance__speed_investigation = (): string => "Speed investigation";

export const llamaCppPerformance__standard_measurement = (): string => "Standard measurement";

export const llamaCppPerformance__standard_measurement_help = (): string => "Text measurements cover initial load, short input, its continuation, long input, and the same short input again. Text diagnostics also cover tool calls and responses after a tool result. Generating the synthetic tool call has a separate limit of 512 tokens. A separate operation diagnostic runs by default.";

export const llamaCppPerformance__standard_runtime_measurement_help = (): string => "Mede a velocidade de geração e o tempo de resposta com o runtime normal, sem perfilamento da GPU.";

export const llamaCppPerformance__start_measurement = (): string => "Start measurement";

export const llamaCppPerformance__stop_and_return_to_settings = (): string => "Stop and return to settings";

export const llamaCppPerformance__stop_measurement = (): string => "Stop measurement";

export const llamaCppPerformance__stopping = (): string => "Stopping and releasing the runtime…";

export const llamaCppPerformance__text = (): string => 'Text';

export const llamaCppPerformance__trial_status = ({ value }: { value: 'running' | 'succeeded' | 'failed' | 'cancelled' | 'skipped' | 'interrupted' }): string => ({ "running": "Running", "succeeded": "Succeeded", "failed": "Failed", "cancelled": "Cancelled", "skipped": "Skipped", "interrupted": "Interrompido" }[value]);

export const llamaCppPerformance__use_a_16k_long_context_trial = (): string => "Medir com um contexto de 16K";

export const llamaCppPerformance__wait_for_other_work = (): string => "Wait for the current inference, import or model download to finish.";

export const llamaCppPerformance__waiting_for_visible_page = (): string => "Waiting for the page to become visible";

export const llamaCppPerformance__webgpu_buffer_requests_since_previous_checkpoint = (): string => "Bytes de buffers WebGPU solicitados desde a amostra anterior";

export const llamaCppPerformance__webgpu_capacity_unavailable = ({ status }: { status: 'not_used' | 'unsupported' | 'unavailable' }): string => ({
  not_used: "WebGPU não usada",
  unsupported: "Não compatível",
  unavailable: "Indisponível",
}[status]);

export const llamaCppPerformance__workload = (): string => 'Workload';

export const modelGraphDefinitionRegistry__add_files = (): string => "Add files";

export const modelGraphDefinitionRegistry__architecture_is_already_in_use = (): string => "Esta arquitetura já tem uma definição ativa. Desative-a na lista abaixo antes de registrar outra.";

export const modelGraphDefinitionRegistry__changes_apply_to_the_next_request = (): string => "Usage rules apply globally from the next request. Existing chats keep their current controls. A selected graph never silently falls back to the native implementation.";

export const modelGraphDefinitionRegistry__choose_one_definition_per_architecture = (): string => "Várias definições se aplicam à mesma arquitetura. Registre individualmente a que deseja usar.";

export const modelGraphDefinitionRegistry__clear_input = (): string => "Clear input";

export const modelGraphDefinitionRegistry__confirm_native_replacement = (): string => "Replace the native implementation?";

export const modelGraphDefinitionRegistry__copied = (): string => "Copied";

export const modelGraphDefinitionRegistry__copy_definitions = (): string => "Copy definitions";

export const modelGraphDefinitionRegistry__delete_definition = (): string => "Delete definition";

export const modelGraphDefinitionRegistry__delete_definition_question = (): string => "Delete this registered definition and its usage rule?";

export const modelGraphDefinitionRegistry__discard_unsaved_model_graph_input = (): string => "There is unsaved model graph input or connection configuration. Discard it?";

export const modelGraphDefinitionRegistry__download_json = (): string => "Baixar JSON";

export const modelGraphDefinitionRegistry__experimental_model_graph_definitions = (): string => "Experimental model graph definitions";

export const modelGraphDefinitionRegistry__format_may_change_without_migration = (): string => "This format may change without compatibility or automatic migration. Keep a copy of your definitions and the working Naidan version.";

export const modelGraphDefinitionRegistry__input_changed_review_again = (): string => "A entrada foi alterada. Revise as definições e tente novamente.";

export const modelGraphDefinitionRegistry__native_replacement_changes_all_matching_requests = (): string => "This changes all matching model requests, including speed investigations. It does not apply only to the current chat. Failures will stop generation instead of falling back.";

export const modelGraphDefinitionRegistry__no_definitions_registered = (): string => "No definitions registered";

export const modelGraphDefinitionRegistry__objects_can_span_multiple_lines = (): string => "Paste consecutive objects, separated by whitespace if needed. Each object may span multiple lines; do not wrap them in an array.";

export const modelGraphDefinitionRegistry__paste_multiple_json_objects = (): string => "Paste one or more JSON objects";

export const modelGraphDefinitionRegistry__preview = (): string => "Revisar entrada";

export const modelGraphDefinitionRegistry__read_only_registry = (): string => "Saving is unavailable until the registry can be read safely. The saved data has not been replaced.";

export const modelGraphDefinitionRegistry__register_and_use = (): string => "Registrar e usar";

export const modelGraphDefinitionRegistry__register_definitions = (): string => "Registrar todas e usar";

export const modelGraphDefinitionRegistry__register_only = (): string => "Registered only — do not use";

export const modelGraphDefinitionRegistry__registered = (): string => "Registrado";

export const modelGraphDefinitionRegistry__registered_definitions = (): string => "Registered definitions";

export const modelGraphDefinitionRegistry__registration_enables_native_replacement = (): string => "Ao registrar, estas definições são configuradas para substituir a implementação padrão dos modelos correspondentes.";

export const modelGraphDefinitionRegistry__reload_registry = (): string => "Reload registry";

export const modelGraphDefinitionRegistry__replace_from_input = (): string => "Replace with the input";

export const modelGraphDefinitionRegistry__replace_native_implementation = (): string => "Use this definition instead of the native implementation";

export const modelGraphDefinitionRegistry__replacement_requires_new_approval = (): string => "Replacing this definition disables its usage rule. Review and enable the new content separately.";

export const modelGraphDefinitionRegistry__session_only_storage = (): string => "These definitions are stored only for this page session. Copy them before closing Naidan.";

export const modelGraphDefinitionRegistry__source = (): string => "Definition source";

export const modelGraphDefinitionRegistry__unregistered = (): string => "Não registrado";

export const modelGraphDefinitionRegistry__usage_rule = (): string => "Usage rule";

export const modelGraphDefinitionRegistry__use_definition = (): string => "Use definition";

export const modelGraphDefinitionRegistry__use_registered_graphs_before_native_support = (): string => "Registre definições de estruturas de modelos em JSON e escolha qual implementação usar para os modelos correspondentes. As definições são dados; JavaScript externo não é executado.";

export const modelGraphDefinitionRegistry__use_when_architecture_unknown = (): string => "Use when the native architecture is unknown";

export const naidanRpc__add_header = (): string => "Adicionar cabeçalho";

export const naidanRpc__apply_methods = (): string => "Aplicar métodos disponibilizados";

export const naidanRpc__chat = (): string => "Inferência de chat";

export const naidanRpc__check_stop_again = (): string => "Verificar a interrupção novamente";

export const naidanRpc__checking_response = (): string => "Verificando resposta";

export const naidanRpc__checking_stop_status = (): string => "Verificando se as conexões RPC foram interrompidas…";

export const naidanRpc__choose_connection = (): string => "Escolher uma conexão salva";

export const naidanRpc__code = (): string => "Digite o mesmo código de encontro nos dois dispositivos";

export const naidanRpc__code_help = (): string => "Este código serve como ponto de encontro. Verifique o outro dispositivo comparando todo o texto de confirmação por um meio confiável, como uma chamada telefônica. Escolha papéis opostos nos dois dispositivos.";

export const naidanRpc__compare = (): string => "Comparar todo o texto de verificação";

export const naidanRpc__compare_help = (): string => "Compare todos os caracteres por um canal confiável, como uma ligação telefônica. Confirme apenas se todo o texto for igual.";

export const naidanRpc__connect = (): string => "Conectar";

export const naidanRpc__connected = (): string => "Conectado";

export const naidanRpc__connecting = (): string => "Conectando; aguardando o outro dispositivo";

export const naidanRpc__connections = (): string => "Conexões";

export const naidanRpc__disable = (): string => "Desativar Naidan RPC";

export const naidanRpc__disabled = (): string => "Naidan RPC está desativado";

export const naidanRpc__disconnect = (): string => "Desconectar";

export const naidanRpc__disconnect_confirm = (): string => "Desconectar interrompe todas as solicitações que usam esta conexão. Continuar?";

export const naidanRpc__disconnected = (): string => "Desconectado";

export const naidanRpc__enable = (): string => "Ativar Naidan RPC";

export const naidanRpc__enable_first = (): string => "Primeiro, ative o Naidan RPC nas configurações de desenvolvedor.";

export const naidanRpc__failed = (): string => "A operação falhou. Verifique a conexão atual e o estado salvo antes de tentar novamente.";

export const naidanRpc__feature_details = (): string => "Adiciona a aba de configurações Naidan RPC. A ativação não conecta nem inicia a inferência.";

export const naidanRpc__forget = (): string => "Remover conexão salva";

export const naidanRpc__forget_confirm = (): string => "Remover esta conexão e interromper as chamadas que a usam?";

export const naidanRpc__header_name = (): string => "Nome do cabeçalho";

export const naidanRpc__header_value = (): string => "Valor (oculto)";

export const naidanRpc__headers = (): string => "Cabeçalhos da solicitação";

export const naidanRpc__images = (): string => "Geração de imagens";

export const naidanRpc__initiator = (): string => "Iniciar a conexão";

export const naidanRpc__label = (): string => "Nome de exibição (opcional)";

export const naidanRpc__manage = (): string => "Abrir as configurações do Naidan RPC";

export const naidanRpc__matches = (): string => "Todo o texto é igual";

export const naidanRpc__methods_empty = (): string => "Nenhum método é disponibilizado até você ativá-lo explicitamente.";

export const naidanRpc__methods_pending = (): string => "As alterações não foram salvas. As restrições já estão em vigor; as ampliações ainda não estão ativadas.";

export const naidanRpc__native_unavailable = (): string => "Esta versão pode usar um dispositivo remoto, mas não oferecer inferência local.";

export const naidanRpc__new_calls_blocked_waiting_for_completion = (): string => "Novas chamadas estão bloqueadas. Aguardando a conclusão dos trabalhos em andamento.";

export const naidanRpc__new_connection = (): string => "Conectar a um novo dispositivo";

export const naidanRpc__no_connections = (): string => "Não há conexões salvas. Registre uma na aba de configurações Naidan RPC.";

export const naidanRpc__provide = (): string => "O que o outro dispositivo pode usar neste dispositivo por esta conexão";

export const naidanRpc__provide_help = (): string => "Estas configurações permitem que o outro dispositivo use este dispositivo. Elas não controlam o que o outro dispositivo oferece a você.";

export const naidanRpc__refresh = (): string => "Recarregar conexões salvas";

export const naidanRpc__reject = (): string => "Não conectar";

export const naidanRpc__remember = (): string => "Confiar neste dispositivo na próxima vez e salvar esta conexão";

export const naidanRpc__remember_help = (): string => "Conectado. Salvar é opcional, não reconecta automaticamente nem ativa métodos adicionais.";

export const naidanRpc__remove_header = (): string => "Remover cabeçalho";
