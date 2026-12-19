export const Narration__audio_generation = (): string => 'Generación de audio';

export const Narration__switch_to_llama_cpp = (): string => 'Usar llama.cpp';

export const Narration__loading_session = (): string => 'Cargando sesión…';

export const Narration__text_to_read_aloud = (): string => 'Texto para leer en voz alta';

export const Narration__reading_language = (): string => 'Idioma de lectura';

export const Narration__enter_text_to_read_aloud = (): string => 'Introduce el texto para leer en voz alta…';

export const Narration__clear_text = (): string => 'Borrar texto';

export const Narration__voice = (): string => 'Voz';

export const Narration__built_in_voice = (): string => 'Voz integrada en el modelo';

export const Narration__choose_a_reference_file = (): string => 'Elige un archivo de referencia.';

export const Narration__choose_reference_file_again = (): string => 'Vuelve a elegir el archivo de referencia para generar audio.';

export const Narration__voice_description = (): string => 'Descripción de la voz';

export const Narration__voice_description_example = (): string => 'Ejemplo: una voz grave, suave y clara';

export const Narration__speaking_style = (): string => 'Estilo de habla';

export const Narration__speaking_style_example = (): string => 'Ejemplo: despacio y en tono conversacional';

export const Narration__voice_library_and_new_voices = (): string => 'Biblioteca de voces y voces nuevas';

export const Narration__irodori_voice_help = (): string => 'Usa voces guardadas o archivos de referencia con Irodori-TTS.';

export const Narration__create_a_new_voice = (): string => 'Crear una voz nueva';

export const Narration__add_reference_audio_or_gguf = (): string => 'Añadir audio de referencia o GGUF de voz';

export const Narration__advanced_settings = (): string => 'Ajustes avanzados';

export const Narration__seed = (): string => 'Semilla';

export const Narration__random = (): string => 'Aleatoria';

export const Narration__downloading_model = (): string => 'Descargando modelo';

export const Narration__generating_audio = (): string => 'Generando audio';

export const Narration__download_and_generate = (): string => 'Descargar y generar';

export const Narration__generate_with_new_voice = (): string => 'Generar con una voz nueva';

export const Narration__generate_audio = (): string => 'Generar audio';

export const Narration__generated_audio = (): string => 'Audio generado';

export const Narration__model_length_limit = (): string => 'Se ha alcanzado el límite de longitud del modelo. Puede que falte el final del texto.';

export const Narration__favorite = (): string => 'Favorito';

export const Narration__export_audio = (): string => 'Exportar audio';

export const Narration__script_and_generation_settings = (): string => 'Guion y ajustes de generación';

export const Narration__restore_script_and_settings = (): string => 'Restaurar este guion y sus ajustes';

export const Narration__save_this_voice = (): string => 'Guardar esta voz';

export const Narration__voice_name = (): string => 'Nombre de la voz';

export const Narration__add = (): string => 'Añadir';

export const Narration__generation_history = (): string => 'Historial de generación';

export const Narration__preparing_audio = (): string => 'Preparando audio…';

export const Narration__generated_audio_appears_here = (): string => 'El audio generado aparecerá aquí.';

export const Narration__character_count = ({ count }: { count: number }): string => String(count) + ' caracteres';

export const audioStudio__new_session = (): string => "Nueva sesión";

export const audioStudio__memory_only = (): string => "Este modo no guarda borradores ni tomas. Exporta el audio antes de salir.";

export const audioStudio__cannot_read = (): string => "No se pudieron abrir las sesiones. El guardado automático está desactivado para proteger tu trabajo.";

export const audioStudio__cannot_save = (): string => "No se guardaron los cambios. Comprueba el espacio disponible antes de salir.";

export const audioStudio__another_editor = (): string => "Se modificaron las sesiones en otra ventana. Copia tu trabajo antes de recargar.";

export const Narration__new_voice = (): string => "Voz nueva";

export const Narration__reference_audio = (): string => "Audio de referencia";

export const Narration__voice_library = (): string => "Biblioteca de voces";

export const Narration__from_description = (): string => "A partir de una descripción";

export const Narration__without_a_reference = (): string => "Sin audio de referencia";

export const Narration__select_audio = (): string => "Elegir archivo de audio";

