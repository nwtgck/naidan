export const LmParametersEditor__presence_penalty = (): string => 'Penalización por presencia';

export const LmParametersEditor__reset_all = (): string => 'Restablecer todo';

export const LmParametersEditor__reset_to_default = (): string => 'Restablecer al valor predeterminado';

export const LmParametersEditor__stop_sequences_json_array = (): string => 'Secuencias de parada (array JSON)';

export const LmParametersEditor__temperature = (): string => 'Temperatura';

export const LmParametersEditor__top_p = (): string => 'Top P';

export const LmToolsSettings__changes_apply_to_this_browser_session_only_while_tool_config_persistence_is_disabled = (): string => 'Los cambios solo se aplican a esta sesión del navegador mientras la persistencia de la configuración de herramientas esté desactivada.';

export const LmToolsSettings__failed_to_save_chat_tool_settings = (): string => 'No se pudo guardar la configuración de herramientas del chat.';

export const LocalModelPreparation__local_files = (): string => "Archivos locales";

export const LocalModelSelectionDialog__cancel = (): string => 'Cancelar';

export const LocalModelSelectionDialog__choose_a_model_configuration = (): string => 'Elige una configuración del modelo';

export const LocalModelSelectionDialog__could_not_start_the_model_try_again = (): string => 'No se pudo iniciar el modelo. Vuelve a intentarlo.';

export const LocalModelSelectionDialog__start = (): string => 'Iniciar';

export const LocalModelSelectionDialog__these_files_contain_multiple_model_configurations = (): string => 'Elige la configuración que quieres usar de estos archivos.';

export const Logo__naidan_logo = (): string => 'Logotipo de Naidan';

export const MessageActions__compare_versions = (): string => 'Comparar versiones';

export const MessageActions__copied = (): string => '¡Copiado!';

export const MessageActions__copy_link = (): string => 'Copiar enlace';

export const MessageActions__copy_message = (): string => 'Copiar mensaje';

export const MessageActions__copy_raw = (): string => 'Copiar datos sin procesar';

export const MessageActions__edit_message = (): string => 'Editar mensaje';

export const MessageActions__failed_to_copy_message_link = (): string => 'No se pudo copiar el enlace del mensaje.';

export const MessageActions__fork_chat = (): string => 'Bifurcar chat';

export const MessageActions__message_link_copied = (): string => 'Enlace del mensaje copiado al portapapeles.';

export const MessageActions__more_actions = (): string => 'Más acciones';

export const MessageActions__more_message_tools = (): string => 'Más herramientas de mensajes';

export const MessageActions__regenerate_response = (): string => 'Regenerar respuesta';

export const MessageActions__resend_message = (): string => 'Reenviar mensaje';

export const MessageDiffModal__base = (): string => 'Base';

export const MessageDiffModal__comparing_base_version = ({ version }: { version: number }): string => (
  `Comparando base v${version}`
);

export const MessageDiffModal__copied = (): string => '¡Copiado!';

export const MessageDiffModal__copy_result = (): string => 'Copiar resultado';

export const MessageDiffModal__copy_this_version = (): string => 'Copiar esta versión';

export const MessageDiffModal__diff_on = (): string => 'Diff activado';

export const MessageDiffModal__exclude_from_diff = (): string => 'Excluir del diff';

export const MessageDiffModal__include = (): string => 'Incluir';

export const MessageDiffModal__include_in_diff = (): string => 'Incluir en el diff';

export const MessageDiffModal__loading_more_versions = (): string => 'Cargando más versiones...';

export const MessageDiffModal__message_history_and_compare = (): string => 'Historial de mensajes y comparación';

export const MessageDiffModal__off = (): string => 'Desactivado';

export const MessageDiffModal__reset_selection = (): string => 'Restablecer selección';

export const MessageDiffModal__select_versions_to_compare_differences = (): string => 'Selecciona versiones para comparar diferencias';

export const MessageDiffModal__skip = (): string => 'Omitir';

export const MessageDiffModal__target = (): string => 'Destino';

export const MessageDiffModal__target_version = ({ version }: { version: number }): string => (
  `Destino v${version}`
);

export const MessageEditBranchAction__choose_how_to_branch = (): string => "Elegir cómo bifurcar";

export const MessageEditBranchAction__generate_a_reply_after_saving = (): string => "Generar una respuesta después de guardar.";

