export const ConnectionTab__auto_title_generation = (): string => 'Generación automática de títulos';

export const ConnectionTab__browser_api_not_available = (): string => 'API del navegador no disponible';

export const ConnectionTab__check_connection = (): string => 'Comprobar conexión';

export const ConnectionTab__connected = (): string => 'Conectado';

export const ConnectionTab__connection = (): string => 'Conexión';

export const ConnectionTab__connection_check_for_localhost_only = (): string => 'La comprobación de conexión se realiza automáticamente solo para URL de localhost.';

export const ConnectionTab__conversation_connection = (): string => 'Conexión de la conversación';

export const ConnectionTab__conversation_model = (): string => 'Modelo de la conversación';

export const ConnectionTab__copy_setup_url = (): string => 'Copiar URL de configuración';

export const ConnectionTab__copy_url_with_current_settings = (): string => 'Copiar URL con la configuración actual';

export const ConnectionTab__create = (): string => 'Crear';

export const ConnectionTab__create_new_profile = (): string => 'Crear perfil nuevo';

export const ConnectionTab__custom_http_headers = (): string => 'Encabezados HTTP personalizados';

export const ConnectionTab__custom_parameters = (): string => 'Algunos valores definidos';

export const ConnectionTab__default = (): string => 'Predeterminado';

export const ConnectionTab__default_model = (): string => 'Modelo predeterminado';

export const ConnectionTab__endpoint_configuration = (): string => 'Configuración del endpoint';

export const ConnectionTab__endpoint_url = (): string => 'URL del endpoint';

export const ConnectionTab__failed_to_save_settings = ({ errorMessage }: { errorMessage: string }): string => (
  `No se pudo guardar la configuración. ${errorMessage}`
);

export const ConnectionTab__generation_parameters = (): string => 'Parámetros de generación';

export const ConnectionTab__give_configuration_a_name = (): string => 'Ponle un nombre a esta configuración:';

export const ConnectionTab__global_context_and_parameters = (): string => 'Contexto y parámetros globales';

export const ConnectionTab__global_system_prompt = (): string => 'Prompt del sistema global';

export const ConnectionTab__header_name_example = (): string => 'Nombre del encabezado (p. ej., X-API-Key)';

export const ConnectionTab__helpful_ai_assistant_placeholder = (): string => 'Eres un asistente de IA útil...';

export const ConnectionTab__load_saved_profile = (): string => 'Cargar desde perfiles guardados...';

export const ConnectionTab__model_management = (): string => 'Gestionar modelos';

export const ConnectionTab__model_selection = (): string => 'Selección de modelo';

export const ConnectionTab__no_custom_headers = (): string => 'No hay encabezados personalizados configurados.';

export const ConnectionTab__none = (): string => 'Ninguno';

export const ConnectionTab__off = (): string => 'Desactivado';

export const ConnectionTab__ollama = (): string => 'Ollama';

export const ConnectionTab__openai_compatible = (): string => 'Compatible con OpenAI';

export const ConnectionTab__profile_created = ({ profileName }: { profileName: string }): string => (
  `Perfil "${profileName}" creado`
);

export const ConnectionTab__provider_defaults = (): string => 'Valores predeterminados del proveedor';

export const ConnectionTab__quick_profile_switcher = (): string => 'Selector rápido de perfil';

export const ConnectionTab__regular_conversation = (): string => 'Conversación';

export const ConnectionTab__runs_in_this_browser = (): string => 'Se ejecuta en este navegador';

export const ConnectionTab__same_as_conversation = (): string => 'Igual que la conversación';

export const ConnectionTab__save_as_new_profile = (): string => 'Guardar como perfil nuevo';

export const ConnectionTab__save_changes = (): string => 'Guardar cambios';

export const ConnectionTab__save_failed = (): string => 'Error al guardar';

export const ConnectionTab__settings_saved = (): string => 'Configuración guardada';

export const ConnectionTab__setup_url_copied = (): string => 'URL de configuración copiada al portapapeles';

export const ConnectionTab__title_endpoint = (): string => 'Endpoint de generación de títulos';

export const ConnectionTab__title_generation_model = (): string => 'Modelo de generación de títulos';

export const ConnectionTab__title_reasoning = (): string => 'Razonamiento del título';

