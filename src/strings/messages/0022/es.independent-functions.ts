export const translation__detect_language = (): string => "Detectar idioma";

export const translation__easy_japanese = (): string => "Japonés sencillo";

export const translation__enter_source_text = (): string => "Escribe el texto que quieres traducir";

export const translation__find_translation_models = (): string => "Buscar modelos de traducción";

export const translation__glossary = (): string => "Glosario";

export const translation__japanese_style = (): string => "Estilo del japonés";

export const translation__model_selection_help = (): string => "Tras añadir un modelo, selecciona «Usar para traducir». No se cambia el modelo predeterminado del chat.";

export const translation__model_unreadable = (): string => "No se pudo leer el modelo. Comprueba que sus archivos sigan disponibles.";

export const translation__models_on_your_device = (): string => 'Modelos en tu dispositivo';

export const translation__no_matching_languages = (): string => 'No hay idiomas coincidentes';

export const translation__plain_style = (): string => "Informal";

export const translation__polite_style = (): string => "Formal";

export const translation__preferences_not_saved = (): string => "No se pudieron guardar los ajustes. La selección anterior no ha cambiado. Vuelve a seleccionar.";

export const translation__preparing_model = (): string => "Preparando el modelo…";

export const translation__previous_translation = (): string => 'Traducción anterior';

export const translation__privacy_notice = (): string => "Solo se guardan el modelo y los idiomas. No se guardan el texto original, las traducciones ni las opciones adicionales.";

export const translation__processing_source = (): string => "Procesando el texto original…";

export const translation__reference_context = (): string => "Contexto de referencia";

export const translation__remove_term = (): string => "Eliminar término";

export const translation__reserved_tokens_not_allowed = (): string => "El texto, el contexto y el glosario no pueden contener tokens reservados que empiecen por <|plamo:.";

export const translation__runtime_busy = (): string => "Otra tarea está usando el motor del modelo.";

export const translation__runtime_unavailable = (): string => "Este entorno no puede ejecutar el motor seleccionado. Revisa los ajustes del modelo de traducción.";

export const translation__search_languages = (): string => 'Buscar idiomas';

export const translation__selected_model = (): string => "Seleccionado";

export const translation__source_language = (): string => "Idioma de origen";

export const translation__source_term = (): string => "Término original";

export const translation__source_text = (): string => "Texto original";

export const translation__source_too_long = (): string => "La entrada y la salida superan el contexto del modelo. Divide el texto o ajusta el límite de contexto en los ajustes del modelo.";

export const translation__stop = (): string => "Detener";

export const translation__stopping = (): string => "Deteniendo…";

export const translation__supported_models_help = (): string => "Se admite PLaMo 3 Translate. Al seleccionar un modelo se comprueba su plantilla de traducción. La biblioteca compartida también muestra modelos para otros usos.";

export const translation__swap_languages = (): string => "Intercambiar idiomas (requiere un idioma de origen explícito)";

export const translation__target_language = (): string => "Idioma de destino";

export const translation__translate = (): string => "Traducir";

export const translation__translated_term = (): string => "Término traducido";

export const translation__translated_text = (): string => "Traducción";

export const translation__translating = (): string => "Traduciendo…";

export const translation__translation = (): string => "Traducción";

export const translation__translation_appears_here = (): string => "La traducción aparecerá aquí";

export const translation__translation_complete = (): string => "Traducción completada";

export const translation__translation_failed = (): string => "La traducción falló. Revisa el modelo y la configuración de ejecución e inténtalo de nuevo.";

export const translation__translation_options = (): string => "Opciones de traducción";

export const translation__translation_stopped = (): string => "Detenido. La traducción mostrada está incompleta.";

export const translation__translation_truncated = (): string => "Se alcanzó el límite de salida. Divide el texto original y vuelve a traducir.";

export const translation__unexpected_model_output = (): string => "El modelo devolvió una respuesta no compatible en lugar de una traducción.";

export const translation__unsupported_model = (): string => "Este modelo no tiene una plantilla de traducción compatible. Selecciona un modelo GGUF de PLaMo 3 Translate.";

