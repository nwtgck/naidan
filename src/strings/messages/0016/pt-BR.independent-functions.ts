export const fileExplorer__addition_count = ({ count }: { count: number }): string => `${count.toLocaleString()} ${count === 1 ? 'adição' : 'adições'}`;

export const fileExplorer__analyzing_zip = (): string => 'Analisando arquivo ZIP…';

export const fileExplorer__archive_name = (): string => 'Nome do arquivo';

export const fileExplorer__binary_file = (): string => 'Arquivo binário';

export const fileExplorer__blocked_count = ({ count }: { count: number }): string => `${count.toLocaleString()} ${count === 1 ? 'bloqueado' : 'bloqueados'}`;

export const fileExplorer__browse_archive_contents = (): string => "Ver conteúdo";

export const fileExplorer__byte_count = ({ count }: { count: number }): string => `${count.toLocaleString()} ${count === 1 ? 'byte' : 'bytes'}`;

export const fileExplorer__cannot_be_placed = (): string => 'Não pode ser colocado';

export const fileExplorer__chat_file_system = (): string => 'Sistema de arquivos da conversa';

export const fileExplorer__close = (): string => 'Fechar';

export const fileExplorer__close_preview = (): string => 'Fechar visualização';

export const fileExplorer__column_view = (): string => 'Visualização em colunas';

export const fileExplorer__copy = (): string => 'Copiar';

export const fileExplorer__could_not_save_file = (): string => 'Não foi possível salvar o arquivo.';

export const fileExplorer__create = (): string => 'Criar';

export const fileExplorer__creating_archive = (): string => 'Criando…';

export const fileExplorer__cut = (): string => 'Recortar';

export const fileExplorer__delete = (): string => 'Excluir';

export const fileExplorer__delete_confirmation = ({ label }: { label: string }): string => `Tem certeza de que deseja excluir ${label} permanentemente? Esta ação não pode ser desfeita.`;

export const fileExplorer__delete_file = (): string => 'Excluir arquivo';

export const fileExplorer__delete_folder = (): string => 'Excluir pasta';

export const fileExplorer__delete_items = (): string => 'Excluir itens';

export const fileExplorer__discard_changes = (): string => 'Descartar alterações';

export const fileExplorer__download = (): string => 'Baixar';

export const fileExplorer__download_directory = (): string => 'Baixar diretório';

export const fileExplorer__edit_as_text = (): string => 'Editar como texto';

export const fileExplorer__edit_source = (): string => 'Editar código-fonte';

export const fileExplorer__empty = (): string => 'Vazio';

export const fileExplorer__empty_folder = (): string => 'Esta pasta está vazia';

export const fileExplorer__enter_a_name_for_the_new_file = (): string => 'Digite um nome para o novo arquivo:';

export const fileExplorer__enter_a_name_for_the_new_folder = (): string => 'Digite um nome para a nova pasta:';

export const fileExplorer__enter_the_file_path = (): string => 'Digite o caminho do arquivo neste explorador.';

export const fileExplorer__entry_info = ({ name, kind, size, path }: { name: string; kind: string; size: string; path: string }): string => `${name}\nTipo: ${kind}\nTamanho: ${size}\nCaminho: ${path}`;

export const fileExplorer__exclude_items = (): string => 'Não incluir itens';

export const fileExplorer__exclude_items_help = (): string => 'Escolha arquivos ou subdiretórios que não devem ser incluídos. Ao não incluir um diretório, todo o conteúdo abaixo dele também ficará de fora.';

export const fileExplorer__existing = (): string => 'Existente';

export const fileExplorer__extract_and_place = (): string => 'Extrair e colocar';

export const fileExplorer__extract_and_place_description = (): string => 'Extraia o conteúdo do arquivo sem manter o arquivo ZIP.';

export const fileExplorer__failed_to_copy_items = ({ errorMessage }: { errorMessage: string }): string => `Falha ao copiar itens: ${errorMessage}`;