export const MessageEditBranchAction__save_and_branch = (): string => "Guardar y bifurcar";

export const MessageEditBranchAction__save_without_generating_a_reply = (): string => "Guardar sin generar una respuesta.";

export const MessageItem__cancel = (): string => 'Cancelar';

export const MessageItem__clear = (): string => 'Borrar';

export const MessageItem__clear_all_text = (): string => 'Borrar todo el texto';

export const MessageItem__download_image = (): string => 'Descargar imagen';

export const MessageItem__generation_failed = (): string => 'Error de generación';

export const MessageItem__high = (): string => 'Alto';

export const MessageItem__image_generated = (): string => 'Imagen generada.';

export const MessageItem__image_missing = ({ fileName, fileSize }: { fileName: string; fileSize: string }): string => (
  `Falta la imagen (${fileName}) - ${fileSize}`
);

export const MessageItem__low = (): string => 'Bajo';

export const MessageItem__medium = (): string => 'Medio';

export const MessageItem__more_message_tools = (): string => 'Más herramientas de mensajes';

export const MessageItem__off = (): string => 'Desactivado';

export const MessageItem__open_advanced_editor = (): string => 'Abrir editor avanzado';

export const MessageItem__options_tools = (): string => 'Opciones/Herramientas';

export const MessageItem__retry = (): string => 'Reintentar';

export const MessageItem__send_and_branch = (): string => 'Enviar y bifurcar';

export const MessageItem__stop_generation = (): string => 'Detener generación';

export const MessageItem__think = (): string => 'Pensar';

export const MessageItem__think_disabled = (): string => 'Pensar: desactivado';

export const MessageItem__think_effort_note = ({ effortLabel }: { effortLabel: string }): string => (
  `Pensar: esfuerzo ${effortLabel}\n(Nota: algunos modelos pueden ignorar niveles de esfuerzo específicos)`
);

export const MessageItem__tools = (): string => 'Herramientas';

export const MessageItem__update_and_branch = (): string => 'Actualizar y bifurcar';

export const MessageItem__you = (): string => 'Tú';

export const MessagePartsEditor__add_part = (): string => "Añadir parte";

export const MessagePartsEditor__arguments_are_not_valid_json = (): string => "Los argumentos no son JSON válido.";

export const MessagePartsEditor__arguments_json = (): string => "Argumentos (JSON)";

export const MessagePartsEditor__attachment = (): string => "Archivo adjunto";

export const MessagePartsEditor__call_id = (): string => "ID de llamada";

export const MessagePartsEditor__cancelled = (): string => "Cancelado";

export const MessagePartsEditor__complete = (): string => "Completo";

export const MessagePartsEditor__could_not_apply_the_edit_your_draft_is_kept = (): string => "No se pudo aplicar la edición. Se conserva el borrador.";

export const MessagePartsEditor__created_at = (): string => "Fecha de creación";

export const MessagePartsEditor__duplicate_part = (): string => "Duplicar";

export const MessagePartsEditor__error_code = (): string => "Código de error";

export const MessagePartsEditor__executing = (): string => "En ejecución";

export const MessagePartsEditor__failed = (): string => "Fallido";

export const MessagePartsEditor__file_name = (): string => "Nombre de archivo";

export const MessagePartsEditor__file_unavailable = (): string => "Archivo no disponible";

export const MessagePartsEditor__interruption = (): string => "Interrupción";

export const MessagePartsEditor__message_details = (): string => "Detalles del mensaje";

export const MessagePartsEditor__move_part_down = (): string => "Bajar parte";

export const MessagePartsEditor__move_part_up = (): string => "Subir parte";

export const MessagePartsEditor__next_version = (): string => "Versión siguiente";

export const MessagePartsEditor__no_matching_tool_call_in_this_branch = (): string => "No hay una llamada a herramienta correspondiente en esta rama.";

export const MessagePartsEditor__no_recorded_model = (): string => "Sin modelo registrado";

export const MessagePartsEditor__part_actions = (): string => "Acciones de la parte";

export const MessagePartsEditor__partial = (): string => "Parcial";

export const MessagePartsEditor__previous_version = (): string => "Versión anterior";

export const MessagePartsEditor__reading_file = (): string => "Leyendo archivo…";

export const MessagePartsEditor__recorded_model = (): string => "Modelo registrado";

export const MessagePartsEditor__remove_part = (): string => "Eliminar parte";

