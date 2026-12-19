export const ImageEditor__discard = (): string => 'Descartar';

export const ImageEditor__discard_changes = (): string => 'Descartar alterações?';

export const ImageEditor__elliptical_selection = (): string => 'Seleção elíptica';

export const ImageEditor__fill_everything_outside_selection = (): string => 'Preencher tudo fora da seleção';

export const ImageEditor__fill_selection_area = (): string => 'Preencher área selecionada';

export const ImageEditor__finish = (): string => 'Concluir';

export const ImageEditor__flip_horizontal = (): string => 'Inverter horizontalmente';

export const ImageEditor__flip_vertical = (): string => 'Inverter verticalmente';

export const ImageEditor__free_resizing = (): string => 'Redimensionamento livre';

export const ImageEditor__image_editor = (): string => 'Editor de imagens';

export const ImageEditor__maintain_aspect_ratio = (): string => 'Manter proporção';

export const ImageEditor__mask_in = (): string => 'Mascarar dentro';

export const ImageEditor__mask_out = (): string => 'Mascarar fora';

export const ImageEditor__original = (): string => 'Orig.';

export const ImageEditor__output_format = (): string => 'Formato de saída';

export const ImageEditor__pick_color_from_canvas = (): string => 'Escolher cor na tela';

export const ImageEditor__recent = (): string => 'Recentes';

export const ImageEditor__rectangular_selection = (): string => 'Seleção retangular';

export const ImageEditor__redo = (): string => 'Refazer';

export const ImageEditor__reset = (): string => 'Redefinir';

export const ImageEditor__reset_image = (): string => 'Redefinir imagem';

export const ImageEditor__reset_zoom = (): string => 'Redefinir zoom';

export const ImageEditor__resize_px = (): string => 'Redimensionar (px)';

export const ImageEditor__rotate_left = (): string => 'Girar para a esquerda';

export const ImageEditor__rotate_right = (): string => 'Girar para a direita';

export const ImageEditor__selection = (): string => 'Seleção';

export const ImageEditor__toggle_tools_sidebar = (): string => 'Alternar barra lateral de ferramentas';

export const ImageEditor__tools = (): string => 'Ferramentas';

export const ImageEditor__transform = (): string => 'Transformar';

export const ImageEditor__transparent = (): string => 'Transparente';

export const ImageEditor__undo = (): string => 'Desfazer';

export const ImageEditor__wheel_to_zoom_middle_click_or_alt_plus_drag_to_pan = (): string => 'Use a roda para zoom. Clique com o botão do meio ou Alt+arraste para mover.';

export const ImageEditor__white = (): string => 'Branco';

export const ImageEditor__zoom = (): string => 'Zoom';

export const ImageEditor__zoom_in = (): string => 'Aumentar zoom';

export const ImageEditor__zoom_out = (): string => 'Diminuir zoom';

export const ImageEngineState__busy_during_generation = ({ phase }: { phase: string }): string => `A geração está em andamento (${phase}). Os valores só podem ser atualizados quando o mecanismo estiver ocioso.`;

export const ImageEngineState__could_not_read_state = (): string => "Não foi possível ler o estado do mecanismo.";

export const ImageEngineState__detail_label = ({ detail }: { detail: "model" | "profile" | "source" | "threads" }): string => {
  switch (detail) {
  case "model": return "Versão do modelo";
  case "profile": return "Perfil de execução";
  case "source": return "Origem do artefato";
  case "threads": return "Threads de CPU efetivas";
  default: {
    const exhaustive: never = detail;
    throw new Error(String(exhaustive));
  }
  }
};

export const ImageEngineState__engine_busy_until_idle = (): string => "O mecanismo está ocupado. Atualize os valores quando ele voltar a ficar ocioso.";

export const ImageEngineState__engine_state = (): string => "Estado do mecanismo";

export const ImageEngineState__memory_label = ({ measure }: { measure: "wasm" | "file-cache" | "model-tensors" | "host-buffers" | "non-host-buffers" | "last-cpu-buffers" | "last-non-cpu-buffers" | "last-unknown-buffers" }): string => {
  switch (measure) {
  case "wasm": return "Capacidade de memória Wasm";
  case "file-cache": return "Cache de leitura dos arquivos do modelo";
  case "model-tensors": return "Tamanho lógico dos tensores do modelo";
  case "host-buffers": return "Buffers gerenciados no host";
  case "non-host-buffers": return "Buffers gerenciados fora do host";
  case "last-cpu-buffers": return "Últimos buffers de execução de CPU informados";
  case "last-non-cpu-buffers": return "Últimos buffers de execução não CPU informados";
  case "last-unknown-buffers": return "Últimos buffers de execução informados (dispositivo desconhecido)";
  default: {
    const exhaustive: never = measure;
    throw new Error(String(exhaustive));
  }
  }
};

