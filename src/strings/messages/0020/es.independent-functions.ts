export const llamaCppBrowser__prefill = (): string => "Procesando entrada";

export const llamaCppBrowser__profile = (): string => "Perfil de ejecución";

export const llamaCppBrowser__ready = (): string => "Listo";

export const llamaCppBrowser__refresh_models = (): string => "Actualizar modelos";

export const llamaCppBrowser__release_runtime = (): string => "Liberar entorno";

export const llamaCppBrowser__resident_model_limit_reached = (): string => "El worker no pudo hacer espacio para otro modelo. Libera un modelo en Recursos del motor y vuelve a intentarlo.";

export const llamaCppBrowser__runs_in_your_browser = (): string => "Se ejecuta en tu navegador";

export const llamaCppBrowser__runs_llama_cpp_in_the_browser_and_supports_many_gguf_models = (): string => "Al ejecutar llama.cpp en tu navegador, admite una amplia variedad de modelos GGUF.";

export const llamaCppBrowser__size_not_checked = (): string => "Tamaño sin comprobar";

export const llamaCppBrowser__unavailable_feature = ({ feature }: { feature: string }): string => `No disponible: ${feature}`;

export const llamaCppBrowser__unavailable_in_standalone = (): string => "No disponible en la versión independiente. Use la versión alojada.";

export const llamaCppDiagnostics__chat_sampling = (): string => 'Muestreo de chat';

export const llamaCppDiagnostics__context_tokens = (): string => "Tokens de contexto";

export const llamaCppDiagnostics__go_back = (): string => "Volver";

export const llamaCppDiagnostics__image_bf16_storage = (): string => "Almacenamiento BF16 de imágenes";

export const llamaCppDiagnostics__inference_diagnostics = (): string => "Diagnóstico de inferencia";

export const llamaCppDiagnostics__layer_embedding_placement = ({ placement }: { placement: 'gpu-resident' | 'file-backed' }): string => ({
  'gpu-resident': 'Embeddings por capa en la memoria de la GPU',
  'file-backed': 'Embeddings por capa leídos del archivo',
})[placement];

export const llamaCppDiagnostics__open_diagnostics = (): string => "Abrir diagnóstico";

export const llamaCppDiagnostics__profiling_requires_wasm64_profile = (): string => "El perfilado de GPU requiere el perfil de referencia wasm64/JSPI. Selecciona auto o webgpu-wasm64-jspi en el modo estándar, o restablece los ajustes.";

export const llamaCppDiagnostics__reset_settings = (): string => "Restablecer ajustes";

export const llamaCppDiagnostics__retry_url_update = (): string => "Reintentar actualización de URL";

export const llamaCppDiagnostics__runtime_default = (): string => "Valor predeterminado (sin especificar)";

export const llamaCppDiagnostics__runtime_options = (): string => "Opciones del entorno de ejecución";

export const llamaCppDiagnostics__select_all_saved_models = (): string => "Seleccionar todos los modelos guardados";

export const llamaCppDiagnostics__select_search_results = (): string => "Seleccionar resultados de búsqueda";

export const llamaCppDiagnostics__settings_are_in_the_url = (): string => "Los ajustes modificados, incluidas las notas y los nombres de modelos, se incluyen en la URL. Revísalos antes de compartir. Los resultados no se incluyen.";

export const llamaCppDiagnostics__show_more_results = (): string => "Mostrar más resultados";

export const llamaCppDiagnostics__starting_diagnostics_stops_cpp_engines = (): string => 'Al iniciar el diagnóstico se detienen las inferencias de llama.cpp, stable-diffusion.cpp y speech.cpp y se liberan sus modelos.';

export const llamaCppDiagnostics__stop_and_go_back = (): string => "Detener y volver";

export const llamaCppDiagnostics__swa_cache_url_conflict = ({ parameters }: { parameters: string }): string => `SWA A/B no se puede combinar con estos parámetros de la URL: ${parameters}. Elimínalos o restablece la configuración.`;

export const llamaCppDiagnostics__url_update_failed = (): string => "No se pudo actualizar la URL. La dirección no refleja los ajustes actuales.";

