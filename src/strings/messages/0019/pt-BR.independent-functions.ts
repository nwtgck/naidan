export const liveConversation__model_finished_before_all_input = (): string => "O modelo encerrou a sessão antes de enviar toda a entrada prevista.";

export const liveConversation__model_inventory_failed = (): string => 'Could not find the selected model. Refresh the model list or choose another model.';

export const liveConversation__model_load_estimate_uses_stage_weights = (): string => "Progresso estimado da preparação e do carregamento do modelo.";

export const liveConversation__model_loaded = (): string => 'Model loaded';

export const liveConversation__model_loading_time = (): string => "Carregamento do modelo (última carga)";

export const liveConversation__model_preference_failed = (): string => 'Could not save the model selection. You can still use it for this conversation.';

export const liveConversation__model_read_bytes = ({ loaded, total }: { loaded: string, total: string }): string => `Lidos: ${loaded} / ${total} MiB`;

export const liveConversation__model_setup = (): string => 'Choose a model and its companion file together. These conversations require a WebGPU JSPI runtime.';

export const liveConversation__mute_microphone = (): string => "Silenciar microfone";

export const liveConversation__mute_playback = (): string => 'Mute playback (still generates audio)';

export const liveConversation__new_conversation = (): string => 'New conversation';

export const liveConversation__new_conversation_confirmation = (): string => "Iniciar uma nova conversa? A conversa atual, o rascunho, as mensagens na fila, o áudio mantido em memória e a entrada e os resultados da análise serão apagados. O modelo carregado permanecerá na memória. Para trocar de modelo, carregue o modelo selecionado separadamente. Arquivos criados pelo shell do navegador não serão excluídos.";

export const liveConversation__no_folder = (): string => 'Choose an existing folder';

export const liveConversation__no_text_recognized = (): string => "Nenhum texto foi reconhecido. Ouça o áudio de entrada e tente outro modelo.";

export const liveConversation__open_transcription_tools = (): string => "Abrir transcrição";

export const liveConversation__output_audio_cannot_keep_up = (): string => "A reprodução do áudio da resposta não conseguiu acompanhar o ritmo. A conversa foi interrompida. Inicie novamente.";

export const liveConversation__output_audio_length = (): string => "Duração do áudio de saída";

export const liveConversation__output_channels = (): string => 'Generate for the next response';

export const liveConversation__output_lateness_includes_input_and_queue = (): string => "O atraso da saída é medido do horário previsto da entrada correspondente até o recebimento da saída, excluindo o quadro inicial. Inclui agendamento da entrada, filas de processamento e entrega; não é o tempo até uma resposta falada.";

export const liveConversation__overall_model_load_estimate = (): string => "Progresso geral estimado";

export const liveConversation__partial_audio = (): string => 'Partial audio from an interrupted turn';

export const liveConversation__partial_conversation_audio = (): string => 'Este áudio pode conter apenas parte da conversa.';

export const liveConversation__partial_generation_saved = (): string => "Este resultado contém o áudio gerado antes do cancelamento ou da falha.";

export const liveConversation__partial_microphone_recording = (): string => "Esta gravação pode estar incompleta. Ouça o áudio para conferir.";

export const liveConversation__peak_volume_help = (): string => "Um único multiplicador é aplicado à gravação inteira para que o pico atinja 80%. O multiplicador permanece constante do início ao fim. O silêncio não é alterado.";

export const liveConversation__pending_failed = (): string => 'The message could not be sent. Review it and retry, or remove it from the queue.';

export const liveConversation__pending_input_audio = (): string => "Entrada pendente";

export const liveConversation__pending_limit = (): string => 'You can queue up to 8 messages. Your draft has been kept.';

export const liveConversation__pending_messages = (): string => 'Send after the response';

export const liveConversation__playback_muted = (): string => "Reprodução silenciada";

export const liveConversation__playing = (): string => 'Playing response';

export const liveConversation__prepare_next_message = (): string => 'You can prepare the next message while the model responds. Send queues it; the microphone interrupts.';

export const liveConversation__preparing_audio = (): string => 'Preparing audio…';

export const liveConversation__preparing_model = (): string => "Preparando o modelo…";

export const liveConversation__preparing_output_audio = (): string => "Preparando o áudio de saída…";

