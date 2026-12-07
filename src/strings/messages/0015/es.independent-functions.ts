export const audioGeneration__copy_text = (): string => "Copiar texto";

export const audioGeneration__cpu_audio = (): string => "CPU (conservative starting point)";

export const audioGeneration__decoding_audio = (): string => "Decodificando el audio generado…";

export const audioGeneration__delete_all_audio = (): string => "Eliminar todos los audios";

export const audioGeneration__delete_all_references = (): string => "Delete all references";

export const audioGeneration__delete_audio = (): string => "Eliminar audio";

export const audioGeneration__delete_reference = (): string => "Delete reference audio";

export const audioGeneration__deselect_all_references = (): string => "Use no reference audio";

export const audioGeneration__discard_recording = (): string => "Discard recording";

export const audioGeneration__drop_reference_audio = (): string => "Drop audio files here, or choose files";

export const audioGeneration__empty_audio = (): string => "The model produced no audio samples. Check the model pair and try a short sentence with a different seed.";

export const audioGeneration__finish_and_keep_audio = (): string => "Finish generation and keep audio";

export const audioGeneration__finish_audio_help = (): string => "Finish generation and keep audio ends further steps. Cancel and discard drops audio not yet captured. Audio already added to history remains.";

export const audioGeneration__finished_early = (): string => "Finished early at your request. This audio may end in the middle of a word.";

export const audioGeneration__finishing_current_step = (): string => "Finishing the current step, then converting the audio…";

export const audioGeneration__generate_audio = (): string => "Generate audio";

export const audioGeneration__generated_audio = (): string => "Generated audio";

export const audioGeneration__generation_failed = (): string => "Audio generation failed. Report the code below and the [llama-cpp-browser] console diagnostics. GPU failures may require selecting CPU and trying again.";

export const audioGeneration__generation_settings = (): string => "Ajustes de generación";

export const audioGeneration__generation_stopped = (): string => "Generation stopped. No partial audio was published.";

export const audioGeneration__history_memory_usage = ({ count, mebibytes }: { count: number, mebibytes: string }): string => `${count} resultado(s) · ${mebibytes} MiB de audio (más la memoria del reproductor)`;

export const audioGeneration__input_placeholder = (): string => "Enter a short sentence for the first test.";

export const audioGeneration__input_text = (): string => "Text to speak";

export const audioGeneration__integer_range = ({ minimum, maximum }: { minimum: number; maximum: number }): string => `Introduce un número entero entre ${minimum} y ${maximum}.`;

export const audioGeneration__introduction = (): string => "La voz se genera sin conexión en el navegador. El texto y el audio de referencia permanecen en tu dispositivo.";

export const audioGeneration__invalid_reference = (): string => "The reference could not be decoded, is not audio, or exceeds 30 seconds. Use a short WAV, MP3 or FLAC recording.";

export const audioGeneration__invalid_text = (): string => "Escribe entre 1 y 8192 caracteres, no solo espacios. No se permiten caracteres nulos.";

export const audioGeneration__invalid_top_p = (): string => "Introduce un número mayor que 0 y como máximo 1.";

export const audioGeneration__language = (): string => "Language";

export const audioGeneration__language_help = (): string => "El idioma inicial coincide con el de la aplicación cuando es compatible. Selecciona el idioma explícitamente. El valor predeterminado del modelo usa inglés en Qwen, no detección automática. Pocket usa el idioma con el que se entrenó, independientemente de este ajuste.";

export const audioGeneration__limit_reached = (): string => "Stopped at the configured step or context limit. This audio may end before the text is complete. Increase the limit or shorten the text before trying again.";

export const audioGeneration__manage_models_and_runtime = (): string => "Models and runtime";

export const audioGeneration__maximum_steps = (): string => "Maximum generation steps";

export const audioGeneration__microphone_permission_denied = (): string => "Microphone permission was denied. Check your browser’s microphone permission or add an audio file.";

