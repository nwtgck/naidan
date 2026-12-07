export const fileExplorer__addition_count = ({ count }: { count: number }): string => `${count.toLocaleString()} ${count === 1 ? 'adición' : 'adiciones'}`;

export const fileExplorer__analyzing_zip = (): string => 'Analizando archivo ZIP…';

export const fileExplorer__archive_name = (): string => 'Nombre del archivo';

export const fileExplorer__binary_file = (): string => 'Archivo binario';

export const fileExplorer__blocked_count = ({ count }: { count: number }): string => `${count.toLocaleString()} ${count === 1 ? 'bloqueado' : 'bloqueados'}`;

export const fileExplorer__browse_archive_contents = (): string => "Ver contenido";

export const fileExplorer__byte_count = ({ count }: { count: number }): string => `${count.toLocaleString()} ${count === 1 ? 'byte' : 'bytes'}`;

export const fileExplorer__cannot_be_placed = (): string => 'No se puede colocar';

export const fileExplorer__chat_file_system = (): string => 'Sistema de archivos del chat';

export const fileExplorer__close = (): string => 'Cerrar';

export const fileExplorer__close_preview = (): string => 'Cerrar vista previa';

export const fileExplorer__column_view = (): string => 'Vista en columnas';

export const fileExplorer__copy = (): string => 'Copiar';

export const fileExplorer__could_not_save_file = (): string => 'No se pudo guardar el archivo.';

export const fileExplorer__create = (): string => 'Crear';

export const fileExplorer__creating_archive = (): string => 'Creando…';

export const fileExplorer__cut = (): string => 'Cortar';

export const fileExplorer__delete = (): string => 'Eliminar';

export const fileExplorer__delete_confirmation = ({ label }: { label: string }): string => `¿Seguro que quieres eliminar ${label} permanentemente? Esta acción no se puede deshacer.`;

export const fileExplorer__delete_file = (): string => 'Eliminar archivo';

export const fileExplorer__delete_folder = (): string => 'Eliminar carpeta';

export const fileExplorer__delete_items = (): string => 'Eliminar elementos';

export const fileExplorer__discard_changes = (): string => 'Descartar cambios';

export const fileExplorer__download = (): string => 'Descargar';

export const fileExplorer__download_directory = (): string => 'Descargar directorio';

export const fileExplorer__edit_as_text = (): string => 'Editar como texto';

export const fileExplorer__edit_source = (): string => 'Editar código fuente';

export const fileExplorer__empty = (): string => 'Vacío';

export const fileExplorer__empty_folder = (): string => 'Esta carpeta está vacía';

export const fileExplorer__enter_a_name_for_the_new_file = (): string => 'Introduce un nombre para el nuevo archivo:';

export const fileExplorer__enter_a_name_for_the_new_folder = (): string => 'Introduce un nombre para la nueva carpeta:';

export const fileExplorer__enter_the_file_path = (): string => 'Introduce la ruta en este explorador de archivos.';

export const fileExplorer__entry_info = ({ name, kind, size, path }: { name: string; kind: string; size: string; path: string }): string => `${name}\nTipo: ${kind}\nTamaño: ${size}\nRuta: ${path}`;

export const fileExplorer__exclude_items = (): string => 'Excluir elementos';

export const fileExplorer__exclude_items_help = (): string => 'Elige archivos o subdirectorios para excluir. Al excluir un directorio también se excluye todo su contenido.';

export const fileExplorer__existing = (): string => 'Existente';

export const fileExplorer__extract_and_place = (): string => 'Extraer y colocar';

export const fileExplorer__extract_and_place_description = (): string => 'Extrae el contenido del archivo sin conservar el archivo ZIP.';

export const fileExplorer__failed_to_copy_items = ({ errorMessage }: { errorMessage: string }): string => `No se pudieron copiar los elementos: ${errorMessage}`;

export const fileExplorer__failed_to_create_file = ({ errorMessage }: { errorMessage: string }): string => `No se pudo crear el archivo: ${errorMessage}`;

