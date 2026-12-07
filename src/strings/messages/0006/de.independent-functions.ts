export const FeatureFlagsSettings__move_chat_on_send = (): string => 'Chat nach dem Senden verschieben';

export const FeatureFlagsSettings__moves_active_chat_after_send = (): string => 'Verschiebt den aktiven Chat nach dem Senden einer Nachricht.';

export const FeatureFlagsSettings__saves_tool_settings = (): string => 'Speichert globale, Chatgruppen- und Chat-Tool-Einstellungen.';

export const FeatureFlagsSettings__shell_disabled_details = (): string => 'Für dieses Browserprofil deaktiviert. Aktiviere die Funktion, um „Shell im Browser“ im Chat-Tool-Menü wiederherzustellen.';

export const FeatureFlagsSettings__shell_enabled_details = (): string => 'Für dieses Browserprofil standardmäßig aktiviert. Deaktiviere die Funktion, um „Shell im Browser“ aus dem Chat-Tool-Menü auszublenden.';

export const FeatureFlagsSettings__shell_in_browser = (): string => 'Shell im Browser';

export const FeatureFlagsSettings__shows_folders_tab = (): string => 'Zeigt den Tab „Ordner“ in den Einstellungen an.';

export const FeatureFlagsSettings__shows_generation_speed_in_chat = (): string => "Zeigt die Generierungsgeschwindigkeit neben Chatnachrichten an.";

export const FeatureFlagsSettings__shows_shell_in_chat_tools = (): string => 'Zeigt „Shell im Browser“ im Chat-Tool-Menü an.';

export const FeatureFlagsSettings__tool_config_persistence = (): string => 'Dauerhafte Tool-Konfiguration';

export const FeatureFlagsSettings__tool_persistence_disabled_details = (): string => 'Gespeicherte Einstellungen bleiben aktiv. Globale und Chatgruppen-Einstellungen sind schreibgeschützt, neue Chat-Änderungen gelten nur für die aktuelle Browsersitzung.';

export const FeatureFlagsSettings__tool_persistence_enabled_details = (): string => 'Globale, Chatgruppen- und Chat-Überschreibungen werden dauerhaft gespeichert. Deaktiviere dies, damit neue Chat-Änderungen nur zur Laufzeit gelten, während gespeicherte Einstellungen aktiv bleiben.';

export const FeatureFlagsSettings__use_fake_lm_endpoint = ({ endpointUrl }: { endpointUrl: string }): string => (
  `${endpointUrl} als OpenAI-kompatiblen oder Ollama-Endpunkt verwenden.`
);

export const FeatureFlagsSettings__uses_bundled_fake_lm = (): string => 'Verwendet das mitgelieferte Fake LM für Endpunkttests.';

export const FeatureFlagsSettings__view_token_counts_and_measurement_intervals = (): string => "Zeigt auch Ausgabe-Token und Messintervalle an. Die Messwerte bleiben bis zum Neuladen sichtbar.";

export const FileExplorerBinaryPreview__byte_offset = (): string => "Byte-Offset";

export const FileExplorerBinaryPreview__byte_range = ({ start, end }: { start: number, end: number }): string => `Bytes ${start.toLocaleString("de")}–${end.toLocaleString("de")}`;

export const FileExplorerBinaryPreview__file_changed = (): string => "Die Datei wurde geändert. Öffnen Sie sie erneut, um weitere Bytes zu lesen.";

export const FileExplorerBinaryPreview__first_bytes = ({ count }: { count: number }): string => `Die ersten ${count.toLocaleString('de')} Bytes werden angezeigt`;

export const FileExplorerBinaryPreview__go_to_offset = (): string => "Springen";

export const FileExplorerBinaryPreview__show_as_text = (): string => 'Als Text anzeigen';

export const FileExplorerBinaryPreview__show_more = (): string => "Mehr anzeigen";

export const FileExplorerDelimitedView__could_not_display_as_a_table = (): string => 'Die Datei konnte nicht als Tabelle angezeigt werden.';

export const FileExplorerDelimitedView__no_complete_rows_to_display = (): string => 'Es gibt keine vollständigen Zeilen zum Anzeigen.';

export const FileExplorerDelimitedView__row_column = ({ row, column }: { row: number; column: number }): string => `Zeile ${row}, Spalte ${column}`;