export const ImageEngineState__memory_observations = (): string => "Medições de memória";

export const ImageEngineState__memory_values_are_not_total_gpu_memory = (): string => "Essas categorias podem se sobrepor. Elas não representam um total, o uso físico de memória da GPU nem a memória disponível.";

export const ImageEngineState__no_model_loaded = (): string => "Nenhum modelo está carregado no mecanismo.";

export const ImageEngineState__not_observed_yet = (): string => "O estado do mecanismo ainda não foi consultado.";

export const ImageEngineState__observed_at = ({ time }: { time: string }): string => `Observado às ${time}`;

export const ImageEngineState__refresh_state = (): string => "Atualizar estado";

export const ImageEngineState__refreshing = (): string => "Atualizando…";

export const ImageEngineState__released = (): string => "Os recursos do mecanismo foram liberados.";

export const ImageEngineState__runtime_and_model = (): string => "Execução e modelo";

export const ImageEngineState__runtime_buffer_reports_may_be_missing = (): string => "Os valores dos buffers de execução vêm dos relatórios disponíveis e podem estar desatualizados. 0 B também pode significar que não há relatório.";

export const ImageEngineState__some_counters_saturated = (): string => "Um ou mais contadores internos atingiram o valor máximo.";

export const ImageEngineState__unavailable = (): string => "O estado do mecanismo não está disponível nesta versão.";

export const ImageEngineState__unknown_model = (): string => "Modelo desconhecido";

export const ImageGenerationEditor__choose_model_to_begin = (): string => 'Escolha um modelo salvo, prepare um em Modelos ou selecione arquivos locais abaixo.';

export const ImageGenerationEditor__custom_size = (): string => "Personalizado";

export const ImageGenerationEditor__edits_apply_to_next_generation = (): string => "As edições se aplicam à próxima geração.";

export const ImageGenerationEditor__fixed_seed = (): string => "Semente fixa";

export const ImageGenerationEditor__image_size = (): string => "Tamanho da imagem";

export const ImageGenerationEditor__model_configuration = (): string => "Componentes";

export const ImageGenerationEditor__new_seed_each_time = (): string => "Nova semente a cada vez";

export const ImageGenerationEditor__pick_new_seed = (): string => "Escolher uma nova semente e fixá-la";

export const ImageGenerationEditor__prepare_model = (): string => "Preparar um modelo";

export const ImageGenerationEditor__remote_catalog_is_out_of_date = (): string => "A lista de modelos remotos está desatualizada. Atualize-a antes de usar a seleção automática.";

export const ImageGenerationEditor__remote_catalog_requires_manual_selection = (): string => "Esta lista de modelos remotos não oferece seleção automática. Selecione o modelo e os componentes manualmente.";

export const ImageGenerationEditor__remote_presets_only_apply_shared_settings = (): string => "As predefinições remotas aplicam apenas configurações compatíveis com o método RPC de imagens. O provedor controla as configurações específicas do dispositivo.";

export const ImageGenerationEditor__resolution_must_use_supported_dimensions = (): string => "Use múltiplos de 64 entre 128 e 2048 pixels para largura e altura.";

export const ImageGenerationEditor__sampling_settings = (): string => 'Configurações de amostragem';

export const ImageGenerationEditor__selected_remote_files_are_unavailable_or_changed = (): string => "Alguns arquivos remotos selecionados estão indisponíveis, foram alterados ou são incompatíveis. Revise a configuração do modelo; os arquivos fixados não foram substituídos.";

export const ImageGenerationEditor__swap_width_and_height = (): string => "Trocar largura e altura";

export const ImageGenerationEditor__view_result = (): string => "Ver resultado";

export const ImageGenerationHistory__close_details = (): string => 'Fechar detalhes';

export const ImageGenerationHistory__delete_image_file = (): string => 'Excluir arquivo de imagem';

export const ImageGenerationHistory__deleting_image_file_affects_other_records = (): string => 'Apenas o arquivo da imagem gerada será excluído. O registro do histórico, as prévias e as imagens de entrada permanecerão. Outros registros que usam este arquivo não poderão mais exibir a imagem.';

export const ImageGenerationHistory__experimental_history_notice = (): string => 'Salvar o histórico de geração é experimental. Atualizações do Naidan podem causar perda de imagens ou informações. Baixe as imagens que deseja manter.';

