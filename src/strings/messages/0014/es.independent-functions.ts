export const ToolConfigHierarchySettings__choices = (): string => 'Opciones';

export const ToolConfigHierarchySettings__choose_from_model_provided_options = (): string => 'Elegir entre las opciones proporcionadas por el modelo';

export const ToolConfigHierarchySettings__off = (): string => 'DESACTIVADO';

export const ToolConfigHierarchySettings__on = (): string => 'ACTIVADO';

export const ToolConfigHierarchySettings__reset_to_defaults = (): string => 'Restablecer valores predeterminados';

export const ToolConfigHierarchySettings__shell = (): string => 'Shell';

export const ToolConfigHierarchySettings__shell_in_browser = (): string => 'Shell en el navegador';

export const ToolConfigHierarchySettings__shell_settings = (): string => 'Configuración del shell';

export const ToolConfigHierarchySettings__solve_math_expressions = (): string => 'Resolver expresiones matemáticas';

export const ToolConfigHierarchySettings__tool_config_persistence_is_disabled_saved_settings_remain_active_but_changes_cannot_be_saved_here = (): string => 'La persistencia de la configuración de herramientas está desactivada. La configuración guardada sigue activa, pero los cambios no se pueden guardar aquí.';

export const ToolConfigHierarchySettings__turn_off_tool = ({ toolName }: { toolName: string }): string => (
  `Desactivar ${toolName}`
);

export const ToolConfigHierarchySettings__turn_on_tool = ({ toolName }: { toolName: string }): string => (
  `Activar ${toolName}`
);

export const ToolConfigHierarchySettings__use_global = (): string => 'Usar global';

export const ToolConfigHierarchySettings__use_group = (): string => 'Usar grupo';

export const ToolConfigHierarchySettings__wikipedia = (): string => 'Wikipedia';

export const TransformersJsLoadingIndicator__downloading_model = ({ modelName }: { modelName: string }): string => `Descargando ${modelName}...`;

export const TransformersJsLoadingIndicator__downloading_model_weights_from_hugging_face_this_only_happens_once_per_model = (): string => 'Descargando los pesos del modelo desde Hugging Face. Esto solo ocurre una vez por modelo.';

export const TransformersJsLoadingIndicator__initializing_model = ({ modelName }: { modelName: string }): string => `Inicializando ${modelName}...`;

export const TransformersJsLoadingIndicator__loading_model_progress = ({ progress }: { progress: number }): string => `(${progress}%) Cargando modelo...`;

export const TransformersJsLoadingIndicator__loading_model_weights_into_browser_memory_for_local_inference = (): string => 'Cargando los pesos del modelo en la memoria del navegador para inferencia local.';

export const TransformersJsLoadingIndicator__model = (): string => 'modelo';

export const TransformersJsLoadingIndicator__on_device_execution = (): string => 'Ejecución en el dispositivo';

export const TransformersJsLoadingIndicator__transformers_js_error = (): string => 'Error de Transformers.js';

export const TransformersJsManager__about_time_remaining = ({ seconds }: { seconds: number }): string => {
  if (seconds >= 3600) {
    return `Quedan aproximadamente ${Math.ceil(seconds / 3600)} h`;
  }
  if (seconds >= 60) {
    return `Quedan aproximadamente ${Math.ceil(seconds / 60)} min`;
  }
  return `Quedan aproximadamente ${Math.max(5, Math.ceil(seconds / 5) * 5)} s`;
};

export const TransformersJsManager__active = (): string => 'Activo';

export const TransformersJsManager__active_model = ({ modelId }: { modelId: string }): string => `Modelo activo: ${modelId}`;

export const TransformersJsManager__add_new_models = (): string => 'Añadir nuevos modelos';

export const TransformersJsManager__ai_engine_worker_restarted_successfully = (): string => 'El worker del motor de IA se reinició correctamente.';

export const TransformersJsManager__asset_details = (): string => 'Detalles del recurso';

export const TransformersJsManager__browsers_often_disable_the = (): string => 'Los navegadores suelen desactivar la';

export const TransformersJsManager__cache_api = (): string => 'Cache API';

export const TransformersJsManager__cached = (): string => "En caché";

export const TransformersJsManager__candidate_number = ({ number, count }: { number: number; count: number }): string => `Candidato ${number} de ${count}`;

export const TransformersJsManager__checking_cache = (): string => "Comprobando caché";

export const TransformersJsManager__checking_required_files = (): string => "Comprobando archivos necesarios";

export const TransformersJsManager__checking_runtime = (): string => "Comprobando la usabilidad del modelo";