export const FileExplorerDelimitedView__save_table_changes = (): string => 'Tabellenänderungen speichern';

export const FileExplorerDelimitedView__show_more_rows = (): string => 'Weitere Zeilen anzeigen';

export const FileExplorerDelimitedView__showing_part_of_the_file = (): string => 'Ein Teil der Datei wird angezeigt.';

export const FileExplorerFileContent__save_as_utf8 = (): string => 'Eine UTF-8-Kopie speichern, um die Originaldatei zu erhalten.';

export const FileExplorerFileContent__use_one_of_these_file_extensions = ({ extensions }: { extensions: string }): string => (
  `Verwende eine der Dateiendungen ${extensions}.`
);

export const FileExplorerFileView__resize_tree = (): string => 'Breite des Ordnerbaums ändern';

export const FileExplorerImageView__could_not_load_image = (): string => 'Das Bild konnte nicht geladen werden.';

export const FileExplorerImageView__edit_image = (): string => 'Bild bearbeiten';

export const FileExplorerImageView__fit_image = (): string => 'Bild einpassen';

export const FileExplorerImageView__zoom_in = (): string => 'Vergrößern';

export const FileExplorerImageView__zoom_out = (): string => 'Verkleinern';

export const FileExplorerModelView__architecture = (): string => 'Architektur';

export const FileExplorerModelView__copied = (): string => 'Kopiert';

export const FileExplorerModelView__copy_value = (): string => 'Wert kopieren';

export const FileExplorerModelView__edit_value = (): string => 'Wert bearbeiten';

export const FileExplorerModelView__failed_to_copy_value = (): string => 'Der Wert konnte nicht kopiert werden';

export const FileExplorerModelView__failed_to_prepare_metadata_changes = (): string => 'Die Änderungen der Metadaten konnten nicht vorbereitet werden';

export const FileExplorerModelView__failed_to_read_metadata_value = (): string => 'Metadatenwert konnte nicht gelesen werden';

export const FileExplorerModelView__failed_to_read_model = (): string => 'Modelldetails konnten nicht gelesen werden';

export const FileExplorerModelView__file_offset = (): string => 'Dateiposition';

export const FileExplorerModelView__gguf_version = (): string => 'GGUF-Version';

export const FileExplorerModelView__metadata = (): string => 'Metadaten';

export const FileExplorerModelView__next_page = (): string => 'Nächste Seite';

export const FileExplorerModelView__original_shape = (): string => 'Ursprüngliche Form';

export const FileExplorerModelView__original_value = (): string => 'Ursprünglicher Wert';

export const FileExplorerModelView__overview = (): string => 'Übersicht';

export const FileExplorerModelView__previous_page = (): string => 'Vorherige Seite';

export const FileExplorerModelView__review_and_save = (): string => 'Prüfen und speichern';

export const FileExplorerModelView__shard = (): string => 'Fragment';

export const FileExplorerModelView__tensor_shape = (): string => 'Form';

export const FileExplorerModelView__tensors = (): string => 'Tensoren';

export const FileExplorerModelView__tokenizer = (): string => 'Tokenizer';

export const FileExplorerModelView__value = (): string => 'Wert';

export const FileExplorerModelView__value_is_not_set = (): string => 'Kein Wert festgelegt';

export const FileExplorerNewFileDialog__an_empty_file_with_this_name_exists = (): string => 'In diesem Ordner gibt es bereits eine leere Datei mit diesem Namen. Wähle einen anderen Namen.';

export const FileExplorerNewFileDialog__paste_one_file_at_a_time = (): string => 'Füge jeweils eine Datei ein.';

export const FileExplorerNewFileDialog__paste_text_or_a_file = (): string => 'Hier Text oder eine Datei einfügen';

export const FileExplorerNewFileDialog__remove_attachment = (): string => 'Anhang entfernen';

export const FileExplorerPatchView__change = (): string => 'Änderung';

export const FileExplorerPatchView__new_line = (): string => 'Neue Zeile';

export const FileExplorerPatchView__no_newline_at_end_of_file = (): string => 'Kein Zeilenumbruch am Dateiende';

export const FileExplorerPatchView__old_line = (): string => 'Alte Zeile';

