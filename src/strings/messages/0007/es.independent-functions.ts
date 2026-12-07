export const ImageEditor__discard = (): string => 'Descartar';

export const ImageEditor__discard_changes = (): string => '¿Descartar cambios?';

export const ImageEditor__elliptical_selection = (): string => 'Selección elíptica';

export const ImageEditor__fill_everything_outside_selection = (): string => 'Rellenar todo lo que está fuera de la selección';

export const ImageEditor__fill_selection_area = (): string => 'Rellenar área seleccionada';

export const ImageEditor__finish = (): string => 'Finalizar';

export const ImageEditor__flip_horizontal = (): string => 'Voltear horizontalmente';

export const ImageEditor__flip_vertical = (): string => 'Voltear verticalmente';

export const ImageEditor__free_resizing = (): string => 'Cambio de tamaño libre';

export const ImageEditor__image_editor = (): string => 'Editor de imágenes';

export const ImageEditor__maintain_aspect_ratio = (): string => 'Mantener relación de aspecto';

export const ImageEditor__mask_in = (): string => 'Enmascarar dentro';

export const ImageEditor__mask_out = (): string => 'Enmascarar fuera';

export const ImageEditor__original = (): string => 'Orig.';

export const ImageEditor__output_format = (): string => 'Formato de salida';

export const ImageEditor__pick_color_from_canvas = (): string => 'Elegir color del lienzo';

export const ImageEditor__recent = (): string => 'Recientes';

export const ImageEditor__rectangular_selection = (): string => 'Selección rectangular';

export const ImageEditor__redo = (): string => 'Rehacer';

export const ImageEditor__reset = (): string => 'Restablecer';

export const ImageEditor__reset_image = (): string => 'Restablecer imagen';

export const ImageEditor__reset_zoom = (): string => 'Restablecer zoom';

export const ImageEditor__resize_px = (): string => 'Cambiar tamaño (px)';

export const ImageEditor__rotate_left = (): string => 'Girar a la izquierda';

export const ImageEditor__rotate_right = (): string => 'Girar a la derecha';

export const ImageEditor__selection = (): string => 'Selección';

export const ImageEditor__toggle_tools_sidebar = (): string => 'Alternar barra lateral de herramientas';

export const ImageEditor__tools = (): string => 'Herramientas';

export const ImageEditor__transform = (): string => 'Transformar';

export const ImageEditor__transparent = (): string => 'Transparente';

export const ImageEditor__undo = (): string => 'Deshacer';

export const ImageEditor__wheel_to_zoom_middle_click_or_alt_plus_drag_to_pan = (): string => 'Usa la rueda para hacer zoom. Haz clic con el botón central o Alt+arrastrar para desplazar.';

export const ImageEditor__white = (): string => 'Blanco';

export const ImageEditor__zoom = (): string => 'Zoom';

export const ImageEditor__zoom_in = (): string => 'Acercar';

export const ImageEditor__zoom_out = (): string => 'Alejar';

export const ImageEngineState__busy_during_generation = ({ phase }: { phase: string }): string => `La generación está en curso (${phase}). Los valores no se pueden actualizar hasta que el motor esté inactivo.`;

export const ImageEngineState__could_not_read_state = (): string => "No se pudo leer el estado del motor.";

export const ImageEngineState__detail_label = ({ detail }: { detail: "model" | "profile" | "source" | "threads" }): string => {
  switch (detail) {
  case "model": return "Versión del modelo";
  case "profile": return "Perfil de ejecución";
  case "source": return "Origen del artefacto";
  case "threads": return "Hilos de CPU efectivos";
  default: {
    const exhaustive: never = detail;
    throw new Error(String(exhaustive));
  }
  }
};

export const ImageEngineState__engine_busy_until_idle = (): string => "El motor está ocupado. Actualiza los valores cuando vuelva a estar inactivo.";

export const ImageEngineState__engine_state = (): string => "Estado del motor";

export const ImageEngineState__memory_label = ({ measure }: { measure: "wasm" | "file-cache" | "model-tensors" | "host-buffers" | "non-host-buffers" | "last-cpu-buffers" | "last-non-cpu-buffers" | "last-unknown-buffers" }): string => {
  switch (measure) {
  case "wasm": return "Capacidad de memoria Wasm";
  case "file-cache": return "Caché de lectura de archivos del modelo";
  case "model-tensors": return "Tamaño lógico de los tensores del modelo";
  case "host-buffers": return "Búferes gestionados en el host";
  case "non-host-buffers": return "Búferes gestionados fuera del host";
  case "last-cpu-buffers": return "Últimos búferes de ejecución de CPU informados";
  case "last-non-cpu-buffers": return "Últimos búferes de ejecución no CPU informados";
  case "last-unknown-buffers": return "Últimos búferes de ejecución informados (dispositivo desconocido)";
  default: {
    const exhaustive: never = measure;
    throw new Error(String(exhaustive));
  }
  }
};

