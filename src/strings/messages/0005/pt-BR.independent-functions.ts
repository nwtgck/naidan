export const DeveloperCspDiagnostics__none = (): string => 'None';

export const DeveloperCspDiagnostics__observed_headers = (): string => 'HTTP headers from this host';

export const DeveloperCspDiagnostics__only_for_development_never_for_security = (): string => 'Only for testing Naidan during development. This does not improve security and must never be used for security purposes.';

export const DeveloperCspDiagnostics__only_meta_added_through_naidan_is_listed = (): string => 'This records meta CSP actually added to the page through the Naidan API. Meta added manually in developer tools is outside its scope.';

export const DeveloperCspDiagnostics__only_part_of_the_policy_was_added = (): string => 'Only part of the policy was added. Reload before trying again.';

export const DeveloperCspDiagnostics__original_value_length = (): string => 'Original value length:';

export const DeveloperCspDiagnostics__parse_result = (): string => 'Parse result';

export const DeveloperCspDiagnostics__policy_could_not_be_observed = (): string => 'The policy could not be observed. Ordinary UI hints are omitted.';

export const DeveloperCspDiagnostics__policy_has_not_been_fetched = (): string => 'The policy has not been fetched.';

export const DeveloperCspDiagnostics__privacy_fetch_additions_confirmed = (): string => 'Additions confirmed';

export const DeveloperCspDiagnostics__privacy_fetch_confirmation_pending = (): string => 'Awaiting confirmation';

export const DeveloperCspDiagnostics__privacy_fetch_confirmation_pending_description = (): string => 'The addition result is not yet confirmed. Sending the policies alone does not confirm their addition.';

export const DeveloperCspDiagnostics__privacy_fetch_confirmation_unavailable = (): string => 'Confirmation unavailable';

export const DeveloperCspDiagnostics__privacy_fetch_confirmation_unavailable_description = (): string => 'Only the prefix shown here is confirmed. The state of later additions could not be confirmed.';

export const DeveloperCspDiagnostics__privacy_fetch_confirmed_meta_prefix = ({ confirmed, requested }: { confirmed: number, requested: number }): string => `Confirmed meta prefix: ${confirmed} of ${requested}.`;

export const DeveloperCspDiagnostics__privacy_fetch_meta_application = (): string => 'Meta additions to privacy-fetch';

export const DeveloperCspDiagnostics__privacy_fetch_meta_confirmation_limits = (): string => 'This confirms meta additions only. It does not reproduce restrictions before initial document loading, separate Workers, or directives unsupported in meta.';

export const DeveloperCspDiagnostics__privacy_fetch_not_ready = (): string => 'Not ready';

export const DeveloperCspDiagnostics__privacy_fetch_not_ready_description = (): string => 'The document has not been created or is still preparing. Changing this setting does not create it.';

export const DeveloperCspDiagnostics__report_only_does_not_block = (): string => 'Report-only policies do not block connections.';

export const DeveloperCspDiagnostics__save_and_add_meta_csp = (): string => 'Save and add meta CSP';

export const DeveloperCspDiagnostics__saved_development_meta_csp_value = (): string => 'Saved development meta CSP';

export const DeveloperCspDiagnostics__saved_meta_csp_display_is_truncated = (): string => 'The saved value is long; only the first 65,536 characters are shown.';

export const DeveloperCspDiagnostics__saved_meta_is_added_now_and_on_future_loads = (): string => 'Saving adds meta CSP to this page and applies the latest saved value on future page loads.';

export const DeveloperCspDiagnostics__saving_meta_csp = (): string => 'Saving…';

export const DeveloperCspDiagnostics__setting_saved = (): string => 'Setting saved.';

export const DeveloperOpenStateLinks__choose_data_to_omit = (): string => 'Escolha quais dados devem ser omitidos da URL gerada.';

export const DeveloperOpenStateLinks__copied_url_for_host = ({ host }: { host: string }): string => (
  `URL de ${host} copiada`
);

export const DeveloperOpenStateLinks__copy_url_for_host = ({ host }: { host: string }): string => (
  `Copiar URL para ${host}`
);

export const DeveloperOpenStateLinks__curated = (): string => 'Curado';

export const DeveloperOpenStateLinks__develop_branch = (): string => 'branch develop';

export const DeveloperOpenStateLinks__exclude_attachments = (): string => 'Não incluir anexos';

export const DeveloperOpenStateLinks__exclude_chat_history = (): string => 'Não incluir histórico de conversas';

export const DeveloperOpenStateLinks__exclude_chats = (): string => 'Não incluir conversas';

