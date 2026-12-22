export const LlamaCppBrowserErrorDetails__error_details = (): string => "Fehlerdetails";

export const LlamaCppBrowserFirefoxWebGpuWarning__firefox_webgpu_can_slow_model_execution = (): string => (
  'Ein bekanntes Problem in der WebGPU-Implementierung von Firefox kann die Modellausführung stark verlangsamen.'
);

export const LlamaCppBrowserFirefoxWebGpuWarning__gpu_completion_timer_polling = (): string => (
  'Behandelt Verzögerungen bei GPU-Abschlussbenachrichtigungen durch zeitgesteuerte Abfragen.'
);

export const LlamaCppBrowserFirefoxWebGpuWarning__gpu_readback_latency_report = (): string => (
  'Reproduktionsbericht zum langsamen Zurücklesen von GPU-Daten mit mapAsync().'
);

export const LlamaCppBrowserFirefoxWebGpuWarning__mozilla_bug_reports_in_english = (): string => 'Mozilla-Fehlerberichte (auf Englisch)';

export const LlamaCppBrowserFirefoxWebGpuWarning__recommend_chromium_for_faster_performance = (): string => (
  'Für eine schnellere Ausführung empfehlen wir einen Chromium-basierten Browser wie Chrome, Edge oder Brave.'
);

export const LlamaCppBrowserFirefoxWebGpuWarning__technical_details = (): string => 'Technische Details';

export const LlamaCppBrowserHuggingFaceManager__about_hours_and_minutes_remaining = ({ hours, minutes }: { hours: number, minutes: number }): string => `Noch etwa ${hours} Std. ${minutes} Min.`;

export const LlamaCppBrowserHuggingFaceManager__about_hours_remaining = ({ hours }: { hours: number }): string => `Noch etwa ${hours} Std.`;

export const LlamaCppBrowserHuggingFaceManager__about_minutes_remaining = ({ minutes }: { minutes: number }): string => `Noch etwa ${minutes} Min.`;

export const LlamaCppBrowserHuggingFaceManager__about_seconds_remaining = ({ seconds }: { seconds: number }): string => `Noch etwa ${seconds} Sekunden`;

export const LlamaCppBrowserHuggingFaceManager__another_download_already_exists = (): string => "Für dieses Repository ist bereits ein anderer Download vorhanden. Brich ihn ab und lösche ihn, bevor du diesen Download startest.";

export const LlamaCppBrowserHuggingFaceManager__cancel_and_delete = (): string => "Abbrechen und löschen";

export const LlamaCppBrowserHuggingFaceManager__check_model = (): string => "Modell prüfen";

export const LlamaCppBrowserHuggingFaceManager__checking_model = (): string => "Modell wird geprüft";

export const LlamaCppBrowserHuggingFaceManager__choose_between_variants_in_download_details = (): string => "Mehrere Varianten sind verfügbar. In den Download-Details auswählen.";

export const LlamaCppBrowserHuggingFaceManager__choose_companion_file = (): string => "Zusatzdatei auswählen";

export const LlamaCppBrowserHuggingFaceManager__choose_model_files = (): string => "Modelldateien auswählen";

export const LlamaCppBrowserHuggingFaceManager__companion_file = (): string => "Zusatzdatei";

export const LlamaCppBrowserHuggingFaceManager__copy_failed = (): string => "Kopieren fehlgeschlagen. Wählen Sie die URL zum manuellen Kopieren aus.";

export const LlamaCppBrowserHuggingFaceManager__copy_url = (): string => "URL kopieren";

export const LlamaCppBrowserHuggingFaceManager__download = (): string => "Herunterladen";

export const LlamaCppBrowserHuggingFaceManager__download_companion_files_for_supported_models = (): string => "Zusatzdateien für multimodale Modelle einschließen. Verfügbare Eingaben hängen vom Modell und der App ab.";

export const LlamaCppBrowserHuggingFaceManager__download_details = (): string => "Download-Details";

export const LlamaCppBrowserHuggingFaceManager__download_failed_retry_or_resume = (): string => "Der Vorgang ist fehlgeschlagen. Erneut versuchen oder den Download fortsetzen.";

export const LlamaCppBrowserHuggingFaceManager__download_paused = (): string => "Download pausiert";

export const LlamaCppBrowserHuggingFaceManager__downloaded = (): string => "Heruntergeladen";

