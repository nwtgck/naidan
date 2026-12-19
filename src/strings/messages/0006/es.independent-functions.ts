export const FeatureFlagsSettings__move_chat_on_send = (): string => 'Mover chat al enviar';

export const FeatureFlagsSettings__moves_active_chat_after_send = (): string => 'Mueve el chat activo después de enviar un mensaje.';

export const FeatureFlagsSettings__saves_tool_settings = (): string => 'Guarda la configuración de herramientas global, de grupo de chats y de chat.';

export const FeatureFlagsSettings__shell_disabled_details = (): string => 'Desactivado para este perfil del navegador. Actívalo para volver a mostrar Shell en el navegador en el menú de herramientas del chat.';

export const FeatureFlagsSettings__shell_enabled_details = (): string => 'Activado de forma predeterminada para este perfil del navegador. Desactívalo para quitar Shell en el navegador del menú de herramientas del chat.';

export const FeatureFlagsSettings__shell_in_browser = (): string => 'Shell en el navegador';

export const FeatureFlagsSettings__shows_folders_tab = (): string => 'Muestra la pestaña Carpetas en Configuración.';

export const FeatureFlagsSettings__shows_generation_speed_in_chat = (): string => "Muestra la velocidad de generación junto a los mensajes del chat.";

export const FeatureFlagsSettings__shows_shell_in_chat_tools = (): string => 'Muestra Shell en el navegador en el menú de herramientas del chat.';

export const FeatureFlagsSettings__tool_config_persistence = (): string => 'Persistencia de la configuración de herramientas';

export const FeatureFlagsSettings__tool_persistence_disabled_details = (): string => 'La configuración guardada sigue activa. La configuración global y de grupo de chats es de solo lectura, mientras que los cambios nuevos del chat duran solo durante la sesión actual del navegador.';

export const FeatureFlagsSettings__tool_persistence_enabled_details = (): string => 'Las sobrescrituras globales, de grupo de chats y de chat se guardan de forma persistente. Desactívalo para que los nuevos cambios del chat solo se apliquen durante la ejecución, manteniendo activa la configuración guardada.';

export const FeatureFlagsSettings__use_fake_lm_endpoint = ({ endpointUrl }: { endpointUrl: string }): string => (
  `Usa ${endpointUrl} como endpoint compatible con OpenAI u Ollama.`
);

export const FeatureFlagsSettings__uses_bundled_fake_lm = (): string => 'Usa el Fake LM incluido para probar endpoints.';

export const FeatureFlagsSettings__view_token_counts_and_measurement_intervals = (): string => "También permite consultar los tokens de salida y los intervalos medidos. Las mediciones se conservan hasta que recargues.";

export const FileExplorerBinaryPreview__byte_offset = (): string => "Posición de byte";

export const FileExplorerBinaryPreview__byte_range = ({ start, end }: { start: number, end: number }): string => `Bytes ${start.toLocaleString("es")}–${end.toLocaleString("es")}`;

export const FileExplorerBinaryPreview__file_changed = (): string => "El archivo ha cambiado. Vuelve a abrirlo para leer más bytes.";

export const FileExplorerBinaryPreview__first_bytes = ({ count }: { count: number }): string => `Se muestran los primeros ${count.toLocaleString('es')} bytes`;

export const FileExplorerBinaryPreview__go_to_offset = (): string => "Ir";

export const FileExplorerBinaryPreview__show_as_text = (): string => 'Mostrar como texto';

export const FileExplorerBinaryPreview__show_more = (): string => "Mostrar más";

export const FileExplorerDelimitedView__could_not_display_as_a_table = (): string => 'No se pudo mostrar como tabla.';

export const FileExplorerDelimitedView__no_complete_rows_to_display = (): string => 'No hay filas completas para mostrar.';

export const FileExplorerDelimitedView__row_column = ({ row, column }: { row: number; column: number }): string => `Fila ${row}, columna ${column}`;