export const ImageGenerationHistory__first_page = (): string => 'Primeira página';

export const ImageGenerationHistory__generation_details = (): string => 'Detalhes da geração';

export const ImageGenerationHistory__include_settings_in_png = (): string => 'Incluir configurações de geração no PNG';

export const ImageGenerationHistory__last_page = (): string => 'Última página';

export const ImageGenerationHistory__load_more = (): string => 'Carregar mais';

export const ImageGenerationHistory__loading_history = (): string => 'Carregando histórico…';

export const ImageGenerationHistory__next_page = (): string => 'Próxima página';

export const ImageGenerationHistory__no_history_found = (): string => 'Nenhuma geração salva encontrada.';

export const ImageGenerationHistory__opfs_required = (): string => 'O histórico está disponível quando o Naidan usa OPFS. Você ainda pode gerar e baixar imagens sem ele.';

export const ImageGenerationHistory__page_of_total = ({ page, total }: { page: number; total: number }): string => `Página ${page} de ${total}`;

export const ImageGenerationHistory__previous_page = (): string => 'Página anterior';

export const ImageGenerationHistory__read_warnings = ({ shown, total }: { shown: number; total: number }): string => `Avisos de leitura (${shown} de ${total})`;

export const ImageGenerationHistory__readable_matches = ({ shown, total }: { shown: number; total: number }): string => `Resultados legíveis: ${shown} de ${total}`;

export const ImageGenerationHistory__refresh = (): string => 'Atualizar';

export const ImageGenerationHistory__remove_from_history = (): string => 'Remover do histórico';

export const ImageGenerationHistory__removing_keeps_image_files = (): string => 'Remove apenas esta entrada. As imagens permanecem porque outros registros podem usá-las.';

export const ImageGenerationHistory__requested_seed = (): string => 'Seed solicitado';

export const ImageGenerationHistory__requested_settings = (): string => 'Configurações solicitadas';

export const ImageGenerationHistory__reuse_does_not_download_models = (): string => 'Reutilizar configurações não baixa modelos. Selecione novamente os arquivos ausentes. O seed -1 não identifica o seed aleatório usado.';

export const ImageGenerationHistory__reuse_settings = (): string => 'Reutilizar configurações';

export const ImageGenerationHistory__search_history = (): string => 'Buscar prompts e modelos';

export const ImageGenerationHistory__some_history_files_could_not_be_read = (): string => "Alguns arquivos do histórico não puderam ser lidos. Apenas registros legíveis são incluídos; seus arquivos não foram alterados.";

export const ImageGenerationHistory__use_as_initial_image = (): string => 'Usar como imagem inicial';

export const ImageGenerationHistory__use_as_reference_image = (): string => 'Usar como imagem de referência';

export const ImageGenerationHistory__zip_backups_include_saved_history = (): string => "Novos backups ZIP incluem o histórico de geração salvo e os arquivos de imagem disponíveis. Escolha “Substituir” para restaurar o histórico.";

export const ImageGenerationLab__back_to_generation = (): string => 'Voltar à geração';

export const ImageGenerationLab__continue_without_missing_files = (): string => 'Continuar sem arquivos ausentes';

export const ImageGenerationLab__debug = (): string => 'Depuração';

export const ImageGenerationLab__disabled_loras_not_restored = (): string => "Estas LoRAs desativadas não foram encontradas nem restauradas. Você pode continuar gerando.";

export const ImageGenerationLab__history = (): string => "Minhas imagens";

export const ImageGenerationLab__image_generation_entirely_in_browser = (): string => 'Geração de imagens inteiramente no navegador';

export const ImageGenerationLab__models = (): string => 'Modelos';

export const ImageGenerationLab__prepare_models_help = (): string => 'Baixe um modelo ou adicione uma pasta e volte à geração para escolher as configurações.';

export const ImageGenerationLab__record_detailed_logs = (): string => 'Registrar logs detalhados';

export const ImageGenerationLab__saved_models = (): string => "Modelos salvos";

export const ImageGenerationLab__select_missing_files = (): string => 'Alguns arquivos não puderam ser restaurados. Selecione-os novamente ou continue explicitamente sem eles.';

export const ImageGenerationMonitor__images_generated = ({ completed, total }: { completed: number, total: number }): string => `${completed} / ${total} imagens geradas`;

export const ImageGenerationMonitor__preparing_generation = (): string => "Preparando a geração…";

export const ImageGenerationMonitor__request_position = ({ current, total, image, images }: { current: number, total: number, image: number, images: number }): string => `Prompt ${current} / ${total} · Imagem ${image} / ${images}`;

