export const LlamaCppBrowserErrorDetails__error_details = (): string => "Detalles del error";

export const LlamaCppBrowserFirefoxWebGpuWarning__firefox_webgpu_can_slow_model_execution = (): string => (
  'Un problema conocido en la implementación de WebGPU de Firefox puede ralentizar considerablemente la ejecución del modelo.'
);

export const LlamaCppBrowserFirefoxWebGpuWarning__gpu_completion_timer_polling = (): string => (
  'Describe los retrasos en las notificaciones de finalización de la GPU causados por consultas periódicas.'
);

export const LlamaCppBrowserFirefoxWebGpuWarning__gpu_readback_latency_report = (): string => (
  'Informe de reproducción de la lectura lenta de datos de la GPU con mapAsync().'
);

export const LlamaCppBrowserFirefoxWebGpuWarning__mozilla_bug_reports_in_english = (): string => 'Informes de errores de Mozilla (en inglés)';

export const LlamaCppBrowserFirefoxWebGpuWarning__recommend_chromium_for_faster_performance = (): string => (
  'Para una ejecución más rápida, recomendamos un navegador basado en Chromium, como Chrome, Edge o Brave.'
);

export const LlamaCppBrowserFirefoxWebGpuWarning__technical_details = (): string => 'Detalles técnicos';

export const LlamaCppBrowserHuggingFaceManager__about_hours_and_minutes_remaining = ({ hours, minutes }: { hours: number, minutes: number }): string => `Quedan unas ${hours} h ${minutes} min`;

export const LlamaCppBrowserHuggingFaceManager__about_hours_remaining = ({ hours }: { hours: number }): string => `Quedan unas ${hours} h`;

export const LlamaCppBrowserHuggingFaceManager__about_minutes_remaining = ({ minutes }: { minutes: number }): string => `Quedan unos ${minutes} min`;

export const LlamaCppBrowserHuggingFaceManager__about_seconds_remaining = ({ seconds }: { seconds: number }): string => `Quedan unos ${seconds} segundos`;

export const LlamaCppBrowserHuggingFaceManager__another_download_already_exists = (): string => "Ya existe otra descarga para este repositorio. Cancélala y elimínala antes de iniciar esta descarga.";

export const LlamaCppBrowserHuggingFaceManager__cancel_and_delete = (): string => "Cancelar y eliminar";

export const LlamaCppBrowserHuggingFaceManager__check_model = (): string => "Comprobar modelo";

export const LlamaCppBrowserHuggingFaceManager__checking_model = (): string => "Comprobando modelo";

export const LlamaCppBrowserHuggingFaceManager__choose_between_variants_in_download_details = (): string => "Hay varias variantes disponibles. Elige una en los detalles de la descarga.";

export const LlamaCppBrowserHuggingFaceManager__choose_companion_file = (): string => "Elegir un archivo complementario";

export const LlamaCppBrowserHuggingFaceManager__choose_model_files = (): string => "Elegir archivos del modelo";

export const LlamaCppBrowserHuggingFaceManager__companion_file = (): string => "Archivo complementario";

export const LlamaCppBrowserHuggingFaceManager__copy_failed = (): string => "No se pudo copiar. Selecciona la URL para copiarla manualmente.";

export const LlamaCppBrowserHuggingFaceManager__copy_url = (): string => "Copiar URL";

export const LlamaCppBrowserHuggingFaceManager__download = (): string => "Descargar";

export const LlamaCppBrowserHuggingFaceManager__download_companion_files_for_supported_models = (): string => "Incluir archivos complementarios para modelos multimodales. Las entradas disponibles dependen del modelo y de la aplicación.";

export const LlamaCppBrowserHuggingFaceManager__download_details = (): string => "Detalles de la descarga";

export const LlamaCppBrowserHuggingFaceManager__download_failed_retry_or_resume = (): string => "La operación falló. Inténtalo de nuevo o reanuda la descarga.";

