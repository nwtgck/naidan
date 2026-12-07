export const workflow__connection_permission = (): string => "Allow this model connection?";

export const workflow__connections_notice = (): string => "Connections are stored with the definition. Changing app settings does not rewrite them.";

export const workflow__content = (): string => "Content";

export const workflow__continue = (): string => "Continue";

export const workflow__continue_in_chat = (): string => "In neuen Chat kopieren";

export const workflow__continue_with_error_output = (): string => "Mit ok = false fortfahren";

export const workflow__continue_without_history_save = (): string => "Stop retrying the completion record? The saved start snapshot remains, but history will show that completion was not recorded.";

export const workflow__conversation = (): string => "Conversation";

export const workflow__copy_conversation_notice = (): string => "Das abgeschlossene Gespräch einschließlich Werkzeugergebnissen in einen neuen Chat kopieren? Der neue Chat verwendet die aktuellen Modelleinstellungen der Anwendung; Werkzeuge und automatische Titel sind deaktiviert. Die ursprünglichen Ergebnisse bleiben unverändert. Beim Kopieren laufen keine Modelle oder Werkzeuge.";

export const workflow__copy_snapshot_to_edit = (): string => "Copy snapshot to edit";

export const workflow__count = (): string => "Repeat count";

export const workflow__definition_name = (): string => "Workflow or part name";

export const workflow__delete = (): string => "Delete";

export const workflow__delete_run_history = (): string => "Delete this history record? The workflow and saved files will not be deleted.";

export const workflow__deny = (): string => "Deny";

export const workflow__discard = (): string => "Discard";

export const workflow__divide_numbers = (): string => 'Divide (÷)';

export const workflow__download_zip = (): string => "Download ZIP";

export const workflow__drag_step = (): string => "Drag to move this step";

export const workflow__drop_here = (): string => "Drop a step here";

export const workflow__duplicate = (): string => "Duplicate";

export const workflow__dynamic_connection_review_scope = (): string => "Diese Verbindung oder dieses Modell stammt aus einer Modellantwort, einer Datei, einer interaktiven Eingabe oder einer unbekannten Quelle. Erlaube genau diese Verbindung und dieses Modell nur für diesen Durchlauf. Künftige Durchläufe erfordern eine erneute Bestätigung.";

export const workflow__edit_base_json = (): string => "Festes JSON bearbeiten";

export const workflow__edit_reference = (): string => "Referenz bearbeiten";

export const workflow__else = (): string => "Otherwise";

export const workflow__empty_steps = (): string => "Add a step or paste a workflow definition in JSON.";

export const workflow__end_exclusive = (): string => "Endwert (ausgeschlossen)";

export const workflow__endpoint = (): string => "Endpoint";

export const workflow__equals = (): string => "Auf Gleichheit prüfen";

export const workflow__error = (): string => "Stop with an error";

export const workflow__execution_limits = (): string => 'Execution limits';

export const workflow__execution_limits_hint = (): string => 'Limits apply to the entire run, including nested loops. Reaching a limit fails the run; a loop’s stop condition ends it normally.';

export const workflow__experimental_notice = (): string => "This feature is experimental. Future Naidan updates may make saved workflows unreadable. Keep important generated files separately.";

export const workflow__export_definition = (): string => "Export definition";

export const workflow__export_secret_warning = (): string => "The definition may include connection URLs, authentication headers, prompts and file references. Export only to a trusted location.";

export const workflow__expression = (): string => "Ausdruck";

export const workflow__fail_on_incomplete_audio = (): string => "Ohne Ausgabe unvollständiger Audiodaten fehlschlagen";

export const workflow__failed = (): string => "Failed";

export const workflow__file_name = (): string => "Dateiname";

export const workflow__finalizing_history = (): string => "Saving results and history…";

export const workflow__fixed_choices = (): string => "Feste Auswahlmöglichkeiten";