export const llamaCppDiagnostics__use_global_memory_preference = (): string => 'Usar la configuración global';

export const llamaCppPerformance__add_models = (): string => "Add models";

export const llamaCppPerformance__advanced_conditions = (): string => "Detailed conditions";

export const llamaCppPerformance__back_to_settings = (): string => "Back to settings";

export const llamaCppPerformance__checking_profiling_support = (): string => "Comprobando la compatibilidad con el perfilado de GPU…";

export const llamaCppPerformance__clear_selection = (): string => "Clear selection";

export const llamaCppPerformance__compare_qwen4_optimization = (): string => 'Optimización de Qwen4';

export const llamaCppPerformance__completed_trials = (): string => "Completed attempts";

export const llamaCppPerformance__copy_model_list = (): string => "Copy selected model names";

export const llamaCppPerformance__creating_zip = (): string => "Creating ZIP…";

export const llamaCppPerformance__download_requested = (): string => "Download requested. Results remain available for saving again.";

export const llamaCppPerformance__elapsed_ms = (): string => "Total (ms)";

export const llamaCppPerformance__environment_notes = (): string => "Environment / commit / comparison notes";

export const llamaCppPerformance__first_received_ms = (): string => "First received (ms)";

export const llamaCppPerformance__fixed_image_measurement_help = (): string => "Usa una imagen fija de 512 × 512 y hasta 32 tokens de salida. Registra por separado la primera solicitud de imagen y las siguientes con el proyector cargado. Omite las pruebas de imagen en modelos sin esa compatibilidad. El ZIP no contiene los datos de la imagen.";

export const llamaCppPerformance__generation_tokens_per_second = (): string => "Generation (token/s)";

export const llamaCppPerformance__gpu_pass_time_ms = (): string => "Tiempo observado de pases de GPU (ms)";

export const llamaCppPerformance__gpu_profiling = (): string => "Perfilado de GPU";

export const llamaCppPerformance__gpu_profiling_help = (): string => "Mide el tiempo de los shaders con el motor de diagnóstico WebGPU de 64 bits. El perfilado añade sobrecarga, por lo que estas ejecuciones se excluyen de los resúmenes de velocidad normal.";

export const llamaCppPerformance__image_input = (): string => 'Image input';

export const llamaCppPerformance__image_residency = ({ value }: { value: 'cold' | 'warm' }): string => ({ cold: 'Image: initial load', warm: 'Image: resident' }[value]);

export const llamaCppPerformance__image_skip_reason = ({ value }: { value: 'missing-projector' | 'native-no-vision' }): string => ({ 'missing-projector': 'Skipped: no image projector is configured.', 'native-no-vision': 'Skipped: the loaded projector does not support image input.' }[value]);

export const llamaCppPerformance__initial_short_long_or_continuation = ({ value }: { value: 'initial' | 'short' | 'long' | 'continuation' | 'placement' | 'tool-call' | 'tool-continuation' }): string => ({ "placement": 'Operation placement diagnostic', "initial": "Initial response", "short": "Resident / short", "long": "Resident / long", "continuation": "Continuation", 'tool-call': 'Llamada a herramienta', 'tool-continuation': 'Continuación tras el resultado de la herramienta' }[value]);

export const llamaCppPerformance__interrupt_current_and_continue = (): string => "Interrumpir el ensayo actual y continuar";

export const llamaCppPerformance__interrupt_current_help = (): string => "Al interrumpir se conservan los resultados parciales y se omiten las continuaciones dependientes. El siguiente ensayo independiente vuelve a cargar el modelo; detener la medición finaliza toda la ejecución.";

export const llamaCppPerformance__interrupting_and_preparing_next = (): string => "Interrumpiendo y preparando el siguiente ensayo…";

export const llamaCppPerformance__keep_page_visible = (): string => "Keep this tab visible. A hidden-page trial is retained but excluded from the standard summary; the next trial waits for the page to become visible.";

export const llamaCppPerformance__loading_models = (): string => "Loading model list…";