export const ConnectionTab__transformers_js_experimental = (): string => 'Transformers.js (Experimental)';

export const ConnectionTab__unavailable_in_standalone_due_to_worker_wasm_restrictions = (): string => '(No disponible en el modo independiente debido a restricciones de Worker/WASM)';

export const ConnectionTab__understand = (): string => 'Entendido';

export const ConnectionTab__url_copied = (): string => '¡URL copiada!';

export const ConnectionTab__use_current_chat_endpoint = (): string => 'Usar el endpoint del chat actual';

export const ConnectionTab__use_current_chat_model = (): string => 'Usar el modelo del chat actual (Predeterminado)';

export const ConnectionTab__use_current_chat_reasoning = (): string => 'Usar el razonamiento del chat actual';

export const ConnectionTab__used_for_new_conversations = (): string => 'Se usa en todas las conversaciones nuevas, salvo que se sobrescriba.';

export const ConnectionTab__uses_each_conversations_settings = (): string => 'Usa la configuración de cada conversación';

export const ConnectionTab__value = (): string => 'Valor';

export const ConnectionTab__view_profiles = (): string => 'Ver perfiles';

export const ContextCompactProgressStrip__abort_compact = (): string => 'Abortar compactación';

export const ContextCompactProgressStrip__hide_request = (): string => 'Ocultar solicitud';

export const ContextCompactProgressStrip__live_output = (): string => 'Salida en tiempo real';

export const ContextCompactProgressStrip__show_request = (): string => 'Mostrar solicitud';

export const ContextUsageDialog__at_the_start_of_the_last_measured_request = (): string => 'Al inicio de la última solicitud medida';

export const ContextUsageDialog__close = (): string => 'Cerrar';

export const ContextUsageDialog__context_usage = (): string => 'Uso del contexto';

export const ContextUsageDialog__image_input_tokens = (): string => 'Tokens de entrada de imágenes';

export const ContextUsageDialog__input_tokens = (): string => 'Tokens de entrada';

export const ContextUsageDialog__maximum_output_tokens = (): string => 'Máximo de tokens de salida';

export const ContextUsageDialog__measured_part_of_models_webgpu_kv_cache = (): string => 'Parte medida de la caché KV de WebGPU del modelo';

export const ContextUsageDialog__models_webgpu_kv_cache_capacity = (): string => 'Última capacidad medida de la caché KV de WebGPU del modelo';

export const ContextUsageDialog__no_usage_has_been_recorded_for_this_branch = (): string => 'Aún no se ha registrado el uso en esta rama.';

export const ContextUsageDialog__no_usage_was_recorded_for_this_interrupted_request = (): string => 'No se registró el uso de esta solicitud interrumpida.';

export const ContextUsageDialog__output_tokens = (): string => 'Tokens de salida';

export const ContextUsageDialog__remaining_context_capacity = (): string => 'Capacidad de contexto restante';

export const ContextUsageDialog__reused_input_tokens = (): string => 'Tokens de entrada reutilizados';

export const ContextUsageDialog__usage_is_unavailable_for_this_request = (): string => 'El uso de esta solicitud no está disponible.';

export const ContextUsageDialog__usage_updates_when_this_request_finishes = (): string => 'Los datos de uso se actualizan cuando termina esta solicitud.';

export const ContextUsageDialog__used_of_capacity_context_positions = ({ used, capacity }: { used: string; capacity: string }): string => `${used} / ${capacity} posiciones de contexto`;

export const ContextUsageDialog__used_of_capacity_tokens = ({ used, capacity }: { used: string; capacity: string }): string => `${used} / ${capacity} tokens`;

export const ConversationOutlineOverlay__ai = (): string => 'IA';

export const ConversationOutlineOverlay__close_conversation_outline = (): string => 'Cerrar esquema de la conversación';

export const ConversationOutlineOverlay__conversation_outline = (): string => 'Esquema de la conversación';

export const ConversationOutlineOverlay__empty_message = (): string => '(mensaje vacío)';

export const ConversationOutlineOverlay__peek = (): string => 'Vista previa';

export const ConversationOutlineOverlay__system = (): string => 'Sistema';

export const ConversationOutlineOverlay__tool = (): string => 'Herramienta';