export const ImageEngineState__memory_observations = (): string => "Mediciones de memoria";

export const ImageEngineState__memory_values_are_not_total_gpu_memory = (): string => "Estas categorías pueden solaparse. No indican un total, el uso físico de memoria de la GPU ni la memoria disponible.";

export const ImageEngineState__no_model_loaded = (): string => "No hay ningún modelo cargado en el motor.";

export const ImageEngineState__not_observed_yet = (): string => "Todavía no se ha obtenido el estado del motor.";

export const ImageEngineState__observed_at = ({ time }: { time: string }): string => `Observado a las ${time}`;

export const ImageEngineState__refresh_state = (): string => "Actualizar estado";

export const ImageEngineState__refreshing = (): string => "Actualizando…";

export const ImageEngineState__released = (): string => "Se han liberado los recursos del motor.";

export const ImageEngineState__runtime_and_model = (): string => "Entorno de ejecución y modelo";

export const ImageEngineState__runtime_buffer_reports_may_be_missing = (): string => "Los valores de los búferes de ejecución proceden de informes existentes y pueden estar desactualizados. 0 B también puede indicar que no hay ningún informe.";

export const ImageEngineState__some_counters_saturated = (): string => "Uno o más contadores internos alcanzaron su valor máximo.";

export const ImageEngineState__unavailable = (): string => "El estado del motor no está disponible en esta versión.";

export const ImageEngineState__unknown_model = (): string => "Modelo desconocido";

export const ImageGenerationEditor__choose_model_to_begin = (): string => 'Elige un modelo guardado, prepara uno en Modelos o selecciona archivos locales abajo.';

export const ImageGenerationEditor__custom_size = (): string => "Personalizado";

export const ImageGenerationEditor__edits_apply_to_next_generation = (): string => "Las ediciones se aplican a la siguiente generación.";

export const ImageGenerationEditor__fixed_seed = (): string => "Semilla fija";

export const ImageGenerationEditor__image_size = (): string => "Tamaño de imagen";

export const ImageGenerationEditor__model_configuration = (): string => "Componentes";

export const ImageGenerationEditor__new_seed_each_time = (): string => "Nueva semilla cada vez";

export const ImageGenerationEditor__pick_new_seed = (): string => "Elegir una nueva semilla y fijarla";

export const ImageGenerationEditor__prepare_model = (): string => "Preparar un modelo";

export const ImageGenerationEditor__remote_catalog_is_out_of_date = (): string => "La lista de modelos remotos no está actualizada. Actualízala antes de usar la selección automática.";

export const ImageGenerationEditor__remote_catalog_requires_manual_selection = (): string => "Esta lista de modelos remotos no admite la selección automática. Selecciona el modelo y sus componentes manualmente.";

export const ImageGenerationEditor__remote_presets_only_apply_shared_settings = (): string => "Los ajustes remotos solo se aplican a las opciones compatibles con el método RPC de imágenes. El proveedor controla los ajustes específicos del dispositivo.";

export const ImageGenerationEditor__resolution_must_use_supported_dimensions = (): string => "El ancho y el alto deben ser múltiplos de 64 entre 128 y 2048 píxeles.";

export const ImageGenerationEditor__sampling_settings = (): string => 'Ajustes de muestreo';

export const ImageGenerationEditor__selected_remote_files_are_unavailable_or_changed = (): string => "Algunos archivos remotos seleccionados no están disponibles, han cambiado o son incompatibles. Revisa la configuración del modelo; no se han reemplazado los archivos fijados.";

export const ImageGenerationEditor__swap_width_and_height = (): string => "Intercambiar ancho y alto";

export const ImageGenerationEditor__view_result = (): string => "Ver resultado";

export const ImageGenerationHistory__close_details = (): string => 'Cerrar detalles';

export const ImageGenerationHistory__delete_image_file = (): string => 'Eliminar archivo de imagen';

export const ImageGenerationHistory__deleting_image_file_affects_other_records = (): string => 'Solo se eliminará el archivo de la imagen generada. Se conservarán el registro del historial, las vistas previas y las imágenes de entrada. Los demás registros que usen este archivo ya no podrán mostrar la imagen.';

export const ImageGenerationHistory__experimental_history_notice = (): string => 'Guardar el historial es experimental. Las actualizaciones de Naidan pueden provocar la pérdida de imágenes o información de generación. Descarga las imágenes que quieras conservar.';

