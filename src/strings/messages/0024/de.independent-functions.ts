export const workflow__runtime_type_check = (): string => "Der Typ wird geprüft, sobald der Wert vorliegt.";

export const workflow__save = (): string => "Save";

export const workflow__save_as_part = (): string => "Save selected steps as a part";

export const workflow__save_copy = (): string => "Save a copy";

export const workflow__save_error = (): string => "Could not complete the operation.";

export const workflow__saved = (): string => "Saved";

export const workflow__saving_unavailable = (): string => "Saving workflows requires OPFS storage and Web Locks. You can still edit and export the definition.";

export const workflow__search_query = (): string => "Suchbegriff";

export const workflow__select_models = (): string => "Modelle auswählen";

export const workflow__select_step = (): string => "Select a step to configure its inputs.";

export const workflow__selected = (): string => "Selected";

export const workflow__settings = (): string => "Step settings";

export const workflow__share_structure = (): string => "Nur Struktur exportieren";

export const workflow__share_structure_notice = (): string => "Entfernt eingegebene Inhalte, Namen, Modellverbindungen, Ordnerverweise und Werkzeugargumente. Referenzen und Steuerstruktur bleiben mit neuen Kennungen erhalten. Dies ist eine Vorlage, keine ausführbare Sicherung. Vor dem Teilen prüfen.";

export const workflow__shell_mount_notice = (): string => "Eine neue Shell verwendet nur den ausgewählten Ordner unter /workspace. Andere Naidan-Ordner und Chatdateien werden nicht eingebunden.";

export const workflow__shell_script = (): string => "Shell-Skript";

export const workflow__shell_timeout_milliseconds = (): string => "Shell-Zeitlimit (Millisekunden)";

export const workflow__source = (): string => "Source";

export const workflow__start_value = (): string => "Startwert";

export const workflow__state_notice = (): string => "Loop state, emitted items and branch outputs can be configured in the step JSON.";

export const workflow__stderr_limit_bytes = (): string => "Standardfehlerlimit (Bytes)";

export const workflow__stdout_limit_bytes = (): string => "Standardausgabelimit (Bytes)";

export const workflow__step_executions = (): string => 'Step executions';

export const workflow__step_reference = (): string => "Step output";

export const workflow__steps = (): string => "Steps";

export const workflow__stop = (): string => "Stop generation";

export const workflow__stop_after_iteration = (): string => 'Stop after this iteration when';

export const workflow__stop_on_tool_failure = (): string => "Mit Fehler stoppen";

export const workflow__structured_input = (): string => "Structured input (JSON)";

export const workflow__subtract_numbers = (): string => 'Subtract (−)';

export const workflow__system_prompt = (): string => "System prompt override";

export const workflow__temperature = (): string => "Temperature";

export const workflow__temporary_results_notice = (): string => "Result files use temporary storage and may expire. This snapshot remains available for copying even after the files are gone.";

export const workflow__text_generation = (): string => "Generate text";

export const workflow__text_preview_unavailable = (): string => "Die Ausgabe ist kein gültiger UTF-8-Text. Verwenden Sie stattdessen die Binärausgabe.";

export const workflow__then = (): string => "When true";

export const workflow__time_limit = (): string => 'Time limit';

export const workflow__timeout_includes_waiting = (): string => 'Includes time spent waiting for input and permission. Completed outputs remain available after the time limit.';

export const workflow__timeout_seconds = (): string => 'Time limit (seconds)';

export const workflow__tool = (): string => "Werkzeug";

export const workflow__tool_arguments = (): string => "Werkzeugargumente";

export const workflow__tool_call_id = (): string => "Kennung des Werkzeugaufrufs";

export const workflow__tool_call_limit = (): string => "Maximale Werkzeugaufrufe";

export const workflow__tool_failure_policy = (): string => "Bei einem Werkzeugfehler";

export const workflow__tool_history_notice = (): string => "Diese Teile beschreiben frühere Aufrufe und Ergebnisse. Die Kennungen müssen zusammenpassen. Sie erteilen keine Berechtigungen und führen keine Werkzeuge aus.";

