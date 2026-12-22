export const workflow__runtime_type_check = (): string => "El tipo se comprobará cuando el valor esté disponible.";

export const workflow__save = (): string => "Save";

export const workflow__save_as_part = (): string => "Save selected steps as a part";

export const workflow__save_copy = (): string => "Save a copy";

export const workflow__save_error = (): string => "Could not complete the operation.";

export const workflow__saved = (): string => "Saved";

export const workflow__saving_unavailable = (): string => "Saving workflows requires OPFS storage and Web Locks. You can still edit and export the definition.";

export const workflow__search_query = (): string => "Consulta de búsqueda";

export const workflow__select_models = (): string => "Seleccionar modelos";

export const workflow__select_step = (): string => "Select a step to configure its inputs.";

export const workflow__selected = (): string => "Selected";

export const workflow__settings = (): string => "Step settings";

export const workflow__share_structure = (): string => "Exportar solo la estructura";

export const workflow__share_structure_notice = (): string => "Elimina el contenido introducido, los nombres, las conexiones de modelos, las referencias a carpetas y los argumentos de herramientas. Conserva las referencias y la estructura de control con identificadores nuevos. Es una plantilla, no una copia ejecutable. Revísala antes de compartirla.";

export const workflow__shell_mount_notice = (): string => "Un shell nuevo usa solo la carpeta seleccionada en /workspace. No se montan otras carpetas de Naidan ni archivos de chats.";

export const workflow__shell_script = (): string => "Script de shell";

export const workflow__shell_timeout_milliseconds = (): string => "Tiempo límite del shell (milisegundos)";

export const workflow__source = (): string => "Source";

export const workflow__start_value = (): string => "Inicio";

export const workflow__state_notice = (): string => "Loop state, emitted items and branch outputs can be configured in the step JSON.";

export const workflow__stderr_limit_bytes = (): string => "Límite de error estándar (bytes)";

export const workflow__stdout_limit_bytes = (): string => "Límite de salida estándar (bytes)";

export const workflow__step_executions = (): string => 'Step executions';

export const workflow__step_reference = (): string => "Step output";

export const workflow__steps = (): string => "Steps";

export const workflow__stop = (): string => "Stop generation";

export const workflow__stop_after_iteration = (): string => 'Stop after this iteration when';

export const workflow__stop_on_tool_failure = (): string => "Detener con un error";

export const workflow__structured_input = (): string => "Structured input (JSON)";

export const workflow__subtract_numbers = (): string => 'Subtract (−)';

export const workflow__system_prompt = (): string => "System prompt override";

export const workflow__temperature = (): string => "Temperature";

export const workflow__temporary_results_notice = (): string => "Result files use temporary storage and may expire. This snapshot remains available for copying even after the files are gone.";

export const workflow__text_generation = (): string => "Generate text";

export const workflow__text_preview_unavailable = (): string => "La salida no es texto UTF-8 válido. Usa la salida binaria.";

export const workflow__then = (): string => "When true";

export const workflow__time_limit = (): string => 'Time limit';

export const workflow__timeout_includes_waiting = (): string => 'Includes time spent waiting for input and permission. Completed outputs remain available after the time limit.';

export const workflow__timeout_seconds = (): string => 'Time limit (seconds)';

export const workflow__tool = (): string => "Herramienta";

export const workflow__tool_arguments = (): string => "Argumentos de la herramienta";

export const workflow__tool_call_id = (): string => "Identificador de la llamada";

export const workflow__tool_call_limit = (): string => "Máximo de llamadas a herramientas";

export const workflow__tool_failure_policy = (): string => "Cuando falla la herramienta";

export const workflow__tool_history_notice = (): string => "Estas partes describen llamadas y resultados anteriores. Los identificadores deben coincidir; no conceden permisos ni ejecutan herramientas.";

export const workflow__tool_name = (): string => "Nombre de la herramienta";

export const workflow__tool_permission = (): string => "¿Permitir esta llamada a la herramienta?";

export const workflow__tool_permission_notice = (): string => "Revise los argumentos exactos. El permiso se aplica solo a esta llamada. Detener no deshace los cambios ya realizados por el shell.";

