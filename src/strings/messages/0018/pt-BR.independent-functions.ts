export const launcher__back = (): string => "Voltar";

export const launcher__categories = (): string => "Categorias";

export const launcher__chat = (): string => "Chat";

export const launcher__close = (): string => "Fechar";

export const launcher__connect_and_run_multiple_steps = (): string => "Conectar e executar várias etapas";

export const launcher__create = (): string => "Criar";

export const launcher__create_images_from_text = (): string => "Criar imagens a partir de texto";

export const launcher__create_subtitles_and_edit_video = (): string => "Crie e edite legendas para áudio e vídeo";

export const launcher__developer_tools = (): string => "Ferramentas de desenvolvimento";

export const launcher__edit = (): string => "Editar";

export const launcher__features = (): string => "Recursos";

export const launcher__find_a_feature = (): string => "Encontrar um recurso";

export const launcher__image_generation = (): string => "Geração de imagens";

export const launcher__live_conversation = (): string => "Conversa em tempo real";

export const launcher__long_form_dictation = (): string => "Ditado de textos longos";

export const launcher__more_features = (): string => "Mais recursos";

export const launcher__no_matching_features = (): string => "Nenhum recurso correspondente";

export const launcher__perform_a_script_with_multiple_voices = (): string => "Interpretar um roteiro com várias vozes";

export const launcher__read_text_in_a_voice_you_choose = (): string => "Ler textos com a voz que você escolher";

export const launcher__recording_enhancement = (): string => "Melhoria de gravações";

export const launcher__reduce_noise_and_echo_in_recordings = (): string => "Reduzir ruído e eco nas gravações";

export const launcher__return_to_your_conversation = (): string => "Voltar à sua conversa";

export const launcher__speak_and_write = (): string => "Falar e escrever";

export const launcher__talk_with_ai_using_your_voice = (): string => "Conversar com a IA por voz";

export const launcher__translate_text_into_another_language = (): string => "Traduzir textos para outro idioma";

export const launcher__translation = (): string => "Tradução";

export const launcher__turn_recordings_and_videos_into_text = (): string => "Converter gravações e vídeos em texto";

export const launcher__video_and_subtitle_editing = (): string => "Editor de legendas";

export const launcher__workflows = (): string => "Fluxos de trabalho";

export const launcher__write_by_speaking = (): string => "Escrever por ditado";

export const liveConversation__add_attachment = (): string => 'Add an attachment';

export const liveConversation__allow_shell_tools = (): string => 'Allow browser shell tools';

export const liveConversation__allow_writes = (): string => 'Allow writes to this folder';

export const liveConversation__answer_text = (): string => 'Answer text';

export const liveConversation__applied_volume_multiplier = (): string => "Multiplicador aplicado";

export const liveConversation__approval = (): string => 'Waiting for tool approval';

export const liveConversation__approval_required = (): string => 'Review the commands before continuing';

export const liveConversation__approve_commands = (): string => 'Approve the listed commands';

export const liveConversation__as_fast_as_possible = (): string => "O mais rápido possível";

export const liveConversation__assistant = (): string => 'Model';

export const liveConversation__attach_images = (): string => 'Attach images to the next turn';

export const liveConversation__attachment_limits = (): string => 'Attach up to 4 images and 1 audio file (16 MiB each). Audio must be at most 3 minutes and supported by this browser.';

export const liveConversation__audio_details = (): string => 'Audio details';

export const liveConversation__audio_details_help = (): string => 'Measured from the samples sent to the model. Replay uses those same samples, after conversion to mono and the model sample rate. No loudness normalization is applied.';

export const liveConversation__audio_file = (): string => 'Audio file';

export const liveConversation__audio_file_generation_unavailable = (): string => "A análise com arquivos de áudio ainda não está disponível para o modelo selecionado.";

export const liveConversation__audio_file_limits = (): string => "Selecione um arquivo de áudio de até 16 MiB e 180 segundos.";

export const liveConversation__audio_input_method = (): string => "Entrada de áudio";

export const liveConversation__audio_retention_failed = (): string => 'Could not keep this audio for replay. The conversation can continue.';

