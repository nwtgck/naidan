export const SHARED__all_chats = (): string => 'Todos os chats';

export const SHARED__assistant = (): string => 'Assistente';

export const SHARED__browser_provided = (): string => 'Fornecido pelo navegador';

export const SHARED__cancel = (): string => 'Cancelar';

export const SHARED__choose_which_chats_are_visible_to_the_shell = (): string => 'Escolha quais chats ficam visíveis para o shell.';

export const SHARED__configure_browser_based_shell_access = (): string => 'Configure o acesso ao shell pelo navegador.';

export const SHARED__confirm = (): string => 'Confirmar';

export const SHARED__connection_failed_check_url_or_provider = (): string => 'Falha na conexão. Verifique a URL ou o provedor.';

export const SHARED__current_chat = (): string => 'Chat atual';

export const SHARED__current_chat_plus_chat_group = (): string => 'Chat atual + grupo de conversas';

export const SHARED__download_portable_html_edition = (): string => "Baixar versão HTML portátil";

export const SHARED__expose_chat_discovery_paths = (): string => 'Expor caminhos de descoberta de chats';

export const SHARED__extract_the_zip_and_open_index_html_no_http_server_required = (): string => "Extraia o ZIP e abra index.html diretamente no navegador (file://). Não é necessário um servidor HTTP.";

export const SHARED__generated_image = (): string => 'imagem gerada';

export const SHARED__local_and_memory_storage_expose_wesh_as_read_only_without_tmp = (): string => 'O armazenamento local e em memória expõe o Wesh como somente leitura, sem /tmp.';

export const SHARED__model_folders_choose_folder_above_owner = (): string => 'Escolha a pasta que contém as pastas dos proprietários do Hugging Face. Mantenha os caminhos dos arquivos de cada repositório.';

export const SHARED__model_folders_choose_one_parent_folder_not_a_file = (): string => "Escolha uma pasta pai com pastas de proprietário/repositório, não um arquivo individual.";

export const SHARED__model_folders_folder_access = ({ access }: { access: 'readwrite' | 'read' | 'prompt' | 'missing' | 'error' | 'unsupported' }): string => ({
  readwrite: 'Acesso de leitura e gravação',
  read: 'Permissão de gravação necessária',
  prompt: 'Permissão necessária',
  missing: 'Selecione a pasta novamente',
  error: 'Pasta indisponível',
  unsupported: 'Indisponível neste navegador ou versão',
})[access];

export const SHARED__model_folders_linked_folders_unavailable = (): string => 'Linking folders on your device is not available in this environment.';

export const SHARED__model_folders_reconnect = (): string => 'Reconectar';

export const SHARED__model_folders_unlink = (): string => 'Desvincular';

export const SHARED__model_folders_unlink_keeps_files = (): string => 'Desvincular mantém todos os arquivos na pasta.';

export const SHARED__model_folders_use_models_directly_from_your_device = (): string => 'Use model files directly from a folder on your device. No copy is stored in the browser, saving browser storage space.';

export const SHARED__model_folders_use_the_folder_button_to_link_this_folder = (): string => "Use o botão de pasta para vincular esta pasta. É necessário acesso persistente ao diretório.";

export const SHARED__model_import_how_to_use_files = (): string => "Como usar os arquivos do modelo";

export const SHARED__model_import_link_folder = (): string => 'Vincular pasta';

export const SHARED__model_import_save_for_after_reload = (): string => "Salve uma cópia no navegador para usar novamente após recarregar.";

export const SHARED__model_import_save_in_browser = (): string => "Salvar no navegador";

export const SHARED__model_import_temporary_until_reload = (): string => "Use os arquivos sem salvar uma cópia. Disponíveis até recarregar ou fechar esta página.";

export const SHARED__model_import_unavailable = (): string => 'Unavailable';

export const SHARED__model_import_use_temporarily = (): string => "Usar temporariamente";

export const SHARED__mount = (): string => 'Montagem';

export const SHARED__no_models_found_at_this_endpoint = (): string => 'Nenhum modelo encontrado neste endpoint.';

export const SHARED__portable_html_edition = (): string => "Versão HTML portátil";

