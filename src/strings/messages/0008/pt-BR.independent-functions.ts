export const ImageInfoDisplay__size = (): string => 'Tamanho';

export const ImageInfoDisplay__steps = (): string => 'Etapas';

export const ImageInputControls__add_reference_images = (): string => "Adicionar imagens de referência";

export const ImageInputControls__change_strength = (): string => "Intensidade da alteração";

export const ImageInputControls__choose_image = (): string => "Escolher imagem";

export const ImageInputControls__choose_png_jpeg_or_webp = (): string => "Escolha uma imagem PNG, JPEG ou WebP não vazia.";

export const ImageInputControls__clipboard_failed = (): string => "Could not read the clipboard. Check browser permissions or focus this area and use Ctrl+V or ⌘V.";

export const ImageInputControls__clipboard_no_image = (): string => "There is no PNG, JPEG or WebP image on the clipboard.";

export const ImageInputControls__clipboard_unavailable = (): string => "Clipboard reading is unavailable. Focus this area and use Ctrl+V or ⌘V instead.";

export const ImageInputControls__drop_image_here = (): string => "Solte uma imagem aqui ou escolha um arquivo";

export const ImageInputControls__expand_image = (): string => "Ampliar imagem";

export const ImageInputControls__image_count = ({ count }: { count: number }): string => `${count} imagens`;

export const ImageInputControls__initial_image = (): string => "Imagem inicial (imagem para imagem)";

export const ImageInputControls__initial_image_help = (): string => "A imagem inicial é ajustada ao tamanho da saída. Maior intensidade altera mais a imagem. Pixels transparentes usam fundo branco.";

export const ImageInputControls__input_images = (): string => "Imagens de entrada";

export const ImageInputControls__model_support_required = (): string => "Referências exigem um modelo treinado para usá-las. Gerar uma imagem não comprova seu uso. Imagens iniciais e de referência podem ser combinadas.";

export const ImageInputControls__move_earlier = (): string => "Mover para antes";

export const ImageInputControls__move_later = (): string => "Mover para depois";

export const ImageInputControls__paste_help = (): string => "Focus this area and paste an image with Ctrl+V or ⌘V. Plain text is not imported.";

export const ImageInputControls__paste_image = (): string => "Paste image";

export const ImageInputControls__preview_unavailable = (): string => "Não foi possível visualizar esta imagem. Escolha outra.";

export const ImageInputControls__reading_clipboard = (): string => "Reading clipboard…";

export const ImageInputControls__reference_images = (): string => "Imagens de referência (condicionamento)";

export const ImageInputControls__reference_images_help = (): string => "As imagens de referência são enviadas ao modelo nesta ordem. O suporte a imagens varia conforme o modelo.";

export const ImageInputControls__remove = (): string => "Remover";

export const ImageInputControls__replace_image = (): string => "Substituir";

export const ImageLoraControls__add_adapter = (): string => "Adicionar adaptador";

export const ImageLoraControls__choose_adapters_for_selected_model = (): string => 'Escolha adaptadores para o modelo selecionado. Gerar uma imagem não confirma a aplicação do LoRA. Ative o modo de depuração para inspecionar os registros. Esta seleção não é salva.';

export const ImageLoraControls__choose_files = (): string => 'Escolher arquivos';

export const ImageLoraControls__choose_saved_adapter = (): string => "Escolher um adaptador salvo";

export const ImageLoraControls__choose_up_to_16_gguf_or_safetensors_files = (): string => 'Escolha até 16 arquivos GGUF ou safetensors não vazios.';

export const ImageLoraControls__enabled = (): string => 'Ativado';

export const ImageLoraControls__lora_adapters = (): string => 'LoRA';

export const ImageLoraControls__remove = (): string => 'Remover';

export const ImageLoraControls__saved_adapter_compatibility_unverified = (): string => "A compatibilidade com o modelo selecionado não foi verificada. Os adaptadores só são adicionados quando você os escolhe.";

export const ImageLoraControls__saved_adapters = (): string => "Adaptadores salvos";

export const ImageLoraControls__selected_adapters = ({ count }: { count: number }): string => `${count} ativas`;

export const ImageLoraControls__strength = (): string => 'Intensidade';

export const ImageModelCatalog__checking_saved_models = (): string => 'Verificando modelos salvos. Os downloads estarão disponíveis ao terminar.';

