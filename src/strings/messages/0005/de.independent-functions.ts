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

export const DeveloperOpenStateLinks__choose_data_to_omit = (): string => 'Wähle aus, welche Daten aus der generierten URL weggelassen werden sollen.';

export const DeveloperOpenStateLinks__copied_url_for_host = ({ host }: { host: string }): string => (
  `URL für ${host} kopiert`
);

export const DeveloperOpenStateLinks__copy_url_for_host = ({ host }: { host: string }): string => (
  `URL für ${host} kopieren`
);

export const DeveloperOpenStateLinks__curated = (): string => 'Kuratiert';

export const DeveloperOpenStateLinks__develop_branch = (): string => 'develop-Branch';

export const DeveloperOpenStateLinks__exclude_attachments = (): string => 'Anhänge ausschließen';

export const DeveloperOpenStateLinks__exclude_chat_history = (): string => 'Chatverlauf ausschließen';

export const DeveloperOpenStateLinks__exclude_chats = (): string => 'Chats ausschließen';

export const DeveloperOpenStateLinks__excluded_data = (): string => 'Ausgeschlossene Daten';

export const DeveloperOpenStateLinks__failed_to_copy_state_url = ({ errorMessage }: { errorMessage: string }): string => (
  `URL des aktuellen Zustands konnte nicht kopiert werden: ${errorMessage}`
);

export const DeveloperOpenStateLinks__failed_to_open_state_url = ({ errorMessage }: { errorMessage: string }): string => (
  `URL des aktuellen Zustands konnte nicht geöffnet werden: ${errorMessage}`
);

export const DeveloperOpenStateLinks__local_only = (): string => 'Nur lokal';

export const DeveloperOpenStateLinks__open_current_state = (): string => 'Aktuellen Zustand öffnen';

export const DeveloperOpenStateLinks__open_host = ({ host }: { host: string }): string => (
  `${host} öffnen`
);

export const DeveloperOpenStateLinks__open_state_description = (): string => 'Öffne diesen Speicherzustand in einer anderen Bereitstellung mit demselben URL-Importformat wie bei „Über URL teilen“.';

export const DeveloperOpenStateLinks__production = (): string => 'Produktion';

export const DeveloperOpenStateLinks__standard = (): string => 'Standard';

export const DeveloperOpenStateLinks__state_contents = (): string => 'Zustandsinhalt';

export const DeveloperTab__clear_all = (): string => 'Alles löschen';

export const DeveloperTab__clear_all_cache_storage = (): string => 'Gesamten Cache Storage leeren';

export const DeveloperTab__clear_cache_storage_warning = (): string => 'Möchtest du wirklich alle Einträge in der Cache Storage API des Browsers löschen? Dadurch lädt die Anwendung beim nächsten Neuladen alle Ressourcen erneut herunter.';

export const DeveloperTab__confirm_data_reset = (): string => 'Zurücksetzen der Daten bestätigen';

export const DeveloperTab__could_not_save_offline_files = (): string => "Offline-Dateien konnten nicht gespeichert werden. Aktualisieren Sie die App oder versuchen Sie es erneut, wenn Sie online sind.";

export const DeveloperTab__create_long_sample_chat = (): string => 'Langen Beispielchat erstellen';

export const DeveloperTab__create_sample_chat = (): string => 'Beispielchat erstellen';

export const DeveloperTab__danger_zone = (): string => 'Gefahrenbereich';

export const DeveloperTab__debug_and_testing = (): string => 'Debugging & Tests';

export const DeveloperTab__deletes_cache_storage_entries = (): string => 'Löscht alle Einträge in der Cache Storage API des Browsers';

export const DeveloperTab__developer_tools = (): string => 'Entwicklertools';

export const DeveloperTab__execute_reset = (): string => 'Zurücksetzen ausführen';

export const DeveloperTab__experimental_features = (): string => 'Experimentelle Funktionen';

export const DeveloperTab__offline_files_saved = (): string => "Offline-Dateien gespeichert";

export const DeveloperTab__perform_window_reload = (): string => 'Einfaches Neuladen des Fensters durchführen';

export const DeveloperTab__reload_application = (): string => 'Anwendung neu laden';