export const llamaCppPerformance__long_context_result = ({ confirmed, input, capacity, kv }: { confirmed: boolean, input: string, capacity: string, kv: string }): string => `${confirmed ? "Decodificación de 16K confirmada" : "Decodificación de 16K sin confirmar"} · tokens de entrada ${input} · contexto efectivo ${capacity} · filas KV con relleno ${kv}`;

export const llamaCppPerformance__maximum_output_tokens = (): string => "Short-input output limit (other cases use smaller limits)";

export const llamaCppPerformance__measure_both = (): string => "Medir ambos";

export const llamaCppPerformance__measure_both_help = (): string => "Ejecuta las pruebas comunes primero con WebGPU normal de 64 bits y después con perfilado de GPU. El modelo se carga por separado en cada ejecución. El perfilado de GPU puede tardar más.";

export const llamaCppPerformance__measure_saved_models = (): string => "Measure loading, prompt processing and generation of saved models. Export results as a ZIP without saving chat history.";

export const llamaCppPerformance__measurement_mode = (): string => "Modo de medición";

export const llamaCppPerformance__memory_and_context = (): string => "Memoria y contexto";

export const llamaCppPerformance__memory_and_context_details = (): string => "Ver desglose";

export const llamaCppPerformance__memory_and_context_metric = ({ metric }: { metric: 'webgpuEnd' | 'wasmEnd' | 'wasmMax' | 'context' | 'checkpoint' | 'weights' | 'state' | 'kv' | 'kvPart' | 'compute' | 'projector' | 'remaining' | 'input' | 'images' | 'reused' | 'outputLimit' | 'output' }): string => ({
  webgpuEnd: "Búferes WebGPU al finalizar",
  wasmEnd: "Memoria lineal de Wasm al finalizar",
  wasmMax: "Máxima capacidad de Wasm observada",
  context: "Uso del contexto de entrada",
  checkpoint: "Punto de observación",
  weights: "Pesos del modelo",
  state: "Estado de inferencia",
  kv: "Caché KV",
  kvPart: "De los cuales, caché KV",
  compute: "Búferes de cálculo",
  projector: "Proyector del modelo",
  remaining: "Capacidad de contexto restante",
  input: "Tokens de entrada",
  images: "Tokens de entrada de imagen",
  reused: "Tokens de entrada reutilizados",
  outputLimit: "Límite efectivo de tokens de salida",
  output: "Tokens de salida",
}[metric]);

export const llamaCppPerformance__memory_checkpoints = (): string => "Puntos de observación de memoria";

export const llamaCppPerformance__model_input = (): string => "Model names or IDs, one per line";

export const llamaCppPerformance__model_input_help = (): string => "Paste multiple saved-model names or IDs. Enter adds the list; Shift+Enter inserts a line. Models must already be stored here; this input never downloads them.";

export const llamaCppPerformance__no_saved_models = (): string => "No saved models. Return to settings to add a model.";

export const llamaCppPerformance__not_collected = (): string => "Not collected";

export const llamaCppPerformance__notes_help = (): string => "Record your Mac model, power mode and the source revision being measured. App version alone does not identify source changes.";

export const llamaCppPerformance__open_speed_investigation = (): string => "Open speed investigation";

export const llamaCppPerformance__operation_diagnostic = (): string => "Collect operation placement metadata";

export const llamaCppPerformance__operation_diagnostic_help = (): string => "Añade un diagnóstico independiente de hasta dos tokens. Registra el tipo y la forma de las operaciones y, cuando es posible, la ubicación de los búferes y la compatibilidad con WebGPU. El diagnóstico se ejecuta sin generación anticipada de Qwen4. Se excluye del resumen de velocidad y no mide los tiempos de los kernels ni el uso exacto de la CPU o la GPU.";

export const llamaCppPerformance__output_preview = (): string => "Output preview (latest excerpt)";

export const llamaCppPerformance__partially_measured_capacity = ({ capacity }: { capacity: string }): string => `${capacity} (parcial)`;

export const llamaCppPerformance__per_request_timeout_minutes = (): string => "Per-request time limit (minutes)";

export const llamaCppPerformance__planned_calls = ({ models, calls }: { models: number; calls: number }): string => `${models} models · ${calls} generations including preparation`;

