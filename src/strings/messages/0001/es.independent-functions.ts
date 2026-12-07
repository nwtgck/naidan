export const SHARED__all_chats = (): string => 'Todos los chats';

export const SHARED__assistant = (): string => 'Asistente';

export const SHARED__browser_provided = (): string => 'Proporcionado por el navegador';

export const SHARED__cancel = (): string => 'Cancelar';

export const SHARED__choose_which_chats_are_visible_to_the_shell = (): string => 'Elige qué chats son visibles para el shell.';

export const SHARED__configure_browser_based_shell_access = (): string => 'Configura el acceso al shell desde el navegador.';

export const SHARED__confirm = (): string => 'Confirmar';

export const SHARED__connection_failed_check_url_or_provider = (): string => 'Error de conexión. Comprueba la URL o el proveedor.';

export const SHARED__current_chat = (): string => 'Chat actual';

export const SHARED__current_chat_plus_chat_group = (): string => 'Chat actual + grupo de chats';

export const SHARED__download_portable_html_edition = (): string => "Descargar versión HTML portátil";

export const SHARED__expose_chat_discovery_paths = (): string => 'Exponer rutas de descubrimiento de chats';

export const SHARED__extract_the_zip_and_open_index_html_no_http_server_required = (): string => "Extrae el ZIP y abre index.html directamente en tu navegador (file://). No necesitas un servidor HTTP.";

export const SHARED__generated_image = (): string => 'imagen generada';

export const SHARED__local_and_memory_storage_expose_wesh_as_read_only_without_tmp = (): string => 'El almacenamiento local y en memoria expone Wesh como solo lectura, sin /tmp.';

export const SHARED__model_folders_choose_folder_above_owner = (): string => 'Elige la carpeta que contiene las carpetas de los propietarios de Hugging Face. Conserva las rutas de cada repositorio.';

export const SHARED__model_folders_choose_one_parent_folder_not_a_file = (): string => "Elige una carpeta superior con carpetas de propietario/repositorio, no un archivo individual.";

export const SHARED__model_folders_folder_access = ({ access }: { access: 'readwrite' | 'read' | 'prompt' | 'missing' | 'error' | 'unsupported' }): string => ({
  readwrite: 'Acceso de lectura y escritura',
  read: 'Se necesita permiso de escritura',
  prompt: 'Se necesita permiso',
  missing: 'Selecciona la carpeta de nuevo',
  error: 'Carpeta no disponible',
  unsupported: 'No disponible en este navegador o compilación',
})[access];

export const SHARED__model_folders_linked_folders_unavailable = (): string => 'Linking folders on your device is not available in this environment.';

export const SHARED__model_folders_reconnect = (): string => 'Volver a conectar';

export const SHARED__model_folders_unlink = (): string => 'Desvincular';

export const SHARED__model_folders_unlink_keeps_files = (): string => 'Al desvincular, se conservan todos los archivos de la carpeta.';

export const SHARED__model_folders_use_models_directly_from_your_device = (): string => 'Use model files directly from a folder on your device. No copy is stored in the browser, saving browser storage space.';

export const SHARED__model_folders_use_the_folder_button_to_link_this_folder = (): string => "Usa el botón de carpeta para vincularla. Se necesita acceso persistente al directorio.";

export const SHARED__model_import_how_to_use_files = (): string => "Cómo usar los archivos del modelo";

export const SHARED__model_import_link_folder = (): string => 'Vincular carpeta';

export const SHARED__model_import_save_for_after_reload = (): string => "Guarda una copia en el navegador para volver a usarla después de recargar.";

export const SHARED__model_import_save_in_browser = (): string => "Guardar en el navegador";

export const SHARED__model_import_temporary_until_reload = (): string => "Usa los archivos sin guardar una copia. Disponibles hasta recargar o cerrar esta página.";

export const SHARED__model_import_unavailable = (): string => 'Unavailable';

export const SHARED__model_import_use_temporarily = (): string => "Usar temporalmente";

export const SHARED__mount = (): string => 'Montaje';

export const SHARED__no_models_found_at_this_endpoint = (): string => 'No se encontraron modelos en este endpoint.';

