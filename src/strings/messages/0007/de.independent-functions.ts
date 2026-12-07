export const ImageEditor__discard = (): string => 'Verwerfen';

export const ImageEditor__discard_changes = (): string => 'Änderungen verwerfen?';

export const ImageEditor__elliptical_selection = (): string => 'Elliptische Auswahl';

export const ImageEditor__fill_everything_outside_selection = (): string => 'Alles außerhalb der Auswahl füllen';

export const ImageEditor__fill_selection_area = (): string => 'Auswahlbereich füllen';

export const ImageEditor__finish = (): string => 'Fertig';

export const ImageEditor__flip_horizontal = (): string => 'Horizontal spiegeln';

export const ImageEditor__flip_vertical = (): string => 'Vertikal spiegeln';

export const ImageEditor__free_resizing = (): string => 'Freie Größenänderung';

export const ImageEditor__image_editor = (): string => 'Bildeditor';

export const ImageEditor__maintain_aspect_ratio = (): string => 'Seitenverhältnis beibehalten';

export const ImageEditor__mask_in = (): string => 'Innen maskieren';

export const ImageEditor__mask_out = (): string => 'Außen maskieren';

export const ImageEditor__original = (): string => 'Orig.';

export const ImageEditor__output_format = (): string => 'Ausgabeformat';

export const ImageEditor__pick_color_from_canvas = (): string => 'Farbe von der Leinwand aufnehmen';

export const ImageEditor__recent = (): string => 'Zuletzt verwendet';

export const ImageEditor__rectangular_selection = (): string => 'Rechteckige Auswahl';

export const ImageEditor__redo = (): string => 'Wiederholen';

export const ImageEditor__reset = (): string => 'Zurücksetzen';

export const ImageEditor__reset_image = (): string => 'Bild zurücksetzen';

export const ImageEditor__reset_zoom = (): string => 'Zoom zurücksetzen';

export const ImageEditor__resize_px = (): string => 'Größe ändern (px)';

export const ImageEditor__rotate_left = (): string => 'Nach links drehen';

export const ImageEditor__rotate_right = (): string => 'Nach rechts drehen';

export const ImageEditor__selection = (): string => 'Auswahl';

export const ImageEditor__toggle_tools_sidebar = (): string => 'Werkzeug-Seitenleiste umschalten';

export const ImageEditor__tools = (): string => 'Tools';

export const ImageEditor__transform = (): string => 'Transformieren';

export const ImageEditor__transparent = (): string => 'Transparent';

export const ImageEditor__undo = (): string => 'Rückgängig';

export const ImageEditor__wheel_to_zoom_middle_click_or_alt_plus_drag_to_pan = (): string => 'Mit dem Mausrad zoomen. Mittelklick oder Alt+Ziehen zum Verschieben.';

export const ImageEditor__white = (): string => 'Weiß';

export const ImageEditor__zoom = (): string => 'Zoom';

export const ImageEditor__zoom_in = (): string => 'Vergrößern';

export const ImageEditor__zoom_out = (): string => 'Verkleinern';

export const ImageEngineState__busy_during_generation = ({ phase }: { phase: string }): string => `Die Bildgenerierung läuft (${phase}). Die Werte können erst im Leerlauf aktualisiert werden.`;

export const ImageEngineState__could_not_read_state = (): string => "Der Enginezustand konnte nicht gelesen werden.";

export const ImageEngineState__detail_label = ({ detail }: { detail: "model" | "profile" | "source" | "threads" }): string => {
  switch (detail) {
  case "model": return "Modellversion";
  case "profile": return "Laufzeitprofil";
  case "source": return "Artefaktquelle";
  case "threads": return "Aufgelöste CPU-Threads";
  default: {
    const exhaustive: never = detail;
    throw new Error(String(exhaustive));
  }
  }
};

export const ImageEngineState__engine_busy_until_idle = (): string => "Die Engine ist beschäftigt. Aktualisieren Sie die Werte, sobald sie wieder im Leerlauf ist.";

export const ImageEngineState__engine_state = (): string => "Enginezustand";