export const MessagePartsEditor__replace_file = (): string => "Reemplazar archivo";

export const MessagePartsEditor__role = (): string => "Rol";

export const MessagePartsEditor__some_parts_need_the_current_role = (): string => "Algunas partes requieren el rol actual.";

export const MessagePartsEditor__status = (): string => "Estado";

export const MessagePartsEditor__succeeded = (): string => "Correcto";

export const MessagePartsEditor__text = (): string => "Texto";

export const MessagePartsEditor__tool_call = (): string => "Llamada a herramienta";

export const MessagePartsEditor__tool_name = (): string => "Nombre de herramienta";

export const MessagePartsEditor__tool_result = (): string => "Resultado de herramienta";

export const MessagePartsEditor__use_super_edit_for_other_roles = (): string => "Usa Super Edit para añadir partes de otros roles.";

export const MessageThinking__hide_thought_process = (): string => 'Ocultar proceso de pensamiento';

export const MessageThinking__show_thought_process = (): string => 'Mostrar proceso de pensamiento';

export const MessageThinking__thinking = (): string => 'Pensando...';

export const MessageThinking__thought_process = (): string => 'Proceso de pensamiento';

export const ModelDiscoveryPanel__back_to_model_list = (): string => "Volver a la lista de modelos";

export const ModelDiscoveryPanel__candidate_models = (): string => "Modelos sugeridos";

export const ModelDiscoveryPanel__close = (): string => "Cerrar";

export const ModelDiscoveryPanel__could_not_load_models = (): string => "No se pudieron cargar las herramientas de modelos.";

export const ModelDiscoveryPanel__enter_a_model_page_url = (): string => "Introduce la URL de la página del modelo en Hugging Face.";

export const ModelDiscoveryPanel__filter_by_model_or_developer = (): string => "Filtrar por modelo o desarrollador";

export const ModelDiscoveryPanel__filter_candidate_models = (): string => "Filtrar modelos sugeridos";

export const ModelDiscoveryPanel__find_models = (): string => "Buscar modelos";

export const ModelDiscoveryPanel__find_on_hugging_face = (): string => "Buscar en Hugging Face";

export const ModelDiscoveryPanel__find_other_models_on_hugging_face = (): string => "Buscar otros modelos en Hugging Face";

export const ModelDiscoveryPanel__in_use_in_this_chat = (): string => "En uso en este chat";

export const ModelDiscoveryPanel__memory_depends_on_context_and_settings = (): string => "La memoria necesaria depende de la longitud de la conversación y de los ajustes.";

export const ModelDiscoveryPanel__memory_hint = (): string => "Memoria estimada";

export const ModelDiscoveryPanel__model_size = (): string => "Tamaño del modelo";

export const ModelDiscoveryPanel__models_on_your_device = (): string => "Modelos locales";

export const ModelDiscoveryPanel__no_matching_candidates = (): string => "No hay modelos sugeridos que coincidan.";

export const ModelDiscoveryPanel__prepare_this_model_in_a_new_chat = (): string => "Preparar este modelo en un chat nuevo.";

export const ModelDiscoveryPanel__saved = (): string => "Guardado";

export const ModelDiscoveryPanel__start_a_new_chat_with_the_saved_model = (): string => "Iniciar un chat nuevo con el modelo guardado.";

export const ModelDiscoveryPanel__ways_to_find_models = (): string => "Formas de buscar modelos";

export const ModelDownloads__activity = ({ active, queued }: { active: number; queued: number }): string => `${active} descargando · ${queued} en espera`;

export const ModelDownloads__back_to_list = (): string => "Volver a la lista";

export const ModelDownloads__cancel = (): string => "Cancelar";

export const ModelDownloads__cancelling = (): string => "Cancelando";

export const ModelDownloads__checking = (): string => "Comprobando archivos guardados";

export const ModelDownloads__clear_completed = (): string => "Borrar historial completado";

export const ModelDownloads__close = (): string => "Cerrar";

export const ModelDownloads__complete = (): string => "Completado";

export const ModelDownloads__completed_count = ({ count }: { count: number }): string => `Completadas · ${count}`;

export const ModelDownloads__destination = (): string => "Destino";

export const ModelDownloads__details = (): string => "Detalles";

export const ModelDownloads__download_status = (): string => "Estado de las descargas";

export const ModelDownloads__download_url = (): string => "URL de descarga";

export const ModelDownloads__downloading = (): string => "Descargando";