export const workflow__fixed_connection_review_scope = (): string => "Diese feste Verbindung wurde in dieser Bearbeitungssitzung noch nicht bestätigt. Die Erlaubnis gilt für genau diese Verbindung und dieses Modell aus festen Werten, bis ein anderer Workflow oder eine JSON-Definition geöffnet, die Bestätigungen gelöscht oder die Seite neu geladen wird. Dynamisch ermittelte Ziele sind nicht eingeschlossen.";

export const workflow__fixed_value = (): string => "Fester Wert";

export const workflow__folder = (): string => "Folder";

export const workflow__folder_permission = (): string => "Allow access to this folder?";

export const workflow__for_each = (): string => "For each item";

export const workflow__forget_model_connection_reviews = (): string => "Bestätigte Modellverbindungen zurücksetzen";

export const workflow__format = (): string => "Format";

export const workflow__format_number = (): string => "Zahl formatieren";

export const workflow__get_field = (): string => "Feld abrufen";

export const workflow__graph = (): string => "Dependencies";

export const workflow__graph_add = (): string => "Add Step in this scope";

export const workflow__graph_body = (): string => "Loop body";

export const workflow__graph_connect = (): string => "Connect an input";

export const workflow__graph_current = (): string => "Current expression";

export const workflow__graph_destination = (): string => "Destination scope";

export const workflow__graph_drag = (): string => "Drag to move this Step";

export const workflow__graph_drop = (): string => "Drop here to append";

export const workflow__graph_edit_notice = (): string => "Steps run from top to bottom. Solid curves show data references; dashed lines show execution order. Open a loop or branch to edit its contents.";

export const workflow__graph_else = (): string => "When false";

export const workflow__graph_empty = (): string => "This scope has no Steps. Add a Step here.";

export const workflow__graph_input = (): string => "Input expression";

export const workflow__graph_move = (): string => "Move selected Step";

export const workflow__graph_move_notice = (): string => "Moves preserve order and references. A move that introduces an invalid reference or type is rejected.";

export const workflow__graph_next = (): string => "Next page";

export const workflow__graph_no_inputs = (): string => "This Step has no connectable expressions yet. Add an input in the inspector.";

export const workflow__graph_no_sources = (): string => "No compatible output is available here. Add an earlier Step or edit this expression in the inspector.";

export const workflow__graph_page_notice = (): string => "The diagram shows up to 40 Steps and 200 reference curves per page. All inputs, including references outside this page, remain available in the connection editor.";

export const workflow__graph_position = (): string => "Insert before position (1 = first)";

export const workflow__graph_previous = (): string => "Previous page";

export const workflow__graph_replace_notice = (): string => "Apply replaces the selected expression, not the whole Step. Undo restores it. Edit the expression in the inspector to use a fixed value again.";

export const workflow__graph_root = (): string => "Workflow root";

export const workflow__graph_scope = (): string => "Displayed scope";

export const workflow__graph_source = (): string => "Available output";

export const workflow__graph_then = (): string => "When true";

export const workflow__graph_unknown_type = (): string => "This output has a dynamic type. The input is checked again during execution.";

export const workflow__greater_than = (): string => 'Greater than (>)';

export const workflow__header_names_values_hidden = (): string => "Header-Namen (Werte ausgeblendet)";

export const workflow__historical_tool_call = (): string => "Früherer Werkzeugaufruf";

export const workflow__historical_tool_result = (): string => "Früheres Werkzeugergebnis";

export const workflow__history_contains_private_data = (): string => "This local snapshot may contain prompts and connection settings. Review it before sharing.";

export const workflow__history_preview_notice = (): string => "Only the last 200 step entries and up to 4,096 characters per preview are recorded here. Full exported outputs are in the result folder.";

export const workflow__history_save_failed = (): string => "Run history could not be saved. Retry before starting another run.";

export const workflow__if = (): string => "Condition";

export const workflow__image_connection_permission = (): string => "Dieses lokale Bildmodell zulassen?";