export const SHARED__portable_html_edition = (): string => "Versión HTML portátil";

export const SHARED__run_in_your_browser = (): string => "Ejecutar en el navegador";

export const SHARED__unsupported_experimental_endpoint = (): string => 'Endpoint experimental no compatible';

export const SHARED__use_model_in_this_chat = (): string => "Use in this chat";

export const SHARED__uses_a_language_model_provided_and_managed_by_the_browser = (): string => 'Usa un modelo de lenguaje proporcionado y gestionado por el navegador.';

export const SHARED__visibility = (): string => 'Visibilidad';

export const SHARED__writable_tmp_is_available_with_opfs_storage = (): string => 'El almacenamiento OPFS ofrece un /tmp con escritura.';

export const AboutPortableEditionHelp__how_to_use_the_portable_html_edition = (): string => 'Cómo usar la edición HTML portátil';

export const AboutTab__about_naidan = (): string => 'Acerca de Naidan';

export const AboutTab__built_with_open_source_software = (): string => 'Naidan está creado con software de código abierto increíble. Agradecemos a la comunidad sus contribuciones.';

export const AboutTab__documentation = (): string => 'Documentación';

export const AboutTab__download_zip = (): string => 'Descargar ZIP';

export const AboutTab__github_repository = (): string => 'Repositorio de GitHub';

export const AboutTab__learn_how_to_use_naidan = (): string => 'Aprende a usar Naidan.';

export const AboutTab__loading_licenses = (): string => 'Cargando licencias...';

export const AboutTab__open_source_licenses = (): string => 'Licencias de código abierto';

export const AboutTab__privacy_focused_local_lm_interface = (): string => 'Una interfaz de LLM centrada en la privacidad para uso local, diseñada para ejecutarse directamente desde un directorio portátil.';

export const AboutTab__unknown_package = (): string => 'Paquete desconocido';

export const AboutTab__version = ({ version }: { version: string }): string => (
  `Versión ${version}`
);

export const AboutTab__view_license_text = (): string => 'Ver texto de la licencia';

export const AboutTab__view_source_code = (): string => 'Ver código fuente';

export const AppCommandRuntime__could_not_create_chat = (): string => "No se pudo crear el chat.";

export const AppCommandRuntime__retry = (): string => "Reintentar";

export const AppEntrySurface__could_not_open_local_model = (): string => "No se pudo abrir este modelo local. Revisa los archivos GGUF seleccionados e inténtalo de nuevo.";

export const AppEntrySurface__drop_gguf_files_or_model_folders = (): string => "Suelta archivos GGUF o carpetas de modelos";

export const AppSidebar__back_to_chats = (): string => "Volver a los chats";

export const AppSidebar__could_not_load_sidebar = (): string => "No se pudo cargar la barra lateral.";

export const AppSidebar__model_preview = (): string => "Vista previa del modelo";

export const AppSidebar__preparing_sidebar = (): string => "Preparando…";

export const AppSidebar__retry = (): string => "Reintentar";

export const AssistantProcessSequence__and_more = ({ count }: { count: number }): string => `y ${count} más`;

export const AssistantProcessSequence__less = (): string => 'Menos';

export const AssistantProcessSequence__process_details = (): string => 'Detalles del proceso';

export const AssistantProcessSequence__show = (): string => 'Mostrar';

export const AssistantProcessSequence__thinking_steps = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'paso de razonamiento' : 'pasos de razonamiento'}`;

export const AssistantProcessSequence__tool_executions = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'ejecución de herramienta' : 'ejecuciones de herramienta'}`;

export const AssistantProcessSequence__used_tools = ({ toolNames }: { toolNames: string }): string => `Usó ${toolNames}`;

export const AssistantWaitingIndicator__waiting_for_response = (): string => 'Esperando respuesta...';

export const AudioTranscriptionModelSelector__compatibility_unconfirmed = (): string => "Compatibilidad sin confirmar";

export const AudioTranscriptionModelSelector__could_not_get_quantizations = (): string => "No se pudieron obtener las cuantizaciones.";

export const AudioTranscriptionModelSelector__for_transcription = (): string => "Para transcripción";

export const AudioTranscriptionModelSelector__model_groups = (): string => "Grupos de modelos";

