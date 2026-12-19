export const ToolConfigHierarchySettings__choices = (): string => 'Auswahlmöglichkeiten';

export const ToolConfigHierarchySettings__choose_from_model_provided_options = (): string => 'Aus den vom Modell bereitgestellten Optionen auswählen';

export const ToolConfigHierarchySettings__off = (): string => 'AUS';

export const ToolConfigHierarchySettings__on = (): string => 'AN';

export const ToolConfigHierarchySettings__reset_to_defaults = (): string => 'Auf Standardwerte zurücksetzen';

export const ToolConfigHierarchySettings__shell = (): string => 'Shell';

export const ToolConfigHierarchySettings__shell_in_browser = (): string => 'Shell im Browser';

export const ToolConfigHierarchySettings__shell_settings = (): string => 'Shell-Einstellungen';

export const ToolConfigHierarchySettings__solve_math_expressions = (): string => 'Mathematische Ausdrücke berechnen';

export const ToolConfigHierarchySettings__tool_config_persistence_is_disabled_saved_settings_remain_active_but_changes_cannot_be_saved_here = (): string => 'Die dauerhafte Speicherung der Tool-Konfiguration ist deaktiviert. Gespeicherte Einstellungen bleiben aktiv, Änderungen können hier jedoch nicht gespeichert werden.';

export const ToolConfigHierarchySettings__turn_off_tool = ({ toolName }: { toolName: string }): string => (
  `${toolName} ausschalten`
);

export const ToolConfigHierarchySettings__turn_on_tool = ({ toolName }: { toolName: string }): string => (
  `${toolName} einschalten`
);

export const ToolConfigHierarchySettings__use_global = (): string => 'Global verwenden';

export const ToolConfigHierarchySettings__use_group = (): string => 'Gruppe verwenden';

export const ToolConfigHierarchySettings__wikipedia = (): string => 'Wikipedia';

export const TransformersJsLoadingIndicator__downloading_model = ({ modelName }: { modelName: string }): string => `${modelName} wird heruntergeladen...`;

export const TransformersJsLoadingIndicator__downloading_model_weights_from_hugging_face_this_only_happens_once_per_model = (): string => 'Modellgewichte werden von Hugging Face heruntergeladen. Dies geschieht nur einmal pro Modell.';

export const TransformersJsLoadingIndicator__initializing_model = ({ modelName }: { modelName: string }): string => `${modelName} wird initialisiert...`;

export const TransformersJsLoadingIndicator__loading_model_progress = ({ progress }: { progress: number }): string => `(${progress}%) Modell wird geladen...`;

export const TransformersJsLoadingIndicator__loading_model_weights_into_browser_memory_for_local_inference = (): string => 'Modellgewichte werden für lokale Inferenz in den Browserspeicher geladen.';

export const TransformersJsLoadingIndicator__model = (): string => 'Modell';

export const TransformersJsLoadingIndicator__on_device_execution = (): string => 'Ausführung auf dem Gerät';

export const TransformersJsLoadingIndicator__transformers_js_error = (): string => 'Transformers.js-Fehler';

export const TransformersJsManager__about_time_remaining = ({ seconds }: { seconds: number }): string => {
  if (seconds >= 3600) {
    return `Noch etwa ${Math.ceil(seconds / 3600)} Std.`;
  }
  if (seconds >= 60) {
    return `Noch etwa ${Math.ceil(seconds / 60)} Min.`;
  }
  return `Noch etwa ${Math.max(5, Math.ceil(seconds / 5) * 5)} Sek.`;
};

export const TransformersJsManager__active = (): string => 'Aktiv';

export const TransformersJsManager__active_model = ({ modelId }: { modelId: string }): string => `Aktives Modell: ${modelId}`;

export const TransformersJsManager__add_new_models = (): string => 'Neue Modelle hinzufügen';

export const TransformersJsManager__ai_engine_worker_restarted_successfully = (): string => 'Der Worker der KI-Engine wurde erfolgreich neu gestartet.';

export const TransformersJsManager__asset_details = (): string => 'Asset-Details';

export const TransformersJsManager__browsers_often_disable_the = (): string => 'Browser deaktivieren die';

export const TransformersJsManager__cache_api = (): string => 'Cache API';