export const fileExplorer__failed_to_create_file = ({ errorMessage }: { errorMessage: string }): string => `Falha ao criar arquivo: ${errorMessage}`;

export const fileExplorer__failed_to_create_folder = ({ errorMessage }: { errorMessage: string }): string => `Falha ao criar pasta: ${errorMessage}`;

export const fileExplorer__failed_to_delete = ({ errorMessage }: { errorMessage: string }): string => `Falha ao excluir: ${errorMessage}`;

export const fileExplorer__failed_to_download = ({ errorMessage }: { errorMessage: string }): string => `Falha ao baixar: ${errorMessage}`;

export const fileExplorer__failed_to_load_directory = ({ errorMessage }: { errorMessage: string }): string => `Falha ao carregar diretório: ${errorMessage}`;

export const fileExplorer__failed_to_load_exclusion_suggestions = (): string => 'Falha ao carregar sugestões de exclusão';

export const fileExplorer__failed_to_move_items = ({ errorMessage }: { errorMessage: string }): string => `Falha ao mover itens: ${errorMessage}`;

export const fileExplorer__failed_to_rename = ({ errorMessage }: { errorMessage: string }): string => `Falha ao renomear: ${errorMessage}`;

export const fileExplorer__failed_to_upload_files = ({ errorMessage }: { errorMessage: string }): string => `Falha ao enviar arquivos: ${errorMessage}`;

export const fileExplorer__file = (): string => 'Arquivo';

export const fileExplorer__file_explorer_opfs = (): string => 'Explorador de arquivos (OPFS)';

export const fileExplorer__file_information = (): string => 'Informações do arquivo';

export const fileExplorer__file_is_empty = (): string => 'Este arquivo está vazio.';

export const fileExplorer__file_is_too_large_to_preview = (): string => 'O arquivo é grande demais para visualizar';

export const fileExplorer__file_saved = (): string => 'Arquivo salvo';

export const fileExplorer__file_tree = (): string => 'Árvore de arquivos';

export const fileExplorer__file_view = (): string => 'Árvore e conteúdo';

export const fileExplorer__filter_by_name = (): string => 'Filtrar por nome...';

export const fileExplorer__folder = (): string => 'Pasta';

export const fileExplorer__folder_is_no_longer_available = (): string => 'Esta pasta não está mais disponível. Ela pode ter sido movida, excluída ou o acesso pode ter sido revogado no navegador.';

export const fileExplorer__format = (): string => 'Formato';

export const fileExplorer__get_info = (): string => 'Obter informações';

export const fileExplorer__go_back = (): string => 'Voltar';

export const fileExplorer__hide_preview = (): string => 'Ocultar visualização';

export const fileExplorer__icon_view = (): string => 'Visualização por ícones';

export const fileExplorer__invalid_file_path = (): string => 'Caminho de arquivo inválido';