export const LlamaCppBrowserHuggingFaceManager__download_paused = (): string => "Descarga en pausa";

export const LlamaCppBrowserHuggingFaceManager__downloaded = (): string => "Descargado";

export const LlamaCppBrowserHuggingFaceManager__downloading_model = (): string => "Descargando modelo";

export const LlamaCppBrowserHuggingFaceManager__estimating_remaining_time = (): string => "Calculando el tiempo restante…";

export const LlamaCppBrowserHuggingFaceManager__link_to_open_in_naidan = (): string => "Enlace para abrir en Naidan";

export const LlamaCppBrowserHuggingFaceManager__model_files_already_exist = (): string => "Ya existen archivos del modelo para este repositorio. Elimina el modelo existente antes de volver a descargarlo.";

export const LlamaCppBrowserHuggingFaceManager__model_size = ({ size }: { size: string }): string => `Modelo ${size}`;

export const LlamaCppBrowserHuggingFaceManager__model_size_choose_an_additional_file_to_see_the_total = (): string => "Tamaño del modelo; selecciona un archivo adicional para ver el total.";

export const LlamaCppBrowserHuggingFaceManager__model_variant = (): string => "Variante del modelo";

export const LlamaCppBrowserHuggingFaceManager__multimodal_quantization = (): string => "Cuantización multimodal";

export const LlamaCppBrowserHuggingFaceManager__multimodal_support = (): string => "Compatibilidad multimodal";

export const LlamaCppBrowserHuggingFaceManager__no_companion_files_available = (): string => "Este repositorio no contiene archivos complementarios multimodales.";

export const LlamaCppBrowserHuggingFaceManager__no_complete_gguf_models_found = (): string => "No se encontraron modelos GGUF completos";

export const LlamaCppBrowserHuggingFaceManager__pause = (): string => "Pausar";

export const LlamaCppBrowserHuggingFaceManager__performing_final_checks = (): string => "Realizando las comprobaciones finales…";

export const LlamaCppBrowserHuggingFaceManager__quantization = (): string => "Cuantización";

export const LlamaCppBrowserHuggingFaceManager__requested_variant_needs_selection = (): string => "No se pudo seleccionar de forma inequívoca la variante solicitada. Selecciona una variante del modelo.";

export const LlamaCppBrowserHuggingFaceManager__resume = (): string => "Reanudar";

export const LlamaCppBrowserHuggingFaceManager__shared_multimodal_file_conflict = (): string => "Ya existe un archivo multimodal diferente. Usa el archivo existente o elimínalo antes de elegir otro.";

export const LlamaCppBrowserHuggingFaceManager__total_download_size = (): string => "Tamaño total de descarga";

export const LlamaCppBrowserHuggingFaceManager__unspecified_quantization = (): string => "Cuantización sin especificar";

export const LlamaCppBrowserHuggingFaceManager__url_copied = (): string => "URL copiada.";

export const LlamaCppBrowserHuggingFaceSearch__architecture = (): string => "Arquitectura";

export const LlamaCppBrowserHuggingFaceSearch__check_model = (): string => "Comprobar modelo";

export const LlamaCppBrowserHuggingFaceSearch__choose = (): string => "Elegir";

export const LlamaCppBrowserHuggingFaceSearch__could_not_load_more_models_try_again = (): string => "No se pudieron cargar más modelos. Inténtalo de nuevo.";

export const LlamaCppBrowserHuggingFaceSearch__could_not_search_models_try_again = (): string => "No se pudieron buscar los modelos. Inténtalo de nuevo.";

export const LlamaCppBrowserHuggingFaceSearch__downloads = (): string => "Descargas";

export const LlamaCppBrowserHuggingFaceSearch__enter_a_valid_parameter_range = (): string => "Introduce un rango válido con números no negativos. El mínimo no debe superar el máximo.";

export const LlamaCppBrowserHuggingFaceSearch__filters = (): string => "Filtros de búsqueda";