export const ImageGenerationHistory__first_page = (): string => 'Primera página';

export const ImageGenerationHistory__generation_details = (): string => 'Detalles de la generación';

export const ImageGenerationHistory__include_settings_in_png = (): string => 'Incluir ajustes de generación en PNG';

export const ImageGenerationHistory__last_page = (): string => 'Última página';

export const ImageGenerationHistory__load_more = (): string => 'Cargar más';

export const ImageGenerationHistory__loading_history = (): string => 'Cargando historial…';

export const ImageGenerationHistory__next_page = (): string => 'Página siguiente';

export const ImageGenerationHistory__no_history_found = (): string => 'No se encontraron generaciones guardadas.';

export const ImageGenerationHistory__opfs_required = (): string => 'El historial está disponible cuando Naidan usa OPFS. Puedes generar y descargar imágenes sin él.';

export const ImageGenerationHistory__page_of_total = ({ page, total }: { page: number; total: number }): string => `Página ${page} de ${total}`;

export const ImageGenerationHistory__previous_page = (): string => 'Página anterior';

export const ImageGenerationHistory__read_warnings = ({ shown, total }: { shown: number; total: number }): string => `Avisos de lectura (${shown} de ${total})`;

export const ImageGenerationHistory__readable_matches = ({ shown, total }: { shown: number; total: number }): string => `Coincidencias legibles: ${shown} de ${total}`;

export const ImageGenerationHistory__refresh = (): string => 'Actualizar';

export const ImageGenerationHistory__remove_from_history = (): string => 'Eliminar del historial';

export const ImageGenerationHistory__removing_keeps_image_files = (): string => 'Solo elimina esta entrada del historial. Las imágenes se conservan porque otros registros pueden usarlas.';

export const ImageGenerationHistory__requested_seed = (): string => 'Semilla solicitada';

export const ImageGenerationHistory__requested_settings = (): string => 'Ajustes solicitados';

export const ImageGenerationHistory__reuse_does_not_download_models = (): string => 'Reutilizar ajustes no descarga modelos. Vuelve a seleccionar los archivos que falten. Una semilla -1 no identifica la semilla aleatoria utilizada.';

export const ImageGenerationHistory__reuse_settings = (): string => 'Reutilizar ajustes';

export const ImageGenerationHistory__search_history = (): string => 'Buscar prompts y modelos';

export const ImageGenerationHistory__some_history_files_could_not_be_read = (): string => "No se pudieron leer algunos archivos del historial. Solo se incluyen los registros legibles; no se modificaron tus archivos.";

export const ImageGenerationHistory__use_as_initial_image = (): string => 'Usar como imagen inicial';

export const ImageGenerationHistory__use_as_reference_image = (): string => 'Usar como imagen de referencia';

export const ImageGenerationHistory__zip_backups_include_saved_history = (): string => "Las nuevas copias ZIP incluyen el historial de generación guardado y los archivos de imagen disponibles. Elige «Reemplazar» para restaurar el historial.";

export const ImageGenerationLab__back_to_generation = (): string => 'Volver a generar';

export const ImageGenerationLab__continue_without_missing_files = (): string => 'Continuar sin archivos faltantes';

export const ImageGenerationLab__debug = (): string => 'Depuración';

export const ImageGenerationLab__disabled_loras_not_restored = (): string => "No se encontraron estas LoRA desactivadas y no se restauraron. Puedes seguir generando.";

export const ImageGenerationLab__history = (): string => "Mis imágenes";

export const ImageGenerationLab__image_generation_entirely_in_browser = (): string => 'Generación de imágenes totalmente en el navegador';

export const ImageGenerationLab__models = (): string => 'Modelos';

export const ImageGenerationLab__prepare_models_help = (): string => 'Descarga un modelo o añade una carpeta y vuelve a generar para elegir los ajustes.';

export const ImageGenerationLab__record_detailed_logs = (): string => 'Registrar logs detallados';

export const ImageGenerationLab__saved_models = (): string => "Modelos guardados";

export const ImageGenerationLab__select_missing_files = (): string => 'Algunos archivos no se pudieron restaurar. Selecciónalos de nuevo o continúa explícitamente sin ellos.';

export const ImageGenerationMonitor__images_generated = ({ completed, total }: { completed: number, total: number }): string => `${completed} / ${total} imágenes generadas`;

export const ImageGenerationMonitor__preparing_generation = (): string => "Preparando la generación…";

export const ImageGenerationMonitor__request_position = ({ current, total, image, images }: { current: number, total: number, image: number, images: number }): string => `Prompt ${current} / ${total} · Imagen ${image} / ${images}`;