export const TransformersJsManager__close_error_details = (): string => "Cerrar detalles del error";

export const TransformersJsManager__complete = (): string => "Completado";

export const TransformersJsManager__could_not_determine_a_valid_model_name_from_folder_structure = (): string => 'No se pudo determinar un nombre de modelo válido a partir de la estructura de carpetas.';

export const TransformersJsManager__current_candidate_download_time_remaining = ({ seconds }: { seconds: number }): string => {
  if (seconds >= 3600) {
    return `Descarga del candidato actual: quedan unos ${Math.ceil(seconds / 3600)} h`;
  }
  if (seconds >= 60) {
    return `Descarga del candidato actual: quedan unos ${Math.ceil(seconds / 60)} min`;
  }
  return `Descarga del candidato actual: quedan unos ${Math.max(5, Math.ceil(seconds / 5) * 5)} s`;
};

export const TransformersJsManager__current_candidate_preparation_includes_cached_files = (): string => "Progreso de preparación del candidato actual, incluida la reutilización de archivos ya descargados.";

export const TransformersJsManager__current_candidate_received_and_cached_bytes = ({ received, cached }: { received: string; cached: string }): string => `Candidato actual — Recibido: ${received}; En caché: ${cached}`;

export const TransformersJsManager__delete = (): string => 'Eliminar';

export const TransformersJsManager__delete_downloaded_model = (): string => 'Eliminar modelo descargado';

export const TransformersJsManager__delete_failed = ({ errorMessage }: { errorMessage: string }): string => `Error al eliminar: ${errorMessage}`;

export const TransformersJsManager__delete_model = (): string => 'Eliminar modelo';

export const TransformersJsManager__delete_model_warning = ({ modelId }: { modelId: string }): string => `¿Seguro que quieres eliminar «${modelId}»? Esto eliminará todos los archivos asociados del almacenamiento local del navegador.`;

export const TransformersJsManager__deleted_model = ({ modelId }: { modelId: string }): string => `Modelo eliminado: ${modelId}`;

export const TransformersJsManager__download_complete = (): string => "Descarga completada";

export const TransformersJsManager__download_failed = (): string => 'Error de descarga';

export const TransformersJsManager__download_failed_check_details_in_the_section_below = (): string => 'La descarga falló. Consulta los detalles en la sección inferior.';

export const TransformersJsManager__download_from_hugging_face = (): string => 'Descargar desde Hugging Face';

export const TransformersJsManager__download_model = (): string => 'Descargar modelo';

export const TransformersJsManager__downloaded_models = (): string => 'Modelos descargados';

export const TransformersJsManager__downloading_and_compiling = ({ progress }: { progress: number }): string => `Descargando y compilando... ${progress}%`;

export const TransformersJsManager__engine_control = (): string => 'Control del motor';

export const TransformersJsManager__engine_idle = (): string => 'Motor inactivo';

export const TransformersJsManager__engine_ready = (): string => 'Motor listo';

export const TransformersJsManager__engine_unloaded_and_resources_released = (): string => 'Motor quitado de la memoria y recursos liberados.';

export const TransformersJsManager__enter_hugging_face_model_id_e_g_onnx_community_phi_4 = (): string => 'Introduce el ID del modelo de Hugging Face (p. ej., onnx-community/phi-4)';

export const TransformersJsManager__error = (): string => 'Error';

export const TransformersJsManager__estimating_download_time = (): string => "Estimando el tiempo de descarga restante…";

export const TransformersJsManager__files_complete = ({ completed, total }: { completed: number; total: number }): string => `${completed} de ${total} archivos completos`;

export const TransformersJsManager__filter_downloaded_models = (): string => 'Filtrar modelos descargados...';

export const TransformersJsManager__find_more_models = (): string => 'Buscar más modelos';

export const TransformersJsManager__for_local_file_urls_to_avoid_downloading_models_on_every_reload_use_a_local_web_server_or_the_hosted_version = (): string => 'para las URL de archivos locales. Para evitar descargar los modelos cada vez que se recarga, usa un servidor web local o la versión Hosted.';

export const TransformersJsManager__get_hosted_version_github = (): string => 'Obtener versión Hosted (GitHub)';

export const TransformersJsManager__hard_restart_ai_worker_engine = (): string => 'Reinicio forzado del motor del worker de IA';

export const TransformersJsManager__import_failed = ({ errorMessage }: { errorMessage: string }): string => `Error al importar: ${errorMessage}`;

export const TransformersJsManager__import_from_local_files = (): string => 'Importar desde archivos locales';