export const translation__use_for_translation = (): string => "Usar para traducir";

export const translation__waiting_for_translation = (): string => "Esperando el primer texto traducido…";

export const useAppEntry__could_not_open_model_browser = () => "No se pudo abrir el explorador de modelos.";

// TODO: Translate this message into Spanish.
export const useAudioTranscriptionPreferences__could_not_save_auto_copy = (): string => 'Could not save the automatic copy setting. Try again.';

// TODO: Translate this message into Spanish.
export const useAudioTranscriptionPreferences__could_not_save_microphone_segment_length = (): string => "Could not save the microphone segment length.";

// TODO: Translate this message into Spanish.
export const useAudioTranscriptionPreferences__could_not_save_model_auto_load = (): string => "Could not save the automatic model loading setting.";

// TODO: Translate this message into Spanish.
export const useAudioTranscriptionPreferences__could_not_save_model_selection = (): string => "Could not save the selected transcription model.";

// TODO: Translate this message into Spanish.
export const useAudioTranscriptionPreferences__could_not_save_recognition_language = (): string => "Could not save the audio language.";

export const useBinaryActions__delete_binary_object = (): string => '¿Eliminar objeto binario?';

export const useBinaryActions__delete_binary_object_warning = ({ name }: { name: string }): string => `¿Seguro que quieres eliminar "${name}"? Esta acción no se puede deshacer. Los mensajes de chat que hagan referencia a este archivo lo mostrarán como ausente.`;

export const useBinaryActions__delete_permanently = (): string => 'Eliminar permanentemente';

export const useChatLifecycle__chat_was_deleted = ({ chatTitle }: {
  readonly chatTitle:
    | { readonly type: 'titled', readonly value: string }
    | { readonly type: 'untitled' },
}): string => {
  switch (chatTitle.type) {
  case 'titled':
    return `Chat "${chatTitle.value}" eliminado`;
  case 'untitled':
    return 'Chat "Sin título" eliminado';
  default: {
    const _ex: never = chatTitle;
    return _ex;
  }
  }
};

export const useChatLifecycle__undo = (): string => 'Deshacer';

export const useChatOrganization__copy_of_chat_group = ({ groupName }: { groupName: string }): string => `Copia de ${groupName}`;

export const useImageGeneration__failed_to_generate_image = (): string => 'No se pudo generar la imagen.';

export const useImageGeneration__failed_to_reencode_image = ({ format }: { format: string }): string => `No se pudo volver a codificar la imagen a ${format}; se usará la original`;

export const useImageGeneration__no_suitable_image_generation_model_found = (): string => 'No se encontró ningún modelo de generación de imágenes adecuado (empezando por x/z-image-turbo:)';

export const useLocalModelStart__could_not_save_the_default_model_your_chat_is_ready = (): string => 'No se pudo guardar el modelo predeterminado. Tu chat está listo.';

export const usePrompt__prompt = (): string => 'Prompt';

export const useSettings__data_successfully_imported_from_url = (): string => 'Datos importados correctamente desde la URL.';

export const useSettings__failed_to_fetch_models_for_settings = (): string => 'No se pudieron obtener modelos para la configuración';

export const useSettings__failed_to_import_data_from_url = (): string => 'No se pudieron importar los datos desde la URL.';

export const useSettings__invalid_storage_type_falling_back_to_default_detection = (): string => 'Se encontró un tipo de almacenamiento no válido en localStorage. Se usará la detección predeterminada.';

export const useSettings__ok = (): string => 'OK';

export const useSettings__request_to_use_storage_type_was_ignored = ({ savedStorageType, requestedStorageType }: { savedStorageType: string; requestedStorageType: string }): string => `El tipo de almacenamiento ya está configurado como "${savedStorageType}". Se ignoró la solicitud de usar "${requestedStorageType}" mediante un parámetro de consulta.`;

export const useSettings__storage_already_initialized = (): string => 'El almacenamiento ya está inicializado';