export const DeveloperTab__reset = (): string => 'Zurücksetzen';

export const DeveloperTab__reset_all_app_data_warning = (): string => 'Möchtest du wirklich alle Anwendungsdaten zurücksetzen? Dadurch werden alle Chats, Chatgruppen und Einstellungen am aktuellen Speicherort gelöscht.';

export const DeveloperTab__reset_all_application_data = (): string => 'Alle Anwendungsdaten zurücksetzen';

export const DeveloperTab__reset_data_provider_warning = ({ storageType }: { storageType: string }): string => (
  `Diese Aktion kann nicht rückgängig gemacht werden. Sie löscht dauerhaft den gesamten Chatverlauf, alle Chatgruppen und Einstellungen, die im Anbieter ${storageType} gespeichert sind.`
);

export const DeveloperTab__sample_conversations_description = (): string => 'Fügt Beispielunterhaltungen für Rendering-Prüfungen und Navigationstests in langen Threads hinzu.';

export const DeveloperTab__save_remaining_app_files_for_offline_use = (): string => "Übrige App-Dateien für die Offline-Nutzung speichern";

export const DeveloperTab__saving_offline_files = (): string => "Offline-Dateien werden gespeichert…";

export const DeveloperTab__simulate_pwa_update = (): string => 'PWA-Update simulieren';

export const DeveloperTab__toggle_update_notification = (): string => 'Update-Benachrichtigung zum Testen umschalten';

export const DeveloperToolsPanel__audio_response_investigation = (): string => "Untersuchung von Audioantworten";

export const DeveloperToolsPanel__check_the_standalone_runtime = (): string => "Die Funktionsweise der Standalone-Version prüfen.";

export const DeveloperToolsPanel__check_transformers_model_compatibility = (): string => "Die Modellkompatibilität untersuchen, ohne vollständige Modelle herunterzuladen.";

export const DeveloperToolsPanel__compare_audio_responses = (): string => "Aus derselben Audioaufnahme erzeugte Antworten vergleichen.";

export const DeveloperToolsPanel__developer_settings = (): string => "Entwicklereinstellungen";

export const DeveloperToolsPanel__hosted_version_only = (): string => "Nur in der gehosteten Version verfügbar.";

export const DeveloperToolsPanel__image_generation_investigation = (): string => "Untersuchung der Bilderzeugung";

export const DeveloperToolsPanel__investigations = (): string => "Untersuchungen";

export const DeveloperToolsPanel__llama_cpp_inference_diagnostics = (): string => "llama.cpp-Inferenzdiagnose";

export const DeveloperToolsPanel__measure_audio_transcription = (): string => "Erkennungsergebnisse und Verarbeitungszeiten von Audiodateien oder Aufnahmen prüfen.";

export const DeveloperToolsPanel__measure_image_generation = (): string => "Erzeugungsgeschwindigkeit und Ausführung untersuchen.";

export const DeveloperToolsPanel__measure_saved_lm_models = (): string => "Leistung und Ausführung gespeicherter Modelle untersuchen.";

export const DeveloperToolsPanel__open_advanced_settings = (): string => "Erweiterte Einstellungen und Entwicklerfunktionen öffnen.";

export const DeveloperToolsPanel__settings = (): string => "Einstellungen";

export const DeveloperToolsPanel__standalone_verification = (): string => "Prüfung der Standalone-Version";

export const DeveloperToolsPanel__standalone_version_only = (): string => "Nur in der Standalone-Version verfügbar.";

export const DeveloperToolsPanel__transcription_investigation = (): string => "Untersuchung der Transkription";

export const DeveloperToolsPanel__transformers_model_support_investigation = (): string => "Untersuchung der Modellunterstützung in Transformers.js";

export const DevelopmentMetaCspRecovery__clear_saved_meta_csp_setting = (): string => 'Clear saved setting';

export const DevelopmentMetaCspRecovery__clearing_saved_meta_csp = (): string => 'Clearing…';

export const DevelopmentMetaCspRecovery__close_notice = (): string => 'Hinweis schließen';

export const DevelopmentMetaCspRecovery__could_not_clear_saved_setting = (): string => 'The saved setting could not be cleared. Try again.';

