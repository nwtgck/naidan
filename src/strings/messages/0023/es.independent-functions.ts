export const workflow__connection_permission = (): string => "Allow this model connection?";

export const workflow__connections_notice = (): string => "Connections are stored with the definition. Changing app settings does not rewrite them.";

export const workflow__content = (): string => "Content";

export const workflow__continue = (): string => "Continue";

export const workflow__continue_in_chat = (): string => "Copiar a un chat nuevo";

export const workflow__continue_with_error_output = (): string => "Continuar con ok = false";

export const workflow__continue_without_history_save = (): string => "Stop retrying the completion record? The saved start snapshot remains, but history will show that completion was not recorded.";

export const workflow__conversation = (): string => "Conversation";

export const workflow__copy_conversation_notice = (): string => "¿Copiar la conversación completada, incluidos los resultados de herramientas, a un chat nuevo? Se usarán los ajustes actuales del modelo de la aplicación, con las herramientas y los títulos automáticos desactivados. Los resultados originales no cambian. La copia no ejecuta modelos ni herramientas.";

export const workflow__copy_snapshot_to_edit = (): string => "Copy snapshot to edit";

export const workflow__count = (): string => "Repeat count";

export const workflow__definition_name = (): string => "Workflow or part name";

export const workflow__delete = (): string => "Delete";

export const workflow__delete_run_history = (): string => "Delete this history record? The workflow and saved files will not be deleted.";

export const workflow__deny = (): string => "Deny";

export const workflow__discard = (): string => "Discard";

export const workflow__divide_numbers = (): string => 'Divide (÷)';

export const workflow__download_zip = (): string => "Download ZIP";

export const workflow__drag_step = (): string => "Drag to move this step";

export const workflow__drop_here = (): string => "Drop a step here";

export const workflow__duplicate = (): string => "Duplicate";

export const workflow__dynamic_connection_review_scope = (): string => "Esta conexión o este modelo procede de una respuesta del modelo, un archivo, una entrada interactiva o una fuente desconocida. Permite únicamente esta conexión y este modelo exactos durante esta ejecución. Las ejecuciones futuras requieren una nueva revisión.";

export const workflow__edit_base_json = (): string => "Editar JSON fijo";

export const workflow__edit_reference = (): string => "Editar referencia";

export const workflow__else = (): string => "Otherwise";

export const workflow__empty_steps = (): string => "Add a step or paste a workflow definition in JSON.";

export const workflow__end_exclusive = (): string => "Fin (no incluido)";

export const workflow__endpoint = (): string => "Endpoint";

export const workflow__equals = (): string => "Comparar igualdad";

export const workflow__error = (): string => "Stop with an error";

export const workflow__execution_limits = (): string => 'Execution limits';

export const workflow__execution_limits_hint = (): string => 'Limits apply to the entire run, including nested loops. Reaching a limit fails the run; a loop’s stop condition ends it normally.';

export const workflow__experimental_notice = (): string => "This feature is experimental. Future Naidan updates may make saved workflows unreadable. Keep important generated files separately.";

export const workflow__export_definition = (): string => "Export definition";

export const workflow__export_secret_warning = (): string => "The definition may include connection URLs, authentication headers, prompts and file references. Export only to a trusted location.";

export const workflow__expression = (): string => "Expresión";

export const workflow__fail_on_incomplete_audio = (): string => "Fallar sin publicar audio incompleto";

export const workflow__failed = (): string => "Failed";

export const workflow__file_name = (): string => "Nombre de archivo";

export const workflow__finalizing_history = (): string => "Saving results and history…";

export const workflow__fixed_choices = (): string => "Opciones fijas";

export const workflow__fixed_connection_review_scope = (): string => "Esta conexión fija aún no se ha revisado en esta sesión de edición. El permiso cubre esta conexión y este modelo exactos a partir de valores fijos hasta abrir otro flujo de trabajo o una definición JSON, borrar las revisiones o recargar la página. No autoriza destinos obtenidos dinámicamente.";

export const workflow__fixed_value = (): string => "Valor fijo";

export const workflow__folder = (): string => "Folder";

export const workflow__folder_permission = (): string => "Allow access to this folder?";

export const workflow__for_each = (): string => "For each item";

export const workflow__forget_model_connection_reviews = (): string => "Borrar conexiones de modelos revisadas";

export const workflow__format = (): string => "Format";

export const workflow__format_number = (): string => "Formatear número";

export const workflow__get_field = (): string => "Obtener campo";

