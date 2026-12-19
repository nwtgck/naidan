export const liveConversation__model_finished_before_all_input = (): string => "El modelo terminó la sesión antes de enviar toda la entrada prevista.";

export const liveConversation__model_inventory_failed = (): string => 'Could not find the selected model. Refresh the model list or choose another model.';

export const liveConversation__model_load_estimate_uses_stage_weights = (): string => "Progreso estimado de la preparación y carga del modelo.";

export const liveConversation__model_loaded = (): string => 'Model loaded';

export const liveConversation__model_loading_time = (): string => "Carga del modelo (última carga)";

export const liveConversation__model_preference_failed = (): string => 'Could not save the model selection. You can still use it for this conversation.';

export const liveConversation__model_read_bytes = ({ loaded, total }: { loaded: string, total: string }): string => `Leídos: ${loaded} / ${total} MiB`;

export const liveConversation__model_setup = (): string => 'Choose a model and its companion file together. These conversations require a WebGPU JSPI runtime.';

export const liveConversation__mute_microphone = (): string => "Silenciar micrófono";

export const liveConversation__mute_playback = (): string => 'Mute playback (still generates audio)';

export const liveConversation__new_conversation = (): string => 'New conversation';

export const liveConversation__new_conversation_confirmation = (): string => "¿Iniciar una conversación nueva? Se borrarán la conversación actual, el borrador, los mensajes en cola, el audio conservado y el audio de entrada y los resultados del análisis. El modelo cargado permanecerá en memoria. Para cambiar de modelo, carga el modelo seleccionado por separado. No se eliminarán los archivos escritos por el shell del navegador.";

export const liveConversation__no_folder = (): string => 'Choose an existing folder';

export const liveConversation__no_text_recognized = (): string => "No se reconoció ningún texto. Escucha el audio de entrada y prueba con otro modelo.";

export const liveConversation__open_transcription_tools = (): string => "Abrir transcripción";

export const liveConversation__output_audio_cannot_keep_up = (): string => "La reproducción del audio de respuesta no pudo seguir el ritmo. La conversación se detuvo. Vuelve a iniciarla.";

export const liveConversation__output_audio_length = (): string => "Duración del audio de salida";

export const liveConversation__output_channels = (): string => 'Generate for the next response';

export const liveConversation__output_lateness_includes_input_and_queue = (): string => "El retraso de salida se mide desde el momento previsto de la entrada correspondiente hasta recibir su salida, sin el fotograma inicial. Incluye programación de entrada, colas de procesamiento y entrega; no es el tiempo hasta una respuesta hablada.";

export const liveConversation__overall_model_load_estimate = (): string => "Progreso general estimado";

export const liveConversation__partial_audio = (): string => 'Partial audio from an interrupted turn';

export const liveConversation__partial_conversation_audio = (): string => 'Este audio puede contener solo una parte de la conversación.';

export const liveConversation__partial_generation_saved = (): string => "Este resultado contiene el audio generado antes de la cancelación o del error.";

export const liveConversation__partial_microphone_recording = (): string => "Esta grabación puede estar incompleta. Escucha el audio para comprobarlo.";

export const liveConversation__peak_volume_help = (): string => "Se aplica un único multiplicador a toda la grabación para que su pico alcance el 80%. El multiplicador se mantiene constante de principio a fin. El silencio no se modifica.";

export const liveConversation__pending_failed = (): string => 'The message could not be sent. Review it and retry, or remove it from the queue.';

export const liveConversation__pending_input_audio = (): string => "Entrada pendiente";

export const liveConversation__pending_limit = (): string => 'You can queue up to 8 messages. Your draft has been kept.';

export const liveConversation__pending_messages = (): string => 'Send after the response';

export const liveConversation__playback_muted = (): string => "Reproducción silenciada";

export const liveConversation__playing = (): string => 'Playing response';

export const liveConversation__prepare_next_message = (): string => 'You can prepare the next message while the model responds. Send queues it; the microphone interrupts.';

export const liveConversation__preparing_audio = (): string => 'Preparing audio…';

export const liveConversation__preparing_model = (): string => "Preparando el modelo…";

export const liveConversation__preparing_output_audio = (): string => "Preparando el audio de salida…";

export const liveConversation__preparing_runtime = (): string => "Preparando el entorno de ejecución…";

