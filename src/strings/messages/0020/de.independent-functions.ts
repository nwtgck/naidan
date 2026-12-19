export const llamaCppBrowser__prefill = (): string => "Eingabe wird verarbeitet";

export const llamaCppBrowser__profile = (): string => "Ausführungsprofil";

export const llamaCppBrowser__ready = (): string => "Bereit";

export const llamaCppBrowser__refresh_models = (): string => "Modellliste aktualisieren";

export const llamaCppBrowser__release_runtime = (): string => "Laufzeit freigeben";

export const llamaCppBrowser__resident_model_limit_reached = (): string => "Dieser Worker konnte keinen Platz für ein weiteres Modell schaffen. Gib in den Engine-Ressourcen ein Modell frei und versuche es erneut.";

export const llamaCppBrowser__runs_in_your_browser = (): string => "Wird im Browser ausgeführt";

export const llamaCppBrowser__runs_llama_cpp_in_the_browser_and_supports_many_gguf_models = (): string => "Führt llama.cpp im Browser aus, um zahlreiche GGUF-Modelle zu unterstützen.";

export const llamaCppBrowser__size_not_checked = (): string => "Größe nicht geprüft";

export const llamaCppBrowser__unavailable_feature = ({ feature }: { feature: string }): string => `Nicht verfügbar: ${feature}`;

export const llamaCppBrowser__unavailable_in_standalone = (): string => "In der Standalone-Version nicht verfügbar. Verwenden Sie die gehostete Version.";

export const llamaCppDiagnostics__chat_sampling = (): string => 'Chat-Sampling';

export const llamaCppDiagnostics__context_tokens = (): string => "Kontext-Token";

export const llamaCppDiagnostics__go_back = (): string => "Zurück";

export const llamaCppDiagnostics__image_bf16_storage = (): string => "BF16-Speicherung für Bilder";

export const llamaCppDiagnostics__inference_diagnostics = (): string => "Inferenzdiagnose";

export const llamaCppDiagnostics__layer_embedding_placement = ({ placement }: { placement: 'gpu-resident' | 'file-backed' }): string => ({
  'gpu-resident': 'Schichtweise Einbettungen im GPU-Speicher',
  'file-backed': 'Schichtweise Einbettungen aus der Datei',
})[placement];

export const llamaCppDiagnostics__open_diagnostics = (): string => "Diagnose öffnen";

export const llamaCppDiagnostics__profiling_requires_wasm64_profile = (): string => "GPU-Profiling erfordert das wasm64/JSPI-Referenzprofil. Im Standardmodus auto oder webgpu-wasm64-jspi wählen oder die Einstellungen zurücksetzen.";

export const llamaCppDiagnostics__reset_settings = (): string => "Einstellungen zurücksetzen";

export const llamaCppDiagnostics__retry_url_update = (): string => "URL-Aktualisierung erneut versuchen";

export const llamaCppDiagnostics__runtime_default = (): string => "Laufzeitstandard (nicht angegeben)";

export const llamaCppDiagnostics__runtime_options = (): string => "Laufzeitoptionen";

export const llamaCppDiagnostics__select_all_saved_models = (): string => "Alle gespeicherten Modelle auswählen";

export const llamaCppDiagnostics__select_search_results = (): string => "Suchergebnisse auswählen";

export const llamaCppDiagnostics__settings_are_in_the_url = (): string => "Geänderte Einstellungen einschließlich Notizen und Modellnamen stehen in der URL. Vor dem Teilen prüfen. Ergebnisse sind nicht enthalten.";

export const llamaCppDiagnostics__show_more_results = (): string => "Weitere Ergebnisse anzeigen";

export const llamaCppDiagnostics__starting_diagnostics_stops_cpp_engines = (): string => 'Beim Start der Diagnose werden laufende Inferenzen in llama.cpp, stable-diffusion.cpp und speech.cpp gestoppt und ihre Modelle freigegeben.';

export const llamaCppDiagnostics__stop_and_go_back = (): string => "Stoppen und zurück";

export const llamaCppDiagnostics__swa_cache_url_conflict = ({ parameters }: { parameters: string }): string => `SWA A/B kann mit folgenden URL-Einstellungen nicht verwendet werden: ${parameters}. Entferne sie oder setze die Einstellungen zurück.`;

export const llamaCppDiagnostics__url_update_failed = (): string => "Die URL konnte nicht aktualisiert werden. Die Adresse entspricht nicht den aktuellen Einstellungen.";