export const TransformersJsManager__cached = (): string => "Im Cache";

export const TransformersJsManager__candidate_number = ({ number, count }: { number: number; count: number }): string => `Kandidat ${number} von ${count}`;

export const TransformersJsManager__checking_cache = (): string => "Cache wird geprüft";

export const TransformersJsManager__checking_required_files = (): string => "Erforderliche Dateien werden geprüft";

export const TransformersJsManager__checking_runtime = (): string => "Verwendbarkeit des Modells wird geprüft";

export const TransformersJsManager__close_error_details = (): string => "Fehlerdetails schließen";

export const TransformersJsManager__complete = (): string => "Abgeschlossen";

export const TransformersJsManager__could_not_determine_a_valid_model_name_from_folder_structure = (): string => 'Aus der Ordnerstruktur konnte kein gültiger Modellname ermittelt werden.';

export const TransformersJsManager__current_candidate_download_time_remaining = ({ seconds }: { seconds: number }): string => {
  if (seconds >= 3600) {
    return `Download des aktuellen Kandidaten: noch etwa ${Math.ceil(seconds / 3600)} Std.`;
  }
  if (seconds >= 60) {
    return `Download des aktuellen Kandidaten: noch etwa ${Math.ceil(seconds / 60)} Min.`;
  }
  return `Download des aktuellen Kandidaten: noch etwa ${Math.max(5, Math.ceil(seconds / 5) * 5)} Sek.`;
};

export const TransformersJsManager__current_candidate_preparation_includes_cached_files = (): string => "Vorbereitungsfortschritt für den aktuellen Kandidaten, einschließlich der Wiederverwendung bereits heruntergeladener Dateien.";

export const TransformersJsManager__current_candidate_received_and_cached_bytes = ({ received, cached }: { received: string; cached: string }): string => `Aktueller Kandidat — Empfangen: ${received}; Im Cache: ${cached}`;

export const TransformersJsManager__delete = (): string => 'Löschen';

export const TransformersJsManager__delete_downloaded_model = (): string => 'Heruntergeladenes Modell löschen';

export const TransformersJsManager__delete_failed = ({ errorMessage }: { errorMessage: string }): string => `Löschen fehlgeschlagen: ${errorMessage}`;

export const TransformersJsManager__delete_model = (): string => 'Modell löschen';

export const TransformersJsManager__delete_model_warning = ({ modelId }: { modelId: string }): string => `„${modelId}“ wirklich löschen? Dadurch werden alle zugehörigen Dateien aus dem lokalen Browserspeicher entfernt.`;

export const TransformersJsManager__deleted_model = ({ modelId }: { modelId: string }): string => `Modell gelöscht: ${modelId}`;

export const TransformersJsManager__download_complete = (): string => "Download abgeschlossen";

export const TransformersJsManager__download_failed = (): string => 'Download fehlgeschlagen';

export const TransformersJsManager__download_failed_check_details_in_the_section_below = (): string => 'Download fehlgeschlagen. Details findest du im Abschnitt unten.';

export const TransformersJsManager__download_from_hugging_face = (): string => 'Von Hugging Face herunterladen';

export const TransformersJsManager__download_model = (): string => 'Modell herunterladen';

export const TransformersJsManager__downloaded_models = (): string => 'Heruntergeladene Modelle';

export const TransformersJsManager__downloading_and_compiling = ({ progress }: { progress: number }): string => `Wird heruntergeladen und kompiliert... ${progress}%`;

export const TransformersJsManager__engine_control = (): string => 'Engine-Steuerung';

export const TransformersJsManager__engine_idle = (): string => 'Engine im Leerlauf';

export const TransformersJsManager__engine_ready = (): string => 'Engine bereit';

export const TransformersJsManager__engine_unloaded_and_resources_released = (): string => 'Engine entladen und Ressourcen freigegeben.';

export const TransformersJsManager__enter_hugging_face_model_id_e_g_onnx_community_phi_4 = (): string => 'Hugging-Face-Modell-ID eingeben (z. B. onnx-community/phi-4)';

export const TransformersJsManager__error = (): string => 'Fehler';

export const TransformersJsManager__estimating_download_time = (): string => "Verbleibende Downloadzeit wird geschätzt…";