export const liveConversation__preview_image = ({ name }: { name: string }): string => `Preview image: ${name}`;

export const liveConversation__processing_after_input = (): string => "Procesamiento tras la entrada";

export const liveConversation__processing_remaining_input = (): string => "Procesando la entrada restante…";

export const liveConversation__random_seed = (): string => "Semilla aleatoria";

export const liveConversation__reading_model_file = (): string => "Leyendo el archivo del modelo…";

export const liveConversation__ready = (): string => 'Ready for your next turn';

export const liveConversation__ready_for_continuous_conversation = (): string => "El modelo está listo. Inicia la conversación a continuación.";

export const liveConversation__ready_to_talk = (): string => 'Ready. Talk, type a message, or add an image or audio file.';

export const liveConversation__real_time_input_pacing_help = (): string => "Envía el archivo al ritmo del audio original. Las esperas cuentan en el tiempo de ejecución; no se graba el micrófono ni se reproduce audio en directo.";

export const liveConversation__real_time_pace = (): string => "A ritmo real";

export const liveConversation__recognition_language = (): string => "Idioma del audio";

export const liveConversation__recorded_audio = (): string => 'Recorded audio';

export const liveConversation__recorded_microphone_audio = (): string => "Audio grabado";

export const liveConversation__recording = (): string => 'Recording — press finish to send';

export const liveConversation__recording_limit_reached = (): string => "La grabación se detuvo al alcanzar el límite de 3 minutos.";

export const liveConversation__refresh_folders = (): string => 'Refresh folders';

export const liveConversation__release_model = (): string => 'Release model';

export const liveConversation__release_model_confirmation = (): string => 'Release the model from memory? Any active response and queued messages will stop. Starting again will reload the model. Downloaded model files and browser shell files will remain.';

export const liveConversation__release_to_change_session_setup = (): string => 'To change the instructions or folder permissions, release the model and start again.';

export const liveConversation__releasing_model = (): string => 'Releasing model…';

export const liveConversation__remaining_conditions_not_run = ({ count }: { count: number }): string => `No se ejecutaron las ${count} condiciones restantes.`;

export const liveConversation__remove = (): string => 'Remove';

export const liveConversation__remove_audio_to_talk = (): string => 'Remove the attached audio file before using the microphone';

export const liveConversation__responding = (): string => 'Generating a response…';

export const liveConversation__response_condition_progress = ({ completed, total }: { completed: number, total: number }): string => `${completed} de ${total} condiciones procesadas`;

export const liveConversation__response_microphone_recording_help = (): string => "Puedes grabar hasta 3 minutos, incluso antes de cargar un modelo. Después de detener la grabación, elige Generar respuesta para enviarla al modelo. Esto es independiente de una conversación en tiempo real.";

export const liveConversation__retained_conversation_audio = (): string => 'Audio de la conversación conservado';

export const liveConversation__retained_conversation_audio_help = (): string => 'Finaliza la conversación antes de volver a escuchar el audio. El audio de entrada contiene PCM aceptado para enviarlo al modelo; eso no garantiza que el modelo haya procesado todas las muestras. Tras detener la conversación o un error, puede incluir entradas pendientes o incompletas. El audio de respuesta es la salida del modelo antes de reproducirla.';

export const liveConversation__retry_pending = (): string => 'Retry';

export const liveConversation__run_total = (): string => "Tiempo total de ejecución, incluida la preparación de la entrada";

export const liveConversation__runtime_loading_bytes = ({ fetched, loaded, total }: { fetched: string, loaded: string, total: string }): string => `Obtenidos: ${fetched} MiB · Wasm ${loaded} / ${total} MiB`;

export const liveConversation__save_input_audio_wav = (): string => 'Guardar entrada en WAV';

export const liveConversation__save_investigation_zip = (): string => "Guardar ZIP";

export const liveConversation__save_recorded_audio = (): string => "Guardar grabación como WAV";

export const liveConversation__save_response_wav = (): string => "Guardar respuesta como WAV";

export const liveConversation__save_submitted_input_wav = (): string => "Guardar entrada aceptada como WAV";

export const liveConversation__send = (): string => 'Send';

export const liveConversation__send_after_response = (): string => 'Send after the response';

