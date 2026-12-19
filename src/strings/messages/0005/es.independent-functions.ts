export const DeveloperCspDiagnostics__none = (): string => 'None';

export const DeveloperCspDiagnostics__observed_headers = (): string => 'HTTP headers from this host';

export const DeveloperCspDiagnostics__only_for_development_never_for_security = (): string => 'Only for testing Naidan during development. This does not improve security and must never be used for security purposes.';

export const DeveloperCspDiagnostics__only_meta_added_through_naidan_is_listed = (): string => 'This records meta CSP actually added to the page through the Naidan API. Meta added manually in developer tools is outside its scope.';

export const DeveloperCspDiagnostics__only_part_of_the_policy_was_added = (): string => 'Only part of the policy was added. Reload before trying again.';

export const DeveloperCspDiagnostics__original_value_length = (): string => 'Original value length:';

export const DeveloperCspDiagnostics__parse_result = (): string => 'Parse result';

export const DeveloperCspDiagnostics__policy_could_not_be_observed = (): string => 'The policy could not be observed. Ordinary UI hints are omitted.';

export const DeveloperCspDiagnostics__policy_has_not_been_fetched = (): string => 'The policy has not been fetched.';

export const DeveloperCspDiagnostics__privacy_fetch_additions_confirmed = (): string => 'Additions confirmed';

export const DeveloperCspDiagnostics__privacy_fetch_confirmation_pending = (): string => 'Awaiting confirmation';

export const DeveloperCspDiagnostics__privacy_fetch_confirmation_pending_description = (): string => 'The addition result is not yet confirmed. Sending the policies alone does not confirm their addition.';

export const DeveloperCspDiagnostics__privacy_fetch_confirmation_unavailable = (): string => 'Confirmation unavailable';

export const DeveloperCspDiagnostics__privacy_fetch_confirmation_unavailable_description = (): string => 'Only the prefix shown here is confirmed. The state of later additions could not be confirmed.';

export const DeveloperCspDiagnostics__privacy_fetch_confirmed_meta_prefix = ({ confirmed, requested }: { confirmed: number, requested: number }): string => `Confirmed meta prefix: ${confirmed} of ${requested}.`;

export const DeveloperCspDiagnostics__privacy_fetch_meta_application = (): string => 'Meta additions to privacy-fetch';

export const DeveloperCspDiagnostics__privacy_fetch_meta_confirmation_limits = (): string => 'This confirms meta additions only. It does not reproduce restrictions before initial document loading, separate Workers, or directives unsupported in meta.';

export const DeveloperCspDiagnostics__privacy_fetch_not_ready = (): string => 'Not ready';

export const DeveloperCspDiagnostics__privacy_fetch_not_ready_description = (): string => 'The document has not been created or is still preparing. Changing this setting does not create it.';

export const DeveloperCspDiagnostics__report_only_does_not_block = (): string => 'Report-only policies do not block connections.';

export const DeveloperCspDiagnostics__save_and_add_meta_csp = (): string => 'Save and add meta CSP';

export const DeveloperCspDiagnostics__saved_development_meta_csp_value = (): string => 'Saved development meta CSP';

export const DeveloperCspDiagnostics__saved_meta_csp_display_is_truncated = (): string => 'The saved value is long; only the first 65,536 characters are shown.';

export const DeveloperCspDiagnostics__saved_meta_is_added_now_and_on_future_loads = (): string => 'Saving adds meta CSP to this page and applies the latest saved value on future page loads.';

export const DeveloperCspDiagnostics__saving_meta_csp = (): string => 'Saving…';

export const DeveloperCspDiagnostics__setting_saved = (): string => 'Setting saved.';

export const DeveloperOpenStateLinks__choose_data_to_omit = (): string => 'Elige qué datos deben omitirse de la URL generada.';

export const DeveloperOpenStateLinks__copied_url_for_host = ({ host }: { host: string }): string => (
  `URL de ${host} copiada`
);