export const llamaCppDiagnostics__use_global_memory_preference = (): string => 'Globale Einstellung verwenden';

export const llamaCppPerformance__add_models = (): string => "Add models";

export const llamaCppPerformance__advanced_conditions = (): string => "Detailed conditions";

export const llamaCppPerformance__back_to_settings = (): string => "Back to settings";

export const llamaCppPerformance__checking_profiling_support = (): string => "GPU-Profiling-Unterstützung wird geprüft…";

export const llamaCppPerformance__clear_selection = (): string => "Clear selection";

export const llamaCppPerformance__compare_qwen4_optimization = (): string => 'Qwen4-Optimierung';

export const llamaCppPerformance__completed_trials = (): string => "Completed attempts";

export const llamaCppPerformance__copy_model_list = (): string => "Copy selected model names";

export const llamaCppPerformance__creating_zip = (): string => "Creating ZIP…";

export const llamaCppPerformance__download_requested = (): string => "Download requested. Results remain available for saving again.";

export const llamaCppPerformance__elapsed_ms = (): string => "Total (ms)";

export const llamaCppPerformance__environment_notes = (): string => "Environment / commit / comparison notes";

export const llamaCppPerformance__first_received_ms = (): string => "First received (ms)";

export const llamaCppPerformance__fixed_image_measurement_help = (): string => "Verwendet ein festes Bild mit 512 × 512 Pixeln und bis zu 32 Ausgabetokens. Die erste Bildanfrage und die folgenden Anfragen mit geladenem Projektor werden separat erfasst. Bildmessungen werden bei Modellen ohne Bildunterstützung übersprungen. Das ZIP enthält keine Bilddaten.";

export const llamaCppPerformance__generation_tokens_per_second = (): string => "Generation (token/s)";

export const llamaCppPerformance__gpu_pass_time_ms = (): string => "Beobachtete GPU-Pass-Zeit (ms)";

export const llamaCppPerformance__gpu_profiling = (): string => "GPU-Profiling";

export const llamaCppPerformance__gpu_profiling_help = (): string => "Misst Shader-Zeiten mit der 64-Bit-WebGPU-Diagnoselaufzeit. Das Profiling verursacht Zusatzaufwand; diese Läufe werden nicht in die reguläre Geschwindigkeitsstatistik aufgenommen.";

export const llamaCppPerformance__image_input = (): string => 'Image input';

export const llamaCppPerformance__image_residency = ({ value }: { value: 'cold' | 'warm' }): string => ({ cold: 'Image: initial load', warm: 'Image: resident' }[value]);

export const llamaCppPerformance__image_skip_reason = ({ value }: { value: 'missing-projector' | 'native-no-vision' }): string => ({ 'missing-projector': 'Skipped: no image projector is configured.', 'native-no-vision': 'Skipped: the loaded projector does not support image input.' }[value]);

export const llamaCppPerformance__initial_short_long_or_continuation = ({ value }: { value: 'initial' | 'short' | 'long' | 'continuation' | 'placement' | 'tool-call' | 'tool-continuation' }): string => ({ "placement": 'Operation placement diagnostic', "initial": "Initial response", "short": "Resident / short", "long": "Resident / long", "continuation": "Continuation", 'tool-call': 'Werkzeugaufruf', 'tool-continuation': 'Fortsetzung nach Werkzeugergebnis' }[value]);

export const llamaCppPerformance__interrupt_current_and_continue = (): string => "Aktuellen Versuch abbrechen und fortfahren";

export const llamaCppPerformance__interrupt_current_help = (): string => "Beim Abbruch bleiben Teilergebnisse erhalten. Abhängige Fortsetzungen werden übersprungen. Der nächste unabhängige Versuch lädt das Modell neu; „Messung stoppen“ beendet den gesamten Lauf.";

export const llamaCppPerformance__interrupting_and_preparing_next = (): string => "Abbruch und Vorbereitung des nächsten Versuchs…";

export const llamaCppPerformance__keep_page_visible = (): string => "Keep this tab visible. A hidden-page trial is retained but excluded from the standard summary; the next trial waits for the page to become visible.";

export const llamaCppPerformance__loading_models = (): string => "Loading model list…";