export const DevelopmentMetaCspRecovery__development_meta_csp = (): string => 'Development CSP';

export const DevelopmentMetaCspRecovery__development_only_never_for_security = (): string => 'Not for security use';

export const DevelopmentMetaCspRecovery__setting_cleared_current_meta_remains = (): string => 'Setting cleared; meta on this page remains active.';

export const DevelopmentMetaCspRecovery__storage_changed_try_again = (): string => 'The storage changed. Try again.';

export const EditorV4__close_find = (): string => 'Suche schließen';

export const EditorV4__document_counts = ({ lines, characters, words }: { lines: number, characters: number, words: number }): string => (
  `Zeilen ${lines} · Zeichen ${characters} · Wörter ${words}`
);

export const EditorV4__document_statistics = (): string => 'Dokumentstatistik';

export const EditorV4__editor_options = (): string => 'Editoroptionen';

export const EditorV4__emacs_key_bindings = (): string => 'Emacs-Tastenbelegung';

export const EditorV4__find_in_document = (): string => 'Im Dokument suchen';

export const EditorV4__find_match_position = ({ index, count }: { index: number, count: number }): string => (
  `${index} von ${count}`
);

export const EditorV4__find_next = (): string => 'Nächster Treffer';

export const EditorV4__find_previous = (): string => 'Vorheriger Treffer';

export const EditorV4__invalid_regular_expression = (): string => 'Ungültiger regulärer Ausdruck';

export const EditorV4__line_and_column = ({ line, column }: { line: number, column: number }): string => (
  `Zeile ${line}, Spalte ${column}`
);

export const EditorV4__line_numbers = (): string => 'Zeilennummern';

export const EditorV4__match_case = (): string => 'Groß- und Kleinschreibung beachten';

export const EditorV4__redo = (): string => 'Wiederholen';

export const EditorV4__replace_all = (): string => 'Alle ersetzen';

export const EditorV4__replace_current = (): string => 'Aktuellen Treffer ersetzen';

export const EditorV4__replace_with = (): string => 'Ersetzen durch';

export const EditorV4__replacement_too_large = (): string => 'Zu viele Zeichen für einen Ersetzungsvorgang';

export const EditorV4__search_timed_out = (): string => 'Zeitlimit für die Suche überschritten';

export const EditorV4__search_unavailable = (): string => 'Suche nicht verfügbar';

export const EditorV4__select_all_occurrences = (): string => 'Alle Treffer auswählen';

export const EditorV4__select_next_occurrence = (): string => 'Nächsten Treffer zur Auswahl hinzufügen';

export const EditorV4__selected_characters = ({ count }: { count: number }): string => (
  `${count} ausgewählt`
);

export const EditorV4__text_editor = (): string => 'Texteditor';

export const EditorV4__toggle_replace_field = (): string => 'Ersetzungsfeld ein- oder ausblenden';

export const EditorV4__undo = (): string => 'Rückgängig';

export const EditorV4__use_regular_expression = (): string => 'Regulären Ausdruck verwenden';

export const EditorV4__word_wrap = (): string => 'Zeilenumbruch';

export const EndpointPresetButtons__connection_presets = (): string => 'Verbindungsvorlagen';

export const EngineResourcesPanel__about_memory_sampling = (): string => 'Zur Speichermessung';

export const EngineResourcesPanel__by_engine = (): string => 'Nach Engine';

export const EngineResourcesPanel__compute_buffers = (): string => 'Berechnungspuffer';

export const EngineResourcesPanel__could_not_release_engine = (): string => "Die Engine-Ressourcen konnten nicht freigegeben werden.";

export const EngineResourcesPanel__could_not_release_model = (): string => 'Dieses Modell konnte nicht freigegeben werden.';

export const EngineResourcesPanel__could_not_stop_engine_yet = (): string => "Die Engine konnte noch nicht gestoppt werden. Versuchen Sie es erneut.";

export const EngineResourcesPanel__dedicated_worker = (): string => "Dedizierter Worker";

export const EngineResourcesPanel__engine_wide_webgpu_buffers = (): string => 'Gemeinsame WebGPU-Puffer der Engine';

export const EngineResourcesPanel__image_model = (): string => 'Bildgenerierungsmodell';