export const LlamaCppBrowserHuggingFaceManager__downloading_model = (): string => "Modell wird heruntergeladen";

export const LlamaCppBrowserHuggingFaceManager__estimating_remaining_time = (): string => "Verbleibende Zeit wird geschätzt…";

export const LlamaCppBrowserHuggingFaceManager__link_to_open_in_naidan = (): string => "Link zum Öffnen in Naidan";

export const LlamaCppBrowserHuggingFaceManager__model_files_already_exist = (): string => "Für dieses Repository sind bereits Modelldateien vorhanden. Lösche das vorhandene Modell vor einem erneuten Download.";

export const LlamaCppBrowserHuggingFaceManager__model_size = ({ size }: { size: string }): string => `Modell ${size}`;

export const LlamaCppBrowserHuggingFaceManager__model_size_choose_an_additional_file_to_see_the_total = (): string => "Größe der Modelldatei; wähle eine Zusatzdatei aus, um die Gesamtgröße zu sehen.";

export const LlamaCppBrowserHuggingFaceManager__model_variant = (): string => "Modellvariante";

export const LlamaCppBrowserHuggingFaceManager__multimodal_quantization = (): string => "Multimodal-Quantisierung";

export const LlamaCppBrowserHuggingFaceManager__multimodal_support = (): string => "Multimodale Unterstützung";

export const LlamaCppBrowserHuggingFaceManager__no_companion_files_available = (): string => "Dieses Repository enthält keine Zusatzdateien für multimodale Modelle.";

export const LlamaCppBrowserHuggingFaceManager__no_complete_gguf_models_found = (): string => "Keine vollständigen GGUF-Modelle gefunden";

export const LlamaCppBrowserHuggingFaceManager__pause = (): string => "Pausieren";

export const LlamaCppBrowserHuggingFaceManager__performing_final_checks = (): string => "Abschließende Prüfung…";

export const LlamaCppBrowserHuggingFaceManager__quantization = (): string => "Quantisierung";

export const LlamaCppBrowserHuggingFaceManager__requested_variant_needs_selection = (): string => "Die angeforderte Variante konnte nicht eindeutig ausgewählt werden. Wähle eine Modellvariante.";

export const LlamaCppBrowserHuggingFaceManager__resume = (): string => "Fortsetzen";

export const LlamaCppBrowserHuggingFaceManager__shared_multimodal_file_conflict = (): string => "Eine andere Multimodal-Datei ist bereits vorhanden. Verwende sie weiter oder lösche sie, bevor du eine andere auswählst.";

export const LlamaCppBrowserHuggingFaceManager__total_download_size = (): string => "Gesamte Downloadgröße";

export const LlamaCppBrowserHuggingFaceManager__unspecified_quantization = (): string => "Nicht angegebene Quantisierung";

export const LlamaCppBrowserHuggingFaceManager__url_copied = (): string => "URL kopiert.";

export const LlamaCppBrowserHuggingFaceSearch__architecture = (): string => "Architektur";

export const LlamaCppBrowserHuggingFaceSearch__check_model = (): string => "Modell prüfen";

export const LlamaCppBrowserHuggingFaceSearch__choose = (): string => "Auswählen";

export const LlamaCppBrowserHuggingFaceSearch__could_not_load_more_models_try_again = (): string => "Weitere Modelle konnten nicht geladen werden. Versuche es erneut.";

export const LlamaCppBrowserHuggingFaceSearch__could_not_search_models_try_again = (): string => "Modelle konnten nicht gesucht werden. Versuche es erneut.";

export const LlamaCppBrowserHuggingFaceSearch__downloads = (): string => "Downloads";

export const LlamaCppBrowserHuggingFaceSearch__enter_a_valid_parameter_range = (): string => "Gib einen gültigen Parameterbereich mit nicht negativen Zahlen ein. Das Minimum darf nicht größer als das Maximum sein.";

export const LlamaCppBrowserHuggingFaceSearch__filters = (): string => "Suchfilter";

export const LlamaCppBrowserHuggingFaceSearch__find_or_open_models_on_hugging_face = (): string => "Modelle auf Hugging Face suchen oder öffnen";

export const LlamaCppBrowserHuggingFaceSearch__likes = (): string => "Gefällt mir";

export const LlamaCppBrowserHuggingFaceSearch__loading_more_models = (): string => "Weitere Modelle werden geladen…";

export const LlamaCppBrowserHuggingFaceSearch__new_results_start_here = (): string => "Neue Ergebnisse ab hier";