export const FileExplorerPatchView__showing_source = (): string => 'Patch-Quelltext wird angezeigt';

export const FileExplorerPreviewPanel__resize_preview = (): string => 'Vorschaugröße ändern';

export const FileExplorerPreviewPanel__showing_the_beginning_of_this_file = (): string => "Der Anfang der Datei wird angezeigt.";

export const FileExplorerTextWrapButton__wrap_text = (): string => 'Zeilenumbruch';

export const GenerationSpeed__always_show_token_count_and_interval = (): string => "Ausgabe-Token und Messintervall immer anzeigen";

export const GenerationSpeed__could_not_save_display_settings = (): string => "Die Anzeigeeinstellungen konnten nicht gespeichert werden. Versuche es erneut.";

export const GenerationSpeed__enable_again_in_developer_settings = (): string => "Unter Einstellungen > Entwickler > Experimentelle Funktionen kannst du die Anzeige wieder aktivieren.";

export const GenerationSpeed__generation_details = (): string => "Generierungsdetails";

export const GenerationSpeed__generation_number = ({ n }: { n: number }): string => `Generierung ${n}`;

export const GenerationSpeed__input_tokens = (): string => "Eingabetokens";

export const GenerationSpeed__llama_cpp_server_timings = (): string => "Live-Messwerte für llama.cpp server";

export const GenerationSpeed__llama_cpp_server_timings_help = (): string => "Globale Einstellung ab der nächsten Antwort, wenn die Geschwindigkeitsanzeige aktiviert ist. Die automatische Erkennung prüft /props; andernfalls wird die bisherige Messung verwendet.";

export const GenerationSpeed__llama_cpp_server_timings_mode = ({ mode }: { mode: 'auto' | 'enabled' | 'disabled' }): string => {
  switch (mode) {
  case 'auto': return "Automatisch erkennen";
  case 'enabled': return "Immer anfordern";
  case 'disabled': return "Nicht anfordern";
  default: {
    const exhaustive: never = mode;
    throw new Error(`Unhandled timings mode: ${exhaustive}`);
  }
  }
};

export const GenerationSpeed__llama_cpp_server_timings_warning = (): string => "„Immer anfordern“ sendet timings_per_token an alle für Chats verwendeten OpenAI-kompatiblen Verbindungen. Nicht unterstützte Server können die Generierung ablehnen.";

export const GenerationSpeed__measured_interval = ({ value }: { value: string }): string => `Gemessen ${value} s`;

export const GenerationSpeed__measured_units = ({ unit }: { unit: 'tokens' | 'characters' }): string => ({ tokens: "Gemessene Tokens", characters: "Empfangene Zeichen" }[unit]);

export const GenerationSpeed__measurement_description = ({ measurement }: { measurement: 'ollama_eval' | 'llama_cpp_predicted' | 'worker_sample_interval' | 'client_request' | 'received_text' }): string => ({
  ollama_eval: "Ausgabemenge und Generierungszeit von Ollama. Ohne Werkzeugausführung und Eingabeverarbeitung.",
  llama_cpp_predicted: "Generierungsmesswerte von llama.cpp server. Ohne Werkzeugausführung und Eingabeverarbeitung.",
  worker_sample_interval: "Token-Abtastintervalle im Worker, ohne erstes Token und End-Tokens. Einschließlich Laufzeit- und Übertragungsaufwand, nicht nur nativer Rechenzeit.",
  client_request: "Ungefähre effektive Tokenrate aus gemeldeter Nutzung und Anfragedauer. Mit Wartezeit, Eingabeverarbeitung, Netzwerk und Client; keine reine Decodiergeschwindigkeit.",
  received_text: "Ungefähre Empfangsrate in Unicode-Codepoints, einschließlich Denktext und gestreamter Werkzeugargumente, sofern verfügbar. Mit Netzwerk- und Clientverzögerungen; keine Tokenrate.",
}[measurement]);

export const GenerationSpeed__measurement_interval = (): string => "Messintervall";

export const GenerationSpeed__not_measured = (): string => "Nicht gemessen";

export const GenerationSpeed__output_token_count = ({ value }: { value: string }): string => `Ausgabe ${value} tok`;

export const GenerationSpeed__output_tokens = (): string => "Ausgabetokens";