export const EngineResourcesPanel__inference_running = (): string => "Inferenz läuft";

export const EngineResourcesPanel__inference_state = (): string => 'Inferenzzustand';

export const EngineResourcesPanel__kv_cache = (): string => 'KV-Cache';

export const EngineResourcesPanel__kv_cache_within_state = (): string => 'KV-Cache im Inferenzzustand';

export const EngineResourcesPanel__loaded_models = ({ count }: { count: number }): string => `Geladene Modelle: ${count}`;

export const EngineResourcesPanel__loading_model = (): string => 'Wird geladen';

export const EngineResourcesPanel__memory_data_unavailable = (): string => 'Keine Speicherwerte verfügbar';

export const EngineResourcesPanel__memory_details = (): string => 'Speicherdetails';

export const EngineResourcesPanel__memory_not_measured = (): string => 'Nicht gemessen';

export const EngineResourcesPanel__memory_sample_note = (): string => "Hier sehen Sie die Ressourcen dieses Tabs. Speicherwerte werden nur im Leerlauf erfasst. Die Gerätepuffer der Bildmodellverwaltung zeigen den letzten manuell gemessenen Wert für dasselbe Modell.";

export const EngineResourcesPanel__model_list_unavailable = (): string => 'Modellliste nicht verfügbar';

export const EngineResourcesPanel__model_manager_device_buffers = (): string => 'Gerätepuffer der Modellverwaltung';

export const EngineResourcesPanel__model_projector = (): string => 'Modellprojektor';

export const EngineResourcesPanel__model_webgpu_buffers = (): string => 'WebGPU-Puffer der Modelle';

export const EngineResourcesPanel__model_weights = (): string => 'Modellgewichte';

export const EngineResourcesPanel__no_loaded_models = (): string => 'Keine Modelle geladen';

export const EngineResourcesPanel__nothing_loaded = (): string => "Nichts geladen";

export const EngineResourcesPanel__other_loaded_models = ({ count }: { count: number }): string => `Weitere geladene Modelle: ${count}`;

export const EngineResourcesPanel__partial_memory_capacity = ({ capacity }: { capacity: string }): string => `${capacity} (teilweise erfasst)`;

export const EngineResourcesPanel__processing = (): string => "In Bearbeitung";

export const EngineResourcesPanel__refresh_information = (): string => 'Informationen aktualisieren';

export const EngineResourcesPanel__release = (): string => "Freigeben";

export const EngineResourcesPanel__release_all = (): string => "Alles freigeben";

export const EngineResourcesPanel__releasing = (): string => "Wird freigegeben…";

export const EngineResourcesPanel__resources_loaded = (): string => "Ressourcen geladen";

export const EngineResourcesPanel__shared_and_dedicated_workers = (): string => "Geteilte und dedizierte Worker";

export const EngineResourcesPanel__shared_worker = (): string => "Geteilter Worker";

export const EngineResourcesPanel__speech_recognition_model = (): string => 'Spracherkennungsmodell';

export const EngineResourcesPanel__stop_and_release = (): string => "Stoppen und freigeben";

export const EngineResourcesPanel__stop_and_release_all = (): string => "Stoppen und alles freigeben";

export const EngineResourcesPanel__stop_inference_and_release = (): string => "Inferenz stoppen und freigeben";

export const EngineResourcesPanel__stop_inference_and_release_all = (): string => "Inferenz stoppen und alles freigeben";

export const EngineResourcesPanel__unavailable = (): string => "Nicht verfügbar";

export const EngineResourcesPanel__voice_conversation_model = (): string => 'Sprachdialogmodell';

export const EngineResourcesPanel__wasm_bar_scale = ({ capacity }: { capacity: string }): string => `Wasm-Skala: 0–${capacity}`;

export const EngineResourcesPanel__wasm_linear_memory = (): string => "Linearer Wasm-Speicher";

export const EngineResourcesPanel__webgpu_buffer_capacity_note = (): string => 'Die WebGPU-Werte geben die erfassten Puffergrößen an. Die Menge des freigegebenen physischen Speichers kann abweichen.';