export const workflow__tool_raw_arguments = (): string => "Texto original de los argumentos";

export const workflow__tool_result_code = (): string => "Código de error de la herramienta";

export const workflow__tool_result_status = (): string => "Estado del resultado";

export const workflow__tool_round_limit = (): string => "Máximo de rondas de generación";

export const workflow__tools_notice = (): string => "Tool calls, image generation, audio generation and assistant-prefix continuation are not integrated in this editor yet.";

export const workflow__total_loop_iterations = (): string => 'Total loop iterations';

export const workflow__undo = (): string => "Undo";

export const workflow__unfinished_run = (): string => "Completion was not recorded";

export const workflow__unreadable_history = (): string => "Some history records could not be read. Their files have been kept.";

export const workflow__unsaved = (): string => "Unsaved changes";

export const workflow__untitled = (): string => "Untitled workflow";

export const workflow__use_current_model = (): string => "Use current connection settings";

export const workflow__use_default_limits = (): string => 'Use default limits';

export const workflow__validation = (): string => "Check before running";

export const workflow__value = (): string => "Value";

export const workflow__value_evaluations = (): string => 'Value evaluations';

export function workflow__value_sources({ sources }: { sources: readonly ('definition' | 'tool_output' | 'model_output' | 'file_input' | 'interactive_input' | 'unknown')[] }): string {
  const labels = {
    tool_output: 'Resultado de herramienta',
    definition: "Definición fija",
    model_output: "Respuesta del modelo",
    file_input: "Archivo",
    interactive_input: "Entrada interactiva",
    unknown: "Desconocido",
  };
  return "Origen de los valores: " + sources.map(source => labels[source]).join(', ');
}

export const workflow__view_result = (): string => "Ver resultado";

export const workflow__waiting = (): string => "Waiting for input";

export const workflow__workflows = (): string => "Workflows";

export const workflow__write_file = (): string => "Write file";

export const workflow__written_files = (): string => "Files saved during this run. Downloads capture their contents when first opened.";

export const AppSidebar__new_studio_session = (): string => 'Nueva sesión';

export const AudioDrama__acting_direction = (): string => 'Indicación de actuación';

export const AudioDrama__add = (): string => 'Añadir';

export const AudioDrama__add_line = (): string => 'Añadir diálogo';

export const AudioDrama__calmly = (): string => 'Con calma';

export const AudioDrama__cast = (): string => 'Personajes';

export const AudioDrama__character = (): string => 'Personaje';

export const AudioDrama__character_number = ({ number }: { number: number }): string => `Personaje ${number}`;

export const AudioDrama__cheerfully = (): string => 'Con alegría';

export const AudioDrama__choose_a_new_voice = (): string => 'Elegir otra voz';

export const AudioDrama__choose_automatically = (): string => 'Elegir automáticamente';

export const AudioDrama__choose_matching_model = (): string => 'Elige Drama 3 para el guion completo o un modelo de síntesis de voz para los diálogos individuales.';

export const AudioDrama__choose_voices_for = ({ names }: { names: string }): string => `Elige una voz guardada para ${names}.`;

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

export const AudioDrama__preparing_voice = (): string => 'Preparando la voz…';

export const AudioDrama__preview_voice = (): string => 'Escuchar la voz';

export const AudioDrama__regenerate = (): string => 'Volver a generar';

export const AudioDrama__save_a_voice_first = (): string => 'Guarda una voz en Generación de audio y asígnala a los personajes.';

export const AudioDrama__save_audio = (): string => 'Guardar audio';

export const AudioDrama__script = (): string => 'Guion';

export const AudioDrama__script_voice = (): string => 'Voz del guion';

export const AudioDrama__seconds = ({ seconds }: { seconds: string }): string => `${seconds} s`;

export const AudioDrama__select_a_speech_model = (): string => 'Selecciona un modelo de voz compatible.';

export const AudioDrama__select_voice = (): string => 'Seleccionar voz';

export const AudioDrama__slowly = (): string => 'Despacio';