export const ImageGenerationMonitor__saving_results = (): string => "Guardando resultados…";

export const ImageGenerationMonitor__unsaved_images = ({ count }: { count: number }): string => count === 1 ? `${count} imagen sin guardar` : `${count} imágenes sin guardar`;

export const ImageGenerationOperationActions__no_completed_images = (): string => "Todavía no hay imágenes terminadas para guardar.";

export const ImageGenerationOperationActions__saving_results = (): string => "Guardando resultados…";

export const ImageGenerationPreview__preview_from_cancelled_generation = (): string => 'Vista previa de la generación cancelada (sin terminar)';

export const ImageGenerationPreview__preview_from_failed_generation = (): string => 'Vista previa de la generación fallida (sin terminar)';

export const ImageGenerationProgress__processing_step = ({ current, total }: { current: number; total: number }): string => `Procesando paso ${current} / ${total}`;

export const ImageGenerationProgress__steps_completed = ({ current, total }: { current: number; total: number }): string => `${current} / ${total} ${total === 1 ? 'paso completado' : 'pasos completados'}`;

export const ImageGenerationResults__about_saved_history = (): string => 'Acerca del historial guardado';

export const ImageGenerationResults__current_images_are_temporary = (): string => "Las imágenes de esta vista son temporales. Las generaciones guardadas permanecen en Mis imágenes.";

export const ImageGenerationResults__display_settings = (): string => "Ajustes de visualización";

export const ImageGenerationResults__history_save_failed_download_image = (): string => 'La imagen se generó, pero no se pudo guardar el historial. Puedes descargarla abajo.';

export const ImageGenerationResults__history_setting_applies_to_next_generation = (): string => "Los cambios se aplican a la siguiente generación.";

export const ImageGenerationResults__image_generation_failed = (): string => 'No se pudo generar la imagen';

export const ImageGenerationResults__images_kept_on_screen = (): string => "Imágenes en esta pantalla";

export const ImageGenerationResults__latest_generation = (): string => 'Última generación';

export const ImageGenerationResults__no_final_image_was_created = (): string => 'Este intento no produjo ninguna imagen terminada.';

export const ImageGenerationResults__previous_results = (): string => 'Resultados anteriores';

export const ImageGenerationResults__retry_saving = (): string => 'Reintentar guardar';

export const ImageGenerationResults__return_to_opfs_to_retry = (): string => "Vuelve al almacenamiento OPFS para reintentar guardar estas generaciones.";

export const ImageGenerationResults__save_generation_history = (): string => 'Guardar historial de generación';

export const ImageGenerationResults__saved_to_history = (): string => "Guardado en Mis imágenes";

export const ImageGenerationResults__saving_history = (): string => 'Guardando historial…';

export const ImageGenerationResults__unsaved_generations = (): string => 'Generaciones sin guardar';

export const ImageGenerationResults__view_diagnostics = (): string => 'Ver diagnóstico';

export const ImageGenerationResults__view_in_my_images = (): string => "Ver en Mis imágenes";

export const ImageGenerationSettings__auto = (): string => 'Automático';

export const ImageGenerationSettings__click_to_enter_specific_seed = (): string => 'Haz clic para introducir una semilla específica';

export const ImageGenerationSettings__create_image_experimental = (): string => 'Crear imagen (Experimental)';

export const ImageGenerationSettings__explicitly_generate_random_seed_in_browser_for_each_image = (): string => 'Generar explícitamente una semilla aleatoria en el navegador para cada imagen';

export const ImageGenerationSettings__height = (): string => 'Altura';

export const ImageGenerationSettings__image_model = (): string => 'Modelo de imagen';

export const ImageGenerationSettings__jpeg = (): string => 'JPEG';

export const ImageGenerationSettings__no_tools_available_for_this_provider = (): string => 'No hay herramientas disponibles para este proveedor';

export const ImageGenerationSettings__number_of_images = (): string => 'Número de imágenes';

export const ImageGenerationSettings__original = (): string => 'Original';

export const ImageGenerationSettings__png = (): string => 'PNG';

export const ImageGenerationSettings__qty = (): string => 'Cant.';

export const ImageGenerationSettings__resolution = (): string => 'Resolución';

export const ImageGenerationSettings__save_format = (): string => 'Formato de guardado';

export const ImageGenerationSettings__seed = (): string => 'Semilla';

export const ImageGenerationSettings__select_image_model = (): string => 'Seleccionar modelo de imagen';

export const ImageGenerationSettings__steps = (): string => 'Pasos';