export const ImageModelCatalog__download_queue = (): string => "Fila de downloads";

export const ImageModelCatalog__int8_convrot_download_and_use_are_unavailable = (): string => 'O mecanismo atual de imagens não oferece suporte a INT8 ConvRot. Esta configuração não pode ser baixada nem usada no aplicativo.';

export const ImageModelCatalog__optional_lora = (): string => "LoRA opcional";

export const ImageModelCatalog__queued = (): string => "Na fila";

export const ImageModelCatalog__recommended = (): string => 'Recomendado';

export const ImageModelCatalog__reference_style_lora_help = (): string => "Adaptador de referência de estilo/edição para Krea 2 Turbo. Requer uma imagem de referência. Após baixar, adicione nos controles de LoRA. A aplicação nativa não foi verificada.";

export const ImageModelCatalog__saved_choose_in_lora_controls = (): string => "Salvo — selecione nos controles de LoRA";

export const ImageModelCatalog__update_the_image_engine_to_use_this_quantization = (): string => 'Atualize o mecanismo de geração de imagens para baixar e usar esta quantização no aplicativo.';

export const ImageModelLocalFileRecovery__add_image_model_files_then_select_the_model = (): string => 'Add image model files already on your device or link their folder, then select the model in image generation.';

export const ImageModelLocalFileRecovery__could_not_open_local_image_model_files = (): string => 'Could not open the local image model files.';

export const ImageModelNumberInput__automatic = (): string => 'Automático';

export const ImageModelNumberInput__fixed = (): string => 'Fixo';

export const ImageModelNumberInput__model_recommended_value = (): string => 'Recomendação do modelo';

export const ImageModelNumberInput__naidan_standard_value = (): string => 'Valor padrão do Naidan';

export const ImageModelPicker__choose_a_model = (): string => "Escolher um modelo";

export const ImageModelPicker__search_choices = (): string => "Pesquisar opções";

export const ImageModelPicker__use_built_in_component = (): string => 'Usar componente integrado';

export const ImageNumberPreferenceMenu__change_with_model = (): string => 'Alterar conforme o modelo';

export const ImageNumberPreferenceMenu__keep_using_this_number = (): string => 'Continuar usando este valor';

export const ImagePendingHistory__discard = (): string => "Descartar dados não salvos";

export const ImagePendingHistory__discard_warning = (): string => "Descartar esta imagem não salva? As imagens salvas não serão excluídas.";

export const ImagePendingHistory__download_image = (): string => "Baixar imagem";

export const ImagePendingHistory__save_without_generating_again = (): string => "Tente salvar as imagens originais sem gerá-las novamente. As imagens não salvas serão perdidas ao fechar esta aba.";

export const ImagePendingHistory__unsaved_images = (): string => "Imagens não salvas";

export const ImagePendingRuns__completion_unconfirmed = (): string => "Conclusão não confirmada — salvar não marca esta execução como bem-sucedida.";

export const ImagePendingRuns__discard_pending_save = (): string => "Descartar salvamento pendente";

export const ImagePendingRuns__discard_warning = (): string => "Descartar este salvamento pendente? Os dados não salvos serão perdidos. As imagens já salvas não serão excluídas.";

export const ImagePendingRuns__download_image = (): string => "Baixar imagem";

export const ImagePendingRuns__run_information_pending = (): string => "As informações da geração não foram salvas. Os dados da imagem podem já estar salvos.";

export const ImagePendingRuns__save_without_generating_again = (): string => "Tente salvar no armazenamento original sem gerar novamente. Os dados não salvos são perdidos ao fechar esta aba.";

export const ImagePendingRuns__unsaved_runs = (): string => "Gerações não salvas";

export const ImageRecoveredOutputs__discard_image = (): string => "Descartar imagem recuperada";

export const ImageRecoveredOutputs__discard_warning = (): string => "Descartar esta imagem recuperada da memória? Imagens já salvas não serão excluídas. Aguarde o término de qualquer salvamento em andamento.";

export const ImageRecoveredOutputs__download_image = (): string => "Baixar imagem";

export const ImageRecoveredOutputs__managed_by_pending_run = (): string => "Esta imagem pertence a uma execução não salva. Use o painel de execuções não salvas para tentar salvar novamente ou descartar a execução.";