export const workflow__tool_name = (): string => "Werkzeugname";

export const workflow__tool_permission = (): string => "Diesen Werkzeugaufruf erlauben?";

export const workflow__tool_permission_notice = (): string => "Prüfen Sie die folgenden Argumente. Die Erlaubnis gilt nur für diesen Aufruf. Bereits erfolgte Shell-Änderungen werden durch Stoppen nicht rückgängig gemacht.";

export const workflow__tool_raw_arguments = (): string => "Ursprünglicher Argumenttext";

export const workflow__tool_result_code = (): string => "Werkzeugfehlercode";

export const workflow__tool_result_status = (): string => "Status des Werkzeugergebnisses";

export const workflow__tool_round_limit = (): string => "Maximale Generierungsrunden";

export const workflow__tools_notice = (): string => "Tool calls, image generation, audio generation and assistant-prefix continuation are not integrated in this editor yet.";

export const workflow__total_loop_iterations = (): string => 'Total loop iterations';

export const workflow__undo = (): string => "Undo";

export const workflow__unfinished_run = (): string => "Completion was not recorded";

export const workflow__unreadable_history = (): string => "Some history records could not be read. Their files have been kept.";

export const workflow__unsaved = (): string => "Unsaved changes";

export const workflow__untitled = (): string => "Untitled workflow";

export const workflow__use_current_model = (): string => "Use current connection settings";

export const workflow__use_default_limits = (): string => 'Use default limits';

export const workflow__validation = (): string => "Check before running";

export const workflow__value = (): string => "Value";

export const workflow__value_evaluations = (): string => 'Value evaluations';

export function workflow__value_sources({ sources }: { sources: readonly ('definition' | 'tool_output' | 'model_output' | 'file_input' | 'interactive_input' | 'unknown')[] }): string {
  const labels = {
    tool_output: 'Werkzeugergebnis',
    definition: "Feste Definition",
    model_output: "Modellantwort",
    file_input: "Datei",
    interactive_input: "Interaktive Eingabe",
    unknown: "Unbekannt",
  };
  return "Wertquellen: " + sources.map(source => labels[source]).join(', ');
}

export const workflow__view_result = (): string => "Ergebnis anzeigen";

export const workflow__waiting = (): string => "Waiting for input";

export const workflow__workflows = (): string => "Workflows";

export const workflow__write_file = (): string => "Write file";

export const workflow__written_files = (): string => "Files saved during this run. Downloads capture their contents when first opened.";

export const AppSidebar__new_studio_session = (): string => 'Neue Sitzung';

export const AudioDrama__acting_direction = (): string => 'Regieanweisung';

export const AudioDrama__add = (): string => 'Hinzufügen';

export const AudioDrama__add_line = (): string => 'Zeile hinzufügen';

export const AudioDrama__calmly = (): string => 'Ruhig';

export const AudioDrama__cast = (): string => 'Figuren';

export const AudioDrama__character = (): string => 'Figur';

export const AudioDrama__character_number = ({ number }: { number: number }): string => `Figur ${number}`;

export const AudioDrama__cheerfully = (): string => 'Fröhlich';

export const AudioDrama__choose_a_new_voice = (): string => 'Neue Stimme wählen';

export const AudioDrama__choose_automatically = (): string => 'Automatisch auswählen';

export const AudioDrama__choose_matching_model = (): string => 'Wähle Drama 3 für das ganze Skript oder ein Sprachsynthesemodell für einzelne Zeilen.';

export const AudioDrama__choose_voices_for = ({ names }: { names: string }): string => `Wähle eine gespeicherte Stimme für ${names}.`;

export const AudioDrama__confused = (): string => 'Verwirrt';

export const AudioDrama__could_not_mix_lines = (): string => 'Die Zeilen konnten nicht kombiniert werden. Prüfe die Audiodaten und die Länge des Skripts.';

export const AudioDrama__delete_line = (): string => 'Zeile löschen';

