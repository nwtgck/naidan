export const fileExplorer__addition_count = ({ count }: { count: number }): string => `${count.toLocaleString()} ${count === 1 ? 'Hinzufügung' : 'Hinzufügungen'}`;

export const fileExplorer__analyzing_zip = (): string => 'ZIP-Archiv wird analysiert…';

export const fileExplorer__archive_name = (): string => 'Archivname';

export const fileExplorer__binary_file = (): string => 'Binärdatei';

export const fileExplorer__blocked_count = ({ count }: { count: number }): string => `${count.toLocaleString()} blockiert`;

export const fileExplorer__browse_archive_contents = (): string => "Inhalt durchsuchen";

export const fileExplorer__byte_count = ({ count }: { count: number }): string => `${count.toLocaleString()} Byte`;

export const fileExplorer__cannot_be_placed = (): string => 'Kann nicht platziert werden';

export const fileExplorer__chat_file_system = (): string => 'Dateisystem des Chats';

export const fileExplorer__close = (): string => 'Schließen';

export const fileExplorer__close_preview = (): string => 'Vorschau schließen';

export const fileExplorer__column_view = (): string => 'Spaltenansicht';

export const fileExplorer__copy = (): string => 'Kopieren';

export const fileExplorer__could_not_save_file = (): string => 'Die Datei konnte nicht gespeichert werden.';

export const fileExplorer__create = (): string => 'Erstellen';

export const fileExplorer__creating_archive = (): string => 'Wird erstellt…';

export const fileExplorer__cut = (): string => 'Ausschneiden';

export const fileExplorer__delete = (): string => 'Löschen';

export const fileExplorer__delete_confirmation = ({ label }: { label: string }): string => `${label} wirklich dauerhaft löschen? Dies kann nicht rückgängig gemacht werden.`;

export const fileExplorer__delete_file = (): string => 'Datei löschen';

export const fileExplorer__delete_folder = (): string => 'Ordner löschen';

export const fileExplorer__delete_items = (): string => 'Elemente löschen';

export const fileExplorer__discard_changes = (): string => 'Änderungen verwerfen';

export const fileExplorer__download = (): string => 'Herunterladen';

export const fileExplorer__download_directory = (): string => 'Verzeichnis herunterladen';

export const fileExplorer__edit_as_text = (): string => 'Als Text bearbeiten';

export const fileExplorer__edit_source = (): string => 'Quelltext bearbeiten';

export const fileExplorer__empty = (): string => 'Leer';

export const fileExplorer__empty_folder = (): string => 'Dieser Ordner ist leer';

export const fileExplorer__enter_a_name_for_the_new_file = (): string => 'Gib einen Namen für die neue Datei ein:';

export const fileExplorer__enter_a_name_for_the_new_folder = (): string => 'Gib einen Namen für den neuen Ordner ein:';

export const fileExplorer__enter_the_file_path = (): string => 'Geben Sie den Dateipfad in diesem Dateiexplorer ein.';

export const fileExplorer__entry_info = ({ name, kind, size, path }: { name: string; kind: string; size: string; path: string }): string => `${name}\nArt: ${kind}\nGröße: ${size}\nPfad: ${path}`;

export const fileExplorer__exclude_items = (): string => 'Elemente ausschließen';

export const fileExplorer__exclude_items_help = (): string => 'Wähle Dateien oder Unterverzeichnisse aus, die ausgeschlossen werden sollen. Beim Ausschließen eines Verzeichnisses wird auch dessen gesamter Inhalt ausgeschlossen.';

export const fileExplorer__existing = (): string => 'Vorhanden';

export const fileExplorer__extract_and_place = (): string => 'Entpacken und platzieren';

export const fileExplorer__extract_and_place_description = (): string => 'Archivinhalt entpacken, ohne die ZIP-Datei zu behalten.';

export const fileExplorer__failed_to_copy_items = ({ errorMessage }: { errorMessage: string }): string => `Elemente konnten nicht kopiert werden: ${errorMessage}`;

export const fileExplorer__failed_to_create_file = ({ errorMessage }: { errorMessage: string }): string => `Datei konnte nicht erstellt werden: ${errorMessage}`;