export const ImageRecoveredOutputs__recovery_explanation = (): string => "Todos os dados da imagem foram recebidos, mas não foi possível confirmar a conclusão da geração. Salvar ou baixar estas imagens não marca a execução como bem-sucedida. Os dados permanecem ao fechar a área de trabalho, mas não ao fechar esta aba do navegador.";

export const ImageRecoveredOutputs__unconfirmed = (): string => "Conclusão não confirmada";

export const ImageRecoveredOutputs__unconfirmed_images = (): string => "Imagens recuperadas — conclusão não confirmada";

export const ImageRemoteModelConfiguration__select_automatically = (): string => "Selecionar automaticamente";

export const ImageRepositoryImport__choose_files = (): string => "Selecionar arquivos de modelo";

export const ImageRepositoryImport__drop_help = (): string => "Solte aqui uma pasta de modelos ou arquivos GGUF ou safetensors.";

export const ImageSamplingReceipt__name_not_reported = (): string => 'Nome não registrado';

export const ImageSamplingReceipt__used_for_generation = (): string => 'Usado na geração';

export const ImageVaeTileSizeInput__automatic = (): string => 'Automático';

export const ImageVaeTileSizeInput__fixed = (): string => 'Fixo';

export const ImportExportModal__add_new = (): string => 'Adicionar novo';

export const ImportExportModal__also_in_this_zip = (): string => "Também neste ZIP";

export const ImportExportModal__analyzing_file = (): string => 'Analisando arquivo...';

export const ImportExportModal__append_keeps_current_data = (): string => 'Adicione novos itens do arquivo ZIP mantendo seus dados atuais intactos.';

export const ImportExportModal__append_merge = (): string => 'Adicionar (Mesclar)';

export const ImportExportModal__append_preset = (): string => 'Adicionar predefinição';

export const ImportExportModal__append_restores_initial_settings = (): string => 'Se você ainda usa as configurações iniciais, a opção Adicionar também restaura as configurações do ZIP.';

export const ImportExportModal__back = (): string => 'Voltar';

export const ImportExportModal__back_to_menu = (): string => '← Voltar ao menu';

export const ImportExportModal__base64_contains_the_same_zip_data_without_a_url = (): string => "Prepare the same selected ZIP data as a Base64 string, then copy it. The data is not placed in a URL.";

export const ImportExportModal__base64_copied = (): string => "Base64 copied.";

export const ImportExportModal__base64_string = (): string => "Base64 string";

export const ImportExportModal__cancel = (): string => 'Cancelar';