export const LlamaCppBrowserHuggingFaceSearch__find_or_open_models_on_hugging_face = (): string => "Buscar o abrir modelos en Hugging Face";

export const LlamaCppBrowserHuggingFaceSearch__likes = (): string => "Me gusta";

export const LlamaCppBrowserHuggingFaceSearch__loading_more_models = (): string => "Cargando más modelos…";

export const LlamaCppBrowserHuggingFaceSearch__new_results_start_here = (): string => "Los nuevos resultados empiezan aquí";

export const LlamaCppBrowserHuggingFaceSearch__no_models_found = (): string => "No se encontraron modelos.";

export const LlamaCppBrowserHuggingFaceSearch__open_repository_on_hugging_face = ({ repository }: { repository: string }): string => `Abrir ${repository} en Hugging Face`;

export const LlamaCppBrowserHuggingFaceSearch__parameters = (): string => "Parámetros";

export const LlamaCppBrowserHuggingFaceSearch__results_for = ({ query }: { query: string }): string => `Resultados de «${query}»`;

export const LlamaCppBrowserHuggingFaceSearch__search = (): string => "Buscar";

export const LlamaCppBrowserHuggingFaceSearch__search_by_model_name_or_paste_a_url = (): string => "Busca por nombre del modelo o pega una URL";

export const LlamaCppBrowserHuggingFaceSearch__searching_models = (): string => "Buscando modelos…";

export const LlamaCppBrowserHuggingFaceSearch__select_a_repository_to_check_model_files = (): string => "Selecciona un repositorio para comprobar sus archivos de modelo.";

export const LlamaCppBrowserHuggingFaceSearch__show_more = (): string => "Mostrar más";

export const LlamaCppBrowserHuggingFaceSearch__show_trending_models = (): string => "Mostrar modelos en tendencia";

export const LlamaCppBrowserHuggingFaceSearch__task = (): string => "Tarea";

export const LlamaCppBrowserHuggingFaceSearch__updated = ({ time }: { time: string }): string => `Actualizado ${time}`;

export const LlamaCppBrowserImportedModelRow__details = (): string => "Detalles";

export const LlamaCppBrowserImportedModelRow__file = (): string => "Archivo";

export const LlamaCppBrowserImportedModelRow__folder = (): string => "Carpeta";

export const LlamaCppBrowserImportedModelRow__model_id = (): string => 'ID del modelo';

export const LlamaCppBrowserImportedModelRow__remove_temporary_model = (): string => "Quitar modelo temporal";

export const LlamaCppBrowserImportedModelRow__repository = (): string => "Repositorio";

export const LlamaCppBrowserImportedModelRow__temporary = (): string => "Temporal";

export const LlamaCppBrowserLocalFileRecovery__choose_the_added_model_from_the_model_list = (): string => 'After adding files or linking a folder, choose the model from the model list.';

export const LlamaCppBrowserLocalFileRecovery__could_not_open_local_model_files = (): string => 'Could not open the local model files.';

export const LlamaCppBrowserLocalFileRecovery__use_downloaded_gguf_files_or_link_a_model_folder = (): string => 'Load downloaded GGUF files or link a folder containing your models.';

export const LlamaCppBrowserLocalFileRecovery__use_local_model_files = (): string => 'Use local model files';

export const LlamaCppBrowserLocalFiles__copy_model_files_into_the_browser = (): string => "Copiar los archivos del modelo al navegador";

export const LlamaCppBrowserLocalFiles__no_gguf_files = (): string => "No se encontraron archivos GGUF que se pudieran añadir.";

export const LlamaCppBrowserLocalFiles__save_in_browser = (): string => "Los archivos añadidos se guardan en este navegador.";

export const LlamaCppBrowserLocalFiles__start_now_and_save_in_background = (): string => "Empieza a usar los archivos originales mientras se crea una copia en este navegador.";