export const workflow__graph = (): string => "Dependencies";

export const workflow__graph_add = (): string => "Add Step in this scope";

export const workflow__graph_body = (): string => "Loop body";

export const workflow__graph_connect = (): string => "Connect an input";

export const workflow__graph_current = (): string => "Current expression";

export const workflow__graph_destination = (): string => "Destination scope";

export const workflow__graph_drag = (): string => "Drag to move this Step";

export const workflow__graph_drop = (): string => "Drop here to append";

export const workflow__graph_edit_notice = (): string => "Steps run from top to bottom. Solid curves show data references; dashed lines show execution order. Open a loop or branch to edit its contents.";

export const workflow__graph_else = (): string => "When false";

export const workflow__graph_empty = (): string => "This scope has no Steps. Add a Step here.";

export const workflow__graph_input = (): string => "Input expression";

export const workflow__graph_move = (): string => "Move selected Step";

export const workflow__graph_move_notice = (): string => "Moves preserve order and references. A move that introduces an invalid reference or type is rejected.";

export const workflow__graph_next = (): string => "Next page";

export const workflow__graph_no_inputs = (): string => "This Step has no connectable expressions yet. Add an input in the inspector.";

export const workflow__graph_no_sources = (): string => "No compatible output is available here. Add an earlier Step or edit this expression in the inspector.";

export const workflow__graph_page_notice = (): string => "The diagram shows up to 40 Steps and 200 reference curves per page. All inputs, including references outside this page, remain available in the connection editor.";

export const workflow__graph_position = (): string => "Insert before position (1 = first)";

export const workflow__graph_previous = (): string => "Previous page";

export const workflow__graph_replace_notice = (): string => "Apply replaces the selected expression, not the whole Step. Undo restores it. Edit the expression in the inspector to use a fixed value again.";

export const workflow__graph_root = (): string => "Workflow root";

export const workflow__graph_scope = (): string => "Displayed scope";

export const workflow__graph_source = (): string => "Available output";

export const workflow__graph_then = (): string => "When true";

export const workflow__graph_unknown_type = (): string => "This output has a dynamic type. The input is checked again during execution.";

export const workflow__greater_than = (): string => 'Greater than (>)';

export const workflow__header_names_values_hidden = (): string => "Nombres de encabezados (valores ocultos)";

export const workflow__historical_tool_call = (): string => "Llamada histórica a una herramienta";

export const workflow__historical_tool_result = (): string => "Resultado histórico de herramienta";

export const workflow__history_contains_private_data = (): string => "This local snapshot may contain prompts and connection settings. Review it before sharing.";

export const workflow__history_preview_notice = (): string => "Only the last 200 step entries and up to 4,096 characters per preview are recorded here. Full exported outputs are in the result folder.";

export const workflow__history_save_failed = (): string => "Run history could not be saved. Retry before starting another run.";

export const workflow__if = (): string => "Condition";

export const workflow__image_connection_permission = (): string => "¿Permitir este modelo de imagen local?";

export const workflow__image_generation = (): string => "Generación de imágenes";

export const workflow__image_inputs = (): string => "Imágenes de entrada";

export const workflow__image_inputs_help = (): string => "Conecta salidas binarias PNG, JPEG o WebP. Hasta ocho referencias; 16 MiB por archivo, 64 MiB en total, 8.192 píxeles por lado y 16.777.216 píxeles en total. No se admiten imágenes animadas. El modelo debe admitir imágenes de entrada.";

export const workflow__image_model_selection_help = (): string => "Actualizar solo muestra archivos locales. Aplica la selección para fijar el modelo principal, los componentes y los adaptadores. La ejecución no sustituye archivos ausentes ni descarga modelos.";

export const workflow__image_outputs_help = (): string => "image es una salida binaria PNG; metadata contiene las dimensiones y la semilla solicitada. Guarda las imágenes dentro del bucle, en lugar de acumular datos binarios en JSON. Al detenerse, se descarta la imagen incompleta.";

export const workflow__image_strength = (): string => "Intensidad de transformación";

export const workflow__incompatible_value = (): string => "Este valor no se puede usar aquí. Elige una fuente compatible.";

export const workflow__increment = (): string => "Incremento";

export const workflow__initial_image = (): string => "Imagen inicial";

export const workflow__initial_value = (): string => "Valor inicial";

export const workflow__input = (): string => "Input";

export const workflow__input_preview = (): string => "Entrada enviada al modelo";

export const workflow__input_response = (): string => "Response";