export const DeveloperOpenStateLinks__excluded_data = (): string => 'Dados não incluídos';

export const DeveloperOpenStateLinks__failed_to_copy_state_url = ({ errorMessage }: { errorMessage: string }): string => (
  `Falha ao copiar a URL do estado atual: ${errorMessage}`
);

export const DeveloperOpenStateLinks__failed_to_open_state_url = ({ errorMessage }: { errorMessage: string }): string => (
  `Falha ao abrir a URL do estado atual: ${errorMessage}`
);

export const DeveloperOpenStateLinks__local_only = (): string => 'Somente local';

export const DeveloperOpenStateLinks__open_current_state = (): string => 'Abrir estado atual';

export const DeveloperOpenStateLinks__open_host = ({ host }: { host: string }): string => (
  `Abrir ${host}`
);

export const DeveloperOpenStateLinks__open_state_description = (): string => 'Abra este estado de armazenamento em outra implantação usando o mesmo formato de importação por URL de Compartilhar via URL.';

export const DeveloperOpenStateLinks__production = (): string => 'Produção';

export const DeveloperOpenStateLinks__standard = (): string => 'Padrão';

export const DeveloperOpenStateLinks__state_contents = (): string => 'Conteúdo do estado';

export const DeveloperTab__clear_all = (): string => 'Limpar tudo';

export const DeveloperTab__clear_all_cache_storage = (): string => 'Limpar todo o armazenamento em cache';

export const DeveloperTab__clear_cache_storage_warning = (): string => 'Tem certeza de que deseja excluir todas as entradas da API Cache Storage do navegador? Isso fará com que o aplicativo baixe novamente todos os recursos na próxima recarga.';

export const DeveloperTab__confirm_data_reset = (): string => 'Confirmar redefinição de dados';

export const DeveloperTab__could_not_save_offline_files = (): string => "Não foi possível salvar os arquivos para uso off-line. Atualize o app ou tente novamente quando estiver on-line.";

export const DeveloperTab__create_long_sample_chat = (): string => 'Criar conversa de exemplo longa';

export const DeveloperTab__create_sample_chat = (): string => 'Criar conversa de exemplo';

export const DeveloperTab__danger_zone = (): string => 'Zona de perigo';

export const DeveloperTab__debug_and_testing = (): string => 'Depuração e testes';

export const DeveloperTab__deletes_cache_storage_entries = (): string => 'Exclui todas as entradas da API Cache Storage do navegador';

export const DeveloperTab__developer_tools = (): string => 'Ferramentas de desenvolvedor';

export const DeveloperTab__execute_reset = (): string => 'Executar redefinição';

export const DeveloperTab__experimental_features = (): string => 'Recursos experimentais';

export const DeveloperTab__offline_files_saved = (): string => "Arquivos para uso off-line salvos";

export const DeveloperTab__perform_window_reload = (): string => 'Executar uma recarga simples da janela';

export const DeveloperTab__reload_application = (): string => 'Recarregar aplicativo';

export const DeveloperTab__reset = (): string => 'Redefinir';

export const DeveloperTab__reset_all_app_data_warning = (): string => 'Tem certeza de que deseja redefinir todos os dados do aplicativo? Isso excluirá todas as conversas, grupos de conversas e configurações do local de armazenamento atual.';

export const DeveloperTab__reset_all_application_data = (): string => 'Redefinir todos os dados do aplicativo';

export const DeveloperTab__reset_data_provider_warning = ({ storageType }: { storageType: string }): string => (
  `Esta ação não pode ser desfeita. Ela excluirá permanentemente todo o histórico de conversas, grupos de conversas e configurações armazenados no provedor ${storageType}.`
);

export const DeveloperTab__sample_conversations_description = (): string => 'Adiciona conversas de exemplo para verificações de renderização e testes de navegação em conversas longas.';

export const DeveloperTab__save_remaining_app_files_for_offline_use = (): string => "Salvar os arquivos restantes do app para uso off-line";

export const DeveloperTab__saving_offline_files = (): string => "Salvando arquivos para uso off-line…";

export const DeveloperTab__simulate_pwa_update = (): string => 'Simular atualização do PWA';

export const DeveloperTab__toggle_update_notification = (): string => 'Alternar notificação de atualização para testes';

export const DeveloperToolsPanel__audio_response_investigation = (): string => "Investigação de respostas de áudio";

export const DeveloperToolsPanel__check_the_standalone_runtime = (): string => "Verifique o funcionamento da versão independente.";

export const DeveloperToolsPanel__check_transformers_model_compatibility = (): string => "Examine a compatibilidade sem baixar os modelos completos.";

