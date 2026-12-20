export const AudioDrama__script_voice = (): string => 'Voz del guion';

export const AudioDrama__choose_automatically = (): string => 'Elegir automáticamente';

export const AudioDrama__use_a_line_or_sample = (): string => 'Usa una línea adecuada como referencia. Si no la hay, genera una muestra aparte.';

export const AudioDrama__choose_a_new_voice = (): string => 'Elegir otra voz';

export const AudioDrama__use_this_voice = (): string => 'Usar la voz de esta línea para el personaje';

export const AudioDrama__preview_voice = (): string => 'Escuchar la voz';

export const AudioDrama__preparing_voice = (): string => 'Preparando la voz…';

export const generateDrama__could_not_establish_voice = (): string => 'No se pudo crear una voz de referencia. Inténtalo de nuevo o elige una voz guardada.';

export const scriptData__line = ({ line, message }: { line: number; message: string }): string => `Línea ${line} — ${message}`;

export const scriptData__entry = ({ entry, message }: { entry: number; message: string }): string => `Entrada ${entry} — ${message}`;

export const scriptData__enter_script = (): string => 'Introduce un guion.';

export const scriptData__check_yaml = (): string => 'Revisa la sintaxis de YAML.';

export const scriptData__check_json = (): string => 'Revisa la sintaxis de JSON.';

export const scriptData__specify_either_model_id_or_models = (): string => 'Indica modelId o models, pero no ambos.';

export const scriptData__model_id_must_be_nonempty = (): string => 'Escribe una cadena no vacía en modelId.';

export const scriptData__one_model_request_per_import = (): string => (
  'Indica los criterios del modelo una sola vez en el nivel superior.'
);

export const scriptData__check_model_pattern = ({ index }: { index: number | undefined }): string => (
  `Revisa ${index === undefined ? 'models' : 'models[' + (index - 1) + ']'}. Usa regex en type y una cadena en pattern. Usa [i] en flags u omítelo.`
);

export const scriptData__use_a_top_level_array = ({ key }: { key: string }): string => (
  `Indica ${key} como un arreglo de nivel superior.`
);

export const scriptData__enter_at_least_one_script = (): string => 'Introduce al menos un guion.';

export const scriptData__enter_dialogue = (): string => 'Introduce al menos una línea de diálogo.';

export const scriptData__seed_must_be_a_nonnegative_integer = (): string => 'Usa un número entero mayor o igual que 0 en seed.';

export const scriptData__use_speaker_name_or_number = (): string => 'Indica un nombre o un número del 0 al 15 en speaker.';

export const scriptData__pause_in_seconds = (): string => 'Indica una duración de 0 a 3 segundos en pause.';

export const scriptData__check_speaker_tags = (): string => 'Revisa las etiquetas de hablante. Usa números del 0 al 15.';

export const scriptData__use_speaker_or_tags = (): string => 'Usa el campo speaker o pega el guion completo con etiquetas de hablante.';

export const scriptData__must_be_a_string = ({ key }: { key: string }): string => `Indica ${key} como una cadena.`;

export const scriptData__unsupported_fields = ({ keys }: { keys: string }): string => `Campos no compatibles — ${keys}`;

export const ScriptModelChoice__current_model = (): string => 'Modelo actual';

export const ScriptModelChoice__model_id_matched = (): string => 'Coincidencia exacta de modelId';

export const ScriptModelChoice__model_id_not_found = (): string => 'No hay ningún modelo con este modelId';

export const ScriptModelChoice__select_a_model = (): string => 'Selecciona un modelo';

export const ScriptModelChoice__no_matching_models = (): string => 'No hay modelos que coincidan';

export const ScriptModelChoice__matched_pattern = ({ index }: { index: number }): string => `Coincide con el patrón ${index}`;

export const ScriptModelChoice__check_pattern = ({ index }: { index: number }): string => `Revisa la expresión regular ${index}`;

export const ScriptModelChoice__selected_manually = (): string => 'Selección manual';

export const ScriptModelChoice__reset = (): string => 'Usar ajustes del guion';

export const ScriptModelChoice__model_to_use = (): string => 'Modelo que se usará';

export const ScriptModelChoice__specify_a_model = (): string => 'Cómo indicar un modelo';

export const ScriptModelChoice__matching_order = (): string => (
  'Indica el ID exacto en modelId o una lista de expresiones regulares en models por orden de preferencia.'
);

export const ScriptModelChoice__provider_models_only = (): string => (
  'Solo se tienen en cuenta los modelos del dispositivo seleccionado.'
);

export const ScriptModelChoice__prefer_local_models = (): string => (
  'Si hay varias coincidencias, se priorizan los modelos del dispositivo.'
);

export const ScriptModelChoice__it_was_a_quiet_night = (): string => 'Era una noche tranquila.';

export const ScriptJson__edit_json_jsonl_or_yaml = (): string => 'Editar el guion en JSON, JSONL o YAML';

export const ScriptJson__script_data = (): string => 'Datos del guion';

export const ScriptJson__edit_script_and_settings = (): string => 'Editar guion y ajustes';