export const llamaCppPerformance__preparation_or_measurement = ({ value }: { value: 'preparation' | 'measurement' }): string => ({ "preparation": "Preparation", "measurement": "Measurement" }[value]);

export const llamaCppPerformance__profile_checkpoint = ({ stage }: { stage: 'runtime-ready' | 'before-model-load' | 'model-loaded' | 'model-load-failed' | 'context-ready' | 'prefill-start' | 'prefill-complete' | 'decode' | 'generation-complete' | 'generation-interrupted' | 'generation-cleaned' | 'model-released' | 'runtime-released' | 'measurement-ended' | 'prefill' | 'checkpoint' | 'other' }): string => ({
  'runtime-ready': "Entorno listo",
  'before-model-load': "Antes de cargar el modelo",
  'model-loaded': "Modelo cargado",
  'model-load-failed': "Error al cargar el modelo",
  'context-ready': "Contexto listo",
  'prefill-start': "Inicio del prellenado",
  'prefill-complete': "Fin del prellenado",
  decode: "Decodificación",
  'generation-complete': "Generación finalizada",
  'generation-interrupted': "Generación interrumpida",
  'generation-cleaned': "Limpieza finalizada",
  'model-released': "Modelo liberado",
  'runtime-released': "Entorno liberado",
  'measurement-ended': "Medición finalizada",
  prefill: "Prellenado",
  checkpoint: "Punto de control de caché",
  other: "Otros",
}[stage]);

export const llamaCppPerformance__profiling_requires_hosted_mode = (): string => "El perfilado de GPU solo está disponible en el modo Hosted. Standalone no incluye el motor de diagnóstico.";

export const llamaCppPerformance__profiling_runtime_not_installed = (): string => "El paquete de ejecución instalado no incluye el perfilado de GPU. Actualiza a un artefacto de browser-inference-core que contenga el perfil de diagnóstico para habilitarlo.";

export const llamaCppPerformance__qwen4_comparison_uses_matched_sampling = (): string => "Las comparaciones de texto normal usan el muestreo predeterminado del chat y la misma semilla aleatoria en ambas pruebas. Con la optimización de Qwen4 activa, el uso de la generación anticipada depende de la entrada y de la configuración de ejecución.";

export function llamaCppPerformance__qwen4_optimization_status({ state }: { state: 'option-on' | 'option-off' | 'checking' | 'planned-on' | 'planned-off' | 'profile-unavailable' | 'compare-off-first' | 'compare-on-first' | 'using' | 'using-placement' | 'using-single-token' | 'using-lookahead' | 'off' | 'fallback' }) {
  return {
    'option-on': 'Activada',
    'option-off': 'Desactivada',
    'checking': 'Comprobando el ajuste de optimización de Qwen4…',
    'planned-on': 'La optimización de Qwen4 está activada para los modelos compatibles',
    'planned-off': 'La optimización de Qwen4 está desactivada para esta prueba',
    'profile-unavailable': 'La optimización de Qwen4 está desactivada en este perfil de ejecución',
    'compare-off-first': 'Comparar la optimización de Qwen4 (desactivada → activada)',
    'compare-on-first': 'Comparar la optimización de Qwen4 (activada → desactivada)',
    'using': 'La optimización de Qwen4 está activada para este modelo',
    'using-placement': 'La optimización del modelo Qwen4 está activa. Este diagnóstico no usa generación anticipada.',
    'using-single-token': 'La optimización de Qwen4 está activa. Se eligió generar un token a la vez sin anticipación.',
    'using-lookahead': 'La optimización de Qwen4 está activa. Se usó la generación anticipada.',
    'off': 'La optimización de Qwen4 está desactivada',
    'fallback': 'Ruta estándar de Qwen4',
  }[state];
}

export const llamaCppPerformance__refresh_models = (): string => "Refresh models";

export const llamaCppPerformance__remove_model = (): string => "Remove";

export const llamaCppPerformance__repeats = (): string => "Measurement blocks";

export const llamaCppPerformance__replace_results_and_measure = (): string => "Replace results and start a new measurement";

export const llamaCppPerformance__result_details = (): string => "Result details and exclusions";