export const liveConversation__preparing_runtime = (): string => "Preparando o ambiente de execução…";

export const liveConversation__preview_image = ({ name }: { name: string }): string => `Preview image: ${name}`;

export const liveConversation__processing_after_input = (): string => "Processamento após a entrada";

export const liveConversation__processing_remaining_input = (): string => "Processando a entrada restante…";

export const liveConversation__random_seed = (): string => "Semente aleatória";

export const liveConversation__reading_model_file = (): string => "Lendo o arquivo do modelo…";

export const liveConversation__ready = (): string => 'Ready for your next turn';

export const liveConversation__ready_for_continuous_conversation = (): string => "O modelo está pronto. Inicie a conversa abaixo.";

export const liveConversation__ready_to_talk = (): string => 'Ready. Talk, type a message, or add an image or audio file.';

export const liveConversation__real_time_input_pacing_help = (): string => "Envia o arquivo no ritmo do áudio original. As esperas contam no tempo de execução; não grava o microfone nem reproduz áudio ao vivo.";

export const liveConversation__real_time_pace = (): string => "Em tempo real";

export const liveConversation__recognition_language = (): string => "Idioma do áudio";

export const liveConversation__recorded_audio = (): string => 'Recorded audio';

export const liveConversation__recorded_microphone_audio = (): string => "Áudio gravado";

export const liveConversation__recording = (): string => 'Recording — press finish to send';

export const liveConversation__recording_limit_reached = (): string => "A gravação foi interrompida ao atingir o limite de 3 minutos.";

export const liveConversation__refresh_folders = (): string => 'Refresh folders';

export const liveConversation__release_model = (): string => 'Release model';

export const liveConversation__release_model_confirmation = (): string => 'Release the model from memory? Any active response and queued messages will stop. Starting again will reload the model. Downloaded model files and browser shell files will remain.';

export const liveConversation__release_to_change_session_setup = (): string => 'To change the instructions or folder permissions, release the model and start again.';

export const liveConversation__releasing_model = (): string => 'Releasing model…';

export const liveConversation__remaining_conditions_not_run = ({ count }: { count: number }): string => `As ${count} condições restantes não foram executadas.`;

export const liveConversation__remove = (): string => 'Remove';

export const liveConversation__remove_audio_to_talk = (): string => 'Remove the attached audio file before using the microphone';

export const liveConversation__responding = (): string => 'Generating a response…';

export const liveConversation__response_condition_progress = ({ completed, total }: { completed: number, total: number }): string => `${completed} de ${total} condições processadas`;

export const liveConversation__response_microphone_recording_help = (): string => "Você pode gravar por até 3 minutos, mesmo antes de carregar um modelo. Depois de parar a gravação, escolha Gerar resposta para enviá-la ao modelo. Isso é independente de uma conversa em tempo real.";

export const liveConversation__retained_conversation_audio = (): string => 'Áudio da conversa mantido na memória';

export const liveConversation__retained_conversation_audio_help = (): string => 'Encerre a conversa antes de ouvir o áudio novamente. O áudio de entrada contém PCM aceito para envio ao modelo; isso não garante que o modelo tenha processado todas as amostras. Após uma parada ou falha, pode incluir entradas pendentes ou incompletas. O áudio da resposta é a saída do modelo antes da reprodução.';

export const liveConversation__retry_pending = (): string => 'Retry';

export const liveConversation__run_total = (): string => "Tempo total da execução, incluindo a preparação da entrada";

export const liveConversation__runtime_loading_bytes = ({ fetched, loaded, total }: { fetched: string, loaded: string, total: string }): string => `Obtidos: ${fetched} MiB · Wasm ${loaded} / ${total} MiB`;

export const liveConversation__save_input_audio_wav = (): string => 'Salvar entrada em WAV';

export const liveConversation__save_investigation_zip = (): string => "Salvar ZIP";

export const liveConversation__save_recorded_audio = (): string => "Salvar gravação como WAV";

export const liveConversation__save_response_wav = (): string => "Salvar resposta como WAV";

export const liveConversation__save_submitted_input_wav = (): string => "Salvar entrada aceita como WAV";

export const liveConversation__send = (): string => 'Send';

export const liveConversation__send_after_response = (): string => 'Send after the response';