export const DeveloperOpenStateLinks__copy_url_for_host = ({ host }: { host: string }): string => (
  `Copiar URL para ${host}`
);

export const DeveloperOpenStateLinks__curated = (): string => 'Seleccionado';

export const DeveloperOpenStateLinks__develop_branch = (): string => 'rama develop';

export const DeveloperOpenStateLinks__exclude_attachments = (): string => 'Excluir archivos adjuntos';

export const DeveloperOpenStateLinks__exclude_chat_history = (): string => 'Excluir historial de chats';

export const DeveloperOpenStateLinks__exclude_chats = (): string => 'Excluir chats';

export const DeveloperOpenStateLinks__excluded_data = (): string => 'Datos excluidos';

export const DeveloperOpenStateLinks__failed_to_copy_state_url = ({ errorMessage }: { errorMessage: string }): string => (
  `No se pudo copiar la URL del estado actual: ${errorMessage}`
);

export const DeveloperOpenStateLinks__failed_to_open_state_url = ({ errorMessage }: { errorMessage: string }): string => (
  `No se pudo abrir la URL del estado actual: ${errorMessage}`
);

export const DeveloperOpenStateLinks__local_only = (): string => 'Solo local';

export const DeveloperOpenStateLinks__open_current_state = (): string => 'Abrir estado actual';

export const DeveloperOpenStateLinks__open_host = ({ host }: { host: string }): string => (
  `Abrir ${host}`
);

export const DeveloperOpenStateLinks__open_state_description = (): string => 'Abre este estado de almacenamiento en otro despliegue usando el mismo formato de importación por URL que Compartir mediante URL.';

export const DeveloperOpenStateLinks__production = (): string => 'Producción';

export const DeveloperOpenStateLinks__standard = (): string => 'Estándar';

export const DeveloperOpenStateLinks__state_contents = (): string => 'Contenido del estado';

export const DeveloperTab__clear_all = (): string => 'Borrar todo';

export const DeveloperTab__clear_all_cache_storage = (): string => 'Borrar todo el almacenamiento en caché';

export const DeveloperTab__clear_cache_storage_warning = (): string => '¿Seguro que quieres eliminar todas las entradas de la API Cache Storage del navegador? Esto hará que la aplicación vuelva a descargar todos los recursos la próxima vez que se recargue.';

export const DeveloperTab__confirm_data_reset = (): string => 'Confirmar restablecimiento de datos';

export const DeveloperTab__could_not_save_offline_files = (): string => "No se pudieron guardar los archivos para usar sin conexión. Actualiza la aplicación o inténtalo de nuevo cuando tengas conexión.";

export const DeveloperTab__create_long_sample_chat = (): string => 'Crear chat de ejemplo largo';

export const DeveloperTab__create_sample_chat = (): string => 'Crear chat de ejemplo';

export const DeveloperTab__danger_zone = (): string => 'Zona de peligro';

export const DeveloperTab__debug_and_testing = (): string => 'Depuración y pruebas';

export const DeveloperTab__deletes_cache_storage_entries = (): string => 'Elimina todas las entradas de la API Cache Storage del navegador';

export const DeveloperTab__developer_tools = (): string => 'Herramientas de desarrollo';

export const DeveloperTab__execute_reset = (): string => 'Ejecutar restablecimiento';

export const DeveloperTab__experimental_features = (): string => 'Funciones experimentales';

export const DeveloperTab__offline_files_saved = (): string => "Archivos para usar sin conexión guardados";

export const DeveloperTab__perform_window_reload = (): string => 'Realizar una recarga simple de la ventana';

export const DeveloperTab__reload_application = (): string => 'Recargar aplicación';

export const DeveloperTab__reset = (): string => 'Restablecer';