export const liveConversation__audio_retention_limit = (): string => 'The 64 MiB audio retention limit was reached. This audio will not be kept for replay; the conversation can continue.';

export const liveConversation__audio_sent_to_model = (): string => 'Audio sent to the model';

export const liveConversation__audio_statistics = ({ seconds, sampleRate, peak, rms, clipped }: { seconds: string, sampleRate: number, peak: string, rms: string, clipped: number }): string => `${seconds}s · ${sampleRate} Hz · peak ${peak} · RMS ${rms} · clipped ${clipped}`;

export const liveConversation__audio_to_response = (): string => "Áudio → resposta";

export const liveConversation__audio_to_transcription = (): string => "Áudio → transcrição";

export const liveConversation__automatic_recognition_language = (): string => "Automático / padrão do modelo";

export const liveConversation__back_to_chats = (): string => "Voltar aos chats";

export const liveConversation__cancel_generation = (): string => "Cancelar geração";

export const liveConversation__cancel_model_loading = (): string => "Cancelar carregamento";

export const liveConversation__cancel_pending = (): string => 'Remove from queue';

export const liveConversation__cancel_transcription = (): string => "Cancelar transcrição";

export const liveConversation__capture_processing = (): string => "Processamento de áudio do navegador";

export const liveConversation__catch_up_input_frames = (): string => "Quadros de entrada enviados para recuperar o ritmo";

export const liveConversation__channels_and_playback = (): string => 'Channels and playback';

export const liveConversation__channels_help = (): string => 'Captured when you send or start talking. Queued messages keep their choices. Changing channels does not reload the model.';

export const liveConversation__checking_loaded_model = (): string => "Verificando o modelo carregado…";

export const liveConversation__checking_model = (): string => "Verificando o modelo…";

export const liveConversation__choose_a_valid_seed = (): string => "Nas configurações da análise, escolha uma semente inteira igual ou maior que 0.";

export const liveConversation__choose_a_valid_session_duration = (): string => "Nas configurações, escolha uma duração máxima da conversa entre 1 e 3600 segundos.";

export const liveConversation__choose_audio_file = (): string => "Selecionar arquivo de áudio";

export const liveConversation__choose_model = (): string => 'Choose a local model';

export const liveConversation__choose_output_channel = (): string => 'Choose voice, text, or both for the next response.';

export const liveConversation__clear_conversation = (): string => 'Clear conversation';

export const liveConversation__clear_investigation_record = (): string => "Limpar registro";

export const liveConversation__close_settings = (): string => 'Close settings';

export const liveConversation__closing = (): string => 'Ending session…';

export const liveConversation__compare_the_same_audio = (): string => "Envie o mesmo áudio ao modelo carregado e ouça ou salve a resposta para conferir. O microfone não é usado.";

export const liveConversation__comparison_audio_retention_limit = (): string => "A geração foi interrompida ao atingir o limite de memória para manter áudio. Apenas o áudio que pôde ser mantido está disponível.";

export const liveConversation__comparison_retention_limit_reached = (): string => "A geração foi interrompida ao atingir o limite de memória para manter os resultados da comparação.";

export const liveConversation__continuous_audio_session = (): string => "Sessão de áudio contínua";

export const liveConversation__continuous_conversation = (): string => "Conversa de voz contínua";

export const liveConversation__continuous_conversation_help = (): string => 'Recomendamos o uso de fones de ouvido. Quando o microfone estiver pronto, fale brevemente e aguarde a resposta sem parar. Parar encerra toda a conversa, incluindo a resposta. Conversas por microfone não oferecem entrada de texto, anexos, transcrição ou ferramentas de shell.';

export const liveConversation__continuous_conversation_running = (): string => "Conversa em andamento";

export const liveConversation__conversation = (): string => 'Conversation';

export const liveConversation__conversation_and_responses = (): string => "Conversar com o modelo selecionado";

export const liveConversation__conversation_language = (): string => "Idioma da conversa";

export const liveConversation__conversation_language_help = (): string => 'Para definir o idioma da conversa, informe também as instruções. Se as instruções ficarem em branco, o modelo poderá responder em outro idioma.';

export const liveConversation__conversation_settings = (): string => 'Conversation settings';