export const TransformersJsManager__files_complete = ({ completed, total }: { completed: number; total: number }): string => `${completed} von ${total} Dateien abgeschlossen`;

export const TransformersJsManager__filter_downloaded_models = (): string => 'Heruntergeladene Modelle filtern...';

export const TransformersJsManager__find_more_models = (): string => 'Weitere Modelle finden';

export const TransformersJsManager__for_local_file_urls_to_avoid_downloading_models_on_every_reload_use_a_local_web_server_or_the_hosted_version = (): string => 'bei lokalen Datei-URLs häufig. Um Modelle nicht bei jedem Neuladen erneut herunterzuladen, verwende einen lokalen Webserver oder die Hosted-Version.';

export const TransformersJsManager__get_hosted_version_github = (): string => 'Hosted-Version beziehen (GitHub)';

export const TransformersJsManager__hard_restart_ai_worker_engine = (): string => 'KI-Worker-Engine hart neu starten';

export const TransformersJsManager__import_failed = ({ errorMessage }: { errorMessage: string }): string => `Import fehlgeschlagen: ${errorMessage}`;

export const TransformersJsManager__import_from_local_files = (): string => 'Aus lokalen Dateien importieren';

export const TransformersJsManager__importing_local_model = ({ progress }: { progress: number }): string => `Lokales Modell wird importiert... ${progress}%`;

export const TransformersJsManager__in_browser_ai_transformers_js_is_not_available_because_the_browser_does_not_support_or_allow_access_to = (): string => 'Browserinterne KI (Transformers.js) ist nicht verfügbar, da der Browser Folgendes nicht unterstützt oder den Zugriff darauf nicht zulässt:';

export const TransformersJsManager__in_browser_ai_transformers_js_is_not_available_in_the_standalone_build_due_to_browser_restrictions_on_web_workers_and_webassembly_when_running_from_a_local_file = (): string => 'Browserinterne KI (Transformers.js) ist im Standalone-Build aufgrund von Browserbeschränkungen für Web Worker und WebAssembly bei der Ausführung aus einer lokalen Datei nicht verfügbar.';

export const TransformersJsManager__incomplete = (): string => 'Unvollständig';

export const TransformersJsManager__initializing_engine = (): string => 'Engine wird initialisiert...';

export const TransformersJsManager__investigate = (): string => 'Untersuchen';

export const TransformersJsManager__load = (): string => 'Laden';

export const TransformersJsManager__load_a_model_from_the_list_below_to_start_in_browser_inference = (): string => 'Lade ein Modell aus der Liste unten, um die Inferenz im Browser zu starten.';

export const TransformersJsManager__loading_from_local_storage = ({ progress }: { progress: number }): string => `Wird aus dem lokalen Speicher geladen... ${progress > 0 ? `${progress}%` : ''}`;

export const TransformersJsManager__local_cache = (): string => 'Lokaler Cache';

export const TransformersJsManager__model_is_already_downloaded = (): string => 'Modell ist bereits heruntergeladen.';

export const TransformersJsManager__models_are_cached_locally_in_the_browser_opfs_for_offline_use = (): string => 'Modelle werden für die Offline-Nutzung lokal im Browser (OPFS) zwischengespeichert.';

export const TransformersJsManager__no_models_downloaded_yet = (): string => 'Noch keine Modelle heruntergeladen.';

export const TransformersJsManager__no_models_match_your_filter = (): string => 'Keine Modelle entsprechen deinem Filter.';

export const TransformersJsManager__note = (): string => 'Hinweis:';

export const TransformersJsManager__origin_private_file_system_opfs = (): string => 'Origin Private File System (OPFS)';

export const TransformersJsManager__overall_progress = (): string => 'Gesamtfortschritt';

export const TransformersJsManager__preparing_metadata = (): string => "Metadaten werden vorbereitet";

export const TransformersJsManager__preset_model_paths = (): string => 'Voreingestellte Modellpfade';

export const TransformersJsManager__queued = (): string => "Ausstehend";

export const TransformersJsManager__recalculated_after_download_restart = (): string => "Fortschritt nach Neustart eines Datei-Downloads neu berechnet.";

