export const workflow__connection_permission = (): string => "Allow this model connection?";

export const workflow__connections_notice = (): string => "Connections are stored with the definition. Changing app settings does not rewrite them.";

export const workflow__content = (): string => "Content";

export const workflow__continue = (): string => "Continue";

export const workflow__continue_in_chat = (): string => "Copiar para um novo chat";

export const workflow__continue_with_error_output = (): string => "Continuar com ok = false";

export const workflow__continue_without_history_save = (): string => "Stop retrying the completion record? The saved start snapshot remains, but history will show that completion was not recorded.";

export const workflow__conversation = (): string => "Conversation";

export const workflow__copy_conversation_notice = (): string => "Copiar a conversa concluída, incluindo resultados de ferramentas, para um novo chat? O novo chat usa as configurações atuais do modelo do aplicativo, com ferramentas e títulos automáticos desativados. Os resultados originais não mudam. A cópia não executa modelos nem ferramentas.";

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

export const workflow__dynamic_connection_review_scope = (): string => "Esta conexão ou este modelo veio de uma resposta do modelo, de um arquivo, de uma entrada interativa ou de uma origem desconhecida. Permita somente esta conexão e este modelo exatos nesta execução. Execuções futuras exigem uma nova revisão.";

export const workflow__edit_base_json = (): string => "Editar JSON fixo";

export const workflow__edit_reference = (): string => "Editar referência";

export const workflow__else = (): string => "Otherwise";

export const workflow__empty_steps = (): string => "Add a step or paste a workflow definition in JSON.";

export const workflow__end_exclusive = (): string => "Fim (não incluído)";

export const workflow__endpoint = (): string => "Endpoint";

export const workflow__equals = (): string => "Comparar igualdade";

export const workflow__error = (): string => "Stop with an error";

export const workflow__execution_limits = (): string => 'Execution limits';

export const workflow__execution_limits_hint = (): string => 'Limits apply to the entire run, including nested loops. Reaching a limit fails the run; a loop’s stop condition ends it normally.';

export const workflow__experimental_notice = (): string => "This feature is experimental. Future Naidan updates may make saved workflows unreadable. Keep important generated files separately.";

export const workflow__export_definition = (): string => "Export definition";

export const workflow__export_secret_warning = (): string => "The definition may include connection URLs, authentication headers, prompts and file references. Export only to a trusted location.";

export const workflow__expression = (): string => "Expressão";

export const workflow__fail_on_incomplete_audio = (): string => "Falhar sem publicar áudio incompleto";

export const workflow__failed = (): string => "Failed";

export const workflow__file_name = (): string => "Nome do arquivo";

export const workflow__finalizing_history = (): string => "Saving results and history…";

export const workflow__fixed_choices = (): string => "Opções fixas";

export const workflow__fixed_connection_review_scope = (): string => "Esta conexão fixa ainda não foi revisada nesta sessão de edição. A permissão cobre exatamente esta conexão e este modelo a partir de valores fixos até abrir outro fluxo de trabalho ou uma definição JSON, limpar as revisões ou recarregar a página. Ela não autoriza destinos obtidos dinamicamente.";

export const workflow__fixed_value = (): string => "Valor fixo";

export const workflow__folder = (): string => "Folder";

export const workflow__folder_permission = (): string => "Allow access to this folder?";

export const workflow__for_each = (): string => "For each item";

export const workflow__forget_model_connection_reviews = (): string => "Limpar conexões de modelos revisadas";

export const workflow__format = (): string => "Format";

export const workflow__format_number = (): string => "Formatar número";

export const workflow__get_field = (): string => "Obter campo";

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

export const workflow__header_names_values_hidden = (): string => "Nomes dos cabeçalhos (valores ocultos)";

export const workflow__historical_tool_call = (): string => "Chamada anterior de ferramenta";

export const workflow__historical_tool_result = (): string => "Resultado anterior de ferramenta";

export const workflow__history_contains_private_data = (): string => "This local snapshot may contain prompts and connection settings. Review it before sharing.";

export const workflow__history_preview_notice = (): string => "Only the last 200 step entries and up to 4,096 characters per preview are recorded here. Full exported outputs are in the result folder.";

export const workflow__history_save_failed = (): string => "Run history could not be saved. Retry before starting another run.";

export const workflow__if = (): string => "Condition";

export const workflow__image_connection_permission = (): string => "Permitir este modelo de imagem local?";

export const workflow__image_generation = (): string => "Geração de imagens";

export const workflow__image_inputs = (): string => "Imagens de entrada";

export const workflow__image_inputs_help = (): string => "Conecte saídas binárias PNG, JPEG ou WebP. Até oito referências; 16 MiB por arquivo, 64 MiB no total, 8.192 pixels por lado e 16.777.216 pixels no total. Imagens animadas não são aceitas. O modelo precisa oferecer suporte a imagens de entrada.";