export const LlamaCppBrowserHuggingFaceSearch__no_models_found = (): string => "Keine Modelle gefunden.";

export const LlamaCppBrowserHuggingFaceSearch__open_repository_on_hugging_face = ({ repository }: { repository: string }): string => `${repository} auf Hugging Face öffnen`;

export const LlamaCppBrowserHuggingFaceSearch__parameters = (): string => "Parameter";

export const LlamaCppBrowserHuggingFaceSearch__results_for = ({ query }: { query: string }): string => `Ergebnisse für „${query}“`;

export const LlamaCppBrowserHuggingFaceSearch__search = (): string => "Suchen";

export const LlamaCppBrowserHuggingFaceSearch__search_by_model_name_or_paste_a_url = (): string => "Nach Modellnamen suchen oder URL einfügen";

export const LlamaCppBrowserHuggingFaceSearch__searching_models = (): string => "Modelle werden gesucht…";

export const LlamaCppBrowserHuggingFaceSearch__select_a_repository_to_check_model_files = (): string => "Wähle ein Repository aus, um seine Modelldateien zu prüfen.";

export const LlamaCppBrowserHuggingFaceSearch__show_more = (): string => "Mehr anzeigen";

export const LlamaCppBrowserHuggingFaceSearch__show_trending_models = (): string => "Angesagte Modelle anzeigen";

export const LlamaCppBrowserHuggingFaceSearch__task = (): string => "Aufgabe";

export const LlamaCppBrowserHuggingFaceSearch__updated = ({ time }: { time: string }): string => `Aktualisiert ${time}`;

export const LlamaCppBrowserImportedModelRow__details = (): string => "Details";

export const LlamaCppBrowserImportedModelRow__file = (): string => "Datei";

export const LlamaCppBrowserImportedModelRow__folder = (): string => "Ordner";

export const LlamaCppBrowserImportedModelRow__model_id = (): string => 'Modell-ID';

export const LlamaCppBrowserImportedModelRow__remove_temporary_model = (): string => "Temporäres Modell entfernen";

export const LlamaCppBrowserImportedModelRow__repository = (): string => "Repository";

export const LlamaCppBrowserImportedModelRow__temporary = (): string => "Temporär";

export const LlamaCppBrowserLocalFileRecovery__choose_the_added_model_from_the_model_list = (): string => 'After adding files or linking a folder, choose the model from the model list.';

export const LlamaCppBrowserLocalFileRecovery__could_not_open_local_model_files = (): string => 'Could not open the local model files.';

export const LlamaCppBrowserLocalFileRecovery__use_downloaded_gguf_files_or_link_a_model_folder = (): string => 'Load downloaded GGUF files or link a folder containing your models.';

export const LlamaCppBrowserLocalFileRecovery__use_local_model_files = (): string => 'Use local model files';

export const LlamaCppBrowserLocalFiles__copy_model_files_into_the_browser = (): string => "Modelldateien in den Browser kopieren";

export const LlamaCppBrowserLocalFiles__no_gguf_files = (): string => "Es wurden keine GGUF-Dateien zum Hinzufügen gefunden.";

export const LlamaCppBrowserLocalFiles__save_in_browser = (): string => "Hinzugefügte Dateien werden in diesem Browser gespeichert.";

export const LlamaCppBrowserLocalFiles__start_now_and_save_in_background = (): string => "Die Originaldateien sofort nutzen, während im Browser eine Kopie erstellt wird.";

export const LlamaCppBrowserLocalFiles__start_without_copying_and_save_later = (): string => "Ohne Kopieren starten und später eine Kopie im Browser speichern.";

export const LlamaCppBrowserLocalFiles__use_until_page_closes = (): string => "Hinzugefügte Dateien sind verfügbar, solange diese Seite geöffnet ist.";

export const LlamaCppBrowserMemorySettings__applies_when_a_model_loads = (): string => 'Gilt beim Laden eines Modells. Die Auswirkung hängt vom Modell und Gerät ab. Um die Änderung sofort anzuwenden, entlade das Modell und lade es erneut.';

export const LlamaCppBrowserMemorySettings__balanced = (): string => 'Ausgewogen';

export const LlamaCppBrowserMemorySettings__could_not_save_memory_preference = (): string => 'Die Speicherpräferenz für Modelle konnte nicht gespeichert werden.';