export const DeveloperTab__reset_all_app_data_warning = (): string => '¿Seguro que quieres restablecer todos los datos de la aplicación? Esto eliminará todos los chats, grupos de chats y configuraciones de la ubicación de almacenamiento actual.';

export const DeveloperTab__reset_all_application_data = (): string => 'Restablecer todos los datos de la aplicación';

export const DeveloperTab__reset_data_provider_warning = ({ storageType }: { storageType: string }): string => (
  `Esta acción no se puede deshacer. Eliminará permanentemente todo el historial de chats, los grupos de chats y la configuración almacenados en el proveedor ${storageType}.`
);

export const DeveloperTab__sample_conversations_description = (): string => 'Añade conversaciones de ejemplo para comprobar el renderizado y probar la navegación en hilos largos.';

export const DeveloperTab__save_remaining_app_files_for_offline_use = (): string => "Guardar los archivos restantes de la aplicación para usarlos sin conexión";

export const DeveloperTab__saving_offline_files = (): string => "Guardando archivos para usar sin conexión…";

export const DeveloperTab__simulate_pwa_update = (): string => 'Simular actualización de PWA';

export const DeveloperTab__toggle_update_notification = (): string => 'Alternar la notificación de actualización para pruebas';

export const DeveloperToolsPanel__audio_response_investigation = (): string => "Investigación de respuestas de audio";

export const DeveloperToolsPanel__check_the_standalone_runtime = (): string => "Comprueba el funcionamiento de la versión independiente.";

export const DeveloperToolsPanel__check_transformers_model_compatibility = (): string => "Examina la compatibilidad sin descargar los modelos completos.";

export const DeveloperToolsPanel__compare_audio_responses = (): string => "Compara las respuestas generadas a partir del mismo audio.";

export const DeveloperToolsPanel__developer_settings = (): string => "Configuración para desarrolladores";

export const DeveloperToolsPanel__hosted_version_only = (): string => "Solo disponible en la versión alojada.";

export const DeveloperToolsPanel__image_generation_investigation = (): string => "Investigación de generación de imágenes";

export const DeveloperToolsPanel__investigations = (): string => "Investigaciones";

export const DeveloperToolsPanel__llama_cpp_inference_diagnostics = (): string => "Diagnóstico de inferencia de llama.cpp";

export const DeveloperToolsPanel__measure_audio_transcription = (): string => "Examina los resultados del reconocimiento y los tiempos de procesamiento de archivos de audio o grabaciones.";

export const DeveloperToolsPanel__measure_image_generation = (): string => "Examina la velocidad de generación y el estado de ejecución.";

export const DeveloperToolsPanel__measure_saved_lm_models = (): string => "Mide el rendimiento y examina la ejecución de los modelos guardados.";

export const DeveloperToolsPanel__open_advanced_settings = (): string => "Abre la configuración avanzada y las funciones para desarrolladores.";

export const DeveloperToolsPanel__settings = (): string => "Configuración";

export const DeveloperToolsPanel__standalone_verification = (): string => "Verificación de la versión independiente";

export const DeveloperToolsPanel__standalone_version_only = (): string => "Solo disponible en la versión independiente.";

export const DeveloperToolsPanel__transcription_investigation = (): string => "Investigación de transcripción";

export const DeveloperToolsPanel__transformers_model_support_investigation = (): string => "Investigación de compatibilidad de modelos de Transformers.js";

export const DevelopmentMetaCspRecovery__clear_saved_meta_csp_setting = (): string => 'Clear saved setting';

export const DevelopmentMetaCspRecovery__clearing_saved_meta_csp = (): string => 'Clearing…';

export const DevelopmentMetaCspRecovery__close_notice = (): string => 'Cerrar aviso';

export const DevelopmentMetaCspRecovery__could_not_clear_saved_setting = (): string => 'The saved setting could not be cleared. Try again.';

export const DevelopmentMetaCspRecovery__development_meta_csp = (): string => 'Development CSP';