export const GenerationSpeed__rate = ({ value, unit, approximate }: { value: string, unit: 'tokens' | 'characters', approximate: boolean }): string => `${approximate ? '≈' : ''}${value} ${{ tokens: 'tok/s', characters: "Zeichen/s" }[unit]}`;

export const GenerationSpeed__scope = ({ scope, live, nCalls }: { scope: 'current' | 'turn' | 'last' | 'last_sample', live: boolean, nCalls: number }): string  => {
  if (live) {
    return "Messung läuft · Aktuelle Generierung";
  }
  switch (scope) {
  case 'last_sample': return "Abgeschlossen · Letzter Messwert";
  case 'turn': return "Abgeschlossen · Zusammengefasste Modellaufrufe";
  case 'current': case 'last': return nCalls === 1 ? "Generierung abgeschlossen" : "Abgeschlossen · Letzter Modellaufruf";
  default: {
    const exhaustive: never = scope;
    throw new Error(`Unhandled scope: ${exhaustive}`);
  }
  }
};

export const GenerationSpeed__seconds = ({ value }: { value: string }): string => `${value} s`;

export const GenerationSpeed__show_generation_speed = (): string => "Generierungsgeschwindigkeit anzeigen";

export const GenerationSpeed__speed = (): string => "Geschwindigkeit";

export const GenerationSpeed__token_count_and_measurement_interval = (): string => "Tokenanzahl und Messintervall";

export const GlobalSearchModal__all = (): string => 'alle';

export const GlobalSearchModal__alt_branch = (): string => 'ANDERER BRANCH';

export const GlobalSearchModal__assistant = (): string => 'Assistent';

export const GlobalSearchModal__chat = (): string => 'Chat';

export const GlobalSearchModal__chat_count = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'Chat' : 'Chats'}`;

export const GlobalSearchModal__chats_found = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'CHAT GEFUNDEN' : 'CHATS GEFUNDEN'}`;

export const GlobalSearchModal__clear_all_filters = (): string => 'Alle Filter zurücksetzen';

export const GlobalSearchModal__context = (): string => 'KONTEXT';

export const GlobalSearchModal__current_thread = (): string => 'aktueller Thread';

export const GlobalSearchModal__filter_by_group = (): string => 'Nach Gruppe filtern';

export const GlobalSearchModal__filtered_chat = (): string => 'Gefilterter Chat';

export const GlobalSearchModal__full = (): string => 'VOLLSTÄNDIG';

export const GlobalSearchModal__groups = (): string => 'Gruppen';

export const GlobalSearchModal__navigate = (): string => 'NAVIGIEREN';

export const GlobalSearchModal__no_groups_available = (): string => 'Keine Gruppen verfügbar';

export const GlobalSearchModal__no_results_for = ({ query }: { query: string }): string => (
  `Keine Ergebnisse für „${query}“ gefunden`
);

export const GlobalSearchModal__off = (): string => 'aus';

export const GlobalSearchModal__on = (): string => 'ein';

export const GlobalSearchModal__peek = (): string => 'Kurzansicht';

export const GlobalSearchModal__preview = (): string => 'VORSCHAU';

export const GlobalSearchModal__role = (): string => 'Rolle';

export const GlobalSearchModal__scanning_content = (): string => 'INHALT WIRD DURCHSUCHT...';

export const GlobalSearchModal__search = (): string => 'Suchen';

export const GlobalSearchModal__search_chats_and_messages = (): string => 'Chats und Nachrichten durchsuchen...';

export const GlobalSearchModal__select = (): string => 'AUSWÄHLEN';

export const GlobalSearchModal__title_only = (): string => 'nur Titel';

export const GlobalSearchModal__total_matches = ({ count }: { count: number }): string => (
  `${count} TREFFER INSGESAMT`
);

export const GlobalSearchModal__type_to_search = (): string => 'Zum Suchen eingeben...';

export const GlobalSearchModal__user = (): string => 'Benutzer';

export const GlobalToolsSettings__global_settings = (): string => 'Globale Einstellungen';

export const GlobalToolsSettings__tool_defaults_can_be_overridden = (): string => 'Lege die Standardwerte für alle Chats fest. Chatgruppen und einzelne Chats können jedes Tool unabhängig überschreiben.';