export const audioGeneration__microphone_unavailable = (): string => "The microphone could not be opened. Check the device and whether another application is using it.";

export const audioGeneration__model_default = (): string => "Model default";

export const audioGeneration__model_detection_help = (): string => "Los candidatos se identifican mediante los metadatos del modelo local y su componente de audio seleccionado. Esto no garantiza compatibilidad ni calidad. La comprobación no carga modelos para inferencia ni los descarga.";

export const audioGeneration__model_setup_help = (): string => "Import a matching backbone GGUF and audio mmproj together as one model folder, or download the pair with the repository browser below. Keep only one backbone (or its shards) and one matching mmproj in the folder. Chat model suggestions are not shown here.";

export const audioGeneration__model_support_help = (): string => "Supported native pipelines: Qwen3-TTS Base and Pocket TTS. CustomVoice and VoiceDesign are not supported by this screen. Compatibility is checked after loading, not guessed from filenames. Runtime profile settings are shared with browser chat inference.";

export const audioGeneration__models_for_audio_generation = (): string => "Para generar audio";

export const audioGeneration__native_diagnostics = (): string => "Detailed native diagnostics in the console";

export const audioGeneration__no_audio_models_detected = (): string => "No se detectaron candidatos para generar audio.";

export const audioGeneration__no_reference_selected = (): string => "No reference is selected. Models requiring reference audio still need a selection.";

export const audioGeneration__not_detected_as_audio = (): string => "No detectado como modelo de audio";

export const audioGeneration__number_range = ({ minimum, maximum }: { minimum: number; maximum: number }): string => `Introduce un número entre ${minimum} y ${maximum}.`;

export const audioGeneration__output_lifetime = (): string => "Los audios terminados y sus ajustes permanecen en memoria mientras esta página esté abierta, incluso durante la siguiente generación. Puedes eliminarlos uno a uno o todos. No se guardan automáticamente: guarda los WAV necesarios antes de salir o recargar. La reproducción no se inicia sola.";

export const audioGeneration__preparing_model = (): string => "Preparando el modelo…";

export const audioGeneration__preparing_recording = (): string => "Preparing recorded audio…";

export const audioGeneration__preparing_references = (): string => "Preparing selected reference audio…";

export const audioGeneration__preview_help = (): string => "Adds audio so far to history without ending generation. Qwen waits for a completed waveform block; short requests may finish before a preview is available. No automatic playback.";

export const audioGeneration__preview_pending = (): string => "Waiting for a safe audio boundary. Generation will continue.";

export const audioGeneration__preview_result = (): string => "Intermediate audio. Generation continued after this snapshot.";

export const audioGeneration__processor_help = (): string => "Esta opción solo controla el modelo auxiliar de audio; el principal sigue el perfil compartido. Seguir el perfil permite usar WebGPU cuando esté disponible, aunque algunas operaciones pueden usar la CPU. Forzar la CPU puede ser más lento, pero permite comparar.";

export const audioGeneration__random_seed = (): string => "Aleatoria (valor real no registrado)";

export const audioGeneration__record_reference = (): string => "Record with microphone";

export const audioGeneration__recorded_settings_help = (): string => "Estos son los ajustes solicitados al iniciar. El contexto asignado y el perfil resuelto pueden variar. El audio de referencia no se conserva en el historial; el valor de una semilla aleatoria no se puede reconstruir con este registro.";

export const audioGeneration__recording_audio = (): string => "Recording";

export const audioGeneration__recording_failed = (): string => "Recording failed. The microphone was released; try again or add an audio file.";

export const audioGeneration__recording_help = (): string => "Recording starts only after you press Record and allow microphone access. It stops automatically at about 30 seconds. No recording is sent to a server.";

export const audioGeneration__recording_limited_to_thirty_seconds = (): string => "The recording exceeded 30 seconds before capture stopped; only the first 30 seconds were added.";