export const LlamaCppBrowserMemorySettings__memory_saving = (): string => 'Speicher sparen';

export const LlamaCppBrowserMemorySettings__model_memory_preference = (): string => 'Speicherpräferenz für Modelle';

export const LlamaCppBrowserMemorySettings__speed_priority = (): string => 'Geschwindigkeit bevorzugen';

export const LlamaCppBrowserModelAction__create_a_chat_close_settings_and_open_it = (): string => "Erstelle einen Chat, schließe die Einstellungen und öffne den Chat.";

export const LlamaCppBrowserModelAction__create_chat_group = (): string => "Chatgruppe erstellen";

export const LlamaCppBrowserModelAction__model_actions = (): string => "Modellaktionen";

export const LlamaCppBrowserModelAction__set_this_model_as_the_global_default = (): string => "Lege dieses Modell als globalen Standard fest.";

export const LlamaCppBrowserModelLaunchEntry__check_the_model_link = (): string => "Modelllink prüfen";

export const LlamaCppBrowserModelLaunchEntry__enter_owner_model_or_a_model_page_url = (): string => "owner/model oder die URL einer Modellseite eingeben";

export const LlamaCppBrowserModelLaunchEntry__repository_or_hugging_face_model_url = (): string => "Repository oder Hugging-Face-Modell-URL";

export const LlamaCppBrowserModelLaunchPrivacy__browser_not_cloud_or_native_server = (): string => "Keine native App installieren und keinen lokalen Inferenzserver einrichten.";

export const LlamaCppBrowserModelLaunchPrivacy__inference_in_this_browser = (): string => "Die Inferenz läuft in diesem Browser, nicht in der Cloud.";

export const LlamaCppBrowserModelLaunchPrivacy__model_files_are_downloaded = (): string => "Die Modelldateien werden im Browser auf diesem Gerät gespeichert. Der Download nutzt das Netzwerk.";

export const LlamaCppBrowserModelLaunchPrivacy__model_files_from_hugging_face = (): string => "Modelldateien von Hugging Face";

export const LlamaCppBrowserModelLaunchPrivacy__no_apps_or_servers = (): string => "Keine zusätzliche App oder Server";

export const LlamaCppBrowserModelLaunchPrivacy__runs_on_your_device = (): string => "Auf deinem Gerät, in deinem Browser";

export const LlamaCppBrowserModelLaunchPrivacy__tools_and_other_connections = (): string => "Dies beschreibt die Inferenz mit diesem Modell. Tools und andere Modellverbindungen können das Netzwerk nutzen.";

export const LlamaCppBrowserModelLaunch__chat_settings_changed = (): string => "Dieser Chat nutzt andere Einstellungen. Der Modelllink überschreibt sie nicht.";

export const LlamaCppBrowserModelLaunch__checking_model = (): string => "Modell wird geprüft…";

export const LlamaCppBrowserModelLaunch__companion_needs_selection = (): string => "Eine Begleitdatei muss ausgewählt werden. Dateien in den Einstellungen prüfen.";

export const LlamaCppBrowserModelLaunch__could_not_prepare_model = (): string => "Modell konnte nicht vorbereitet werden. Erneut versuchen oder Dateien in den Einstellungen prüfen.";

export const LlamaCppBrowserModelLaunch__global_defaults_not_saved = (): string => "Die Chatgruppe ist bereit, aber globale Standardwerte konnten nicht gespeichert werden.";

export const LlamaCppBrowserModelLaunch__initializing_runtime_and_context = ({ stage }: { stage: 'runtime' | 'model-files' | 'projector' | 'context' | 'context-retry' | 'context-check' | 'lookahead' | undefined }): string => {
  switch (stage) {
  case 'runtime': return "Laufzeitumgebung wird vorbereitet…";
  case 'model-files': return "Modelldateien werden geöffnet…";
  case 'projector': return "Zusatzmodell wird geladen…";
  case 'context': return "Modellkontext wird initialisiert…";
  case 'context-retry': return "Modellkontext wird erneut initialisiert…";
  case 'context-check': return "Kontextcache wird geprüft…";
  case 'lookahead': return "Lookahead wird vorbereitet…";
  case undefined: return "Laufzeitumgebung und Modellkontext werden initialisiert…";
  }
};

export const LlamaCppBrowserModelLaunch__loading_model = (): string => "Modell wird geladen…";

export const LlamaCppBrowserModelLaunch__loading_model_weights = (): string => "Modellgewichte werden geladen";