export const llamaCppPerformance__long_context_result = ({ confirmed, input, capacity, kv }: { confirmed: boolean, input: string, capacity: string, kv: string }): string => `${confirmed ? "16K-Decodierung bestätigt" : "16K-Decodierung unbestätigt"} · Eingabetoken ${input} · effektiver Kontext ${capacity} · aufgefüllte KV-Zeilen ${kv}`;

export const llamaCppPerformance__maximum_output_tokens = (): string => "Short-input output limit (other cases use smaller limits)";

export const llamaCppPerformance__measure_both = (): string => "Beide messen";

export const llamaCppPerformance__measure_both_help = (): string => "Führt die gemeinsamen Messaufgaben zuerst mit normalem 64-Bit-WebGPU und dann mit GPU-Profiling aus. Das Modell wird für jeden Lauf separat geladen. Die Messung mit GPU-Profiling kann länger dauern.";

export const llamaCppPerformance__measure_saved_models = (): string => "Measure loading, prompt processing and generation of saved models. Export results as a ZIP without saving chat history.";

export const llamaCppPerformance__measurement_mode = (): string => "Messmodus";

export const llamaCppPerformance__memory_and_context = (): string => "Speicher und Kontext";

export const llamaCppPerformance__memory_and_context_details = (): string => "Aufschlüsselung ansehen";

export const llamaCppPerformance__memory_and_context_metric = ({ metric }: { metric: 'webgpuEnd' | 'wasmEnd' | 'wasmMax' | 'context' | 'checkpoint' | 'weights' | 'state' | 'kv' | 'kvPart' | 'compute' | 'projector' | 'remaining' | 'input' | 'images' | 'reused' | 'outputLimit' | 'output' }): string => ({
  webgpuEnd: "WebGPU-Puffer am Ende",
  wasmEnd: "Linearer Wasm-Speicher am Ende",
  wasmMax: "Größte beobachtete Wasm-Kapazität",
  context: "Kontextbelegung durch Eingabe",
  checkpoint: "Messpunkt",
  weights: "Modellgewichte",
  state: "Inferenzzustand",
  kv: "KV-Cache",
  kvPart: "Davon KV-Cache",
  compute: "Rechenpuffer",
  projector: "Modellprojektor",
  remaining: "Verbleibender Kontextplatz",
  input: "Eingabe-Tokens",
  images: "Bildeingabe-Tokens",
  reused: "Wiederverwendete Eingabe-Tokens",
  outputLimit: "Effektive Ausgabetoken-Grenze",
  output: "Ausgabe-Tokens",
}[metric]);

export const llamaCppPerformance__memory_checkpoints = (): string => "Speicher-Messpunkte";

export const llamaCppPerformance__model_input = (): string => "Model names or IDs, one per line";

export const llamaCppPerformance__model_input_help = (): string => "Paste multiple saved-model names or IDs. Enter adds the list; Shift+Enter inserts a line. Models must already be stored here; this input never downloads them.";

export const llamaCppPerformance__no_saved_models = (): string => "No saved models. Return to settings to add a model.";

export const llamaCppPerformance__not_collected = (): string => "Not collected";

export const llamaCppPerformance__notes_help = (): string => "Record your Mac model, power mode and the source revision being measured. App version alone does not identify source changes.";

export const llamaCppPerformance__open_speed_investigation = (): string => "Open speed investigation";

export const llamaCppPerformance__operation_diagnostic = (): string => "Collect operation placement metadata";

export const llamaCppPerformance__operation_diagnostic_help = (): string => "Fügt eine separate Diagnose mit bis zu zwei Tokens hinzu. Sie erfasst Art und Form der Operationen sowie nach Möglichkeit die Speicherorte der Puffer und die WebGPU-Unterstützung. Qwen4-Lookahead ist dabei deaktiviert. Die Diagnose zählt nicht zur Geschwindigkeitsstatistik und misst weder Kernel-Laufzeiten noch die genaue CPU- oder GPU-Auslastung.";

export const llamaCppPerformance__output_preview = (): string => "Output preview (latest excerpt)";

export const llamaCppPerformance__partially_measured_capacity = ({ capacity }: { capacity: string }): string => `${capacity} (teilweise)`;

export const llamaCppPerformance__per_request_timeout_minutes = (): string => "Per-request time limit (minutes)";

export const llamaCppPerformance__planned_calls = ({ models, calls }: { models: number; calls: number }): string => `${models} models · ${calls} generations including preparation`;

export const llamaCppPerformance__preparation_or_measurement = ({ value }: { value: 'preparation' | 'measurement' }): string => ({ "preparation": "Preparation", "measurement": "Measurement" }[value]);

