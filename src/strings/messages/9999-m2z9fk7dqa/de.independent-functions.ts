export const ChatGroupSettingsPanel__chat_group_settings = (): string => "Chatgruppeneinstellungen";

export const ChatGroupSettingsPanel__close = (): string => "Schließen";

export const ChatGroupSettingsPanel__model = (): string => "Modell";

export const ChatGroupSettingsPanel__overridden_in_this_chat = (): string => "In diesem Chat individuell eingestellt";

export const ChatPaneHeader__chat_group_settings = (): string => "Chatgruppeneinstellungen";

export const ChatPreparationProgress__preparing_model = (): string => "Modell wird vorbereitet";

export const ChatPreparationProgress__starting_runtime = (): string => "Laufzeitumgebung wird gestartet";

export const ChatPreparationProgress__loading_image_model = (): string => "Bildmodell wird geladen";

export const ChatPreparationProgress__preparing_for_inference = (): string => "Inferenz wird vorbereitet";

export const ChatPreparationProgress__preparing_outputs = (): string => "Ausgabepuffer werden vorbereitet";

export const ChatPreparationProgress__preparing_cache = (): string => "Modellcache wird vorbereitet";

export const ChatPreparationProgress__preparing_graph = (): string => "Berechnungsgraph wird vorbereitet";

export const ChatPreparationProgress__loading_additional_weights = (): string => "Zusätzliche Gewichte werden geladen";

export const ChatPreparationProgress__runtime_startup = (): string => "Start der Laufzeitumgebung";

export const ChatPreparationProgress__model_loading = (): string => "Laden des Modells";

export const ChatPreparationProgress__image_model = (): string => "Bildmodell";

export const ChatPreparationProgress__inference_setup = (): string => "Inferenz vorbereiten";

export const ChatPreparationProgress__this_companion_model_lets_the_language_model_read_images = (): string => "Dieses Zusatzmodell ermöglicht das Lesen von Bildern.";

export const ChatPreparationProgress__adjusting_settings_and_retrying = (): string => "Einstellungen werden angepasst und erneut versucht";

export const ChatPreparationProgress__details = (): string => "Details";

export const ChatPreparationProgress__pending = (): string => "Ausstehend";

export const ChatPreparationProgress__completed = (): string => "Abgeschlossen";

export const ChatPreparationProgress__duration_elapsed = ({ duration }: { duration: string }): string => `${duration} vergangen`;

export const ChatPreparationProgress__minutes_seconds = ({ minutes, seconds }: { minutes: number, seconds: number }): string => `${minutes} min ${seconds} s`;

export const ChatPreparationProgress__seconds = ({ value }: { value: number }): string => `${value} s`;

export const ModelActivity__all_engines = (): string => "Alle Browser-Engines";

export const ModelActivity__another_tab = (): string => "Anderer Tab";

export const ModelActivity__automatic = (): string => "Automatisch";

export const ModelActivity__back = (): string => "Zurück";

export const ModelActivity__by_engine = (): string => "Je Engine";

export const ModelActivity__by_model = (): string => "Nach Modell";

export const ModelActivity__close = (): string => "Schließen";

export const ModelActivity__could_not_unload = (): string => "Modell konnte nicht entladen werden.";

export const ModelActivity__custom = (): string => "Eigener Wert";

export const ModelActivity__device_memory = ({ device }: { device: string }): string => `${device}-Speicher`;

export const ModelActivity__generating = (): string => "Generierung";

export const ModelActivity__image_generation = (): string => "Bilderzeugung";

export const ModelActivity__language_model = (): string => "Sprachmodell";

export const ModelActivity__loading = (): string => "Wird geladen";

export const ModelActivity__measured_buffers = (): string => "Nur gemessene Modellpuffer werden gezählt. Ein Strich steht für einen unbekannten Wert.";

export const ModelActivity__memory = (): string => "Speicher";

export const ModelActivity__memory_targets = (): string => "Speicherrichtwerte";

export const ModelActivity__model = (): string => "Modell";

export const ModelActivity__model_usage = (): string => "Modellnutzung";

export const ModelActivity__models = (): string => "Modelle";

export const ModelActivity__models_and_memory = (): string => "Modelle und Speicher";

export const ModelActivity__no_models_loaded = (): string => "Keine Modelle geladen.";

export const ModelActivity__per_worker = (): string => "Modelle pro Worker";

export const ModelActivity__processing_prompt = (): string => "Prompt wird verarbeitet";

export const ModelActivity__releasing = (): string => "Entladen ausstehend";

export const ModelActivity__release = (): string => "Entladen";

export const ModelActivity__retention_and_execution = (): string => "Modelle vorhalten und ausführen";

export const ModelActivity__running = (): string => "Aktiv";

export const ModelActivity__save = (): string => "Speichern";

export const ModelActivity__shared = (): string => "Tabübergreifend";

export const ModelActivity__sharing_across_tabs = (): string => "Modelle in mehreren Tabs nutzen";

export const ModelActivity__speech_recognition = (): string => "Spracherkennung";

export const ModelActivity__this_tab = (): string => "Dieser Tab";

export const ModelActivity__unlimited = (): string => "Unbegrenzt";

export const ModelActivity__unload_all = (): string => "Alle entladen";

export const ModelActivity__unload_model = ({ name }: { name: string }): string => `${name} entladen`;

export const ModelActivity__unload_unused = (): string => "Ungenutzte Modelle entladen";

export const ModelActivity__voice_chat = (): string => "Sprachchat";

export const ModelActivity__when_loading_exceeds_a_target = (): string => "Würde das Laden eines Modells den Richtwert überschreiten, entlädt Naidan ungenutzte Modelle, beginnend mit dem am längsten nicht mehr verwendeten. Der Ladevorgang wird auch dann fortgesetzt, wenn das neue Modell allein den Richtwert überschreitet.";

export const MessageItem__saving_or_sending_stops_the_current_operation = (): string => "Beim Speichern oder Senden wird der laufende Vorgang gestoppt.";
