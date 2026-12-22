export const NotFoundPage__returning_to_home = (): string => "Volviendo al inicio…";

export const OllamaManagementView__ollama_runtime = (): string => 'Entorno de ejecución de Ollama';

export const OllamaManagementView__view_and_unload_models_currently_held_in_memory_by_this_ollama_server = (): string => 'Consulta y quita de la memoria los modelos que este servidor Ollama mantiene actualmente cargados.';

export const OllamaPsView__checking = (): string => 'Comprobando…';

export const OllamaPsView__context_length = ({ length }: { length: string }): string => `${length} de contexto`;

export const OllamaPsView__could_not_load_running_models = (): string => 'No se pudieron cargar los modelos en ejecución.';

export const OllamaPsView__digest = (): string => 'Resumen';

export const OllamaPsView__enter_an_ollama_endpoint_url_to_view_running_models = (): string => 'Introduce la URL de un endpoint de Ollama para ver los modelos en ejecución.';

export const OllamaPsView__expires_at = ({ dateTime }: { dateTime: string }): string => `Caduca ${dateTime}`;

export const OllamaPsView__expires_in_minutes = ({ minutes }: { minutes: number }): string => `Caduca en ${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`;

export const OllamaPsView__expires_soon = (): string => 'Caduca pronto';

export const OllamaPsView__families = (): string => 'Familias';

export const OllamaPsView__family = (): string => 'Familia';

export const OllamaPsView__format = (): string => 'Formato';

export const OllamaPsView__kept_indefinitely = (): string => 'Se mantiene indefinidamente';