export const workflow__insert_part = (): string => "Insert part";

export const workflow__interrupted = (): string => "Interrumpida";

export const workflow__interrupted_run_notice = (): string => "Este historial se marcó como interrumpido. Las vistas previas reflejan el último progreso guardado, no necesariamente la última acción completada. No se reanudaron pasos ni se restauraron archivos temporales.";

export const workflow__interruption_recorded_at = (): string => "Interrupción registrada el";

export const workflow__iterable_hint = (): string => "Elige una lista o secuencia numérica. Los elementos se procesan en orden.";

export const workflow__join_text = (): string => "Unir texto";

export const workflow__json = (): string => "JSON";

export const workflow__json_notice = (): string => "Edit the workflow definition, not storage metadata. Apply to update the form.";

export const workflow__keep_incomplete_audio = (): string => "Conservar el audio incompleto y marcarlo como tal";

export const workflow__key = (): string => "Key";

export const workflow__language_code = (): string => "Código de idioma";

export const workflow__last_saved_progress = (): string => "Último progreso guardado";

export const workflow__latest_run = (): string => "Latest run";

export const workflow__less_than = (): string => 'Less than (<)';

export const workflow__limits_apply_next_run = (): string => 'Changes apply to the next run, not the run in progress.';

export const workflow__literal_json = (): string => "Fixed JSON value";

export const workflow__literal_text = (): string => "Fixed text";

export const workflow__live_image_preview = (): string => "Vista previa durante la generación";

export const workflow__loading = (): string => "Loading…";

export const workflow__local_audio_help = (): string => "Genera audio con un modelo de llama.cpp browser guardado localmente. La búsqueda solo lee metadatos locales; no descarga ni carga modelos para inferencia.";

export const workflow__local_image_help = (): string => "Genera una imagen con stable-diffusion.cpp browser. Usa un bucle para varios prompts o semillas. Los modelos deben estar disponibles en la biblioteca local.";

export const workflow__local_image_unavailable = (): string => "La generación local de imágenes no está disponible en esta versión. Puedes seguir editando este paso.";

export const workflow__loop_index = (): string => "Loop index (zero-based)";

export const workflow__loop_item = (): string => "Current loop item";

export const workflow__loop_state = (): string => "Loop state";

export const workflow__loop_stop_hint = (): string => 'Use this iteration’s outputs or incoming state. When true, save this iteration’s result and next state, then stop this loop successfully.';

export const workflow__mark_interrupted = (): string => "Marcar como interrumpida";

export const workflow__mark_interrupted_notice = (): string => "¿Marcar esta ejecución como interrumpida? Solo se conservará el último progreso guardado. No se reanudarán ni repetirán pasos, no se restaurarán archivos temporales ni se desharán efectos. Se registrará la hora de esta acción, no la hora desconocida de la interrupción.";

export const workflow__max_tokens = (): string => "Maximum completion tokens";

export const workflow__model = (): string => "Model connection";

export const workflow__model_candidates_failed = (): string => "No se pudieron cargar sugerencias. Puedes introducir el ID del modelo directamente.";

export const workflow__model_id = (): string => "Model ID";

export const workflow__model_tools = (): string => "Herramientas elegidas por el modelo";

export const workflow__model_tools_folder_help = (): string => "El shell solo puede usar esta carpeta en /workspace. No se comparten los datos del chat ni los montajes globales.";

export const workflow__model_tools_notice = (): string => "El modelo puede usar las herramientas activadas. Cada solicitud a Wikipedia y cada script de shell requieren una confirmación independiente. Las llamadas históricas no se vuelven a ejecutar.";

export const workflow__more_results = (): string => "Mostrar más resultados";

export const workflow__move_down = (): string => "Move down";

export const workflow__move_up = (): string => "Move up";

export const workflow__multiply_numbers = (): string => 'Multiply (×)';

export const workflow__name = (): string => "Name";

export const workflow__negate_condition = (): string => 'Invert a condition';

export const workflow__new_part = (): string => "New part";

export const workflow__new_sample = (): string => "Example: sequential prompts";

export const workflow__new_workflow = (): string => "New workflow";

export const workflow__next_value = (): string => "Valor de la siguiente iteración";

export const workflow__no_documents = (): string => "No saved workflows or parts.";

export const workflow__no_end = (): string => "Sin valor final";

export const workflow__no_results = (): string => "No execution results yet.";

export const workflow__no_run_history = (): string => "No run history yet. Run a workflow to record its snapshot.";