export const DevelopmentMetaCspRecovery__development_only_never_for_security = (): string => 'Not for security use';

export const DevelopmentMetaCspRecovery__setting_cleared_current_meta_remains = (): string => 'Setting cleared; meta on this page remains active.';

export const DevelopmentMetaCspRecovery__storage_changed_try_again = (): string => 'The storage changed. Try again.';

export const EditorV4__close_find = (): string => 'Cerrar búsqueda';

export const EditorV4__document_counts = ({ lines, characters, words }: { lines: number, characters: number, words: number }): string => (
  `Líneas ${lines} · Caracteres ${characters} · Palabras ${words}`
);

export const EditorV4__document_statistics = (): string => 'Estadísticas del documento';

export const EditorV4__editor_options = (): string => 'Opciones del editor';

export const EditorV4__emacs_key_bindings = (): string => 'Atajos de Emacs';

export const EditorV4__find_in_document = (): string => 'Buscar en el documento';

export const EditorV4__find_match_position = ({ index, count }: { index: number, count: number }): string => (
  `${index} de ${count}`
);

export const EditorV4__find_next = (): string => 'Coincidencia siguiente';

export const EditorV4__find_previous = (): string => 'Coincidencia anterior';

export const EditorV4__invalid_regular_expression = (): string => 'Expresión regular no válida';

export const EditorV4__line_and_column = ({ line, column }: { line: number, column: number }): string => (
  `Lín. ${line}, col. ${column}`
);

export const EditorV4__line_numbers = (): string => 'Números de línea';

export const EditorV4__match_case = (): string => 'Distinguir mayúsculas y minúsculas';

export const EditorV4__redo = (): string => 'Rehacer';

export const EditorV4__replace_all = (): string => 'Reemplazar todo';

export const EditorV4__replace_current = (): string => 'Reemplazar la coincidencia actual';

export const EditorV4__replace_with = (): string => 'Reemplazar por';

export const EditorV4__replacement_too_large = (): string => 'Hay demasiados caracteres para reemplazar en una operación';

export const EditorV4__search_timed_out = (): string => 'Se agotó el tiempo de búsqueda';

export const EditorV4__search_unavailable = (): string => 'La búsqueda no está disponible';

export const EditorV4__select_all_occurrences = (): string => 'Seleccionar todas las coincidencias';

export const EditorV4__select_next_occurrence = (): string => 'Añadir la siguiente coincidencia a la selección';

export const EditorV4__selected_characters = ({ count }: { count: number }): string => (
  `${count} en la selección`
);

export const EditorV4__text_editor = (): string => 'Editor de texto';

export const EditorV4__toggle_replace_field = (): string => 'Mostrar u ocultar el campo de reemplazo';

export const EditorV4__undo = (): string => 'Deshacer';

export const EditorV4__use_regular_expression = (): string => 'Usar expresión regular';

export const EditorV4__word_wrap = (): string => 'Ajuste de línea';

export const EndpointPresetButtons__connection_presets = (): string => 'Ajustes de conexión';

export const EngineResourcesPanel__about_memory_sampling = (): string => 'Sobre la medición de memoria';

export const EngineResourcesPanel__by_engine = (): string => 'Por motor';

export const EngineResourcesPanel__compute_buffers = (): string => 'Búferes de cálculo';

export const EngineResourcesPanel__could_not_release_engine = (): string => "No se han podido liberar los recursos del motor.";

export const EngineResourcesPanel__could_not_release_model = (): string => 'No se ha podido liberar este modelo.';

export const EngineResourcesPanel__could_not_stop_engine_yet = (): string => "El motor aún no se ha podido detener. Inténtalo otra vez.";

export const EngineResourcesPanel__dedicated_worker = (): string => "Worker dedicado";

export const EngineResourcesPanel__engine_wide_webgpu_buffers = (): string => 'Búferes WebGPU comunes del motor';

export const EngineResourcesPanel__image_model = (): string => 'Modelo de generación de imágenes';