export const OllamaPsView__loaded_count = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'cargado' : 'cargados'}`;

export const OllamaPsView__loaded_models = (): string => 'Modelos cargados';

export const OllamaPsView__loaded_models_remain_available_until_their_keep_alive_period_expires = (): string => 'Los modelos cargados permanecen disponibles hasta que expire su periodo de keep-alive.';

export const OllamaPsView__loading_models = (): string => 'Cargando modelos…';

export const OllamaPsView__memory_size = ({ size }: { size: string }): string => `${size} de memoria`;

export const OllamaPsView__model = (): string => 'Modelo';

export const OllamaPsView__model_details = (): string => 'Detalles del modelo';

export const OllamaPsView__model_details_aria = ({ modelName }: { modelName: string }): string => `Detalles de ${modelName}`;

export const OllamaPsView__model_unload_requested = ({ modelName }: { modelName: string }): string => `Se solicitó quitar ${modelName} de la memoria`;

export const OllamaPsView__model_unloaded = ({ modelName }: { modelName: string }): string => `${modelName} se quitó de la memoria`;

export const OllamaPsView__models_appear_here_after_ollama_loads_them_for_a_request = (): string => 'Los modelos aparecen aquí después de que Ollama los carga para una solicitud.';

export const OllamaPsView__models_currently_using_system_or_video_memory = (): string => 'Modelos que están usando actualmente memoria del sistema o de vídeo.';

export const OllamaPsView__no_models_are_currently_loaded = (): string => 'No hay ningún modelo cargado actualmente.';

export const OllamaPsView__not_checked = (): string => 'No comprobado';

export const OllamaPsView__parent_model = (): string => 'Modelo principal';

export const OllamaPsView__refresh = (): string => 'Actualizar';

export const OllamaPsView__refresh_to_check_this_ollama_server = (): string => 'Actualiza para comprobar este servidor Ollama.';

export const OllamaPsView__refreshing = (): string => 'Actualizando…';

export const OllamaPsView__running_models = (): string => 'Modelos en ejecución';

export const OllamaPsView__running_ollama_models = (): string => 'Modelos de Ollama en ejecución';

export const OllamaPsView__try_again = (): string => 'Intentar de nuevo';

export const OllamaPsView__unavailable = (): string => 'No disponible';

export const OllamaPsView__unload = (): string => 'Quitar de la memoria';

export const OllamaPsView__unload_requested = (): string => 'Se solicitó quitar de la memoria';

export const OllamaPsView__unload_requested_ollama_may_keep_showing_this_model_until_active_requests_finish_refresh_to_check_again = (): string => 'Se solicitó quitar el modelo de la memoria. Ollama puede seguir mostrándolo hasta que terminen las solicitudes activas; actualiza para comprobarlo de nuevo.';

export const OllamaPsView__unloading = (): string => 'Quitando de la memoria…';

export const OllamaPsView__vram_size = ({ size }: { size: string }): string => `${size} de VRAM`;

export const OnBoardingModalV2LocalModelInput__could_not_open_local_model_files = (): string => 'No se pudieron abrir los archivos del modelo.';

export const OnBoardingModalV2LocalModelInput__load_model = (): string => 'Cargar modelo';

export const OnBoardingModalV2ModelSources__download_a_model = (): string => "Descargar un modelo";

export const OnBoardingModalV2ModelSources__download_and_run_models_in_these_naidan_sites = (): string => "Los sitios de Naidan de abajo permiten descargar y ejecutar modelos dentro de la aplicación.";

export const OnBoardingModalV2ModelSources__download_and_use_in_naidan = (): string => "Descargar y usar en Naidan";

export const OnBoardingModalV2ModelSources__download_from_hugging_face = (): string => "Descargar de Hugging Face";

export const OnBoardingModalV2ModelSources__enter_a_valid_parameter_range = (): string => "Introduce un rango de parámetros válido.";

export const OnBoardingModalV2ModelSources__find_models_on_hugging_face = (): string => "Buscar modelos en Hugging Face";

export const OnBoardingModalV2ModelSources__find_models_with_a_parameter_range_on_hugging_face = ({ minimum, maximum }: { minimum: string, maximum: string }): string => `Buscar modelos con ${minimum}–${maximum}B de parámetros en Hugging Face`;

export const OnBoardingModalV2ModelSources__find_models_with_at_least_billion_parameters_on_hugging_face = ({ count }: { count: string }): string => `Buscar modelos con al menos ${count}B de parámetros en Hugging Face`;

export const OnBoardingModalV2ModelSources__find_models_with_up_to_billion_parameters_on_hugging_face = ({ count }: { count: string }): string => `Buscar modelos con hasta ${count}B de parámetros en Hugging Face`;

export const OnBoardingModalV2ModelSources__load_the_downloaded_gguf_files_here = (): string => 'Puedes cargar en el área de arriba los archivos GGUF descargados fuera de Naidan.';

export const OnBoardingModalV2__could_not_open_connection_settings = (): string => "No se pudo abrir la configuración de conexión. Inténtalo de nuevo.";

export const OnBoardingModalV2__could_not_open_model_files_view = (): string => "No se pudo abrir la vista de archivos de modelo. Vuelve a intentarlo.";

export const OnBoardingModalV2__download_and_run_in_naidan = (): string => "Descarga y ejecuta modelos en Naidan.";

export const OnBoardingModalV2__model_files = (): string => "Archivos de modelo";

export const OnBoardingModalV2__model_source = (): string => "Origen del modelo";

export const OnBoardingModalV2__try_a_model = (): string => "Probar un modelo";

export const OnBoardingModalV2__use_downloaded_model_files = (): string => "Usa archivos de modelo ya descargados.";

export const OnboardingModal__add_header = (): string => 'Añadir encabezado';

export const OnboardingModal__back = (): string => 'Atrás';

export const OnboardingModal__cancel = (): string => 'Cancelar';

export const OnboardingModal__check_connection = (): string => 'Comprobar conexión';

export const OnboardingModal__connecting = (): string => 'Conectando...';

export const OnboardingModal__connection_attempt_cancelled = (): string => 'Intento de conexión cancelado.';

export const OnboardingModal__custom_http_headers = (): string => 'Encabezados HTTP personalizados';

export const OnboardingModal__default_model = (): string => 'Modelo predeterminado';

export const OnboardingModal__do_not_have_a_server = (): string => '¿Aún no tienes un servidor?';

export const OnboardingModal__endpoint_configuration = (): string => 'Configuración del endpoint';

export const OnboardingModal__enter_existing_server_url = (): string => '* Si ya tienes Ollama o llama-server en ejecución, introduce la URL de la izquierda.';

export const OnboardingModal__enter_valid_url = (): string => 'Introduce una URL válida (p. ej., localhost:11434)';

export const OnboardingModal__experimental = (): string => 'Experimental';

export const OnboardingModal__failed_to_connect = (): string => 'No se pudo conectar al endpoint.';

export const OnboardingModal__failed_to_save_settings = (): string => 'No se pudo guardar la configuración.';

export const OnboardingModal__get_started = (): string => 'Empezar';

export const OnboardingModal__help_and_guide = (): string => 'Ayuda y guía';

export const OnboardingModal__in_browser_ai = (): string => 'IA en el navegador';

export const OnboardingModal__llama_cpp_browser = (): string => "llama.cpp";

export const OnboardingModal__name = (): string => 'Nombre';

export const OnboardingModal__ollama = (): string => 'Ollama';

export const OnboardingModal__openai_compatible = (): string => 'Compatible con OpenAI';

export const OnboardingModal__quick_presets = (): string => 'Preajustes rápidos';

export const OnboardingModal__run_models_in_browser = (): string => 'Ejecuta modelos localmente en el navegador con Transformers.js. No se necesita servidor.';

export const OnboardingModal__select_a_model = (): string => 'Seleccionar un modelo';

export const OnboardingModal__settings_can_be_changed_later = (): string => 'Puedes cambiar esta configuración más adelante en el menú de configuración.';

export const OnboardingModal__settings_saved_for_local_inference = (): string => 'La configuración se guardará para la inferencia local.';

export const OnboardingModal__setup_endpoint = (): string => 'Configurar endpoint';

export const OnboardingModal__setup_endpoint_description = (): string => 'Configura tu endpoint de LM local o remoto para empezar a chatear.';

export const OnboardingModal__successfully_connected = (): string => '¡Conexión realizada correctamente!';

export const OnboardingModal__transformers_js = (): string => 'Transformers.js';

export const OnboardingModal__value = (): string => 'Valor';

export const OpenSourceLicenseFilter__clear_search = (): string => 'Borrar búsqueda';

export const OpenSourceLicenseFilter__filter_by_name = (): string => 'Filtrar por nombre…';

export const OpenSourceLicenseFilter__filter_licenses = (): string => 'Filtrar licencias';

export const OpenSourceLicenses__matching_packages = ({ count, total }: { count: number; total: number }): string => `${count} de ${total} paquetes`;

export const OpenSourceLicenses__no_matching_packages = (): string => 'No hay paquetes coincidentes.';

export const PWAManager__app_ready_to_work_offline = (): string => 'La aplicación está lista para funcionar sin conexión';

export const PWAManager__reopen_to_use_offline = (): string => "Los archivos están listos. Vuelve a abrir la aplicación para usarla sin conexión.";

export const PWAUpdateNotification__applying_update = (): string => 'Aplicando actualización…';

export const PWAUpdateNotification__preparing_update = (): string => 'Actualización encontrada — preparando…';

export const PWAUpdateNotification__reload_to_update = (): string => 'Recargar todas las pestañas de Naidan para actualizar';

export const PWAUpdateNotification__temporary_online_update = (): string => "Cambiar ahora mediante la red. El uso sin conexión puede no estar disponible temporalmente.";

export const PromptApiPreparationProgress__downloading_browser_provided_model = (): string => 'Descargando el modelo proporcionado por el navegador…';

export const PromptApiPreparationProgress__downloading_browser_provided_model_progress = ({ progress }: { progress: number }): string => (
  `Descargando el modelo proporcionado por el navegador: ${progress}%`
);

export const PromptApiPreparationProgress__preparing_browser_provided_model = (): string => 'Preparando el modelo proporcionado por el navegador…';

export const PromptApiStatus__browser_provided_language_models_are_not_available_in_this_browser = (): string => 'Los modelos de lenguaje proporcionados por el navegador no están disponibles en este navegador.';

export const PromptApiStatus__browser_provided_model_is_not_available_on_this_device = (): string => 'El modelo proporcionado por el navegador no está disponible actualmente en este dispositivo.';

export const PromptApiStatus__browser_provided_model_is_ready = (): string => 'El modelo proporcionado por el navegador está listo.';

export const PromptApiStatus__browser_reported_model_unavailable = (): string => 'Tu navegador admite la API LanguageModel, pero actualmente no puede proporcionar un modelo de lenguaje. El navegador no indica el motivo exacto.';

export const PromptApiStatus__browser_returned_an_error_while_checking_availability = (): string => 'El navegador devolvió un error al comprobar si el modelo se puede usar.';

export const PromptApiStatus__browser_returned_an_error_while_preparing_model = (): string => 'El navegador devolvió un error al descargar o preparar el modelo.';

export const PromptApiStatus__checking_browser_provided_language_model_availability = (): string => 'Comprobando la disponibilidad del modelo de lenguaje proporcionado por el navegador…';

export const PromptApiStatus__chrome_148_or_later_desktop = (): string => 'Google Chrome 148 o posterior (escritorio)';

export const PromptApiStatus__chrome_gpu_with_4_gb_vram_or_less = (): string => 'Una GPU con 4 GB de VRAM o menos.';

export const PromptApiStatus__common_reasons_include = (): string => 'Entre los motivos habituales se incluyen:';

export const PromptApiStatus__could_not_check_browser_provided_model_availability = (): string => 'No se pudo comprobar la disponibilidad del modelo proporcionado por el navegador.';

export const PromptApiStatus__edge_canary_or_dev_138_or_later_with_prompt_api_flag = (): string => 'Microsoft Edge Canary o Dev 138.0.3309.2 o posterior, con la opción Prompt API activada';

export const PromptApiStatus__edge_gpu_with_less_than_5_5_gb_vram_for_phi_4_mini = (): string => 'Una GPU con menos de 5,5 GB de VRAM al usar el modelo predeterminado Phi-4-mini.';

export const PromptApiStatus__if_unavailable_in_a_supported_browser = (): string => 'Si no está disponible en un navegador compatible';

export const PromptApiStatus__language_model_api_was_not_detected = (): string => 'No se detectó la API LanguageModel en este navegador.';

export const PromptApiStatus__less_than_16_gb_ram_or_fewer_than_4_cpu_cores_for_cpu_inference = (): string => 'Menos de 16 GB de RAM o menos de 4 núcleos de CPU al usar inferencia por CPU.';

export const PromptApiStatus__less_than_required_free_space_on_browser_profile_volume = ({ browser, gigabytes }: { browser: string; gigabytes: number }): string => (
  `Menos de ${gigabytes} GB de espacio libre en el volumen que contiene el perfil de ${browser}.`
);

export const PromptApiStatus__metered_or_unavailable_network_during_initial_download = (): string => 'Una conexión de red de uso medido o no disponible durante la descarga inicial.';

export const PromptApiStatus__model_download_may_require_an_unmetered_network = (): string => 'Es posible que el modelo no se pueda descargar con la conexión de red actual.';

export const PromptApiStatus__model_download_may_require_more_free_space = (): string => 'Puede que no haya suficiente espacio libre para descargar y conservar el modelo.';

export const PromptApiStatus__model_preparation_failed = (): string => 'No se pudo preparar el modelo proporcionado por el navegador.';

export const PromptApiStatus__operating_system_or_hardware_requirements_may_not_be_met = (): string => 'Es posible que no se cumplan los requisitos del sistema operativo o del hardware.';

export const PromptApiStatus__prepare_browser_provided_model = (): string => 'Preparar modelo proporcionado por el navegador';

export const PromptApiStatus__prompt_api_may_be_disabled_by_browser_settings_flags_or_policy = (): string => 'La Prompt API puede estar desactivada por la configuración del navegador, opciones experimentales o políticas de la organización.';

export const PromptApiStatus__required_edge_experimental_flags_are_not_enabled = (): string => 'Las opciones experimentales necesarias de Edge no están activadas.';

export const PromptApiStatus__supported_browsers = (): string => 'Se admiten los siguientes navegadores.';

export const PromptApiStatus__supported_browsers_and_requirements = (): string => 'Navegadores compatibles y requisitos';

export const PromptApiStatus__technical_details = (): string => 'Detalles técnicos';

export const PromptApiStatus__try_again = (): string => 'Intentar de nuevo';

export const PromptApiStatus__unsupported_operating_system_or_device = (): string => 'Un sistema operativo o dispositivo no compatible.';

export const PromptApiStatus__unsupported_operating_system_or_device_performance_class = (): string => 'Un sistema operativo o una clase de rendimiento del dispositivo no compatible.';

export const ProviderProfilePreview__configuration_preview = (): string => 'Vista previa de la configuración';

export const ProviderProfilePreview__endpoint_url = (): string => 'URL del endpoint';

export const ProviderProfilePreview__headers = (): string => 'Encabezados';

export const ProviderProfilePreview__lm_params = (): string => 'Parámetros de LM';

export const ProviderProfilePreview__none = (): string => 'Ninguno';

export const ProviderProfilePreview__provider_and_model = (): string => 'Proveedor y modelo';

export const ProviderProfilePreview__system_prompt = (): string => 'Prompt del sistema';

export const ProviderProfilesTab__delete_profile = (): string => 'Eliminar perfil';

export const ProviderProfilesTab__go_to_connection_to_create_one = (): string => 'Ve a Conexión para crear uno';

export const ProviderProfilesTab__no_default_model = (): string => 'Sin modelo predeterminado';

export const ProviderProfilesTab__no_profiles_saved_yet = (): string => 'Aún no hay perfiles guardados.';

export const ProviderProfilesTab__profile_was_deleted = ({ profileName }: { profileName: string }): string => (
  `Perfil "${profileName}" eliminado`
);

export const ProviderProfilesTab__provider_profiles = (): string => 'Perfiles de proveedores';

export const ProviderProfilesTab__rename_profile = (): string => 'Cambiar nombre del perfil';

export const ProviderProfilesTab__save_and_switch_provider_configurations = (): string => 'Guarda y cambia fácilmente entre distintas configuraciones de proveedores de IA.';

export const ProviderProfilesTab__title_model = ({ modelId }: { modelId: string }): string => (
  `Título: ${modelId}`
);

export const ProviderProfilesTab__undo = (): string => 'Deshacer';

export const ReasoningSettings__default = (): string => 'Predeterminado';

export const ReasoningSettings__effort_levels_may_be_ignored_by_some_models = (): string => '* Algunos modelos pueden ignorar los niveles de esfuerzo.';

export const ReasoningSettings__high = (): string => 'Alto';

export const ReasoningSettings__low = (): string => 'Bajo';

export const ReasoningSettings__med = (): string => 'Med.';

export const ReasoningSettings__medium = (): string => 'Medio';

export const ReasoningSettings__off = (): string => 'Desactivado';

export const ReasoningSettings__think = (): string => 'Pensar';

export const RecentChatsModal__filter = (): string => 'Filtrar';

export const RecentChatsModal__filter_recent_chats = (): string => 'Filtrar chats recientes...';

export const RecentChatsModal__navigate = (): string => 'NAVEGAR';

export const RecentChatsModal__no_chats_match_filter = (): string => 'Ningún chat coincide con el filtro.';

export const RecentChatsModal__no_recent_chats = (): string => 'No hay chats recientes.';

export const RecentChatsModal__off = (): string => 'desactivado';

export const RecentChatsModal__on = (): string => 'activado';

export const RecentChatsModal__peek = (): string => 'Vista rápida';

export const RecentChatsModal__preview = (): string => 'VISTA PREVIA';

export const RecentChatsModal__select = (): string => 'SELECCIONAR';

export const RecipeExportModal__aa = (): string => 'Aa';

export const RecipeExportModal__add_rule = (): string => 'Añadir regla';

export const RecipeExportModal__append = (): string => 'Añadir al final';

export const RecipeExportModal__clear = (): string => 'Borrar';

export const RecipeExportModal__copied_to_clipboard = (): string => '¡Copiado al portapapeles!';

export const RecipeExportModal__copy_recipe_json = (): string => 'Copiar JSON de la receta';

export const RecipeExportModal__description = (): string => 'Descripción';

export const RecipeExportModal__include_custom_instructions_in_the_recipe = (): string => 'Incluir instrucciones personalizadas en la receta...';

export const RecipeExportModal__invalid_regular_expression = (): string => 'Expresión regular no válida';

export const RecipeExportModal__live_recipe_preview = (): string => 'Vista previa de la receta en tiempo real';

export const RecipeExportModal__model_matching_rules_regex = (): string => 'Reglas de coincidencia de modelos (Regex)';

export const RecipeExportModal__no_matching_rules_recipe_will_use_the_default_model = (): string => 'No hay reglas de coincidencia. La receta usará el modelo predeterminado.';

export const RecipeExportModal__override = (): string => 'Sobrescribir';

export const RecipeExportModal__parent_prompt_cleared = (): string => 'Prompt superior borrado';

export const RecipeExportModal__recipe_editor = (): string => 'Editor de recetas';

export const RecipeExportModal__recipe_name = (): string => 'Nombre de la receta';

export const RecipeExportModal__recipe_system_prompt = (): string => 'Prompt del sistema de la receta';

export const RecipeExportModal__regex = (): string => 'Regex';

export const RecipeExportModal__temperature_top_p_and_other_lm_parameters_are_automatically_included_from_your_current_group_overrides = (): string => 'La temperatura, Top-P y otros parámetros del LM se incluyen automáticamente desde las sobrescrituras del grupo actual.';

export const RecipeExportModal__this_recipe_will_explicitly_clear_any_inherited_system_instructions = (): string => 'Esta receta borrará explícitamente todas las instrucciones del sistema heredadas.';

export const RecipeExportModal__toggle_case_sensitivity = (): string => 'Alternar distinción entre mayúsculas y minúsculas';

export const RecipeExportModal__what_makes_this_recipe_special = (): string => '¿Qué hace especial a esta receta?';

export const RecipeImportTab__chat_group_name = (): string => 'Nombre del grupo de chats';

export const RecipeImportTab__detected_recipes = ({ recipeCount }: { recipeCount: number }): string => (
  `Recetas detectadas (${recipeCount})`
);

export const RecipeImportTab__import_chat_group_recipes = (): string => 'Importa desde JSON configuraciones predefinidas de grupos de chats (prompts, parámetros y reglas de modelo).';

export const RecipeImportTab__import_selected = (): string => 'Importar seleccionados';

export const RecipeImportTab__model_selection = (): string => 'Selección de modelo';
