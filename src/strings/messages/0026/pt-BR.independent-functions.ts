export const scriptData__enter_script = (): string => 'Insira um roteiro.';

export const scriptData__entry = ({ entry, message }: { entry: number; message: string }): string => `Entrada ${entry} — ${message}`;

export const scriptData__line = ({ line, message }: { line: number; message: string }): string => `Linha ${line} — ${message}`;

export const scriptData__model_id_must_be_nonempty = (): string => 'Insira uma string não vazia em modelId.';

export const scriptData__must_be_a_string = ({ key }: { key: string }): string => `Informe ${key} como uma string.`;

export const scriptData__one_model_request_per_import = (): string => 'Defina os critérios de modelo uma vez no nível superior.';

export const scriptData__pause_in_seconds = (): string => 'Defina pause entre 0 e 3 segundos.';

export const scriptData__seed_must_be_a_nonnegative_integer = (): string => 'Use um número inteiro maior ou igual a 0 em seed.';

export const scriptData__specify_either_model_id_or_models = (): string => 'Use apenas modelId ou models.';

export const scriptData__unsupported_fields = ({ keys }: { keys: string }): string => `Campos incompatíveis — ${keys}`;

export const scriptData__use_a_top_level_array = ({ key }: { key: string }): string => `Use uma matriz no nível superior para ${key}.`;

export const scriptData__use_speaker_name_or_number = (): string => 'Use um nome ou um número de 0 a 15 em speaker.';

export const scriptData__use_speaker_or_tags = (): string => 'Use o campo speaker ou cole o roteiro completo com as tags de falante.';

export const speechCues__calm_narration = (): string => 'Narração calma';

export const speechCues__emphasis = (): string => 'Ênfase';

export const speechCues__fast = (): string => 'Rápido';

export const speechCues__forceful = (): string => 'Com firmeza';

export const speechCues__giggle = (): string => 'Risadinha';

export const speechCues__inhale = (): string => 'Inspirar';

export const speechCues__laugh = (): string => 'Rir';

export const speechCues__pause = (): string => 'Pausa';

export const speechCues__sigh = (): string => 'Suspiro';

export const speechCues__slow = (): string => 'Devagar';

export const speechCues__soft = (): string => 'Suave';

export const speechCues__speaker = ({ number }: { number: number }): string => `Falante ${number}`;

export const speechCues__stress = (): string => 'Acentuação';

export const speechCues__whisper = (): string => 'Sussurro';

export const ChatGroupSettingsPanel__chat_group_settings = (): string => "Configurações do grupo de chats";

export const ChatGroupSettingsPanel__close = (): string => "Fechar";

export const ChatGroupSettingsPanel__model = (): string => "Modelo";

export const ChatGroupSettingsPanel__overridden_in_this_chat = (): string => "Opções personalizadas neste chat";

export const ChatPaneHeader__chat_group_settings = (): string => "Configurações do grupo de chats";

export const ChatPreparationProgress__adjusting_settings_and_retrying = (): string => "Ajustando as configurações e tentando novamente";

export const ChatPreparationProgress__completed = (): string => "Concluído";

export const ChatPreparationProgress__details = (): string => "Detalhes";

export const ChatPreparationProgress__duration_elapsed = ({ duration }: { duration: string }): string => `Tempo decorrido ${duration}`;

export const ChatPreparationProgress__image_model = (): string => "Modelo de visão";

export const ChatPreparationProgress__inference_setup = (): string => "Preparação da inferência";

export const ChatPreparationProgress__loading_additional_weights = (): string => "Carregando pesos adicionais";

export const ChatPreparationProgress__loading_image_model = (): string => "Carregando o modelo de visão";

export const ChatPreparationProgress__minutes_seconds = ({ minutes, seconds }: { minutes: number, seconds: number }): string => `${minutes} min ${seconds} s`;

export const ChatPreparationProgress__model_loading = (): string => "Carregamento do modelo";

export const ChatPreparationProgress__pending = (): string => "Pendente";

export const ChatPreparationProgress__preparing_cache = (): string => "Preparando o cache do modelo";