export const ImageGenerationSettings__swap_width_and_height = (): string => 'Intercambiar ancho y alto';

export const ImageGenerationSettings__webp = (): string => 'WebP';

export const ImageGenerationSettings__width = (): string => 'Ancho';

export const ImageGenerationViewer__close_preview = (): string => 'Cerrar vista previa';

export const ImageGenerationViewer__details = (): string => "Details and actions";

export const ImageGenerationViewer__image_preview = (): string => 'Ver imagen';

export const ImageGenerationViewer__next_image = (): string => 'Imagen siguiente';

export const ImageGenerationViewer__previous_image = (): string => 'Imagen anterior';

export const ImageGenerationViewer__reset_view = (): string => 'Ajustar imagen';

export const ImageGenerationViewer__zoom_in = (): string => 'Acercar';

export const ImageGenerationViewer__zoom_out = (): string => 'Alejar';

export const ImageGenerationWorkspace__generate_without_saving = (): string => "Generar sin guardar en este espacio";

export const ImageHistoryImage__could_not_load_image = (): string => 'No se pudo cargar la imagen.';

export const ImageHistoryImage__image_unavailable = (): string => 'Este archivo de imagen no está disponible.';

export const ImageHistoryImage__loading_image = (): string => 'Cargando imagen…';

export const ImageHostModelDirectories__browser_storage = (): string => 'Almacenamiento del navegador (OPFS)';

export const ImageHostModelDirectories__browser_storage_unavailable = (): string => 'En este navegador no se pueden descargar modelos al almacenamiento del navegador (OPFS).';

export const ImageHostModelDirectories__choose_folder_above_owner = (): string => 'Elige la carpeta que contiene las carpetas de los propietarios de Hugging Face. Conserva las rutas de cada repositorio.';

export const ImageHostModelDirectories__download_to = (): string => 'Descargar en';

export const ImageHostModelDirectories__example_folder_layout = (): string => 'Nombres de carpetas y archivos de ejemplo';

export const ImageHostModelDirectories__folder_access = ({ access }: { access: 'readwrite' | 'read' | 'prompt' | 'missing' | 'error' | 'unsupported' }): string => ({
  readwrite: 'Acceso de lectura y escritura',
  read: 'Se necesita permiso de escritura',
  prompt: 'Se necesita permiso',
  missing: 'Selecciona la carpeta de nuevo',
  error: 'Carpeta no disponible',
  unsupported: 'No disponible en este navegador o compilación',
})[access];

export const ImageHostModelDirectories__link_folder = (): string => 'Vincular carpeta';

export const ImageHostModelDirectories__linked_folder = (): string => 'Carpeta vinculada';

export const ImageHostModelDirectories__linked_folders = ({ count }: { count: number }): string => `Carpetas vinculadas (${count})`;

export const ImageHostModelDirectories__linked_folders_unavailable = (): string => 'Este navegador o compilación no permite vincular carpetas.';

export const ImageHostModelDirectories__reconnect = (): string => 'Volver a conectar';

export const ImageHostModelDirectories__unlink = (): string => 'Desvincular';

export const ImageHostModelDirectories__unlink_keeps_files = (): string => 'Al desvincular, se conservan todos los archivos de la carpeta.';

export const ImageInferenceLocation__compute_with = (): string => "Procesar con";

export const ImageInferenceLocation__connect_in_rpc_settings = (): string => "Antes de generar, conecta explícitamente desde los ajustes de Naidan RPC.";

export const ImageInferenceLocation__explicit_model_configuration = (): string => "Configuración explícita del modelo";

export const ImageInferenceLocation__list_remote_models = (): string => "Listar modelos remotos";

export const ImageInferenceLocation__refresh_connections = (): string => "Actualizar conexiones";

export const ImageInferenceLocation__remote_model = (): string => "Modelo remoto";

export const ImageInferenceLocation__remote_models_are_read_only = (): string => "Solo se pueden seleccionar archivos de modelo que ya existen en el dispositivo remoto. Las descargas, importaciones y cambios en los ajustes del proveedor no se ofrecen de forma deliberada.";

export const ImageInferenceLocation__this_device = (): string => "Este dispositivo";

export const ImageInferenceLocation__use_configuration = (): string => "Usar esta configuración";

export const ImageInfoDisplay__copy_prompt = (): string => 'Copiar prompt';

export const ImageInfoDisplay__copy_seed = (): string => 'Copiar semilla';

export const ImageInfoDisplay__image_info = (): string => 'Información de la imagen';

export const ImageInfoDisplay__prompt = (): string => 'Prompt';

export const ImageInfoDisplay__seed = (): string => 'Semilla';