export const workflow__image_generation = (): string => "Bilderzeugung";

export const workflow__image_inputs = (): string => "Bildeingaben";

export const workflow__image_inputs_help = (): string => "Verbinden Sie binäre PNG-, JPEG- oder WebP-Ausgaben. Bis zu acht Referenzbilder; 16 MiB je Datei, 64 MiB insgesamt, 8.192 Pixel pro Seite und 16.777.216 Pixel insgesamt. Animierte Bilder werden abgelehnt. Das Modell muss Bildeingaben unterstützen.";

export const workflow__image_model_selection_help = (): string => "Aktualisieren zeigt nur lokale Dateien an. Übernehmen Sie die Auswahl, um Hauptmodell, Komponenten und Adapter festzulegen. Bei der Ausführung werden fehlende Dateien weder ersetzt noch Modelle heruntergeladen.";

export const workflow__image_outputs_help = (): string => "image ist eine binäre PNG-Ausgabe; metadata enthält Abmessungen und den angeforderten Seed. Speichern Sie Bilder innerhalb einer Schleife, statt Binärdaten in JSON zu sammeln. Beim Stoppen wird das unvollständige Bild verworfen.";

export const workflow__image_strength = (): string => "Stärke der Umwandlung";

export const workflow__incompatible_value = (): string => "Dieser Wert passt hier nicht. Wähle eine passende Quelle.";

export const workflow__increment = (): string => "Schrittweite";

export const workflow__initial_image = (): string => "Ausgangsbild";

export const workflow__initial_value = (): string => "Anfangswert";

export const workflow__input = (): string => "Input";

export const workflow__input_preview = (): string => "An das Modell gesendete Eingabe";

export const workflow__input_response = (): string => "Response";

export const workflow__insert_part = (): string => "Insert part";

export const workflow__interrupted = (): string => "Unterbrochen";

export const workflow__interrupted_run_notice = (): string => "Dieser Verlauf wurde als unterbrochen markiert. Vorschauen zeigen den zuletzt gespeicherten Fortschritt, nicht unbedingt die letzte abgeschlossene Aktion. Es wurden keine Schritte fortgesetzt oder temporären Dateien wiederhergestellt.";

export const workflow__interruption_recorded_at = (): string => "Unterbrechung erfasst am";

export const workflow__iterable_hint = (): string => "Wähle eine Liste oder Zahlenfolge. Die Elemente werden der Reihe nach verarbeitet.";

export const workflow__join_text = (): string => "Text verbinden";

export const workflow__json = (): string => "JSON";

export const workflow__json_notice = (): string => "Edit the workflow definition, not storage metadata. Apply to update the form.";

export const workflow__keep_incomplete_audio = (): string => "Unvollständiges Audio behalten und als unvollständig markieren";

export const workflow__key = (): string => "Key";

export const workflow__language_code = (): string => "Sprachcode";

export const workflow__last_saved_progress = (): string => "Zuletzt gespeicherter Fortschritt";

export const workflow__latest_run = (): string => "Latest run";

export const workflow__less_than = (): string => 'Less than (<)';

export const workflow__limits_apply_next_run = (): string => 'Changes apply to the next run, not the run in progress.';

export const workflow__literal_json = (): string => "Fixed JSON value";

export const workflow__literal_text = (): string => "Fixed text";

export const workflow__live_image_preview = (): string => "Vorschau während der Bildgenerierung";

export const workflow__loading = (): string => "Loading…";

export const workflow__local_audio_help = (): string => "Audio mit einem lokal gespeicherten llama.cpp-browser-Modell erzeugen. Die Modellsuche liest nur lokale Metadaten; sie lädt kein Modell herunter oder zur Inferenz.";

export const workflow__local_image_help = (): string => "Erzeugt ein Bild mit stable-diffusion.cpp browser. Verwenden Sie eine Schleife für mehrere Prompts oder Seeds. Die Modelle müssen bereits in der lokalen Modellbibliothek verfügbar sein.";