export const liveConversation__conversation_stopped = (): string => "Conversa interrompida; o modelo permanece carregado";

export const liveConversation__conversation_time_limit_reached = (): string => "A conversa atingiu o limite de tempo. Inicie novamente para continuar.";

export const liveConversation__copy_transcription = (): string => "Copiar texto completo";

export const liveConversation__could_not_copy_transcription = (): string => "Não foi possível copiar a transcrição. Selecione o texto e copie-o manualmente.";

export const liveConversation__creating_investigation_zip = (): string => "Criando ZIP…";

export const liveConversation__ctrl_or_cmd_enter_to_send = (): string => 'Ctrl / Cmd + Enter to send';

export const liveConversation__deny_commands = (): string => 'Decline commands';

export const liveConversation__diagnostics = (): string => "Ferramentas de análise";

export const liveConversation__dialogue_start_ready_time = (): string => "Conclusão do início da conversa";

export const liveConversation__discard_microphone_recording = (): string => "Descartar gravação";

export const liveConversation__discarded = (): string => 'Discarded from model memory';

export const liveConversation__download_then_start = (): string => 'Download a model from the catalog, or select an existing one, then start the conversation. You can prepare a message below.';

export const liveConversation__draft_channel_disabled = (): string => 'This draft includes a disabled or unsupported input channel. Enable it or remove the attachment before sending.';

export const liveConversation__drop_attachments = (): string => 'Drop images or an audio file';

export const liveConversation__drop_or_choose_audio = (): string => "Solte um arquivo de áudio aqui ou selecione um.";

export const liveConversation__edit_pending_message = (): string => 'Next message';

export const liveConversation__empty_conversation = (): string => 'Start a session, then speak, type, or add an image. Microphone access starts only when you press record.';

export const liveConversation__end_session = (): string => 'End session';

export const liveConversation__enter_to_send = (): string => 'Enter to send · Shift+Enter for a new line';

export const liveConversation__ephemeral_session = (): string => 'Conversation and audio disappear on reload. Files written by the browser shell remain.';

export const liveConversation__execution_interruption = (): string => "Motivo da interrupção";

export const liveConversation__execution_rtf = (): string => "RTF de execução";

export const liveConversation__execution_rtf_includes_waits = (): string => "O RTF de execução é o tempo de execução por segundo de áudio de saída. Inclui esperas de ritmo de entrada, processamento e transporte; não mede apenas a velocidade de inferência. A carga do modelo e a preparação da entrada são separadas.";

export const liveConversation__execution_time = (): string => "Tempo de execução";

export const liveConversation__failed = (): string => 'The operation could not be completed. Check the details below.';

export const liveConversation__fast_input_pacing_help = (): string => "Envia cada parte assim que o processamento permite, sem esperas para regular o ritmo.";

export const liveConversation__file_generation_statistics = ({ submitted, frames, seconds, tail, gaps }: { submitted: number, frames: number, seconds: string, tail: string, gaps: number }): string => `Aceitas: ${submitted} amostras · Saída: ${frames} quadros · Tempo decorrido: ${seconds} s · Silêncio final: ${tail} s · Lacunas na sequência: ${gaps}`;

export const liveConversation__first_output_frame = (): string => "Primeiro quadro de saída";

export const liveConversation__first_output_may_precede_input = (): string => "A primeira saída pode ser um quadro inicial antes do envio da entrada. Não é o tempo de resposta ao áudio.";

export const liveConversation__fixed_seed_help = (): string => "O padrão é 0. Use a mesma semente ao comparar execuções. Ainda assim, os resultados podem variar entre ambientes.";

export const liveConversation__folder = (): string => 'Folder';

export const liveConversation__generate_again = (): string => "Gerar novamente";

export const liveConversation__generate_from_audio_file = (): string => "Gerar a partir de um arquivo de áudio";

export const liveConversation__generate_response = (): string => "Gerar resposta";

export const liveConversation__generated_response = (): string => "Resposta gerada";

export const liveConversation__generating_response = (): string => "Gerando resposta…";

export const liveConversation__generation_cancelled = (): string => "Geração cancelada";

export const liveConversation__generation_complete = (): string => "Geração concluída";

export const liveConversation__generation_stopped = (): string => "Geração interrompida";