export const AudioDrama__direction = (): string => 'Regie';

export const AudioDrama__direction_for_line = ({ number }: { number: number }): string => `Regieanweisung für Zeile ${number}`;

export const AudioDrama__download_and_generate = (): string => 'Herunterladen und generieren';

export const AudioDrama__edited = (): string => 'Geändert';

export const AudioDrama__enter_a_line = (): string => 'Zeile eingeben…';

export const AudioDrama__first_sixteen_characters = (): string => 'Drama 3 unterstützt die ersten 16 Figuren. Weise die übrigen Zeilen neu zu.';

export const AudioDrama__forcefully = (): string => 'Kraftvoll';

export const AudioDrama__generate_all = (): string => 'Alles generieren';

export const AudioDrama__generate_line = (): string => 'Zeile generieren';

export const AudioDrama__generating = (): string => 'Wird generiert…';

export const AudioDrama__generating_audio = (): string => 'Audio wird generiert';

export const AudioDrama__go_to_line = (): string => 'Zur Zeile springen';

export const AudioDrama__last_generated_audio = (): string => 'Wiedergabe und Export verwenden das zuletzt generierte Audio. Neue Zeilen und Änderungen sind noch nicht enthalten.';

export const AudioDrama__laughing = (): string => 'Lachend';

export const AudioDrama__line = ({ number }: { number: number }): string => `Zeile ${number}`;

export const AudioDrama__line_by_line = (): string => 'Zeilenweise';

export const AudioDrama__line_count = ({ count }: { count: number }): string => count === 1 ? '1 Zeile' : `${count} Zeilen`;

export const AudioDrama__loading_session = (): string => 'Sitzung wird geladen…';

export const AudioDrama__model_selects_the_voice = (): string => 'Modell wählt Stimme';

export const AudioDrama__move_down = (): string => 'Nach unten';

export const AudioDrama__move_up = (): string => 'Nach oben';

export const AudioDrama__name = (): string => 'Name';

export const AudioDrama__new_script = (): string => 'Neues Skript';

export const AudioDrama__no_reference = (): string => 'Ohne Referenz';

export const AudioDrama__pause_after_line = ({ number }: { number: number }): string => `Pause nach Zeile ${number}`;

export const AudioDrama__play_line = (): string => 'Zeile abspielen';

export const AudioDrama__preparing_voice = (): string => 'Stimme wird vorbereitet…';

export const AudioDrama__preview_voice = (): string => 'Stimme anhören';

export const AudioDrama__regenerate = (): string => 'Erneut generieren';

export const AudioDrama__save_a_voice_first = (): string => 'Speichere bei der Audioerzeugung eine Stimme und weise sie den Figuren zu.';

export const AudioDrama__save_audio = (): string => 'Audio speichern';

export const AudioDrama__script = (): string => 'Skript';

export const AudioDrama__script_voice = (): string => 'Stimme im Skript';

export const AudioDrama__seconds = ({ seconds }: { seconds: string }): string => `${seconds} s`;

export const AudioDrama__select_a_speech_model = (): string => 'Wähle ein unterstütztes Sprachmodell.';

export const AudioDrama__select_voice = (): string => 'Stimme auswählen';

export const AudioDrama__slowly = (): string => 'Langsam';

export const AudioDrama__stop_preview = (): string => 'Vorschau stoppen';

export const AudioDrama__surprised = (): string => 'Überrascht';

export const AudioDrama__timeline = (): string => 'Zeitleiste';

export const AudioDrama__use_a_line_or_sample = (): string => 'Eine passende Zeile dient als Stimmreferenz. Fehlt eine solche Zeile, wird eine separate Hörprobe erzeugt.';

export const AudioDrama__use_this_voice = (): string => 'Die Stimme dieser Zeile für die Figur verwenden';

export const AudioDrama__voice_for = ({ name }: { name: string }): string => `Stimme für ${name}`;

export const AudioDrama__whisper = (): string => 'Flüsternd';

export const AudioDrama__whole_script = (): string => 'Ganzes Skript';