export const workflow__not_empty = (): string => "Comprobar si no está vacío";

export const workflow__not_selected = (): string => "Not selected";

export const workflow__number = (): string => "Número";

export const workflow__number_range = (): string => "Secuencia numérica";

export const workflow__object = (): string => "Objeto";

export const workflow__on_conflict = (): string => "When the file exists";

export const workflow__open_folder = (): string => "Open folder";

export const workflow__open_results = (): string => "Open results folder";

export const workflow__operation = (): string => 'Operation';

export const workflow__output = (): string => "Output name";

export const workflow__output_preview = (): string => "Salida";

export const workflow__overwrite = (): string => "Overwrite";

export const workflow__page_id = (): string => "ID de página";

export const workflow__parameters = (): string => "Ajustes de generación";

export const workflow__parse_json = (): string => "Parse JSON";

export const workflow__part_copy_notice = (): string => "Parts are copied on insertion. External references must be assigned in the destination workflow.";

export const workflow__partial_json = (): string => "Set this step with partial JSON";

export const workflow__partial_notice = (): string => "Only supplied fields are merged; arrays are replaced. Step identity and type stay unchanged.";

export const workflow__parts = (): string => "Saved parts";

export const workflow__path = (): string => "Relative path";

export const workflow__preview_interval = (): string => "Intervalo de vista previa en pasos";

export const workflow__preview_limit = (): string => "The log keeps the most recent 200 steps and short previews. Save full results with file-output steps.";

export const workflow__preview_max_edge = (): string => "Lado máximo de la vista previa";

export const workflow__preview_notice = (): string => "Esta es una vista previa temporal, no un resultado terminado. No se guarda ni se exporta.";

export const workflow__preview_start = (): string => "Primer paso de vista previa";

export const workflow__range_limits_hint = (): string => "Las secuencias sin fin se detienen al cancelar o alcanzar un límite de ejecución.";

export const workflow__read_file = (): string => "Read file";

export const workflow__read_only = (): string => "Solo lectura";

export const workflow__read_write = (): string => "Lectura y escritura";

export const workflow__reasoning_part = (): string => "Razonamiento";

export const workflow__redo = (): string => "Redo";

export const workflow__reference_images = (): string => "Imágenes de referencia";

export const workflow__refresh = (): string => "Refresh list";

export const workflow__refresh_image_models = (): string => "Actualizar modelos de imagen locales";

export const workflow__remainder = (): string => 'Remainder (%)';

export const workflow__remove_reference = (): string => "Usar un valor fijo";

export const workflow__repeat = (): string => "Repeat";

export const workflow__request_input = (): string => "Request input";

export const workflow__result_files_unavailable = (): string => "Result files are no longer available. The workflow snapshot and recorded previews remain.";

export const workflow__result_unavailable = (): string => "Este resultado no está disponible o supera el límite de visualización.";

export const workflow__result_view_limit = (): string => "Los medios solo se cargan al abrirlos: imágenes de hasta 16 MiB y audio de hasta 64 MiB. El texto y las conversaciones se muestran hasta 2 MiB. Para resultados mayores, usa los archivos o el ZIP.";

export const workflow__results = (): string => "Execution results";

export const workflow__retry_history_save = (): string => "Retry saving history";

export const workflow__role = (): string => "Role";

export const workflow__run = (): string => "Run sequentially";

export const workflow__run_activity_cannot_be_verified = (): string => "No se puede verificar el propietario de esta ejecución. Puede seguir activa en otra pestaña o en una versión anterior. Abrir el historial no la reanuda.";

export const workflow__run_has_no_active_owner = (): string => "No se encontró ningún propietario activo de esta ejecución guardada. Puedes marcarla como interrumpida; se comprobará de nuevo antes de guardar.";

export const workflow__run_history = (): string => "Run history";

export const workflow__run_is_active_or_awaiting_save = (): string => "En ejecución o pendiente de guardar el historial";

export const workflow__run_notice = (): string => "Cada ejecución usa una copia fija de la definición. Con almacenamiento OPFS, la instantánea y las vistas previas limitadas se guardan en el historial. Los archivos de resultados son temporales salvo que se guarden o descarguen explícitamente. Recargar termina la ejecución; no se reanuda automáticamente.";

export const workflow__run_part_notice = (): string => "A saved part is a reusable selection of steps, not a standalone workflow. Insert it into a workflow to run it.";

export const workflow__run_snapshot = (): string => "Workflow at run start";

export const workflow__running = (): string => "Running";