export const fileExplorer__failed_to_create_folder = ({ errorMessage }: { errorMessage: string }): string => `Ordner konnte nicht erstellt werden: ${errorMessage}`;

export const fileExplorer__failed_to_delete = ({ errorMessage }: { errorMessage: string }): string => `Löschen fehlgeschlagen: ${errorMessage}`;

export const fileExplorer__failed_to_download = ({ errorMessage }: { errorMessage: string }): string => `Download fehlgeschlagen: ${errorMessage}`;

export const fileExplorer__failed_to_load_directory = ({ errorMessage }: { errorMessage: string }): string => `Verzeichnis konnte nicht geladen werden: ${errorMessage}`;

export const fileExplorer__failed_to_load_exclusion_suggestions = (): string => 'Ausschlussvorschläge konnten nicht geladen werden';

export const fileExplorer__failed_to_move_items = ({ errorMessage }: { errorMessage: string }): string => `Elemente konnten nicht verschoben werden: ${errorMessage}`;

export const fileExplorer__failed_to_rename = ({ errorMessage }: { errorMessage: string }): string => `Umbenennen fehlgeschlagen: ${errorMessage}`;

export const fileExplorer__failed_to_upload_files = ({ errorMessage }: { errorMessage: string }): string => `Dateien konnten nicht hochgeladen werden: ${errorMessage}`;

export const fileExplorer__file = (): string => 'Datei';

export const fileExplorer__file_explorer_opfs = (): string => 'Datei-Explorer (OPFS)';

export const fileExplorer__file_information = (): string => 'Dateiinformationen';

export const fileExplorer__file_is_empty = (): string => 'Diese Datei ist leer.';

export const fileExplorer__file_is_too_large_to_preview = (): string => 'Datei ist zu groß für die Vorschau';

export const fileExplorer__file_saved = (): string => 'Datei gespeichert';

export const fileExplorer__file_tree = (): string => 'Dateibaum';

export const fileExplorer__file_view = (): string => 'Baum und Inhalt';

export const fileExplorer__filter_by_name = (): string => 'Nach Name filtern...';

export const fileExplorer__folder = (): string => 'Ordner';

export const fileExplorer__folder_is_no_longer_available = (): string => 'Dieser Ordner ist nicht mehr verfügbar. Er wurde möglicherweise verschoben, gelöscht oder der Browserzugriff wurde widerrufen.';

export const fileExplorer__format = (): string => 'Format';

export const fileExplorer__get_info = (): string => 'Informationen';

export const fileExplorer__go_back = (): string => 'Zurück';

export const fileExplorer__hide_preview = (): string => 'Vorschau ausblenden';

export const fileExplorer__icon_view = (): string => 'Symbolansicht';

export const fileExplorer__invalid_file_path = (): string => 'Ungültiger Dateipfad';