export const fileExplorer__failed_to_create_folder = ({ errorMessage }: { errorMessage: string }): string => `No se pudo crear la carpeta: ${errorMessage}`;

export const fileExplorer__failed_to_delete = ({ errorMessage }: { errorMessage: string }): string => `No se pudo eliminar: ${errorMessage}`;

export const fileExplorer__failed_to_download = ({ errorMessage }: { errorMessage: string }): string => `No se pudo descargar: ${errorMessage}`;

export const fileExplorer__failed_to_load_directory = ({ errorMessage }: { errorMessage: string }): string => `No se pudo cargar el directorio: ${errorMessage}`;

export const fileExplorer__failed_to_load_exclusion_suggestions = (): string => 'No se pudieron cargar las sugerencias de exclusión';

export const fileExplorer__failed_to_move_items = ({ errorMessage }: { errorMessage: string }): string => `No se pudieron mover los elementos: ${errorMessage}`;

export const fileExplorer__failed_to_rename = ({ errorMessage }: { errorMessage: string }): string => `No se pudo cambiar el nombre: ${errorMessage}`;

export const fileExplorer__failed_to_upload_files = ({ errorMessage }: { errorMessage: string }): string => `No se pudieron subir los archivos: ${errorMessage}`;

export const fileExplorer__file = (): string => 'Archivo';

export const fileExplorer__file_explorer_opfs = (): string => 'Explorador de archivos (OPFS)';

export const fileExplorer__file_information = (): string => 'Información del archivo';

export const fileExplorer__file_is_empty = (): string => 'Este archivo está vacío.';

export const fileExplorer__file_is_too_large_to_preview = (): string => 'El archivo es demasiado grande para previsualizarlo';

export const fileExplorer__file_saved = (): string => 'Archivo guardado';

export const fileExplorer__file_tree = (): string => 'Árbol de archivos';

export const fileExplorer__file_view = (): string => 'Árbol y contenido';

export const fileExplorer__filter_by_name = (): string => 'Filtrar por nombre...';

export const fileExplorer__folder = (): string => 'Carpeta';

export const fileExplorer__folder_is_no_longer_available = (): string => 'Esta carpeta ya no está disponible. Puede que se haya movido, eliminado o que el navegador haya revocado el acceso.';

export const fileExplorer__format = (): string => 'Formato';

export const fileExplorer__get_info = (): string => 'Obtener información';

export const fileExplorer__go_back = (): string => 'Volver';

export const fileExplorer__hide_preview = (): string => 'Ocultar vista previa';

export const fileExplorer__icon_view = (): string => 'Vista de iconos';

export const fileExplorer__invalid_file_path = (): string => 'Ruta de archivo no válida';