export const DeveloperToolsPanel__compare_audio_responses = (): string => "Compare respostas geradas a partir do mesmo áudio.";

export const DeveloperToolsPanel__developer_settings = (): string => "Configurações de desenvolvedor";

export const DeveloperToolsPanel__hosted_version_only = (): string => "Disponível apenas na versão hospedada.";

export const DeveloperToolsPanel__image_generation_investigation = (): string => "Investigação de geração de imagens";

export const DeveloperToolsPanel__investigations = (): string => "Investigações";

export const DeveloperToolsPanel__llama_cpp_inference_diagnostics = (): string => "Diagnóstico de inferência do llama.cpp";

export const DeveloperToolsPanel__measure_audio_transcription = (): string => "Examine os resultados do reconhecimento e os tempos de processamento de arquivos de áudio ou gravações.";

export const DeveloperToolsPanel__measure_image_generation = (): string => "Examine a velocidade de geração e o estado da execução.";

export const DeveloperToolsPanel__measure_saved_lm_models = (): string => "Meça o desempenho e examine a execução dos modelos salvos.";

export const DeveloperToolsPanel__open_advanced_settings = (): string => "Abra configurações avançadas e recursos para desenvolvedores.";

export const DeveloperToolsPanel__settings = (): string => "Configurações";

export const DeveloperToolsPanel__standalone_verification = (): string => "Verificação da versão independente";

export const DeveloperToolsPanel__standalone_version_only = (): string => "Disponível apenas na versão independente.";

export const DeveloperToolsPanel__transcription_investigation = (): string => "Investigação de transcrição";

export const DeveloperToolsPanel__transformers_model_support_investigation = (): string => "Investigação de compatibilidade de modelos do Transformers.js";

export const DevelopmentMetaCspRecovery__clear_saved_meta_csp_setting = (): string => 'Clear saved setting';

export const DevelopmentMetaCspRecovery__clearing_saved_meta_csp = (): string => 'Clearing…';

export const DevelopmentMetaCspRecovery__close_notice = (): string => 'Fechar aviso';

export const DevelopmentMetaCspRecovery__could_not_clear_saved_setting = (): string => 'The saved setting could not be cleared. Try again.';

export const DevelopmentMetaCspRecovery__development_meta_csp = (): string => 'Development CSP';

export const DevelopmentMetaCspRecovery__development_only_never_for_security = (): string => 'Not for security use';

export const DevelopmentMetaCspRecovery__setting_cleared_current_meta_remains = (): string => 'Setting cleared; meta on this page remains active.';

export const DevelopmentMetaCspRecovery__storage_changed_try_again = (): string => 'The storage changed. Try again.';

export const EditorV4__close_find = (): string => 'Fechar pesquisa';

export const EditorV4__document_counts = ({ lines, characters, words }: { lines: number, characters: number, words: number }): string => (
  `Linhas ${lines} · Caracteres ${characters} · Palavras ${words}`
);

export const EditorV4__document_statistics = (): string => 'Estatísticas do documento';

export const EditorV4__editor_options = (): string => 'Opções do editor';

export const EditorV4__emacs_key_bindings = (): string => 'Atalhos do Emacs';

export const EditorV4__find_in_document = (): string => 'Localizar no documento';

export const EditorV4__find_match_position = ({ index, count }: { index: number, count: number }): string => (
  `${index} de ${count}`
);

export const EditorV4__find_next = (): string => 'Próxima ocorrência';

export const EditorV4__find_previous = (): string => 'Ocorrência anterior';

export const EditorV4__invalid_regular_expression = (): string => 'Expressão regular inválida';

export const EditorV4__line_and_column = ({ line, column }: { line: number, column: number }): string => (
  `Ln ${line}, Col ${column}`
);

export const EditorV4__line_numbers = (): string => 'Números de linha';

export const EditorV4__match_case = (): string => 'Diferenciar maiúsculas de minúsculas';

export const EditorV4__redo = (): string => 'Refazer';

export const EditorV4__replace_all = (): string => 'Substituir tudo';

export const EditorV4__replace_current = (): string => 'Substituir ocorrência atual';

export const EditorV4__replace_with = (): string => 'Substituir por';

export const EditorV4__replacement_too_large = (): string => 'Há caracteres demais para substituir em uma operação';

export const EditorV4__search_timed_out = (): string => 'Tempo limite da pesquisa excedido';

export const EditorV4__search_unavailable = (): string => 'Pesquisa indisponível';

export const EditorV4__select_all_occurrences = (): string => 'Selecionar todas as ocorrências';

export const EditorV4__select_next_occurrence = (): string => 'Adicionar a próxima ocorrência à seleção';