export const TransformersJsManager__recalculated_after_size_update = (): string => "Fortschritt nach Änderung der Dateigrößen neu berechnet.";

export const TransformersJsManager__recalculating_download_time = (): string => "Verbleibende Downloadzeit wird neu berechnet…";

export const TransformersJsManager__received_and_reused_bytes = ({ received, reused }: { received: string; reused: string }): string => `Empfangen: ${received}; Wiederverwendete Downloads: ${reused}`;

export const TransformersJsManager__refresh = (): string => 'Aktualisieren';

export const TransformersJsManager__resolving_revision = (): string => "Revision wird ermittelt";

export const TransformersJsManager__restart = (): string => 'Neu starten';

export const TransformersJsManager__restart_ai_engine = (): string => 'KI-Engine neu starten';

export const TransformersJsManager__resume = (): string => 'Fortsetzen';

export const TransformersJsManager__retrying_with_another_candidate = (): string => "Erneuter Versuch mit einem anderen Kandidaten";

export const TransformersJsManager__reusing_downloaded_file = (): string => "Heruntergeladene Datei wiederverwenden";

export const TransformersJsManager__saving = (): string => "Wird gespeichert";

export const TransformersJsManager__saving_and_checks_not_included = (): string => "Die Zeit zum Speichern und Prüfen der Modellnutzbarkeit ist nicht enthalten.";

export const TransformersJsManager__select_a_folder_containing_onnx_model_files_to_import_it_into_the_browsers_storage = (): string => `Wähle einen Ordner mit ONNX-Modelldateien aus, um ihn in den Browserspeicher zu importieren.`;

export const TransformersJsManager__select_model_folder = (): string => 'Modellordner auswählen';

export const TransformersJsManager__successfully_downloaded_model = ({ modelId }: { modelId: string }): string => `Erfolgreich heruntergeladen: ${modelId}`;

export const TransformersJsManager__successfully_imported_model = ({ modelId }: { modelId: string }): string => `Modell erfolgreich importiert: ${modelId}`;

export const TransformersJsManager__this_will_terminate_the_current_background_worker_and_start_a_fresh_one_use_this_if_the_engine_becomes_unresponsive_or_shows_fatal_errors = (): string => 'Dadurch wird der aktuelle Hintergrund-Worker beendet und ein neuer gestartet. Verwende dies, wenn die Engine nicht mehr reagiert oder schwerwiegende Fehler anzeigt.';

export const TransformersJsManager__total_size_unknown = (): string => "Gesamtgröße unbekannt";

export const TransformersJsManager__transferring = (): string => "Download läuft";

export const TransformersJsManager__unknown = (): string => 'Unbekannt';

export const TransformersJsManager__unload_model_and_release_resources = (): string => 'Modell entladen und Ressourcen freigeben';

export const TransformersJsManager__use_custom_id = ({ modelId }: { modelId: string }): string => `Benutzerdefinierte ID verwenden: „${modelId}“`;

export const TransformersJsManager__which_is_required_for_storing_model_files_this_often_happens_in_private_browsing_modes_or_insecure_contexts = (): string => '; diese Funktion ist zum Speichern von Modelldateien erforderlich. Dies tritt häufig im privaten Browsermodus oder in unsicheren Kontexten auf.';

export const TransformersJsManager__writing_model_files_to_browser_local_storage_opfs = (): string => 'Modelldateien werden in den lokalen Browserspeicher (OPFS) geschrieben...';

export const TransformersJsUpsell__add_manage_models = (): string => 'Modelle hinzufügen / verwalten';

export const TransformersJsUpsell__local_browser_models = (): string => 'Lokale Browsermodelle';

export const TransformersJsUpsell__need_more_models_you_can_download_and_manage_local_llms_to_run_directly_in_your_browser = (): string => 'Brauchst du weitere Modelle? Du kannst lokale LLMs herunterladen und verwalten, um sie direkt im Browser auszuführen.';

export const UnselectedChatPane__select_or_create_a_chat_to_start = (): string => 'Wähle oder erstelle einen Chat, um zu beginnen';

export const VolumeCopyProgress__copy_paused_name = ({ name }: { name: string }): string => `Kopieren pausiert: „${name}“`;

export const VolumeCopyProgress__copying_name_to_browser = ({ name }: { name: string }): string => `„${name}“ wird in den Browserspeicher kopiert`;

