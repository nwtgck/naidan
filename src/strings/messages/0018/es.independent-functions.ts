export const launcher__back = (): string => "Volver";

export const launcher__categories = (): string => "Categorías";

export const launcher__chat = (): string => "Chat";

export const launcher__close = (): string => "Cerrar";

export const launcher__connect_and_run_multiple_steps = (): string => "Conectar y ejecutar varios pasos";

export const launcher__create = (): string => "Crear";

export const launcher__create_images_from_text = (): string => "Crear imágenes a partir de texto";

export const launcher__create_subtitles_and_edit_video = (): string => "Crea y edita subtítulos para audio y vídeo";

export const launcher__developer_tools = (): string => "Herramientas de desarrollo";

export const launcher__edit = (): string => "Editar";

export const launcher__features = (): string => "Funciones";

export const launcher__find_a_feature = (): string => "Buscar una función";

export const launcher__image_generation = (): string => "Generación de imágenes";

export const launcher__live_conversation = (): string => "Conversación en tiempo real";

export const launcher__long_form_dictation = (): string => "Dictado de textos largos";

export const launcher__more_features = (): string => "Más funciones";

export const launcher__no_matching_features = (): string => "No hay funciones que coincidan";

export const launcher__perform_a_script_with_multiple_voices = (): string => "Interpretar un guion con varias voces";

export const launcher__read_text_in_a_voice_you_choose = (): string => "Leer texto con la voz que elijas";

export const launcher__recording_enhancement = (): string => "Mejora de grabaciones";

export const launcher__reduce_noise_and_echo_in_recordings = (): string => "Reducir el ruido y el eco de las grabaciones";

export const launcher__return_to_your_conversation = (): string => "Volver a tu conversación";

export const launcher__speak_and_write = (): string => "Hablar y escribir";

export const launcher__talk_with_ai_using_your_voice = (): string => "Hablar con la IA usando la voz";

export const launcher__translate_text_into_another_language = (): string => "Traducir texto a otro idioma";

export const launcher__translation = (): string => "Traducción";

export const launcher__turn_recordings_and_videos_into_text = (): string => "Convertir grabaciones y vídeos en texto";

export const launcher__video_and_subtitle_editing = (): string => "Editor de subtítulos";

export const launcher__workflows = (): string => "Flujos de trabajo";

export const launcher__write_by_speaking = (): string => "Escribir dictando";

export const liveConversation__add_attachment = (): string => 'Add an attachment';

export const liveConversation__allow_shell_tools = (): string => 'Allow browser shell tools';

export const liveConversation__allow_writes = (): string => 'Allow writes to this folder';

export const liveConversation__answer_text = (): string => 'Answer text';

export const liveConversation__applied_volume_multiplier = (): string => "Multiplicador aplicado";

export const liveConversation__approval = (): string => 'Waiting for tool approval';

export const liveConversation__approval_required = (): string => 'Review the commands before continuing';

export const liveConversation__approve_commands = (): string => 'Approve the listed commands';

export const liveConversation__as_fast_as_possible = (): string => "Lo más rápido posible";

export const liveConversation__assistant = (): string => 'Model';

export const liveConversation__attach_images = (): string => 'Attach images to the next turn';

export const liveConversation__attachment_limits = (): string => 'Attach up to 4 images and 1 audio file (16 MiB each). Audio must be at most 3 minutes and supported by this browser.';

export const liveConversation__audio_details = (): string => 'Audio details';

export const liveConversation__audio_details_help = (): string => 'Measured from the samples sent to the model. Replay uses those same samples, after conversion to mono and the model sample rate. No loudness normalization is applied.';

export const liveConversation__audio_file = (): string => 'Audio file';

export const liveConversation__audio_file_generation_unavailable = (): string => "El análisis con archivos de audio aún no está disponible para el modelo seleccionado.";

export const liveConversation__audio_file_limits = (): string => "Selecciona un archivo de audio de hasta 16 MiB y 180 segundos.";

export const liveConversation__audio_input_method = (): string => "Entrada de audio";

export const liveConversation__audio_retention_failed = (): string => 'Could not keep this audio for replay. The conversation can continue.';

export const liveConversation__audio_retention_limit = (): string => 'The 64 MiB audio retention limit was reached. This audio will not be kept for replay; the conversation can continue.';