export const workflow__image_model_selection_help = (): string => "Atualizar apenas lista os arquivos locais. Aplique a seleção para fixar o modelo principal, os componentes e os adaptadores. A execução não substitui arquivos ausentes nem baixa modelos.";

export const workflow__image_outputs_help = (): string => "image é uma saída binária PNG; metadata contém as dimensões e a semente solicitada. Salve as imagens dentro da repetição, em vez de acumular dados binários em JSON. Ao parar, a imagem incompleta é descartada.";

export const workflow__image_strength = (): string => "Intensidade da transformação";

export const workflow__incompatible_value = (): string => "Este valor não pode ser usado aqui. Escolha uma fonte compatível.";

export const workflow__increment = (): string => "Incremento";

export const workflow__initial_image = (): string => "Imagem inicial";

export const workflow__initial_value = (): string => "Valor inicial";

export const workflow__input = (): string => "Input";

export const workflow__input_preview = (): string => "Entrada enviada ao modelo";

export const workflow__input_response = (): string => "Response";

export const workflow__insert_part = (): string => "Insert part";

export const workflow__interrupted = (): string => "Interrompida";

export const workflow__interrupted_run_notice = (): string => "Este histórico foi marcado como interrompido. As prévias refletem o último progresso salvo, não necessariamente a última ação concluída. Nenhuma etapa foi retomada e nenhum arquivo temporário foi restaurado.";

export const workflow__interruption_recorded_at = (): string => "Interrupção registrada em";

export const workflow__iterable_hint = (): string => "Escolha uma lista ou sequência numérica. Os itens são processados em ordem.";

export const workflow__join_text = (): string => "Unir texto";

export const workflow__json = (): string => "JSON";

export const workflow__json_notice = (): string => "Edit the workflow definition, not storage metadata. Apply to update the form.";

export const workflow__keep_incomplete_audio = (): string => "Manter o áudio incompleto e marcá-lo como incompleto";

export const workflow__key = (): string => "Key";

export const workflow__language_code = (): string => "Código do idioma";

export const workflow__last_saved_progress = (): string => "Último progresso salvo";

export const workflow__latest_run = (): string => "Latest run";

export const workflow__less_than = (): string => 'Less than (<)';

export const workflow__limits_apply_next_run = (): string => 'Changes apply to the next run, not the run in progress.';

export const workflow__literal_json = (): string => "Fixed JSON value";

export const workflow__literal_text = (): string => "Fixed text";

export const workflow__live_image_preview = (): string => "Prévia durante a geração de imagem";

export const workflow__loading = (): string => "Loading…";

export const workflow__local_audio_help = (): string => "Gere áudio com um modelo do llama.cpp browser armazenado localmente. A busca lê apenas metadados locais; não baixa nem carrega modelos para inferência.";

export const workflow__local_image_help = (): string => "Gera uma imagem com stable-diffusion.cpp browser. Use uma repetição para vários prompts ou sementes. Os modelos já devem estar disponíveis na biblioteca local.";

export const workflow__local_image_unavailable = (): string => "A geração local de imagens não está disponível nesta versão. Você ainda pode editar esta etapa.";

export const workflow__loop_index = (): string => "Loop index (zero-based)";

export const workflow__loop_item = (): string => "Current loop item";

export const workflow__loop_state = (): string => "Loop state";

export const workflow__loop_stop_hint = (): string => 'Use this iteration’s outputs or incoming state. When true, save this iteration’s result and next state, then stop this loop successfully.';

export const workflow__mark_interrupted = (): string => "Marcar como interrompida";

export const workflow__mark_interrupted_notice = (): string => "Marcar esta execução como interrompida? Apenas o último progresso salvo será mantido. Isso não retoma nem repete etapas, não restaura arquivos temporários e não desfaz efeitos. O horário registrado é o da marcação, não o horário desconhecido da interrupção.";

export const workflow__max_tokens = (): string => "Maximum completion tokens";

export const workflow__model = (): string => "Model connection";

export const workflow__model_candidates_failed = (): string => "Não foi possível carregar sugestões. Você pode inserir o ID do modelo diretamente.";

export const workflow__model_id = (): string => "Model ID";

export const workflow__model_tools = (): string => "Ferramentas escolhidas pelo modelo";

export const workflow__model_tools_folder_help = (): string => "O shell só pode usar esta pasta em /workspace. Dados de chats e montagens globais não são compartilhados.";

export const workflow__model_tools_notice = (): string => "O modelo pode usar as ferramentas ativadas. Cada solicitação à Wikipédia e cada script de shell exigem confirmação separada. Chamadas anteriores não são executadas novamente.";

export const workflow__more_results = (): string => "Mostrar mais resultados";

export const workflow__move_down = (): string => "Move down";

export const workflow__move_up = (): string => "Move up";

export const workflow__multiply_numbers = (): string => 'Multiply (×)';

export const workflow__name = (): string => "Name";

export const workflow__negate_condition = (): string => 'Invert a condition';