export const ScriptJson__close = (): string => 'Cerrar';

export const ScriptJson__create_a_session_per_script = (): string => (
  'Cada guion se abrirá en una sesión nueva con el modelo seleccionado.'
);

export const ScriptJson__paste_multiple_scripts = (): string => 'Pega uno o varios guiones en JSON, JSONL o YAML.';

export const ScriptJson__ignored_fields = ({ fields }: { fields: string }): string => (
  `Estos campos se omitirán con los ajustes actuales — ${fields}`
);

export const ScriptJson__copied = (): string => 'Copiado';

export const ScriptJson__copy_script_data = (): string => 'Copiar datos del guion';

export const ScriptJson__copy_manually = (): string => 'Copia el texto seleccionado manualmente.';

export const ScriptJson__add_scripts = ({ count }: { count: number }): string => `Añadir ${count} guiones`;

export const ScriptJson__add_as_new = (): string => 'Añadir como nuevo';

export const ScriptJson__apply_to_script = (): string => 'Aplicar al guion';

export const DramaScriptDialog__speaker_number = ({ name, number }: { name: string; number: number }): string => (
  `${name} (hablante ${number})`
);

export const DramaScriptDialog__actor_voice = ({ name, voice }: { name: string; voice: string }): string => `${name} (${voice})`;

export const DramaScriptDialog__edit_raw_drama_3 = (): string => 'Editar texto original de Drama 3';

export const DramaScriptDialog__edit_script_formats = (): string => 'Editar JSONL, JSON, YAML o texto original de Drama 3';

export const DramaScriptDialog__bulk_edit = (): string => 'Editar en bloque';

export const DramaScriptDialog__edit_entire_script = (): string => 'Editar el guion completo';

export const DramaScriptDialog__close = (): string => 'Cerrar';

export const DramaScriptDialog__script_formats = (): string => 'JSONL, JSON, YAML o texto original de Drama 3';

export const DramaScriptDialog__copied = (): string => 'Copiado';

export const DramaScriptDialog__copy = (): string => 'Copiar';

export const DramaScriptDialog__script_data = (): string => 'Datos del guion';

export const DramaScriptDialog__example_line = (): string => (
  '{"speaker":"Mina","text":"¿Me oyes?","instructions":"Susurra","pause":0.5}'
);

export const DramaScriptDialog__copy_manually = (): string => 'Copia el guion seleccionado manualmente.';

export const DramaScriptDialog__line_count = ({ count }: { count: number }): string => count === 1 ? '1 línea' : `${count} líneas`;

export const DramaScriptDialog__keep_cues_in_speaker_lines = (): string => (
  'Las etiquetas de hablante separan las líneas. Las indicaciones se mantienen en el texto.'
);

export const DramaScriptDialog__speaker_and_text_help = (): string => (
  'Usa speaker para el personaje y text para la línea. Las líneas con el mismo nombre comparten personaje. Indica la interpretación en instructions y la pausa posterior en segundos en pause.'
);

export const DramaScriptDialog__generate_together = (): string => 'Generar en conjunto';

export const DramaScriptDialog__generate_per_line = (): string => 'Generar línea por línea';

export const DramaScriptDialog__applying_replaces_takes = (): string => (
  'Aplicar estos cambios borrará el audio generado. Para conservarlo, elige «Abrir como guion nuevo».'
);

export const DramaScriptDialog__open_as_new_script = (): string => 'Abrir como guion nuevo';

export const DramaScriptDialog__apply_to_script = (): string => 'Aplicar al guion';

export const MediaSource__change = (): string => 'Cambiar';

export const MediaSource__choose_file = (): string => 'Seleccionar archivo';

export const MediaSource__drop_an_audio_or_video_file = (): string => "Suelta un archivo de audio o vídeo";

export const MediaSource__drop_an_audio_file = (): string => 'Suelta un archivo de audio';

export const MediaSource__drop_here = (): string => 'Suelta aquí';

export const RecordingEnhancement__after = (): string => 'Después';

export const RecordingEnhancement__apply_to = (): string => 'Aplicar a';

export const RecordingEnhancement__before = (): string => 'Antes';

export const RecordingEnhancement__choose_a_recording_to_show_waveform = (): string => 'Selecciona una grabación para ver su forma de onda.';

export const RecordingEnhancement__choose_range = (): string => 'Seleccionar intervalo';

export const RecordingEnhancement__clearer_speech = (): string => 'Voz más clara';

export const RecordingEnhancement__compare = (): string => 'Comparar';

export const RecordingEnhancement__could_not_enhance = (): string => 'No se pudo mejorar esta grabación.';

export const RecordingEnhancement__download_and_enhance = (): string => 'Descargar y mejorar';

export const RecordingEnhancement__end = (): string => 'Fin';

export const RecordingEnhancement__enhance_recording = (): string => 'Mejorar grabación';

export const RecordingEnhancement__enhanced_playback_position = (): string => 'Posición en la grabación mejorada';

export const RecordingEnhancement__enhancement_method = (): string => 'Método de mejora';

export const RecordingEnhancement__enhancing = (): string => 'Mejorando';