export const liveConversation__audio_sent_to_model = (): string => 'Audio sent to the model';

export const liveConversation__audio_statistics = ({ seconds, sampleRate, peak, rms, clipped }: { seconds: string, sampleRate: number, peak: string, rms: string, clipped: number }): string => `${seconds}s · ${sampleRate} Hz · peak ${peak} · RMS ${rms} · clipped ${clipped}`;

export const liveConversation__audio_to_response = (): string => "Audio → respuesta";

export const liveConversation__audio_to_transcription = (): string => "Audio → transcripción";

export const liveConversation__automatic_recognition_language = (): string => "Automático / valor predeterminado del modelo";

export const liveConversation__back_to_chats = (): string => "Volver a los chats";

export const liveConversation__cancel_generation = (): string => "Cancelar generación";

export const liveConversation__cancel_model_loading = (): string => "Cancelar carga";

export const liveConversation__cancel_pending = (): string => 'Remove from queue';

export const liveConversation__cancel_transcription = (): string => "Cancelar transcripción";

export const liveConversation__capture_processing = (): string => "Procesamiento de audio del navegador";

export const liveConversation__catch_up_input_frames = (): string => "Fotogramas de entrada enviados para recuperar el ritmo";

export const liveConversation__channels_and_playback = (): string => 'Channels and playback';

export const liveConversation__channels_help = (): string => 'Captured when you send or start talking. Queued messages keep their choices. Changing channels does not reload the model.';

export const liveConversation__checking_loaded_model = (): string => "Comprobando el modelo cargado…";

export const liveConversation__checking_model = (): string => "Comprobando el modelo…";

export const liveConversation__choose_a_valid_seed = (): string => "En la configuración del análisis, elige una semilla entera igual o mayor que 0.";

export const liveConversation__choose_a_valid_session_duration = (): string => "En la configuración, elige una duración máxima de la conversación entre 1 y 3600 segundos.";

export const liveConversation__choose_audio_file = (): string => "Seleccionar archivo de audio";

export const liveConversation__choose_model = (): string => 'Choose a local model';

export const liveConversation__choose_output_channel = (): string => 'Choose voice, text, or both for the next response.';

export const liveConversation__clear_conversation = (): string => 'Clear conversation';

export const liveConversation__clear_investigation_record = (): string => "Borrar registro";

export const liveConversation__close_settings = (): string => 'Close settings';

export const liveConversation__closing = (): string => 'Ending session…';

export const liveConversation__compare_the_same_audio = (): string => "Envía el mismo audio al modelo cargado y reproduce o guarda la respuesta para comprobarla. No se utiliza el micrófono.";

export const liveConversation__comparison_audio_retention_limit = (): string => "La generación se detuvo al alcanzar el límite de memoria para conservar audio. Solo está disponible el audio que se pudo conservar.";

export const liveConversation__comparison_retention_limit_reached = (): string => "La generación se detuvo al alcanzar el límite de memoria para conservar los resultados de la comparación.";

export const liveConversation__continuous_audio_session = (): string => "Sesión de audio continua";

export const liveConversation__continuous_conversation = (): string => "Conversación de voz continua";

export const liveConversation__continuous_conversation_help = (): string => 'Se recomienda usar auriculares. Cuando el micrófono esté listo, habla brevemente y espera la respuesta sin detener la conversación. El botón de detener finaliza toda la conversación, incluida la respuesta. Las conversaciones por micrófono no admiten texto, archivos adjuntos, transcripción ni herramientas de shell.';

export const liveConversation__continuous_conversation_running = (): string => "Conversación en curso";

export const liveConversation__conversation = (): string => 'Conversation';

export const liveConversation__conversation_and_responses = (): string => "Conversar con el modelo seleccionado";

export const liveConversation__conversation_language = (): string => "Idioma de la conversación";

export const liveConversation__conversation_language_help = (): string => 'Para establecer el idioma de la conversación, escribe también instrucciones. Si dejas las instrucciones vacías, el modelo puede responder en otro idioma.';

export const liveConversation__conversation_settings = (): string => 'Conversation settings';

export const liveConversation__conversation_stopped = (): string => "Conversación detenida; el modelo sigue cargado";