export const GlobalToolsSettings__tool_settings_may_reset_after_updates = (): string => 'Tooleinstellungen sind experimentell und können nach einem Naidan-Update auf die Standardwerte zurückgesetzt werden.';

export const GlobalToolsSettings__tools = (): string => 'Tools';

export const HistoryManipulationModal__add_first_message = (): string => 'Erste Nachricht hinzufügen';

export const HistoryManipulationModal__add_message_after = (): string => 'Nachricht danach hinzufügen';

export const HistoryManipulationModal__append_message = (): string => 'Nachricht anhängen';

export const HistoryManipulationModal__apply_changes = (): string => 'Änderungen anwenden';

export const HistoryManipulationModal__applying_changes_creates_a = (): string => 'Durch das Anwenden der Änderungen wird vom Stamm aus ein';

export const HistoryManipulationModal__attach_media = (): string => 'Medien anhängen';

export const HistoryManipulationModal__branch_saved_retry_system_prompt = (): string => "Der Zweig wurde gespeichert. Versuche, den Systemprompt erneut anzuwenden.";

export const HistoryManipulationModal__chat_changed_your_edits_are_kept = (): string => 'Der Chat wurde geändert oder wird noch aktualisiert. Deshalb konnten diese Änderungen nicht gespeichert werden. Ihre Änderungen bleiben hier erhalten. Kopieren Sie benötigte Inhalte, bevor Sie den Editor schließen und erneut öffnen.';

export const HistoryManipulationModal__chat_system_prompt = (): string => 'System-Prompt des Chats';

export const HistoryManipulationModal__copy_message = (): string => 'Nachricht kopieren';

export const HistoryManipulationModal__discard = (): string => 'Verwerfen';

export const HistoryManipulationModal__enter_system_prompt_content = (): string => 'Inhalt des System-Prompts eingeben...';

export const HistoryManipulationModal__forge_empty_history = (): string => 'Leeren Verlauf erstellen';

export const HistoryManipulationModal__from_the_root_the_original_conversation_remains_preserved = (): string => 'erstellt. Die ursprüngliche Unterhaltung bleibt erhalten.';

export const HistoryManipulationModal__inherited = (): string => 'Geerbt';

export const HistoryManipulationModal__manipulate_full_chat_history_a_new_branch_will_be_created = (): string => 'Bearbeite den vollständigen Chatverlauf. Ein neuer Branch wird erstellt.';

export const HistoryManipulationModal__message_list = (): string => 'Nachrichtenliste';

export const HistoryManipulationModal__new_branch = (): string => 'neuer Branch';

export const HistoryManipulationModal__no_system_prompt_inherited = (): string => 'Kein System-Prompt geerbt.';

export const HistoryManipulationModal__parent_prompt_cleared = (): string => 'Übergeordneter Prompt geleert';

export const HistoryManipulationModal__remove_message = (): string => 'Nachricht löschen';

export const HistoryManipulationModal__retry_system_prompt = (): string => "Systemprompt erneut anwenden";

export const HistoryManipulationModal__super_edit = (): string => 'Super-Bearbeitung';

export const HistoryManipulationModal__switch_role = (): string => 'Rolle wechseln';

export const HistoryManipulationModal__system_prompt_changes_apply_to_all_branches = (): string => "Änderungen des Systemprompts gelten für alle Zweige dieses Chats.";

export const HistoryManipulationModal__system_prompt_resolution = (): string => 'Auflösung des System-Prompts';

export const HistoryManipulationModal__this_chat_will_not_use_any_system_instructions = (): string => 'Dieser Chat verwendet keine Systemanweisungen.';

export const HistoryManipulationModal__thoughts = (): string => 'Gedanken';

export const HistoryManipulationModal__type_message_content = (): string => 'Nachrichteninhalt eingeben...';

export const HomeWelcome__chat_groups = (): string => "Chatgruppen";

export const HomeWelcome__conversations_are_stored_on_this_device = (): string => "Unterhaltungen werden auf diesem Gerät gespeichert.";

export const HomeWelcome__conversations_in_memory_are_cleared_on_reload = (): string => "Unterhaltungen werden im Arbeitsspeicher gespeichert und beim Neuladen dieser Seite gelöscht.";