export const workflow__new_part = (): string => "New part";

export const workflow__new_sample = (): string => "Example: sequential prompts";

export const workflow__new_workflow = (): string => "New workflow";

export const workflow__next_value = (): string => "Valor da próxima iteração";

export const workflow__no_documents = (): string => "No saved workflows or parts.";

export const workflow__no_end = (): string => "Sem valor final";

export const workflow__no_results = (): string => "No execution results yet.";

export const workflow__no_run_history = (): string => "No run history yet. Run a workflow to record its snapshot.";

export const workflow__not_empty = (): string => "Verificar se não está vazio";

export const workflow__not_selected = (): string => "Not selected";

export const workflow__number = (): string => "Número";

export const workflow__number_range = (): string => "Sequência numérica";

export const workflow__object = (): string => "Objeto";

export const workflow__on_conflict = (): string => "When the file exists";

export const workflow__open_folder = (): string => "Open folder";

export const workflow__open_results = (): string => "Open results folder";

export const workflow__operation = (): string => 'Operation';

export const workflow__output = (): string => "Output name";

export const workflow__output_preview = (): string => "Saída";

export const workflow__overwrite = (): string => "Overwrite";

export const workflow__page_id = (): string => "ID da página";

export const workflow__parameters = (): string => "Configurações de geração";

export const workflow__parse_json = (): string => "Parse JSON";

export const workflow__part_copy_notice = (): string => "Parts are copied on insertion. External references must be assigned in the destination workflow.";

export const workflow__partial_json = (): string => "Set this step with partial JSON";

export const workflow__partial_notice = (): string => "Only supplied fields are merged; arrays are replaced. Step identity and type stay unchanged.";

export const workflow__parts = (): string => "Saved parts";

export const workflow__path = (): string => "Relative path";

export const workflow__preview_interval = (): string => "Intervalo da prévia em etapas";

export const workflow__preview_limit = (): string => "The log keeps the most recent 200 steps and short previews. Save full results with file-output steps.";

export const workflow__preview_max_edge = (): string => "Maior lado da prévia";

export const workflow__preview_notice = (): string => "Esta é uma prévia temporária, não um resultado concluído. Ela não é salva nem exportada.";

export const workflow__preview_start = (): string => "Primeira etapa da prévia";

export const workflow__range_limits_hint = (): string => "Sequências sem fim param ao cancelar ou atingir um limite de execução.";

export const workflow__read_file = (): string => "Read file";

export const workflow__read_only = (): string => "Somente leitura";

export const workflow__read_write = (): string => "Leitura e gravação";

export const workflow__reasoning_part = (): string => "Raciocínio";

export const workflow__redo = (): string => "Redo";

export const workflow__reference_images = (): string => "Imagens de referência";

export const workflow__refresh = (): string => "Refresh list";

export const workflow__refresh_image_models = (): string => "Atualizar modelos de imagem locais";

export const workflow__remainder = (): string => 'Remainder (%)';

export const workflow__remove_reference = (): string => "Usar valor fixo";

export const workflow__repeat = (): string => "Repeat";

export const workflow__request_input = (): string => "Request input";

export const workflow__result_files_unavailable = (): string => "Result files are no longer available. The workflow snapshot and recorded previews remain.";

export const workflow__result_unavailable = (): string => "Este resultado está indisponível ou ultrapassa o limite de exibição.";

export const workflow__result_view_limit = (): string => "A mídia só é carregada ao abrir: imagens de até 16 MiB e áudio de até 64 MiB. Textos e conversas são exibidos até 2 MiB. Para resultados maiores, use os arquivos ou o ZIP.";

export const workflow__results = (): string => "Execution results";

export const workflow__retry_history_save = (): string => "Retry saving history";

export const workflow__role = (): string => "Role";

export const workflow__run = (): string => "Run sequentially";

export const workflow__run_activity_cannot_be_verified = (): string => "Não é possível verificar o responsável por esta execução. Ela pode estar ativa em outra aba ou versão anterior. Abrir o histórico não a retoma.";

export const workflow__run_has_no_active_owner = (): string => "Nenhum responsável ativo foi encontrado para esta execução salva. Você pode marcá-la como interrompida; a verificação será repetida antes de salvar.";

export const workflow__run_history = (): string => "Run history";

export const workflow__run_is_active_or_awaiting_save = (): string => "Em execução ou aguardando salvar o histórico";

export const workflow__run_notice = (): string => "Cada execução usa uma cópia fixa da definição. Com armazenamento OPFS, o snapshot e prévias limitadas são salvos no histórico. Os arquivos de resultados são temporários, a menos que sejam salvos ou baixados explicitamente. Recarregar encerra a execução, sem retomada automática.";

export const workflow__run_part_notice = (): string => "A saved part is a reusable selection of steps, not a standalone workflow. Insert it into a workflow to run it.";

export const workflow__run_snapshot = (): string => "Workflow at run start";

export const workflow__running = (): string => "Running";
