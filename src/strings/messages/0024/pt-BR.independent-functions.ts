export const workflow__runtime_type_check = (): string => "O tipo será verificado quando o valor estiver disponível.";

export const workflow__save = (): string => "Save";

export const workflow__save_as_part = (): string => "Save selected steps as a part";

export const workflow__save_copy = (): string => "Save a copy";

export const workflow__save_error = (): string => "Could not complete the operation.";

export const workflow__saved = (): string => "Saved";

export const workflow__saving_unavailable = (): string => "Saving workflows requires OPFS storage and Web Locks. You can still edit and export the definition.";

export const workflow__search_query = (): string => "Termo de pesquisa";

export const workflow__select_models = (): string => "Selecionar modelos";

export const workflow__select_step = (): string => "Select a step to configure its inputs.";

export const workflow__selected = (): string => "Selected";

export const workflow__settings = (): string => "Step settings";

export const workflow__share_structure = (): string => "Exportar apenas a estrutura";

export const workflow__share_structure_notice = (): string => "Remove o conteúdo inserido, nomes, conexões de modelos, referências a pastas e argumentos de ferramentas. As referências e a estrutura de controle são mantidas com novos identificadores. É um modelo para configuração, não um backup executável. Revise antes de compartilhar.";

export const workflow__shell_mount_notice = (): string => "Um novo shell usa apenas a pasta selecionada em /workspace. Outras pastas do Naidan e arquivos de conversas não são montados.";

export const workflow__shell_script = (): string => "Script de shell";

export const workflow__shell_timeout_milliseconds = (): string => "Tempo limite do shell (milissegundos)";

export const workflow__source = (): string => "Source";

export const workflow__start_value = (): string => "Início";

export const workflow__state_notice = (): string => "Loop state, emitted items and branch outputs can be configured in the step JSON.";

export const workflow__stderr_limit_bytes = (): string => "Limite da saída de erro (bytes)";

export const workflow__stdout_limit_bytes = (): string => "Limite da saída padrão (bytes)";

export const workflow__step_executions = (): string => 'Step executions';

export const workflow__step_reference = (): string => "Step output";

export const workflow__steps = (): string => "Steps";

export const workflow__stop = (): string => "Stop generation";

export const workflow__stop_after_iteration = (): string => 'Stop after this iteration when';

export const workflow__stop_on_tool_failure = (): string => "Parar com erro";

export const workflow__structured_input = (): string => "Structured input (JSON)";

export const workflow__subtract_numbers = (): string => 'Subtract (−)';

export const workflow__system_prompt = (): string => "System prompt override";

export const workflow__temperature = (): string => "Temperature";

export const workflow__temporary_results_notice = (): string => "Result files use temporary storage and may expire. This snapshot remains available for copying even after the files are gone.";

export const workflow__text_generation = (): string => "Generate text";

export const workflow__text_preview_unavailable = (): string => "A saída não é um texto UTF-8 válido. Use a saída binária.";

export const workflow__then = (): string => "When true";

export const workflow__time_limit = (): string => 'Time limit';

export const workflow__timeout_includes_waiting = (): string => 'Includes time spent waiting for input and permission. Completed outputs remain available after the time limit.';

export const workflow__timeout_seconds = (): string => 'Time limit (seconds)';

export const workflow__tool = (): string => "Ferramenta";

export const workflow__tool_arguments = (): string => "Argumentos da ferramenta";

export const workflow__tool_call_id = (): string => "Identificador da chamada de ferramenta";

export const workflow__tool_call_limit = (): string => "Máximo de chamadas de ferramentas";

export const workflow__tool_failure_policy = (): string => "Quando a ferramenta falhar";

export const workflow__tool_history_notice = (): string => "Estas partes descrevem chamadas e resultados anteriores. Os identificadores devem corresponder; eles não concedem permissões nem executam ferramentas.";

export const workflow__tool_name = (): string => "Nome da ferramenta";

export const workflow__tool_permission = (): string => "Permitir esta chamada de ferramenta?";

export const workflow__tool_permission_notice = (): string => "Confira os argumentos abaixo. A permissão vale apenas para esta chamada. Parar não desfaz alterações já feitas pelo shell.";

export const workflow__tool_raw_arguments = (): string => "Texto original dos argumentos";

export const workflow__tool_result_code = (): string => "Código de erro da ferramenta";

export const workflow__tool_result_status = (): string => "Estado do resultado da ferramenta";

export const workflow__tool_round_limit = (): string => "Máximo de rodadas de geração";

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
    tool_output: "Resultado da ferramenta",
    definition: "Definição fixa",
    model_output: "Resposta do modelo",
    file_input: "Arquivo",
    interactive_input: "Entrada interativa",
    unknown: "Desconhecida",
  };
  return "Origem dos valores: " + sources.map(source => labels[source]).join(', ');
}

export const workflow__view_result = (): string => "Ver resultado";

export const workflow__waiting = (): string => "Waiting for input";

export const workflow__workflows = (): string => "Workflows";

export const workflow__write_file = (): string => "Write file";

export const workflow__written_files = (): string => "Files saved during this run. Downloads capture their contents when first opened.";

export const LlamaCppBrowserGenerationPreferences__disabled = (): string => "Desativado";

export const LlamaCppBrowserGenerationPreferences__image_input = (): string => "Entrada de imagens";

export const LlamaCppBrowserGenerationPreferences__inherit = ({ value }: { value: string | undefined }): string => value === undefined ? "Herdar" : "Herdar: " + value;

export const LlamaCppBrowserGenerationPreferences__mtp_support_is_pending = (): string => "O suporte a MTP no chat está em preparação. Esta preferência é salva.";

export const LlamaCppBrowserGenerationPreferences__multi_token_prediction = (): string => "Previsão de vários tokens (MTP)";

export const LlamaCppBrowserGenerationPreferences__when_available = (): string => "Quando disponível";

export const LlamaCppBrowserGlobalGenerationPreferences__could_not_save = (): string => "Não foi possível salvar estas preferências.";

export const llamaCppBrowserChatPreferences__image_disabled_input = (): string => "A entrada de imagens está desativada neste chat. Remova as imagens ou permita a entrada de imagens nas configurações do chat.";

export const llamaCppDiagnostics__checking_shared_worker = (): string => "Verificando o SharedWorker…";

export const llamaCppDiagnostics__diagnostics_worker = (): string => "Worker de diagnóstico";

export const llamaCppDiagnostics__latest_completed_result = (): string => "Último resultado concluído";

export const llamaCppDiagnostics__partial_results = (): string => "Resultados parciais";

export const llamaCppDiagnostics__results_by_model = (): string => "Resultados por modelo";

export const llamaCppDiagnostics__shared_worker_could_not_start = (): string => "Não foi possível iniciar o SharedWorker. Atualize a lista de modelos para tentar novamente.";

export const llamaCppDiagnostics__shared_worker_unavailable = (): string => "O SharedWorker não está disponível neste ambiente.";

export const llamaCppDiagnostics__streaming_zip_unavailable = (): string => "Não é possível salvar ZIPs de modelos por streaming neste ambiente. Use o botão abaixo para salvar todos os resultados.";

export const llamaCppDiagnostics__whole_model = (): string => "Modelo completo";

export const llamaCppDiagnostics__zips_available = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'ZIP disponível' : 'ZIPs disponíveis'}`;
