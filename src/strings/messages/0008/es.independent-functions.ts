export const ImageInfoDisplay__size = (): string => 'Tamaño';

export const ImageInfoDisplay__steps = (): string => 'Pasos';

export const ImageInputControls__add_reference_images = (): string => "Añadir imágenes de referencia";

export const ImageInputControls__change_strength = (): string => "Intensidad del cambio";

export const ImageInputControls__choose_image = (): string => "Elegir imagen";

export const ImageInputControls__choose_png_jpeg_or_webp = (): string => "Elige una imagen PNG, JPEG o WebP que no esté vacía.";

export const ImageInputControls__clipboard_failed = (): string => "Could not read the clipboard. Check browser permissions or focus this area and use Ctrl+V or ⌘V.";

export const ImageInputControls__clipboard_no_image = (): string => "There is no PNG, JPEG or WebP image on the clipboard.";

export const ImageInputControls__clipboard_unavailable = (): string => "Clipboard reading is unavailable. Focus this area and use Ctrl+V or ⌘V instead.";

export const ImageInputControls__drop_image_here = (): string => "Suelta una imagen aquí o elige un archivo";

export const ImageInputControls__expand_image = (): string => "Ampliar imagen";

export const ImageInputControls__image_count = ({ count }: { count: number }): string => `${count} imágenes`;

export const ImageInputControls__initial_image = (): string => "Imagen inicial (imagen a imagen)";

export const ImageInputControls__initial_image_help = (): string => "La imagen inicial se ajusta al tamaño de salida. Una intensidad mayor la cambia más. Los píxeles transparentes usan un fondo blanco.";

export const ImageInputControls__input_images = (): string => "Imágenes de entrada";

export const ImageInputControls__model_support_required = (): string => "Las referencias requieren un modelo entrenado para usarlas. Generar una imagen no demuestra que se hayan usado. Puedes combinar imágenes iniciales y de referencia.";

export const ImageInputControls__move_earlier = (): string => "Mover antes";

export const ImageInputControls__move_later = (): string => "Mover después";

export const ImageInputControls__paste_help = (): string => "Focus this area and paste an image with Ctrl+V or ⌘V. Plain text is not imported.";

export const ImageInputControls__paste_image = (): string => "Paste image";

export const ImageInputControls__preview_unavailable = (): string => "No se pudo mostrar la vista previa. Elige otra imagen.";

export const ImageInputControls__reading_clipboard = (): string => "Reading clipboard…";

export const ImageInputControls__reference_images = (): string => "Imágenes de referencia (condicionamiento)";

export const ImageInputControls__reference_images_help = (): string => "Las imágenes de referencia se pasan al modelo en este orden. La compatibilidad con imágenes varía según el modelo.";

export const ImageInputControls__remove = (): string => "Quitar";

export const ImageInputControls__replace_image = (): string => "Reemplazar";

export const ImageLoraControls__add_adapter = (): string => "Añadir adaptador";

export const ImageLoraControls__choose_adapters_for_selected_model = (): string => 'Elige adaptadores para el modelo seleccionado. Generar una imagen no confirma que se haya aplicado LoRA. Activa el modo de depuración para ver los registros. Esta selección no se guarda.';

export const ImageLoraControls__choose_files = (): string => 'Elegir archivos';

export const ImageLoraControls__choose_saved_adapter = (): string => "Elegir un adaptador guardado";

export const ImageLoraControls__choose_up_to_16_gguf_or_safetensors_files = (): string => 'Elige hasta 16 archivos GGUF o safetensors que no estén vacíos.';

export const ImageLoraControls__enabled = (): string => 'Activado';

export const ImageLoraControls__lora_adapters = (): string => 'LoRA';

export const ImageLoraControls__remove = (): string => 'Quitar';

export const ImageLoraControls__saved_adapter_compatibility_unverified = (): string => "No se ha verificado la compatibilidad con el modelo seleccionado. Los adaptadores solo se añaden cuando los eliges.";

export const ImageLoraControls__saved_adapters = (): string => "Adaptadores guardados";

export const ImageLoraControls__selected_adapters = ({ count }: { count: number }): string => `${count} activadas`;

export const ImageLoraControls__strength = (): string => 'Intensidad';

export const ImageModelCatalog__checking_saved_models = (): string => 'Comprobando modelos guardados. Las descargas estarán disponibles al terminar.';