export const llamaCppPerformance__profile_checkpoint = ({ stage }: { stage: 'runtime-ready' | 'before-model-load' | 'model-loaded' | 'model-load-failed' | 'context-ready' | 'prefill-start' | 'prefill-complete' | 'decode' | 'generation-complete' | 'generation-interrupted' | 'generation-cleaned' | 'model-released' | 'runtime-released' | 'measurement-ended' | 'prefill' | 'checkpoint' | 'other' }): string => ({
  'runtime-ready': "Laufzeit bereit",
  'before-model-load': "Vor dem Laden",
  'model-loaded': "Modell geladen",
  'model-load-failed': "Laden fehlgeschlagen",
  'context-ready': "Kontext bereit",
  'prefill-start': "Prefill begonnen",
  'prefill-complete': "Prefill abgeschlossen",
  decode: "Decodierung",
  'generation-complete': "Generierung abgeschlossen",
  'generation-interrupted': "Generierung unterbrochen",
  'generation-cleaned': "Bereinigung abgeschlossen",
  'model-released': "Modell freigegeben",
  'runtime-released': "Laufzeit freigegeben",
  'measurement-ended': "Messung beendet",
  prefill: "Prefill",
  checkpoint: "Cache-Checkpoint",
  other: "Sonstiges",
}[stage]);

export const llamaCppPerformance__profiling_requires_hosted_mode = (): string => "GPU-Profiling ist nur im Hosted-Modus verfügbar. Standalone enthält keine Diagnoselaufzeit.";

export const llamaCppPerformance__profiling_runtime_not_installed = (): string => "Das installierte Laufzeitpaket enthält kein GPU-Profiling. Verwenden Sie ein browser-inference-core-Artefakt mit Diagnoseprofil, um es zu aktivieren.";

export const llamaCppPerformance__qwen4_comparison_uses_matched_sampling = (): string => "Für reguläre Textvergleiche verwenden beide Messungen die Standard-Sampling-Einstellungen des Chats und denselben Zufalls-Seed. Auch bei aktiver Qwen4-Optimierung hängt der Einsatz von Lookahead von der Eingabe und den Laufzeiteinstellungen ab.";

export function llamaCppPerformance__qwen4_optimization_status({ state }: { state: 'option-on' | 'option-off' | 'checking' | 'planned-on' | 'planned-off' | 'profile-unavailable' | 'compare-off-first' | 'compare-on-first' | 'using' | 'using-placement' | 'using-single-token' | 'using-lookahead' | 'off' | 'fallback' }) {
  return {
    'option-on': 'Ein',
    'option-off': 'Aus',
    'checking': 'Einstellung für Qwen4-Optimierung wird geprüft…',
    'planned-on': 'Qwen4-Optimierung ist für kompatible Modelle aktiviert',
    'planned-off': 'Qwen4-Optimierung ist für diesen Lauf deaktiviert',
    'profile-unavailable': 'Qwen4-Optimierung ist für dieses Laufzeitprofil deaktiviert',
    'compare-off-first': 'Vergleich der Qwen4-Optimierung (aus → an)',
    'compare-on-first': 'Vergleich der Qwen4-Optimierung (an → aus)',
    'using': 'Qwen4-Optimierung ist für dieses Modell aktiviert',
    'using-placement': 'Die Qwen4-Modelloptimierung ist aktiv. Diese Diagnose läuft ohne Lookahead.',
    'using-single-token': 'Die Qwen4-Optimierung ist aktiv. Die Ausgabe wird Token für Token ohne Lookahead erzeugt.',
    'using-lookahead': 'Die Qwen4-Optimierung ist aktiv. Lookahead wurde verwendet.',
    'off': 'Qwen4-Optimierung ist deaktiviert',
    'fallback': 'Qwen4-Standardpfad',
  }[state];
}

export const llamaCppPerformance__refresh_models = (): string => "Refresh models";

export const llamaCppPerformance__remove_model = (): string => "Remove";

export const llamaCppPerformance__repeats = (): string => "Measurement blocks";

export const llamaCppPerformance__replace_results_and_measure = (): string => "Replace results and start a new measurement";

export const llamaCppPerformance__result_details = (): string => "Result details and exclusions";