export const fileExplorer__item_count_label = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'elemento' : 'elementos'}`;

export const fileExplorer__list_view = (): string => 'Vista de lista';

export const fileExplorer__load_anyway = (): string => 'Cargar de todos modos';

export const fileExplorer__locked_click_to_unlock = (): string => 'Bloqueado — haz clic para desbloquear';

export const fileExplorer__maximize_editor = (): string => 'Maximizar editor';

export const fileExplorer__merge_count = ({ count }: { count: number }): string => `${count.toLocaleString()} ${count === 1 ? 'fusión' : 'fusiones'}`;

export const fileExplorer__modified = (): string => 'Modificado';

export const fileExplorer__modified_label = (): string => 'Modificado:';

export const fileExplorer__name = (): string => 'Nombre';

export const fileExplorer__new_file = (): string => 'Nuevo archivo';

export const fileExplorer__new_file_unlock_to_enable = (): string => 'Nuevo archivo (desbloquea para activar)';

export const fileExplorer__new_folder = (): string => 'Nueva carpeta';

export const fileExplorer__new_folder_unlock_to_enable = (): string => 'Nueva carpeta (desbloquea para activar)';

export const fileExplorer__next_zip = (): string => 'Siguiente ZIP';

export const fileExplorer__no_file_preview = (): string => 'No hay vista previa para este archivo.';

export const fileExplorer__no_matching_items = (): string => 'No hay elementos coincidentes';

export const fileExplorer__not_changed_yet = (): string => 'Aún no se ha modificado';

export const fileExplorer__open = (): string => 'Abrir';

export const fileExplorer__open_in_transcription = (): string => 'Abrir en transcripción';

export const fileExplorer__optional = (): string => 'Opcional';

export const fileExplorer__overwrite_count = ({ count }: { count: number }): string => `${count.toLocaleString()} ${count === 1 ? 'sobrescritura' : 'sobrescrituras'}`;

export const fileExplorer__paste = (): string => 'Pegar';

export const fileExplorer__place_contents_here = (): string => 'Colocar el contenido aquí';

export const fileExplorer__place_contents_here_description = ({ name }: { name: string }): string => `No crees ${name}/; coloca su contenido directamente aquí.`;

export const fileExplorer__place_directory_itself = (): string => 'Colocar el propio directorio';

export const fileExplorer__place_directory_itself_description = ({ name }: { name: string }): string => `Crea ${name}/ y coloca el contenido dentro.`;

export const fileExplorer__place_zip_file_as_is = (): string => 'Colocar el archivo ZIP tal cual';

export const fileExplorer__place_zip_file_as_is_description = (): string => 'Guarda el archivo sin extraerlo.';

export const fileExplorer__placement_method = (): string => 'Método de colocación';

export const fileExplorer__placement_preview = (): string => 'Vista previa de colocación';

export const fileExplorer__planned_addition = (): string => 'Se añadirá';

export const fileExplorer__planned_merge = (): string => 'Se fusionará';

export const fileExplorer__planned_overwrite = (): string => 'Se sobrescribirá';

export const fileExplorer__preview = (): string => 'Vista previa';

export const fileExplorer__read_only = (): string => 'Solo lectura';

export const fileExplorer__refresh = (): string => 'Actualizar';

export const fileExplorer__relative_path = (): string => 'Introduce una ruta relativa';

export const fileExplorer__rename = (): string => 'Cambiar nombre';

export const fileExplorer__restore_editor_size = (): string => 'Restaurar tamaño del editor';

export const fileExplorer__root_directory_handling = ({ name }: { name: string }): string => `Cómo tratar ${name}/`;

export const fileExplorer__save = (): string => 'Guardar';

export const fileExplorer__save_as = (): string => 'Guardar como';

export const fileExplorer__save_changes_before_leaving = (): string => '¿Guardar los cambios antes de salir?';

export const fileExplorer__search = (): string => 'Buscar';

export const fileExplorer__select_a_file = (): string => 'Selecciona un archivo';

export const fileExplorer__select_all = (): string => 'Seleccionar todo';

export const fileExplorer__selected_count_label = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'seleccionado' : 'seleccionados'}`;

export const fileExplorer__show_preview = (): string => 'Mostrar vista previa';

export const fileExplorer__size = (): string => 'Tamaño';

export const fileExplorer__size_label = (): string => 'Tamaño:';

export const fileExplorer__status = (): string => 'Estado';

export const fileExplorer__type = (): string => 'Tipo';

export const fileExplorer__type_to_narrow_results = (): string => 'Escribe para acotar los resultados';

export const fileExplorer__unlock_to_enable = (): string => 'Desbloquea para activar';

export const fileExplorer__unlocked_click_to_lock = (): string => 'Desbloqueado — haz clic para bloquear';

export const fileExplorer__unsupported_items_were_skipped = ({ count }: { count: number }): string => `Se ${count === 1 ? 'omitió' : 'omitieron'} ${count.toLocaleString()} ${count === 1 ? 'elemento no compatible' : 'elementos no compatibles'}.`;