export const liveConversation__sending_input_audio = (): string => "Enviando el audio de entrada…";

export const liveConversation__session_ended = (): string => "Conversación finalizada";

export const liveConversation__session_setup = (): string => 'Session setup';

export const liveConversation__set_volume_multiplier = (): string => "Definir multiplicador";

export const liveConversation__setting_unknown = (): string => "No observado";

export const liveConversation__shell_in_browser = (): string => 'Shell in browser';

export const liveConversation__speech_cpp_in_browser = (): string => "speech.cpp en el navegador";

export const liveConversation__speech_model_setup = (): string => "Selecciona un archivo de modelo GGUF de diálogo de Haru. Después de cargarlo, inicia una conversación de voz continua.";

export const liveConversation__speech_requires_hosted_version = (): string => "Las conversaciones de voz requieren la versión alojada.";

export const liveConversation__speech_runtime_unavailable = (): string => "Las conversaciones de voz no están disponibles en este entorno.";

export const liveConversation__speech_sdk_not_available = (): string => "Esta versión aún no incluye el entorno de ejecución para conversaciones de voz.";

export const liveConversation__start_continuous_conversation = (): string => "Iniciar conversación";

export const liveConversation__start_microphone_recording = (): string => "Iniciar grabación";

export const liveConversation__start_recording = (): string => 'Start recording';

export const liveConversation__start_session = (): string => 'Start session';

export const liveConversation__starting_dialogue = (): string => "Iniciando la conversación…";

export const liveConversation__stop_and_send = (): string => 'Finish speaking and send';

export const liveConversation__stop_continuous_conversation = (): string => "Detener conversación";

export const liveConversation__stop_microphone_recording = (): string => "Detener grabación";

export const liveConversation__stop_response = (): string => 'Interrupt';

export const liveConversation__stopping = (): string => 'Stopping safely…';

export const liveConversation__submitted_input_audio = (): string => "Audio de entrada aceptado";

export const liveConversation__talk = (): string => 'Talk';

export const liveConversation__text_input = (): string => 'Text input';

export const liveConversation__text_to_speech = (): string => "Texto → voz";

export const liveConversation__text_to_speech_unavailable = (): string => "El análisis de texto a voz aún no está disponible para este modelo.";

export const liveConversation__time_to_first_output = (): string => "Primera salida desde el inicio de la generación";

export const liveConversation__timings = (): string => "Tiempos";

export const liveConversation__transcribe_again = (): string => "Volver a transcribir";

export const liveConversation__transcribe_audio_file = (): string => "Transcribir audio";

export const liveConversation__transcribe_audio_file_help = (): string => "Transcribe un archivo de audio o una grabación del micrófono con el modelo cargado y revisa la transcripción y el tiempo de procesamiento.";

export const liveConversation__transcribe_file = (): string => "Transcribir";

export const liveConversation__transcribe_my_audio = (): string => 'Transcribe my audio on this turn';

export const liveConversation__transcribing = (): string => 'Transcribing with the same model…';

export const liveConversation__transcribing_audio_file = (): string => "Transcribiendo…";

export const liveConversation__transcript = (): string => 'Input transcript';

export const liveConversation__transcription_cancelled = (): string => "Transcripción cancelada.";

export const liveConversation__transcription_copied = (): string => "Copiado";

export const liveConversation__transcription_cost = (): string => 'Optional extra inference with the same model before answering. Audio is understood directly even when this is off.';

export const liveConversation__transcription_model_is_not_for_conversation = (): string => "Este es un modelo de reconocimiento de voz. Abre las herramientas de análisis para transcribir un archivo de audio o una grabación del micrófono.";

export const liveConversation__transcription_model_limit = (): string => "El modelo alcanzó su límite de procesamiento. Prueba con un audio más corto.";

export const liveConversation__transcription_model_required = (): string => "Selecciona y carga un modelo compatible con la transcripción.";

export const liveConversation__transcription_processing_time = (): string => "Tiempo de procesamiento de la transcripción";

export const liveConversation__transcription_processing_time_help = (): string => "Tiempo transcurrido desde que se entrega el audio al reconocedor hasta que termina, incluidas la transferencia y la copia de la entrada. La carga del modelo y la preparación de la entrada se miden por separado.";

export const liveConversation__transcription_result = (): string => "Transcripción";