export const FileExplorerDelimitedView__save_table_changes = (): string => 'Guardar cambios en la tabla';

export const FileExplorerDelimitedView__show_more_rows = (): string => 'Mostrar más filas';

export const FileExplorerDelimitedView__showing_part_of_the_file = (): string => 'Se muestra parte del archivo.';

export const FileExplorerFileContent__save_as_utf8 = (): string => 'Guarda una copia en UTF-8 para conservar el archivo original.';

export const FileExplorerFileContent__use_one_of_these_file_extensions = ({ extensions }: { extensions: string }): string => (
  `Usa una de estas extensiones de archivo (${extensions}).`
);

export const FileExplorerFileView__resize_tree = (): string => 'Cambiar el ancho del árbol de carpetas';

export const FileExplorerImageView__could_not_load_image = (): string => 'No se pudo cargar la imagen.';

export const FileExplorerImageView__edit_image = (): string => 'Editar imagen';

export const FileExplorerImageView__fit_image = (): string => 'Ajustar imagen';

export const FileExplorerImageView__zoom_in = (): string => 'Acercar';

export const FileExplorerImageView__zoom_out = (): string => 'Alejar';

export const FileExplorerModelView__architecture = (): string => 'Arquitectura';

export const FileExplorerModelView__copied = (): string => 'Copiado';

export const FileExplorerModelView__copy_value = (): string => 'Copiar valor';

export const FileExplorerModelView__edit_value = (): string => 'Editar valor';

export const FileExplorerModelView__failed_to_copy_value = (): string => 'No se pudo copiar el valor';

export const FileExplorerModelView__failed_to_prepare_metadata_changes = (): string => 'No se pudieron preparar los cambios en los metadatos';

export const FileExplorerModelView__failed_to_read_metadata_value = (): string => 'No se pudo leer el valor de los metadatos';

export const FileExplorerModelView__failed_to_read_model = (): string => 'No se pudieron leer los detalles del modelo';

export const FileExplorerModelView__file_offset = (): string => 'Posición en el archivo';

export const FileExplorerModelView__gguf_version = (): string => 'Versión de GGUF';

export const FileExplorerModelView__metadata = (): string => 'Metadatos';

export const FileExplorerModelView__next_page = (): string => 'Página siguiente';

export const FileExplorerModelView__original_shape = (): string => 'Forma original';

export const FileExplorerModelView__original_value = (): string => 'Valor original';

export const FileExplorerModelView__overview = (): string => 'Resumen';

export const FileExplorerModelView__previous_page = (): string => 'Página anterior';

export const FileExplorerModelView__review_and_save = (): string => 'Revisar y guardar';

export const FileExplorerModelView__shard = (): string => 'Fragmento';

export const FileExplorerModelView__tensor_shape = (): string => 'Forma';

export const FileExplorerModelView__tensors = (): string => 'Tensores';

export const FileExplorerModelView__tokenizer = (): string => 'Tokenizador';

export const FileExplorerModelView__value = (): string => 'Valor';

export const FileExplorerModelView__value_is_not_set = (): string => 'No hay ningún valor definido';

export const FileExplorerNewFileDialog__an_empty_file_with_this_name_exists = (): string => 'Ya hay un archivo vacío con este nombre en la carpeta. Elige otro nombre para volver a intentarlo.';

export const FileExplorerNewFileDialog__paste_one_file_at_a_time = (): string => 'Pega un archivo a la vez.';

export const FileExplorerNewFileDialog__paste_text_or_a_file = (): string => 'Pega texto o un archivo aquí';

export const FileExplorerNewFileDialog__remove_attachment = (): string => 'Quitar archivo adjunto';

export const FileExplorerPatchView__change = (): string => 'Cambio';

export const FileExplorerPatchView__new_line = (): string => 'Línea nueva';

export const FileExplorerPatchView__no_newline_at_end_of_file = (): string => 'No hay salto de línea al final del archivo';

export const FileExplorerPatchView__old_line = (): string => 'Línea anterior';