export const fileExplorer__upload_files = (): string => 'Subir archivos';

export const fileExplorer__upload_files_unlock_to_enable = (): string => 'Subir archivos (desbloquea para activar)';

export const fileExplorer__uploading = (): string => 'Subiendo…';

export const fileExplorer__view_bytes = (): string => "Ver bytes";

export const fileExplorer__view_source = (): string => 'Ver código fuente';

export const fileExplorer__zip_archive = (): string => 'Archivo ZIP';

export const fileExplorer__zip_cannot_be_extracted = (): string => 'Este archivo no se puede extraer. Aun así, se puede subir como archivo ZIP.';

export const fileExplorer__zip_file_upload = (): string => 'Subir archivo ZIP';

export const fileExplorer__zip_upload_preview_outdated = (): string => 'El destino cambió, por lo que se actualizó la vista previa.';

export const formatSettingsSourceLabel__default = (): string => 'Predeterminado';

export const formatSettingsSourceLabel__none = (): string => 'Ninguno';

export const formatSettingsSourceLabel__value_from_chat = ({ value }: { value: string }): string => `Chat: ${value}`;

export const formatSettingsSourceLabel__value_from_global = ({ value }: { value: string }): string => `Global: ${value}`;

export const formatSettingsSourceLabel__value_from_group = ({ value }: { value: string }): string => `Grupo de chats: ${value}`;

export const imageBenchmark__archive_saved = (): string => "ZIP de medición guardado";

export const imageBenchmark__available_models = (): string => "Configuraciones de modelos locales";

export const imageBenchmark__cancelled = (): string => "Cancelado";

export const imageBenchmark__check_plan = (): string => "Selecciona modelos completos y ajustes válidos (máximo 100 ejecuciones y semilla fija). Borra resultados anteriores antes de repetir.";

export const imageBenchmark__cold = (): string => "Worker nuevo";

export const imageBenchmark__cold_then_warm = (): string => "Primero nuevo, después conservar por modelo";

export const imageBenchmark__cooldown = (): string => "Pausa antes de cada ejecución (segundos)";

export const imageBenchmark__defaults_help = (): string => "Tamaño, pasos, textos y semilla siguen siendo comunes salvo cambios individuales. Los mismos pasos no implican igual trabajo o calidad. Los argumentos del modelo aparecen en la solicitud efectiva.";

export const imageBenchmark__diagnostics = (): string => 'Diagnóstico';

export const imageBenchmark__download_zip = (): string => "Descargar ZIP de medición";

export const imageBenchmark__effective_request = (): string => "Solicitud efectiva y archivos";

export const imageBenchmark__elapsed = (): string => "Tiempo";

export const imageBenchmark__environment_notes = (): string => "Notas del entorno (equipo, energía, otras tareas)";

export const imageBenchmark__export_privacy = (): string => "El ZIP contiene nombres de archivos, ajustes, argumentos, notas e imágenes opcionales. Revísalo antes de compartir. Los textos se omiten por defecto.";

export const imageBenchmark__exporting = (): string => "Creando ZIP…";

export const imageBenchmark__failed = (): string => "Error";

export const imageBenchmark__fairness = (): string => "Se libera el modelo normal antes de medir y los Workers al cambiar de modelo. No se controlan cachés del navegador/SO, otras apps, temperatura ni recuperación de memoria GPU.";

export const imageBenchmark__fresh_each = (): string => "Worker nuevo en cada ejecución";

export const imageBenchmark__freshness_warning = (): string => "La reutilización difiere del plan; revisa los registros.";

export const imageBenchmark__include_input_images_in_zip = (): string => "Incluir las imágenes de entrada originales en el ZIP";

export const imageBenchmark__include_prompts = (): string => "Incluir textos en los ajustes exportados";

export const imageBenchmark__introduction = (): string => "Ejecuta modelos locales en secuencia y compara Workers nuevos y retenidos. Nada comienza hasta pulsar Iniciar.";