export const audioGeneration__recording_unavailable = (): string => "Microphone recording or browser audio decoding is unavailable here. Use a supported browser on HTTPS or localhost, or add a WAV, MP3 or FLAC file.";

export const audioGeneration__reference_collection_help = (): string => "References stay in this page’s memory only. The newest file is selected; check others to join them in displayed order (not simultaneous mixing, 30 seconds total). Prefer recordings of the same speaker. Adding speakers does not guarantee a useful blended voice.";

export const audioGeneration__reference_decode_failed = (): string => "This browser could not decode the audio. Use WAV, MP3 or FLAC; a single file in these formats can also use native decoding.";

export const audioGeneration__reference_empty = (): string => "The audio is empty. Choose another file or record again.";

export const audioGeneration__reference_help = (): string => "Opcional para Qwen Base; obligatorio para Pocket. Cada archivo debe tener como máximo 16 MiB y el audio seleccionado debe sumar como máximo 30 segundos. WAV, MP3 y FLAC se pueden usar directamente como referencia única. Otros formatos y la concatenación requieren decodificación del navegador. Utiliza solo voces que tengas permiso para usar.";

export const audioGeneration__reference_library_full = (): string => "Reference memory is full (up to 32 files / 64 MiB). Delete unused references before adding more.";

export const audioGeneration__reference_required = (): string => "Pocket requires a reference voice. Choose an audio file and try again.";

export const audioGeneration__reference_too_large = (): string => "Each input file or recording must be no larger than 16 MiB.";

export const audioGeneration__reference_too_long = (): string => "Selected reference audio exceeds 30 seconds in total. Deselect clips or use shorter files. Nothing was trimmed automatically.";

export const audioGeneration__reference_usage_notes = (): string => "Acerca de la selección y combinación de referencias";

export const audioGeneration__reference_voice = (): string => "Reference voice";

export const audioGeneration__reinitialize_runtime = (): string => "Reinicializar el entorno";

export const audioGeneration__reinitialize_runtime_help = (): string => "Tras un error, reinicializa sin recargar la página. Se conservan los modelos guardados, el texto y el historial de audio. No se interrumpen otras tareas activas.";

export const audioGeneration__reinitializing_runtime = (): string => "Reinicializando el entorno…";

export const audioGeneration__requested_profile = (): string => "Perfil de ejecución solicitado";

export const audioGeneration__requesting_microphone = (): string => "Waiting for microphone permission…";

export const audioGeneration__runtime_audio = (): string => "Use selected runtime profile (experimental)";

export const audioGeneration__runtime_settings = (): string => "Entorno de ejecución";

export const audioGeneration__runtime_unavailable = (): string => "Open Models and runtime to select an available runtime and import a matching model pair.";

export const audioGeneration__sampling_help = (): string => "Token sampling controls apply to Qwen’s backbone. Top K, top P and seed also pass to the native audio helper. Pocket ignores token sampling and uses its native defaults. Temperature 0 does not guarantee deterministic audio. Step counts are not a predicted completion percentage or a fixed duration.";

export const audioGeneration__save_wav = (): string => "Save WAV";

export const audioGeneration__seed = (): string => "Seed (4294967295 = random)";

export const audioGeneration__selected_references = (): string => "Selected references";

export const audioGeneration__settings = (): string => "Ajustes";

export const audioGeneration__show_all_llama_cpp_browser_models = (): string => "Mostrar todos los modelos guardados para llama.cpp en el navegador";

export const audioGeneration__show_all_models = (): string => "Elegir entre todos los modelos";

export const audioGeneration__step_limit_help = (): string => "El límite de pasos es un tope de seguridad, no una duración objetivo. La generación termina antes si el modelo finaliza. Aumentarlo permite audios más largos, pero puede alargar la espera si el modelo no se detiene.";

export const audioGeneration__steps_completed = ({ completed, maximum }: { completed: number; maximum: number }): string => `${completed} / ${maximum} steps (limit)`;