export const ImageGenerationMonitor__saving_results = (): string => "Salvando resultados…";

export const ImageGenerationMonitor__unsaved_images = ({ count }: { count: number }): string => count === 1 ? `${count} imagem não salva` : `${count} imagens não salvas`;

export const ImageGenerationOperationActions__no_completed_images = (): string => "Ainda não há imagens concluídas para salvar.";

export const ImageGenerationOperationActions__saving_results = (): string => "Salvando resultados…";

export const ImageGenerationPreview__preview_from_cancelled_generation = (): string => 'Prévia da geração cancelada (inacabada)';

export const ImageGenerationPreview__preview_from_failed_generation = (): string => 'Prévia da geração que falhou (inacabada)';

export const ImageGenerationProgress__processing_step = ({ current, total }: { current: number; total: number }): string => `Processando etapa ${current} / ${total}`;

export const ImageGenerationProgress__steps_completed = ({ current, total }: { current: number; total: number }): string => `${current} / ${total} ${total === 1 ? 'etapa concluída' : 'etapas concluídas'}`;

export const ImageGenerationResults__about_saved_history = (): string => 'Sobre o histórico salvo';

export const ImageGenerationResults__current_images_are_temporary = (): string => "As imagens nesta tela são temporárias. As gerações salvas permanecem em Minhas imagens.";

export const ImageGenerationResults__display_settings = (): string => "Configurações de exibição";

export const ImageGenerationResults__history_save_failed_download_image = (): string => 'A imagem foi gerada, mas o histórico não pôde ser salvo. Você pode baixá-la abaixo.';

export const ImageGenerationResults__history_setting_applies_to_next_generation = (): string => "As alterações se aplicam à próxima geração.";

export const ImageGenerationResults__image_generation_failed = (): string => 'Falha ao gerar a imagem';

export const ImageGenerationResults__images_kept_on_screen = (): string => "Imagens mantidas nesta tela";

export const ImageGenerationResults__latest_generation = (): string => 'Última geração';

export const ImageGenerationResults__no_final_image_was_created = (): string => 'Esta tentativa não produziu uma imagem concluída.';

export const ImageGenerationResults__previous_results = (): string => 'Resultados anteriores';

export const ImageGenerationResults__retry_saving = (): string => 'Tentar salvar novamente';

export const ImageGenerationResults__return_to_opfs_to_retry = (): string => "Volte ao armazenamento OPFS para tentar salvar estas gerações novamente.";

export const ImageGenerationResults__save_generation_history = (): string => 'Salvar histórico de geração';

export const ImageGenerationResults__saved_to_history = (): string => "Salvo em Minhas imagens";

export const ImageGenerationResults__saving_history = (): string => 'Salvando histórico…';

export const ImageGenerationResults__unsaved_generations = (): string => 'Gerações não salvas';

export const ImageGenerationResults__view_diagnostics = (): string => 'Ver diagnóstico';

export const ImageGenerationResults__view_in_my_images = (): string => "Ver em Minhas imagens";

export const ImageGenerationSettings__auto = (): string => 'Automático';

export const ImageGenerationSettings__click_to_enter_specific_seed = (): string => 'Clique para inserir uma semente específica';

export const ImageGenerationSettings__create_image_experimental = (): string => 'Criar imagem (Experimental)';

export const ImageGenerationSettings__explicitly_generate_random_seed_in_browser_for_each_image = (): string => 'Gerar explicitamente uma semente aleatória no navegador para cada imagem';

export const ImageGenerationSettings__height = (): string => 'Altura';

export const ImageGenerationSettings__image_model = (): string => 'Modelo de imagem';

export const ImageGenerationSettings__jpeg = (): string => 'JPEG';

export const ImageGenerationSettings__no_tools_available_for_this_provider = (): string => 'Nenhuma ferramenta disponível para este provedor';

export const ImageGenerationSettings__number_of_images = (): string => 'Número de imagens';

export const ImageGenerationSettings__original = (): string => 'Original';

export const ImageGenerationSettings__png = (): string => 'PNG';

export const ImageGenerationSettings__qty = (): string => 'Qtd.';

export const ImageGenerationSettings__resolution = (): string => 'Resolução';

export const ImageGenerationSettings__save_format = (): string => 'Formato de salvamento';

export const ImageGenerationSettings__seed = (): string => 'Semente';

export const ImageGenerationSettings__select_image_model = (): string => 'Selecionar modelo de imagem';

export const ImageGenerationSettings__steps = (): string => 'Etapas';