export const AudioTranscriptionModelSelector__models_to_download = (): string => "Modelos para descargar";

export const AudioTranscriptionModelSelector__more_matching_models = ({ count }: { count: number }): string => `Otros modelos guardados (${count})`;

export const AudioTranscriptionModelSelector__no_gguf_choices = (): string => "No hay archivos GGUF que se puedan seleccionar.";

export const AudioTranscriptionModelSelector__no_saved_models = (): string => "No hay modelos guardados";

export const AudioTranscriptionModelSelector__other_saved_models = (): string => "Otros modelos guardados";

export const AudioTranscriptionModelSelector__supports_transcription = (): string => "Compatibles con transcripción";

export const AudioTranscriptionModelSources__checking_repository = (): string => "Comprobando el repositorio…";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__choose_a_file = (): string => "Choose a file";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__could_not_check_repository = (): string => "Could not check the repository. Try again.";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__could_not_prepare_model = (): string => "Could not prepare the model. Choose a complete speech recognition GGUF or try again.";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__model_file = (): string => "Model file";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__no_single_file_models = (): string => "No complete single-file GGUF models were found in this repository.";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__preparing_model = (): string => "Preparing model…";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__select_model = (): string => "Select model";

// TODO: Translate this message into Spanish.
export const AudioTranscriptionSidebar__transcribe_a_file = (): string => 'Transcribe a file';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionSidebar__voice_input = (): string => 'Voice input';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__about_automatic_copy = (): string => 'About automatic copy';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__audio_language = (): string => 'Audio language';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__audio_source = (): string => 'Audio source';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__automatic_copy = (): string => 'Automatic copy';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__automatic_detection = (): string => 'Automatic detection';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__automatically_copy_recognized_text = (): string => 'Automatically copies recognized text to the clipboard so you can paste it into other apps. Your browser or the focused window may limit automatic copying.';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__cancel = (): string => "Cancel";

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__change_file = (): string => 'Change file';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__characters = ({ count }: { count: number }): string => `${count.toLocaleString('en')} ${count === 1 ? 'character' : 'characters'}`;

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__choose_audio_or_video_file = (): string => 'Choose an audio or video file';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__choose_file = (): string => 'Choose a file';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__clear_text = (): string => "Clear text";

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__copied = (): string => 'Copied';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__copy = (): string => 'Copy';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__could_not_auto_copy = (): string => "Could not copy automatically. You can use the Copy button.";

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__could_not_copy_select_the_text = (): string => 'Could not copy the text. Select it and copy it manually.';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__could_not_open_floating_window = (): string => "Could not open the floating window.";

export const AudioTranscriptionWorkspace__could_not_save_the_transcript = (): string => 'No se pudo guardar la transcripción.';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__drop_audio_or_video_file = (): string => 'Drop an audio or video file';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__edit_transcribed_text = (): string => 'Edit transcribed text';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__end_voice_input = (): string => 'End voice input';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__english = (): string => 'English';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__file = (): string => 'File';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__finishing_input = (): string => "Processing input…";

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__floating_window_unavailable = (): string => "The floating window is unavailable in this browser.";

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__full_transcription_copied = ({ count }: { count: number }): string => `${count.toLocaleString('en')} ${count === 1 ? 'character' : 'characters'} copied in full`;

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__full_transcription_not_copied = ({ count }: { count: number }): string => `${count.toLocaleString('en')} ${count === 1 ? 'character' : 'characters'} · full text not copied`;

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__input_stopped_backpressure = (): string => "Voice input stopped because there was too much audio waiting to be processed.";

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__input_stopped_text_limit = (): string => "Voice input stopped because the text limit was reached.";

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__japanese = (): string => 'Japanese';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__load_local_model_automatically = (): string => "Load the saved model automatically";

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__microphone = (): string => 'Microphone';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__microphone_input_active = (): string => "Microphone active";

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__microphone_segment_max_seconds = (): string => "Max. microphone segment (seconds)";

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__open_floating_window = (): string => "Open floating window";

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__or = (): string => 'or';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__partial_transcription = (): string => "Transcription in progress";

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__pause = (): string => 'Pause';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__pause_voice_input = (): string => 'Pause voice input';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__preparing_model = (): string => "Preparing model…";

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__remove_file = (): string => 'Remove file';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__resume = (): string => 'Resume';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__resume_voice_input = (): string => 'Resume voice input';