export const ConversationOutlineOverlay__you = (): string => 'Tú';

export const CspDeploymentGuidance__based_on_the_public_editions_connection_policies = (): string => "This guidance is based on the public editions’ connection policies.";

export const CspDeploymentGuidance__choose_import_and_select_your_exported_file = (): string => "Choose Import and select your exported file.";

export const CspDeploymentGuidance__copied = (): string => "Copied";

export const CspDeploymentGuidance__copy_url = (): string => "Copy URL";

export const CspDeploymentGuidance__could_not_copy_url = (): string => "Could not copy the URL.";

export const CspDeploymentGuidance__could_not_create_url_use_storage_settings = (): string => "The URL could not be created. Use export and import in Storage settings instead.";

export const CspDeploymentGuidance__could_not_open_export_use_storage_settings = (): string => "Could not open export. You can also export from Storage settings.";

export const CspDeploymentGuidance__create_transfer_url = (): string => "Create transfer URL";

export const CspDeploymentGuidance__creating_transfer_url = (): string => "Creating URL…";

export const CspDeploymentGuidance__data_to_exclude = (): string => "Data to exclude";

export const CspDeploymentGuidance__each_site_keeps_its_own_data = (): string => "Each site keeps its own data.";

export const CspDeploymentGuidance__exclude_attachments = (): string => "Exclude attachments";

export const CspDeploymentGuidance__exclude_chat_history = (): string => "Exclude chat history";

export const CspDeploymentGuidance__exclude_chats = (): string => "Exclude chats";

export const CspDeploymentGuidance__export_data = (): string => "Export data";

export const CspDeploymentGuidance__how_to_ease_connection_restrictions = (): string => 'How to ease connection restrictions';

export const CspDeploymentGuidance__import_your_exported_file_on_the_other_site = (): string => "On the other site, import your exported file as follows:";

export const CspDeploymentGuidance__open_settings_storage_import_export = (): string => "Open Settings → Storage → Import / Export.";

export const CspDeploymentGuidance__open_with_selected_data = (): string => "Open with selected data";

export const CspDeploymentGuidance__opening_export = (): string => "Opening export…";

export const CspDeploymentGuidance__saved_development_csp_may_be_reapplied_after_restoring_settings = (): string => "If you saved a development CSP, it may be applied again when you restore settings on the other site.";

export const CspDeploymentGuidance__share_small_states_with_a_url = (): string => "For small amounts of data, you can also create a link in the same format as URL sharing. Create the link, then open it on the chosen site.";

export const CspDeploymentGuidance__take_your_data_with_you = (): string => "Take your data with you";

export const CspDeploymentGuidance__try_other_public_editions = (): string => 'Try connecting on these Naidan sites';

export const CspDeploymentGuidance__url_includes_selected_data_and_connection_settings = (): string => "The created URL includes the selected data and connection settings, which may include API keys. Choose what to exclude before creating it.";

export const CspDeploymentGuidance__use_a_transfer_url_for_small_data = (): string => "Use a transfer URL for small data";

export const CspMessageHint__a_response_may_not_be_generated = (): string => 'A response may not be generated';

export const CspMessageHint__a_title_may_not_be_generated = (): string => 'A title may not be generated';

export const CspMessageHint__an_image_may_not_be_generated = (): string => 'An image may not be generated';

export const CspMessageHint__communication_page = (): string => 'Communication page';

export const CspMessageHint__current_content_security_policy = (): string => 'Current Content Security Policy';

export const CspMessageHint__current_policy_does_not_identify_the_error_cause = (): string => 'This describes the current policy, not the cause of this error.';

export const CspMessageHint__downloads_may_fail = (): string => 'Downloads may fail';

export const CspMessageHint__each_policy_applies_separately = (): string => 'Each policy applies its own restrictions.';

export const CspMessageHint__hints_for_resolving_this_error = (): string => 'Hints for resolving this error';

export const CspMessageHint__local_servers_on_this_pc = (): string => 'Local servers running on this PC';

export const CspMessageHint__model_information_may_not_load = (): string => 'Model information may not load';

export const CspMessageHint__model_search_may_fail = (): string => 'Model search may fail';

export const CspMessageHint__no_destinations_are_allowed = (): string => 'No destinations are allowed';