export const VolumeCopyProgress__could_not_copy_name = ({ name }: { name: string }): string => `„${name}“ konnte nicht kopiert werden`;

export const VolumeCopyProgress__current_file_finishes_before_pausing = (): string => "Die aktuell kopierte Datei wird vor dem Pausieren fertiggestellt.";

export const VolumeCopyProgress__pause = (): string => "Pausieren";

export const VolumeCopyProgress__resume = (): string => "Fortsetzen";

export const VolumeCopyProgress__retry = (): string => "Erneut versuchen";

export const VolumeCopyProgress__use_now_copy_is_not_finished = (): string => "Sie können diesen Ordner bereits verwenden. Das Kopieren in den Browserspeicher ist noch nicht abgeschlossen.";

export const WelcomeScreen__all_conversations_are_stored_locally = (): string => 'Alle Unterhaltungen werden lokal gespeichert.';

export const WelcomeScreen__brainstorm = (): string => 'Brainstorming';

export const WelcomeScreen__code_help = (): string => 'Codehilfe';

export const WelcomeScreen__conversations_are_stored_in_memory = (): string => 'Unterhaltungen werden im Arbeitsspeicher gespeichert.';

export const WelcomeScreen__data_is_cleared_on_reload = (): string => 'Beim Neuladen werden die Daten gelöscht.';

export const WelcomeScreen__explain_vue_composition_api = (): string => 'Erkläre anhand eines kleinen Beispiels, wie die Vue 3 Composition API mit TypeScript verwendet wird.';

export const WelcomeScreen__home_automation_project_ideas = (): string => 'Nenne mir 5 kreative Ideen für ein Wochenendprojekt rund um Heimautomatisierung.';

export const WelcomeScreen__summarize = (): string => 'Zusammenfassen';

export const WelcomeScreen__summarize_local_lm_architectures = (): string => 'Fasse die wichtigsten Unterschiede zwischen verschiedenen lokalen LM-Architekturen zusammen.';

export const WelcomeScreen__write_a_story = (): string => 'Geschichte schreiben';

export const WelcomeScreen__write_a_time_travel_detective_story = (): string => 'Schreibe eine Kurzgeschichte über einen zeitreisenden Detektiv in einer Cyberpunk-Stadt.';

export const WelcomeScreen__your_data_stays_on_your_device = (): string => 'Deine Daten bleiben auf deinem Gerät.';

export const WeshToolSettings__shell = (): string => 'Shell';

export const WeshToolSettings__shell_in_browser = (): string => 'Shell im Browser';

export const WeshToolSettings__shell_settings = (): string => 'Shell-Einstellungen';

export const advancedTextEditor__aa = (): string => 'Aa';

export const advancedTextEditor__cancel_esc = (): string => 'Abbrechen (Esc)';

export const advancedTextEditor__chars = (): string => 'Zeichen';

export const advancedTextEditor__clear_all = (): string => 'Alles löschen';

export const advancedTextEditor__close_editor_esc = (): string => 'Editor schließen (Esc)';

export const advancedTextEditor__confirm_enter = (): string => 'Bestätigen (Enter)';

export const advancedTextEditor__copy_all = (): string => 'Alles kopieren';

export const advancedTextEditor__enter = (): string => 'Enter';

export const advancedTextEditor__enter_to_find_next = (): string => 'Enter für nächsten Treffer';

export const advancedTextEditor__esc = (): string => 'Esc';

export const advancedTextEditor__find_and_replace_with_shortcut = ({ shortcut }: { shortcut: string }): string => `Suchen und Ersetzen (${shortcut})`;

export const advancedTextEditor__instance_count = ({ count }: { count: number }): string => `${count} Vorkommen`;

export const advancedTextEditor__lines = (): string => 'Zeilen';

export const advancedTextEditor__match_case = (): string => 'Groß-/Kleinschreibung beachten';

export const advancedTextEditor__multi_edit_mode = (): string => 'Mehrfachbearbeitungsmodus';

export const advancedTextEditor__multi_edit_occurrence_with_shortcut = ({ shortcut }: { shortcut: string }): string => `Vorkommen mehrfach bearbeiten (${shortcut})`;