export const LlamaCppBrowserLocalFiles__start_without_copying_and_save_later = (): string => "Empieza sin copiar archivos y guarda una copia en el navegador después.";

export const LlamaCppBrowserLocalFiles__use_until_page_closes = (): string => "Puedes usar los archivos añadidos mientras esta página esté abierta.";

export const LlamaCppBrowserMemorySettings__applies_when_a_model_loads = (): string => 'Se aplica al cargar un modelo. El efecto depende del modelo y del dispositivo. Para aplicar el cambio de inmediato, descarga el modelo de la memoria y vuelve a cargarlo.';

export const LlamaCppBrowserMemorySettings__balanced = (): string => 'Equilibrado';

export const LlamaCppBrowserMemorySettings__could_not_save_memory_preference = (): string => 'No se pudo guardar la preferencia de memoria del modelo.';

export const LlamaCppBrowserMemorySettings__memory_saving = (): string => 'Ahorrar memoria';

export const LlamaCppBrowserMemorySettings__model_memory_preference = (): string => 'Preferencia de memoria del modelo';

export const LlamaCppBrowserMemorySettings__speed_priority = (): string => 'Priorizar la velocidad';

export const LlamaCppBrowserModelAction__create_a_chat_close_settings_and_open_it = (): string => "Crea un chat, cierra la configuración y abre el chat.";

export const LlamaCppBrowserModelAction__create_chat_group = (): string => "Crear grupo de chats";

export const LlamaCppBrowserModelAction__model_actions = (): string => "Acciones del modelo";

export const LlamaCppBrowserModelAction__set_this_model_as_the_global_default = (): string => "Establece este modelo como predeterminado global.";

export const LlamaCppBrowserModelLaunchEntry__check_the_model_link = (): string => "Revisar el enlace del modelo";

export const LlamaCppBrowserModelLaunchEntry__enter_owner_model_or_a_model_page_url = (): string => "Introduce owner/model o la URL de una página de modelo";

export const LlamaCppBrowserModelLaunchEntry__repository_or_hugging_face_model_url = (): string => "Repositorio o URL de modelo de Hugging Face";

export const LlamaCppBrowserModelLaunchPrivacy__browser_not_cloud_or_native_server = (): string => "No necesitas instalar una aplicación nativa ni configurar un servidor de inferencia local.";

export const LlamaCppBrowserModelLaunchPrivacy__inference_in_this_browser = (): string => "La inferencia se ejecuta en este navegador, no en la nube.";

export const LlamaCppBrowserModelLaunchPrivacy__model_files_are_downloaded = (): string => "Los archivos del modelo se guardan en el navegador de este dispositivo. La descarga utiliza la red.";

export const LlamaCppBrowserModelLaunchPrivacy__model_files_from_hugging_face = (): string => "Archivos del modelo desde Hugging Face";

export const LlamaCppBrowserModelLaunchPrivacy__no_apps_or_servers = (): string => "Sin otra aplicación ni servidor";

export const LlamaCppBrowserModelLaunchPrivacy__runs_on_your_device = (): string => "En tu dispositivo, dentro de tu navegador";

export const LlamaCppBrowserModelLaunchPrivacy__tools_and_other_connections = (): string => "Esto describe la inferencia con este modelo. Las herramientas y otras conexiones de modelos pueden usar la red.";

export const LlamaCppBrowserModelLaunch__chat_settings_changed = (): string => "Este chat usa otros ajustes. El enlace no los sobrescribirá.";

export const LlamaCppBrowserModelLaunch__checking_model = (): string => "Comprobando el modelo…";

export const LlamaCppBrowserModelLaunch__companion_needs_selection = (): string => "Debes elegir un archivo complementario. Revisa los archivos en los ajustes.";

export const LlamaCppBrowserModelLaunch__could_not_prepare_model = (): string => "No se pudo preparar el modelo. Reintenta o revisa los archivos en los ajustes.";