export const CspMessageHint__no_destinations_are_listed = (): string => 'No destinations are listed';

export const CspMessageHint__quantization_options_may_not_load = (): string => 'Quantization options may not load';

export const CspMessageHint__running_models_may_not_be_checked = (): string => 'Running models may not be checked';

export const CspMessageHint__settings_and_actions_remain_unchanged = (): string => 'You can keep these settings and try the action.';

export const CspMessageHint__some_content_or_actions_may_be_restricted = (): string => 'Some content or actions may be restricted';

export const CspMessageHint__some_required_connections_or_loads_are_outside_the_allowed_range = (): string => 'Some connections or resource loads required by this feature are outside the allowed range.';

export const CspMessageHint__technical_details = (): string => 'Technical details';

export const CspMessageHint__the_conversation_may_not_be_summarized = (): string => 'The conversation may not be summarized';

export const CspMessageHint__the_following_destinations_are_allowed = (): string => 'The following destinations and resource sources are allowed.';

export const CspMessageHint__the_model_list_may_not_load = (): string => 'The model list may not load';

export const CspMessageHint__the_model_may_not_be_unloaded_from_memory = (): string => 'The model may not be unloaded from memory';

export const CspMessageHint__the_prompt_may_not_be_translated = (): string => 'The prompt may not be translated';

export const CspMessageHint__the_relay_server_may_be_unreachable = (): string => 'The relay server may be unreachable';

export const CspMessageHint__this_connection_may_be_restricted = (): string => 'This connection may be restricted';

export const CspMessageHint__this_destination_is_outside_the_allowed_range = ({ url }: { url: string | undefined }): string => (
  `This destination${url === undefined ? '' : ` (${url})`} is outside the allowed range.`
);

export const CspMessageHint__this_form_may_not_be_submitted = (): string => 'This form may not be submitted';

export const CspMessageHint__this_image_may_not_be_displayed = (): string => 'This image may not be displayed';

export const CspMessageHint__this_media_may_not_play = (): string => 'This media may not play';

export const CspMessageHint__this_page = (): string => 'This page';

export const CspMessageHint__this_resource_may_not_load = (): string => 'This resource may not load';

export const CspMessageHint__this_resource_source_is_outside_the_allowed_range = ({ url }: { url: string | undefined }): string => (
  `This resource source${url === undefined ? '' : ` (${url})`} is outside the allowed range.`
);

export const CspMessageHint__this_site = (): string => 'This site';

export const CspMessageHint__this_submission_destination_is_outside_the_allowed_range = ({ url }: { url: string | undefined }): string => (
  `This submission destination${url === undefined ? '' : ` (${url})`} is outside the allowed range.`
);

export const CspMessageHint__this_url_may_be_unreachable = (): string => 'This URL may be unreachable';

export const CspMessageHint__wikipedia_may_not_be_available = (): string => 'Wikipedia may not be available';

export const CspMessageHint__worker = (): string => 'Worker';

export const CustomDialog__dialog = (): string => 'Cuadro de diálogo';

export const DebugIndexPage__debug = (): string => 'Depuración';

export const DebugIndexPage__debug_tools = (): string => 'Herramientas de depuración';

export const DebugIndexPage__file_protocol_standalone_verification = (): string => 'Verificación independiente del protocolo de archivo';

export const DebugIndexPage__open_an_isolated_diagnostic_page_without_adding_debug_only_behavior_to_the_normal_application_flow = (): string => 'Abre una página de diagnóstico aislada sin añadir comportamiento exclusivo de depuración al flujo normal de la aplicación.';

export const DebugIndexPage__verify_generated_scripts_routing_lazy_styles_systemjs_recovery_and_the_reusable_worker_factory = (): string => 'Verifica los scripts generados, el enrutamiento, los estilos diferidos, la recuperación de SystemJS y la fábrica reutilizable de Workers.';

export const DebugPanel__application_state_synchronized = (): string => 'Estado de la aplicación sincronizado';

export const DebugPanel__clear_logs = (): string => 'Borrar registros';

export const DebugPanel__close_panel = (): string => 'Cerrar panel';

export const DebugPanel__development_tools = (): string => 'Herramientas de desarrollo';

export const DebugPanel__engine_resources = (): string => "Recursos de los motores";