export const llamaCppPerformance__results_are_memory_only = (): string => "Los resultados permanecen en memoria solo mientras esta página está abierta. Guarda el ZIP antes de salir o recargar. Incluye entradas de prueba, texto generado, razonamiento y mediciones de tiempo.";

export const llamaCppPerformance__runtime_profile = (): string => "Runtime profile";

export const llamaCppPerformance__save_partial_results_zip = (): string => "Guardar resultados parciales en ZIP";

export const llamaCppPerformance__save_zip = (): string => "Save results ZIP";

export const llamaCppPerformance__saved_models = (): string => "Saved models";

export const llamaCppPerformance__search_models = (): string => "Search models";

export const llamaCppPerformance__select_all = (): string => "Select all shown";

export const llamaCppPerformance__speed_investigation = (): string => "Speed investigation";

export const llamaCppPerformance__standard_measurement = (): string => "Standard measurement";

export const llamaCppPerformance__standard_measurement_help = (): string => "Text measurements cover initial load, short input, its continuation, long input, and the same short input again. Text diagnostics also cover tool calls and responses after a tool result. Generating the synthetic tool call has a separate limit of 512 tokens. A separate operation diagnostic runs by default.";

export const llamaCppPerformance__standard_runtime_measurement_help = (): string => "Mide la velocidad de generación y el tiempo de respuesta con el motor normal, sin perfilado de GPU.";

export const llamaCppPerformance__start_measurement = (): string => "Start measurement";

export const llamaCppPerformance__stop_and_return_to_settings = (): string => "Stop and return to settings";

export const llamaCppPerformance__stop_measurement = (): string => "Stop measurement";

export const llamaCppPerformance__stopping = (): string => "Stopping and releasing the runtime…";

export const llamaCppPerformance__text = (): string => 'Text';

export const llamaCppPerformance__trial_status = ({ value }: { value: 'running' | 'succeeded' | 'failed' | 'cancelled' | 'skipped' | 'interrupted' }): string => ({ "running": "Running", "succeeded": "Succeeded", "failed": "Failed", "cancelled": "Cancelled", "skipped": "Skipped", "interrupted": "Interrumpido" }[value]);

export const llamaCppPerformance__use_a_16k_long_context_trial = (): string => "Medir con un contexto de 16K";

export const llamaCppPerformance__wait_for_other_work = (): string => "Wait for the current inference, import or model download to finish.";

export const llamaCppPerformance__waiting_for_visible_page = (): string => "Waiting for the page to become visible";

export const llamaCppPerformance__webgpu_buffer_requests_since_previous_checkpoint = (): string => "Bytes de búfer WebGPU solicitados desde la muestra anterior";

export const llamaCppPerformance__webgpu_capacity_unavailable = ({ status }: { status: 'not_used' | 'unsupported' | 'unavailable' }): string => ({
  not_used: "WebGPU sin usar",
  unsupported: "No compatible",
  unavailable: "No disponible",
}[status]);

export const llamaCppPerformance__workload = (): string => 'Workload';

export const modelGraphDefinitionRegistry__add_files = (): string => "Add files";

export const modelGraphDefinitionRegistry__architecture_is_already_in_use = (): string => "Esta arquitectura ya tiene una definición activa. Desactívala en la lista inferior antes de registrar otra.";

export const modelGraphDefinitionRegistry__changes_apply_to_the_next_request = (): string => "Usage rules apply globally from the next request. Existing chats keep their current controls. A selected graph never silently falls back to the native implementation.";

export const modelGraphDefinitionRegistry__choose_one_definition_per_architecture = (): string => "Varias definiciones corresponden a la misma arquitectura. Registra por separado la que quieras usar.";

export const modelGraphDefinitionRegistry__clear_input = (): string => "Clear input";

export const modelGraphDefinitionRegistry__confirm_native_replacement = (): string => "Replace the native implementation?";

export const modelGraphDefinitionRegistry__copied = (): string => "Copied";

export const modelGraphDefinitionRegistry__copy_definitions = (): string => "Copy definitions";

export const modelGraphDefinitionRegistry__delete_definition = (): string => "Delete definition";

export const modelGraphDefinitionRegistry__delete_definition_question = (): string => "Delete this registered definition and its usage rule?";