export const ImageModelCatalog__download_queue = (): string => "Cola de descargas";

export const ImageModelCatalog__int8_convrot_download_and_use_are_unavailable = (): string => 'El motor de imágenes actual no admite INT8 ConvRot. Esta configuración no se puede descargar ni usar en la aplicación.';

export const ImageModelCatalog__optional_lora = (): string => "LoRA opcional";

export const ImageModelCatalog__queued = (): string => "En cola";

export const ImageModelCatalog__recommended = (): string => 'Recomendado';

export const ImageModelCatalog__reference_style_lora_help = (): string => "Adaptador de referencia de estilo/edición para Krea 2 Turbo. Requiere una imagen de referencia. Tras descargarlo, añádelo en los controles de LoRA. Su aplicación nativa no está verificada.";

export const ImageModelCatalog__saved_choose_in_lora_controls = (): string => "Guardado: elige en los controles de LoRA";

export const ImageModelCatalog__update_the_image_engine_to_use_this_quantization = (): string => 'Actualiza el motor de generación de imágenes para descargar y usar esta cuantización en la aplicación.';

export const ImageModelLocalFileRecovery__add_image_model_files_then_select_the_model = (): string => 'Add image model files already on your device or link their folder, then select the model in image generation.';

export const ImageModelLocalFileRecovery__could_not_open_local_image_model_files = (): string => 'Could not open the local image model files.';

export const ImageModelNumberInput__automatic = (): string => 'Automático';

export const ImageModelNumberInput__fixed = (): string => 'Fijo';

export const ImageModelNumberInput__model_recommended_value = (): string => 'Recomendación del modelo';

export const ImageModelNumberInput__naidan_standard_value = (): string => 'Valor estándar de Naidan';

export const ImageModelPicker__choose_a_model = (): string => "Elegir un modelo";

export const ImageModelPicker__search_choices = (): string => "Buscar opciones";

export const ImageModelPicker__use_built_in_component = (): string => 'Usar el componente integrado';

export const ImageNumberPreferenceMenu__change_with_model = (): string => 'Cambiar según el modelo';

export const ImageNumberPreferenceMenu__keep_using_this_number = (): string => 'Seguir usando este valor';

export const ImagePendingHistory__discard = (): string => "Descartar datos sin guardar";

export const ImagePendingHistory__discard_warning = (): string => "¿Quieres descartar esta imagen sin guardar? Las imágenes guardadas no se eliminarán.";

export const ImagePendingHistory__download_image = (): string => "Descargar imagen";

export const ImagePendingHistory__save_without_generating_again = (): string => "Vuelve a guardar las imágenes originales sin generarlas de nuevo. Las imágenes sin guardar se perderán al cerrar esta pestaña.";

export const ImagePendingHistory__unsaved_images = (): string => "Imágenes sin guardar";

export const ImagePendingRuns__completion_unconfirmed = (): string => "Finalización sin confirmar: guardar no marca esta ejecución como exitosa.";

export const ImagePendingRuns__discard_pending_save = (): string => "Descartar guardado pendiente";

export const ImagePendingRuns__discard_warning = (): string => "¿Descartar este guardado pendiente? Los datos sin guardar se perderán. Las imágenes guardadas no se eliminan.";

export const ImagePendingRuns__download_image = (): string => "Descargar imagen";

export const ImagePendingRuns__run_information_pending = (): string => "La información de la generación no se ha guardado. Los datos de la imagen podrían estar guardados.";

export const ImagePendingRuns__save_without_generating_again = (): string => "Reintenta guardar en el almacenamiento original sin volver a generar. Los datos sin guardar se pierden al cerrar esta pestaña.";

export const ImagePendingRuns__unsaved_runs = (): string => "Generaciones sin guardar";

export const ImageRecoveredOutputs__discard_image = (): string => "Descartar imagen recuperada";

export const ImageRecoveredOutputs__discard_warning = (): string => "¿Descartar esta imagen recuperada de la memoria? Las imágenes ya guardadas no se eliminarán. Espera a que termine cualquier guardado en curso.";

export const ImageRecoveredOutputs__download_image = (): string => "Descargar imagen";

export const ImageRecoveredOutputs__managed_by_pending_run = (): string => "Esta imagen pertenece a una ejecución sin guardar. Usa el panel de ejecuciones sin guardar para reintentar el guardado o descartar la ejecución.";