export const DebugPanel__error_count = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'error' : 'errores'}`;

export const DebugPanel__explore_opfs = (): string => 'Explorar OPFS';

export const DebugPanel__intentional_test_error_triggered_by_user = (): string => 'Error de prueba intencional activado por el usuario';

export const DebugPanel__no_events_recorded = (): string => 'No hay eventos registrados';

export const DebugPanel__system_events = (): string => 'Eventos del sistema';

export const DebugPanel__this_is_used_to_verify_the_error_event_system_ui = (): string => 'Esto se usa para verificar la interfaz del sistema de eventos de error.';

export const DebugPanel__total_count = ({ count }: { count: number }): string => (
  `Total: ${count}`
);

export const DebugPanel__trigger_test_error = (): string => 'Activar error de prueba';

export const DebugPanel__trigger_test_info = (): string => 'Activar información de prueba';

export const DeveloperCspDiagnostics__allowed_connections = (): string => 'Allowed destinations used for hints';

export const DeveloperCspDiagnostics__clear_saved_meta_csp_setting = (): string => 'Clear saved setting';

export const DeveloperCspDiagnostics__clearing_the_setting_keeps_current_meta = (): string => 'Clearing the saved setting leaves meta CSP already added to this page in effect. Reload the page yourself to remove those policies.';

export const DeveloperCspDiagnostics__connection_summary_is_unavailable = (): string => 'A connection summary is unavailable. The original policy is shown below.';

export const DeveloperCspDiagnostics__content_security_policy = (): string => 'Content Security Policy';

export const DeveloperCspDiagnostics__copied = (): string => 'Copied';

export const DeveloperCspDiagnostics__copy = (): string => 'Copy';

export const DeveloperCspDiagnostics__copy_failed_select_the_text = (): string => 'Could not copy. Select and copy the text instead.';

export const DeveloperCspDiagnostics__copy_json = (): string => 'Copy JSON';

export const DeveloperCspDiagnostics__could_not_save_the_setting = (): string => 'The setting could not be saved.';

export const DeveloperCspDiagnostics__curated = (): string => 'Curated';

export const DeveloperCspDiagnostics__custom = (): string => 'Custom';

export const DeveloperCspDiagnostics__development_meta_application_status = (): string => 'Development meta CSP addition status';

export const DeveloperCspDiagnostics__development_meta_csp = (): string => 'Development meta CSP setting';

export const DeveloperCspDiagnostics__fetching_policy = (): string => 'Fetching the policy…';

export const DeveloperCspDiagnostics__header_missing = (): string => 'No header';

export const DeveloperCspDiagnostics__header_was_truncated = (): string => 'The captured header was truncated. Original length (UTF-16):';

export const DeveloperCspDiagnostics__http_header_restrictions_cannot_be_relaxed = (): string => 'The browser enforces HTTP header restrictions. This action can add stricter restrictions, but cannot weaken them or allow access denied by the server policy.';

export const DeveloperCspDiagnostics__input_or_storage_changed = (): string => 'The input or storage changed. Check the setting and try again.';

export const DeveloperCspDiagnostics__inspect_http_and_managed_meta = (): string => 'Inspect HTTP policies, development meta CSP records, privacy-fetch addition status, and cached parse results.';

export const DeveloperCspDiagnostics__local_only = (): string => 'Local-only';

export const DeveloperCspDiagnostics__managed_meta_added_to_this_page = (): string => 'Meta CSP added to this page';

export const DeveloperCspDiagnostics__managed_meta_diagnostics_are_unavailable = (): string => 'The complete meta policies could not be interpreted for hints. The raw addition records remain available.';

export const DeveloperCspDiagnostics__managed_meta_display_is_limited = (): string => 'Only a bounded prefix is shown. Total addition records:';

export const DeveloperCspDiagnostics__meta_could_not_be_added = (): string => 'Meta could not be added.';

export const DeveloperCspDiagnostics__meta_csp_setting_value = (): string => 'Meta CSP value to save';

export const DeveloperCspDiagnostics__no_managed_meta_has_been_added = (): string => 'No managed meta CSP has been added.';

export const DeveloperCspDiagnostics__no_saved_meta_csp_setting = (): string => 'No saved meta CSP setting.';