export const EngineResourcesPanel__inference_running = (): string => "Inferencia en curso";

export const EngineResourcesPanel__inference_state = (): string => 'Estado de inferencia';

export const EngineResourcesPanel__kv_cache = (): string => 'Caché KV';

export const EngineResourcesPanel__kv_cache_within_state = (): string => 'Caché KV incluido en el estado';

export const EngineResourcesPanel__loaded_models = ({ count }: { count: number }): string => `Modelos cargados: ${count}`;

export const EngineResourcesPanel__loading_model = (): string => 'Cargando';

export const EngineResourcesPanel__memory_data_unavailable = (): string => 'Datos de memoria no disponibles';

export const EngineResourcesPanel__memory_details = (): string => 'Detalles de memoria';

export const EngineResourcesPanel__memory_not_measured = (): string => 'Sin medir';

export const EngineResourcesPanel__memory_sample_note = (): string => "Consulta los recursos conectados a esta pestaña. La memoria solo se mide en reposo. Los búferes del gestor de modelos de imagen corresponden a la última medición manual del mismo modelo.";

export const EngineResourcesPanel__model_list_unavailable = (): string => 'Lista de modelos no disponible';

export const EngineResourcesPanel__model_manager_device_buffers = (): string => 'Búferes de dispositivo del gestor de modelos';

export const EngineResourcesPanel__model_projector = (): string => 'Proyector del modelo';

export const EngineResourcesPanel__model_webgpu_buffers = (): string => 'Búferes WebGPU de los modelos';

export const EngineResourcesPanel__model_weights = (): string => 'Pesos del modelo';

export const EngineResourcesPanel__no_loaded_models = (): string => 'No hay modelos cargados';

export const EngineResourcesPanel__nothing_loaded = (): string => "Sin cargar";

export const EngineResourcesPanel__other_loaded_models = ({ count }: { count: number }): string => `Otros modelos cargados: ${count}`;

export const EngineResourcesPanel__partial_memory_capacity = ({ capacity }: { capacity: string }): string => `${capacity} (medición parcial)`;

export const EngineResourcesPanel__processing = (): string => "En procesamiento";

export const EngineResourcesPanel__refresh_information = (): string => 'Actualizar información';

export const EngineResourcesPanel__release = (): string => "Liberar";

export const EngineResourcesPanel__release_all = (): string => "Liberar todo";

export const EngineResourcesPanel__releasing = (): string => "Liberando…";

export const EngineResourcesPanel__resources_loaded = (): string => "Recursos cargados";

export const EngineResourcesPanel__shared_and_dedicated_workers = (): string => "Workers compartidos y dedicados";

export const EngineResourcesPanel__shared_worker = (): string => "Worker compartido";

export const EngineResourcesPanel__speech_recognition_model = (): string => 'Modelo de reconocimiento de voz';

export const EngineResourcesPanel__stop_and_release = (): string => "Detener y liberar";

export const EngineResourcesPanel__stop_and_release_all = (): string => "Detener y liberar todo";

export const EngineResourcesPanel__stop_inference_and_release = (): string => "Detener la inferencia y liberar";

export const EngineResourcesPanel__stop_inference_and_release_all = (): string => "Detener la inferencia y liberar todo";

export const EngineResourcesPanel__unavailable = (): string => "No disponible";

export const EngineResourcesPanel__voice_conversation_model = (): string => 'Modelo de conversación por voz';

export const EngineResourcesPanel__wasm_bar_scale = ({ capacity }: { capacity: string }): string => `Escala de Wasm: 0–${capacity}`;

export const EngineResourcesPanel__wasm_linear_memory = (): string => "Memoria lineal de Wasm";

export const EngineResourcesPanel__webgpu_buffer_capacity_note = (): string => 'Los valores de WebGPU indican la capacidad de los búferes medidos. La cantidad de memoria física liberada puede variar.';