export const ChatPreparationProgress__preparing_for_inference = (): string => "Preparando a inferência";

export const ChatPreparationProgress__preparing_graph = (): string => "Preparando o grafo computacional";

export const ChatPreparationProgress__preparing_model = (): string => "Preparando o modelo";

export const ChatPreparationProgress__preparing_outputs = (): string => "Preparando buffers de saída";

export const ChatPreparationProgress__runtime_startup = (): string => "Início do ambiente de execução";

export const ChatPreparationProgress__seconds = ({ value }: { value: number }): string => `${value} s`;

export const ChatPreparationProgress__starting_runtime = (): string => "Iniciando o ambiente de execução";

export const ChatPreparationProgress__this_companion_model_lets_the_language_model_read_images = (): string => "Este modelo auxiliar permite interpretar imagens.";

export const MessageItem__saving_or_sending_stops_the_current_operation = (): string => "Salvar ou enviar interrompe a operação em andamento.";

export const ModelActivity__all_engines = (): string => "Todos os mecanismos no navegador";

export const ModelActivity__another_tab = (): string => "Outra guia";

export const ModelActivity__automatic = (): string => "Automático";

export const ModelActivity__back = (): string => "Voltar";

export const ModelActivity__by_engine = (): string => "Por mecanismo";

export const ModelActivity__by_model = (): string => "Por modelo";

export const ModelActivity__close = (): string => "Fechar";

export const ModelActivity__could_not_unload = (): string => "Não foi possível descarregar o modelo.";

export const ModelActivity__custom = (): string => "Personalizar";

export const ModelActivity__device_memory = ({ device }: { device: string }): string => `Memória da ${device}`;

export const ModelActivity__generating = (): string => "Gerando";

export const ModelActivity__image_generation = (): string => "Geração de imagens";

export const ModelActivity__language_model = (): string => "Modelo de linguagem";

export const ModelActivity__loading = (): string => "Carregando";

export const ModelActivity__measured_buffers = (): string => "Só os buffers de modelo medidos são contabilizados. Um traço indica valor desconhecido.";

export const ModelActivity__memory = (): string => "Memória";

export const ModelActivity__memory_targets = (): string => "Metas de uso de memória";

export const ModelActivity__model = (): string => "modelo";

export const ModelActivity__model_usage = (): string => "Uso do modelo";

export const ModelActivity__models = (): string => "modelos";

export const ModelActivity__models_and_memory = (): string => "Modelos e memória";

export const ModelActivity__no_models_loaded = (): string => "Nenhum modelo carregado.";

export const ModelActivity__per_worker = (): string => "Modelos por worker";

export const ModelActivity__processing_prompt = (): string => "Processando o prompt";

export const ModelActivity__release = (): string => "Descarregar";

export const ModelActivity__releasing = (): string => "Liberação pendente";

export const ModelActivity__retention_and_execution = (): string => "Retenção e execução";

export const ModelActivity__running = (): string => "Em execução";

export const ModelActivity__save = (): string => "Salvar";

export const ModelActivity__shared = (): string => "Compartilhado entre guias";

export const ModelActivity__sharing_across_tabs = (): string => "Compartilhamento entre guias";

export const ModelActivity__speech_recognition = (): string => "Reconhecimento de fala";

export const ModelActivity__this_tab = (): string => "Esta guia";

export const ModelActivity__unlimited = (): string => "Sem limite";

export const ModelActivity__unload_all = (): string => "Descarregar tudo";

export const ModelActivity__unload_model = ({ name }: { name: string }): string => `Descarregar ${name}`;

export const ModelActivity__unload_unused = (): string => "Descarregar os modelos sem uso";

export const ModelActivity__voice_chat = (): string => "Conversa por voz";

export const ModelActivity__when_loading_exceeds_a_target = (): string => "Se o carregamento de um modelo ultrapassar a meta de memória, o Naidan libera os modelos inativos, começando pelo que está há mais tempo sem uso. O carregamento continua mesmo que o novo modelo sozinho ultrapasse a meta.";