export const HomeWelcome__could_not_create_chat_try_again = (): string => "Der Chat konnte nicht erstellt werden. Bitte erneut versuchen.";

export const HomeWelcome__could_not_open_chat_try_again = (): string => "Der Chat konnte nicht geöffnet werden. Bitte erneut versuchen.";

export const HomeWelcome__extract_zip_and_open_index_html_in_your_browser = (): string => "Entpacke die ZIP-Datei und öffne index.html direkt im Browser (file://).";

export const HomeWelcome__how_to_open_the_portable_html_edition = (): string => "So öffnest du die portable HTML-Version";

export const HomeWelcome__most_recently_updated = (): string => "Zuletzt aktualisiert";

export const HomeWelcome__no_http_server_setup_required = (): string => "Ein HTTP-Server muss nicht eingerichtet werden.";

export const HomeWelcome__recent_chats = (): string => "Letzte Chats";

export const HomeWelcome__start_a_new_chat = (): string => "Neuen Chat starten";

export const HttpHeadersEditor__add_header = (): string => "Header hinzufügen";

export const HttpHeadersEditor__http_headers = (): string => "HTTP-Header";

export const HttpHeadersEditor__name = (): string => "Name";

export const HttpHeadersEditor__remove_header = (): string => "Header entfernen";

export const HttpHeadersEditor__value = (): string => "Wert";

export const HuggingFaceDownloadFailureHint__hints_for_resolving_this_error = (): string => 'Hints for resolving this error';

export const ImageBenchmarkResult__generated_image = (): string => 'Generiertes Bild';

export const ImageBenchmarkResult__image_memory_limit_reached = (): string => 'Das Bild wurde nicht aufbewahrt, da das Speicherlimit für Bilder dieser Messreihe erreicht wurde.';

export const ImageBenchmarkResult__image_not_retained = (): string => 'Das endgültige Bild wurde für diesen Durchlauf nicht aufbewahrt.';

export const ImageBenchmarkResult__no_image = (): string => 'Für diesen Durchlauf ist kein endgültiges Bild verfügbar.';

export const ImageCompositionFields__model_configuration_slot = (): string => "Modellkonfigurations-Slot";

export const ImageCompositionFields__shared = (): string => "Gemeinsam";

export const ImageCompositionModeSelect__input_mode = (): string => "Eingabemodus";

export const ImageConjuringLoader__generating_image = (): string => 'Bild wird generiert...';

export const ImageConjuringLoader__generating_images = (): string => 'Bilder werden generiert...';

export const ImageConjuringLoader__image_count = ({ current, total }: { current: number; total: number }): string => `Bild ${current} / ${total}`;

export const ImageConjuringLoader__steps = (): string => 'Schritte';

export const ImageDownloadButton__download_image = (): string => 'Bild herunterladen';

export const ImageDownloadButton__embed_prompt_seed_etc = (): string => 'Prompt, Seed usw. einbetten';

export const ImageDownloadButton__more_options = (): string => 'Weitere Optionen';

export const ImageDownloadButton__not_supported_for_this_format = (): string => 'Für dieses Format nicht unterstützt';

export const ImageDownloadButton__with_metadata = (): string => 'Mit Metadaten';

export const ImageDownloadMenu__download = (): string => "Herunterladen";

export const ImageDownloadMenu__download_options = (): string => "Downloadoptionen";

export const ImageDownloadMenu__downloaded_copy_only = (): string => "Gilt für die heruntergeladene Kopie. Gespeicherte Bilder bleiben unverändert.";

export const ImageDownloadMenu__image_format = (): string => "Bildformat";

export const ImageDownloadMenu__include_generation_settings = (): string => "Generierungseinstellungen einbetten";

export const ImageEditor__apply_resize = (): string => 'Größenänderung anwenden';

export const ImageEditor__black = (): string => 'Schwarz';

export const ImageEditor__close = (): string => 'Schließen';

export const ImageEditor__close_and_discard_unsaved_changes = (): string => 'Es gibt nicht gespeicherte Änderungen. Wirklich schließen und verwerfen?';

export const ImageEditor__crop = (): string => 'Zuschneiden';

export const ImageEditor__crop_to_selection = (): string => 'Auf Auswahl zuschneiden';