export const RecordingEnhancement__keep_laughter = (): string => 'Conservar risas';

export const RecordingEnhancement__model_file = (): string => 'Archivo del modelo';

export const RecordingEnhancement__original_playback_position = (): string => 'Posición en la grabación original';

export const RecordingEnhancement__original_recording = (): string => 'Grabación original';

export const RecordingEnhancement__reduce_noise_and_echo = (): string => 'Reduce el ruido y el eco para que se entienda mejor la voz';

export const RecordingEnhancement__reduce_noise_and_keep_laughter = (): string => 'Reduce el ruido y conserva las risas';

export const RecordingEnhancement__save_enhanced_recording = (): string => 'Guardar grabación mejorada';

export const RecordingEnhancement__start = (): string => 'Inicio';

export const RecordingEnhancement__undo_enhancement = (): string => 'Deshacer mejora';

export const RecordingEnhancement__whole_recording = (): string => 'Toda la grabación';

export const SubtitleEditor__add_subtitle = (): string => 'Añadir subtítulo';

export const SubtitleEditor__automatic = (): string => 'Automático';

export const SubtitleEditor__automatic_subtitles = (): string => 'Subtítulos automáticos';

export const SubtitleEditor__could_not_generate_subtitles = (): string => 'No se pudieron generar los subtítulos.';

export const SubtitleEditor__could_not_read_media = (): string => "No se pudo cargar el audio o vídeo.";

export const SubtitleEditor__delete_subtitle = (): string => 'Eliminar subtítulo';

export const SubtitleEditor__download_and_generate_subtitles = (): string => 'Descargar y generar subtítulos';

export const SubtitleEditor__drop_srt_or_webvtt = (): string => "Suelta aquí un archivo SRT o WebVTT";

export const SubtitleEditor__end_seconds = (): string => 'Fin (segundos)';

export const SubtitleEditor__enter_subtitle = (): string => 'Introduce el subtítulo';

export const SubtitleEditor__generate_subtitles = (): string => 'Generar subtítulos';

export const SubtitleEditor__generating_subtitles = (): string => 'Generando subtítulos';

export const SubtitleEditor__no_speech_recognized = (): string => 'No se reconoció ninguna voz.';

export const SubtitleEditor__regenerate_subtitles = (): string => 'Volver a generar subtítulos';

export const SubtitleEditor__save_subtitles = (): string => 'Guardar subtítulos';

export const SubtitleEditor__show_subtitles = (): string => 'Mostrar subtítulos';

export const SubtitleEditor__spoken_language = (): string => 'Idioma del audio';

export const SubtitleEditor__start_seconds = (): string => 'Inicio (segundos)';

export const SubtitleEditor__subtitle_number = ({ number }: { number: number }): string => `Subtítulo ${number}`;

export const SubtitleEditor__subtitle_text = (): string => 'Texto del subtítulo';

export const SubtitleEditor__subtitles = (): string => 'Subtítulos';

export const SubtitleEditor__timing_follows_audio_segments = (): string => 'Los tiempos de los subtítulos corresponden a los fragmentos de audio que se reconocen. Puedes ajustarlos después.';

export const SubtitleEditor__transcription_model = (): string => 'Modelo de transcripción';

export const audioStudio__could_not_read_audio = (): string => 'No se pudo leer la pista de audio.';

export const audioStudio__loading_model = (): string => 'Cargando modelo';

export const audioStudio__reading_audio = (): string => 'Leyendo audio…';

export const NaidanRpcTab__speech_synthesis = (): string => 'Síntesis de voz';

export const NaidanRpcTab__speech_recognition = (): string => 'Reconocimiento de voz';

export const NaidanRpcTab__audio_enhancement = (): string => 'Mejora de audio';

export const NaidanRpcTab__voice_conversation = (): string => 'Conversación por voz';

export const RpcPeerProvision__speech_synthesis = (): string => 'Síntesis de voz';

export const RpcPeerProvision__speech_recognition = (): string => 'Reconocimiento de voz';

export const RpcPeerProvision__audio_enhancement = (): string => 'Mejora de audio';

export const RpcPeerProvision__voice_conversation = (): string => 'Conversación por voz';

export const SubtitleEditor__open_subtitles = (): string => "Abrir subtítulos";

export const SubtitleEditor__replace_subtitles_with_file = ({ fileName }: { fileName: string }): string => `¿Sustituir los subtítulos actuales por los de «${fileName}»?`;

export const SubtitleEditor__replace_subtitles = (): string => "Sustituir";

export const SubtitleEditor__only_text_and_timing = (): string => "Solo se conservan el texto y los tiempos. Se omiten el formato y los metadatos.";

export const SubtitleEditor__invalid_subtitles_at_line = ({ line }: { line: number }): string => `Revisa la línea ${line} del archivo de subtítulos.`;

export const SubtitleEditor__could_not_open_subtitles = (): string => "Selecciona un archivo SRT o WebVTT en UTF-8.";

export const SubtitleEditor__subtitle_file_too_large = (): string => "Selecciona un archivo de hasta 4 MiB con un máximo de 10.000 subtítulos.";