export const AudioDrama__stop_preview = (): string => 'Detener vista previa';

export const AudioDrama__surprised = (): string => 'Con sorpresa';

export const AudioDrama__timeline = (): string => 'Línea de tiempo';

export const AudioDrama__use_a_line_or_sample = (): string => 'Usa una línea adecuada como referencia. Si no la hay, genera una muestra aparte.';

export const AudioDrama__use_this_voice = (): string => 'Usar la voz de esta línea para el personaje';

export const AudioDrama__voice_for = ({ name }: { name: string }): string => `Voz de ${name}`;

export const AudioDrama__whisper = (): string => 'Susurrando';

export const AudioDrama__whole_script = (): string => 'Guion completo';

export const AudioTarget__compute_with = (): string => 'Procesar en';

export const AudioTarget__connect_in_rpc_settings = (): string => 'Conéctate al dispositivo elegido en la configuración de Naidan RPC.';

export const AudioTarget__connection_unavailable = (): string => 'Conexión de Naidan RPC no disponible';

export const AudioTarget__could_not_check_permissions = (): string => 'No se pudieron confirmar los permisos en el dispositivo seleccionado. Actualiza la lista de modelos y vuelve a intentarlo.';

export const AudioTarget__could_not_load_models = (): string => 'No se pudo cargar la lista de modelos. Comprueba la conexión y los permisos y actualiza la lista.';

export const AudioTarget__input_sent_to_selected_device = (): string => 'Al iniciar, se enviarán los datos de entrada al dispositivo seleccionado.';

export const AudioTarget__loading_models = (): string => 'Cargando modelos…';

export const AudioTarget__local_audio_unavailable_in_portable_html = (): string => 'La edición HTML portátil no puede procesar audio en este dispositivo. Usa Naidan RPC o abre la edición alojada.';

export const AudioTarget__no_models_available = (): string => 'No hay modelos para esta tarea en el dispositivo seleccionado.';

export const AudioTarget__not_allowed_on_selected_device = (): string => 'El dispositivo seleccionado no permite esta tarea. Comprueba los permisos de Naidan RPC en ese dispositivo y actualiza la lista de modelos.';

export const AudioTarget__refresh_models = (): string => 'Actualizar modelos';

export const AudioTarget__this_device = (): string => 'Este dispositivo';

export const DramaScriptDialog__actor_voice = ({ name, voice }: { name: string; voice: string }): string => `${name} (${voice})`;

export const DramaScriptDialog__apply_to_script = (): string => 'Aplicar al guion';

export const DramaScriptDialog__applying_replaces_takes = (): string => (
  'Aplicar estos cambios borrará el audio generado. Para conservarlo, elige «Abrir como guion nuevo».'
);

export const DramaScriptDialog__bulk_edit = (): string => 'Editar en bloque';

export const DramaScriptDialog__close = (): string => 'Cerrar';

export const DramaScriptDialog__copied = (): string => 'Copiado';

export const DramaScriptDialog__copy = (): string => 'Copiar';

export const DramaScriptDialog__copy_manually = (): string => 'Copia el guion seleccionado manualmente.';

export const DramaScriptDialog__edit_entire_script = (): string => 'Editar el guion completo';

export const DramaScriptDialog__edit_raw_drama_3 = (): string => 'Editar texto original de Drama 3';

export const DramaScriptDialog__edit_script_formats = (): string => 'Editar JSONL, JSON, YAML o texto original de Drama 3';

export const DramaScriptDialog__example_line = (): string => (
  '{"speaker":"Mina","text":"¿Me oyes?","instructions":"Susurra","pause":0.5}'
);

export const DramaScriptDialog__generate_per_line = (): string => 'Generar línea por línea';

export const DramaScriptDialog__generate_together = (): string => 'Generar en conjunto';

export const DramaScriptDialog__keep_cues_in_speaker_lines = (): string => (
  'Las etiquetas de hablante separan las líneas. Las indicaciones se mantienen en el texto.'
);

export const DramaScriptDialog__line_count = ({ count }: { count: number }): string => count === 1 ? '1 línea' : `${count} líneas`;