export const modelGraphDefinitionRegistry__discard_unsaved_model_graph_input = (): string => "There is unsaved model graph input or connection configuration. Discard it?";

export const modelGraphDefinitionRegistry__download_json = (): string => "Descargar JSON";

export const modelGraphDefinitionRegistry__experimental_model_graph_definitions = (): string => "Experimental model graph definitions";

export const modelGraphDefinitionRegistry__format_may_change_without_migration = (): string => "This format may change without compatibility or automatic migration. Keep a copy of your definitions and the working Naidan version.";

export const modelGraphDefinitionRegistry__input_changed_review_again = (): string => "La entrada ha cambiado. Revisa las definiciones e inténtalo de nuevo.";

export const modelGraphDefinitionRegistry__native_replacement_changes_all_matching_requests = (): string => "This changes all matching model requests, including speed investigations. It does not apply only to the current chat. Failures will stop generation instead of falling back.";

export const modelGraphDefinitionRegistry__no_definitions_registered = (): string => "No definitions registered";

export const modelGraphDefinitionRegistry__objects_can_span_multiple_lines = (): string => "Paste consecutive objects, separated by whitespace if needed. Each object may span multiple lines; do not wrap them in an array.";

export const modelGraphDefinitionRegistry__paste_multiple_json_objects = (): string => "Paste one or more JSON objects";

export const modelGraphDefinitionRegistry__preview = (): string => "Revisar entrada";

export const modelGraphDefinitionRegistry__read_only_registry = (): string => "Saving is unavailable until the registry can be read safely. The saved data has not been replaced.";

export const modelGraphDefinitionRegistry__register_and_use = (): string => "Registrar y usar";

export const modelGraphDefinitionRegistry__register_definitions = (): string => "Registrar todas y usar";

export const modelGraphDefinitionRegistry__register_only = (): string => "Registered only — do not use";

export const modelGraphDefinitionRegistry__registered = (): string => "Registrado";

export const modelGraphDefinitionRegistry__registered_definitions = (): string => "Registered definitions";

export const modelGraphDefinitionRegistry__registration_enables_native_replacement = (): string => "Al registrarlas, estas definiciones se configuran para sustituir la implementación estándar de los modelos correspondientes.";

export const modelGraphDefinitionRegistry__reload_registry = (): string => "Reload registry";

export const modelGraphDefinitionRegistry__replace_from_input = (): string => "Replace with the input";

export const modelGraphDefinitionRegistry__replace_native_implementation = (): string => "Use this definition instead of the native implementation";

export const modelGraphDefinitionRegistry__replacement_requires_new_approval = (): string => "Replacing this definition disables its usage rule. Review and enable the new content separately.";

export const modelGraphDefinitionRegistry__session_only_storage = (): string => "These definitions are stored only for this page session. Copy them before closing Naidan.";

export const modelGraphDefinitionRegistry__source = (): string => "Definition source";

export const modelGraphDefinitionRegistry__unregistered = (): string => "Sin registrar";

export const modelGraphDefinitionRegistry__usage_rule = (): string => "Usage rule";

export const modelGraphDefinitionRegistry__use_definition = (): string => "Use definition";

export const modelGraphDefinitionRegistry__use_registered_graphs_before_native_support = (): string => "Registra definiciones de estructuras de modelos en JSON y elige qué implementación usar para los modelos correspondientes. Las definiciones son datos; no se ejecuta JavaScript externo.";

export const modelGraphDefinitionRegistry__use_when_architecture_unknown = (): string => "Use when the native architecture is unknown";

export const naidanRpc__add_header = (): string => "Añadir encabezado";

export const naidanRpc__apply_methods = (): string => "Aplicar métodos disponibles para el otro dispositivo";

export const naidanRpc__chat = (): string => "Inferencia de chat";

export const naidanRpc__check_stop_again = (): string => "Volver a comprobar la detención";

export const naidanRpc__checking_response = (): string => "Comprobando respuesta";

export const naidanRpc__checking_stop_status = (): string => "Comprobando si las conexiones RPC se han detenido…";

export const naidanRpc__choose_connection = (): string => "Elegir una conexión guardada";