export const EditorV4__selected_characters = ({ count }: { count: number }): string => (
  `${count} selecionados`
);

export const EditorV4__text_editor = (): string => 'Editor de texto';

export const EditorV4__toggle_replace_field = (): string => 'Mostrar ou ocultar o campo de substituição';

export const EditorV4__undo = (): string => 'Desfazer';

export const EditorV4__use_regular_expression = (): string => 'Usar expressão regular';

export const EditorV4__word_wrap = (): string => 'Quebra de linha';

export const EndpointPresetButtons__connection_presets = (): string => 'Predefinições de conexão';

export const EngineResourcesPanel__about_memory_sampling = (): string => 'Sobre a medição de memória';

export const EngineResourcesPanel__by_engine = (): string => 'Por mecanismo';

export const EngineResourcesPanel__compute_buffers = (): string => 'Buffers de computação';

export const EngineResourcesPanel__could_not_release_engine = (): string => "Não foi possível liberar os recursos do mecanismo.";

export const EngineResourcesPanel__could_not_release_model = (): string => 'Não foi possível liberar este modelo.';

export const EngineResourcesPanel__could_not_stop_engine_yet = (): string => "Ainda não foi possível parar o mecanismo. Tente novamente.";

export const EngineResourcesPanel__dedicated_worker = (): string => "Worker dedicado";

export const EngineResourcesPanel__engine_wide_webgpu_buffers = (): string => 'Buffers WebGPU comuns do mecanismo';

export const EngineResourcesPanel__image_model = (): string => 'Modelo de geração de imagens';

export const EngineResourcesPanel__inference_running = (): string => "Inferência em andamento";

export const EngineResourcesPanel__inference_state = (): string => 'Estado de inferência';

export const EngineResourcesPanel__kv_cache = (): string => 'Cache KV';

export const EngineResourcesPanel__kv_cache_within_state = (): string => 'Cache KV no estado de inferência';

export const EngineResourcesPanel__loaded_models = ({ count }: { count: number }): string => `Modelos carregados: ${count}`;

export const EngineResourcesPanel__loading_model = (): string => 'Carregando';

export const EngineResourcesPanel__memory_data_unavailable = (): string => 'Dados de memória indisponíveis';

export const EngineResourcesPanel__memory_details = (): string => 'Detalhes da memória';

export const EngineResourcesPanel__memory_not_measured = (): string => 'Não medida';

export const EngineResourcesPanel__memory_sample_note = (): string => "Veja os recursos conectados a esta aba. A memória só é medida quando o mecanismo está ocioso. Os buffers do gerenciador de modelos de imagem mostram a última medição manual do mesmo modelo.";

export const EngineResourcesPanel__model_list_unavailable = (): string => 'Lista de modelos indisponível';

export const EngineResourcesPanel__model_manager_device_buffers = (): string => 'Buffers de dispositivo do gerenciador de modelos';

export const EngineResourcesPanel__model_projector = (): string => 'Projetor do modelo';

export const EngineResourcesPanel__model_webgpu_buffers = (): string => 'Buffers WebGPU dos modelos';

export const EngineResourcesPanel__model_weights = (): string => 'Pesos do modelo';

export const EngineResourcesPanel__no_loaded_models = (): string => 'Nenhum modelo carregado';

export const EngineResourcesPanel__nothing_loaded = (): string => "Nada carregado";

export const EngineResourcesPanel__other_loaded_models = ({ count }: { count: number }): string => `Outros modelos carregados: ${count}`;

export const EngineResourcesPanel__partial_memory_capacity = ({ capacity }: { capacity: string }): string => `${capacity} (medição parcial)`;

export const EngineResourcesPanel__processing = (): string => "Processando";

export const EngineResourcesPanel__refresh_information = (): string => 'Atualizar informações';

export const EngineResourcesPanel__release = (): string => "Liberar";

export const EngineResourcesPanel__release_all = (): string => "Liberar tudo";

export const EngineResourcesPanel__releasing = (): string => "Liberando…";

export const EngineResourcesPanel__resources_loaded = (): string => "Recursos carregados";

export const EngineResourcesPanel__shared_and_dedicated_workers = (): string => "Workers compartilhados e dedicados";

export const EngineResourcesPanel__shared_worker = (): string => "Worker compartilhado";

export const EngineResourcesPanel__speech_recognition_model = (): string => 'Modelo de reconhecimento de fala';

export const EngineResourcesPanel__stop_and_release = (): string => "Parar e liberar";

export const EngineResourcesPanel__stop_and_release_all = (): string => "Parar e liberar tudo";