export const liveConversation__conversation_time_limit_reached = (): string => "La conversación alcanzó su límite de tiempo. Vuelve a iniciarla para continuar.";

export const liveConversation__copy_transcription = (): string => "Copiar todo el texto";

export const liveConversation__could_not_copy_transcription = (): string => "No se pudo copiar la transcripción. Selecciona el texto y cópialo manualmente.";

export const liveConversation__creating_investigation_zip = (): string => "Creando ZIP…";

export const liveConversation__ctrl_or_cmd_enter_to_send = (): string => 'Ctrl / Cmd + Enter to send';

export const liveConversation__deny_commands = (): string => 'Decline commands';

export const liveConversation__diagnostics = (): string => "Herramientas de análisis";

export const liveConversation__dialogue_start_ready_time = (): string => "Inicio de conversación completado";

export const liveConversation__discard_microphone_recording = (): string => "Descartar grabación";

export const liveConversation__discarded = (): string => 'Discarded from model memory';

export const liveConversation__download_then_start = (): string => 'Download a model from the catalog, or select an existing one, then start the conversation. You can prepare a message below.';

export const liveConversation__draft_channel_disabled = (): string => 'This draft includes a disabled or unsupported input channel. Enable it or remove the attachment before sending.';

export const liveConversation__drop_attachments = (): string => 'Drop images or an audio file';

export const liveConversation__drop_or_choose_audio = (): string => "Suelta un archivo de audio aquí o selecciona uno.";

export const liveConversation__edit_pending_message = (): string => 'Next message';

export const liveConversation__empty_conversation = (): string => 'Start a session, then speak, type, or add an image. Microphone access starts only when you press record.';

export const liveConversation__end_session = (): string => 'End session';

export const liveConversation__enter_to_send = (): string => 'Enter to send · Shift+Enter for a new line';

export const liveConversation__ephemeral_session = (): string => 'Conversation and audio disappear on reload. Files written by the browser shell remain.';

export const liveConversation__execution_interruption = (): string => "Motivo de interrupción";

export const liveConversation__execution_rtf = (): string => "RTF de ejecución";

export const liveConversation__execution_rtf_includes_waits = (): string => "El RTF de ejecución es el tiempo de ejecución por segundo de audio de salida. Incluye esperas por el ritmo de entrada, procesamiento y transporte, por lo que no mide solo la velocidad de inferencia. La carga del modelo y la preparación de entrada se miden por separado.";

export const liveConversation__execution_time = (): string => "Tiempo de ejecución";

export const liveConversation__failed = (): string => 'The operation could not be completed. Check the details below.';

export const liveConversation__fast_input_pacing_help = (): string => "Envía cada parte en cuanto el procesamiento lo permite, sin esperas para regular el ritmo.";

export const liveConversation__file_generation_statistics = ({ submitted, frames, seconds, tail, gaps }: { submitted: number, frames: number, seconds: string, tail: string, gaps: number }): string => `Aceptadas: ${submitted} muestras · Salida: ${frames} tramas · Tiempo transcurrido: ${seconds} s · Silencio final: ${tail} s · Huecos en la secuencia: ${gaps}`;

export const liveConversation__first_output_frame = (): string => "Primera trama de salida";

export const liveConversation__first_output_may_precede_input = (): string => "La primera salida puede ser un fotograma inicial anterior al envío de la entrada. No es el tiempo de respuesta al audio.";

export const liveConversation__fixed_seed_help = (): string => "El valor predeterminado es 0. Usa la misma semilla al comparar ejecuciones. Aun así, los resultados pueden variar entre entornos.";

export const liveConversation__folder = (): string => 'Folder';

export const liveConversation__generate_again = (): string => "Volver a generar";

export const liveConversation__generate_from_audio_file = (): string => "Generar a partir de un archivo de audio";

export const liveConversation__generate_response = (): string => "Generar respuesta";

export const liveConversation__generated_response = (): string => "Respuesta generada";

export const liveConversation__generating_response = (): string => "Generando respuesta…";

export const liveConversation__generation_cancelled = (): string => "Generación cancelada";

export const liveConversation__generation_complete = (): string => "Generación completada";

export const liveConversation__generation_stopped = (): string => "Generación detenida";

