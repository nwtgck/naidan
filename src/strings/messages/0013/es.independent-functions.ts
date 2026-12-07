export const RecipeImportTab__paste_recipe_json_concatenated_json_objects_supported = (): string => 'Pega el JSON de la receta (se admiten objetos JSON concatenados)';

export const RecipeImportTab__recipes = (): string => 'Recetas';

export const RecipeImportTab__system_prompt = ({ behavior }: { behavior: string }): string => (
  `Prompt del sistema (${behavior})`
);

export const RecipeImportTab__use_default_model = (): string => 'Usar modelo predeterminado';

export const RelativeTime__days_ago = ({ days }: { days: number }): string => `hace ${days} d`;

export const RelativeTime__hours_ago = ({ hours }: { hours: number }): string => `hace ${hours} h`;

export const RelativeTime__just_now = (): string => 'ahora mismo';

export const RelativeTime__minutes_ago = ({ minutes }: { minutes: number }): string => `hace ${minutes} min`;

export const RelativeTime__seconds_ago = ({ seconds }: { seconds: number }): string => `hace ${seconds} s`;

export const RpcPeerProvision__available_from_peer = (): string => "Funciones disponibles del otro dispositivo";

export const RpcPeerProvision__chat_inference = (): string => "Inferencia de chat";

export const RpcPeerProvision__checking_provided_functions = (): string => "Consultando las funciones disponibles…";

export const RpcPeerProvision__connect_to_check = (): string => "Conecta para consultar las funciones que ofrece el otro dispositivo";

export const RpcPeerProvision__could_not_check = (): string => "No se pudieron consultar las funciones. Actualiza para reintentarlo.";

export const RpcPeerProvision__image_generation = (): string => "Generación de imágenes";

export const RpcPeerProvision__not_provided = (): string => "No disponible";

export const RpcPeerProvision__partially_provided = (): string => "Se ofrece parcialmente";

export const RpcPeerProvision__provided = (): string => "Disponible";

export const ScopedMountSettings__files = (): string => "Archivos";

export const ScopedMountSettings__folder_operation_failed = (): string => "Error al operar con la carpeta";

export const ScopedMountSettings__folder_permissions = ({ path }: { path: string }): string => `Permisos de ${path}`;

export const ScopedMountSettings__folder_unavailable = (): string => "Esta carpeta no está disponible";

export const ScopedMountSettings__folders = (): string => "Carpetas";

export const ScopedMountSettings__inherited_folders = (): string => "Carpetas de ajustes superiores";

export const ScopedMountSettings__overridden_here = (): string => "Aquí se configura la misma ruta";

export const ScopedMountSettings__read_and_write = (): string => "Lectura y escritura";

export const ScopedMountSettings__read_only = (): string => "Solo lectura";

export const ScopedMountSettings__remove = (): string => "Quitar";

export const ScopedMountSettings__remove_folder = ({ path }: { path: string }): string => `Quitar ${path} de estos ajustes`;

export const ScopedMountSettings__remove_from_this_chat = (): string => "Quita esta carpeta de la configuración propia de este chat. Se conservarán el registro de la carpeta y sus archivos. La configuración de carpetas heredada no cambiará.";

export const ScopedMountSettings__remove_from_this_chat_group = (): string => "Quita esta carpeta de la configuración propia de este grupo de chats. Se conservarán el registro de la carpeta y sus archivos. La configuración de carpetas heredada no cambiará.";

export const ScopedMountSettings__removing_a_folder_does_not_delete_files = (): string => "Quitar una carpeta aquí no elimina sus archivos. Las carpetas superiores no se editan aquí.";

export const SearchPreview__alt_branch = (): string => 'OTRA RAMA';

export const SearchPreview__conversation_match = (): string => 'Coincidencia en la conversación';

export const SearchPreview__following_messages = (): string => '... mensajes siguientes ...';