export const FileExplorerPatchView__showing_source = (): string => 'Mostrando el texto original del parche';

export const FileExplorerPreviewPanel__resize_preview = (): string => 'Cambiar el ancho de la vista previa';

export const FileExplorerPreviewPanel__showing_the_beginning_of_this_file = (): string => "Se muestra el inicio del archivo.";

export const FileExplorerTextWrapButton__wrap_text = (): string => 'Ajustar texto';

export const GenerationSpeed__always_show_token_count_and_interval = (): string => "Mostrar siempre los tokens de salida y el intervalo medido";

export const GenerationSpeed__could_not_save_display_settings = (): string => "No se pudo guardar la configuración de visualización. Inténtalo de nuevo.";

export const GenerationSpeed__enable_again_in_developer_settings = (): string => "Puedes volver a activar esta opción en Configuración > Desarrollador > Funciones experimentales.";

export const GenerationSpeed__generation_details = (): string => "Detalles de generación";

export const GenerationSpeed__generation_number = ({ n }: { n: number }): string => `Generación ${n}`;

export const GenerationSpeed__input_tokens = (): string => "Tokens de entrada";

export const GenerationSpeed__llama_cpp_server_timings = (): string => "Medición en vivo de llama.cpp server";

export const GenerationSpeed__llama_cpp_server_timings_help = (): string => "Ajuste global aplicado desde la siguiente respuesta si se muestra la velocidad. La detección automática consulta /props; si no está disponible, se usa la medición habitual.";

export const GenerationSpeed__llama_cpp_server_timings_mode = ({ mode }: { mode: 'auto' | 'enabled' | 'disabled' }): string => {
  switch (mode) {
  case 'auto': return "Detectar automáticamente";
  case 'enabled': return "Solicitar siempre";
  case 'disabled': return "No solicitar";
  default: {
    const exhaustive: never = mode;
    throw new Error(`Unhandled timings mode: ${exhaustive}`);
  }
  }
};

export const GenerationSpeed__llama_cpp_server_timings_warning = (): string => "«Solicitar siempre» envía timings_per_token a todas las conexiones compatibles con OpenAI usadas para el chat. Los servidores no compatibles pueden rechazar la generación.";

export const GenerationSpeed__measured_interval = ({ value }: { value: string }): string => `Medido ${value} s`;

export const GenerationSpeed__measured_units = ({ unit }: { unit: 'tokens' | 'characters' }): string => ({ tokens: "Tokens medidos", characters: "Caracteres recibidos" }[unit]);

export const GenerationSpeed__measurement_description = ({ measurement }: { measurement: 'ollama_eval' | 'llama_cpp_predicted' | 'worker_sample_interval' | 'client_request' | 'received_text' }): string => ({
  ollama_eval: "Cantidad de salida y tiempo de generación informados por Ollama. Excluye herramientas y procesamiento de entrada.",
  llama_cpp_predicted: "Tiempos de generación de llama.cpp server. Excluye herramientas y procesamiento de entrada.",
  worker_sample_interval: "Intervalos de muestreo de tokens en el Worker, sin el primer token ni los de fin. Incluye ejecución y entrega, no solo cálculo nativo.",
  client_request: "Velocidad efectiva aproximada según el uso informado y la duración de la solicitud. Incluye espera, entrada, red y cliente; no es velocidad de decodificación.",
  received_text: "Velocidad de recepción aproximada en puntos de código Unicode, incluido razonamiento y argumentos de herramientas disponibles. Incluye retrasos de red y cliente; no es velocidad de tokens.",
}[measurement]);

export const GenerationSpeed__measurement_interval = (): string => "Intervalo medido";

export const GenerationSpeed__not_measured = (): string => "Sin medición";

export const GenerationSpeed__output_token_count = ({ value }: { value: string }): string => `Salida ${value} tok`;

export const GenerationSpeed__output_tokens = (): string => "Tokens de salida";