export const useSettings__storage_type_is_already_set_and_requested_type_was_ignored = ({ savedStorageType, requestedStorageType }: { savedStorageType: string; requestedStorageType: string }): string => `El tipo de almacenamiento ya está configurado como "${savedStorageType}". Se ignoró el tipo solicitado "${requestedStorageType}" mediante un parámetro de consulta.`;

export const volumes__access_mode = (): string => 'Modo de acceso';

export const volumes__active_count = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'activo' : 'activos'}`;

export const volumes__add_folder = (): string => 'Añadir carpeta';

export const volumes__add_folder_requires_chromium = (): string => 'Añadir carpeta requiere un navegador basado en Chromium';

export const volumes__add_or_copy_folder_into_browser_storage = (): string => 'Añade una carpeta o copia una al almacenamiento del navegador.';

export const volumes__ai_can_read_and_modify_files = (): string => 'La IA puede leer y modificar archivos';

export const volumes__ai_can_read_not_write = (): string => 'La IA puede leer archivos, pero no escribir';

export const volumes__cancel = (): string => 'Cancelar';

export const volumes__change_access_later = (): string => 'Puedes cambiarlo más tarde en la configuración de la carpeta.';

export const volumes__choose_access_level = (): string => 'Elegir nivel de acceso';

export const volumes__chromium_browser_over_https = (): string => 'Usa Chrome, Edge, Brave, Opera, Vivaldi o Arc mediante HTTPS.';

export const volumes__configure = (): string => 'Configurar';

export const volumes__copied = (): string => 'Copiado';

export const volumes__copied_folder = (): string => 'Carpeta copiada';

export const volumes__copy_does_not_change_disk_files = (): string => 'Se crea una copia; los archivos del disco permanecen exactamente como están.';

export const volumes__copy_folder = (): string => 'Copiar carpeta';

export const volumes__copy_is_stored_in_browser_opfs = (): string => (
  'La copia se guarda en el almacenamiento privado aislado por origen del navegador (OPFS), persiste entre sesiones y funciona sin conexión.'
);

export const volumes__copy_single_file_instead = (): string => 'Copiar un solo archivo en su lugar';

export const volumes__copying_file_to_browser = (): string => 'Copiando archivo al navegador...';

export const volumes__copying_folder_to_browser = (): string => 'Copiando carpeta al navegador...';

export const volumes__delete = (): string => 'Eliminar';

export const volumes__delete_folder = (): string => 'Eliminar carpeta';

export const volumes__delete_folder_warning = ({ name }: { name: string }): string => (
  `¿Seguro que quieres eliminar «${name}»? Esto eliminará permanentemente todos los datos copiados del navegador.`
);

export const volumes__drop_to_copy_to_browser = (): string => 'Suelta para copiar al navegador';

export const volumes__failed_to_add_folder = (): string => 'No se pudo añadir la carpeta';

export const volumes__failed_to_add_folder_with_error = ({ errorMessage }: { errorMessage: string }): string => `No se pudo añadir la carpeta: ${errorMessage}`;

export const volumes__failed_to_copy = ({ errorMessage }: { errorMessage: string }): string => `No se pudo copiar: ${errorMessage}`;

export const volumes__failed_to_copy_file = ({ errorMessage }: { errorMessage: string }): string => `No se pudo copiar el archivo: ${errorMessage}`;

export const volumes__failed_to_copy_folder = ({ errorMessage }: { errorMessage: string }): string => `No se pudo copiar la carpeta: ${errorMessage}`;

export const volumes__failed_to_delete_folder = (): string => 'No se pudo eliminar la carpeta';

export const volumes__failed_to_load_folders = (): string => 'No se pudieron cargar las carpetas';

export const volumes__failed_to_remove_folder = (): string => 'No se pudo quitar la carpeta';

export const volumes__failed_to_rename_folder = (): string => 'No se pudo cambiar el nombre de la carpeta';

export const volumes__failed_to_update_path_settings = (): string => 'No se pudo actualizar la configuración de ruta';

export const volumes__file_copied_to_your_folders = ({ name }: { name: string }): string => `«${name}» se copió a tus carpetas`;

export const volumes__file_progress = ({ processed, total }: { processed: number; total: number }): string => `${processed} / ${total} ${total === 1 ? 'archivo' : 'archivos'}`;

export const volumes__folder_added_to_your_folders = ({ name }: { name: string }): string => `«${name}» se añadió a tus carpetas`;

export const volumes__folder_deleted = (): string => 'Carpeta eliminada';

export const volumes__folder_is_no_longer_in_use = ({ name }: { name: string }): string => `«${name}» ya no está en uso`;

export const volumes__folder_is_now_in_use = ({ name }: { name: string }): string => `«${name}» está ahora en uso`;

export const volumes__folder_or_file = (): string => 'Carpeta o archivo';

export const volumes__folder_removed = (): string => 'Carpeta quitada';

export const volumes__folders = (): string => 'Carpetas';

export const volumes__give_ai_access_to_files_in_your_folders = (): string => 'Da a la IA acceso a los archivos de tus carpetas';

export const volumes__imported_folder = (): string => 'Carpeta importada';

export const volumes__in_use = (): string => 'En uso';

export const volumes__in_use_globally = (): string => 'En uso globalmente';

export const volumes__linked = (): string => 'Vinculado';

export const volumes__linked_folder = (): string => 'Carpeta vinculada';

export const volumes__linking_external_folders_not_supported = (): string => 'Este navegador no admite vincular carpetas externas.';

export const volumes__more_actions = (): string => 'Más acciones';

export const volumes__mount_path_already_in_use = (): string => 'La ruta de montaje ya está en uso';

export const volumes__name_cannot_be_empty = (): string => 'El nombre no puede estar vacío';

export const volumes__no_folders_configured = (): string => 'No hay carpetas configuradas';

export const volumes__not_in_use = (): string => 'No está en uso';

export const volumes__not_in_use_globally = (): string => 'No está en uso globalmente';

export const volumes__not_supported_in_browser_or_context = (): string => 'No es compatible con este navegador o contexto.';

export const volumes__opfs_not_supported = (): string => 'Este navegador no admite OPFS.';

export const volumes__original_folder_is_never_touched = (): string => 'Tu carpeta original nunca se modifica';

export const volumes__path = (): string => 'Ruta';

export const volumes__path_settings_updated = (): string => 'Configuración de ruta actualizada';

export const volumes__permission_denied_folder_may_not_be_accessible = (): string => 'Permiso denegado. Es posible que no se pueda acceder a la carpeta.';

export const volumes__read_only = (): string => 'Solo lectura';

export const volumes__read_write = (): string => 'Lectura/escritura';

export const volumes__remove = (): string => 'Quitar';

export const volumes__remove_folder = (): string => 'Quitar carpeta';

export const volumes__remove_folder_warning = ({ name }: { name: string }): string => (
  `¿Seguro que quieres quitar «${name}»? Dejará de usarse, pero los archivos originales no se verán afectados.`
);

export const volumes__rename = (): string => 'Cambiar nombre';

export const volumes__save = (): string => 'Guardar';

export const volumes__save_changes = (): string => 'Guardar cambios';

export const volumes__stop_using = (): string => 'Dejar de usar';

export const volumes__use = (): string => 'Usar';

export const volumes__what_is_copy_folder = (): string => '¿Qué es Copiar carpeta?';

export const volumes__why_add_folder_disabled = (): string => '¿Por qué está desactivado Añadir carpeta?';

export const weshTerminal__cancel = (): string => 'Cancelar';

export const weshTerminal__close_session = (): string => 'Cerrar sesión';

export const weshTerminal__close_session_aria = (): string => 'Cerrar sesión';

export const weshTerminal__close_session_question = (): string => '¿Cerrar sesión?';

export const weshTerminal__close_terminal = (): string => 'Cerrar terminal';

export const weshTerminal__debug_terminal = (): string => 'Terminal de depuración';

export const weshTerminal__initializing_worker = (): string => 'Inicializando worker…';

export const weshTerminal__new = (): string => 'Nuevo';

export const weshTerminal__no_sessions_press_new_to_start_a_worker_backed_shell = (): string => 'No hay sesiones. Pulsa «Nuevo» para iniciar un shell basado en un worker.';

export const weshTerminal__session = ({ sessionNumber }: { sessionNumber: number }): string => `Sesión ${sessionNumber}`;

export const weshTerminal__this_will_dispose_the_worker_and_lose_the_session_history_continue = (): string => 'Esto finalizará el worker y se perderá el historial de la sesión. ¿Continuar?';

export const weshTerminal__wesh_terminal = (): string => 'Terminal de Wesh';

export const workflow__add_field = (): string => "Añadir campo";

export const workflow__add_item = (): string => "Añadir elemento";

export const workflow__add_message = (): string => "Add message";

export const workflow__add_numbers = (): string => 'Add (+)';

export const workflow__add_reference_image = (): string => "Añadir imagen de referencia";

export const workflow__add_step = (): string => "Add step";

export const workflow__add_text_part = (): string => "Añadir texto";

export const workflow__all_conditions = (): string => 'All conditions are true';

export const workflow__allow = (): string => "Allow for this run";

export const workflow__any_condition = (): string => 'Any condition is true';

export const workflow__append_messages = (): string => "Append messages before generation";

export const workflow__apply = (): string => "Apply";

export const workflow__apply_image_model_selection = (): string => "Aplicar esta selección de modelo";

export const workflow__arithmetic = (): string => 'Calculate a number';

export const workflow__array = (): string => "Lista";

export const workflow__at_least = (): string => 'At least (≥)';

export const workflow__at_most = (): string => 'At most (≤)';

export const workflow__audio_connection_permission = (): string => "¿Permitir la generación local de audio?";

export const workflow__audio_generation_limit = (): string => "Cuando el audio alcanza un límite de generación";

export const workflow__audio_outputs_help = (): string => "Salidas: audio (archivo WAV), metadata (formato real y motivo de finalización) y complete (si la generación terminó normalmente). Detener el flujo siempre descarta el audio aún en curso.";

export const workflow__audio_reference_help = (): string => "Conecta una salida binaria de Leer archivo o de un paso de audio anterior. El audio de referencia no debe superar 16 MiB ni 30 segundos; no se recorta automáticamente.";

export const workflow__back_to_chats = (): string => "Back to chats";

export const workflow__back_to_editor = (): string => "Back to editor";

export const workflow__backup_contains_content = (): string => "Las exportaciones completas contienen el contenido introducido, los ajustes de conexión y posibles credenciales. Revísalas antes de compartirlas.";

export const workflow__body = (): string => "Steps to repeat";

export const workflow__boolean = (): string => "Verdadero o falso";

export const workflow__call_tool = (): string => "Llamar herramienta";

export const workflow__cancel = (): string => "Cancel";

export const workflow__cancelled = (): string => "Stopped";

export const workflow__choices_help = (): string => "Indica entre 2 y 10 opciones de texto distintas y de una sola línea. El texto seleccionado será la salida.";

export const workflow__choose_value = (): string => "Elegir valor";

export const workflow__clear_results = (): string => "Cerrar resultados";

export const workflow__close_result = (): string => "Cerrar resultado";

export const workflow__collect_results = (): string => "Recopilar cada resultado";

export const workflow__compare_numbers = (): string => 'Compare numbers';

export const workflow__completed = (): string => "Completed";

export const workflow__compose_json = (): string => "Componer JSON";

export const workflow__condition = (): string => "Condition";

export const workflow__confirm_clear = (): string => "¿Cerrar la vista de resultados actual? El historial guardado y los archivos escritos en carpetas se conservarán. Los archivos temporales seguirán su ciclo de vida habitual.";

export const workflow__confirm_delete = (): string => "Delete this saved definition? Generated files will not be deleted.";

export const workflow__confirm_discard = (): string => "Discard unapplied JSON or unsaved changes?";
