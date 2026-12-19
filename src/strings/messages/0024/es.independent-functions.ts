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