export const liveConversation__unmute_microphone = (): string => "Activar micrófono";

export const liveConversation__unmute_playback = (): string => "Activar sonido de reproducción";

export const liveConversation__voice = (): string => 'Voice';

export const liveConversation__voice_message = (): string => 'Voice message';

export const liveConversation__voice_response = (): string => 'Voice response';

export const liveConversation__wait_for_response_after_input = ({ seconds }: { seconds: number }): string => `Se envían ${seconds} segundos de silencio después de la entrada para dar tiempo a una respuesta. La misma entrada sigue lista para otra ejecución.`;

export const liveConversation__waiting_for_audio = (): string => "Esperando audio";

export const liveConversation__wav_contains_generated_audio = (): string => "El WAV contiene la salida del modelo antes de la reproducción. Puedes compararlo en otro reproductor o compartirlo para su análisis.";

export const liveConversation__wesh_help = (): string => 'Choose a folder before starting. Every command requires approval. Only /workspace is mounted; chat data is not exposed.';

export const liveConversation__wesh_tools = (): string => 'Allow Wesh tool requests';

export const liveConversation__working = (): string => 'Running approved commands…';

export const liveConversation__you = (): string => 'You';

export const llamaCppBrowserDownloads__active_downloads = ({ count }: { count: number }): string => `${count} en curso`;

export const llamaCppBrowserDownloads__all = (): string => "Todos";

export const llamaCppBrowserDownloads__approximately_size = ({ size }: { size: string }): string => `Aprox. ${size}`;

export const llamaCppBrowserDownloads__change_default_model = (): string => "¿Cambiar el modelo predeterminado?";

export const llamaCppBrowserDownloads__check_download_contents = (): string => 'Ver archivos';

export const llamaCppBrowserDownloads__checking_hugging_face = (): string => "Consultando Hugging Face…";

export const llamaCppBrowserDownloads__clear_search = (): string => "Borrar búsqueda";

export const llamaCppBrowserDownloads__default_model = (): string => "Modelo predeterminado";

export const llamaCppBrowserDownloads__details = (): string => "Detalles";

export const llamaCppBrowserDownloads__download = (): string => "Descargar";

export const llamaCppBrowserDownloads__download_contents = (): string => 'Archivos de descarga';

export const llamaCppBrowserDownloads__endpoint_type = (): string => "Tipo de endpoint";

export const llamaCppBrowserDownloads__global_settings_scope = (): string => "Se cambiará la configuración predeterminada. No se modificará la configuración propia de chats y grupos.";

export const llamaCppBrowserDownloads__in_use = (): string => "En uso";

export const llamaCppBrowserDownloads__memory = (): string => "Memoria";

export const llamaCppBrowserDownloads__model_catalog = (): string => 'Catálogo de modelos';

export const llamaCppBrowserDownloads__no_matching_models = (): string => "No hay modelos coincidentes";

export const llamaCppBrowserDownloads__not_set = (): string => "Sin establecer";

export const llamaCppBrowserDownloads__pause = (): string => "Pausar";

export const llamaCppBrowserDownloads__paused = (): string => "Descarga pausada";

export const llamaCppBrowserDownloads__pausing = (): string => "Pausando…";

export const llamaCppBrowserDownloads__plan_needs_review = (): string => "No se pudieron seleccionar los archivos. Revise la descarga o selecciónelos desde el campo del repositorio.";

export const llamaCppBrowserDownloads__queue_position = ({ position }: { position: number }): string => `En espera · posición ${position}`;

export const llamaCppBrowserDownloads__refresh_download_contents = (): string => 'Actualizar archivos';

export const llamaCppBrowserDownloads__required_companion_included = (): string => "Required companion included";

export const llamaCppBrowserDownloads__resume = (): string => "Reanudar";

export const llamaCppBrowserDownloads__retry = (): string => "Reintentar";

export const llamaCppBrowserDownloads__save_file_to_device = (): string => "Guardar archivo en el dispositivo";

export const llamaCppBrowserDownloads__set_as_default = (): string => "Establecer como predeterminado";

export const llamaCppBrowserDownloads__settings_changed_review_again = (): string => "La configuración cambió. Revise los nuevos valores e inténtelo de nuevo.";