export const SHARED__run_in_your_browser = (): string => "Executar no navegador";

export const SHARED__unsupported_experimental_endpoint = (): string => 'Endpoint experimental não compatível';

export const SHARED__use_model_in_this_chat = (): string => "Use in this chat";

export const SHARED__uses_a_language_model_provided_and_managed_by_the_browser = (): string => 'Usa um modelo de linguagem fornecido e gerenciado pelo navegador.';

export const SHARED__visibility = (): string => 'Visibilidade';

export const SHARED__writable_tmp_is_available_with_opfs_storage = (): string => 'O armazenamento OPFS disponibiliza um /tmp gravável.';

export const AboutPortableEditionHelp__how_to_use_the_portable_html_edition = (): string => 'Como usar a edição HTML portátil';

export const AboutTab__about_naidan = (): string => 'Sobre o Naidan';

export const AboutTab__built_with_open_source_software = (): string => 'O Naidan é construído com software de código aberto incrível. Agradecemos à comunidade por suas contribuições.';

export const AboutTab__documentation = (): string => 'Documentação';

export const AboutTab__download_zip = (): string => 'Baixar ZIP';

export const AboutTab__github_repository = (): string => 'Repositório do GitHub';

export const AboutTab__learn_how_to_use_naidan = (): string => 'Saiba como usar o Naidan.';

export const AboutTab__loading_licenses = (): string => 'Carregando licenças...';

export const AboutTab__open_source_licenses = (): string => 'Licenças de código aberto';

export const AboutTab__privacy_focused_local_lm_interface = (): string => 'Uma interface de LLM voltada à privacidade para uso local, projetada para ser executada diretamente de um diretório portátil.';

export const AboutTab__unknown_package = (): string => 'Pacote desconhecido';

export const AboutTab__version = ({ version }: { version: string }): string => (
  `Versão ${version}`
);

export const AboutTab__view_license_text = (): string => 'Ver texto da licença';

export const AboutTab__view_source_code = (): string => 'Ver código-fonte';

export const AppCommandRuntime__could_not_create_chat = (): string => "Não foi possível criar a conversa.";

export const AppCommandRuntime__retry = (): string => "Tentar novamente";

export const AppEntrySurface__could_not_open_local_model = (): string => "Não foi possível abrir este modelo local. Confira os arquivos GGUF selecionados e tente novamente.";

export const AppEntrySurface__drop_gguf_files_or_model_folders = (): string => "Solte arquivos GGUF ou pastas de modelos";

export const AppSidebar__back_to_chats = (): string => "Voltar às conversas";

export const AppSidebar__could_not_load_sidebar = (): string => "Não foi possível carregar a barra lateral.";

export const AppSidebar__model_preview = (): string => "Prévia do modelo";

export const AppSidebar__preparing_sidebar = (): string => "Preparando…";

export const AppSidebar__retry = (): string => "Tentar novamente";

export const AssistantProcessSequence__and_more = ({ count }: { count: number }): string => `e mais ${count}`;

export const AssistantProcessSequence__less = (): string => 'Menos';

export const AssistantProcessSequence__process_details = (): string => 'Detalhes do processo';

export const AssistantProcessSequence__show = (): string => 'Mostrar';

export const AssistantProcessSequence__thinking_steps = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'etapa de raciocínio' : 'etapas de raciocínio'}`;

export const AssistantProcessSequence__tool_executions = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'execução de ferramenta' : 'execuções de ferramenta'}`;

export const AssistantProcessSequence__used_tools = ({ toolNames }: { toolNames: string }): string => `Usou ${toolNames}`;

export const AssistantWaitingIndicator__waiting_for_response = (): string => 'Aguardando resposta...';

export const AudioTranscriptionModelSelector__compatibility_unconfirmed = (): string => "Compatibilidade não confirmada";

export const AudioTranscriptionModelSelector__could_not_get_quantizations = (): string => "Não foi possível obter as quantizações.";

export const AudioTranscriptionModelSelector__for_transcription = (): string => "Para transcrição";

export const AudioTranscriptionModelSelector__model_groups = (): string => "Grupos de modelos";