export const audioGeneration__stop_and_use_recording = (): string => "Stop and use recording";

export const audioGeneration__stop_generation = (): string => "Stop";

export const audioGeneration__stopping = (): string => "Stopping and releasing the model…";

export const audioGeneration__text_copied = (): string => "Texto copiado";

export const audioGeneration__unsupported_model = (): string => "This model pair does not expose a supported audio-generation pipeline. Choose matching Qwen3-TTS Base or Pocket files, not a chat model or vision projector.";

export const audioGeneration__waiting = (): string => "Waiting for the inference lane…";

export const binaryObjects__binary_objects = (): string => 'Objetos binarios';

export const binaryObjects__close_with_escape = (): string => 'Cerrar (Esc)';

export const binaryObjects__copy_name = (): string => 'Copiar nombre';

export const binaryObjects__date = (): string => 'Fecha';

export const binaryObjects__delete = (): string => 'Eliminar';

export const binaryObjects__download = (): string => 'Descargar';

export const binaryObjects__file_type_cannot_be_previewed = (): string => 'Este tipo de archivo no se puede previsualizar directamente.';

export const binaryObjects__loading = (): string => 'CARGANDO...';

export const binaryObjects__loading_more = (): string => 'Cargando más... (haz clic para cargar manualmente)';

export const binaryObjects__loading_objects = (): string => 'Cargando objetos...';

export const binaryObjects__manage_persisted_files = (): string => 'Administra y explora archivos persistidos';

export const binaryObjects__name = (): string => 'Nombre';

export const binaryObjects__no_objects_found = (): string => 'No se encontraron objetos';

export const binaryObjects__preview_unavailable = (): string => 'Vista previa no disponible';

export const binaryObjects__reset_zoom = (): string => 'Restablecer zoom';

export const binaryObjects__search_by_name_id_or_type = (): string => 'Buscar por nombre, ID o tipo...';

export const binaryObjects__size = (): string => 'Tamaño';

export const binaryObjects__unnamed = (): string => 'Sin nombre';

export const binaryObjects__zoom_in = (): string => 'Acercar';

export const binaryObjects__zoom_out = (): string => 'Alejar';

export const blockMarkdown__allow_all_external_images_in_this_session = (): string => 'Permitir todas las imágenes externas en esta sesión';

export const blockMarkdown__code = (): string => 'Código';

export const blockMarkdown__copied = (): string => 'Copiado';

export const blockMarkdown__copy_code = (): string => 'Copiar código';

export const blockMarkdown__copy_source = (): string => 'Copiar fuente';

export const blockMarkdown__external_image = (): string => 'Imagen externa';

export const blockMarkdown__failed_to_embed_metadata_in_image = (): string => 'No se pudieron incrustar los metadatos en la imagen.';

export const blockMarkdown__failed_to_load_image = (): string => 'No se pudo cargar la imagen';

export const blockMarkdown__failed_to_render_mermaid_diagram = (): string => 'No se pudo renderizar el diagrama Mermaid';

export const blockMarkdown__image_not_found_in_storage = (): string => 'No se encontró la imagen en el almacenamiento';

export const blockMarkdown__invalid_image_block_data = (): string => 'Datos de bloque de imagen no válidos';

export const blockMarkdown__preview = (): string => 'Vista previa';

export const blockMarkdown__split_view = (): string => 'Vista dividida';

export const blockMarkdown__toggle_line_wrap = (): string => 'Alternar ajuste de línea';

export const blockMarkdown__unknown_token_type = ({ tokenType }: { tokenType: string }): string => `Tipo de token desconocido: ${tokenType}`;

export const chatApproval__allow_action = ({ actionLabel }: { actionLabel: string }): string => (
  `¿Permitir ${actionLabel}?`
);

export const chatApproval__allow_for_this_chat = (): string => 'Permitir para este chat';

export const chatApproval__allow_globally = (): string => 'Permitir globalmente';

