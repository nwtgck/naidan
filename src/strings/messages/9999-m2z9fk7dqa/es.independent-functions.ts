export const ChatGroupSettingsPanel__chat_group_settings = (): string => "Configuración del grupo de chats";

export const ChatGroupSettingsPanel__close = (): string => "Cerrar";

export const ChatGroupSettingsPanel__model = (): string => "Modelo";

export const ChatGroupSettingsPanel__overridden_in_this_chat = (): string => "Ajustes propios de este chat";

export const ChatPaneHeader__chat_group_settings = (): string => "Configuración del grupo de chats";

export const ChatPreparationProgress__preparing_model = (): string => "Preparando el modelo";

export const ChatPreparationProgress__starting_runtime = (): string => "Iniciando el entorno de ejecución";

export const ChatPreparationProgress__loading_image_model = (): string => "Cargando el modelo de visión";

export const ChatPreparationProgress__preparing_for_inference = (): string => "Preparando la inferencia";

export const ChatPreparationProgress__preparing_outputs = (): string => "Preparando los búferes de salida";

export const ChatPreparationProgress__preparing_cache = (): string => "Preparando la caché del modelo";

export const ChatPreparationProgress__preparing_graph = (): string => "Preparando el grafo de cálculo";

export const ChatPreparationProgress__loading_additional_weights = (): string => "Cargando pesos adicionales";

export const ChatPreparationProgress__runtime_startup = (): string => "Inicio del entorno de ejecución";

export const ChatPreparationProgress__model_loading = (): string => "Carga del modelo";

export const ChatPreparationProgress__image_model = (): string => "Modelo de visión";

export const ChatPreparationProgress__inference_setup = (): string => "Preparación de la inferencia";

export const ChatPreparationProgress__this_companion_model_lets_the_language_model_read_images = (): string => "Este modelo auxiliar permite interpretar imágenes.";

export const ChatPreparationProgress__adjusting_settings_and_retrying = (): string => "Ajustando la configuración y reintentando";

export const ChatPreparationProgress__details = (): string => "Detalles";

export const ChatPreparationProgress__pending = (): string => "Pendiente";

export const ChatPreparationProgress__completed = (): string => "Completado";

export const ChatPreparationProgress__duration_elapsed = ({ duration }: { duration: string }): string => `Tiempo transcurrido ${duration}`;

export const ChatPreparationProgress__minutes_seconds = ({ minutes, seconds }: { minutes: number, seconds: number }): string => `${minutes} min ${seconds} s`;

export const ChatPreparationProgress__seconds = ({ value }: { value: number }): string => `${value} s`;

export const ModelActivity__all_engines = (): string => "Todos los motores del navegador";

export const ModelActivity__another_tab = (): string => "Otra pestaña";

export const ModelActivity__automatic = (): string => "Automático";

export const ModelActivity__back = (): string => "Volver";

export const ModelActivity__by_engine = (): string => "Por motor";

export const ModelActivity__by_model = (): string => "Por modelo";

export const ModelActivity__close = (): string => "Cerrar";

export const ModelActivity__could_not_unload = (): string => "No se pudo descargar el modelo.";

export const ModelActivity__custom = (): string => "Personalizado";

export const ModelActivity__device_memory = ({ device }: { device: string }): string => `Memoria de ${device}`;

export const ModelActivity__generating = (): string => "Generando";

export const ModelActivity__image_generation = (): string => "Generación de imágenes";

export const ModelActivity__language_model = (): string => "Modelo de lenguaje";

export const ModelActivity__loading = (): string => "Cargando";

export const ModelActivity__measured_buffers = (): string => "Solo se cuentan los búferes medidos. Un guion indica una cantidad desconocida.";

export const ModelActivity__memory = (): string => "Memoria";

export const ModelActivity__memory_targets = (): string => "Objetivos de memoria";

export const ModelActivity__model = (): string => "modelo";

export const ModelActivity__model_usage = (): string => "Uso del modelo";

export const ModelActivity__models = (): string => "modelos";

export const ModelActivity__models_and_memory = (): string => "Modelos y memoria";

export const ModelActivity__no_models_loaded = (): string => "No hay modelos cargados.";

export const ModelActivity__per_worker = (): string => "Modelos por worker";

export const ModelActivity__processing_prompt = (): string => "Procesando el prompt";

export const ModelActivity__releasing = (): string => "Descarga pendiente";

export const ModelActivity__release = (): string => "Descargar";

export const ModelActivity__retention_and_execution = (): string => "Retención y ejecución";

export const ModelActivity__running = (): string => "En ejecución";

export const ModelActivity__save = (): string => "Guardar";

export const ModelActivity__shared = (): string => "Compartido entre pestañas";

export const ModelActivity__sharing_across_tabs = (): string => "Compartir modelos entre pestañas";

export const ModelActivity__speech_recognition = (): string => "Reconocimiento de voz";

export const ModelActivity__this_tab = (): string => "Esta pestaña";

export const ModelActivity__unlimited = (): string => "Sin límite";

export const ModelActivity__unload_all = (): string => "Descargar todos";

export const ModelActivity__unload_model = ({ name }: { name: string }): string => `Descargar ${name}`;

export const ModelActivity__unload_unused = (): string => "Descargar modelos sin usar";

export const ModelActivity__voice_chat = (): string => "Chat de voz";

export const ModelActivity__when_loading_exceeds_a_target = (): string => "Si al cargar un modelo se supera el objetivo de memoria, Naidan descarga de la memoria los modelos inactivos, empezando por el que lleva más tiempo sin usarse. La carga continúa aunque el nuevo modelo por sí solo supere el objetivo.";

export const MessageItem__saving_or_sending_stops_the_current_operation = (): string => "Al guardar o enviar se detendrá la operación en curso.";