export const liveConversation__hide_answer_text = (): string => 'Hide generated answer text';

export const liveConversation__idle = (): string => 'Not started';

export const liveConversation__image_limit = (): string => 'Use up to four images, each no larger than 16 MiB.';

export const liveConversation__images = (): string => 'Images';

export const liveConversation__images_require_omni = (): string => 'Image input is available after an Omni model has loaded. Video is not included.';

export const liveConversation__include_input_audio = (): string => "Incluir audio de entrada";

export const liveConversation__include_instruction_text = (): string => "Incluir texto de las instrucciones";

export const liveConversation__inference_engine = (): string => "Motor de inferencia";

export const liveConversation__input_after_volume_adjustment = (): string => "Audio de entrada después del ajuste de volumen";

export const liveConversation__input_after_volume_adjustment_help = (): string => "El archivo original no se modifica. Puedes reproducir o guardar el audio aceptado para su envío después de aplicar el ajuste de volumen de entrada. Si se detiene antes de terminar, puede incluir audio que el modelo aún no ha procesado.";

export const liveConversation__input_audio = (): string => "Audio de entrada";

export const liveConversation__input_audio_cannot_keep_up = (): string => "El procesamiento del audio del micrófono no pudo seguir el ritmo. La conversación se detuvo para evitar perder audio. Vuelve a iniciarla.";

export const liveConversation__input_audio_length = (): string => "Duración del audio de entrada";

export const liveConversation__input_before_volume_adjustment = (): string => "Audio de entrada antes del ajuste de volumen";

export const liveConversation__input_channels = (): string => 'Input channels';

export const liveConversation__input_finished_early = (): string => "La entrada finalizó antes de enviar todo el audio previsto.";

export const liveConversation__input_level_not_observed = (): string => "Aún no se ha medido";

export const liveConversation__input_pacing = (): string => "Ritmo de entrada";

export const liveConversation__input_pacing_measurements = (): string => "Mediciones del ritmo de entrada";

export const liveConversation__input_preparation_time = (): string => "Preparación de la entrada";

export const liveConversation__input_processed_offline = (): string => 'El audio y los mensajes se procesan sin conexión en tu navegador.';

export const liveConversation__input_queue_limit_reached = (): string => "Se interrumpió al alcanzar el límite de entrada pendiente. El procesamiento no pudo seguir este ritmo de entrada.";

export const liveConversation__input_submission_time = (): string => "Tiempo de envío de entrada";

export const liveConversation__input_text = (): string => 'Message';

export const liveConversation__input_volume = (): string => "Volumen de entrada";

export const liveConversation__input_volume_clipped = ({ count }: { count: number }): string => `El ajuste de volumen provocó recorte en ${count} muestras. Reduce el multiplicador y vuelve a intentarlo para evitar distorsión.`;

export const liveConversation__input_volume_comparison = (): string => "Comparación del volumen de entrada";

export const liveConversation__input_volume_comparison_help = (): string => "Selecciona uno o varios volúmenes de entrada. Las respuestas se generarán en orden a partir del mismo audio, con el mismo modelo y la misma configuración.";

export const liveConversation__input_volume_help = (): string => "Ajusta el volumen de entrada con el multiplicador seleccionado. Con 1× no cambia. El volumen no se ajusta automáticamente.";

export const liveConversation__instructions = (): string => 'Conversation instructions';

export const liveConversation__interrupt = (): string => 'Interrupt / discard this turn';

export const liveConversation__interrupt_and_talk = (): string => 'Interrupt and talk';

export const liveConversation__interrupted_when_page_hidden = (): string => "Se interrumpió porque la página quedó oculta. Mantén esta página visible al comparar el ritmo real.";

export const liveConversation__interruption_help = (): string => 'Stop playback and discard the current turn from the model context, including your input. Browser shell file changes are not undone.';

export const liveConversation__introduction = (): string => 'Talk with one local LFM3-Audio or Omni model. Add text or images without changing your existing chats.';

export const liveConversation__investigation_record = (): string => "Registro del análisis";

export const liveConversation__investigation_record_after_run = (): string => "Ejecuta un análisis para poder guardar su registro.";

export const liveConversation__investigation_settings = (): string => "Configuración del análisis";