export const Narration__no_compatible_voice_model = (): string => "Este dispositivo no tiene un modelo de voz compatible.";

export const Narration__take = ({ number }: { number: string }): string => `Toma ${number}`;

export const Narration__script = ({ number }: { number: number }): string => `Guion ${number}`;

export const AudioDrama__select_voice = (): string => 'Seleccionar voz';

export const AudioDrama__choose_voices_for = ({ names }: { names: string }): string => `Elige una voz guardada para ${names}.`;

export const AudioDrama__save_a_voice_first = (): string => 'Guarda una voz en Generación de audio y asígnala a los personajes.';

export const AudioDrama__acting_direction = (): string => 'Indicación de actuación';

export const AudioDrama__add = (): string => 'Añadir';

export const AudioDrama__add_line = (): string => 'Añadir diálogo';

export const AudioDrama__calmly = (): string => 'Con calma';

export const AudioDrama__cast = (): string => 'Personajes';

export const AudioDrama__character = (): string => 'Personaje';

export const AudioDrama__character_number = ({ number }: { number: number }): string => `Personaje ${number}`;

export const AudioDrama__cheerfully = (): string => 'Con alegría';

export const AudioDrama__choose_matching_model = (): string => 'Elige Drama 3 para el guion completo o un modelo de síntesis de voz para los diálogos individuales.';

export const AudioDrama__confused = (): string => 'Con desconcierto';

export const AudioDrama__could_not_mix_lines = (): string => 'No se han podido unir los diálogos. Comprueba el audio y la duración del guion.';

export const AudioDrama__delete_line = (): string => 'Eliminar diálogo';

export const AudioDrama__direction = (): string => 'Dirección';

export const AudioDrama__direction_for_line = ({ number }: { number: number }): string => `Indicación para el diálogo ${number}`;

export const AudioDrama__download_and_generate = (): string => 'Descargar y generar';

export const AudioDrama__edited = (): string => 'Editado';

export const AudioDrama__enter_a_line = (): string => 'Escribe un diálogo…';

export const AudioDrama__first_sixteen_characters = (): string => 'Drama 3 admite los primeros 16 personajes. Reasigna los demás diálogos.';

export const AudioDrama__forcefully = (): string => 'Con fuerza';

export const AudioDrama__generate_all = (): string => 'Generar todo';

export const AudioDrama__generate_line = (): string => 'Generar diálogo';

export const AudioDrama__generating = (): string => 'Generando…';

export const AudioDrama__generating_audio = (): string => 'Generando audio';

export const AudioDrama__go_to_line = (): string => 'Ir al diálogo';

export const AudioDrama__last_generated_audio = (): string => 'Se reproduce y exporta el último audio generado, sin los nuevos diálogos ni los cambios.';

export const AudioDrama__laughing = (): string => 'Riendo';

export const AudioDrama__line = ({ number }: { number: number }): string => `Diálogo ${number}`;

export const AudioDrama__line_by_line = (): string => 'Por diálogo';

export const AudioDrama__line_count = ({ count }: { count: number }): string => count === 1 ? '1 diálogo' : `${count} diálogos`;

export const AudioDrama__loading_session = (): string => 'Cargando sesión…';

export const AudioDrama__model_selects_the_voice = (): string => 'El modelo elige la voz';

export const AudioDrama__move_down = (): string => 'Bajar';

export const AudioDrama__move_up = (): string => 'Subir';

export const AudioDrama__name = (): string => 'Nombre';

export const AudioDrama__new_script = (): string => 'Guion nuevo';

export const AudioDrama__no_reference = (): string => 'Sin referencia';

export const AudioDrama__pause_after_line = ({ number }: { number: number }): string => `Pausa tras el diálogo ${number}`;

export const AudioDrama__play_line = (): string => 'Reproducir diálogo';

export const AudioDrama__regenerate = (): string => 'Volver a generar';

export const AudioDrama__save_audio = (): string => 'Guardar audio';

export const AudioDrama__script = (): string => 'Guion';

export const AudioDrama__seconds = ({ seconds }: { seconds: string }): string => `${seconds} s`;

export const AudioDrama__select_a_speech_model = (): string => 'Selecciona un modelo de voz compatible.';

export const AudioDrama__slowly = (): string => 'Despacio';