export const GenerationSpeed__rate = ({ value, unit, approximate }: { value: string, unit: 'tokens' | 'characters', approximate: boolean }): string => `${approximate ? '≈' : ''}${value} ${{ tokens: 'tok/s', characters: "caract./s" }[unit]}`;

export const GenerationSpeed__scope = ({ scope, live, nCalls }: { scope: 'current' | 'turn' | 'last' | 'last_sample', live: boolean, nCalls: number }): string  => {
  if (live) {
    return "Midiendo · Generación actual";
  }
  switch (scope) {
  case 'last_sample': return "Completado · Última medición";
  case 'turn': return "Completado · Llamadas al modelo combinadas";
  case 'current': case 'last': return nCalls === 1 ? "Generación completada" : "Completado · Última llamada al modelo";
  default: {
    const exhaustive: never = scope;
    throw new Error(`Unhandled scope: ${exhaustive}`);
  }
  }
};

export const GenerationSpeed__seconds = ({ value }: { value: string }): string => `${value} s`;

export const GenerationSpeed__show_generation_speed = (): string => "Mostrar velocidad de generación";

export const GenerationSpeed__speed = (): string => "Velocidad";

export const GenerationSpeed__token_count_and_measurement_interval = (): string => "Número de tokens e intervalo medido";

export const GlobalSearchModal__all = (): string => 'todos';

export const GlobalSearchModal__alt_branch = (): string => 'OTRA RAMA';

export const GlobalSearchModal__assistant = (): string => 'asistente';

export const GlobalSearchModal__chat = (): string => 'Chat';

export const GlobalSearchModal__chat_count = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'chat' : 'chats'}`;

export const GlobalSearchModal__chats_found = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'CHAT ENCONTRADO' : 'CHATS ENCONTRADOS'}`;

export const GlobalSearchModal__clear_all_filters = (): string => 'Limpiar todos los filtros';

export const GlobalSearchModal__context = (): string => 'CONTEXTO';

export const GlobalSearchModal__current_thread = (): string => 'hilo actual';

export const GlobalSearchModal__filter_by_group = (): string => 'Filtrar por grupo';

export const GlobalSearchModal__filtered_chat = (): string => 'Chat filtrado';

export const GlobalSearchModal__full = (): string => 'COMPLETO';

export const GlobalSearchModal__groups = (): string => 'Grupos';

export const GlobalSearchModal__navigate = (): string => 'NAVEGAR';

export const GlobalSearchModal__no_groups_available = (): string => 'No hay grupos disponibles';

export const GlobalSearchModal__no_results_for = ({ query }: { query: string }): string => (
  `No se encontraron resultados para "${query}"`
);

export const GlobalSearchModal__off = (): string => 'desactivado';

export const GlobalSearchModal__on = (): string => 'activado';

export const GlobalSearchModal__peek = (): string => 'vista rápida';

export const GlobalSearchModal__preview = (): string => 'VISTA PREVIA';

export const GlobalSearchModal__role = (): string => 'Rol';

export const GlobalSearchModal__scanning_content = (): string => 'ESCANEANDO CONTENIDO...';

export const GlobalSearchModal__search = (): string => 'Buscar';

export const GlobalSearchModal__search_chats_and_messages = (): string => 'Buscar chats y mensajes...';

export const GlobalSearchModal__select = (): string => 'SELECCIONAR';

export const GlobalSearchModal__title_only = (): string => 'solo título';