export const SearchPreview__message_count = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'mensaje' : 'mensajes'}`;

export const SearchPreview__previous_messages = (): string => '... mensajes anteriores ...';

export const SearchPreview__recent_history = (): string => 'Historial reciente';

export const SearchPreview__select_an_item_to_preview = (): string => 'Selecciona un elemento para previsualizar';

export const ServerSetupGuide__download_the_installer_from_the_official_website = (): string => 'Descarga el instalador desde el sitio web oficial.';

export const ServerSetupGuide__download_the_latest_binary_or_build_from_source = (): string => 'Descarga el binario más reciente de la página de versiones de llama.cpp o compílalo desde el código fuente.';

export const ServerSetupGuide__external = (): string => 'Externo';

export const ServerSetupGuide__install_using_homebrew = (): string => 'Instala con Homebrew:';

export const ServerSetupGuide__releases = (): string => 'Versiones';

export const ServerSetupGuide__run_gemma_3n = (): string => 'Ejecuta Gemma 3n:';

export const ServerSetupGuide__run_the_installation_script = (): string => 'Ejecuta el script de instalación:';

export const ServerSetupGuide__start_server = (): string => 'Iniciar servidor:';

export const SettingsModal__about = (): string => 'Acerca de';

export const SettingsModal__connection = (): string => 'Conexión';

export const SettingsModal__developer = (): string => 'Desarrollador';

export const SettingsModal__discard = (): string => 'Descartar';

export const SettingsModal__discard_unsaved_changes = (): string => '¿Descartar los cambios sin guardar?';

export const SettingsModal__discard_unsaved_connection_changes = (): string => 'Hay cambios sin guardar en la configuración de conexión. ¿Seguro que quieres descartarlos?';

export const SettingsModal__failed_to_import_recipes = ({ errorMessage }: { errorMessage: string }): string => (
  `No se pudieron importar las recetas: ${errorMessage}`
);

export const SettingsModal__files = (): string => 'Archivos';

export const SettingsModal__folders = (): string => 'Carpetas';

export const SettingsModal__keep_editing = (): string => 'Seguir editando';

export const SettingsModal__llama_cpp_browser = (): string => "llama.cpp en el navegador";

export const SettingsModal__provider_profiles = (): string => 'Perfiles de proveedores';

export const SettingsModal__recipes = (): string => 'Recetas';

export const SettingsModal__settings = (): string => 'Configuración';

export const SettingsModal__storage = (): string => 'Almacenamiento';

export const SettingsModal__successfully_imported_recipes_as_chat_groups = ({ recipeCount }: { recipeCount: number }): string => recipeCount === 1
  ? 'Se importó correctamente 1 receta como grupo de chats'
  : `Se importaron correctamente ${recipeCount} recetas como grupos de chats`;

export const SettingsModal__tools = (): string => 'Herramientas';

export const SettingsModal__transformers_js = (): string => 'Transformers.js';

export const SettingsSourceBadge__chat_group = (): string => "Grupo de chats";

export const SettingsSourceBadge__follows_changes_to_source = ({ source }: { source: string | undefined }): string => `Sigue los cambios de ${source}`;

export const SettingsSourceBadge__global = (): string => "Global";

export const SettingsSourceBadge__same_chat = (): string => "Mismo chat";

export const SidebarDebugControls__debug_events = (): string => 'Eventos de depuración';

export const SidebarDebugControls__file_explorer = (): string => 'Explorador de archivos';

export const SidebarDebugControls__more_actions = (): string => 'Más acciones';

export const SidebarDebugControls__quick_access = (): string => 'Acceso rápido';

export const SidebarDebugControls__recent_chats = (): string => 'Chats recientes';

export const SidebarDebugControls__wesh_terminal = (): string => 'Terminal de Wesh';

export const Sidebar__add_chat = (): string => 'Añadir chat';

export const Sidebar__cancel = (): string => 'Cancelar';

export const Sidebar__close_sidebar = (): string => 'Cerrar barra lateral';

export const Sidebar__create_chat_group = (): string => 'Crear grupo de chats';

export const Sidebar__current_group = (): string => 'grupo actual';

export const Sidebar__default_model = (): string => 'Modelo predeterminado';

export const Sidebar__delete_group = (): string => 'Eliminar grupo';

export const Sidebar__delete_group_question = (): string => '¿Eliminar grupo?';

export const Sidebar__delete_group_warning = ({ groupName, chatCount }: { groupName: string; chatCount: number }): string => (
  `¿Seguro que quieres eliminar "${groupName}"? Se ${chatCount === 1 ? 'eliminará permanentemente el único chat que contiene' : `eliminarán permanentemente los ${chatCount} chats que contiene`}.`
);

export const Sidebar__ephemeral_session = (): string => 'Sesión efímera';

export const Sidebar__failed_to_save_reasoning = (): string => "No se pudo guardar la configuración de razonamiento predeterminada. Inténtalo de nuevo.";

export const Sidebar__find_models = (): string => "Buscar modelos";

export const Sidebar__group_name = (): string => 'Nombre del grupo...';

export const Sidebar__model_selection_is_unavailable_for_this_connection = (): string => 'No puedes cambiar el modelo para esta conexión. El ajuste de razonamiento sigue disponible.';

export const Sidebar__new_chat_in_group = ({ groupName }: { groupName: string }): string => (
  `Nuevo chat en ${groupName}`
);

export const Sidebar__none = (): string => 'Ninguno';

export const Sidebar__open_sidebar = (): string => 'Abrir barra lateral';

export const Sidebar__rename_group = (): string => 'Cambiar nombre del grupo';

export const Sidebar__search_cmd_k = (): string => 'Buscar (Cmd+K)';

export const Sidebar__select_default_model = (): string => 'Seleccionar modelo predeterminado';

export const Sidebar__settings = (): string => 'Configuración';

export const Sidebar__show_less = (): string => 'Mostrar menos';

export const Sidebar__show_more = ({ count }: { count: number }): string => (
  `Mostrar ${count} más`
);

export const SpeechControl__pause = (): string => 'Pausar';

export const SpeechControl__read_aloud = (): string => 'Leer en voz alta';

export const SpeechControl__restart = (): string => 'Reiniciar';

export const SpeechControl__resume = (): string => 'Reanudar';

export const SpeechControl__stop = (): string => 'Detener';

export const SpeechLanguageSelector__auto = (): string => 'Automático';

export const SpeechLanguageSelector__auto_detect = (): string => 'Detección automática';

export const SpeechLanguageSelector__auto_detect_with_language = ({ language }: { language: string }): string => `Detección automática (${language})`;

export const SpeechLanguageSelector__english = (): string => 'Inglés';

export const SpeechLanguageSelector__language = (): string => 'Idioma';

export const SpeechLanguageSelector__redetect_language = (): string => 'Volver a detectar el idioma';

export const StandaloneVerificationPage__checks_file_protocol_startup_routing_styles_lazy_chunks_systemjs_and_repeated_worker_creation_without_changing_chats_or_settings = (): string => 'Comprueba el inicio mediante el protocolo file, el enrutamiento, los estilos, los chunks de carga diferida, SystemJS y la creación repetida de Worker sin cambiar chats ni configuración.';

export const StandaloneVerificationPage__copied_diagnostics_may_contain_local_file_paths_in_browser_provided_error_stacks_or_resource_timing_entries = (): string => 'Los diagnósticos copiados pueden contener rutas de archivos locales en pilas de errores o entradas de temporización de recursos proporcionadas por el navegador.';

export const StandaloneVerificationPage__copy_json = (): string => 'Copiar JSON';

export const StandaloneVerificationPage__failed_to_copy_verification_json = ({ errorMessage }: { errorMessage: string }): string => (
  `No se pudo copiar el JSON de verificación independiente: ${errorMessage}`
);

export const StandaloneVerificationPage__run_standalone_verification = (): string => 'Ejecutar verificación independiente';

export const StandaloneVerificationPage__running = (): string => 'Ejecutando…';

export const StandaloneVerificationPage__standalone_verification = (): string => 'Verificación independiente';

export const StandaloneVerificationPage__standalone_verification_json_copied = (): string => 'JSON de verificación independiente copiado';

export const StandaloneVerificationPage__these_checks_require_a_standalone_build_opened_through_file = (): string => 'Estas comprobaciones requieren una compilación independiente abierta mediante file://.';

export const StandaloneVerificationPage__verification_failed_to_run = ({ errorMessage }: { errorMessage: string }): string => (
  `No se pudo ejecutar la verificación independiente: ${errorMessage}`
);

export const StandaloneVerificationPage__verification_summary = ({ status, passed, failed }: { status: string; passed: number; failed: number }): string => (
  `${status} — ${passed} ${passed === 1 ? 'superada' : 'superadas'} / ${failed} ${failed === 1 ? 'fallida' : 'fallidas'}`
);

export const StorageService__an_error_occurred_during_a_storage_operation = (): string => 'Se produjo un error durante una operación de almacenamiento.';

export const StorageTab__active = (): string => 'Activo';

export const StorageTab__active_storage_provider = (): string => 'Proveedor de almacenamiento activo';

export const StorageTab__attachments_will_be_inaccessible = (): string => 'No se podrá acceder a los archivos adjuntos';

export const StorageTab__backup_and_restore = (): string => 'Copia de seguridad y restauración';

export const StorageTab__backup_restore_description = (): string => 'Haz una copia de seguridad de todo el historial de chats y la configuración en un archivo ZIP, o restaura una exportación anterior.';

export const StorageTab__best_effort = (): string => 'Best Effort';

export const StorageTab__browser_declined_persistence = (): string => 'El navegador rechazó la solicitud de almacenamiento persistente. Esto puede ocurrir si el sitio se ha usado poco o si la configuración del navegador lo impide.';

export const StorageTab__checking = (): string => 'Comprobando...';

export const StorageTab__clear_all = (): string => 'Borrar todo';

export const StorageTab__clear_all_conversation_history = (): string => 'Borrar todo el historial de conversaciones';

export const StorageTab__clear_conversation_history = (): string => 'Borrar historial de conversaciones';

export const StorageTab__clear_history = (): string => 'Borrar historial';

export const StorageTab__clear_history_description = (): string => 'Esto eliminará permanentemente todos tus chats y grupos de chats. Se conservarán la configuración y los perfiles de proveedores.';

export const StorageTab__confirm_storage_switch = (): string => 'Confirmar cambio de almacenamiento';

export const StorageTab__confirm_switch_to_storage = ({ storageName }: { storageName: string }): string => (
  `¿Seguro que quieres cambiar a ${storageName}? Se migrarán todos los datos y la aplicación se recargará.`
);

export const StorageTab__copy_link = (): string => 'Copiar enlace';

export const StorageTab__data_cleanup = (): string => 'Limpieza de datos';

export const StorageTab__data_durability = (): string => 'Durabilidad de los datos';

export const StorageTab__delete_all_chats_warning = (): string => '¿Seguro que quieres eliminar TODOS los chats y grupos de chats? Esta acción no se puede deshacer.';

export const StorageTab__enable = (): string => 'Activar';

export const StorageTab__ephemeral = (): string => 'Efímero';

export const StorageTab__ephemeral_description = (): string => 'Almacenamiento solo en memoria. Todos los datos se perderán al recargar la página o cerrar la pestaña. No deja datos persistentes.';

export const StorageTab__error = (): string => 'Error';

export const StorageTab__exclude_attachments = (): string => 'Excluir archivos adjuntos';

export const StorageTab__exclude_chat_history = (): string => 'Excluir historial de chats';

export const StorageTab__exclude_chats = (): string => 'Excluir chats';

export const StorageTab__experimental = (): string => 'Experimental';

export const StorageTab__export_import = (): string => 'Exportar / Importar';

export const StorageTab__export_url_copied = (): string => 'URL de exportación copiada al portapapeles.';

export const StorageTab__failed_to_enable_persistence = ({ errorMessage }: { errorMessage: string }): string => (
  `Se produjo un error al activar el almacenamiento persistente: ${errorMessage}`
);

export const StorageTab__failed_to_generate_export_url = ({ errorMessage }: { errorMessage: string }): string => (
  `No se pudo generar la URL de exportación: ${errorMessage}`
);

export const StorageTab__failed_to_migrate_data = ({ errorMessage }: { errorMessage: string }): string => (
  `No se pudieron migrar los datos. ${errorMessage}`
);

export const StorageTab__generating = (): string => 'Generando...';

export const StorageTab__large_storage_link_warning = (): string => 'Nota: si los datos almacenados son demasiado grandes, es posible que el enlace no se pueda copiar o abrir.';

export const StorageTab__local_storage = (): string => 'Local Storage';

export const StorageTab__local_storage_description = (): string => 'Guarda los datos localmente en el almacenamiento estándar del navegador. Tamaño limitado (5–10 MB). Las imágenes enviadas NO se conservan.';

export const StorageTab__local_storage_loses_attachments = (): string => 'Local Storage no admite almacenamiento permanente de archivos, por lo que los archivos adjuntos actuales dejarán de estar disponibles después del cambio. ¿Seguro que quieres continuar?';

export const StorageTab__manage_data = (): string => 'Gestionar datos';

export const StorageTab__migration_failed = (): string => 'Error de migración';

export const StorageTab__not_supported = (): string => 'No compatible';

export const StorageTab__opfs_description = (): string => 'Guarda los datos localmente en el sistema de archivos de alta capacidad del navegador. Optimizado para grandes volúmenes de datos y archivos adjuntos.';

export const StorageTab__origin_private_file_system = (): string => 'Origin Private File System (OPFS)';

export const StorageTab__persistence_denied = (): string => 'Persistencia denegada';

export const StorageTab__persistent_storage = (): string => 'Almacenamiento persistente';

export const StorageTab__persistent_storage_description = (): string => 'Activa el almacenamiento persistente para evitar que el navegador elimine automáticamente el historial de chats y la configuración cuando haya presión de almacenamiento.';

export const StorageTab__persistent_storage_not_supported = (): string => 'El navegador no admite almacenamiento persistente.';

export const StorageTab__protected = (): string => 'Protegido';

export const StorageTab__recommended = (): string => 'Recomendado';

export const StorageTab__share_url_description = (): string => 'Genera un enlace que contenga todo el historial de chats codificado en Base64 y cópialo al portapapeles.';

export const StorageTab__share_via_url = (): string => 'Compartir mediante URL';

export const StorageTab__storage_management = (): string => 'Gestión del almacenamiento';

export const StorageTab__storage_migration_description = (): string => 'Al cambiar el almacenamiento, todos los chats, grupos de chats y configuraciones se migrarán a la nueva ubicación. El proceso comenzará automáticamente después de confirmar el cambio.';

export const StorageTab__switch_and_lose_attachments = (): string => 'Cambiar y perder archivos adjuntos';

export const StorageTab__switch_and_migrate = (): string => 'Cambiar y migrar';

export const StorageTab__understand = (): string => 'Entendido';

export const StorageTab__unsupported = (): string => 'No compatible';

export const TemporaryModelFolders__help = (): string => "La generación de texto e imágenes comparte estas carpetas en esta página. Al quitar el registro, la carpeta desaparece de ambas listas; se conservan los archivos originales y las copias guardadas en el navegador.";

export const TemporaryModelFolders__title = (): string => "Carpetas de modelos abiertas en esta página";

export const TemporaryModelFolders__unregister = (): string => "Quitar carpeta";

export const TemporaryModelSaveNotice__available_after_page_reload = (): string => "Al guardarlo, este modelo estará disponible después de recargar esta página.";

export const TemporaryModelSaveNotice__close_save_notice = (): string => "Cerrar el aviso de guardado";

export const TemporaryModelSaveNotice__could_not_save_model = (): string => "No se pudo terminar de guardar este modelo.";

export const TemporaryModelSaveNotice__finishing_model_settings = (): string => "Finalizando los ajustes del modelo";

export const TemporaryModelSaveNotice__keep_chatting_while_saving = (): string => "Puedes seguir conversando.";

export const TemporaryModelSaveNotice__model_storage = (): string => "Almacenamiento de modelos";

export const TemporaryModelSaveNotice__save_in_browser = (): string => "Guardar en el navegador";

export const TemporaryModelSaveNotice__save_this_model_in_your_browser = (): string => "¿Guardar este modelo en el navegador?";

export const TemporaryModelSaveNotice__saved_in_your_browser = (): string => "Guardado en el navegador";

export const TemporaryModelSaveNotice__saved_model_available_after_page_reload = (): string => "El modelo guardado estará disponible después de recargar esta página.";

export const TemporaryModelSaveNotice__saving_in_your_browser = (): string => "Guardando en el navegador";

export const TemporaryModelSaveNotice__saving_to_browser = (): string => "Guardando en el navegador";

export const TemporaryModelSaveNotice__use_until_page_reload = (): string => "Usar hasta que se recargue esta página";

export const ThemeToggle__dark_mode = (): string => 'Modo oscuro';

export const ThemeToggle__light_mode = (): string => 'Modo claro';

export const ThemeToggle__system_mode = (): string => 'Modo del sistema';

export const ToolCallDraftItem__generating_tool_call = (): string => 'Generando llamada a herramienta…';

export const ToolCallGroupItem__used_tools = ({ toolNames, remainingCount }: { toolNames: readonly string[]; remainingCount: number }): string => {
  const displayedNames = toolNames.join(', ');
  return remainingCount > 0 ? `Se usaron ${displayedNames} y ${remainingCount} más` : `Se usaron ${displayedNames}`;
};

export const ToolConfigHierarchySettings__access_global_knowledge = (): string => 'Acceder al conocimiento global';

export const ToolConfigHierarchySettings__calculator = (): string => 'Calculadora';