export const chatApproval__allow_once = (): string => 'Permitir una vez';

export const chatApproval__deny = (): string => 'Denegar';

export const chatApproval__get_wikipedia_page = (): string => 'Obtener página de Wikipedia';

export const chatApproval__keyword_label = (): string => 'Palabra clave:';

export const chatApproval__page_id_label = (): string => 'ID de página:';

export const chatApproval__search_wikipedia = (): string => 'Buscar en Wikipedia';

export const chatGenerationFlow__attachments_cannot_be_saved = (): string => 'Los adjuntos no se pueden guardar';

export const chatGenerationFlow__cancel = (): string => 'Cancelar';

export const chatGenerationFlow__continue_anyway = (): string => 'Continuar de todos modos';

export const chatGenerationFlow__generation_failed_in_chat = ({ chatTitle }: { chatTitle: string }): string => `La generación falló en "${chatTitle}"`;

export const chatGenerationFlow__local_storage_attachments_are_only_available_during_this_session = (): string => 'Estás usando almacenamiento local, que tiene un límite de 5 MB. Los adjuntos estarán disponibles durante esta sesión, pero NO se guardarán en el historial. Cambia al almacenamiento OPFS en Configuración para habilitar el guardado permanente.';

export const chatGenerationFlow__no_image_generation_model_was_found = (): string => 'No se encontró ningún modelo de generación de imágenes (empezando por x/z-image-turbo:).';

export const chatGenerationFlow__view = (): string => 'Ver';

export const chatHistoryFlow__fork_of_chat = ({ chatTitle }: { chatTitle: string }): string => `Bifurcación de ${chatTitle}`;

export const chatModelFetch__failed_to_fetch_models_for_resolution = (): string => 'No se pudieron obtener los modelos para la resolución';

export const contextCompact__aborted = (): string => 'Abortado.';

export const contextCompact__applying_compact_branch = (): string => 'Aplicando rama de compactación.';

export const contextCompact__balanced = (): string => 'Equilibrado';

export const contextCompact__building_compact_request = (): string => 'Creando solicitud de compactación.';

export const contextCompact__cancel = (): string => 'Cancelar';

export const contextCompact__compact = (): string => 'Compactar';

export const contextCompact__compact_context = (): string => 'Compactar contexto';

export const contextCompact__compact_now = (): string => 'Compactar ahora';

export const contextCompact__compact_prompt = (): string => 'Prompt de compactación';

export const contextCompact__compacting_context = (): string => 'Compactando contexto';

export const contextCompact__compacting_context_failed = (): string => 'No se pudo compactar el contexto';

export const contextCompact__compacting_will_condense_messages_into_a_single_summary = ({ count }: { count: number }): string => (
  `${count === 1 ? 'La compactación condensará el primer mensaje' : `La compactación condensará los primeros ${count} mensajes`} en un único resumen. Esto reduce el uso de tokens y conserva el contexto principal.`
);

export const contextCompact__complete = (): string => 'Completado.';

export const contextCompact__deep = (): string => 'Profundo';

export const contextCompact__editable_prompt = (): string => 'Prompt editable';

export const contextCompact__generating_compact_context_with_characters_received = ({ outputChars }: { outputChars: number }): string => (
  `Generando contexto compactado, ${outputChars} ${outputChars === 1 ? 'carácter recibido' : 'caracteres recibidos'}.`
);

export const contextCompact__memory_reconfiguration = (): string => 'Reconfiguración de memoria';

export const contextCompact__messages_to_keep = (): string => 'Mensajes que se conservarán';

export const contextCompact__more_context = (): string => 'Más contexto';

export const contextCompact__more_history = (): string => 'Más historial';

export const contextCompact__preparing_messages_and_keeping_recent_messages = ({ compactedMessageCount, suffixMessageCount }: { compactedMessageCount: number; suffixMessageCount: number }): string => (
  `Preparando ${compactedMessageCount} ${compactedMessageCount === 1 ? 'mensaje' : 'mensajes'} y conservando ${suffixMessageCount} ${suffixMessageCount === 1 ? 'reciente' : 'recientes'}.`
);