export const EngineResourcesPanel__webgpu_buffers_to_release = ({ capacity }: { capacity: string }): string => `Búferes WebGPU que se liberarán · ${capacity}`;

export const EngineResourcesPanel__webgpu_measurement_unsupported = (): string => 'La medición de WebGPU no es compatible';

export const EngineResourcesPanel__webgpu_not_in_use = (): string => 'WebGPU no está en uso';

export const ExperimentalFeatureRow__details = (): string => 'Detalles';

export const ExperimentalFeatureRow__details_for = ({ title }: { title: string }): string => `Detalles de ${title}`;

export const ExperimentalFeatureRow__disabled = (): string => 'Desactivado';

export const ExperimentalFeatureRow__enabled = (): string => 'Activado';

export const FeatureFlagsSettings__cancel = (): string => 'Cancelar';

export const FeatureFlagsSettings__disable_fake_lm = (): string => 'Desactivar modo de depuración de Fake LM';

export const FeatureFlagsSettings__disable_folders = (): string => 'Desactivar carpetas';

export const FeatureFlagsSettings__disable_move_chat_on_send = (): string => 'Desactivar «Mover chat al enviar»';

export const FeatureFlagsSettings__disable_shell = (): string => 'Desactivar Shell en el navegador';

export const FeatureFlagsSettings__disable_tool_config_persistence = (): string => 'Desactivar persistencia de la configuración de herramientas';

export const FeatureFlagsSettings__enable = (): string => 'Activar';

export const FeatureFlagsSettings__enable_experimental_feature = (): string => '¿Activar función experimental?';

export const FeatureFlagsSettings__enable_fake_lm = (): string => 'Activar modo de depuración de Fake LM';

export const FeatureFlagsSettings__enable_folders = (): string => 'Activar carpetas';

export const FeatureFlagsSettings__enable_move_chat_on_send = (): string => 'Activar «Mover chat al enviar»';

export const FeatureFlagsSettings__enable_shell = (): string => 'Activar Shell en el navegador';

export const FeatureFlagsSettings__enable_tool_config_persistence = (): string => 'Activar persistencia de la configuración de herramientas';

export const FeatureFlagsSettings__experimental_feature_warning = (): string => 'Esta función es experimental. Las futuras actualizaciones pueden incluir cambios incompatibles o eliminar la compatibilidad con los datos y comportamientos introducidos por esta opción.';

export const FeatureFlagsSettings__fake_lm_debug_mode = (): string => 'Modo de depuración de Fake LM';

export const FeatureFlagsSettings__features_may_change = (): string => 'Las funciones experimentales pueden cambiar o eliminarse en versiones futuras. Revisa los detalles antes de activarlas.';

export const FeatureFlagsSettings__folders = (): string => 'Carpetas';

export const FeatureFlagsSettings__folders_disabled_details = (): string => 'Desactivado para este perfil del navegador. Actívalo para restaurar la pestaña Carpetas y volver a acceder a las carpetas guardadas.';

export const FeatureFlagsSettings__folders_enabled_details = (): string => 'Activado de forma predeterminada para este perfil del navegador. Desactívalo para ocultar la pestaña Carpetas sin cambiar los datos de carpetas guardados.';

export const FeatureFlagsSettings__generation_speed = (): string => "Velocidad de generación";

export const FeatureFlagsSettings__hosted_build_only = (): string => 'Solo en la versión alojada. Las compilaciones independientes no incluyen Fake LM.';

export const FeatureFlagsSettings__move_chat_disabled_details = (): string => 'Desactivado de forma predeterminada. Actívalo si las listas largas de chats dificultan encontrar los chats activos.';

export const FeatureFlagsSettings__move_chat_enabled_details = (): string => 'Al enviar un mensaje, el chat se mueve a la parte superior de su grupo. Los chats de nivel superior se colocan justo debajo de los grupos de chats.';