export const advancedTextEditor__redo_with_shortcut = ({ shortcut }: { shortcut: string }): string => `Wiederholen (${shortcut})`;

export const advancedTextEditor__renaming_text = ({ text }: { text: string }): string => `Umbenennen: „${text}“`;

export const advancedTextEditor__replace = (): string => 'Ersetzen';

export const advancedTextEditor__replace_all = (): string => 'Alle ersetzen';

export const advancedTextEditor__replace_with = (): string => 'Ersetzen durch...';

export const advancedTextEditor__search = (): string => 'Suchen...';

export const advancedTextEditor__selection = (): string => 'Auswahl:';

export const advancedTextEditor__steps = (): string => 'Schritte';

export const advancedTextEditor__switch_to_advanced_editor = (): string => 'Zum erweiterten Editor wechseln';

export const advancedTextEditor__switch_to_normal_textarea = (): string => 'Zum normalen Textfeld wechseln';

export const advancedTextEditor__to_apply = (): string => 'zum Anwenden,';

export const advancedTextEditor__to_cancel = (): string => 'zum Abbrechen.';

export const advancedTextEditor__toggle_stats = (): string => 'Statistiken umschalten';

export const advancedTextEditor__toggle_word_wrap = (): string => 'Zeilenumbruch umschalten';

export const advancedTextEditor__type_to_rename_all = (): string => 'Tippen, um alle umzubenennen.';

export const advancedTextEditor__type_to_replace_all = (): string => 'Tippen, um alle zu ersetzen...';

export const advancedTextEditor__undo_with_shortcut = ({ shortcut }: { shortcut: string }): string => `Rückgängig (${shortcut})`;

export const advancedTextEditor__updating = (): string => 'Wird aktualisiert...';

export const advancedTextEditor__use_regex = (): string => 'Regex verwenden';

export const advancedTextEditor__words = (): string => 'Wörter';

export const audioGeneration__add_reference_files = (): string => "Add audio files";

export const audioGeneration__advanced_model_selection = (): string => "Erweiterte Modellauswahl";

export const audioGeneration__advanced_settings = (): string => "Generation settings";

export const audioGeneration__all_models_help = (): string => "Für fehlende, unbekannte oder nicht lesbare Metadaten. Nicht erkannte Modelle bleiben auswählbar; bei der Erzeugung werden sie weiterhin geprüft und können als nicht unterstützt gemeldet werden.";

export const audioGeneration__audio_generation = (): string => "Audio generation";

export const audioGeneration__audio_model = (): string => "Audio model";

export const audioGeneration__audio_processor = (): string => "Audio companion processor";

export const audioGeneration__automatic_profile = (): string => "Automatisch";

export const audioGeneration__backbone_temperature = (): string => "Backbone temperature";

export const audioGeneration__backbone_top_k = (): string => "Backbone top K";

export const audioGeneration__backbone_top_p = (): string => "Backbone top P";

export const audioGeneration__cancel_and_discard = (): string => "Cancel and discard";

export const audioGeneration__capture_preview = (): string => "Get audio so far";

export const audioGeneration__captured_steps = (): string => "Completed steps in this audio";

export const audioGeneration__check_parameters = (): string => "Check the model, text, reference file and numeric limits.";

export const audioGeneration__checking_local_model_metadata = (): string => "Lokale Modellmetadaten werden geprüft…";

export const audioGeneration__choose_model = (): string => "Choose an imported model";

export const audioGeneration__clear_reference = (): string => "Clear reference";

export const audioGeneration__context_full = (): string => "The prompt needs more context. Shorten the text/reference or increase the context size.";

export const audioGeneration__context_help = (): string => "Hier wird die gewünschte Kontextgröße angegeben. Sie wird auf den Trainingskontext des Modells begrenzt und kann bei Speichermangel kleiner ausfallen. Ein größerer Kontext benötigt mehr Speicher und beschleunigt die Erzeugung nicht. Die Audio-Schrittgrenze ist eine separate Einstellung.";

export const audioGeneration__context_tokens = (): string => "Context tokens";

export const audioGeneration__copy_failed_select_text = (): string => "Automatisches Kopieren nicht möglich. Den Text auswählen und manuell kopieren.";