export const workflow__local_image_unavailable = (): string => "Die lokale Bilderzeugung ist in dieser Version nicht verfügbar. Sie können diesen Schritt weiterhin bearbeiten.";

export const workflow__loop_index = (): string => "Loop index (zero-based)";

export const workflow__loop_item = (): string => "Current loop item";

export const workflow__loop_state = (): string => "Loop state";

export const workflow__loop_stop_hint = (): string => 'Use this iteration’s outputs or incoming state. When true, save this iteration’s result and next state, then stop this loop successfully.';

export const workflow__mark_interrupted = (): string => "Als unterbrochen markieren";

export const workflow__mark_interrupted_notice = (): string => "Diesen Lauf als unterbrochen markieren? Nur der zuletzt gespeicherte Fortschritt bleibt erhalten. Es werden keine Schritte fortgesetzt oder wiederholt, keine temporären Dateien wiederhergestellt und keine Auswirkungen rückgängig gemacht. Erfasst wird der Zeitpunkt dieser Markierung, nicht der unbekannte Zeitpunkt des Abbruchs.";

export const workflow__max_tokens = (): string => "Maximum completion tokens";

export const workflow__model = (): string => "Model connection";

export const workflow__model_candidates_failed = (): string => "Modellvorschläge konnten nicht geladen werden. Eine Modell-ID kann direkt eingegeben werden.";

export const workflow__model_id = (): string => "Model ID";

export const workflow__model_tools = (): string => "Vom Modell gewählte Werkzeuge";

export const workflow__model_tools_folder_help = (): string => "Die Shell kann nur diesen Ordner unter /workspace verwenden. Chatdaten und globale Einbindungen werden nicht übernommen.";

export const workflow__model_tools_notice = (): string => "Das Modell kann aktivierte Werkzeuge aufrufen. Jede Wikipedia-Anfrage und jedes Shell-Skript wird einzeln bestätigt. Frühere Aufrufe werden nicht erneut ausgeführt.";

export const workflow__more_results = (): string => "Weitere Ergebnisse anzeigen";

export const workflow__move_down = (): string => "Move down";

export const workflow__move_up = (): string => "Move up";

export const workflow__multiply_numbers = (): string => 'Multiply (×)';

export const workflow__name = (): string => "Name";

export const workflow__negate_condition = (): string => 'Invert a condition';

export const workflow__new_part = (): string => "New part";

export const workflow__new_sample = (): string => "Example: sequential prompts";

export const workflow__new_workflow = (): string => "New workflow";

export const workflow__next_value = (): string => "Wert für die nächste Wiederholung";

export const workflow__no_documents = (): string => "No saved workflows or parts.";

export const workflow__no_end = (): string => "Ohne Endwert";

export const workflow__no_results = (): string => "No execution results yet.";

export const workflow__no_run_history = (): string => "No run history yet. Run a workflow to record its snapshot.";

export const workflow__not_empty = (): string => "Auf nicht leer prüfen";

export const workflow__not_selected = (): string => "Not selected";

export const workflow__number = (): string => "Zahl";

export const workflow__number_range = (): string => "Zahlenfolge";

export const workflow__object = (): string => "Objekt";

export const workflow__on_conflict = (): string => "When the file exists";

export const workflow__open_folder = (): string => "Open folder";

export const workflow__open_results = (): string => "Open results folder";

export const workflow__operation = (): string => 'Operation';

export const workflow__output = (): string => "Output name";

export const workflow__output_preview = (): string => "Ausgabe";

export const workflow__overwrite = (): string => "Overwrite";

export const workflow__page_id = (): string => "Seiten-ID";

export const workflow__parameters = (): string => "Generierungseinstellungen";

export const workflow__parse_json = (): string => "Parse JSON";

export const workflow__part_copy_notice = (): string => "Parts are copied on insertion. External references must be assigned in the destination workflow.";