export const GlobalSearchModal__total_matches = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'COINCIDENCIA EN TOTAL' : 'COINCIDENCIAS EN TOTAL'}`;

export const GlobalSearchModal__type_to_search = (): string => 'Escribe para buscar...';

export const GlobalSearchModal__user = (): string => 'usuario';

export const GlobalToolsSettings__global_settings = (): string => 'Configuración global';

export const GlobalToolsSettings__tool_defaults_can_be_overridden = (): string => 'Establece los valores predeterminados para todos los chats. Los grupos de chats y los chats individuales pueden sobrescribir la configuración de cada herramienta de forma independiente.';

export const GlobalToolsSettings__tool_settings_may_reset_after_updates = (): string => 'La configuración de herramientas es experimental y puede restablecerse a los valores predeterminados tras una actualización de Naidan.';

export const GlobalToolsSettings__tools = (): string => 'Herramientas';

export const HistoryManipulationModal__add_first_message = (): string => 'Añadir primer mensaje';

export const HistoryManipulationModal__add_message_after = (): string => 'Añadir mensaje después';

export const HistoryManipulationModal__append_message = (): string => 'Añadir mensaje al final';

export const HistoryManipulationModal__apply_changes = (): string => 'Aplicar cambios';

export const HistoryManipulationModal__applying_changes_creates_a = (): string => 'Aplicar los cambios crea una';

export const HistoryManipulationModal__attach_media = (): string => 'Adjuntar contenido multimedia';

export const HistoryManipulationModal__branch_saved_retry_system_prompt = (): string => "Se guardó la rama. Intenta volver a aplicar el mensaje de sistema.";

export const HistoryManipulationModal__chat_changed_your_edits_are_kept = (): string => 'El chat cambió o sigue actualizándose, por lo que no se pudieron guardar estas modificaciones. Las modificaciones siguen aquí. Copia lo que necesites antes de cerrar y volver a abrir el editor.';

export const HistoryManipulationModal__chat_system_prompt = (): string => 'Prompt del sistema del chat';

export const HistoryManipulationModal__copy_message = (): string => 'Copiar mensaje';

export const HistoryManipulationModal__discard = (): string => 'Descartar';

export const HistoryManipulationModal__enter_system_prompt_content = (): string => 'Introduce el contenido del prompt del sistema...';

export const HistoryManipulationModal__forge_empty_history = (): string => 'Crear historial vacío';

export const HistoryManipulationModal__from_the_root_the_original_conversation_remains_preserved = (): string => 'desde la raíz. La conversación original se conserva.';

export const HistoryManipulationModal__inherited = (): string => 'Heredado';

export const HistoryManipulationModal__manipulate_full_chat_history_a_new_branch_will_be_created = (): string => 'Edita todo el historial del chat. Se creará una rama nueva.';

export const HistoryManipulationModal__message_list = (): string => 'Lista de mensajes';

export const HistoryManipulationModal__new_branch = (): string => 'rama nueva';

export const HistoryManipulationModal__no_system_prompt_inherited = (): string => 'No se heredó ningún prompt del sistema.';

export const HistoryManipulationModal__parent_prompt_cleared = (): string => 'Prompt superior borrado';

export const HistoryManipulationModal__remove_message = (): string => 'Eliminar mensaje';

export const HistoryManipulationModal__retry_system_prompt = (): string => "Volver a aplicar el mensaje de sistema";

export const HistoryManipulationModal__super_edit = (): string => 'Superedición';

export const HistoryManipulationModal__switch_role = (): string => 'Cambiar rol';

export const HistoryManipulationModal__system_prompt_changes_apply_to_all_branches = (): string => "Los cambios en el mensaje de sistema se aplican a todas las ramas de este chat.";

export const HistoryManipulationModal__system_prompt_resolution = (): string => 'Resolución del prompt del sistema';

export const HistoryManipulationModal__this_chat_will_not_use_any_system_instructions = (): string => 'Este chat no usará ninguna instrucción del sistema.';

export const HistoryManipulationModal__thoughts = (): string => 'Pensamientos';

export const HistoryManipulationModal__type_message_content = (): string => 'Escribe el contenido del mensaje...';

export const HomeWelcome__chat_groups = (): string => "Grupos de chat";

export const HomeWelcome__conversations_are_stored_on_this_device = (): string => "Las conversaciones se guardan en este dispositivo.";

export const HomeWelcome__conversations_in_memory_are_cleared_on_reload = (): string => "Las conversaciones se guardan en memoria y se borran al recargar esta página.";

export const HomeWelcome__could_not_create_chat_try_again = (): string => "No se pudo crear el chat. Inténtalo de nuevo.";

export const HomeWelcome__could_not_open_chat_try_again = (): string => "No se pudo abrir el chat. Inténtalo de nuevo.";

export const HomeWelcome__extract_zip_and_open_index_html_in_your_browser = (): string => "Extrae el ZIP y abre index.html directamente en tu navegador (file://).";

export const HomeWelcome__how_to_open_the_portable_html_edition = (): string => "Cómo abrir la edición HTML portátil";

export const HomeWelcome__most_recently_updated = (): string => "Actualizados recientemente";

export const HomeWelcome__no_http_server_setup_required = (): string => "No necesitas configurar un servidor HTTP.";

export const HomeWelcome__recent_chats = (): string => "Chats recientes";

export const HomeWelcome__start_a_new_chat = (): string => "Iniciar un chat nuevo";

export const HttpHeadersEditor__add_header = (): string => "Añadir cabecera";

export const HttpHeadersEditor__http_headers = (): string => "Cabeceras HTTP";

export const HttpHeadersEditor__name = (): string => "Nombre";

export const HttpHeadersEditor__remove_header = (): string => "Eliminar cabecera";

export const HttpHeadersEditor__value = (): string => "Valor";

export const HuggingFaceDownloadFailureHint__hints_for_resolving_this_error = (): string => 'Hints for resolving this error';

export const ImageBenchmarkResult__generated_image = (): string => 'Imagen generada';

export const ImageBenchmarkResult__image_memory_limit_reached = (): string => 'No se conservó la imagen porque se alcanzó el límite de memoria para imágenes del lote.';

export const ImageBenchmarkResult__image_not_retained = (): string => 'No se conservó la imagen final de esta ejecución.';

export const ImageBenchmarkResult__no_image = (): string => 'No hay una imagen final disponible para esta ejecución.';

export const ImageCompositionFields__model_configuration_slot = (): string => "Espacio de configuración del modelo";

export const ImageCompositionFields__shared = (): string => "Común";

export const ImageCompositionModeSelect__input_mode = (): string => "Modo de entrada";

export const ImageConjuringLoader__generating_image = (): string => 'Generando imagen...';

export const ImageConjuringLoader__generating_images = (): string => 'Generando imágenes...';

export const ImageConjuringLoader__image_count = ({ current, total }: { current: number; total: number }): string => `Imagen ${current} / ${total}`;

export const ImageConjuringLoader__steps = (): string => 'pasos';

export const ImageDownloadButton__download_image = (): string => 'Descargar imagen';

export const ImageDownloadButton__embed_prompt_seed_etc = (): string => 'Incrustar prompt, semilla, etc.';

export const ImageDownloadButton__more_options = (): string => 'Más opciones';

export const ImageDownloadButton__not_supported_for_this_format = (): string => 'No compatible con este formato';

export const ImageDownloadButton__with_metadata = (): string => 'Con metadatos';

export const ImageDownloadMenu__download = (): string => "Descargar";

export const ImageDownloadMenu__download_options = (): string => "Opciones de descarga";

export const ImageDownloadMenu__downloaded_copy_only = (): string => "Se aplica a la copia descargada. Las imágenes guardadas no cambian.";

export const ImageDownloadMenu__image_format = (): string => "Formato de imagen";

export const ImageDownloadMenu__include_generation_settings = (): string => "Incluir ajustes de generación";

export const ImageEditor__apply_resize = (): string => 'Aplicar cambio de tamaño';

export const ImageEditor__black = (): string => 'Negro';

export const ImageEditor__close = (): string => 'Cerrar';

export const ImageEditor__close_and_discard_unsaved_changes = (): string => 'Hay cambios sin guardar. ¿Seguro que quieres cerrar y descartarlos?';

export const ImageEditor__crop = (): string => 'Recortar';

export const ImageEditor__crop_to_selection = (): string => 'Recortar a la selección';