export const imageBenchmark__keep_images = (): string => "Conservar PNG finales para el archivo";

export const imageBenchmark__limits = (): string => "Hasta 100 ejecuciones por lote. Los PNG tienen un límite total de 128 MiB; las omisiones se registran. Los resultados quedan en memoria hasta exportarlos.";

export const imageBenchmark__listed_order = (): string => "Orden mostrado";

export const imageBenchmark__model_load = (): string => "Carga del modelo";

export const imageBenchmark__model_sampling_defaults = (): string => "Usar guidance y muestreador del modelo";

export const imageBenchmark__new_measurement = (): string => "Borrar resultados para otra medición";

export const imageBenchmark__no_models = (): string => "No hay modelos de imagen locales. Impórtalos o descárgalos en Generar.";

export const imageBenchmark__order = (): string => "Orden de modelos";

export const imageBenchmark__override = (): string => "Cambiar";

export const imageBenchmark__overrides = (): string => "Ajustes por modelo";

export const imageBenchmark__protocol = (): string => "Protocolo de medición";

export const imageBenchmark__queued = (): string => "En cola";

export const imageBenchmark__results = (): string => "Resultados de medición";

export const imageBenchmark__reverse_order = (): string => "Orden inverso";

export const imageBenchmark__run = (): string => "Ejecución";

export const imageBenchmark__running = (): string => "Ejecutando";

export const imageBenchmark__runs_per_model = (): string => "Ejecuciones por modelo (incluida la primera)";

export const imageBenchmark__sampling = (): string => "Muestreo";

export const imageBenchmark__select_all = (): string => "Seleccionar todos los disponibles";

export const imageBenchmark__select_none = (): string => "Quitar selección";

export const imageBenchmark__shared_settings = (): string => "Ajustes comunes";

export const imageBenchmark__skipped = (): string => "Omitido";

export const imageBenchmark__start = (): string => "Iniciar medición";

export const imageBenchmark__stop = (): string => "Detener y liberar Worker";

export const imageBenchmark__succeeded = (): string => "Correcto";

export const imageBenchmark__timeout = (): string => "Tiempo límite por ejecución (segundos; 0 = sin límite)";

export const imageBenchmark__unavailable_components = (): string => "Componentes incompletos o incompatibles";

export const imageBenchmark__warm = (): string => "Worker retenido";

export const imageComposition__add = (): string => "Añadir solicitud";

export const imageComposition__append = (): string => "Añadir a la lista";

export const imageComposition__assign = (): string => "Asignar configuración actual del modelo";

export const imageComposition__assigned = (): string => "Asignada";

export const imageComposition__auto = (): string => "Automático";

export const imageComposition__copy_example = ({ format }: { format: string }): string => `Copiar ejemplo ${format}`;

export const imageComposition__down = (): string => "Bajar";

export const imageComposition__download_results = (): string => "Descargar resultados en ZIP";

export const imageComposition__duplicate = (): string => "Duplicar";

export const imageComposition__export_notice = (): string => "¿Descargar todas las imágenes confirmadas y guardadas de esta operación, incluidas las archivadas? Se excluyen entradas, vistas previas, conexiones y rutas de modelos. Se incluyen prompts y parámetros. Este ZIP incluye las imágenes guardadas disponibles al iniciar el guardado. Las imágenes que se completen después se pueden guardar en el siguiente ZIP.";

export const imageComposition__generate = (): string => "Generar todas las solicitudes";

export const imageComposition__help = (): string => "Cada solicitud hereda los ajustes compartidos salvo los sobrescritos. Se ejecutan en orden y se detienen ante un error o cancelación.";

export const imageComposition__inherit = (): string => "Usar ajuste compartido";

export const imageComposition__input_examples = (): string => "Formato de entrada y ejemplos";

export const imageComposition__input_models_help = (): string => "Para usar otra configuración de modelos, añade uiModelConfigurationSlot y asigna ese espacio en la interfaz después de importar.";