export const liveConversation__investigation_task = (): string => "Tarea de análisis";

export const liveConversation__investigation_zip_contents = (): string => "Guarda el texto del resultado, la información del modelo, las mediciones y los registros disponibles. El audio de entrada y el texto de las instrucciones se excluyen de forma predeterminada.";

export const liveConversation__keep_audio_help = (): string => 'Desactivado de forma predeterminada. Actívalo antes de iniciar la conversación o el mensaje. El audio permanece solo en memoria para reproducirlo o descargarlo en WAV. Al desactivarlo se borra el audio conservado de las conversaciones. Volver a activarlo se aplica a partir de la siguiente conversación o mensaje. Esta opción no borra los resultados de investigación. Una conversación nueva o recargar la página borra el audio conservado.';

export const liveConversation__keep_audio_in_memory = (): string => "Conservar audio en memoria para reproducirlo";

export const liveConversation__latest_messages = (): string => 'Latest messages';

export const liveConversation__limit = (): string => 'Response reached its limit';

export const liveConversation__listening = (): string => 'Listening…';

export const liveConversation__live_conversation = (): string => 'Live conversation';

export const liveConversation__live_input_auto_gain_control = (): string => "Control automático de ganancia (AGC)";

export const liveConversation__live_input_clipped = (): string => "Reduce el multiplicador de entrada para evitar distorsión.";

export const liveConversation__live_input_echo_cancellation = (): string => "Cancelación de eco (AEC)";

export const liveConversation__live_input_level_help = (): string => "El multiplicador se aplica al audio del micrófono. Los niveles solo se miden mientras este panel está abierto.";

export const liveConversation__live_input_noise_suppression = (): string => "Supresión de ruido (NS)";

export const liveConversation__live_input_processing_off = (): string => "Desactivado";

export const liveConversation__live_input_processing_on = (): string => "Activado";

export const liveConversation__llama_cpp_investigation_unavailable = (): string => "llama.cpp en el navegador (no compatible con este análisis)";

export const liveConversation__load_model = (): string => "Cargar modelo";

export const liveConversation__load_model_to_generate = (): string => "Carga un modelo en la configuración de la conversación antes de generar.";

export const liveConversation__load_selected_model_to_switch = (): string => "Para cambiar de modelo, elige Cargar modelo. El modelo actual permanece cargado hasta entonces.";

export const liveConversation__loaded_model = ({ name }: { name: string }): string => `Cargado: ${name}`;

export const liveConversation__loading = (): string => 'Loading model…';

export const liveConversation__loading_runtime = (): string => "Cargando el entorno de ejecución (Wasm)…";

export const liveConversation__manage_models_and_runtime = (): string => 'Manage models and runtime';

export const liveConversation__match_peak_to_percent = ({ percent }: { percent: string }): string => `Ajustar el pico al ${percent}%`;

export const liveConversation__maximum_input_schedule_delay = (): string => "Retraso máximo del envío previsto";

export const liveConversation__maximum_output_lateness = (): string => "Retraso máximo de recepción de salida";

export const liveConversation__maximum_pending_input = (): string => "Máxima entrada pendiente";

export const liveConversation__maximum_session_seconds = (): string => "Duración máxima de la conversación (segundos)";

export const liveConversation__message_placeholder = (): string => 'Type a message, paste an image, or talk…';

export const liveConversation__microphone = (): string => 'Microphone';

export const liveConversation__microphone_and_response_audio_run_together = (): string => 'Usa auriculares. Cuando el micrófono esté listo, habla brevemente y espera la respuesta sin detener la conversación. Detenerla finaliza toda la conversación.';

export const liveConversation__microphone_audio_delay = ({ seconds }: { seconds: string }): string => `El audio del micrófono lleva un retraso de ${seconds} segundos.`;

export const liveConversation__microphone_muted = (): string => "Micrófono silenciado";

export const liveConversation__microphone_recording_help = (): string => "Al detener la grabación, se transcribe con el modelo de reconocimiento de voz cargado. Si no hay un modelo cargado, puedes reproducir y guardar la grabación. Las grabaciones tienen un límite de 3 minutos.";

export const liveConversation__microphone_recording_in_progress = (): string => "Grabando el micrófono";

export const liveConversation__model = (): string => 'Model';