export const LlamaCppBrowserModelLaunch__global_defaults_not_saved = (): string => "El grupo de chats está listo, pero no se pudieron guardar los valores globales.";

export const LlamaCppBrowserModelLaunch__initializing_runtime_and_context = ({ stage }: { stage: 'runtime' | 'model-files' | 'projector' | 'context' | 'context-retry' | 'context-check' | 'lookahead' | undefined }): string => {
  switch (stage) {
  case 'runtime': return "Preparando el entorno de ejecución…";
  case 'model-files': return "Abriendo los archivos del modelo…";
  case 'projector': return "Cargando el modelo auxiliar…";
  case 'context': return "Inicializando el contexto del modelo…";
  case 'context-retry': return "Reintentando la inicialización del contexto…";
  case 'context-check': return "Comprobando la caché del contexto…";
  case 'lookahead': return "Preparando la generación anticipada…";
  case undefined: return "Inicializando el entorno de ejecución y el contexto del modelo…";
  }
};

export const LlamaCppBrowserModelLaunch__loading_model = (): string => "Cargando el modelo…";

export const LlamaCppBrowserModelLaunch__loading_model_weights = (): string => "Cargando los pesos del modelo";

export const LlamaCppBrowserModelLaunch__model_link_could_not_be_opened = (): string => "No se pudo abrir este enlace. Comprueba el repositorio y la variante e inténtalo de nuevo.";

export const LlamaCppBrowserModelLaunch__model_not_ready = (): string => "El modelo enlazado no está listo. Descarga o repara sus archivos antes de enviar.";

export const LlamaCppBrowserModelLaunch__no_installation_or_environment_setup = (): string => "Sin instalación ni configuración.";

export const LlamaCppBrowserModelLaunch__quantization = (): string => "Cuantización";

export const LlamaCppBrowserModelLaunch__ready_when_you_are = (): string => "Todo listo para conversar.";

export const LlamaCppBrowserModelLaunch__refresh_choices = (): string => "Comprobar variantes disponibles";

export const LlamaCppBrowserModelLaunch__retry = (): string => "Reintentar";

export const LlamaCppBrowserModelLaunch__runs_privately_in_your_browser = (): string => "En privado, en tu navegador";

export const LlamaCppBrowserModelLaunch__unavailable_here = (): string => "Este entorno no permite ejecutar el modelo. Consulta los ajustes.";

export const LlamaCppBrowserModelLaunch__variant_not_found = (): string => "La variante solicitada no existe o es ambigua. No se seleccionó otra.";

export const LlamaCppBrowserModelLibrary__could_not_create_or_open_chat_group = (): string => "No se pudo crear o abrir el grupo de chats. Inténtalo de nuevo.";

export const LlamaCppBrowserModelLibrary__dismiss_just_added_models = (): string => "Ocultar los modelos recién añadidos";

export const LlamaCppBrowserModelLibrary__just_added_models = (): string => "Modelos recién añadidos";

export const LlamaCppBrowserModelLibrary__search_models = (): string => 'Buscar modelos';

export const LlamaCppBrowserModelParameterFilter__at_least = (): string => "Como mínimo";

export const LlamaCppBrowserModelParameterFilter__at_least_parameters = ({ count }: { count: string }): string => `Al menos ${count}B`;

export const LlamaCppBrowserModelParameterFilter__at_most = (): string => "Como máximo";

export const LlamaCppBrowserModelParameterFilter__maximum_parameters_in_billions = (): string => "Parámetros máximos (B)";

export const LlamaCppBrowserModelParameterFilter__minimum_parameters_in_billions = (): string => "Parámetros mínimos (B)";

export const LlamaCppBrowserModelParameterFilter__no_maximum = (): string => "Sin máximo";

export const LlamaCppBrowserModelParameterFilter__no_minimum = (): string => "Sin mínimo";

export const LlamaCppBrowserModelParameterFilter__no_parameter_limit = (): string => "Sin límite";