export const llamaCppBrowserDownloads__total = (): string => "Total";

export const llamaCppBrowserDownloads__use_this_model = (): string => "Use this model";

export const llamaCppBrowserDownloads__waiting = (): string => "En espera";

export const llamaCppBrowser__approximately_gb = ({ size }: { size: string }): string => `Aprox. ${size} GB`;

export const llamaCppBrowser__automatic_profile = ({ profile }: { profile: string | undefined }): string => profile === undefined ? 'Automático' : `Automático (${profile})`;

export const llamaCppBrowser__automatic_profile_description = (): string => "Usa WebGPU automáticamente si es compatible; de lo contrario, elige un perfil de CPU compatible.";

export const llamaCppBrowser__automatic_recommended = (): string => "Automático (recomendado)";

export const llamaCppBrowser__check_browser_support = (): string => 'Comprobar compatibilidad del navegador';

export const llamaCppBrowser__checking_browser_support = (): string => 'Comprobando compatibilidad del navegador…';

export const llamaCppBrowser__checking_model_files = (): string => "Comprobando los archivos del modelo…";

export const llamaCppBrowser__choose_gguf_files = (): string => "Elegir archivos GGUF";

export const llamaCppBrowser__choose_model_folder = (): string => "Elegir carpeta del modelo";

export const llamaCppBrowser__context_size = (): string => "Tamaño del contexto (tokens)";

export const llamaCppBrowser__delete_model = (): string => "Eliminar modelo";

export const llamaCppBrowser__delete_model_confirmation = (): string => "¿Eliminar permanentemente este modelo local del almacenamiento del navegador?";

export const llamaCppBrowser__drop_model_folders_or_gguf_files_here = (): string => "Suelta carpetas de modelos o archivos GGUF aquí";

export const llamaCppBrowser__endpoint_label = (): string => "llama.cpp en el navegador";

export const llamaCppBrowser__files_changed_review_before_deleting = (): string => "Se detuvo la eliminación porque los archivos cambiaron. Revisa la lista antes de volver a intentarlo.";

export const llamaCppBrowser__files_to_delete = (): string => "Archivos que se eliminarán";

export const llamaCppBrowser__generating = (): string => "Generando";

export const llamaCppBrowser__gguf_files_only = (): string => "Selecciona archivos de modelo GGUF (.gguf).";

export const llamaCppBrowser__gguf_model_files = (): string => "Archivos de modelo GGUF";

export const llamaCppBrowser__image_chat_requires_matching_projector = (): string => "Para usar imágenes, incluye un GGUF mmproj compatible en la carpeta del modelo. No se admiten entradas de audio ni vídeo.";

export const llamaCppBrowser__import_downloaded_gguf = (): string => "Seleccione un archivo GGUF ya descargado. Se guardará en el almacenamiento privado del navegador.";

export const llamaCppBrowser__import_gguf = (): string => "Importar GGUF";

export const llamaCppBrowser__import_then_select = (): string => "Después de importar, seleccione llama.cpp en el navegador como conexión y el archivo como modelo. Los nombres de archivo deben ser únicos.";

export const llamaCppBrowser__imported_models = (): string => "Modelos importados";

export const llamaCppBrowser__importing = (): string => "Importando";

export const llamaCppBrowser__inference_settings = (): string => "Ajustes de inferencia";

export const llamaCppBrowser__initializing = (): string => "Inicializando";

export const llamaCppBrowser__loading = (): string => "Cargando modelo";

export const llamaCppBrowser__loading_model_list = (): string => "Cargando la lista de modelos";

export const llamaCppBrowser__manage_gguf_models = (): string => "Modelos GGUF locales";

export const llamaCppBrowser__memory_estimate_gib = ({ memory }: { memory: string }): string => `Memoria estimada: ${memory} GiB`;

export const llamaCppBrowser__no_compatible_runtime = (): string => 'No hay un entorno de ejecución compatible en este navegador.';

export const llamaCppBrowser__no_imported_models = (): string => "No hay modelos importados";

export const llamaCppBrowser__not_checked = (): string => "Sin comprobar";

export const llamaCppBrowser__operation_failed = (): string => "La operación ha fallado";

export const llamaCppBrowser__or_choose_files_from_your_device = (): string => "O elige archivos descargados de tu dispositivo.";