export const ImageRecoveredOutputs__recovery_explanation = (): string => "Se recibieron todos los datos de la imagen, pero no se pudo confirmar que la generación terminara. Guardar o descargar estas imágenes no marca la ejecución como exitosa. Los datos se conservan al cerrar el espacio de trabajo, pero no al cerrar esta pestaña del navegador.";

export const ImageRecoveredOutputs__unconfirmed = (): string => "Finalización sin confirmar";

export const ImageRecoveredOutputs__unconfirmed_images = (): string => "Imágenes recuperadas — finalización sin confirmar";

export const ImageRemoteModelConfiguration__select_automatically = (): string => "Seleccionar automáticamente";

export const ImageRepositoryImport__choose_files = (): string => "Elegir archivos de modelo";

export const ImageRepositoryImport__drop_help = (): string => "Arrastra aquí una carpeta de modelos o archivos GGUF o safetensors.";

export const ImageSamplingReceipt__name_not_reported = (): string => 'Nombre no registrado';

export const ImageSamplingReceipt__used_for_generation = (): string => 'Usado para la generación';

export const ImageVaeTileSizeInput__automatic = (): string => 'Automático';

export const ImageVaeTileSizeInput__fixed = (): string => 'Fijo';

export const ImportExportModal__add_new = (): string => 'Añadir nuevo';

export const ImportExportModal__also_in_this_zip = (): string => "También en este ZIP";

export const ImportExportModal__analyzing_file = (): string => 'Analizando archivo...';

export const ImportExportModal__append_keeps_current_data = (): string => 'Añade elementos nuevos del archivo ZIP manteniendo intactos los datos actuales.';

export const ImportExportModal__append_merge = (): string => 'Añadir (Fusionar)';

export const ImportExportModal__append_preset = (): string => 'Añadir preajuste';

export const ImportExportModal__append_restores_initial_settings = (): string => 'Si aún usas la configuración inicial, la opción Añadir también restaura la configuración del ZIP.';

export const ImportExportModal__back = (): string => 'Atrás';

export const ImportExportModal__back_to_menu = (): string => '← Volver al menú';

export const ImportExportModal__base64_contains_the_same_zip_data_without_a_url = (): string => "Prepare the same selected ZIP data as a Base64 string, then copy it. The data is not placed in a URL.";

export const ImportExportModal__base64_copied = (): string => "Base64 copied.";

export const ImportExportModal__base64_string = (): string => "Base64 string";

export const ImportExportModal__cancel = (): string => 'Cancelar';