export const LlamaCppBrowserModelParameterFilter__parameter_count_in_billions = (): string => "Número de parámetros (B)";

export const LlamaCppBrowserModelParameterFilter__parameters_between = ({ minimum, maximum }: { minimum: string, maximum: string }): string => `${minimum}–${maximum}B`;

export const LlamaCppBrowserModelParameterFilter__up_to_parameters = ({ count }: { count: string }): string => `Hasta ${count}B`;

export const LlamaCppBrowserNgramTableSelect__ngram_table = (): string => 'Tabla de n-gramas';

export const LlamaCppBrowserQuantizationPicker__could_not_fetch_options = (): string => "No se pudieron obtener las opciones. Inténtalo de nuevo.";

export const LlamaCppBrowserQuantizationPicker__fetch_options = (): string => "Obtener opciones";

export const LlamaCppBrowserQuantizationPicker__fetching_options = (): string => "Obteniendo opciones…";

export const LlamaCppBrowserRepositoryLayout__confirm_folder_layout = (): string => "Confirmar la estructura de carpetas";

export const LlamaCppBrowserRepositoryLayout__keep_models_and_companion_files_in_the_same_repository = (): string => "Los modelos y sus archivos complementarios solo se combinan dentro del mismo repositorio.";

export const LlamaCppBrowserRepositoryLayout__open_each_child_folder_as_a_repository = (): string => "Abrir cada subcarpeta como un repositorio";

export const LlamaCppBrowserRepositoryLayout__open_repositories_inside_owner_folders = (): string => "Abrir los repositorios dentro de las carpetas de propietarios";

export const LlamaCppBrowserRepositoryLayout__open_this_folder_as_one_repository = (): string => "Abrir esta carpeta como un repositorio";

export const LlamaCppBrowserRepositoryPicker__back_to_search = (): string => "Back to search";

export const LlamaCppBrowserRepositoryPicker__back_to_suggestions = (): string => "Volver a las sugerencias";

export const LlamaCppBrowserRepositoryPicker__companion_files = (): string => "Archivos auxiliares para imágenes y audio";

export const LlamaCppBrowserRepositoryPicker__could_not_check_repository = (): string => "Could not check the repository.";

export const LlamaCppBrowserRepositoryPicker__download_companion_files = (): string => "Descargar archivos auxiliares";

export const LlamaCppBrowserRepositoryPicker__fetching_configuration = (): string => "Obteniendo la configuración del modelo…";

export const LlamaCppBrowserRepositoryPicker__saved = (): string => "Saved";

export const LlamaCppBrowserRepositoryPicker__this_model_will_be_saved_in_your_browser = (): string => "This model will be downloaded and saved in your browser.";

export const LlamaCppBrowserRepositoryPreview__not_estimated = (): string => 'Sin estimar';

export const LlamaCppBrowserRuntimeSettings__automatic_bf16_storage = (): string => 'Automatic';

export const LlamaCppBrowserRuntimeSettings__context_size_applies_to_all_chats = (): string => "Se aplica a todos los chats de llama.cpp a partir de la siguiente generación. Los valores mayores usan más memoria. Los límites del modelo o de la memoria pueden reducir el tamaño real.";

export const LlamaCppBrowserRuntimeSettings__context_size_tokens = (): string => "Tamaño del contexto (tokens)";

export const LlamaCppBrowserRuntimeSettings__could_not_save_context_size = (): string => "No se pudo guardar el tamaño del contexto. Inténtalo de nuevo.";

export const LlamaCppBrowserRuntimeSettings__could_not_save_vision_storage = (): string => 'Could not save image storage settings.';

export const LlamaCppBrowserRuntimeSettings__enter_a_whole_number_from_minimum_to_maximum = ({ minimum, maximum }: { minimum: number; maximum: number }): string => `Introduce un número entero de ${minimum} a ${maximum}.`;