export const AudioDrama__stop_preview = (): string => 'Detener vista previa';

export const AudioDrama__surprised = (): string => 'Con sorpresa';

export const AudioDrama__timeline = (): string => 'Línea de tiempo';

export const AudioDrama__voice_for = ({ name }: { name: string }): string => `Voz de ${name}`;

export const AudioDrama__whisper = (): string => 'Susurrando';

export const AudioDrama__whole_script = (): string => 'Guion completo';

export const speechCues__pause = (): string => 'Pausa';

export const speechCues__emphasis = (): string => 'Énfasis';

export const speechCues__whisper = (): string => 'Susurro';

export const speechCues__slow = (): string => 'Despacio';

export const speechCues__fast = (): string => 'Rápido';

export const speechCues__soft = (): string => 'Suave';

export const speechCues__stress = (): string => 'Acentuación';

export const speechCues__forceful = (): string => 'Con fuerza';

export const speechCues__calm_narration = (): string => 'Narración tranquila';

export const speechCues__giggle = (): string => 'Risita';

export const speechCues__inhale = (): string => 'Inspirar';

export const speechCues__sigh = (): string => 'Suspiro';

export const speechCues__laugh = (): string => 'Reír';

export const speechCues__speaker = ({ number }: { number: number }): string => `Hablante ${number}`;

export const SpeechScriptEditor__edit_cue = ({ label }: { label: string }): string => `Editar indicación (${label})`;

export const SpeechScriptEditor__edit_end_of_cue = ({ label }: { label: string }): string => (
  `Editar fin de la indicación (${label})`
);

export const SpeechScriptEditor__apply_to_selection = ({ label }: { label: string }): string => (
  `Aplicar ${label} a la selección`
);

export const SpeechScriptEditor__cues = (): string => 'Indicaciones';

export const SpeechScriptEditor__edit = (): string => 'Editar';

export const SpeechScriptEditor__raw = (): string => 'Texto fuente';

export const SpeechCuePalette__change_cue = (): string => 'Cambiar indicación';

export const SpeechCuePalette__add_cue = (): string => 'Añadir indicación';

export const SpeechCuePalette__speaker_tag = (): string => 'Etiqueta de hablante';

export const SpeechCuePalette__change_range_cue = (): string => 'Cambiar indicación del fragmento';

export const SpeechCuePalette__close = (): string => 'Cerrar';

export const SpeechCuePalette__at_cursor = (): string => 'En el cursor';

export const SpeechCuePalette__custom_cue = (): string => 'Indicación personalizada';

export const SpeechCuePalette__in_english_for_example_calm = (): string => 'En inglés, por ejemplo calm';

export const SpeechCuePalette__for_example_whisper_softly = (): string => 'Por ejemplo, susurrar suavemente';

export const SpeechCuePalette__change = (): string => 'Cambiar';

export const SpeechCuePalette__insert = (): string => 'Insertar';

export const SpeechCuePalette__selected_range = (): string => 'Fragmento seleccionado';

export const SpeechCuePalette__edit_in_raw = (): string => 'Editar texto fuente';

export const SpeechCuePalette__remove_speaker_tag = (): string => 'Quitar etiqueta de hablante';

export const SpeechCuePalette__remove_cue = (): string => 'Quitar indicación';

export const AppSidebar__new_studio_session = (): string => 'Nueva sesión';

export const MediaSessions__sessions = (): string => 'Sesiones';

export const MediaSessions__delete_session = (): string => 'Eliminar sesión';

export const MediaSessions__delete_session_and_its_contents = ({ name }: { name: string }): string => `¿Eliminar «${name}» y su contenido? Esta acción no se puede deshacer.`;

export const StudioLayout__session_name = (): string => 'Nombre de la sesión';

export const StudioLayout__rename_session = ({ name }: { name: string }): string => `Cambiar el nombre de «${name}»`;

export const StudioRunButton__stop = (): string => 'Detener';

export const StudioSelect__filter_options = (): string => 'Filtrar opciones';

export const StudioSelect__no_matching_options = (): string => 'No hay opciones que coincidan';

export const audioGeneration__switch_to_speech_cpp = (): string => 'Cambiar a speech.cpp';

export const StudioModelSelector__model = (): string => "Modelo";

export const StudioModelSelector__for_speech_synthesis = (): string => "Para síntesis de voz";