export const ImageEngineState__memory_label = ({ measure }: { measure: "wasm" | "file-cache" | "model-tensors" | "host-buffers" | "non-host-buffers" | "last-cpu-buffers" | "last-non-cpu-buffers" | "last-unknown-buffers" }): string => {
  switch (measure) {
  case "wasm": return "Wasm-Speicherkapazität";
  case "file-cache": return "Lesecache für Modelldateien";
  case "model-tensors": return "Logische Größe der Modelltensoren";
  case "host-buffers": return "Verwaltete Host-Puffer";
  case "non-host-buffers": return "Verwaltete Nicht-Host-Puffer";
  case "last-cpu-buffers": return "Zuletzt gemeldete CPU-Laufzeitpuffer";
  case "last-non-cpu-buffers": return "Zuletzt gemeldete Nicht-CPU-Laufzeitpuffer";
  case "last-unknown-buffers": return "Zuletzt gemeldete Laufzeitpuffer (Gerät unbekannt)";
  default: {
    const exhaustive: never = measure;
    throw new Error(String(exhaustive));
  }
  }
};

export const ImageEngineState__memory_observations = (): string => "Speicherwerte";

export const ImageEngineState__memory_values_are_not_total_gpu_memory = (): string => "Diese Kategorien können sich überschneiden. Sie zeigen weder einen Gesamtwert noch die physische GPU-Speichernutzung oder den freien GPU-Speicher.";

export const ImageEngineState__no_model_loaded = (): string => "In der Engine ist kein Modell geladen.";

export const ImageEngineState__not_observed_yet = (): string => "Der Enginezustand wurde noch nicht erfasst.";

export const ImageEngineState__observed_at = ({ time }: { time: string }): string => `Erfasst um ${time}`;

export const ImageEngineState__refresh_state = (): string => "Zustand aktualisieren";

export const ImageEngineState__refreshing = (): string => "Wird aktualisiert…";

export const ImageEngineState__released = (): string => "Die Engine-Ressourcen wurden freigegeben.";

export const ImageEngineState__runtime_and_model = (): string => "Laufzeit und Modell";

export const ImageEngineState__runtime_buffer_reports_may_be_missing = (): string => "Die Werte der Laufzeitpuffer stammen aus vorhandenen Berichten und können veraltet sein. 0 B kann auch bedeuten, dass kein Bericht vorliegt.";

export const ImageEngineState__some_counters_saturated = (): string => "Mindestens ein interner Zähler hat seinen Höchstwert erreicht.";

export const ImageEngineState__unavailable = (): string => "Der Enginezustand ist in diesem Build nicht verfügbar.";

export const ImageEngineState__unknown_model = (): string => "Unbekanntes Modell";

export const ImageGenerationEditor__choose_model_to_begin = (): string => 'Wähle ein gespeichertes Modell, bereite eines unter Modelle vor oder wähle unten lokale Dateien.';

export const ImageGenerationEditor__custom_size = (): string => "Benutzerdefiniert";

export const ImageGenerationEditor__edits_apply_to_next_generation = (): string => "Bearbeitungen gelten ab der nächsten Generierung.";

export const ImageGenerationEditor__fixed_seed = (): string => "Fester Seed";

export const ImageGenerationEditor__image_size = (): string => "Bildgröße";

export const ImageGenerationEditor__model_configuration = (): string => "Komponenten";

export const ImageGenerationEditor__new_seed_each_time = (): string => "Jedes Mal neuer Seed";

export const ImageGenerationEditor__pick_new_seed = (): string => "Neuen Seed wählen und fixieren";

export const ImageGenerationEditor__prepare_model = (): string => "Modell vorbereiten";

export const ImageGenerationEditor__remote_catalog_is_out_of_date = (): string => "Die Liste der entfernten Modelle ist nicht aktuell. Aktualisiere sie vor der automatischen Auswahl.";

export const ImageGenerationEditor__remote_catalog_requires_manual_selection = (): string => "Diese Liste entfernter Modelle unterstützt keine automatische Auswahl. Wähle Modell und Komponenten manuell aus.";

export const ImageGenerationEditor__remote_presets_only_apply_shared_settings = (): string => "Entfernte Voreinstellungen gelten nur für Einstellungen, die von der Bild-RPC-Methode unterstützt werden. Gerätespezifische Einstellungen verwaltet der Anbieter.";