export const liveConversation__sending_input_audio = (): string => "Enviando o áudio de entrada…";

export const liveConversation__session_ended = (): string => "Conversa encerrada";

export const liveConversation__session_setup = (): string => 'Session setup';

export const liveConversation__set_volume_multiplier = (): string => "Definir multiplicador";

export const liveConversation__setting_unknown = (): string => "Não observado";

export const liveConversation__shell_in_browser = (): string => 'Shell in browser';

export const liveConversation__speech_cpp_in_browser = (): string => "speech.cpp no navegador";

export const liveConversation__speech_model_setup = (): string => "Selecione um arquivo de modelo GGUF de diálogo do Haru. Após o carregamento, inicie uma conversa de voz contínua.";

export const liveConversation__speech_requires_hosted_version = (): string => "Conversas por voz exigem a versão hospedada.";

export const liveConversation__speech_runtime_unavailable = (): string => "Conversas por voz não estão disponíveis neste ambiente.";

export const liveConversation__speech_sdk_not_available = (): string => "Esta versão ainda não inclui o ambiente de execução para conversas por voz.";

export const liveConversation__start_continuous_conversation = (): string => "Iniciar conversa";

export const liveConversation__start_microphone_recording = (): string => "Iniciar gravação";

export const liveConversation__start_recording = (): string => 'Start recording';

export const liveConversation__start_session = (): string => 'Start session';

export const liveConversation__starting_dialogue = (): string => "Iniciando a conversa…";

export const liveConversation__stop_and_send = (): string => 'Finish speaking and send';

export const liveConversation__stop_continuous_conversation = (): string => "Parar conversa";

export const liveConversation__stop_microphone_recording = (): string => "Parar gravação";

export const liveConversation__stop_response = (): string => 'Interrupt';

export const liveConversation__stopping = (): string => 'Stopping safely…';

export const liveConversation__submitted_input_audio = (): string => "Áudio de entrada aceito";

export const liveConversation__talk = (): string => 'Talk';

export const liveConversation__text_input = (): string => 'Text input';

export const liveConversation__text_to_speech = (): string => "Texto → fala";

export const liveConversation__text_to_speech_unavailable = (): string => "A análise de texto para fala ainda não está disponível para este modelo.";

export const liveConversation__time_to_first_output = (): string => "Primeira saída após o início da geração";

export const liveConversation__timings = (): string => "Tempos";

export const liveConversation__transcribe_again = (): string => "Transcrever novamente";

export const liveConversation__transcribe_audio_file = (): string => "Transcrever áudio";

export const liveConversation__transcribe_audio_file_help = (): string => "Transcreva um arquivo de áudio ou uma gravação do microfone com o modelo carregado e confira a transcrição e o tempo de processamento.";

export const liveConversation__transcribe_file = (): string => "Transcrever";

export const liveConversation__transcribe_my_audio = (): string => 'Transcribe my audio on this turn';

export const liveConversation__transcribing = (): string => 'Transcribing with the same model…';

export const liveConversation__transcribing_audio_file = (): string => "Transcrevendo…";

export const liveConversation__transcript = (): string => 'Input transcript';

export const liveConversation__transcription_cancelled = (): string => "Transcrição cancelada.";

export const liveConversation__transcription_copied = (): string => "Copiado";

export const liveConversation__transcription_cost = (): string => 'Optional extra inference with the same model before answering. Audio is understood directly even when this is off.';

export const liveConversation__transcription_model_is_not_for_conversation = (): string => "Este é um modelo de reconhecimento de fala. Abra as ferramentas de análise para transcrever um arquivo de áudio ou uma gravação do microfone.";

export const liveConversation__transcription_model_limit = (): string => "O modelo atingiu seu limite de processamento. Tente um áudio mais curto.";

export const liveConversation__transcription_model_required = (): string => "Selecione e carregue um modelo compatível com transcrição.";

export const liveConversation__transcription_processing_time = (): string => "Tempo de processamento da transcrição";

export const liveConversation__transcription_processing_time_help = (): string => "Tempo decorrido desde a entrega do áudio ao reconhecedor até a conclusão, incluindo a transferência e a cópia da entrada. O carregamento do modelo e a preparação da entrada são medidos separadamente.";