export const liveConversation__hide_answer_text = (): string => 'Hide generated answer text';

export const liveConversation__idle = (): string => 'Not started';

export const liveConversation__image_limit = (): string => 'Use up to four images, each no larger than 16 MiB.';

export const liveConversation__images = (): string => 'Images';

export const liveConversation__images_require_omni = (): string => 'Image input is available after an Omni model has loaded. Video is not included.';

export const liveConversation__include_input_audio = (): string => "Incluir áudio de entrada";

export const liveConversation__include_instruction_text = (): string => "Incluir texto das instruções";

export const liveConversation__inference_engine = (): string => "Motor de inferência";

export const liveConversation__input_after_volume_adjustment = (): string => "Áudio de entrada após o ajuste de volume";

export const liveConversation__input_after_volume_adjustment_help = (): string => "O arquivo original não é alterado. Você pode reproduzir ou salvar o áudio aceito para envio após aplicar o ajuste de volume de entrada. Se a execução for interrompida antes de terminar, ele pode incluir áudio que o modelo ainda não processou.";

export const liveConversation__input_audio = (): string => "Áudio de entrada";

export const liveConversation__input_audio_cannot_keep_up = (): string => "O processamento do áudio do microfone não conseguiu acompanhar o ritmo. A conversa foi interrompida para evitar a perda de áudio. Inicie novamente.";

export const liveConversation__input_audio_length = (): string => "Duração do áudio de entrada";

export const liveConversation__input_before_volume_adjustment = (): string => "Áudio de entrada antes do ajuste de volume";

export const liveConversation__input_channels = (): string => 'Input channels';

export const liveConversation__input_finished_early = (): string => "A entrada foi encerrada antes de enviar todo o áudio previsto.";

export const liveConversation__input_level_not_observed = (): string => "Ainda não medido";

export const liveConversation__input_pacing = (): string => "Ritmo de entrada";

export const liveConversation__input_pacing_measurements = (): string => "Medições do ritmo de entrada";

export const liveConversation__input_preparation_time = (): string => "Preparação da entrada";

export const liveConversation__input_processed_offline = (): string => 'O áudio e as mensagens são processados offline no seu navegador.';

export const liveConversation__input_queue_limit_reached = (): string => "Interrompido ao atingir o limite de entrada pendente. O processamento não acompanhou esse ritmo de entrada.";

export const liveConversation__input_submission_time = (): string => "Tempo de envio da entrada";

export const liveConversation__input_text = (): string => 'Message';

export const liveConversation__input_volume = (): string => "Volume de entrada";

export const liveConversation__input_volume_clipped = ({ count }: { count: number }): string => `O ajuste de volume causou saturação em ${count} amostras. Reduza o multiplicador e tente novamente para evitar distorção.`;

export const liveConversation__input_volume_comparison = (): string => "Comparação do volume de entrada";

export const liveConversation__input_volume_comparison_help = (): string => "Selecione um ou mais volumes de entrada. As respostas serão geradas em sequência a partir do mesmo áudio, com o mesmo modelo e as mesmas configurações.";

export const liveConversation__input_volume_help = (): string => "Ajuste o volume de entrada com o multiplicador selecionado. Com 1×, ele permanece inalterado. O volume não é ajustado automaticamente.";

export const liveConversation__instructions = (): string => 'Conversation instructions';

export const liveConversation__interrupt = (): string => 'Interrupt / discard this turn';

export const liveConversation__interrupt_and_talk = (): string => 'Interrupt and talk';

export const liveConversation__interrupted_when_page_hidden = (): string => "Interrompido porque a página ficou oculta. Mantenha esta página visível ao comparar o ritmo em tempo real.";

export const liveConversation__interruption_help = (): string => 'Stop playback and discard the current turn from the model context, including your input. Browser shell file changes are not undone.';

export const liveConversation__introduction = (): string => 'Talk with one local LFM3-Audio or Omni model. Add text or images without changing your existing chats.';

export const liveConversation__investigation_record = (): string => "Registro da análise";

export const liveConversation__investigation_record_after_run = (): string => "Execute uma análise para poder salvar o registro.";

export const liveConversation__investigation_settings = (): string => "Configurações da análise";