export const ImportExportModal__chat_count = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'conversa' : 'conversas'}`;

export const ImportExportModal__chat_title_prefix = (): string => 'Prefixo do título da conversa';

export const ImportExportModal__chats = (): string => 'Conversas';

export const ImportExportModal__compressing_data = (): string => 'Compactando dados...';

export const ImportExportModal__content_preview = (): string => 'Prévia do conteúdo';

export const ImportExportModal__copy_base64 = (): string => "Copy Base64";

export const ImportExportModal__copy_zip_as_base64 = (): string => "Copy ZIP as Base64";

export const ImportExportModal__could_not_copy_base64 = (): string => "Could not copy Base64.";

export const ImportExportModal__could_not_prepare_base64 = (): string => "Could not prepare Base64.";

export const ImportExportModal__could_not_read_base64_zip = (): string => "Could not read the ZIP from Base64.";

export const ImportExportModal__custom_click_to_reset = (): string => 'Personalizado (clique para redefinir)';

export const ImportExportModal__default_marker = (): string => '(Padrão)';

export const ImportExportModal__default_model = (): string => 'Modelo padrão';

export const ImportExportModal__download_full_backup = (): string => "Baixe um backup ZIP dos seus dados do Naidan.";

export const ImportExportModal__download_zip = (): string => 'Baixar ZIP';

export const ImportExportModal__drop_one_zip_at_a_time = (): string => 'Solte um arquivo ZIP por vez.';

export const ImportExportModal__error = (): string => 'Erro';

export const ImportExportModal__exclude_chat_files = (): string => "Excluir arquivos de conversa";

export const ImportExportModal__exclude_chat_history = (): string => 'Não incluir histórico de conversas';

export const ImportExportModal__exclude_chats = (): string => 'Não incluir conversas';

export const ImportExportModal__experimental = (): string => 'Experimental';

export const ImportExportModal__export = (): string => 'Exportar';

export const ImportExportModal__export_failed = (): string => 'Falha na exportação';

export const ImportExportModal__export_now = (): string => 'Exportar agora';

export const ImportExportModal__export_options = (): string => 'Opções de exportação';

export const ImportExportModal__export_successful = (): string => 'Exportação concluída com sucesso!';

export const ImportExportModal__failed_to_analyze_file = (): string => 'Falha ao analisar o arquivo';

export const ImportExportModal__filename_tag_example = (): string => 'ex.: before-update';

export const ImportExportModal__filename_tag_optional = (): string => 'Etiqueta do nome do arquivo (Opcional)';

export const ImportExportModal__files = (): string => 'Arquivos';

export const ImportExportModal__folders = (): string => "Pastas";

export const ImportExportModal__global_system_prompt = (): string => 'Prompt de sistema global';

export const ImportExportModal__group_name_prefix = (): string => 'Prefixo do nome do grupo';

export const ImportExportModal__groups = (): string => 'Grupos';

export const ImportExportModal__ignore = (): string => 'Ignorar';

export const ImportExportModal__image_generation_data = (): string => "Dados de geração de imagens";

export const ImportExportModal__image_generation_files_are_still_included = (): string => "O ZIP ainda inclui os arquivos usados nas gerações de imagens salvas.";

export const ImportExportModal__import = (): string => 'Importar';

export const ImportExportModal__import_export = (): string => 'Importar / Exportar';

export const ImportExportModal__import_failed = (): string => 'Falha na importação';

export const ImportExportModal__import_successful = (): string => 'Importação concluída com sucesso!';

export const ImportExportModal__importing_data = (): string => 'Importando dados...';

export const ImportExportModal__keep_current = (): string => 'Manter atual';

export const ImportExportModal__linked_folders_need_access_on_this_device = (): string => "Os arquivos das pastas vinculadas permanecem nessas pastas. Para usar os vínculos restaurados, é preciso ter acesso às pastas neste dispositivo.";

export const ImportExportModal__lm_parameters = (): string => 'Parâmetros do LM (temperatura etc.)';

export const ImportExportModal__mode_and_data_strategy = (): string => 'Modo e estratégia de dados';

export const ImportExportModal__model_graph_definitions = (): string => "Definições de grafos de modelos";

export const ImportExportModal__next = (): string => 'Avançar';

export const ImportExportModal__no_settings_or_profiles = (): string => 'Nenhuma configuração ou perfil encontrado neste backup.';

export const ImportExportModal__output_filename = (): string => 'Nome do arquivo de saída';

export const ImportExportModal__overwrite = (): string => 'Sobrescrever';

export const ImportExportModal__paste_base64_to_import = (): string => "Paste Base64 to import";

export const ImportExportModal__paste_the_base64_zip_to_review_before_importing = (): string => "Paste the copied Base64 string. Review the restored ZIP and import settings before importing.";

export const ImportExportModal__portable_data = (): string => 'Dados portáteis';

export const ImportExportModal__prepare_base64 = (): string => "Prepare Base64";

export const ImportExportModal__preparing_base64 = (): string => "Preparing Base64…";

export const ImportExportModal__profiles = (): string => 'Perfis';

export const ImportExportModal__provider_profiles = (): string => 'Perfis de provedores';

export const ImportExportModal__read_base64 = (): string => "Read Base64";

export const ImportExportModal__ready_to_export = (): string => 'Pronto para exportar';

export const ImportExportModal__replace_clears_current_data = (): string => "Apaga as conversas, configurações, fluxos de trabalho, dados de geração de imagens, pastas do navegador, vínculos para pastas, definições de grafos de modelos e conexões RPC atuais. Em seguida, restaura os dados do ZIP. Os itens atuais ausentes do ZIP são removidos.";

export const ImportExportModal__replace_restore = (): string => 'Substituir (Restaurar)';

export const ImportExportModal__restore_if_initial = (): string => 'Restaurar se não houver alterações';

export const ImportExportModal__restore_preset = (): string => 'Restaurar predefinição';

export const ImportExportModal__rpc_connections = (): string => "Conexões RPC";

export const ImportExportModal__rpc_private_keys_stay_in_the_original_browser = (): string => "As chaves privadas de RPC permanecem no navegador que as criou.";

export const ImportExportModal__settings_and_profiles = (): string => 'Configurações e perfis';

export const ImportExportModal__title_generation_model = (): string => 'Modelo de geração de títulos';

export const ImportExportModal__untitled_chat = (): string => 'Conversa sem título';

export const ImportExportModal__upload_backup_to_restore_or_merge = (): string => 'Selecione um ZIP de backup ou solte-o aqui para restaurar ou mesclar seus dados.';

export const ImportExportModal__url_and_http_headers = (): string => 'URL e cabeçalhos HTTP';

export const ImportExportModal__verifying_integrity = (): string => 'Verificando integridade...';

export const ImportExportModal__view_in_file_explorer = (): string => 'Ver no explorador de arquivos';

export const ImportExportModal__workflow_run_history = (): string => "Histórico de execuções de fluxos de trabalho";

export const ImportExportModal__workflows = (): string => "Fluxos de trabalho";

export const ImportExportModal__zip_may_include_connection_credentials = (): string => "O ZIP pode conter credenciais das suas configurações de conexão.";

export const ImportExportService__export_dump_failed = (): string => 'Falha ao exportar o dump';

export const ImportExportService__invalid_zip_file = (): string => 'Arquivo ZIP inválido';

export const LanguageSelector__language = (): string => 'Idioma';

export const LauncherSettings__could_not_save_display_settings = (): string => 'Não foi possível salvar as configurações de exibição. Tente novamente.';

export const LauncherSettings__only_changes_visibility_on_home_and_in_the_launcher = (): string => 'Altera apenas a visibilidade na página inicial e no iniciador.';

export const LauncherSettings__show_unimplemented_launcher_entries = (): string => 'Mostrar itens não implementados no iniciador';

export const LlamaCppBrowserArchitectureSettings__applies_on_next_qwen4_use = (): string => 'Aplica-se na próxima vez que você usar um modelo Qwen4 compatível. Se a geração ficar muito mais lenta, tente desativar esta opção.';

export const LlamaCppBrowserArchitectureSettings__could_not_save_optimization_settings = (): string => 'Não foi possível salvar as configurações de otimização da inferência.';

export const LlamaCppBrowserArchitectureSettings__optimize_qwen4_inference = (): string => 'Otimizar a inferência do Qwen4';

export const LlamaCppBrowserDeletionDialog__also_delete_shared_multimodal_files = (): string => "Excluir também os arquivos multimodais compartilhados";

export const LlamaCppBrowserDeletionDialog__other_variants_will_lose_multimodal_support = (): string => "Outras variantes deste repositório também usam esses arquivos e perderão o suporte multimodal.";

export const LlamaCppBrowserDownloadDestination__browser_storage = (): string => 'Armazenamento do navegador (OPFS)';

export const LlamaCppBrowserDownloadDestination__download_to = (): string => 'Baixar em';

export const LlamaCppBrowserDownloadDestination__linked_folder = (): string => 'Pasta vinculada';

export const LlamaCppBrowserDownloadDestination__not_linked = (): string => 'Not linked';

export const LlamaCppBrowserDownloadDestination__reconnect_in_folder_settings = (): string => 'Open Link folder beside a download destination to reconnect.';

export const LlamaCppBrowserDownloadSources__copy_failed = (): string => "Não foi possível copiar. Selecione a URL para copiá-la manualmente.";

export const LlamaCppBrowserDownloadSources__copy_url = (): string => "Copiar URL";

export const LlamaCppBrowserDownloadSources__current_file = (): string => "Arquivo atual";

export const LlamaCppBrowserDownloadSources__files_and_sources = (): string => "Arquivos e fontes de download";

export const LlamaCppBrowserDownloadSources__request_urls_help = (): string => "Estas são as URLs de arquivo solicitadas pelo Naidan.";

export const LlamaCppBrowserDownloadSources__revision = (): string => "Revisão";

export const LlamaCppBrowserDownloadSources__url_copied = (): string => "URL copiada.";

export const LlamaCppBrowserErrorDetails__copied = (): string => "Copiado";

export const LlamaCppBrowserErrorDetails__copy_details = (): string => "Copiar detalhes";

export const LlamaCppBrowserErrorDetails__copy_failed_select_the_text = (): string => "Não foi possível copiar. Selecione o texto para copiá-lo.";

export const LlamaCppBrowserErrorDetails__details = (): string => "Detalhes";