export const ImportExportModal__chat_count = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'chat' : 'chats'}`;

export const ImportExportModal__chat_title_prefix = (): string => 'Prefijo del título del chat';

export const ImportExportModal__chats = (): string => 'Chats';

export const ImportExportModal__compressing_data = (): string => 'Comprimiendo datos...';

export const ImportExportModal__content_preview = (): string => 'Vista previa del contenido';

export const ImportExportModal__copy_base64 = (): string => "Copy Base64";

export const ImportExportModal__copy_zip_as_base64 = (): string => "Copy ZIP as Base64";

export const ImportExportModal__could_not_copy_base64 = (): string => "Could not copy Base64.";

export const ImportExportModal__could_not_prepare_base64 = (): string => "Could not prepare Base64.";

export const ImportExportModal__could_not_read_base64_zip = (): string => "Could not read the ZIP from Base64.";

export const ImportExportModal__custom_click_to_reset = (): string => 'Personalizado (haz clic para restablecer)';

export const ImportExportModal__default_marker = (): string => '(Predeterminado)';

export const ImportExportModal__default_model = (): string => 'Modelo predeterminado';

export const ImportExportModal__download_full_backup = (): string => "Descarga una copia de seguridad ZIP de tus datos de Naidan.";

export const ImportExportModal__download_zip = (): string => 'Descargar ZIP';

export const ImportExportModal__drop_one_zip_at_a_time = (): string => 'Suelta un solo archivo ZIP a la vez.';

export const ImportExportModal__error = (): string => 'Error';

export const ImportExportModal__exclude_chat_files = (): string => "Excluir archivos de chat";

export const ImportExportModal__exclude_chat_history = (): string => 'Excluir historial de chats';

export const ImportExportModal__exclude_chats = (): string => 'Excluir chats';

export const ImportExportModal__experimental = (): string => 'Experimental';

export const ImportExportModal__export = (): string => 'Exportar';

export const ImportExportModal__export_failed = (): string => 'Error de exportación';

export const ImportExportModal__export_now = (): string => 'Exportar ahora';

export const ImportExportModal__export_options = (): string => 'Opciones de exportación';

export const ImportExportModal__export_successful = (): string => '¡Exportación completada correctamente!';

export const ImportExportModal__failed_to_analyze_file = (): string => 'No se pudo analizar el archivo';

export const ImportExportModal__filename_tag_example = (): string => 'p. ej., before-update';

export const ImportExportModal__filename_tag_optional = (): string => 'Etiqueta del nombre de archivo (Opcional)';

export const ImportExportModal__files = (): string => 'Archivos';

export const ImportExportModal__folders = (): string => "Carpetas";

export const ImportExportModal__global_system_prompt = (): string => 'Prompt del sistema global';

export const ImportExportModal__group_name_prefix = (): string => 'Prefijo del nombre del grupo';

export const ImportExportModal__groups = (): string => 'Grupos';

export const ImportExportModal__ignore = (): string => 'Ignorar';

export const ImportExportModal__image_generation_data = (): string => "Datos de generación de imágenes";

export const ImportExportModal__image_generation_files_are_still_included = (): string => "El ZIP sigue incluyendo los archivos usados por las generaciones de imágenes guardadas.";

export const ImportExportModal__import = (): string => 'Importar';

export const ImportExportModal__import_export = (): string => 'Importar / Exportar';

export const ImportExportModal__import_failed = (): string => 'Error de importación';

export const ImportExportModal__import_successful = (): string => '¡Importación completada correctamente!';

export const ImportExportModal__importing_data = (): string => 'Importando datos...';

export const ImportExportModal__keep_current = (): string => 'Mantener actual';

export const ImportExportModal__linked_folders_need_access_on_this_device = (): string => "Los archivos de las carpetas vinculadas permanecen en esas carpetas. Para usar los enlaces restaurados, se necesita acceso a las carpetas desde este dispositivo.";

export const ImportExportModal__lm_parameters = (): string => 'Parámetros del LM (temperatura, etc.)';

export const ImportExportModal__mode_and_data_strategy = (): string => 'Modo y estrategia de datos';

export const ImportExportModal__model_graph_definitions = (): string => "Definiciones de grafos de modelos";

export const ImportExportModal__next = (): string => 'Siguiente';

export const ImportExportModal__no_settings_or_profiles = (): string => 'No se encontraron configuraciones ni perfiles en esta copia de seguridad.';

export const ImportExportModal__output_filename = (): string => 'Nombre del archivo de salida';

export const ImportExportModal__overwrite = (): string => 'Sobrescribir';

export const ImportExportModal__paste_base64_to_import = (): string => "Paste Base64 to import";

export const ImportExportModal__paste_the_base64_zip_to_review_before_importing = (): string => "Paste the copied Base64 string. Review the restored ZIP and import settings before importing.";

export const ImportExportModal__portable_data = (): string => 'Datos portátiles';

export const ImportExportModal__prepare_base64 = (): string => "Prepare Base64";

export const ImportExportModal__preparing_base64 = (): string => "Preparing Base64…";

export const ImportExportModal__profiles = (): string => 'Perfiles';

export const ImportExportModal__provider_profiles = (): string => 'Perfiles de proveedores';

export const ImportExportModal__read_base64 = (): string => "Read Base64";

export const ImportExportModal__ready_to_export = (): string => 'Listo para exportar';

export const ImportExportModal__replace_clears_current_data = (): string => "Borra los chats, ajustes, flujos de trabajo, datos de generación de imágenes, carpetas del navegador, vínculos a carpetas, definiciones de grafos de modelos y conexiones RPC actuales. Después, restaura los datos del ZIP. Se eliminan los elementos actuales que falten en el ZIP.";

export const ImportExportModal__replace_restore = (): string => 'Reemplazar (Restaurar)';

export const ImportExportModal__restore_if_initial = (): string => 'Restaurar si no se ha cambiado';

export const ImportExportModal__restore_preset = (): string => 'Restaurar preajuste';

export const ImportExportModal__rpc_connections = (): string => "Conexiones RPC";

export const ImportExportModal__rpc_private_keys_stay_in_the_original_browser = (): string => "Las claves privadas de RPC permanecen en el navegador que las creó.";

export const ImportExportModal__settings_and_profiles = (): string => 'Configuración y perfiles';

export const ImportExportModal__title_generation_model = (): string => 'Modelo de generación de títulos';

export const ImportExportModal__untitled_chat = (): string => 'Chat sin título';

export const ImportExportModal__upload_backup_to_restore_or_merge = (): string => 'Selecciona un ZIP de copia de seguridad o suéltalo aquí para restaurar o combinar tus datos.';

export const ImportExportModal__url_and_http_headers = (): string => 'URL y encabezados HTTP';

export const ImportExportModal__verifying_integrity = (): string => 'Verificando integridad...';

export const ImportExportModal__view_in_file_explorer = (): string => 'Ver en el explorador de archivos';

export const ImportExportModal__workflow_run_history = (): string => "Historial de ejecuciones de flujos de trabajo";

export const ImportExportModal__workflows = (): string => "Flujos de trabajo";

export const ImportExportModal__zip_may_include_connection_credentials = (): string => "El ZIP puede contener credenciales de tus ajustes de conexión.";

export const ImportExportService__export_dump_failed = (): string => 'Error al exportar el volcado';

export const ImportExportService__invalid_zip_file = (): string => 'Archivo ZIP no válido';

export const LanguageSelector__language = (): string => 'Idioma';

export const LauncherSettings__could_not_save_display_settings = (): string => 'No se pudo guardar la configuración de visualización. Vuelve a intentarlo.';

export const LauncherSettings__only_changes_visibility_on_home_and_in_the_launcher = (): string => 'Solo cambia la visibilidad en Inicio y en el lanzador.';

export const LauncherSettings__show_unimplemented_launcher_entries = (): string => 'Mostrar elementos del lanzador aún no implementados';

export const LlamaCppBrowserArchitectureSettings__applies_on_next_qwen4_use = (): string => 'Se aplica la próxima vez que uses un modelo Qwen4 compatible. Si la generación se vuelve mucho más lenta, prueba a desactivar este ajuste.';

export const LlamaCppBrowserArchitectureSettings__could_not_save_optimization_settings = (): string => 'No se ha podido guardar la configuración de optimización de la inferencia.';

export const LlamaCppBrowserArchitectureSettings__optimize_qwen4_inference = (): string => 'Optimizar la inferencia de Qwen4';

export const LlamaCppBrowserDeletionDialog__also_delete_shared_multimodal_files = (): string => "Eliminar también los archivos multimodales compartidos";

export const LlamaCppBrowserDeletionDialog__other_variants_will_lose_multimodal_support = (): string => "Otras variantes de este repositorio también usan estos archivos y perderán la compatibilidad multimodal.";

export const LlamaCppBrowserDownloadDestination__browser_storage = (): string => 'Almacenamiento del navegador (OPFS)';

export const LlamaCppBrowserDownloadDestination__download_to = (): string => 'Descargar en';

export const LlamaCppBrowserDownloadDestination__linked_folder = (): string => 'Carpeta vinculada';

export const LlamaCppBrowserDownloadDestination__not_linked = (): string => 'Not linked';

export const LlamaCppBrowserDownloadDestination__reconnect_in_folder_settings = (): string => 'Open Link folder beside a download destination to reconnect.';

export const LlamaCppBrowserDownloadSources__copy_failed = (): string => "No se pudo copiar. Selecciona la URL para copiarla manualmente.";

export const LlamaCppBrowserDownloadSources__copy_url = (): string => "Copiar URL";

export const LlamaCppBrowserDownloadSources__current_file = (): string => "Archivo actual";

export const LlamaCppBrowserDownloadSources__files_and_sources = (): string => "Archivos y fuentes de descarga";

export const LlamaCppBrowserDownloadSources__request_urls_help = (): string => "Estas son las URL de archivo que solicita Naidan.";

export const LlamaCppBrowserDownloadSources__revision = (): string => "Revisión";

export const LlamaCppBrowserDownloadSources__url_copied = (): string => "URL copiada.";

export const LlamaCppBrowserErrorDetails__copied = (): string => "Copiado";

export const LlamaCppBrowserErrorDetails__copy_details = (): string => "Copiar detalles";

export const LlamaCppBrowserErrorDetails__copy_failed_select_the_text = (): string => "No se pudo copiar. Selecciona el texto para copiarlo.";

export const LlamaCppBrowserErrorDetails__details = (): string => "Detalles";