export const liveConversation__transcription_result = (): string => "Transcrição";

export const liveConversation__unmute_microphone = (): string => "Ativar microfone";

export const liveConversation__unmute_playback = (): string => "Ativar som da reprodução";

export const liveConversation__voice = (): string => 'Voice';

export const liveConversation__voice_message = (): string => 'Voice message';

export const liveConversation__voice_response = (): string => 'Voice response';

export const liveConversation__wait_for_response_after_input = ({ seconds }: { seconds: number }): string => `São enviados ${seconds} segundos de silêncio após a entrada para dar tempo à resposta. A mesma entrada permanece pronta para outra execução.`;

export const liveConversation__waiting_for_audio = (): string => "Aguardando áudio";

export const liveConversation__wav_contains_generated_audio = (): string => "O WAV contém a saída do modelo antes da reprodução. Você pode compará-lo em outro reprodutor ou compartilhá-lo para análise.";

export const liveConversation__wesh_help = (): string => 'Choose a folder before starting. Every command requires approval. Only /workspace is mounted; chat data is not exposed.';

export const liveConversation__wesh_tools = (): string => 'Allow Wesh tool requests';

export const liveConversation__working = (): string => 'Running approved commands…';

export const liveConversation__you = (): string => 'You';

export const llamaCppBrowserDownloads__active_downloads = ({ count }: { count: number }): string => `${count} em andamento`;

export const llamaCppBrowserDownloads__all = (): string => "Todos";

export const llamaCppBrowserDownloads__approximately_size = ({ size }: { size: string }): string => `Aprox. ${size}`;

export const llamaCppBrowserDownloads__change_default_model = (): string => "Alterar o modelo padrão?";

export const llamaCppBrowserDownloads__check_download_contents = (): string => 'Conferir arquivos';

export const llamaCppBrowserDownloads__checking_hugging_face = (): string => "Consultando Hugging Face…";

export const llamaCppBrowserDownloads__clear_search = (): string => "Limpar busca";

export const llamaCppBrowserDownloads__default_model = (): string => "Modelo padrão";

export const llamaCppBrowserDownloads__details = (): string => "Detalhes";

export const llamaCppBrowserDownloads__download = (): string => "Baixar";

export const llamaCppBrowserDownloads__download_contents = (): string => 'Conteúdo do download';

export const llamaCppBrowserDownloads__endpoint_type = (): string => "Tipo de endpoint";

export const llamaCppBrowserDownloads__global_settings_scope = (): string => "Isso altera as configurações padrão. As configurações próprias de conversas e grupos não serão alteradas.";

export const llamaCppBrowserDownloads__in_use = (): string => "Em uso";

export const llamaCppBrowserDownloads__memory = (): string => "Memória";

export const llamaCppBrowserDownloads__model_catalog = (): string => 'Catálogo de modelos';

export const llamaCppBrowserDownloads__no_matching_models = (): string => "Nenhum modelo encontrado";

export const llamaCppBrowserDownloads__not_set = (): string => "Não definido";

export const llamaCppBrowserDownloads__pause = (): string => "Pausar";

export const llamaCppBrowserDownloads__paused = (): string => "Download pausado";

export const llamaCppBrowserDownloads__pausing = (): string => "Pausando…";

export const llamaCppBrowserDownloads__plan_needs_review = (): string => "Não foi possível selecionar os arquivos. Confira o download ou escolha os arquivos pelo campo do repositório.";

export const llamaCppBrowserDownloads__queue_position = ({ position }: { position: number }): string => `Aguardando · posição ${position}`;

export const llamaCppBrowserDownloads__refresh_download_contents = (): string => 'Atualizar arquivos';

export const llamaCppBrowserDownloads__required_companion_included = (): string => "Required companion included";

export const llamaCppBrowserDownloads__resume = (): string => "Retomar";

export const llamaCppBrowserDownloads__retry = (): string => "Tentar novamente";

export const llamaCppBrowserDownloads__save_file_to_device = (): string => "Salvar arquivo no dispositivo";

export const llamaCppBrowserDownloads__set_as_default = (): string => "Definir como padrão";

export const llamaCppBrowserDownloads__settings_changed_review_again = (): string => "As configurações mudaram. Confira os novos valores e tente novamente.";