export const contextCompact__requires_a_configured_model_and_endpoint = (): string => 'Compactar contexto requiere un modelo y un endpoint configurados.';

export const contextCompact__response_was_empty = (): string => 'La respuesta de compactación de contexto estaba vacía.';

export const contextCompact__to_compact = ({ count }: { count: number }): string => `${count} para compactar`;

export const contextCompact__to_keep = ({ count }: { count: number }): string => `${count} para conservar`;

export const contextCompact__waiting_for_the_model = (): string => 'Esperando al modelo.';

export const dataDeletion__advanced_mode = (): string => 'Modo avanzado';

export const dataDeletion__checked_selectors_matching_entries = (): string => 'Muestra las entradas que coinciden con los selectores marcados.';

export const dataDeletion__choose_a_preset_or_select_items_individually = (): string => 'Elige un preajuste o selecciona los elementos individualmente y revisa la vista previa antes de eliminarlos.';

export const dataDeletion__clear_all_selections = (): string => 'Deseleccionar todo';

export const dataDeletion__delete_application_data = (): string => 'Eliminar datos de la aplicación';

export const dataDeletion__delete_data_matched_by_selected_selectors = ({ selectedCount, storageType }: { selectedCount: number; storageType: string }): string => (
  `Esto eliminará los datos que coincidan con ${selectedCount} ${selectedCount === 1 ? 'selector seleccionado' : 'selectores seleccionados'} para este origen. Proveedor de almacenamiento actual: ${storageType}.`
);

export const dataDeletion__delete_selected_data = (): string => 'Eliminar datos seleccionados';

export const dataDeletion__delete_selected_data_and_reload = (): string => 'Eliminar datos seleccionados y recargar';

export const dataDeletion__delete_selected_data_question = (): string => '¿Eliminar los datos seleccionados?';

export const dataDeletion__deletion_preview = (): string => 'Vista previa de eliminación';

export const dataDeletion__developer_focused_deletion_controls_for_naidan_storage_selectors = (): string => 'Controles de eliminación orientados a desarrolladores para los selectores de almacenamiento de Naidan.';

export const dataDeletion__factory_reset = (): string => 'Restablecimiento de fábrica';

export const dataDeletion__no_matching_entries = (): string => 'No hay entradas coincidentes.';

export const dataDeletion__not_available_in_this_runtime = (): string => 'No disponible en este entorno de ejecución';

export const dataDeletion__preview_entries = (): string => 'Vista previa de entradas';

export const dataDeletion__scanning_storage = (): string => 'Escaneando almacenamiento...';

export const dataDeletion__select_all = (): string => 'Seleccionar todo';

export const dataDeletion__select_at_least_one_deletion_selector = (): string => 'Selecciona al menos un selector de eliminación.';

export const dataDeletion__select_factory_reset_items = (): string => 'Seleccionar elementos para restablecer de fábrica';

export const dataDeletion__selection_presets = (): string => 'Preajustes de selección';

export const endpointTypeDescription__connect_to_an_ollama_server = (): string => 'Conectar a un servidor Ollama';

export const endpointTypeDescription__connect_to_an_openai_compatible_api = (): string => 'Conectar a una API compatible con OpenAI';

export const endpointTypeDescription__run_gguf_models_in_this_browser = (): string => 'Ejecutar modelos GGUF en este navegador';

export const endpointTypeDescription__run_onnx_models_in_this_browser = (): string => 'Ejecutar modelos ONNX en este navegador';

export const endpointTypeDescription__use_models_built_into_your_browser = (): string => 'Usar modelos integrados en el navegador';

export const endpointTypeDescription__use_models_from_a_registered_connection = (): string => 'Usar modelos de una conexión registrada';

export const fileExplorer__add = (): string => 'Añadir';