export const naidanRpc__code = (): string => "Introduce el mismo código de encuentro en ambos dispositivos";

export const naidanRpc__code_help = (): string => "Este código sirve como punto de encuentro. Verifica al otro dispositivo comparando todo el texto de confirmación por un canal de confianza, como una llamada telefónica. Elige roles opuestos en los dos dispositivos.";

export const naidanRpc__compare = (): string => "Comparar todo el texto de verificación";

export const naidanRpc__compare_help = (): string => "Compara todos los caracteres por un canal de confianza, como una llamada telefónica. Confirma solo si coincide todo el texto.";

export const naidanRpc__connect = (): string => "Conectar";

export const naidanRpc__connected = (): string => "Conectado";

export const naidanRpc__connecting = (): string => "Conectando; esperando al otro dispositivo";

export const naidanRpc__connections = (): string => "Conexiones";

export const naidanRpc__disable = (): string => "Desactivar Naidan RPC";

export const naidanRpc__disabled = (): string => "Naidan RPC está desactivado";

export const naidanRpc__disconnect = (): string => "Desconectar";

export const naidanRpc__disconnect_confirm = (): string => "Al desconectar se detendrán todas las solicitudes que usen esta conexión. ¿Continuar?";

export const naidanRpc__disconnected = (): string => "Desconectado";

export const naidanRpc__enable = (): string => "Activar Naidan RPC";

export const naidanRpc__enable_first = (): string => "Primero activa Naidan RPC en los ajustes de desarrollador.";

export const naidanRpc__failed = (): string => "La operación ha fallado. Revisa la conexión actual y el estado guardado antes de reintentarlo.";

export const naidanRpc__feature_details = (): string => "Añade la pestaña de ajustes Naidan RPC. Activarlo no conecta ni inicia la inferencia.";

export const naidanRpc__forget = (): string => "Eliminar conexión guardada";

export const naidanRpc__forget_confirm = (): string => "¿Eliminar esta conexión y detener las llamadas que la usan?";

export const naidanRpc__header_name = (): string => "Nombre del encabezado";

export const naidanRpc__header_value = (): string => "Valor (oculto)";

export const naidanRpc__headers = (): string => "Encabezados de solicitud";

export const naidanRpc__images = (): string => "Generación de imágenes";

export const naidanRpc__initiator = (): string => "Iniciar la conexión";

export const naidanRpc__label = (): string => "Nombre para mostrar (opcional)";

export const naidanRpc__manage = (): string => "Abrir los ajustes de Naidan RPC";

export const naidanRpc__matches = (): string => "Todo el texto coincide";

export const naidanRpc__methods_empty = (): string => "No se ofrece ningún método hasta que lo actives explícitamente.";

export const naidanRpc__methods_pending = (): string => "Los cambios no se han guardado. Las restricciones ya están vigentes; las ampliaciones aún no están activadas.";

export const naidanRpc__native_unavailable = (): string => "Esta versión puede usar un dispositivo remoto, pero no ofrecer inferencia local.";

export const naidanRpc__new_calls_blocked_waiting_for_completion = (): string => "Se han bloqueado las nuevas llamadas. Esperando a que finalicen las tareas en curso.";

export const naidanRpc__new_connection = (): string => "Conectar con un nuevo dispositivo";

export const naidanRpc__no_connections = (): string => "No hay conexiones guardadas. Registra una en la pestaña de ajustes Naidan RPC.";

export const naidanRpc__provide = (): string => "Qué puede usar el otro dispositivo en este a través de esta conexión";

export const naidanRpc__provide_help = (): string => "Estos ajustes permiten al otro dispositivo usar este dispositivo. No controlan lo que el otro dispositivo te ofrece.";

export const naidanRpc__refresh = (): string => "Recargar conexiones guardadas";

export const naidanRpc__reject = (): string => "No conectar";

export const naidanRpc__remember = (): string => "Confiar en este dispositivo la próxima vez y guardar esta conexión";

export const naidanRpc__remember_help = (): string => "Conectado. Guardar es opcional, no reconecta automáticamente ni activa métodos adicionales.";

export const naidanRpc__remove_header = (): string => "Eliminar encabezado";