export const AudioTranscriptionWorkspace__save_as_text_file = (): string => 'Guardar como archivo de texto';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__start_voice_input = (): string => 'Start voice input';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__tap_to_resume_auto_copy = (): string => "Click or tap to retry auto-copy.";

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__text = (): string => 'Text';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__transcribe = (): string => 'Transcribe';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__transcribed_text = (): string => 'Transcribed text';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__transcription_result = (): string => 'Transcription result';

// TODO: Translate this message into Spanish.
export const AudioTranscriptionWorkspace__use_audio_from_video = (): string => 'Use audio from the video';

export const BrowserConnectionSelection__api_key = (): string => 'Clave de API';

export const BrowserConnectionSelection__api_url = (): string => 'URL de la API';

export const BrowserConnectionSelection__available_in_this_browser = (): string => 'Disponible en este navegador';

export const BrowserConnectionSelection__browser_managed_models = (): string => 'Modelos administrados por el navegador';

export const BrowserConnectionSelection__browser_provided_model = (): string => 'Modelo proporcionado por el navegador';

export const BrowserConnectionSelection__checking_browser_model = (): string => 'Comprobando la disponibilidad en este navegador';

export const BrowserConnectionSelection__choose_model = (): string => 'Elegir un modelo';

export const BrowserConnectionSelection__configure_api_key = (): string => 'Configurar clave de API';

export const BrowserConnectionSelection__configured = (): string => 'Configurada';

export const BrowserConnectionSelection__connect_to_ai_outside_the_browser_or_browser_provided_models = (): string => "Conecta con IA fuera de tu navegador web o con modelos proporcionados por el navegador.";

export const BrowserConnectionSelection__connection = (): string => 'Conexión';

export const BrowserConnectionSelection__could_not_check_browser_model = (): string => 'No se pudo comprobar el modelo del navegador. Inténtalo de nuevo.';

export const BrowserConnectionSelection__could_not_fetch_models = (): string => 'No se pudo obtener la lista de modelos. Comprueba la URL y la autenticación e inténtalo de nuevo.';

export const BrowserConnectionSelection__could_not_prepare_browser_model = (): string => 'No se pudo preparar el modelo del navegador. Inténtalo de nuevo.';

export const BrowserConnectionSelection__could_not_save_connection = (): string => 'No se pudo guardar la conexión. Se conservan los datos introducidos. Inténtalo de nuevo.';

export const BrowserConnectionSelection__enter_api_key = (): string => 'Introduce una clave de API';

export const BrowserConnectionSelection__fetch_models = (): string => 'Obtener lista de modelos';

export const BrowserConnectionSelection__first_preparation_required = (): string => 'Es necesario preparar el modelo la primera vez';

export const BrowserConnectionSelection__header_name_example = (): string => 'Authorization, X-API-Key, etc.';

export const BrowserConnectionSelection__hide_api_key = (): string => 'Ocultar clave de API';

export const BrowserConnectionSelection__http_headers_optional = (): string => 'Cabeceras HTTP (opcional)';

export const BrowserConnectionSelection__invalid_api_url = (): string => 'Introduce una URL HTTP o HTTPS válida.';

export const BrowserConnectionSelection__localhost_models_are_fetched_automatically = (): string => 'Las listas de modelos solo se obtienen automáticamente para URL de localhost.';

export const BrowserConnectionSelection__model = (): string => 'Modelo';

export const BrowserConnectionSelection__model_selection = (): string => 'Selección de modelo';

export const BrowserConnectionSelection__model_type_depends_on_browser = (): string => 'El modelo y su preparación dependen del navegador.';

export const BrowserConnectionSelection__models_on_your_device_or_server = (): string => 'Modelos que se ejecutan en un dispositivo o servidor';

export const BrowserConnectionSelection__no_models_returned = (): string => 'No se encontraron modelos. Comprueba la conexión e inténtalo de nuevo.';

export const BrowserConnectionSelection__ollama_url = (): string => 'URL de Ollama';