export const llamaCppPerformance__results_are_memory_only = (): string => "Ergebnisse bleiben nur im Speicher, solange diese Seite geöffnet ist. Speichern Sie vor dem Verlassen oder Neuladen die ZIP-Datei. Sie enthält Testeingaben, generierten Text, Denkprozesse und Zeitmessungen.";

export const llamaCppPerformance__runtime_profile = (): string => "Runtime profile";

export const llamaCppPerformance__save_partial_results_zip = (): string => "Zwischenergebnisse als ZIP speichern";

export const llamaCppPerformance__save_zip = (): string => "Save results ZIP";

export const llamaCppPerformance__saved_models = (): string => "Saved models";

export const llamaCppPerformance__search_models = (): string => "Search models";

export const llamaCppPerformance__select_all = (): string => "Select all shown";

export const llamaCppPerformance__speed_investigation = (): string => "Speed investigation";

export const llamaCppPerformance__standard_measurement = (): string => "Standard measurement";

export const llamaCppPerformance__standard_measurement_help = (): string => "Text measurements cover initial load, short input, its continuation, long input, and the same short input again. Text diagnostics also cover tool calls and responses after a tool result. Generating the synthetic tool call has a separate limit of 512 tokens. A separate operation diagnostic runs by default.";

export const llamaCppPerformance__standard_runtime_measurement_help = (): string => "Misst Generierungsgeschwindigkeit und Antwortzeit mit der normalen Laufzeit, ohne GPU-Profiling.";

export const llamaCppPerformance__start_measurement = (): string => "Start measurement";

export const llamaCppPerformance__stop_and_return_to_settings = (): string => "Stop and return to settings";

export const llamaCppPerformance__stop_measurement = (): string => "Stop measurement";

export const llamaCppPerformance__stopping = (): string => "Stopping and releasing the runtime…";

export const llamaCppPerformance__text = (): string => 'Text';

export const llamaCppPerformance__trial_status = ({ value }: { value: 'running' | 'succeeded' | 'failed' | 'cancelled' | 'skipped' | 'interrupted' }): string => ({ "running": "Running", "succeeded": "Succeeded", "failed": "Failed", "cancelled": "Cancelled", "skipped": "Skipped", "interrupted": "Unterbrochen" }[value]);

export const llamaCppPerformance__use_a_16k_long_context_trial = (): string => "Test mit 16K-Kontext ausführen";

export const llamaCppPerformance__wait_for_other_work = (): string => "Wait for the current inference, import or model download to finish.";

export const llamaCppPerformance__waiting_for_visible_page = (): string => "Waiting for the page to become visible";

export const llamaCppPerformance__webgpu_buffer_requests_since_previous_checkpoint = (): string => "Seit der letzten Messung angeforderte WebGPU-Pufferbytes";

export const llamaCppPerformance__webgpu_capacity_unavailable = ({ status }: { status: 'not_used' | 'unsupported' | 'unavailable' }): string => ({
  not_used: "WebGPU nicht verwendet",
  unsupported: "Nicht unterstützt",
  unavailable: "Nicht verfügbar",
}[status]);

export const llamaCppPerformance__workload = (): string => 'Workload';

export const modelGraphDefinitionRegistry__add_files = (): string => "Add files";

export const modelGraphDefinitionRegistry__architecture_is_already_in_use = (): string => "Für diese Architektur ist bereits eine Definition aktiv. Deaktivieren Sie sie unten, bevor Sie eine weitere registrieren.";

export const modelGraphDefinitionRegistry__changes_apply_to_the_next_request = (): string => "Usage rules apply globally from the next request. Existing chats keep their current controls. A selected graph never silently falls back to the native implementation.";

export const modelGraphDefinitionRegistry__choose_one_definition_per_architecture = (): string => "Mehrere Definitionen gelten für dieselbe Architektur. Registrieren Sie die gewünschte Definition einzeln.";

export const modelGraphDefinitionRegistry__clear_input = (): string => "Clear input";

export const modelGraphDefinitionRegistry__confirm_native_replacement = (): string => "Replace the native implementation?";

export const modelGraphDefinitionRegistry__copied = (): string => "Copied";

export const modelGraphDefinitionRegistry__copy_definitions = (): string => "Copy definitions";

export const modelGraphDefinitionRegistry__delete_definition = (): string => "Delete definition";

export const modelGraphDefinitionRegistry__delete_definition_question = (): string => "Delete this registered definition and its usage rule?";

export const modelGraphDefinitionRegistry__discard_unsaved_model_graph_input = (): string => "There is unsaved model graph input or connection configuration. Discard it?";