export const ImageGenerationEditor__resolution_must_use_supported_dimensions = (): string => "Breite und Höhe müssen Vielfache von 64 zwischen 128 und 2048 Pixeln sein.";

export const ImageGenerationEditor__sampling_settings = (): string => 'Sampling-Einstellungen';

export const ImageGenerationEditor__selected_remote_files_are_unavailable_or_changed = (): string => "Einige ausgewählte entfernte Dateien fehlen, wurden geändert oder sind inkompatibel. Prüfe die Modellkonfiguration; festgelegte Dateien wurden nicht ersetzt.";

export const ImageGenerationEditor__swap_width_and_height = (): string => "Breite und Höhe tauschen";

export const ImageGenerationEditor__view_result = (): string => "Ergebnis ansehen";

export const ImageGenerationHistory__close_details = (): string => 'Details schließen';

export const ImageGenerationHistory__delete_image_file = (): string => 'Bilddatei löschen';

export const ImageGenerationHistory__deleting_image_file_affects_other_records = (): string => 'Nur die erzeugte Bilddatei wird gelöscht. Der Verlaufseintrag, Vorschaubilder und Eingabebilder bleiben erhalten. Andere Einträge, die diese Datei verwenden, können das Bild nicht mehr anzeigen.';

export const ImageGenerationHistory__experimental_history_notice = (): string => 'Das Speichern des Generierungsverlaufs ist experimentell. Durch Updates können Bilder oder Generierungsdaten verloren gehen. Lade Bilder herunter, die du behalten möchtest.';

export const ImageGenerationHistory__first_page = (): string => 'Erste Seite';

export const ImageGenerationHistory__generation_details = (): string => 'Details zur Bilderzeugung';

export const ImageGenerationHistory__include_settings_in_png = (): string => 'Generierungseinstellungen in PNG einbetten';

export const ImageGenerationHistory__last_page = (): string => 'Letzte Seite';

export const ImageGenerationHistory__load_more = (): string => 'Mehr laden';

export const ImageGenerationHistory__loading_history = (): string => 'Verlauf wird geladen…';

export const ImageGenerationHistory__next_page = (): string => 'Nächste Seite';

export const ImageGenerationHistory__no_history_found = (): string => 'Keine gespeicherten Generierungen gefunden.';

export const ImageGenerationHistory__opfs_required = (): string => 'Der Verlauf ist mit OPFS-Speicher verfügbar. Bilder können auch ohne ihn erzeugt und heruntergeladen werden.';

export const ImageGenerationHistory__page_of_total = ({ page, total }: { page: number; total: number }): string => `Seite ${page} von ${total}`;

export const ImageGenerationHistory__previous_page = (): string => 'Vorherige Seite';

export const ImageGenerationHistory__read_warnings = ({ shown, total }: { shown: number; total: number }): string => `Lesewarnungen (${shown} von ${total})`;

export const ImageGenerationHistory__readable_matches = ({ shown, total }: { shown: number; total: number }): string => `Lesbare Treffer: ${shown} von ${total}`;

export const ImageGenerationHistory__refresh = (): string => 'Aktualisieren';

export const ImageGenerationHistory__remove_from_history = (): string => 'Aus Verlauf entfernen';

export const ImageGenerationHistory__removing_keeps_image_files = (): string => 'Entfernt nur diesen Verlaufseintrag. Bilddateien bleiben erhalten, da andere Einträge sie verwenden können.';

export const ImageGenerationHistory__requested_seed = (): string => 'Angeforderter Seed';

export const ImageGenerationHistory__requested_settings = (): string => 'Angeforderte Einstellungen';

export const ImageGenerationHistory__reuse_does_not_download_models = (): string => 'Die Wiederverwendung lädt keine Modelle herunter. Fehlende Dateien müssen erneut gewählt werden. -1 ist nicht der tatsächlich verwendete Zufalls-Seed.';

export const ImageGenerationHistory__reuse_settings = (): string => 'Einstellungen wiederverwenden';