export const AudioTranscriptionModelSelector__models_to_download = (): string => "Modelos para baixar";

export const AudioTranscriptionModelSelector__more_matching_models = ({ count }: { count: number }): string => `Outros modelos salvos (${count})`;

export const AudioTranscriptionModelSelector__no_gguf_choices = (): string => "Não há arquivos GGUF selecionáveis.";

export const AudioTranscriptionModelSelector__no_saved_models = (): string => "Não há modelos salvos";

export const AudioTranscriptionModelSelector__other_saved_models = (): string => "Outros modelos salvos";

export const AudioTranscriptionModelSelector__supports_transcription = (): string => "Compatíveis com transcrição";

export const AudioTranscriptionModelSources__checking_repository = (): string => "Verificando o repositório…";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__choose_a_file = (): string => "Choose a file";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__could_not_check_repository = (): string => "Could not check the repository. Try again.";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__could_not_prepare_model = (): string => "Could not prepare the model. Choose a complete speech recognition GGUF or try again.";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__model_file = (): string => "Model file";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__no_single_file_models = (): string => "No complete single-file GGUF models were found in this repository.";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__preparing_model = (): string => "Preparing model…";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__select_model = (): string => "Select model";

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionSidebar__transcribe_a_file = (): string => 'Transcribe a file';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionSidebar__voice_input = (): string => 'Voice input';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__about_automatic_copy = (): string => 'About automatic copy';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__audio_language = (): string => 'Audio language';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__audio_source = (): string => 'Audio source';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__automatic_copy = (): string => 'Automatic copy';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__automatic_detection = (): string => 'Automatic detection';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__automatically_copy_recognized_text = (): string => 'Automatically copies recognized text to the clipboard so you can paste it into other apps. Your browser or the focused window may limit automatic copying.';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__cancel = (): string => "Cancel";

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__change_file = (): string => 'Change file';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__characters = ({ count }: { count: number }): string => `${count.toLocaleString('en')} ${count === 1 ? 'character' : 'characters'}`;

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__choose_audio_or_video_file = (): string => 'Choose an audio or video file';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__choose_file = (): string => 'Choose a file';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__clear_text = (): string => "Clear text";

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__copied = (): string => 'Copied';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__copy = (): string => 'Copy';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__could_not_auto_copy = (): string => "Could not copy automatically. You can use the Copy button.";

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__could_not_copy_select_the_text = (): string => 'Could not copy the text. Select it and copy it manually.';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__could_not_open_floating_window = (): string => "Could not open the floating window.";

export const AudioTranscriptionWorkspace__could_not_save_the_transcript = (): string => 'Não foi possível salvar a transcrição.';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__drop_audio_or_video_file = (): string => 'Drop an audio or video file';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__edit_transcribed_text = (): string => 'Edit transcribed text';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__end_voice_input = (): string => 'End voice input';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__english = (): string => 'English';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__file = (): string => 'File';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__finishing_input = (): string => "Processing input…";

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__floating_window_unavailable = (): string => "The floating window is unavailable in this browser.";

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__full_transcription_copied = ({ count }: { count: number }): string => `${count.toLocaleString('en')} ${count === 1 ? 'character' : 'characters'} copied in full`;

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__full_transcription_not_copied = ({ count }: { count: number }): string => `${count.toLocaleString('en')} ${count === 1 ? 'character' : 'characters'} · full text not copied`;

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__input_stopped_backpressure = (): string => "Voice input stopped because there was too much audio waiting to be processed.";

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__input_stopped_text_limit = (): string => "Voice input stopped because the text limit was reached.";

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__japanese = (): string => 'Japanese';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__load_local_model_automatically = (): string => "Load the saved model automatically";

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__microphone = (): string => 'Microphone';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__microphone_input_active = (): string => "Microphone active";

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__microphone_segment_max_seconds = (): string => "Max. microphone segment (seconds)";

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__open_floating_window = (): string => "Open floating window";

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__or = (): string => 'or';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__partial_transcription = (): string => "Transcription in progress";

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__pause = (): string => 'Pause';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__pause_voice_input = (): string => 'Pause voice input';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__preparing_model = (): string => "Preparing model…";

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__remove_file = (): string => 'Remove file';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__resume = (): string => 'Resume';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__resume_voice_input = (): string => 'Resume voice input';