export const fileExplorer__item_count_label = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'item' : 'itens'}`;

export const fileExplorer__list_view = (): string => 'Visualização em lista';

export const fileExplorer__load_anyway = (): string => 'Carregar mesmo assim';

export const fileExplorer__locked_click_to_unlock = (): string => 'Bloqueado — clique para desbloquear';

export const fileExplorer__maximize_editor = (): string => 'Maximizar editor';

export const fileExplorer__merge_count = ({ count }: { count: number }): string => `${count.toLocaleString()} ${count === 1 ? 'mesclagem' : 'mesclagens'}`;

export const fileExplorer__modified = (): string => 'Modificado';

export const fileExplorer__modified_label = (): string => 'Modificado:';

export const fileExplorer__name = (): string => 'Nome';

export const fileExplorer__new_file = (): string => 'Novo arquivo';

export const fileExplorer__new_file_unlock_to_enable = (): string => 'Novo arquivo (desbloqueie para ativar)';

export const fileExplorer__new_folder = (): string => 'Nova pasta';

export const fileExplorer__new_folder_unlock_to_enable = (): string => 'Nova pasta (desbloqueie para ativar)';

export const fileExplorer__next_zip = (): string => 'Próximo ZIP';

export const fileExplorer__no_file_preview = (): string => 'A visualização deste arquivo não está disponível.';

export const fileExplorer__no_matching_items = (): string => 'Nenhum item correspondente';

export const fileExplorer__not_changed_yet = (): string => 'Ainda não alterado';

export const fileExplorer__open = (): string => 'Abrir';

export const fileExplorer__open_in_transcription = (): string => 'Abrir na transcrição';

export const fileExplorer__optional = (): string => 'Opcional';

export const fileExplorer__overwrite_count = ({ count }: { count: number }): string => `${count.toLocaleString()} ${count === 1 ? 'substituição' : 'substituições'}`;

export const fileExplorer__paste = (): string => 'Colar';

export const fileExplorer__place_contents_here = (): string => 'Colocar o conteúdo aqui';

export const fileExplorer__place_contents_here_description = ({ name }: { name: string }): string => `Não crie ${name}/; coloque o conteúdo diretamente aqui.`;

export const fileExplorer__place_directory_itself = (): string => 'Colocar o próprio diretório';

export const fileExplorer__place_directory_itself_description = ({ name }: { name: string }): string => `Crie ${name}/ e coloque o conteúdo dentro dele.`;

export const fileExplorer__place_zip_file_as_is = (): string => 'Colocar o arquivo ZIP como está';

export const fileExplorer__place_zip_file_as_is_description = (): string => 'Salve o arquivo sem extraí-lo.';

export const fileExplorer__placement_method = (): string => 'Método de colocação';

export const fileExplorer__placement_preview = (): string => 'Prévia da colocação';

export const fileExplorer__planned_addition = (): string => 'Será adicionado';

export const fileExplorer__planned_merge = (): string => 'Será mesclado';

export const fileExplorer__planned_overwrite = (): string => 'Será substituído';

export const fileExplorer__preview = (): string => 'Visualização';

export const fileExplorer__read_only = (): string => 'Somente leitura';

export const fileExplorer__refresh = (): string => 'Atualizar';

export const fileExplorer__relative_path = (): string => 'Digite um caminho relativo';

export const fileExplorer__rename = (): string => 'Renomear';

export const fileExplorer__restore_editor_size = (): string => 'Restaurar tamanho do editor';

export const fileExplorer__root_directory_handling = ({ name }: { name: string }): string => `Como tratar ${name}/`;

export const fileExplorer__save = (): string => 'Salvar';

export const fileExplorer__save_as = (): string => 'Salvar como';

export const fileExplorer__save_changes_before_leaving = (): string => 'Salvar as alterações antes de sair?';

export const fileExplorer__search = (): string => 'Pesquisar';

export const fileExplorer__select_a_file = (): string => 'Selecione um arquivo';

export const fileExplorer__select_all = (): string => 'Selecionar tudo';

export const fileExplorer__selected_count_label = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'selecionado' : 'selecionados'}`;

export const fileExplorer__show_preview = (): string => 'Mostrar visualização';

export const fileExplorer__size = (): string => 'Tamanho';

export const fileExplorer__size_label = (): string => 'Tamanho:';

export const fileExplorer__status = (): string => 'Status';

export const fileExplorer__type = (): string => 'Tipo';

export const fileExplorer__type_to_narrow_results = (): string => 'Digite para restringir os resultados';

export const fileExplorer__unlock_to_enable = (): string => 'Desbloqueie para ativar';

export const fileExplorer__unlocked_click_to_lock = (): string => 'Desbloqueado — clique para bloquear';

export const fileExplorer__unsupported_items_were_skipped = ({ count }: { count: number }): string => `${count.toLocaleString()} ${count === 1 ? 'item não compatível foi ignorado' : 'itens não compatíveis foram ignorados'}.`;