export const BrowserConnectionSelection__openai_and_other_api_services = (): string => 'OpenAI y otros servicios de API';

export const BrowserConnectionSelection__openai_compatible_api = (): string => 'API compatible con OpenAI';

export const BrowserConnectionSelection__optional = (): string => '(opcional)';

export const BrowserConnectionSelection__retry_check = (): string => 'Volver a comprobar';

export const BrowserConnectionSelection__run_on_your_device = (): string => 'Ejecutar en tu dispositivo';

export const BrowserConnectionSelection__show_api_key = (): string => 'Mostrar clave de API';

export const BrowserConnectionSelection__unavailable_in_this_environment = (): string => 'No disponible en este entorno';

export const BrowserConnectionSelection__use_browser_managed_model = (): string => 'Usa en este dispositivo un modelo proporcionado y administrado por el navegador.';

export const BrowserConnectionSelection__use_openai_ollama_and_more = (): string => 'Usar OpenAI, Ollama y otros';

export const BrowserConnectionSelection__use_this_connection = (): string => 'Usar esta conexión';

export const BrowserInferenceWorkerSettings__could_not_save_inference_settings = (): string => 'No se ha podido guardar la configuración de inferencia.';

export const BrowserInferenceWorkerSettings__could_not_start_sharing_across_tabs = (): string => 'No se ha podido iniciar el uso compartido entre pestañas.';

export const BrowserInferenceWorkerSettings__currently_using_inference_mode = ({ engine, mode }: { engine: string, mode: string }): string => `${engine} está usando «${mode}».`;

export const BrowserInferenceWorkerSettings__dedicatedworker_and_sharedworker = (): string => '«Ejecutar en cada pestaña» usa DedicatedWorker. «Compartir entre pestañas» usa SharedWorker.';

export const BrowserInferenceWorkerSettings__default_model_limit = ({ count }: { count: number }): string => `Predeterminado (${count})`;

export const BrowserInferenceWorkerSettings__how_browser_inference_runs = (): string => 'Cómo se ejecuta la inferencia en el navegador';

export const BrowserInferenceWorkerSettings__how_to_use_llama_cpp_models = (): string => 'Cómo usar los modelos de llama.cpp';

export const BrowserInferenceWorkerSettings__inference_settings_differ_by_engine = (): string => 'El modo de ejecución varía según el motor.';

export const BrowserInferenceWorkerSettings__keep_loaded_models_or_use_them_together = (): string => 'Al alternar, puedes reutilizar los modelos cargados mientras haya memoria disponible, con una solicitud a la vez. Usar distintos modelos al mismo tiempo puede consumir más memoria.';

export const BrowserInferenceWorkerSettings__maximum_models_in_one_worker = (): string => "Límite de modelos por worker";

export const BrowserInferenceWorkerSettings__model_limit_applies_when_models_use_one_worker = (): string => "Si un worker necesita espacio para un modelo nuevo, libera el modelo cuyo último uso es el más antiguo.";

export const BrowserInferenceWorkerSettings__no_model_limit = (): string => "Sin límite";

export const BrowserInferenceWorkerSettings__preset_applies_to_engines_that_can_share = (): string => 'El ajuste general solo se aplica a los motores que pueden compartir modelos entre pestañas.';

export const BrowserInferenceWorkerSettings__reuse_loaded_models_across_tabs = (): string => 'Al compartir, las pestañas de la misma versión de Naidan reutilizan los modelos cargados para reducir el uso de memoria. Los cambios se aplican al terminar las tareas en curso.';

export const BrowserInferenceWorkerSettings__run_in_each_tab = (): string => 'Ejecutar en cada pestaña';

export const BrowserInferenceWorkerSettings__share_across_tabs = (): string => 'Compartir entre pestañas';

export const BrowserInferenceWorkerSettings__switch_between_models = (): string => 'Alternar entre modelos';

export const BrowserInferenceWorkerSettings__tab_sharing_unavailable = (): string => 'No se puede compartir entre pestañas en este entorno.';

export const BrowserInferenceWorkerSettings__tab_sharing_unavailable_in_standalone = (): string => 'No se puede compartir entre pestañas en la versión independiente.';