export const LlamaCppBrowserRuntimeSettings__image_projector_bf16_storage = (): string => 'Image projector BF16 storage';

export const LlamaCppBrowserRuntimeSettings__legacy_expand = (): string => 'legacy-expand — existing storage path';

export const LlamaCppBrowserRuntimeSettings__reset_to_default = (): string => "Restablecer valor predeterminado";

export const LlamaCppBrowserRuntimeSettings__retain_checked = (): string => 'retain-checked — request checked BF16 retention';

export const LlamaCppBrowserRuntimeSettings__save = (): string => "Guardar";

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

export const LlamaCppBrowserSuggestedModelRows__filter = (): string => "Filtrar sugerencias de modelos";

export const LlamaCppBrowserSuggestedModelRows__placeholder = (): string => "Nombre del modelo o desarrollador";

export const LlamaCppMemoryPanel__active_history = (): string => "Runtime existente — se actualiza en puntos de control";

export const LlamaCppMemoryPanel__change_since_latest_load_started = (): string => "Cambio de capacidad desde el inicio de la última carga";

export const LlamaCppMemoryPanel__ended_history = (): string => "Finalizado — muestras históricas";

export const LlamaCppMemoryPanel__gpu_request_note = (): string => 'GPU API request totals for this runtime. These are not current memory usage, physical RAM, VRAM, completed transfers or successful allocations. Totals do not decrease when buffers are released. 4 MiB is only a request-size bucket, not a detected browser transfer mode.';

export const LlamaCppMemoryPanel__gpu_request_totals = ({ bufferBytes, bufferCount, writeBytes, writeCount, largestWrite, largeWrites }: { bufferBytes: string, bufferCount: number, writeBytes: string, writeCount: number, largestWrite: string, largeWrites: number }): string => `GPU cumulative requests: createBuffer ${bufferBytes} / ${bufferCount} calls; writeBuffer ${writeBytes} / ${writeCount} calls; largest write ${largestWrite}; writes ≥ 4 MiB: ${largeWrites}`;

export const LlamaCppMemoryPanel__gpu_requests_since_load_started = ({ bufferBytes, bufferCount, writeBytes, writeCount }: { bufferBytes: string, bufferCount: number, writeBytes: string, writeCount: number }): string => `Requests since latest load started: createBuffer ${bufferBytes} / ${bufferCount} calls; writeBuffer ${writeBytes} / ${writeCount} calls`;

export const LlamaCppMemoryPanel__last_sample = (): string => "Última muestra";

export const LlamaCppMemoryPanel__linear_memory_capacity = (): string => "Capacidad de memoria lineal de Wasm";

export const LlamaCppMemoryPanel__llama_cpp_browser = (): string => "llama.cpp en el navegador";

export const LlamaCppMemoryPanel__no_samples = (): string => "Aún no hay muestras. Carga un modelo para comenzar.";

export const LlamaCppMemoryPanel__observation_note = (): string => "Se toman muestras durante la carga y la inferencia, incluso con el panel cerrado. La capacidad no es el uso de heap, RAM física o GPU. Pueden faltar picos. Este panel no inicia workers.";

export const LlamaCppMemoryPanel__observed_maximum = (): string => "Máximo observado";

export const LmParametersEditor__default = (): string => 'Predeterminado';

export const LmParametersEditor__empty_fields_use_parent_settings = (): string => "Los campos vacíos usan los ajustes superiores";

export const LmParametersEditor__empty_fields_use_provider_defaults = (): string => 'Los campos vacíos usan los valores predeterminados del proveedor';

export const LmParametersEditor__invalid_json = (): string => 'JSON no válido';

export const LmParametersEditor__lm_parameters = (): string => 'Parámetros del LM';

export const LmParametersEditor__max_tokens = (): string => 'Máximo de tokens';

export const LmParametersEditor__must_be_an_array_of_strings = (): string => 'Debe ser un array de cadenas';