export const LlamaCppBrowserModelLaunch__model_link_could_not_be_opened = (): string => "Dieser Modelllink konnte nicht geöffnet werden. Repository und Variante prüfen und erneut versuchen.";

export const LlamaCppBrowserModelLaunch__model_not_ready = (): string => "Das verlinkte Modell ist nicht bereit. Dateien vor dem Senden herunterladen oder reparieren.";

export const LlamaCppBrowserModelLaunch__no_installation_or_environment_setup = (): string => "Keine Installation. Keine Einrichtung.";

export const LlamaCppBrowserModelLaunch__quantization = (): string => "Quantisierung";

export const LlamaCppBrowserModelLaunch__ready_when_you_are = (): string => "Bereit zum Chatten.";

export const LlamaCppBrowserModelLaunch__refresh_choices = (): string => "Verfügbare Varianten prüfen";

export const LlamaCppBrowserModelLaunch__retry = (): string => "Erneut versuchen";

export const LlamaCppBrowserModelLaunch__runs_privately_in_your_browser = (): string => "Privat, direkt im Browser";

export const LlamaCppBrowserModelLaunch__unavailable_here = (): string => "Diese Laufzeit ist hier nicht verfügbar. Details stehen in den Einstellungen.";

export const LlamaCppBrowserModelLaunch__variant_not_found = (): string => "Die gewünschte Variante fehlt oder ist nicht eindeutig. Es wurde keine Alternative gewählt.";

export const LlamaCppBrowserModelLibrary__could_not_create_or_open_chat_group = (): string => "Die Chatgruppe konnte nicht erstellt oder geöffnet werden. Versuche es erneut.";

export const LlamaCppBrowserModelLibrary__dismiss_just_added_models = (): string => "Anzeige neu hinzugefügter Modelle schließen";

export const LlamaCppBrowserModelLibrary__just_added_models = (): string => "Gerade hinzugefügte Modelle";

export const LlamaCppBrowserModelLibrary__search_models = (): string => 'Modelle suchen';

export const LlamaCppBrowserModelParameterFilter__at_least = (): string => "Mindestens";

export const LlamaCppBrowserModelParameterFilter__at_least_parameters = ({ count }: { count: string }): string => `Ab ${count}B`;

export const LlamaCppBrowserModelParameterFilter__at_most = (): string => "Höchstens";

export const LlamaCppBrowserModelParameterFilter__maximum_parameters_in_billions = (): string => "Maximale Parameterzahl (B)";

export const LlamaCppBrowserModelParameterFilter__minimum_parameters_in_billions = (): string => "Minimale Parameterzahl (B)";

export const LlamaCppBrowserModelParameterFilter__no_maximum = (): string => "Keine Obergrenze";

export const LlamaCppBrowserModelParameterFilter__no_minimum = (): string => "Keine Untergrenze";

export const LlamaCppBrowserModelParameterFilter__no_parameter_limit = (): string => "Ohne Grenze";

export const LlamaCppBrowserModelParameterFilter__parameter_count_in_billions = (): string => "Parameterzahl (B)";

export const LlamaCppBrowserModelParameterFilter__parameters_between = ({ minimum, maximum }: { minimum: string, maximum: string }): string => `${minimum}–${maximum}B`;

export const LlamaCppBrowserModelParameterFilter__up_to_parameters = ({ count }: { count: string }): string => `Bis ${count}B`;

export const LlamaCppBrowserNgramTableSelect__ngram_table = (): string => 'N-Gramm-Tabelle';

export const LlamaCppBrowserQuantizationPicker__could_not_fetch_options = (): string => "Die Optionen konnten nicht abgerufen werden. Versuche es erneut.";

export const LlamaCppBrowserQuantizationPicker__fetch_options = (): string => "Optionen abrufen";

export const LlamaCppBrowserQuantizationPicker__fetching_options = (): string => "Optionen werden abgerufen…";

export const LlamaCppBrowserRepositoryLayout__confirm_folder_layout = (): string => "Ordnerstruktur bestätigen";

export const LlamaCppBrowserRepositoryLayout__keep_models_and_companion_files_in_the_same_repository = (): string => "Modelle und Begleitdateien werden nur innerhalb desselben Repositorys kombiniert.";

export const LlamaCppBrowserRepositoryLayout__open_each_child_folder_as_a_repository = (): string => "Jeden Unterordner als Repository öffnen";