export const modelGraphDefinitionRegistry__download_json = (): string => "JSON herunterladen";

export const modelGraphDefinitionRegistry__experimental_model_graph_definitions = (): string => "Experimental model graph definitions";

export const modelGraphDefinitionRegistry__format_may_change_without_migration = (): string => "This format may change without compatibility or automatic migration. Keep a copy of your definitions and the working Naidan version.";

export const modelGraphDefinitionRegistry__input_changed_review_again = (): string => "Die Eingabe wurde geändert. Prüfen Sie die Definitionen und versuchen Sie es erneut.";

export const modelGraphDefinitionRegistry__native_replacement_changes_all_matching_requests = (): string => "This changes all matching model requests, including speed investigations. It does not apply only to the current chat. Failures will stop generation instead of falling back.";

export const modelGraphDefinitionRegistry__no_definitions_registered = (): string => "No definitions registered";

export const modelGraphDefinitionRegistry__objects_can_span_multiple_lines = (): string => "Paste consecutive objects, separated by whitespace if needed. Each object may span multiple lines; do not wrap them in an array.";

export const modelGraphDefinitionRegistry__paste_multiple_json_objects = (): string => "Paste one or more JSON objects";

export const modelGraphDefinitionRegistry__preview = (): string => "Eingabe prüfen";

export const modelGraphDefinitionRegistry__read_only_registry = (): string => "Saving is unavailable until the registry can be read safely. The saved data has not been replaced.";

export const modelGraphDefinitionRegistry__register_and_use = (): string => "Registrieren und verwenden";

export const modelGraphDefinitionRegistry__register_definitions = (): string => "Alle registrieren und verwenden";

export const modelGraphDefinitionRegistry__register_only = (): string => "Registered only — do not use";

export const modelGraphDefinitionRegistry__registered = (): string => "Registriert";

export const modelGraphDefinitionRegistry__registered_definitions = (): string => "Registered definitions";

export const modelGraphDefinitionRegistry__registration_enables_native_replacement = (): string => "Bei der Registrierung werden diese Definitionen so eingestellt, dass sie für passende Modelle die Standardimplementierung ersetzen.";

export const modelGraphDefinitionRegistry__reload_registry = (): string => "Reload registry";

export const modelGraphDefinitionRegistry__replace_from_input = (): string => "Replace with the input";

export const modelGraphDefinitionRegistry__replace_native_implementation = (): string => "Use this definition instead of the native implementation";

export const modelGraphDefinitionRegistry__replacement_requires_new_approval = (): string => "Replacing this definition disables its usage rule. Review and enable the new content separately.";

export const modelGraphDefinitionRegistry__session_only_storage = (): string => "These definitions are stored only for this page session. Copy them before closing Naidan.";

export const modelGraphDefinitionRegistry__source = (): string => "Definition source";

export const modelGraphDefinitionRegistry__unregistered = (): string => "Nicht registriert";

export const modelGraphDefinitionRegistry__usage_rule = (): string => "Usage rule";

export const modelGraphDefinitionRegistry__use_definition = (): string => "Use definition";

export const modelGraphDefinitionRegistry__use_registered_graphs_before_native_support = (): string => "Registrieren Sie Modellgraphdefinitionen im JSON-Format und wählen Sie die Implementierung für passende Modelle. Definitionen sind Daten; externes JavaScript wird nicht ausgeführt.";

export const modelGraphDefinitionRegistry__use_when_architecture_unknown = (): string => "Use when the native architecture is unknown";

export const naidanRpc__add_header = (): string => "Header hinzufügen";

export const naidanRpc__apply_methods = (): string => "Bereitgestellte Methoden anwenden";

export const naidanRpc__chat = (): string => "Chat-Inferenz";

export const naidanRpc__check_stop_again = (): string => "Stopp erneut prüfen";

export const naidanRpc__checking_response = (): string => "Antwort wird geprüft";

export const naidanRpc__checking_stop_status = (): string => "Der Stopp der RPC-Verbindungen wird geprüft…";

export const naidanRpc__choose_connection = (): string => "Gespeicherte Verbindung auswählen";

export const naidanRpc__code = (): string => "Auf beiden Geräten denselben Treffpunktcode eingeben";

export const naidanRpc__code_help = (): string => "Dieser Code dient als Treffpunkt für die Verbindung. Überprüfe die Gegenstelle, indem du den vollständigen Bestätigungstext über einen vertrauenswürdigen Weg, etwa ein Telefonat, vergleichst. Wähle auf den beiden Geräten unterschiedliche Rollen.";