export const workflow__partial_json = (): string => "Set this step with partial JSON";

export const workflow__partial_notice = (): string => "Only supplied fields are merged; arrays are replaced. Step identity and type stay unchanged.";

export const workflow__parts = (): string => "Saved parts";

export const workflow__path = (): string => "Relative path";

export const workflow__preview_interval = (): string => "Vorschauintervall in Schritten";

export const workflow__preview_limit = (): string => "The log keeps the most recent 200 steps and short previews. Save full results with file-output steps.";

export const workflow__preview_max_edge = (): string => "Maximale Vorschaukantenlänge";

export const workflow__preview_notice = (): string => "Dies ist eine vorläufige Vorschau, kein fertiges Ergebnis. Sie wird weder gespeichert noch exportiert.";

export const workflow__preview_start = (): string => "Erster Vorschauschritt";

export const workflow__range_limits_hint = (): string => "Offene Zahlenfolgen enden beim Abbruch oder Erreichen eines Ausführungslimits.";

export const workflow__read_file = (): string => "Read file";

export const workflow__read_only = (): string => "Nur lesen";

export const workflow__read_write = (): string => "Lesen und schreiben";

export const workflow__reasoning_part = (): string => "Überlegungen";

export const workflow__redo = (): string => "Redo";

export const workflow__reference_images = (): string => "Referenzbilder";

export const workflow__refresh = (): string => "Refresh list";

export const workflow__refresh_image_models = (): string => "Lokale Bildmodelle aktualisieren";

export const workflow__remainder = (): string => 'Remainder (%)';

export const workflow__remove_reference = (): string => "Festen Wert verwenden";

export const workflow__repeat = (): string => "Repeat";

export const workflow__request_input = (): string => "Request input";

export const workflow__result_files_unavailable = (): string => "Result files are no longer available. The workflow snapshot and recorded previews remain.";

export const workflow__result_unavailable = (): string => "Dieses Ergebnis ist nicht verfügbar oder überschreitet das Anzeigelimit.";

export const workflow__result_view_limit = (): string => "Medien werden erst beim Öffnen geladen: Bilder bis 16 MiB, Audio bis 64 MiB. Text- und Gesprächsansichten sind auf 2 MiB begrenzt. Größere Ergebnisse sind über Dateien oder ZIP verfügbar.";

export const workflow__results = (): string => "Execution results";

export const workflow__retry_history_save = (): string => "Retry saving history";

export const workflow__role = (): string => "Role";

export const workflow__run = (): string => "Run sequentially";

export const workflow__run_activity_cannot_be_verified = (): string => "Der Besitzer dieses Laufs kann nicht verifiziert werden. Er könnte noch in einem anderen Tab oder einer älteren Version aktiv sein. Das Öffnen des Verlaufs setzt ihn nicht fort.";

export const workflow__run_has_no_active_owner = (): string => "Für diesen gespeicherten Lauf wurde kein aktiver Besitzer gefunden. Er kann als unterbrochen markiert werden; vor dem Speichern wird erneut geprüft.";

export const workflow__run_history = (): string => "Run history";

export const workflow__run_is_active_or_awaiting_save = (): string => "Aktiv oder wartet auf Verlaufsspeicherung";

export const workflow__run_notice = (): string => "Jede Ausführung verwendet eine feste Kopie der Definition. Bei OPFS-Speicherung werden der Snapshot und begrenzte Vorschauen im Verlauf gespeichert. Ergebnisdateien sind temporär, bis sie ausdrücklich gespeichert oder heruntergeladen werden. Ein Neuladen beendet die Ausführung; sie wird nicht automatisch fortgesetzt.";

export const workflow__run_part_notice = (): string => "A saved part is a reusable selection of steps, not a standalone workflow. Insert it into a workflow to run it.";

export const workflow__run_snapshot = (): string => "Workflow at run start";

export const workflow__running = (): string => "Running";