export const llamaCppBrowserDownloads__total = (): string => "Total";

export const llamaCppBrowserDownloads__use_this_model = (): string => "Use this model";

export const llamaCppBrowserDownloads__waiting = (): string => "Aguardando";

export const llamaCppBrowser__approximately_gb = ({ size }: { size: string }): string => `Cerca de ${size} GB`;

export const llamaCppBrowser__automatic_profile = ({ profile }: { profile: string | undefined }): string => profile === undefined ? 'Automático' : `Automático (${profile})`;

export const llamaCppBrowser__automatic_profile_description = (): string => "Usa WebGPU automaticamente quando disponível; caso contrário, escolhe um perfil de CPU compatível.";

export const llamaCppBrowser__automatic_recommended = (): string => "Automático (recomendado)";

export const llamaCppBrowser__check_browser_support = (): string => 'Verificar suporte do navegador';

export const llamaCppBrowser__checking_browser_support = (): string => 'Verificando o suporte do navegador…';

export const llamaCppBrowser__checking_model_files = (): string => "Verificando os arquivos do modelo…";

export const llamaCppBrowser__choose_gguf_files = (): string => "Escolher arquivos GGUF";

export const llamaCppBrowser__choose_model_folder = (): string => "Escolher pasta do modelo";

export const llamaCppBrowser__context_size = (): string => "Tamanho do contexto (tokens)";

export const llamaCppBrowser__delete_model = (): string => "Excluir modelo";

export const llamaCppBrowser__delete_model_confirmation = (): string => "Excluir permanentemente este modelo local do armazenamento do navegador?";

export const llamaCppBrowser__drop_model_folders_or_gguf_files_here = (): string => "Solte pastas de modelos ou arquivos GGUF aqui";

export const llamaCppBrowser__endpoint_label = (): string => "llama.cpp no navegador";

export const llamaCppBrowser__files_changed_review_before_deleting = (): string => "A exclusão foi interrompida porque os arquivos mudaram. Confira a lista antes de tentar novamente.";

export const llamaCppBrowser__files_to_delete = (): string => "Arquivos a excluir";

export const llamaCppBrowser__generating = (): string => "Gerando";

export const llamaCppBrowser__gguf_files_only = (): string => "Selecione arquivos de modelo GGUF (.gguf).";

export const llamaCppBrowser__gguf_model_files = (): string => "Arquivos de modelo GGUF";

export const llamaCppBrowser__image_chat_requires_matching_projector = (): string => "Para usar imagens, inclua um GGUF mmproj compatível na pasta do modelo. Entradas de áudio e vídeo não são compatíveis.";

export const llamaCppBrowser__import_downloaded_gguf = (): string => "Selecione um arquivo GGUF já baixado. Ele será salvo no armazenamento privado do navegador.";

export const llamaCppBrowser__import_gguf = (): string => "Importar GGUF";

export const llamaCppBrowser__import_then_select = (): string => "Após importar, selecione llama.cpp no navegador como conexão e o arquivo como modelo. Os nomes dos arquivos devem ser exclusivos.";

export const llamaCppBrowser__imported_models = (): string => "Modelos importados";

export const llamaCppBrowser__importing = (): string => "Importando";

export const llamaCppBrowser__inference_settings = (): string => "Configurações de inferência";

export const llamaCppBrowser__initializing = (): string => "Inicializando";

export const llamaCppBrowser__loading = (): string => "Carregando modelo";

export const llamaCppBrowser__loading_model_list = (): string => "Carregando a lista de modelos";

export const llamaCppBrowser__manage_gguf_models = (): string => "Modelos GGUF locais";

export const llamaCppBrowser__memory_estimate_gib = ({ memory }: { memory: string }): string => `Memória estimada: ${memory} GiB`;

export const llamaCppBrowser__no_compatible_runtime = (): string => 'Não há um ambiente de execução compatível neste navegador.';

export const llamaCppBrowser__no_imported_models = (): string => "Nenhum modelo importado";

export const llamaCppBrowser__not_checked = (): string => "Não verificado";

export const llamaCppBrowser__operation_failed = (): string => "A operação falhou";

export const llamaCppBrowser__or_choose_files_from_your_device = (): string => "Ou escolha arquivos baixados no seu dispositivo.";