export const ModelDownloads__downloads = (): string => "Descargas";

export const ModelDownloads__failed = (): string => "Error en la descarga";

export const ModelDownloads__file = (): string => "Archivo";

export const ModelDownloads__file_details = (): string => "Detalles de los archivos";

export const ModelDownloads__files = ({ count }: { count: number }): string => `${count} archivos`;

export const ModelDownloads__history_is_session_only = (): string => "Al recargar se borra el historial, no los archivos.";

export const ModelDownloads__image_model = (): string => "Modelo de imagen";

export const ModelDownloads__language_model = (): string => "Modelo de lenguaje";

export const ModelDownloads__linked_folder = (): string => "Carpeta vinculada";

export const ModelDownloads__no_pending_downloads = (): string => "No hay descargas pendientes";

export const ModelDownloads__pause = (): string => "Pausar";

export const ModelDownloads__paused = (): string => "En pausa";

export const ModelDownloads__pausing = (): string => "Pausando";

export const ModelDownloads__preparing = (): string => "Preparando";

export const ModelDownloads__queue_position = ({ position }: { position: number }): string => `En espera · posición ${position}`;

export const ModelDownloads__resume = (): string => "Reanudar";

export const ModelDownloads__retry = (): string => "Reintentar";

export const ModelDownloads__unknown_size = (): string => "Tamaño desconocido";

export const ModelDownloads__verifying = (): string => "Verificando";

export const ModelDownloads__waiting = (): string => "En espera";

export function ModelExecutionBadge__execution_not_observed() {
  return 'Execution method not observed';
}

export function ModelExecutionBadge__native_architecture() {
  return 'Standard implementation';
}

export function ModelExecutionBadge__registered_model_graph() {
  return 'Registered model graph';
}

export const ModelSelectorConfigurationSummary__change = (): string => "Cambiar";

export const ModelSelectorConfigurationSummary__change_configuration = (): string => "Cambiar configuración";

export const ModelSelectorConfigurationSummary__choose = (): string => "Elige una configuración";

export const ModelSelectorConfigurationSummary__multimodal_excluded = (): string => "Sin multimodal";

export const ModelSelectorConfigurationSummary__multimodal_included = (): string => "Con multimodal";

export const ModelSelectorConfigurationSummary__selected = (): string => "Configuración seleccionada";

export const ModelSelectorConfigurationSummary__standard = (): string => "Configuración predeterminada";

export const ModelSelectorConfiguration__collapse = (): string => "Contraer configuración del modelo";

export const ModelSelectorDownloadAction__complete = (): string => "Descarga completada";

export const ModelSelectorDownloadAction__download = (): string => "Descargar ahora";

export const ModelSelectorDownloadAction__download_model = ({ model }: { model: string }): string => `Descargar ${model}`;

export const ModelSelectorDownloadAction__downloaded = (): string => "Descargado";

export const ModelSelectorDownloadAction__downloading = (): string => "Descargando";

export const ModelSelectorDownloadAction__failed = (): string => "No se pudo descargar";

export const ModelSelectorDownloadAction__paused = (): string => "En pausa";

export const ModelSelectorDownloadAction__preparing = (): string => "Preparando";

export const ModelSelectorDownloadAction__progress_for_model = ({ model }: { model: string }): string => `Progreso de descarga de ${model}`;

export const ModelSelectorDownloadAction__queued = (): string => "En cola";

export const ModelSelectorDownloadAction__resume = (): string => "Reanudar descarga";

export const ModelSelectorDownloadAction__retry = (): string => "Reintentar descarga";

export const ModelSelectorDownloadAction__stop = (): string => "Detener descarga";

export const ModelSelectorDownloadAction__stop_for_model = ({ model }: { model: string }): string => `Detener la descarga de ${model}`;

export const ModelSelectorDownloadAction__stopping = (): string => "Deteniendo";

export const ModelSelectorDownloadAction__verifying = (): string => "Verificando";

export const ModelSelectorFileImport__add_model_options = (): string => "Opciones para añadir un modelo";

export const ModelSelectorFileImport__added_models = (): string => "Modelos añadidos";

export const ModelSelectorFileImport__cancel_import = (): string => "Detener";

export const ModelSelectorFileImport__checking_files = (): string => "Comprobando archivos del modelo…";

export const ModelSelectorFileImport__choose_files = (): string => "Elegir archivos";