export const LlamaCppBrowserRepositoryLayout__open_repositories_inside_owner_folders = (): string => "Repositorys in Besitzerordnern öffnen";

export const LlamaCppBrowserRepositoryLayout__open_this_folder_as_one_repository = (): string => "Diesen Ordner als ein Repository öffnen";

export const LlamaCppBrowserRepositoryPicker__back_to_search = (): string => "Back to search";

export const LlamaCppBrowserRepositoryPicker__back_to_suggestions = (): string => "Zurück zu den Vorschlägen";

export const LlamaCppBrowserRepositoryPicker__companion_files = (): string => "Zusatzdateien für Bilder und Audio";

export const LlamaCppBrowserRepositoryPicker__could_not_check_repository = (): string => "Could not check the repository.";

export const LlamaCppBrowserRepositoryPicker__download_companion_files = (): string => "Zusatzdateien herunterladen";

export const LlamaCppBrowserRepositoryPicker__fetching_configuration = (): string => "Modellkonfiguration wird abgerufen …";

export const LlamaCppBrowserRepositoryPicker__saved = (): string => "Saved";

export const LlamaCppBrowserRepositoryPicker__this_model_will_be_saved_in_your_browser = (): string => "This model will be downloaded and saved in your browser.";

export const LlamaCppBrowserRepositoryPreview__not_estimated = (): string => 'Nicht geschätzt';

export const LlamaCppBrowserRuntimeSettings__automatic_bf16_storage = (): string => 'Automatic';

export const LlamaCppBrowserRuntimeSettings__context_size_applies_to_all_chats = (): string => "Gilt ab der nächsten Generierung für alle llama.cpp-Chats. Größere Werte benötigen mehr Speicher. Modell- oder Speichergrenzen können die tatsächliche Größe verringern.";

export const LlamaCppBrowserRuntimeSettings__context_size_tokens = (): string => "Kontextgröße (Tokens)";

export const LlamaCppBrowserRuntimeSettings__could_not_save_context_size = (): string => "Die Kontextgröße konnte nicht gespeichert werden. Versuche es erneut.";

export const LlamaCppBrowserRuntimeSettings__could_not_save_vision_storage = (): string => 'Could not save image storage settings.';

export const LlamaCppBrowserRuntimeSettings__enter_a_whole_number_from_minimum_to_maximum = ({ minimum, maximum }: { minimum: number; maximum: number }): string => `Gib eine ganze Zahl zwischen ${minimum} und ${maximum} ein.`;

export const LlamaCppBrowserRuntimeSettings__image_projector_bf16_storage = (): string => 'Image projector BF16 storage';

export const LlamaCppBrowserRuntimeSettings__legacy_expand = (): string => 'legacy-expand — existing storage path';

export const LlamaCppBrowserRuntimeSettings__reset_to_default = (): string => "Auf Standard zurücksetzen";

export const LlamaCppBrowserRuntimeSettings__retain_checked = (): string => 'retain-checked — request checked BF16 retention';

export const LlamaCppBrowserRuntimeSettings__save = (): string => "Speichern";

export const LlamaCppBrowserRuntimeSettings__vision_storage_applies_on_next_image_load = (): string => 'Applies when the image projector next loads. Automatic mode can retry once with legacy expansion after a BF16 retention refusal before weight allocation.';

export function LlamaCppBrowserRuntimeSettings__vision_storage_status({ capability, preference }: { capability: 'available' | 'absent' | 'incompatible' | undefined, preference: 'legacy-expand' | 'retain-checked' | undefined }): string {
  switch (capability) {
  case undefined: return 'Checking runtime storage support.';
  case 'incompatible': return 'This runtime storage API is incompatible. No other mode is used automatically.';
  case 'absent':
    switch (preference) {
    case undefined: return 'Automatic uses legacy expansion because this runtime has no retained-storage API.';
    case 'legacy-expand': return 'Selected: legacy-expand, using the existing runtime path.';
    case 'retain-checked': return 'retain-checked is selected but unavailable in this runtime. Choose legacy expansion or reset to default.';
    default: {
      const exhaustive: never = preference;
      throw new Error(String(exhaustive));
    }
    }
  case 'available':
    switch (preference) {
    case 'retain-checked': return 'Selected: retain-checked. BF16 retention is required on the next image load.';
    case 'legacy-expand': return 'Selected: legacy-expand. The existing storage path is requested on the next image load.';
    case undefined: return 'Automatic chooses a storage mode for the projector and runtime.';
    default: {
      const exhaustive: never = preference;
      throw new Error(String(exhaustive));
    }
    }
  default: {
    const exhaustive: never = capability;
    throw new Error(String(exhaustive));
  }
  }
}