export const AudioTarget__compute_with = (): string => 'Berechnen auf';

export const AudioTarget__connect_in_rpc_settings = (): string => 'Verbinde dich in den Naidan RPC-Einstellungen mit dem ausgewählten Gerät.';

export const AudioTarget__connection_unavailable = (): string => 'Naidan RPC-Verbindung nicht verfügbar';

export const AudioTarget__could_not_check_permissions = (): string => 'Die Berechtigungen auf dem ausgewählten Gerät konnten nicht bestätigt werden. Aktualisiere die Modellliste und versuche es erneut.';

export const AudioTarget__could_not_load_models = (): string => 'Die Modellliste konnte nicht geladen werden. Prüfe die Verbindung und die Berechtigungen und aktualisiere die Liste.';

export const AudioTarget__input_sent_to_selected_device = (): string => 'Beim Start wird deine Eingabe an das ausgewählte Gerät gesendet.';

export const AudioTarget__loading_models = (): string => 'Modellliste wird geladen…';

export const AudioTarget__local_audio_unavailable_in_portable_html = (): string => 'Die portable HTML-Version kann auf diesem Gerät kein Audio verarbeiten. Verwende Naidan RPC oder öffne die gehostete Version.';

export const AudioTarget__no_models_available = (): string => 'Auf dem ausgewählten Gerät stehen keine Modelle für diese Aufgabe zur Verfügung.';

export const AudioTarget__not_allowed_on_selected_device = (): string => 'Das ausgewählte Gerät erlaubt diese Aufgabe nicht. Prüfe dort die Naidan RPC-Berechtigungen und aktualisiere die Modellliste.';

export const AudioTarget__refresh_models = (): string => 'Modellliste aktualisieren';

export const AudioTarget__this_device = (): string => 'Diesem Gerät';

export const DramaScriptDialog__actor_voice = ({ name, voice }: { name: string; voice: string }): string => `${name} (${voice})`;

export const DramaScriptDialog__apply_to_script = (): string => 'Auf Skript anwenden';

export const DramaScriptDialog__applying_replaces_takes = (): string => (
  'Beim Anwenden wird erzeugtes Audio entfernt. Wähle „Als neues Skript öffnen“, um es zu behalten.'
);

export const DramaScriptDialog__bulk_edit = (): string => 'Alle bearbeiten';

export const DramaScriptDialog__close = (): string => 'Schließen';

export const DramaScriptDialog__copied = (): string => 'Kopiert';

export const DramaScriptDialog__copy = (): string => 'Kopieren';

export const DramaScriptDialog__copy_manually = (): string => 'Kopiere das markierte Skript manuell.';

export const DramaScriptDialog__edit_entire_script = (): string => 'Gesamtes Skript bearbeiten';

export const DramaScriptDialog__edit_raw_drama_3 = (): string => 'Drama 3-Quelltext bearbeiten';

export const DramaScriptDialog__edit_script_formats = (): string => 'JSONL, JSON, YAML oder Drama 3-Quelltext bearbeiten';

export const DramaScriptDialog__example_line = (): string => (
  '{"speaker":"Mina","text":"Hörst du mich?","instructions":"Flüstern","pause":0.5}'
);

export const DramaScriptDialog__generate_per_line = (): string => 'Zeilenweise generieren';

export const DramaScriptDialog__generate_together = (): string => 'Zusammen generieren';

export const DramaScriptDialog__keep_cues_in_speaker_lines = (): string => (
  'Sprecher-Tags beginnen eine neue Dialogzeile. Regieanweisungen bleiben im Text.'
);

export const DramaScriptDialog__line_count = ({ count }: { count: number }): string => count === 1 ? '1 Zeile' : `${count} Zeilen`;

export const DramaScriptDialog__open_as_new_script = (): string => 'Als neues Skript öffnen';

export const DramaScriptDialog__script_data = (): string => 'Skriptdaten';

export const DramaScriptDialog__script_formats = (): string => 'JSONL, JSON, YAML oder Drama 3-Quelltext';