export const EngineResourcesPanel__stop_inference_and_release = (): string => "Parar inferência e liberar";

export const EngineResourcesPanel__stop_inference_and_release_all = (): string => "Parar inferência e liberar tudo";

export const EngineResourcesPanel__unavailable = (): string => "Indisponível";

export const EngineResourcesPanel__voice_conversation_model = (): string => 'Modelo de conversa por voz';

export const EngineResourcesPanel__wasm_bar_scale = ({ capacity }: { capacity: string }): string => `Escala do Wasm: 0–${capacity}`;

export const EngineResourcesPanel__wasm_linear_memory = (): string => "Memória linear do Wasm";

export const EngineResourcesPanel__webgpu_buffer_capacity_note = (): string => 'Os valores de WebGPU mostram a capacidade dos buffers medidos. A quantidade de memória física liberada pode variar.';

export const EngineResourcesPanel__webgpu_buffers_to_release = ({ capacity }: { capacity: string }): string => `Buffers WebGPU a liberar · ${capacity}`;

export const EngineResourcesPanel__webgpu_measurement_unsupported = (): string => 'Medição do WebGPU incompatível';

export const EngineResourcesPanel__webgpu_not_in_use = (): string => 'WebGPU não está em uso';

export const ExperimentalFeatureRow__details = (): string => 'Detalhes';

export const ExperimentalFeatureRow__details_for = ({ title }: { title: string }): string => `Detalhes de ${title}`;

export const ExperimentalFeatureRow__disabled = (): string => 'Desativado';

export const ExperimentalFeatureRow__enabled = (): string => 'Ativado';

export const FeatureFlagsSettings__cancel = (): string => 'Cancelar';

export const FeatureFlagsSettings__disable_fake_lm = (): string => 'Desativar modo de depuração do Fake LM';

export const FeatureFlagsSettings__disable_folders = (): string => 'Desativar pastas';

export const FeatureFlagsSettings__disable_move_chat_on_send = (): string => 'Desativar “Mover conversa ao enviar”';

export const FeatureFlagsSettings__disable_shell = (): string => 'Desativar Shell no navegador';

export const FeatureFlagsSettings__disable_tool_config_persistence = (): string => 'Desativar persistência da configuração de ferramentas';

export const FeatureFlagsSettings__enable = (): string => 'Ativar';

export const FeatureFlagsSettings__enable_experimental_feature = (): string => 'Ativar recurso experimental?';

export const FeatureFlagsSettings__enable_fake_lm = (): string => 'Ativar modo de depuração do Fake LM';

export const FeatureFlagsSettings__enable_folders = (): string => 'Ativar pastas';

export const FeatureFlagsSettings__enable_move_chat_on_send = (): string => 'Ativar “Mover conversa ao enviar”';

export const FeatureFlagsSettings__enable_shell = (): string => 'Ativar Shell no navegador';

export const FeatureFlagsSettings__enable_tool_config_persistence = (): string => 'Ativar persistência da configuração de ferramentas';

export const FeatureFlagsSettings__experimental_feature_warning = (): string => 'Este recurso é experimental. Atualizações futuras podem incluir alterações incompatíveis ou remover a compatibilidade com dados e comportamentos introduzidos por esta opção.';

export const FeatureFlagsSettings__fake_lm_debug_mode = (): string => 'Modo de depuração do Fake LM';

export const FeatureFlagsSettings__features_may_change = (): string => 'Recursos experimentais podem mudar ou ser removidos em versões futuras. Revise os detalhes antes de ativá-los.';

export const FeatureFlagsSettings__folders = (): string => 'Pastas';

export const FeatureFlagsSettings__folders_disabled_details = (): string => 'Desativado para este perfil do navegador. Ative para restaurar a aba Pastas e acessar novamente as pastas armazenadas.';

export const FeatureFlagsSettings__folders_enabled_details = (): string => 'Ativado por padrão para este perfil do navegador. Desative para ocultar a aba Pastas sem alterar os dados de pastas armazenados.';

export const FeatureFlagsSettings__generation_speed = (): string => "Velocidade de geração";

export const FeatureFlagsSettings__hosted_build_only = (): string => 'Somente na versão hospedada. Versões Standalone não incluem o Fake LM.';

export const FeatureFlagsSettings__move_chat_disabled_details = (): string => 'Desativado por padrão. Ative se listas longas de conversas dificultarem encontrar as conversas ativas.';

export const FeatureFlagsSettings__move_chat_enabled_details = (): string => 'Quando uma mensagem é enviada, a conversa vai para o topo do seu grupo. Conversas de nível superior ficam logo abaixo dos grupos de conversas.';