export const ImageGenerationHistory__search_history = (): string => 'Prompts und Modelle suchen';

export const ImageGenerationHistory__some_history_files_could_not_be_read = (): string => "Einige Verlaufsdateien konnten nicht gelesen werden. Nur lesbare Einträge werden angezeigt; deine Dateien wurden nicht verändert.";

export const ImageGenerationHistory__use_as_initial_image = (): string => 'Als Ausgangsbild verwenden';

export const ImageGenerationHistory__use_as_reference_image = (): string => 'Als Referenzbild verwenden';

export const ImageGenerationHistory__zip_backups_include_saved_history = (): string => "Neue ZIP-Sicherungen enthalten den gespeicherten Generierungsverlauf und verfügbare Bilddateien. Wähle „Ersetzen“, um den Verlauf wiederherzustellen.";

export const ImageGenerationLab__back_to_generation = (): string => 'Zurück zum Generieren';

export const ImageGenerationLab__continue_without_missing_files = (): string => 'Ohne fehlende Dateien fortfahren';

export const ImageGenerationLab__debug = (): string => 'Debug';

export const ImageGenerationLab__disabled_loras_not_restored = (): string => "Diese deaktivierten LoRAs wurden nicht gefunden und nicht wiederhergestellt. Du kannst weiter generieren.";

export const ImageGenerationLab__history = (): string => "Meine Bilder";

export const ImageGenerationLab__image_generation_entirely_in_browser = (): string => 'Bilderzeugung vollständig im Browser';

export const ImageGenerationLab__models = (): string => 'Modelle';

export const ImageGenerationLab__prepare_models_help = (): string => 'Lade ein Modell herunter oder füge einen Ordner hinzu. Wähle danach die Einstellungen unter Generieren.';

export const ImageGenerationLab__record_detailed_logs = (): string => 'Ausführliche Logs aufzeichnen';

export const ImageGenerationLab__saved_models = (): string => "Gespeicherte Modelle";

export const ImageGenerationLab__select_missing_files = (): string => 'Einige Dateien konnten nicht wiederhergestellt werden. Wähle sie erneut oder fahre ausdrücklich ohne sie fort.';

export const ImageGenerationMonitor__images_generated = ({ completed, total }: { completed: number, total: number }): string => `${completed} / ${total} Bilder erzeugt`;

export const ImageGenerationMonitor__preparing_generation = (): string => "Bilderzeugung wird vorbereitet…";

export const ImageGenerationMonitor__request_position = ({ current, total, image, images }: { current: number, total: number, image: number, images: number }): string => `Prompt ${current} / ${total} · Bild ${image} / ${images}`;

export const ImageGenerationMonitor__saving_results = (): string => "Ergebnisse werden gespeichert…";

export const ImageGenerationMonitor__unsaved_images = ({ count }: { count: number }): string => count === 1 ? `${count} ungespeichertes Bild` : `${count} ungespeicherte Bilder`;

export const ImageGenerationOperationActions__no_completed_images = (): string => "Noch keine fertigen Bilder zum Speichern.";

export const ImageGenerationOperationActions__saving_results = (): string => "Ergebnisse werden gespeichert…";

export const ImageGenerationPreview__preview_from_cancelled_generation = (): string => 'Vorschau der abgebrochenen Generierung (unfertig)';

export const ImageGenerationPreview__preview_from_failed_generation = (): string => 'Vorschau der fehlgeschlagenen Generierung (unfertig)';

export const ImageGenerationProgress__processing_step = ({ current, total }: { current: number; total: number }): string => `Schritt ${current} / ${total} wird verarbeitet`;

export const ImageGenerationProgress__steps_completed = ({ current, total }: { current: number; total: number }): string => `${current} / ${total} ${total === 1 ? 'Schritt' : 'Schritte'} abgeschlossen`;

export const ImageGenerationResults__about_saved_history = (): string => 'Über den gespeicherten Verlauf';

export const ImageGenerationResults__current_images_are_temporary = (): string => "Bilder in dieser Ansicht sind temporär. Gespeicherte Generierungen bleiben unter Meine Bilder.";

export const ImageGenerationResults__display_settings = (): string => "Anzeigeeinstellungen";