export const DramaScriptDialog__open_as_new_script = (): string => 'Abrir como guion nuevo';

export const DramaScriptDialog__script_data = (): string => 'Datos del guion';

export const DramaScriptDialog__script_formats = (): string => 'JSONL, JSON, YAML o texto original de Drama 3';

export const DramaScriptDialog__speaker_and_text_help = (): string => (
  'Usa speaker para el personaje y text para la línea. Las líneas con el mismo nombre comparten personaje. Indica la interpretación en instructions y la pausa posterior en segundos en pause.'
);

export const DramaScriptDialog__speaker_number = ({ name, number }: { name: string; number: number }): string => (
  `${name} (hablante ${number})`
);

export const ExportOptions__check_subtitle_times = (): string => 'Revisa los tiempos de inicio y fin de cada subtítulo.';

export const ExportOptions__could_not_export_file = (): string => 'No se pudo exportar el archivo.';

export const ExportOptions__export = (): string => 'Exportar';

export const ExportOptions__file_name = (): string => 'Nombre del archivo';

export const ExportOptions__plain_text = (): string => 'Texto sin formato';

export const LlamaCppBrowserGenerationPreferences__disabled = (): string => "Desactivado";

export const LlamaCppBrowserGenerationPreferences__image_input = (): string => "Entrada de imágenes";

export const LlamaCppBrowserGenerationPreferences__inherit = ({ value }: { value: string | undefined }): string => value === undefined ? "Heredar" : "Heredar: " + value;

export const LlamaCppBrowserGenerationPreferences__mtp_support_is_pending = (): string => "La compatibilidad con MTP en el chat está pendiente. Esta preferencia se guarda.";

export const LlamaCppBrowserGenerationPreferences__multi_token_prediction = (): string => "Predicción de varios tokens (MTP)";

export const LlamaCppBrowserGenerationPreferences__when_available = (): string => "Si está disponible";

export const LlamaCppBrowserGlobalGenerationPreferences__could_not_save = (): string => "No se pudieron guardar estas preferencias.";

export const MediaSessions__delete_session = (): string => 'Eliminar sesión';

export const MediaSessions__delete_session_and_its_contents = ({ name }: { name: string }): string => `¿Eliminar «${name}» y su contenido? Esta acción no se puede deshacer.`;

export const MediaSessions__sessions = (): string => 'Sesiones';

export const MediaSource__change = (): string => 'Cambiar';

export const MediaSource__choose_file = (): string => 'Seleccionar archivo';

export const MediaSource__drop_an_audio_file = (): string => 'Suelta un archivo de audio';

export const MediaSource__drop_an_audio_or_video_file = (): string => "Suelta un archivo de audio o vídeo";

export const MediaSource__drop_here = (): string => 'Suelta aquí';

export const NaidanRpcTab__audio_enhancement = (): string => 'Mejora de audio';

export const NaidanRpcTab__speech_recognition = (): string => 'Reconocimiento de voz';

export const NaidanRpcTab__speech_synthesis = (): string => 'Síntesis de voz';

export const NaidanRpcTab__voice_conversation = (): string => 'Conversación por voz';

export const Narration__add = (): string => 'Añadir';

export const Narration__add_reference_audio_or_gguf = (): string => 'Añadir audio de referencia o GGUF de voz';

export const Narration__advanced_settings = (): string => 'Ajustes avanzados';

export const Narration__audio_generation = (): string => 'Generación de audio';

export const Narration__built_in_voice = (): string => 'Voz integrada en el modelo';

export const Narration__character_count = ({ count }: { count: number }): string => String(count) + ' caracteres';

export const Narration__choose_a_reference_file = (): string => 'Elige un archivo de referencia.';

export const Narration__choose_reference_file_again = (): string => 'Vuelve a elegir el archivo de referencia para generar audio.';

export const Narration__clear_text = (): string => 'Borrar texto';

export const Narration__create_a_new_voice = (): string => 'Crear una voz nueva';

export const Narration__download_and_generate = (): string => 'Descargar y generar';

export const Narration__downloading_model = (): string => 'Descargando modelo';