export const TransformersJsManager__importing_local_model = ({ progress }: { progress: number }): string => `Importando modelo local... ${progress}%`;

export const TransformersJsManager__in_browser_ai_transformers_js_is_not_available_because_the_browser_does_not_support_or_allow_access_to = (): string => 'La IA en el navegador (Transformers.js) no está disponible porque el navegador no admite o no permite acceder a';

export const TransformersJsManager__in_browser_ai_transformers_js_is_not_available_in_the_standalone_build_due_to_browser_restrictions_on_web_workers_and_webassembly_when_running_from_a_local_file = (): string => 'La IA en el navegador (Transformers.js) no está disponible en la versión Standalone debido a las restricciones del navegador sobre Web Workers y WebAssembly al ejecutarse desde un archivo local.';

export const TransformersJsManager__incomplete = (): string => 'Incompleto';

export const TransformersJsManager__initializing_engine = (): string => 'Inicializando motor...';

export const TransformersJsManager__investigate = (): string => 'Investigar';

export const TransformersJsManager__load = (): string => 'Cargar';

export const TransformersJsManager__load_a_model_from_the_list_below_to_start_in_browser_inference = (): string => 'Carga un modelo de la lista inferior para iniciar la inferencia en el navegador.';

export const TransformersJsManager__loading_from_local_storage = ({ progress }: { progress: number }): string => `Cargando desde el almacenamiento local... ${progress > 0 ? `${progress}%` : ''}`;

export const TransformersJsManager__local_cache = (): string => 'Caché local';

export const TransformersJsManager__model_is_already_downloaded = (): string => 'El modelo ya está descargado.';

export const TransformersJsManager__models_are_cached_locally_in_the_browser_opfs_for_offline_use = (): string => 'Los modelos se almacenan en caché localmente en el navegador (OPFS) para usarlos sin conexión.';

export const TransformersJsManager__no_models_downloaded_yet = (): string => 'Aún no se ha descargado ningún modelo.';

export const TransformersJsManager__no_models_match_your_filter = (): string => 'Ningún modelo coincide con el filtro.';

export const TransformersJsManager__note = (): string => 'Nota:';

export const TransformersJsManager__origin_private_file_system_opfs = (): string => 'Origin Private File System (OPFS)';

export const TransformersJsManager__overall_progress = (): string => 'Progreso general';

export const TransformersJsManager__preparing_metadata = (): string => "Preparando metadatos";

export const TransformersJsManager__preset_model_paths = (): string => 'Rutas de modelos predefinidas';

export const TransformersJsManager__queued = (): string => "En espera";

export const TransformersJsManager__recalculated_after_download_restart = (): string => "Progreso recalculado tras reiniciar la descarga de un archivo.";

export const TransformersJsManager__recalculated_after_size_update = (): string => "Progreso recalculado tras actualizar la información de tamaño.";

export const TransformersJsManager__recalculating_download_time = (): string => "Recalculando el tiempo de descarga restante…";

export const TransformersJsManager__received_and_reused_bytes = ({ received, reused }: { received: string; reused: string }): string => `Recibidos: ${received}; Descargas reutilizadas: ${reused}`;

export const TransformersJsManager__refresh = (): string => 'Actualizar';

export const TransformersJsManager__resolving_revision = (): string => "Resolviendo revisión";

export const TransformersJsManager__restart = (): string => 'Reiniciar';

export const TransformersJsManager__restart_ai_engine = (): string => 'Reiniciar motor de IA';

export const TransformersJsManager__resume = (): string => 'Reanudar';

export const TransformersJsManager__retrying_with_another_candidate = (): string => "Reintentando con otro candidato";

export const TransformersJsManager__reusing_downloaded_file = (): string => "Reutilizando archivo descargado";

export const TransformersJsManager__saving = (): string => "Guardando";

export const TransformersJsManager__saving_and_checks_not_included = (): string => "No incluye el tiempo de guardado ni de comprobación de compatibilidad del modelo.";

export const TransformersJsManager__select_a_folder_containing_onnx_model_files_to_import_it_into_the_browsers_storage = (): string => `Selecciona una carpeta que contenga archivos de modelo ONNX para importarla al almacenamiento del navegador.`;

export const TransformersJsManager__select_model_folder = (): string => 'Seleccionar carpeta del modelo';

export const TransformersJsManager__successfully_downloaded_model = ({ modelId }: { modelId: string }): string => `Descargado correctamente: ${modelId}`;

export const TransformersJsManager__successfully_imported_model = ({ modelId }: { modelId: string }): string => `Modelo importado correctamente: ${modelId}`;

