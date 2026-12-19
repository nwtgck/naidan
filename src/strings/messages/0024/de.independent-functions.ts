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

export const LlamaCppBrowserGenerationPreferences__disabled = (): string => "Deaktiviert";

export const LlamaCppBrowserGenerationPreferences__image_input = (): string => "Bildeingabe";

export const LlamaCppBrowserGenerationPreferences__inherit = ({ value }: { value: string | undefined }): string => value === undefined ? "Übernehmen" : "Übernehmen: " + value;

export const LlamaCppBrowserGenerationPreferences__mtp_support_is_pending = (): string => "Die Chat-Unterstützung für MTP ist in Vorbereitung. Die Einstellung wird gespeichert.";

export const LlamaCppBrowserGenerationPreferences__multi_token_prediction = (): string => "Mehrtoken-Vorhersage (MTP)";

export const LlamaCppBrowserGenerationPreferences__when_available = (): string => "Wenn verfügbar";

export const LlamaCppBrowserGlobalGenerationPreferences__could_not_save = (): string => "Die Einstellungen konnten nicht gespeichert werden.";

export const llamaCppBrowserChatPreferences__image_disabled_input = (): string => "Die Bildeingabe ist in diesem Chat deaktiviert. Entferne die Bilder oder erlaube die Bildeingabe in den Chat-Einstellungen.";

export const llamaCppDiagnostics__checking_shared_worker = (): string => "SharedWorker wird geprüft…";

export const llamaCppDiagnostics__diagnostics_worker = (): string => "Diagnose-Worker";

export const llamaCppDiagnostics__latest_completed_result = (): string => "Letztes abgeschlossenes Ergebnis";

export const llamaCppDiagnostics__partial_results = (): string => "Teilergebnisse";

export const llamaCppDiagnostics__results_by_model = (): string => "Ergebnisse nach Modell";

export const llamaCppDiagnostics__shared_worker_could_not_start = (): string => "SharedWorker konnte nicht gestartet werden. Aktualisieren Sie die Modellliste, um es erneut zu versuchen.";

export const llamaCppDiagnostics__shared_worker_unavailable = (): string => "SharedWorker ist in dieser Umgebung nicht verfügbar.";

export const llamaCppDiagnostics__streaming_zip_unavailable = (): string => "Dieser Browser kann ZIP-Dateien für einzelne Modelle hier nicht streamen. Verwenden Sie unten die Schaltfläche für alle Ergebnisse.";

export const llamaCppDiagnostics__whole_model = (): string => "Gesamtes Modell";

export const llamaCppDiagnostics__zips_available = ({ count }: { count: number }): string => `${count} ZIP verfügbar`;
