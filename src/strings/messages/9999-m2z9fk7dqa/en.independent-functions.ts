export const ChatGroupSettingsPanel__chat_group_settings = (): string => "Chat group settings";

export const ChatGroupSettingsPanel__close = (): string => "Close";

export const ChatGroupSettingsPanel__model = (): string => "Model";

export const ChatGroupSettingsPanel__overridden_in_this_chat = (): string => "This chat has its own settings for";

export const ChatPaneHeader__chat_group_settings = (): string => "Chat group settings";

export const ChatPreparationProgress__preparing_model = (): string => "Preparing model";

export const ChatPreparationProgress__starting_runtime = (): string => "Starting runtime";

export const ChatPreparationProgress__loading_image_model = (): string => "Loading image model";

export const ChatPreparationProgress__preparing_for_inference = (): string => "Preparing for inference";

export const ChatPreparationProgress__preparing_outputs = (): string => "Preparing output buffers";

export const ChatPreparationProgress__preparing_cache = (): string => "Preparing the model cache";

export const ChatPreparationProgress__preparing_graph = (): string => "Preparing the computation graph";

export const ChatPreparationProgress__loading_additional_weights = (): string => "Loading additional weights";

export const ChatPreparationProgress__runtime_startup = (): string => "Runtime startup";

export const ChatPreparationProgress__model_loading = (): string => "Model loading";

export const ChatPreparationProgress__image_model = (): string => "Image model";

export const ChatPreparationProgress__inference_setup = (): string => "Inference setup";

export const ChatPreparationProgress__this_companion_model_lets_the_language_model_read_images = (): string => "This companion model lets the language model read images.";

export const ChatPreparationProgress__adjusting_settings_and_retrying = (): string => "Adjusting settings and retrying";

export const ChatPreparationProgress__details = (): string => "Details";

export const ChatPreparationProgress__pending = (): string => "Pending";

export const ChatPreparationProgress__completed = (): string => "Completed";

export const ChatPreparationProgress__duration_elapsed = ({ duration }: { duration: string }): string => `${duration} elapsed`;

export const ChatPreparationProgress__minutes_seconds = ({ minutes, seconds }: { minutes: number, seconds: number }): string => `${minutes} min ${seconds} s`;

export const ChatPreparationProgress__seconds = ({ value }: { value: number }): string => `${value} s`;

export const ModelActivity__all_engines = (): string => "All browser engines";

export const ModelActivity__another_tab = (): string => "Another tab";

export const ModelActivity__automatic = (): string => "Automatic";

export const ModelActivity__back = (): string => "Back";

export const ModelActivity__by_engine = (): string => "By engine";

export const ModelActivity__by_model = (): string => "By model";

export const ModelActivity__close = (): string => "Close";

export const ModelActivity__could_not_unload = (): string => "Couldn’t unload the model.";

export const ModelActivity__custom = (): string => "Custom";

export const ModelActivity__device_memory = ({ device }: { device: string }): string => `${device} memory`;

export const ModelActivity__generating = (): string => "Generating";

export const ModelActivity__image_generation = (): string => "Image generation";

export const ModelActivity__language_model = (): string => "Language model";

export const ModelActivity__loading = (): string => "Loading";

export const ModelActivity__measured_buffers = (): string => "Measured model buffers only. A dash means the amount is unknown.";

export const ModelActivity__memory = (): string => "Memory";

export const ModelActivity__memory_targets = (): string => "Memory targets";

export const ModelActivity__model = (): string => "model";

export const ModelActivity__model_usage = (): string => "Model usage";

export const ModelActivity__models = (): string => "models";

export const ModelActivity__models_and_memory = (): string => "Models and memory";

export const ModelActivity__no_models_loaded = (): string => "No models loaded.";

export const ModelActivity__per_worker = (): string => "Models per worker";

export const ModelActivity__processing_prompt = (): string => "Processing prompt";

export const ModelActivity__releasing = (): string => "Unload pending";

export const ModelActivity__release = (): string => "Unload";

export const ModelActivity__retention_and_execution = (): string => "Model retention and execution";

export const ModelActivity__running = (): string => "Running";

export const ModelActivity__save = (): string => "Save";

export const ModelActivity__shared = (): string => "Shared across tabs";

export const ModelActivity__sharing_across_tabs = (): string => "Model sharing across tabs";

export const ModelActivity__speech_recognition = (): string => "Speech recognition";

export const ModelActivity__this_tab = (): string => "This tab";

export const ModelActivity__unlimited = (): string => "Unlimited";

export const ModelActivity__unload_all = (): string => "Unload all";

export const ModelActivity__unload_model = ({ name }: { name: string }): string => `Unload ${name}`;

export const ModelActivity__unload_unused = (): string => "Unload unused models";

export const ModelActivity__voice_chat = (): string => "Voice chat";

export const ModelActivity__when_loading_exceeds_a_target = (): string => "If loading a model would take memory usage above a target, Naidan unloads unused models, starting with the least recently used. Loading continues even if the new model alone exceeds the target.";

export const MessageItem__saving_or_sending_stops_the_current_operation = (): string => "Saving or sending stops the current operation.";