export const DramaScriptDialog__speaker_and_text_help = (): string => (
  'Gib unter speaker die Figur und unter text die Dialogzeile an. Gleiche Namen gehören zur selben Rolle. Verwende instructions für Regieanweisungen und pause für die Pause in Sekunden nach der Zeile.'
);

export const DramaScriptDialog__speaker_number = ({ name, number }: { name: string; number: number }): string => (
  `${name} (Sprecher ${number})`
);

export const ExportOptions__check_subtitle_times = (): string => 'Prüfe die Start- und Endzeiten der einzelnen Untertitel.';

export const ExportOptions__could_not_export_file = (): string => 'Die Datei konnte nicht exportiert werden.';

export const ExportOptions__export = (): string => 'Exportieren';

export const ExportOptions__file_name = (): string => 'Dateiname';

export const ExportOptions__plain_text = (): string => 'Nur Text';

export const LlamaCppBrowserGenerationPreferences__disabled = (): string => "Deaktiviert";

export const LlamaCppBrowserGenerationPreferences__image_input = (): string => "Bildeingabe";

export const LlamaCppBrowserGenerationPreferences__inherit = ({ value }: { value: string | undefined }): string => value === undefined ? "Übernehmen" : "Übernehmen: " + value;

export const LlamaCppBrowserGenerationPreferences__mtp_support_is_pending = (): string => "Die Chat-Unterstützung für MTP ist in Vorbereitung. Die Einstellung wird gespeichert.";

export const LlamaCppBrowserGenerationPreferences__multi_token_prediction = (): string => "Mehrtoken-Vorhersage (MTP)";

export const LlamaCppBrowserGenerationPreferences__when_available = (): string => "Wenn verfügbar";

export const LlamaCppBrowserGlobalGenerationPreferences__could_not_save = (): string => "Die Einstellungen konnten nicht gespeichert werden.";

export const MediaSessions__delete_session = (): string => 'Sitzung löschen';

export const MediaSessions__delete_session_and_its_contents = ({ name }: { name: string }): string => `„${name}“ und alle Inhalte löschen? Diese Aktion lässt sich nicht rückgängig machen.`;

export const MediaSessions__sessions = (): string => 'Sitzungen';

export const MediaSource__change = (): string => 'Ändern';

export const MediaSource__choose_file = (): string => 'Datei auswählen';

export const MediaSource__drop_an_audio_file = (): string => 'Audiodatei hier ablegen';

export const MediaSource__drop_an_audio_or_video_file = (): string => "Audio- oder Videodatei hier ablegen";

export const MediaSource__drop_here = (): string => 'Hier ablegen';

export const NaidanRpcTab__audio_enhancement = (): string => 'Audioverbesserung';

export const NaidanRpcTab__speech_recognition = (): string => 'Spracherkennung';

export const NaidanRpcTab__speech_synthesis = (): string => 'Sprachsynthese';

export const NaidanRpcTab__voice_conversation = (): string => 'Sprachdialog';

export const Narration__add = (): string => 'Hinzufügen';

export const Narration__add_reference_audio_or_gguf = (): string => 'Referenzaudio oder Stimmen-GGUF hinzufügen';

export const Narration__advanced_settings = (): string => 'Erweiterte Einstellungen';

export const Narration__audio_generation = (): string => 'Audiogenerierung';

export const Narration__built_in_voice = (): string => 'Im Modell enthaltene Stimme';

export const Narration__character_count = ({ count }: { count: number }): string => String(count) + ' Zeichen';

export const Narration__choose_a_reference_file = (): string => 'Wähle eine Referenzdatei aus.';

export const Narration__choose_reference_file_again = (): string => 'Wähle die Referenzdatei erneut aus, um Audio zu erzeugen.';

export const Narration__clear_text = (): string => 'Text löschen';

export const Narration__create_a_new_voice = (): string => 'Neue Stimme erstellen';

export const Narration__download_and_generate = (): string => 'Herunterladen und erzeugen';

export const Narration__downloading_model = (): string => 'Modell wird heruntergeladen';