export const TransformersJsManager__this_will_terminate_the_current_background_worker_and_start_a_fresh_one_use_this_if_the_engine_becomes_unresponsive_or_shows_fatal_errors = (): string => 'Esto finalizará el worker actual en segundo plano e iniciará uno nuevo. Úsalo si el motor deja de responder o muestra errores fatales.';

export const TransformersJsManager__total_size_unknown = (): string => "Tamaño total desconocido";

export const TransformersJsManager__transferring = (): string => "Descargando";

export const TransformersJsManager__unknown = (): string => 'Desconocido';

export const TransformersJsManager__unload_model_and_release_resources = (): string => 'Quitar el modelo de la memoria y liberar recursos';

export const TransformersJsManager__use_custom_id = ({ modelId }: { modelId: string }): string => `Usar ID personalizado: «${modelId}»`;

export const TransformersJsManager__which_is_required_for_storing_model_files_this_often_happens_in_private_browsing_modes_or_insecure_contexts = (): string => ', necesario para almacenar archivos de modelo. Esto suele ocurrir en modos de navegación privada o contextos no seguros.';

export const TransformersJsManager__writing_model_files_to_browser_local_storage_opfs = (): string => 'Escribiendo archivos de modelo en el almacenamiento local del navegador (OPFS)...';

export const TransformersJsUpsell__add_manage_models = (): string => 'Añadir / Administrar modelos';

export const TransformersJsUpsell__local_browser_models = (): string => 'Modelos locales del navegador';

export const TransformersJsUpsell__need_more_models_you_can_download_and_manage_local_llms_to_run_directly_in_your_browser = (): string => '¿Necesitas más modelos? Puedes descargar y administrar LLMs locales para ejecutarlos directamente en el navegador.';

export const UnselectedChatPane__select_or_create_a_chat_to_start = (): string => 'Selecciona o crea un chat para empezar';

export const VolumeCopyProgress__copy_paused_name = ({ name }: { name: string }): string => `Copia en pausa: «${name}»`;

export const VolumeCopyProgress__copying_name_to_browser = ({ name }: { name: string }): string => `Copiando «${name}» al almacenamiento del navegador`;

export const VolumeCopyProgress__could_not_copy_name = ({ name }: { name: string }): string => `No se pudo copiar «${name}»`;

export const VolumeCopyProgress__current_file_finishes_before_pausing = (): string => "El archivo que se está copiando terminará antes de pausar.";

export const VolumeCopyProgress__pause = (): string => "Pausar";

export const VolumeCopyProgress__resume = (): string => "Reanudar";

export const VolumeCopyProgress__retry = (): string => "Reintentar";

export const VolumeCopyProgress__use_now_copy_is_not_finished = (): string => "Ya puedes usar esta carpeta. La copia al almacenamiento del navegador aún no ha terminado.";

export const WelcomeScreen__all_conversations_are_stored_locally = (): string => 'Todas las conversaciones se almacenan localmente.';

export const WelcomeScreen__brainstorm = (): string => 'Lluvia de ideas';

export const WelcomeScreen__code_help = (): string => 'Ayuda con código';

export const WelcomeScreen__conversations_are_stored_in_memory = (): string => 'Las conversaciones se almacenan en memoria.';

export const WelcomeScreen__data_is_cleared_on_reload = (): string => 'Los datos se borran al recargar.';

export const WelcomeScreen__explain_vue_composition_api = (): string => 'Explica cómo usar la Composition API de Vue 3 con TypeScript y proporciona un pequeño ejemplo.';

export const WelcomeScreen__home_automation_project_ideas = (): string => 'Dame 5 ideas creativas para un proyecto de fin de semana relacionado con la automatización del hogar.';

export const WelcomeScreen__summarize = (): string => 'Resumir';

export const WelcomeScreen__summarize_local_lm_architectures = (): string => 'Resume las principales diferencias entre distintas arquitecturas de LM locales.';

export const WelcomeScreen__write_a_story = (): string => 'Escribir una historia';

export const WelcomeScreen__write_a_time_travel_detective_story = (): string => 'Escribe un relato corto sobre un detective que viaja en el tiempo en una ciudad ciberpunk.';

export const WelcomeScreen__your_data_stays_on_your_device = (): string => 'Tus datos permanecen en tu dispositivo.';

export const WeshToolSettings__shell = (): string => 'Shell';

export const WeshToolSettings__shell_in_browser = (): string => 'Shell en el navegador';

export const WeshToolSettings__shell_settings = (): string => 'Configuración del shell';

export const advancedTextEditor__aa = (): string => 'Aa';