export const fileExplorer__upload_files = (): string => 'Enviar arquivos';

export const fileExplorer__upload_files_unlock_to_enable = (): string => 'Enviar arquivos (desbloqueie para ativar)';

export const fileExplorer__uploading = (): string => 'Enviando…';

export const fileExplorer__view_bytes = (): string => "Ver bytes";

export const fileExplorer__view_source = (): string => 'Ver código-fonte';

export const fileExplorer__zip_archive = (): string => 'Arquivo ZIP';

export const fileExplorer__zip_cannot_be_extracted = (): string => 'Este arquivo não pode ser extraído. Ele ainda pode ser enviado como arquivo ZIP.';

export const fileExplorer__zip_file_upload = (): string => 'Enviar arquivo ZIP';

export const fileExplorer__zip_upload_preview_outdated = (): string => 'O destino mudou, então a visualização foi atualizada.';

export const formatSettingsSourceLabel__default = (): string => 'Padrão';

export const formatSettingsSourceLabel__none = (): string => 'Nenhum';

export const formatSettingsSourceLabel__value_from_chat = ({ value }: { value: string }): string => `Chat: ${value}`;

export const formatSettingsSourceLabel__value_from_global = ({ value }: { value: string }): string => `Global: ${value}`;

export const formatSettingsSourceLabel__value_from_group = ({ value }: { value: string }): string => `Grupo de conversas: ${value}`;

export const imageBenchmark__archive_saved = (): string => "ZIP da medição salvo";

export const imageBenchmark__available_models = (): string => "Configurações de modelos locais";

export const imageBenchmark__cancelled = (): string => "Cancelado";

export const imageBenchmark__check_plan = (): string => "Selecione modelos completos e configurações válidas (máximo 100 execuções, semente fixa). Limpe resultados antes de repetir.";

export const imageBenchmark__cold = (): string => "Worker novo";

export const imageBenchmark__cold_then_warm = (): string => "Primeiro novo, depois manter por modelo";

export const imageBenchmark__cooldown = (): string => "Pausa antes de cada execução (segundos)";

export const imageBenchmark__defaults_help = (): string => "Tamanho, etapas, textos e semente são comuns salvo alterações individuais. Etapas iguais não significam trabalho ou qualidade iguais. Veja os argumentos na solicitação efetiva.";

export const imageBenchmark__diagnostics = (): string => 'Diagnóstico';

export const imageBenchmark__download_zip = (): string => "Baixar ZIP da medição";

export const imageBenchmark__effective_request = (): string => "Solicitação efetiva e arquivos";

export const imageBenchmark__elapsed = (): string => "Tempo";

export const imageBenchmark__environment_notes = (): string => "Notas do ambiente (dispositivo, energia, outras tarefas)";

export const imageBenchmark__export_privacy = (): string => "O ZIP contém nomes locais, configurações, argumentos, notas e imagens opcionais. Revise antes de compartilhar. Textos são omitidos por padrão.";

export const imageBenchmark__exporting = (): string => "Criando ZIP…";

export const imageBenchmark__failed = (): string => "Falhou";

export const imageBenchmark__fairness = (): string => "O modelo normal é liberado antes de medir e os Workers ao mudar de modelo. Caches, outros apps, temperatura e liberação de memória GPU não são controlados.";

export const imageBenchmark__fresh_each = (): string => "Novo Worker em cada execução";

export const imageBenchmark__freshness_warning = (): string => "A reutilização difere do plano; verifique os registros.";

export const imageBenchmark__include_input_images_in_zip = (): string => "Incluir imagens de entrada originais no ZIP";

export const imageBenchmark__include_prompts = (): string => "Incluir textos nas configurações exportadas";

export const imageBenchmark__introduction = (): string => "Executa modelos locais em sequência e compara Workers novos e mantidos. Só começa ao pressionar Iniciar.";