export const liveConversation__investigation_task = (): string => "Tarefa de análise";

export const liveConversation__investigation_zip_contents = (): string => "Salva o texto do resultado, as informações do modelo, as medições e os logs disponíveis. O áudio de entrada e o texto das instruções não são incluídos por padrão.";

export const liveConversation__keep_audio_help = (): string => 'Desativado por padrão. Ative antes de iniciar a conversa ou mensagem. O áudio fica apenas na memória para reprodução ou download em WAV. Desativar apaga o áudio mantido das conversas. Reativar passa a valer na próxima conversa ou mensagem. Esta opção não apaga resultados de investigação. Uma nova conversa ou recarregar a página apaga o áudio mantido.';

export const liveConversation__keep_audio_in_memory = (): string => "Manter áudio na memória para reprodução";

export const liveConversation__latest_messages = (): string => 'Latest messages';

export const liveConversation__limit = (): string => 'Response reached its limit';

export const liveConversation__listening = (): string => 'Listening…';

export const liveConversation__live_conversation = (): string => 'Live conversation';

export const liveConversation__live_input_auto_gain_control = (): string => "Controle automático de ganho (AGC)";

export const liveConversation__live_input_clipped = (): string => "Reduza o multiplicador de entrada para evitar distorção.";

export const liveConversation__live_input_echo_cancellation = (): string => "Cancelamento de eco (AEC)";

export const liveConversation__live_input_level_help = (): string => "O multiplicador é aplicado ao áudio do microfone. Os níveis são medidos apenas enquanto este painel está aberto.";

export const liveConversation__live_input_noise_suppression = (): string => "Supressão de ruído (NS)";

export const liveConversation__live_input_processing_off = (): string => "Desativado";

export const liveConversation__live_input_processing_on = (): string => "Ativado";

export const liveConversation__llama_cpp_investigation_unavailable = (): string => "llama.cpp no navegador (não compatível com esta análise)";

export const liveConversation__load_model = (): string => "Carregar modelo";

export const liveConversation__load_model_to_generate = (): string => "Carregue um modelo nas configurações da conversa antes de gerar.";

export const liveConversation__load_selected_model_to_switch = (): string => "Para trocar de modelo, escolha Carregar modelo. O modelo atual permanece carregado até lá.";

export const liveConversation__loaded_model = ({ name }: { name: string }): string => `Carregado: ${name}`;

export const liveConversation__loading = (): string => 'Loading model…';

export const liveConversation__loading_runtime = (): string => "Carregando o ambiente de execução (Wasm)…";

export const liveConversation__manage_models_and_runtime = (): string => 'Manage models and runtime';

export const liveConversation__match_peak_to_percent = ({ percent }: { percent: string }): string => `Ajustar o pico para ${percent}%`;

export const liveConversation__maximum_input_schedule_delay = (): string => "Atraso máximo no envio previsto";

export const liveConversation__maximum_output_lateness = (): string => "Atraso máximo de recepção da saída";

export const liveConversation__maximum_pending_input = (): string => "Máximo de entrada pendente";

export const liveConversation__maximum_session_seconds = (): string => "Duração máxima da conversa (segundos)";

export const liveConversation__message_placeholder = (): string => 'Type a message, paste an image, or talk…';

export const liveConversation__microphone = (): string => 'Microphone';

export const liveConversation__microphone_and_response_audio_run_together = (): string => 'Use fones de ouvido. Quando o microfone estiver pronto, fale brevemente e aguarde a resposta sem parar. Parar encerra toda a conversa.';

export const liveConversation__microphone_audio_delay = ({ seconds }: { seconds: string }): string => `O áudio do microfone está com um atraso de ${seconds} segundos.`;

export const liveConversation__microphone_muted = (): string => "Microfone silenciado";

export const liveConversation__microphone_recording_help = (): string => "Ao parar a gravação, ela é transcrita com o modelo de reconhecimento de fala carregado. Sem um modelo carregado, você pode reproduzir e salvar a gravação. As gravações têm um limite de 3 minutos.";

export const liveConversation__microphone_recording_in_progress = (): string => "Gravando o microfone";

export const liveConversation__model = (): string => 'Model';