export const advancedTextEditor__cancel_esc = (): string => 'Cancelar (Esc)';

export const advancedTextEditor__chars = (): string => 'Caracteres';

export const advancedTextEditor__clear_all = (): string => 'Borrar todo';

export const advancedTextEditor__close_editor_esc = (): string => 'Cerrar editor (Esc)';

export const advancedTextEditor__confirm_enter = (): string => 'Confirmar (Enter)';

export const advancedTextEditor__copy_all = (): string => 'Copiar todo';

export const advancedTextEditor__enter = (): string => 'Enter';

export const advancedTextEditor__enter_to_find_next = (): string => 'Enter para buscar el siguiente';

export const advancedTextEditor__esc = (): string => 'Esc';

export const advancedTextEditor__find_and_replace_with_shortcut = ({ shortcut }: { shortcut: string }): string => `Buscar y reemplazar (${shortcut})`;

export const advancedTextEditor__instance_count = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'coincidencia' : 'coincidencias'}`;

export const advancedTextEditor__lines = (): string => 'Líneas';

export const advancedTextEditor__match_case = (): string => 'Distinguir mayúsculas y minúsculas';

export const advancedTextEditor__multi_edit_mode = (): string => 'Modo de edición múltiple';

export const advancedTextEditor__multi_edit_occurrence_with_shortcut = ({ shortcut }: { shortcut: string }): string => `Edición múltiple de coincidencia (${shortcut})`;

export const advancedTextEditor__redo_with_shortcut = ({ shortcut }: { shortcut: string }): string => `Rehacer (${shortcut})`;

export const advancedTextEditor__renaming_text = ({ text }: { text: string }): string => `Renombrando: «${text}»`;

export const advancedTextEditor__replace = (): string => 'Reemplazar';

export const advancedTextEditor__replace_all = (): string => 'Reemplazar todo';

export const advancedTextEditor__replace_with = (): string => 'Reemplazar por...';

export const advancedTextEditor__search = (): string => 'Buscar...';

export const advancedTextEditor__selection = (): string => 'Selección:';

export const advancedTextEditor__steps = (): string => 'Pasos';

export const advancedTextEditor__switch_to_advanced_editor = (): string => 'Cambiar al editor avanzado';

export const advancedTextEditor__switch_to_normal_textarea = (): string => 'Cambiar al área de texto normal';

export const advancedTextEditor__to_apply = (): string => 'para aplicar,';

export const advancedTextEditor__to_cancel = (): string => 'para cancelar.';

export const advancedTextEditor__toggle_stats = (): string => 'Alternar estadísticas';

export const advancedTextEditor__toggle_word_wrap = (): string => 'Alternar ajuste de línea';

export const advancedTextEditor__type_to_rename_all = (): string => 'Escribe para renombrar todo.';

export const advancedTextEditor__type_to_replace_all = (): string => 'Escribe para reemplazar todo...';

export const advancedTextEditor__undo_with_shortcut = ({ shortcut }: { shortcut: string }): string => `Deshacer (${shortcut})`;

export const advancedTextEditor__updating = (): string => 'Actualizando...';

export const advancedTextEditor__use_regex = (): string => 'Usar regex';

export const advancedTextEditor__words = (): string => 'Palabras';

export const audioGeneration__add_reference_files = (): string => "Add audio files";

export const audioGeneration__advanced_model_selection = (): string => "Selección avanzada de modelos";

export const audioGeneration__advanced_settings = (): string => "Generation settings";

export const audioGeneration__all_models_help = (): string => "Úsalo si los metadatos faltan, son desconocidos o no se pueden leer. Los modelos no detectados siguen siendo seleccionables; al generar se comprueban y pueden resultar no compatibles.";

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

export const audioGeneration__checking_local_model_metadata = (): string => "Comprobando los metadatos de los modelos locales…";

export const audioGeneration__choose_model = (): string => "Choose an imported model";

export const audioGeneration__clear_reference = (): string => "Clear reference";

export const audioGeneration__context_full = (): string => "The prompt needs more context. Shorten the text/reference or increase the context size.";

export const audioGeneration__context_help = (): string => "Este es el tamaño de contexto solicitado. Se limita al contexto de entrenamiento del modelo y puede reducirse si falta memoria. Un contexto mayor usa más memoria y no acelera la generación. Es independiente del límite de pasos de audio.";

export const audioGeneration__context_tokens = (): string => "Context tokens";

export const audioGeneration__copy_failed_select_text = (): string => "No se pudo copiar automáticamente. Selecciona el texto y cópialo manualmente.";