export const naidanRpc__compare = (): string => "Den gesamten Bestätigungstext vergleichen";

export const naidanRpc__compare_help = (): string => "Vergleiche jedes Zeichen über einen vertrauenswürdigen Kanal, etwa per Telefon. Bestätige nur, wenn der gesamte Text übereinstimmt.";

export const naidanRpc__connect = (): string => "Verbinden";

export const naidanRpc__connected = (): string => "Verbunden";

export const naidanRpc__connecting = (): string => "Verbindung wird hergestellt; auf das andere Gerät warten";

export const naidanRpc__connections = (): string => "Verbindungen";

export const naidanRpc__disable = (): string => "Naidan RPC deaktivieren";

export const naidanRpc__disabled = (): string => "Naidan RPC ist deaktiviert";

export const naidanRpc__disconnect = (): string => "Trennen";

export const naidanRpc__disconnect_confirm = (): string => "Beim Trennen werden alle Anfragen über diese Verbindung gestoppt. Fortfahren?";

export const naidanRpc__disconnected = (): string => "Nicht verbunden";

export const naidanRpc__enable = (): string => "Naidan RPC aktivieren";

export const naidanRpc__enable_first = (): string => "Aktiviere zuerst Naidan RPC in den Entwicklereinstellungen.";

export const naidanRpc__failed = (): string => "Der Vorgang ist fehlgeschlagen. Prüfe vor einem erneuten Versuch die aktuelle Verbindung und den gespeicherten Zustand.";

export const naidanRpc__feature_details = (): string => "Fügt den Tab „Naidan RPC“ hinzu. Die Aktivierung stellt keine Verbindung her und startet keine Inferenz.";

export const naidanRpc__forget = (): string => "Gespeicherte Verbindung entfernen";

export const naidanRpc__forget_confirm = (): string => "Diese Verbindung entfernen und alle Aufrufe darüber stoppen?";

export const naidanRpc__header_name = (): string => "Header-Name";

export const naidanRpc__header_value = (): string => "Wert (ausgeblendet)";

export const naidanRpc__headers = (): string => "Anfrage-Header";

export const naidanRpc__images = (): string => "Bilderzeugung";

export const naidanRpc__initiator = (): string => "Verbindung starten";

export const naidanRpc__label = (): string => "Anzeigename (optional)";

export const naidanRpc__manage = (): string => "Naidan RPC-Einstellungen öffnen";

export const naidanRpc__matches = (): string => "Der gesamte Text stimmt überein";

export const naidanRpc__methods_empty = (): string => "Es werden keine Methoden bereitgestellt, bis du sie ausdrücklich aktivierst.";

export const naidanRpc__methods_pending = (): string => "Änderungen sind nicht gespeichert. Einschränkungen gelten bereits; Erweiterungen sind noch nicht aktiviert.";

export const naidanRpc__native_unavailable = (): string => "Diese Version kann ein entferntes Gerät nutzen, aber keine lokale Inferenz bereitstellen.";

export const naidanRpc__new_calls_blocked_waiting_for_completion = (): string => "Neue Aufrufe sind gesperrt. Laufende Vorgänge werden noch beendet.";

export const naidanRpc__new_connection = (): string => "Mit einem neuen Gerät verbinden";

export const naidanRpc__no_connections = (): string => "Keine gespeicherten Verbindungen. Registriere eine im Tab „Naidan RPC“.";

export const naidanRpc__provide = (): string => "Was das andere Gerät über diese Verbindung auf diesem Gerät nutzen darf";

export const naidanRpc__provide_help = (): string => "Diese Einstellungen erlauben dem anderen Gerät, dieses Gerät zu nutzen. Sie bestimmen nicht, was dir das andere Gerät bereitstellt.";

export const naidanRpc__refresh = (): string => "Gespeicherte Verbindungen neu laden";

export const naidanRpc__reject = (): string => "Nicht verbinden";

export const naidanRpc__remember = (): string => "Diesem Gerät künftig vertrauen und diese Verbindung speichern";

export const naidanRpc__remember_help = (): string => "Verbunden. Speichern ist optional, führt nicht zu automatischen Wiederverbindungen und aktiviert keine weiteren Methoden.";

export const naidanRpc__remove_header = (): string => "Header entfernen";