export const AudioTranscriptionWorkspace__save_as_text_file = (): string => 'Salvar como arquivo de texto';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__start_voice_input = (): string => 'Start voice input';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__tap_to_resume_auto_copy = (): string => "Click or tap to retry auto-copy.";

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__text = (): string => 'Text';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__transcribe = (): string => 'Transcribe';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__transcribed_text = (): string => 'Transcribed text';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__transcription_result = (): string => 'Transcription result';

// TODO: Translate this message into Brazilian Portuguese.
export const AudioTranscriptionWorkspace__use_audio_from_video = (): string => 'Use audio from the video';

export const BrowserConnectionSelection__api_key = (): string => 'Chave de API';

export const BrowserConnectionSelection__api_url = (): string => 'URL da API';

export const BrowserConnectionSelection__available_in_this_browser = (): string => 'Disponível neste navegador';

export const BrowserConnectionSelection__browser_managed_models = (): string => 'Modelos gerenciados pelo navegador';

export const BrowserConnectionSelection__browser_provided_model = (): string => 'Modelo fornecido pelo navegador';

export const BrowserConnectionSelection__checking_browser_model = (): string => 'Verificando a disponibilidade neste navegador';

export const BrowserConnectionSelection__choose_model = (): string => 'Escolher um modelo';

export const BrowserConnectionSelection__configure_api_key = (): string => 'Definir chave de API';

export const BrowserConnectionSelection__configured = (): string => 'Configurado';

export const BrowserConnectionSelection__connect_to_ai_outside_the_browser_or_browser_provided_models = (): string => "Conecte-se à IA fora do seu navegador ou a modelos fornecidos pelo navegador.";

export const BrowserConnectionSelection__connection = (): string => 'Conexão';

export const BrowserConnectionSelection__could_not_check_browser_model = (): string => 'Não foi possível verificar o modelo do navegador. Tente novamente.';

export const BrowserConnectionSelection__could_not_fetch_models = (): string => 'Não foi possível obter a lista de modelos. Verifique a URL e a autenticação e tente novamente.';

export const BrowserConnectionSelection__could_not_prepare_browser_model = (): string => 'Não foi possível preparar o modelo do navegador. Tente novamente.';

export const BrowserConnectionSelection__could_not_save_connection = (): string => 'Não foi possível salvar a conexão. Os dados preenchidos foram mantidos. Tente novamente.';

export const BrowserConnectionSelection__enter_api_key = (): string => 'Digite uma chave de API';

export const BrowserConnectionSelection__fetch_models = (): string => 'Obter lista de modelos';

export const BrowserConnectionSelection__first_preparation_required = (): string => 'É necessário preparar na primeira utilização';

export const BrowserConnectionSelection__header_name_example = (): string => 'Authorization, X-API-Key etc.';

export const BrowserConnectionSelection__hide_api_key = (): string => 'Ocultar chave de API';

export const BrowserConnectionSelection__http_headers_optional = (): string => 'Cabeçalhos HTTP (opcional)';

export const BrowserConnectionSelection__invalid_api_url = (): string => 'Digite uma URL HTTP ou HTTPS válida.';

export const BrowserConnectionSelection__localhost_models_are_fetched_automatically = (): string => 'A lista de modelos só é obtida automaticamente para URLs de localhost.';

export const BrowserConnectionSelection__model = (): string => 'Modelo';

export const BrowserConnectionSelection__model_selection = (): string => 'Seleção de modelo';

export const BrowserConnectionSelection__model_type_depends_on_browser = (): string => 'O modelo e sua preparação dependem do navegador.';

export const BrowserConnectionSelection__models_on_your_device_or_server = (): string => 'Modelos executados em um dispositivo ou servidor';

export const BrowserConnectionSelection__no_models_returned = (): string => 'Nenhum modelo foi retornado. Verifique a conexão e tente novamente.';

export const BrowserConnectionSelection__ollama_url = (): string => 'URL do Ollama';