export const imageBenchmark__keep_images = (): string => "Manter PNGs finais para o arquivo";

export const imageBenchmark__limits = (): string => "Até 100 execuções por lote. PNGs têm limite total de 128 MiB; omissões são registradas. Resultados ficam na memória até exportar.";

export const imageBenchmark__listed_order = (): string => "Ordem exibida";

export const imageBenchmark__model_load = (): string => "Carga do modelo";

export const imageBenchmark__model_sampling_defaults = (): string => "Usar guidance e amostrador do modelo";

export const imageBenchmark__new_measurement = (): string => "Limpar resultados para nova medição";

export const imageBenchmark__no_models = (): string => "Nenhum modelo de imagem local. Importe ou baixe na aba Gerar.";

export const imageBenchmark__order = (): string => "Ordem dos modelos";

export const imageBenchmark__override = (): string => "Substituir";

export const imageBenchmark__overrides = (): string => "Ajustes por modelo";

export const imageBenchmark__protocol = (): string => "Protocolo de medição";

export const imageBenchmark__queued = (): string => "Na fila";

export const imageBenchmark__results = (): string => "Resultados da medição";

export const imageBenchmark__reverse_order = (): string => "Ordem inversa";

export const imageBenchmark__run = (): string => "Execução";

export const imageBenchmark__running = (): string => "Executando";

export const imageBenchmark__runs_per_model = (): string => "Execuções por modelo (incluindo primeira)";

export const imageBenchmark__sampling = (): string => "Amostragem";

export const imageBenchmark__select_all = (): string => "Selecionar todos disponíveis";

export const imageBenchmark__select_none = (): string => "Limpar seleção";

export const imageBenchmark__shared_settings = (): string => "Configurações comuns";

export const imageBenchmark__skipped = (): string => "Ignorado";

export const imageBenchmark__start = (): string => "Iniciar medição";

export const imageBenchmark__stop = (): string => "Parar e liberar Worker";

export const imageBenchmark__succeeded = (): string => "Sucesso";

export const imageBenchmark__timeout = (): string => "Tempo limite por execução (segundos; 0 = nenhum)";

export const imageBenchmark__unavailable_components = (): string => "Componentes incompletos ou incompatíveis";

export const imageBenchmark__warm = (): string => "Worker mantido";

export const imageComposition__add = (): string => "Adicionar solicitação";

export const imageComposition__append = (): string => "Adicionar à lista";

export const imageComposition__assign = (): string => "Atribuir configuração atual do modelo";

export const imageComposition__assigned = (): string => "Atribuída";

export const imageComposition__auto = (): string => "Automático";

export const imageComposition__copy_example = ({ format }: { format: string }): string => `Copiar exemplo ${format}`;

export const imageComposition__down = (): string => "Mover para baixo";

export const imageComposition__download_results = (): string => "Baixar resultados em ZIP";

export const imageComposition__duplicate = (): string => "Duplicar";

export const imageComposition__export_notice = (): string => "Baixar todas as imagens confirmadas e salvas desta operação, incluindo as arquivadas? Entradas, prévias, conexões e caminhos dos modelos são excluídos. Prompts e parâmetros são incluídos. Este ZIP inclui as imagens salvas disponíveis no início do salvamento. As imagens concluídas depois podem ser salvas no próximo ZIP.";

export const imageComposition__generate = (): string => "Gerar todas as solicitações";

export const imageComposition__help = (): string => "Cada solicitação herda os ajustes compartilhados, exceto os substituídos. A execução segue a ordem da lista e para em caso de falha ou cancelamento.";

export const imageComposition__inherit = (): string => "Usar configuração compartilhada";

export const imageComposition__input_examples = (): string => "Formato de entrada e exemplos";

export const imageComposition__input_models_help = (): string => "Para usar outra configuração de modelos, adicione uiModelConfigurationSlot e atribua uma configuração a esse slot na interface após importar.";