export const ImageGenerationResults__history_save_failed_download_image = (): string => 'Das Bild wurde erzeugt, aber der Verlauf konnte nicht gespeichert werden. Du kannst das Bild unten herunterladen.';

export const ImageGenerationResults__history_setting_applies_to_next_generation = (): string => "Änderungen gelten ab der nächsten Generierung.";

export const ImageGenerationResults__image_generation_failed = (): string => 'Bilderzeugung fehlgeschlagen';

export const ImageGenerationResults__images_kept_on_screen = (): string => "Bilder auf diesem Bildschirm";

export const ImageGenerationResults__latest_generation = (): string => 'Letzte Generierung';

export const ImageGenerationResults__no_final_image_was_created = (): string => 'Bei diesem Versuch wurde kein fertiges Bild erstellt.';

export const ImageGenerationResults__previous_results = (): string => 'Vorherige Ergebnisse';

export const ImageGenerationResults__retry_saving = (): string => 'Speichern erneut versuchen';

export const ImageGenerationResults__return_to_opfs_to_retry = (): string => "Wechsle zurück zum OPFS-Speicher, um diese Generierungen erneut zu speichern.";

export const ImageGenerationResults__save_generation_history = (): string => 'Generierungsverlauf speichern';

export const ImageGenerationResults__saved_to_history = (): string => "Unter Meine Bilder gespeichert";

export const ImageGenerationResults__saving_history = (): string => 'Verlauf wird gespeichert…';

export const ImageGenerationResults__unsaved_generations = (): string => 'Nicht gespeicherte Generierungen';

export const ImageGenerationResults__view_diagnostics = (): string => 'Diagnose anzeigen';

export const ImageGenerationResults__view_in_my_images = (): string => "In Meine Bilder ansehen";

export const ImageGenerationSettings__auto = (): string => 'Automatisch';

export const ImageGenerationSettings__click_to_enter_specific_seed = (): string => 'Klicken, um einen bestimmten Seed einzugeben';

export const ImageGenerationSettings__create_image_experimental = (): string => 'Bild erstellen (Experimentell)';

export const ImageGenerationSettings__explicitly_generate_random_seed_in_browser_for_each_image = (): string => 'Für jedes Bild im Browser ausdrücklich einen zufälligen Seed erzeugen';

export const ImageGenerationSettings__height = (): string => 'Höhe';

export const ImageGenerationSettings__image_model = (): string => 'Bildmodell';

export const ImageGenerationSettings__jpeg = (): string => 'JPEG';

export const ImageGenerationSettings__no_tools_available_for_this_provider = (): string => 'Für diesen Anbieter sind keine Tools verfügbar';

export const ImageGenerationSettings__number_of_images = (): string => 'Anzahl der Bilder';

export const ImageGenerationSettings__original = (): string => 'Original';

export const ImageGenerationSettings__png = (): string => 'PNG';

export const ImageGenerationSettings__qty = (): string => 'Anz.';

export const ImageGenerationSettings__resolution = (): string => 'Auflösung';

export const ImageGenerationSettings__save_format = (): string => 'Speicherformat';

export const ImageGenerationSettings__seed = (): string => 'Seed';

export const ImageGenerationSettings__select_image_model = (): string => 'Bildmodell auswählen';

export const ImageGenerationSettings__steps = (): string => 'Schritte';

export const ImageGenerationSettings__swap_width_and_height = (): string => 'Breite und Höhe tauschen';

export const ImageGenerationSettings__webp = (): string => 'WebP';

export const ImageGenerationSettings__width = (): string => 'Breite';

export const ImageGenerationViewer__close_preview = (): string => 'Vorschau schließen';

export const ImageGenerationViewer__details = (): string => "Details and actions";

export const ImageGenerationViewer__image_preview = (): string => 'Bild anzeigen';

export const ImageGenerationViewer__next_image = (): string => 'Nächstes Bild';

export const ImageGenerationViewer__previous_image = (): string => 'Vorheriges Bild';

export const ImageGenerationViewer__reset_view = (): string => 'Bild einpassen';

export const ImageGenerationViewer__zoom_in = (): string => 'Vergrößern';