export const ImageGenerationSettings__swap_width_and_height = (): string => 'Trocar largura e altura';

export const ImageGenerationSettings__webp = (): string => 'WebP';

export const ImageGenerationSettings__width = (): string => 'Largura';

export const ImageGenerationViewer__close_preview = (): string => 'Fechar prévia';

export const ImageGenerationViewer__details = (): string => "Details and actions";

export const ImageGenerationViewer__image_preview = (): string => 'Ver imagem';

export const ImageGenerationViewer__next_image = (): string => 'Próxima imagem';

export const ImageGenerationViewer__previous_image = (): string => 'Imagem anterior';

export const ImageGenerationViewer__reset_view = (): string => 'Ajustar imagem';

export const ImageGenerationViewer__zoom_in = (): string => 'Ampliar';

export const ImageGenerationViewer__zoom_out = (): string => 'Reduzir';

export const ImageGenerationWorkspace__generate_without_saving = (): string => "Gerar sem salvar neste espaço";

export const ImageHistoryImage__could_not_load_image = (): string => 'Não foi possível carregar a imagem.';

export const ImageHistoryImage__image_unavailable = (): string => 'Este arquivo de imagem não está disponível.';

export const ImageHistoryImage__loading_image = (): string => 'Carregando imagem…';

export const ImageHostModelDirectories__browser_storage = (): string => 'Armazenamento do navegador (OPFS)';

export const ImageHostModelDirectories__browser_storage_unavailable = (): string => 'Neste navegador, não é possível baixar modelos para o armazenamento do navegador (OPFS).';

export const ImageHostModelDirectories__choose_folder_above_owner = (): string => 'Escolha a pasta que contém as pastas dos proprietários do Hugging Face. Mantenha os caminhos dos arquivos de cada repositório.';

export const ImageHostModelDirectories__download_to = (): string => 'Baixar em';

export const ImageHostModelDirectories__example_folder_layout = (): string => 'Exemplos de nomes de pastas e arquivos';

export const ImageHostModelDirectories__folder_access = ({ access }: { access: 'readwrite' | 'read' | 'prompt' | 'missing' | 'error' | 'unsupported' }): string => ({
  readwrite: 'Acesso de leitura e gravação',
  read: 'Permissão de gravação necessária',
  prompt: 'Permissão necessária',
  missing: 'Selecione a pasta novamente',
  error: 'Pasta indisponível',
  unsupported: 'Indisponível neste navegador ou versão',
})[access];

export const ImageHostModelDirectories__link_folder = (): string => 'Vincular pasta';

export const ImageHostModelDirectories__linked_folder = (): string => 'Pasta vinculada';

export const ImageHostModelDirectories__linked_folders = ({ count }: { count: number }): string => `Pastas vinculadas (${count})`;

export const ImageHostModelDirectories__linked_folders_unavailable = (): string => 'Este navegador ou versão não permite vincular pastas.';

export const ImageHostModelDirectories__reconnect = (): string => 'Reconectar';

export const ImageHostModelDirectories__unlink = (): string => 'Desvincular';

export const ImageHostModelDirectories__unlink_keeps_files = (): string => 'Desvincular mantém todos os arquivos na pasta.';

export const ImageInferenceLocation__compute_with = (): string => "Processar com";

export const ImageInferenceLocation__connect_in_rpc_settings = (): string => "Antes de gerar, conecte explicitamente nas configurações do Naidan RPC.";

export const ImageInferenceLocation__explicit_model_configuration = (): string => "Configuração explícita do modelo";

export const ImageInferenceLocation__list_remote_models = (): string => "Listar modelos remotos";

export const ImageInferenceLocation__refresh_connections = (): string => "Atualizar conexões";

export const ImageInferenceLocation__remote_model = (): string => "Modelo remoto";

export const ImageInferenceLocation__remote_models_are_read_only = (): string => "Só é possível selecionar arquivos de modelo já existentes no dispositivo remoto. Downloads, importações e alterações nas configurações do provedor não são oferecidos intencionalmente.";

export const ImageInferenceLocation__this_device = (): string => "Este dispositivo";

export const ImageInferenceLocation__use_configuration = (): string => "Usar esta configuração";

export const ImageInfoDisplay__copy_prompt = (): string => 'Copiar prompt';

export const ImageInfoDisplay__copy_seed = (): string => 'Copiar semente';

export const ImageInfoDisplay__image_info = (): string => 'Informações da imagem';

export const ImageInfoDisplay__prompt = (): string => 'Prompt';

export const ImageInfoDisplay__seed = (): string => 'Semente';