export const StudioModelSelector__for_audio_enhancement = (): string => "Para mejorar el audio";

export const StudioModelSelector__for_subtitles = (): string => "Para subtítulos";

export const StudioModelSelector__for_audio_drama = (): string => "Para ficción sonora";

export const StudioModelSelector__stored_on_this_device = (): string => "Guardado en este dispositivo";

export const StudioModelSelector__select_the_model_again = (): string => "Vuelve a seleccionar el modelo.";

export const StudioModelSelector__nine_built_in_voices = (): string => "Nueve voces integradas";

export const StudioModelSelector__describe_the_speaking_style = (): string => "Describe el estilo de habla con palabras";

export const StudioModelSelector__japanese_narration_with_cues = (): string => "Narración en japonés con indicaciones en el texto";

export const StudioModelSelector__voice_description_reference_audio_and_cues = (): string => "Descripción de voz, audio de referencia e indicaciones en el texto";

export const StudioModelSelector__japanese_speech_synthesis = (): string => "Síntesis de voz en japonés";

export const StudioModelSelector__generate_multiple_characters_together = (): string => "Genera las voces de varios personajes a la vez";

export const StudioModelSelector__multilingual_transcription = (): string => "Transcripción multilingüe";

export const StudioModelSelector__japanese_transcription = (): string => "Transcripción en japonés";

export const StudioModelSelector__reduce_noise_and_echo = (): string => "Reduce el ruido y el eco para aclarar la voz";

export const StudioModelSelector__reduce_noise_and_keep_laughter = (): string => "Reduce el ruido y conserva las risas";

export const StudioModelSelector__download_to_check_compatibility = (): string => "Descarga para comprobar la compatibilidad";

export const AudioTarget__compute_with = (): string => 'Procesar en';

export const AudioTarget__this_device = (): string => 'Este dispositivo';

export const AudioTarget__connection_unavailable = (): string => 'Conexión de Naidan RPC no disponible';

export const AudioTarget__refresh_models = (): string => 'Actualizar modelos';

export const AudioTarget__connect_in_rpc_settings = (): string => 'Conéctate al dispositivo elegido en la configuración de Naidan RPC.';

export const AudioTarget__could_not_load_models = (): string => 'No se pudo cargar la lista de modelos. Comprueba la conexión y los permisos y actualiza la lista.';

export const AudioTarget__loading_models = (): string => 'Cargando modelos…';

export const AudioTarget__no_models_available = (): string => 'No hay modelos para esta tarea en el dispositivo seleccionado.';

export const AudioTarget__input_sent_to_selected_device = (): string => 'Al iniciar, se enviarán los datos de entrada al dispositivo seleccionado.';

export const AudioTarget__local_audio_unavailable_in_portable_html = (): string => 'La edición HTML portátil no puede procesar audio en este dispositivo. Usa Naidan RPC o abre la edición alojada.';

export const AudioTarget__could_not_check_permissions = (): string => 'No se pudieron confirmar los permisos en el dispositivo seleccionado. Actualiza la lista de modelos y vuelve a intentarlo.';

export const AudioTarget__not_allowed_on_selected_device = (): string => 'El dispositivo seleccionado no permite esta tarea. Comprueba los permisos de Naidan RPC en ese dispositivo y actualiza la lista de modelos.';

export const StudioPlayer__play = (): string => 'Reproducir';

export const StudioPlayer__pause = (): string => 'Pausar';

export const StudioPlayer__go_back_5_seconds = (): string => 'Retroceder 5 segundos';

export const StudioPlayer__skip_ahead_5_seconds = (): string => 'Avanzar 5 segundos';

export const StudioPlayer__could_not_play_media = (): string => 'No se pudo reproducir este contenido.';

export const StudioWaveform__playback_position = (): string => 'Posición de reproducción';

export const ExportOptions__file_name = (): string => 'Nombre del archivo';

export const ExportOptions__export = (): string => 'Exportar';

export const ExportOptions__plain_text = (): string => 'Texto sin formato';

export const ExportOptions__could_not_export_file = (): string => 'No se pudo exportar el archivo.';

export const ExportOptions__check_subtitle_times = (): string => 'Revisa los tiempos de inicio y fin de cada subtítulo.';