export const BrowserConnectionSelection__openai_and_other_api_services = (): string => 'OpenAI e outros serviços de API';

export const BrowserConnectionSelection__openai_compatible_api = (): string => 'API compatível com OpenAI';

export const BrowserConnectionSelection__optional = (): string => '(opcional)';

export const BrowserConnectionSelection__retry_check = (): string => 'Verificar novamente';

export const BrowserConnectionSelection__run_on_your_device = (): string => 'Executar no dispositivo';

export const BrowserConnectionSelection__show_api_key = (): string => 'Mostrar chave de API';

export const BrowserConnectionSelection__unavailable_in_this_environment = (): string => 'Indisponível neste ambiente';

export const BrowserConnectionSelection__use_browser_managed_model = (): string => 'Use neste dispositivo um modelo fornecido e gerenciado pelo navegador.';

export const BrowserConnectionSelection__use_openai_ollama_and_more = (): string => 'Usar OpenAI, Ollama e outros';

export const BrowserConnectionSelection__use_this_connection = (): string => 'Usar esta conexão';

export const BrowserInferenceWorkerSettings__could_not_save_inference_settings = (): string => 'Não foi possível salvar as configurações de inferência.';

export const BrowserInferenceWorkerSettings__could_not_start_sharing_across_tabs = (): string => 'Não foi possível iniciar o compartilhamento entre abas.';

export const BrowserInferenceWorkerSettings__currently_using_inference_mode = ({ engine, mode }: { engine: string, mode: string }): string => `${engine} está usando “${mode}” no momento.`;

export const BrowserInferenceWorkerSettings__dedicatedworker_and_sharedworker = (): string => 'Executar em cada aba usa DedicatedWorker. Compartilhar entre abas usa SharedWorker.';

export const BrowserInferenceWorkerSettings__default_model_limit = ({ count }: { count: number }): string => `Padrão (${count})`;

export const BrowserInferenceWorkerSettings__how_browser_inference_runs = (): string => 'Como a inferência é executada no navegador';

export const BrowserInferenceWorkerSettings__how_to_use_llama_cpp_models = (): string => 'Como usar modelos do llama.cpp';

export const BrowserInferenceWorkerSettings__inference_settings_differ_by_engine = (): string => 'O modo de execução varia conforme o mecanismo.';

export const BrowserInferenceWorkerSettings__keep_loaded_models_or_use_them_together = (): string => 'Ao alternar, você pode reutilizar modelos carregados enquanto houver memória disponível, com uma solicitação de cada vez. Usar modelos diferentes ao mesmo tempo pode consumir mais memória.';

export const BrowserInferenceWorkerSettings__maximum_models_in_one_worker = (): string => "Limite de modelos por worker";

export const BrowserInferenceWorkerSettings__model_limit_applies_when_models_use_one_worker = (): string => "Quando um worker precisa de espaço para um novo modelo, ele libera o modelo que está há mais tempo sem uso.";

export const BrowserInferenceWorkerSettings__no_model_limit = (): string => "Sem limite";

export const BrowserInferenceWorkerSettings__preset_applies_to_engines_that_can_share = (): string => 'O ajuste geral se aplica apenas aos mecanismos que podem compartilhar modelos entre abas.';

export const BrowserInferenceWorkerSettings__reuse_loaded_models_across_tabs = (): string => 'O compartilhamento permite que abas da mesma versão do Naidan reutilizem modelos carregados e reduzam o uso de memória. As alterações se aplicam após as tarefas em andamento.';

export const BrowserInferenceWorkerSettings__run_in_each_tab = (): string => 'Executar em cada aba';

export const BrowserInferenceWorkerSettings__share_across_tabs = (): string => 'Compartilhar entre abas';

export const BrowserInferenceWorkerSettings__switch_between_models = (): string => 'Alternar entre modelos';

export const BrowserInferenceWorkerSettings__tab_sharing_unavailable = (): string => 'O compartilhamento entre abas não está disponível neste ambiente.';

export const BrowserInferenceWorkerSettings__tab_sharing_unavailable_in_standalone = (): string => 'O compartilhamento entre abas não está disponível na versão independente.';