export const ImageGenerationViewer__zoom_out = (): string => 'Verkleinern';

export const ImageGenerationWorkspace__generate_without_saving = (): string => "In diesem Arbeitsbereich ohne Speichern generieren";

export const ImageHistoryImage__could_not_load_image = (): string => 'Das Bild konnte nicht geladen werden.';

export const ImageHistoryImage__image_unavailable = (): string => 'Diese Bilddatei ist nicht verfügbar.';

export const ImageHistoryImage__loading_image = (): string => 'Bild wird geladen…';

export const ImageHostModelDirectories__browser_storage = (): string => 'Browserspeicher (OPFS)';

export const ImageHostModelDirectories__browser_storage_unavailable = (): string => 'In diesem Browser können Modelle nicht in den Browserspeicher (OPFS) heruntergeladen werden.';

export const ImageHostModelDirectories__choose_folder_above_owner = (): string => 'Wähle den übergeordneten Ordner der Hugging-Face-Inhaberordner. Behalte die Dateipfade innerhalb jedes Repositorys bei.';

export const ImageHostModelDirectories__download_to = (): string => 'Herunterladen nach';

export const ImageHostModelDirectories__example_folder_layout = (): string => 'Beispielnamen für Ordner und Dateien';

export const ImageHostModelDirectories__folder_access = ({ access }: { access: 'readwrite' | 'read' | 'prompt' | 'missing' | 'error' | 'unsupported' }): string => ({
  readwrite: 'Lese- und Schreibzugriff',
  read: 'Schreibberechtigung erforderlich',
  prompt: 'Berechtigung erforderlich',
  missing: 'Ordner erneut auswählen',
  error: 'Ordner nicht verfügbar',
  unsupported: 'In diesem Browser oder Build nicht verfügbar',
})[access];

export const ImageHostModelDirectories__link_folder = (): string => 'Ordner verknüpfen';

export const ImageHostModelDirectories__linked_folder = (): string => 'Verknüpfter Ordner';

export const ImageHostModelDirectories__linked_folders = ({ count }: { count: number }): string => `Verknüpfte Ordner (${count})`;

export const ImageHostModelDirectories__linked_folders_unavailable = (): string => 'In diesem Browser oder Build können keine Ordner verknüpft werden.';

export const ImageHostModelDirectories__reconnect = (): string => 'Erneut verbinden';

export const ImageHostModelDirectories__unlink = (): string => 'Verknüpfung aufheben';

export const ImageHostModelDirectories__unlink_keeps_files = (): string => 'Beim Aufheben der Verknüpfung bleiben alle Dateien im Ordner erhalten.';

export const ImageInferenceLocation__compute_with = (): string => "Berechnen mit";

export const ImageInferenceLocation__connect_in_rpc_settings = (): string => "Stelle vor der Bilderzeugung ausdrücklich eine Verbindung in den Naidan RPC-Einstellungen her.";

export const ImageInferenceLocation__explicit_model_configuration = (): string => "Explizite Modellkonfiguration";

export const ImageInferenceLocation__list_remote_models = (): string => "Entfernte Modelle auflisten";

export const ImageInferenceLocation__refresh_connections = (): string => "Verbindungen aktualisieren";

export const ImageInferenceLocation__remote_model = (): string => "Entferntes Modell";

export const ImageInferenceLocation__remote_models_are_read_only = (): string => "Nur vorhandene Modelldateien auf dem anderen Gerät können ausgewählt werden. Downloads, Importe und Änderungen an dessen Einstellungen werden bewusst nicht angeboten.";

export const ImageInferenceLocation__this_device = (): string => "Dieses Gerät";

export const ImageInferenceLocation__use_configuration = (): string => "Diese Konfiguration verwenden";

export const ImageInfoDisplay__copy_prompt = (): string => 'Prompt kopieren';

export const ImageInfoDisplay__copy_seed = (): string => 'Seed kopieren';

export const ImageInfoDisplay__image_info = (): string => 'Bildinformationen';

export const ImageInfoDisplay__prompt = (): string => 'Prompt';

export const ImageInfoDisplay__seed = (): string => 'Seed';