export const EngineResourcesPanel__webgpu_buffers_to_release = ({ capacity }: { capacity: string }): string => `Freigebbare WebGPU-Puffer · ${capacity}`;

export const EngineResourcesPanel__webgpu_measurement_unsupported = (): string => 'WebGPU-Messung nicht unterstützt';

export const EngineResourcesPanel__webgpu_not_in_use = (): string => 'WebGPU nicht in Verwendung';

export const ExperimentalFeatureRow__details = (): string => 'Details';

export const ExperimentalFeatureRow__details_for = ({ title }: { title: string }): string => `Details zu ${title}`;

export const ExperimentalFeatureRow__disabled = (): string => 'Deaktiviert';

export const ExperimentalFeatureRow__enabled = (): string => 'Aktiviert';

export const FeatureFlagsSettings__cancel = (): string => 'Abbrechen';

export const FeatureFlagsSettings__disable_fake_lm = (): string => 'Fake-LM-Debugmodus deaktivieren';

export const FeatureFlagsSettings__disable_folders = (): string => 'Ordner deaktivieren';

export const FeatureFlagsSettings__disable_move_chat_on_send = (): string => '„Chat nach dem Senden verschieben“ deaktivieren';

export const FeatureFlagsSettings__disable_shell = (): string => 'Shell im Browser deaktivieren';

export const FeatureFlagsSettings__disable_tool_config_persistence = (): string => 'Dauerhafte Tool-Konfiguration deaktivieren';

export const FeatureFlagsSettings__enable = (): string => 'Aktivieren';

export const FeatureFlagsSettings__enable_experimental_feature = (): string => 'Experimentelle Funktion aktivieren?';

export const FeatureFlagsSettings__enable_fake_lm = (): string => 'Fake-LM-Debugmodus aktivieren';

export const FeatureFlagsSettings__enable_folders = (): string => 'Ordner aktivieren';

export const FeatureFlagsSettings__enable_move_chat_on_send = (): string => '„Chat nach dem Senden verschieben“ aktivieren';

export const FeatureFlagsSettings__enable_shell = (): string => 'Shell im Browser aktivieren';

export const FeatureFlagsSettings__enable_tool_config_persistence = (): string => 'Dauerhafte Tool-Konfiguration aktivieren';

export const FeatureFlagsSettings__experimental_feature_warning = (): string => 'Diese Funktion ist experimentell. Zukünftige Updates können inkompatible Änderungen enthalten oder die Kompatibilität mit den durch dieses Flag eingeführten Daten und Verhaltensweisen entfernen.';

export const FeatureFlagsSettings__fake_lm_debug_mode = (): string => 'Fake-LM-Debugmodus';

export const FeatureFlagsSettings__features_may_change = (): string => 'Experimentelle Funktionen können sich in zukünftigen Versionen ändern oder entfernt werden. Prüfe die Details vor der Aktivierung.';

export const FeatureFlagsSettings__folders = (): string => 'Ordner';

export const FeatureFlagsSettings__folders_disabled_details = (): string => 'Für dieses Browserprofil deaktiviert. Aktiviere die Funktion, um den Tab „Ordner“ wiederherzustellen und erneut auf gespeicherte Ordner zuzugreifen.';

export const FeatureFlagsSettings__folders_enabled_details = (): string => 'Für dieses Browserprofil standardmäßig aktiviert. Deaktiviere die Funktion, um den Tab „Ordner“ auszublenden, ohne gespeicherte Ordnerdaten zu ändern.';

export const FeatureFlagsSettings__generation_speed = (): string => "Generierungsgeschwindigkeit";

export const FeatureFlagsSettings__hosted_build_only = (): string => 'Nur im gehosteten Build. Standalone-Builds enthalten kein Fake LM.';

export const FeatureFlagsSettings__move_chat_disabled_details = (): string => 'Standardmäßig deaktiviert. Aktiviere die Funktion, wenn aktive Chats in langen Chatlisten schwer zu finden sind.';

export const FeatureFlagsSettings__move_chat_enabled_details = (): string => 'Nach dem Senden einer Nachricht wird der Chat an den Anfang seiner Gruppe verschoben. Chats auf oberster Ebene werden direkt unter die Chatgruppen verschoben.';