export const LlamaCppBrowserSavedModelPicker__available_models = (): string => "Available models";

export const LlamaCppBrowserSavedModelPicker__could_not_read_models = (): string => "Could not read models.";

export const LlamaCppBrowserSavedModelPicker__filter_models = (): string => "Filter models";

export const LlamaCppBrowserSavedModelPicker__find_on_hugging_face = (): string => "Find on Hugging Face";

export const LlamaCppBrowserSavedModelPicker__no_saved_models_yet = (): string => "No saved models yet.";

export const LlamaCppBrowserSavedModelPicker__refresh = (): string => "Refresh";

export const LlamaCppBrowserSavedModelPicker__use_files = (): string => "Use files";

export const LlamaCppBrowserSuggestedModelRows__filter = (): string => "Modellvorschläge filtern";

export const LlamaCppBrowserSuggestedModelRows__placeholder = (): string => "Modellname oder Entwickler";

export const LlamaCppMemoryPanel__active_history = (): string => "Bestehende Laufzeit — Aktualisierung an Messpunkten";

export const LlamaCppMemoryPanel__change_since_latest_load_started = (): string => "Kapazitätsänderung seit Beginn des letzten Ladevorgangs";

export const LlamaCppMemoryPanel__ended_history = (): string => "Beendet — historische Messwerte";

export const LlamaCppMemoryPanel__gpu_request_note = (): string => 'GPU API request totals for this runtime. These are not current memory usage, physical RAM, VRAM, completed transfers or successful allocations. Totals do not decrease when buffers are released. 4 MiB is only a request-size bucket, not a detected browser transfer mode.';

export const LlamaCppMemoryPanel__gpu_request_totals = ({ bufferBytes, bufferCount, writeBytes, writeCount, largestWrite, largeWrites }: { bufferBytes: string, bufferCount: number, writeBytes: string, writeCount: number, largestWrite: string, largeWrites: number }): string => `GPU cumulative requests: createBuffer ${bufferBytes} / ${bufferCount} calls; writeBuffer ${writeBytes} / ${writeCount} calls; largest write ${largestWrite}; writes ≥ 4 MiB: ${largeWrites}`;

export const LlamaCppMemoryPanel__gpu_requests_since_load_started = ({ bufferBytes, bufferCount, writeBytes, writeCount }: { bufferBytes: string, bufferCount: number, writeBytes: string, writeCount: number }): string => `Requests since latest load started: createBuffer ${bufferBytes} / ${bufferCount} calls; writeBuffer ${writeBytes} / ${writeCount} calls`;

export const LlamaCppMemoryPanel__last_sample = (): string => "Letzte Messung";

export const LlamaCppMemoryPanel__linear_memory_capacity = (): string => "Wasm-Speicherkapazität";

export const LlamaCppMemoryPanel__llama_cpp_browser = (): string => "llama.cpp im Browser";

export const LlamaCppMemoryPanel__no_samples = (): string => "Noch keine Messwerte. Laden Sie ein Modell.";

export const LlamaCppMemoryPanel__observation_note = (): string => "Messungen erfolgen beim Laden und bei der Inferenz, auch bei geschlossenem Panel. Kapazität ist nicht die Heap-, RAM- oder GPU-Speichernutzung. Spitzen können fehlen. Dieses Panel startet keinen Worker.";

export const LlamaCppMemoryPanel__observed_maximum = (): string => "Beobachtetes Maximum";

export const LmParametersEditor__default = (): string => 'Standard';

export const LmParametersEditor__empty_fields_use_parent_settings = (): string => "Leere Felder verwenden übergeordnete Einstellungen";

export const LmParametersEditor__empty_fields_use_provider_defaults = (): string => 'Leere Felder verwenden die Standardwerte des Anbieters';

export const LmParametersEditor__invalid_json = (): string => 'Ungültiges JSON';

export const LmParametersEditor__lm_parameters = (): string => 'LM-Parameter';

export const LmParametersEditor__max_tokens = (): string => 'Maximale Tokens';

export const LmParametersEditor__must_be_an_array_of_strings = (): string => 'Muss ein Array von Zeichenfolgen sein';