export const fileExplorer__item_count_label = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'Element' : 'Elemente'}`;

export const fileExplorer__list_view = (): string => 'Listenansicht';

export const fileExplorer__load_anyway = (): string => 'Trotzdem laden';

export const fileExplorer__locked_click_to_unlock = (): string => 'Gesperrt — zum Entsperren klicken';

export const fileExplorer__maximize_editor = (): string => 'Editor maximieren';

export const fileExplorer__merge_count = ({ count }: { count: number }): string => `${count.toLocaleString()} ${count === 1 ? 'Zusammenführung' : 'Zusammenführungen'}`;

export const fileExplorer__modified = (): string => 'Geändert';

export const fileExplorer__modified_label = (): string => 'Geändert:';

export const fileExplorer__name = (): string => 'Name';

export const fileExplorer__new_file = (): string => 'Neue Datei';

export const fileExplorer__new_file_unlock_to_enable = (): string => 'Neue Datei (zum Aktivieren entsperren)';

export const fileExplorer__new_folder = (): string => 'Neuer Ordner';

export const fileExplorer__new_folder_unlock_to_enable = (): string => 'Neuer Ordner (zum Aktivieren entsperren)';

export const fileExplorer__next_zip = (): string => 'Nächstes ZIP';

export const fileExplorer__no_file_preview = (): string => 'Für diese Datei ist keine Vorschau verfügbar.';

export const fileExplorer__no_matching_items = (): string => 'Keine passenden Elemente';

export const fileExplorer__not_changed_yet = (): string => 'Noch nicht geändert';

export const fileExplorer__open = (): string => 'Öffnen';

export const fileExplorer__open_in_transcription = (): string => 'In Transkription öffnen';

export const fileExplorer__optional = (): string => 'Optional';

export const fileExplorer__overwrite_count = ({ count }: { count: number }): string => `${count.toLocaleString()} ${count === 1 ? 'Überschreibung' : 'Überschreibungen'}`;

export const fileExplorer__paste = (): string => 'Einfügen';

export const fileExplorer__place_contents_here = (): string => 'Inhalt hier platzieren';

export const fileExplorer__place_contents_here_description = ({ name }: { name: string }): string => `${name}/ nicht erstellen; den Inhalt direkt hier platzieren.`;

export const fileExplorer__place_directory_itself = (): string => 'Verzeichnis selbst platzieren';

export const fileExplorer__place_directory_itself_description = ({ name }: { name: string }): string => `${name}/ erstellen und den Inhalt darin platzieren.`;

export const fileExplorer__place_zip_file_as_is = (): string => 'ZIP-Datei unverändert platzieren';

export const fileExplorer__place_zip_file_as_is_description = (): string => 'Archiv ohne Entpacken speichern.';

export const fileExplorer__placement_method = (): string => 'Platzierungsmethode';

export const fileExplorer__placement_preview = (): string => 'Platzierungsvorschau';

export const fileExplorer__planned_addition = (): string => 'Wird hinzugefügt';

export const fileExplorer__planned_merge = (): string => 'Wird zusammengeführt';

export const fileExplorer__planned_overwrite = (): string => 'Wird überschrieben';

export const fileExplorer__preview = (): string => 'Vorschau';

export const fileExplorer__read_only = (): string => 'Nur Lesen';

export const fileExplorer__refresh = (): string => 'Aktualisieren';

export const fileExplorer__relative_path = (): string => 'Relativen Pfad eingeben';

export const fileExplorer__rename = (): string => 'Umbenennen';

export const fileExplorer__restore_editor_size = (): string => 'Editorgröße wiederherstellen';

export const fileExplorer__root_directory_handling = ({ name }: { name: string }): string => `Umgang mit ${name}/`;

export const fileExplorer__save = (): string => 'Speichern';

export const fileExplorer__save_as = (): string => 'Speichern unter';

export const fileExplorer__save_changes_before_leaving = (): string => 'Änderungen vor dem Verlassen speichern?';

export const fileExplorer__search = (): string => 'Suchen';

export const fileExplorer__select_a_file = (): string => 'Datei auswählen';

export const fileExplorer__select_all = (): string => 'Alle auswählen';

export const fileExplorer__selected_count_label = ({ count }: { count: number }): string => `${count} ausgewählt`;

export const fileExplorer__show_preview = (): string => 'Vorschau anzeigen';

export const fileExplorer__size = (): string => 'Größe';

export const fileExplorer__size_label = (): string => 'Größe:';

export const fileExplorer__status = (): string => 'Status';

export const fileExplorer__type = (): string => 'Typ';

export const fileExplorer__type_to_narrow_results = (): string => 'Tippen, um die Ergebnisse einzugrenzen';

export const fileExplorer__unlock_to_enable = (): string => 'Zum Aktivieren entsperren';

export const fileExplorer__unlocked_click_to_lock = (): string => 'Entsperrt — zum Sperren klicken';

export const fileExplorer__unsupported_items_were_skipped = ({ count }: { count: number }): string => `${count.toLocaleString()} ${count === 1 ? 'nicht unterstütztes Element wurde' : 'nicht unterstützte Elemente wurden'} übersprungen.`;

export const fileExplorer__upload_files = (): string => 'Dateien hochladen';

export const fileExplorer__upload_files_unlock_to_enable = (): string => 'Dateien hochladen (zum Aktivieren entsperren)';

export const fileExplorer__uploading = (): string => 'Wird hochgeladen…';

export const fileExplorer__view_bytes = (): string => "Bytes anzeigen";

export const fileExplorer__view_source = (): string => 'Quelltext anzeigen';

export const fileExplorer__zip_archive = (): string => 'ZIP-Archiv';

export const fileExplorer__zip_cannot_be_extracted = (): string => 'Dieses Archiv kann nicht entpackt werden. Es kann weiterhin als ZIP-Datei hochgeladen werden.';

export const fileExplorer__zip_file_upload = (): string => 'ZIP-Datei hochladen';

export const fileExplorer__zip_upload_preview_outdated = (): string => 'Das Ziel wurde geändert, daher wurde die Vorschau aktualisiert.';

export const formatSettingsSourceLabel__default = (): string => 'Standard';

export const formatSettingsSourceLabel__none = (): string => 'Keine';

export const formatSettingsSourceLabel__value_from_chat = ({ value }: { value: string }): string => `Chat: ${value}`;

export const formatSettingsSourceLabel__value_from_global = ({ value }: { value: string }): string => `Global: ${value}`;

export const formatSettingsSourceLabel__value_from_group = ({ value }: { value: string }): string => `Chatgruppe: ${value}`;

export const imageBenchmark__archive_saved = (): string => "Messungs-ZIP gespeichert";

export const imageBenchmark__available_models = (): string => "Lokale Modellkonfigurationen";

export const imageBenchmark__cancelled = (): string => "Abgebrochen";

export const imageBenchmark__check_plan = (): string => "Vollständige Modelle und gültige Einstellungen wählen (maximal 100 Läufe, fester Seed). Vorherige Ergebnisse vor erneutem Start löschen.";

export const imageBenchmark__cold = (): string => "Neuer Worker";

export const imageBenchmark__cold_then_warm = (): string => "Pro Modell zuerst neu, dann beibehalten";

export const imageBenchmark__cooldown = (): string => "Pause vor jedem Lauf (Sekunden)";

export const imageBenchmark__defaults_help = (): string => "Größe, Schritte, Prompts und Seed bleiben ohne Überschreibung gemeinsam. Gleiche Schritte bedeuten nicht gleiche Arbeit oder Qualität. Modellargumente stehen in der effektiven Anfrage.";

export const imageBenchmark__diagnostics = (): string => 'Diagnose';

export const imageBenchmark__download_zip = (): string => "Messung als ZIP speichern";

export const imageBenchmark__effective_request = (): string => "Effektive Anfrage und Komponentendateien";

export const imageBenchmark__elapsed = (): string => "Dauer";

export const imageBenchmark__environment_notes = (): string => "Umgebungsnotizen (Gerät, Energiemodus, andere Last)";

export const imageBenchmark__export_privacy = (): string => "Das ZIP enthält lokale Dateinamen, Einstellungen, Modellargumente, Notizen und optionale Bilder. Vor Weitergabe prüfen. Prompts sind standardmäßig ausgelassen.";

export const imageBenchmark__exporting = (): string => "ZIP wird erstellt…";

export const imageBenchmark__failed = (): string => "Fehlgeschlagen";

export const imageBenchmark__fairness = (): string => "Das normale Modell wird vor der Messung freigegeben; Worker zwischen Modellen beendet. Browser-/OS-Caches, andere Apps, Temperatur und GPU-Speicherfreigabe werden nicht kontrolliert.";

export const imageBenchmark__fresh_each = (): string => "Neuer Worker für jeden Lauf";

export const imageBenchmark__freshness_warning = (): string => "Worker-Wiederverwendung weicht vom Plan ab; Protokolle prüfen.";

export const imageBenchmark__include_input_images_in_zip = (): string => "Originale Eingabebilder in ZIP einschließen";

export const imageBenchmark__include_prompts = (): string => "Prompts in exportierte Einstellungen aufnehmen";

export const imageBenchmark__introduction = (): string => "Lokale Modelle nacheinander mit neuen und beibehaltenen Workern messen. Erst Start beginnt die Ausführung.";

export const imageBenchmark__keep_images = (): string => "Finale PNGs für das Archiv behalten";

export const imageBenchmark__limits = (): string => "Bis zu 100 Läufe je Messung. PNGs sind insgesamt auf 128 MiB begrenzt; Auslassungen werden vermerkt. Ergebnisse bleiben bis zum Export im Speicher.";

export const imageBenchmark__listed_order = (): string => "Angezeigte Reihenfolge";

export const imageBenchmark__model_load = (): string => "Modellladen";

export const imageBenchmark__model_sampling_defaults = (): string => "Modellspezifische Guidance und Sampler verwenden";

export const imageBenchmark__new_measurement = (): string => "Ergebnisse für neue Messung löschen";

export const imageBenchmark__no_models = (): string => "Keine lokalen Bildmodelle. Zuerst im Generieren-Tab importieren oder herunterladen.";

export const imageBenchmark__order = (): string => "Modellreihenfolge";

export const imageBenchmark__override = (): string => "Überschreiben";

export const imageBenchmark__overrides = (): string => "Einstellungen pro Modell";

export const imageBenchmark__protocol = (): string => "Messverfahren";

export const imageBenchmark__queued = (): string => "Wartend";

export const imageBenchmark__results = (): string => "Messergebnisse";

export const imageBenchmark__reverse_order = (): string => "Umgekehrte Reihenfolge";

export const imageBenchmark__run = (): string => "Lauf";

export const imageBenchmark__running = (): string => "Läuft";

export const imageBenchmark__runs_per_model = (): string => "Läufe pro Modell (einschließlich erstem)";

export const imageBenchmark__sampling = (): string => "Sampling";

export const imageBenchmark__select_all = (): string => "Alle verfügbaren auswählen";

export const imageBenchmark__select_none = (): string => "Auswahl aufheben";

export const imageBenchmark__shared_settings = (): string => "Gemeinsame Einstellungen";

export const imageBenchmark__skipped = (): string => "Übersprungen";

export const imageBenchmark__start = (): string => "Messung starten";

export const imageBenchmark__stop = (): string => "Stoppen und Worker freigeben";

export const imageBenchmark__succeeded = (): string => "Erfolgreich";

export const imageBenchmark__timeout = (): string => "Zeitlimit pro Lauf (Sekunden; 0 = keines)";

export const imageBenchmark__unavailable_components = (): string => "Unvollständige oder inkompatible Komponenten";

export const imageBenchmark__warm = (): string => "Beibehaltener Worker";

export const imageComposition__add = (): string => "Anfrage hinzufügen";

export const imageComposition__append = (): string => "Zur Liste hinzufügen";

export const imageComposition__assign = (): string => "Aktuelle Modellkonfiguration zuweisen";

export const imageComposition__assigned = (): string => "Zugewiesen";

export const imageComposition__auto = (): string => "Automatisch";

export const imageComposition__copy_example = ({ format }: { format: string }): string => `${format}-Beispiel kopieren`;

export const imageComposition__down = (): string => "Nach unten";

export const imageComposition__download_results = (): string => "Ergebnisse als ZIP herunterladen";

export const imageComposition__duplicate = (): string => "Duplizieren";

export const imageComposition__export_notice = (): string => "Alle gespeicherten bestätigten Bilder dieses Vorgangs einschließlich archivierter Bilder herunterladen? Eingabebilder, Vorschauen, Verbindungsdaten und Modellpfade sind ausgeschlossen. Prompts und Parameter sind enthalten. Diese ZIP enthält die beim Start des Speicherns verfügbaren Bilder. Später fertiggestellte Bilder können in der nächsten ZIP gespeichert werden.";

export const imageComposition__generate = (): string => "Alle Anfragen generieren";

export const imageComposition__help = (): string => "Anfragen übernehmen gemeinsame Einstellungen, soweit nicht überschrieben. Ausführung in Listenreihenfolge; bei Fehler oder Abbruch wird gestoppt.";

export const imageComposition__inherit = (): string => "Gemeinsame Einstellung verwenden";

export const imageComposition__input_examples = (): string => "Eingabeformat und Beispiele";

export const imageComposition__input_models_help = (): string => "Für eine andere Modellkonfiguration uiModelConfigurationSlot angeben und diesem Slot nach dem Import in der Oberfläche eine Konfiguration zuweisen.";
