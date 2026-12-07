export const audioGeneration__copy_text = (): string => "Text kopieren";

export const audioGeneration__cpu_audio = (): string => "CPU (conservative starting point)";

export const audioGeneration__decoding_audio = (): string => "Generiertes Audio wird dekodiert…";

export const audioGeneration__delete_all_audio = (): string => "Alle Audios löschen";

export const audioGeneration__delete_all_references = (): string => "Delete all references";

export const audioGeneration__delete_audio = (): string => "Audio löschen";

export const audioGeneration__delete_reference = (): string => "Delete reference audio";

export const audioGeneration__deselect_all_references = (): string => "Use no reference audio";

export const audioGeneration__discard_recording = (): string => "Discard recording";

export const audioGeneration__drop_reference_audio = (): string => "Drop audio files here, or choose files";

export const audioGeneration__empty_audio = (): string => "The model produced no audio samples. Check the model pair and try a short sentence with a different seed.";

export const audioGeneration__finish_and_keep_audio = (): string => "Finish generation and keep audio";

export const audioGeneration__finish_audio_help = (): string => "Finish generation and keep audio ends further steps. Cancel and discard drops audio not yet captured. Audio already added to history remains.";

export const audioGeneration__finished_early = (): string => "Finished early at your request. This audio may end in the middle of a word.";

export const audioGeneration__finishing_current_step = (): string => "Finishing the current step, then converting the audio…";

export const audioGeneration__generate_audio = (): string => "Generate audio";

export const audioGeneration__generated_audio = (): string => "Generated audio";

export const audioGeneration__generation_failed = (): string => "Audio generation failed. Report the code below and the [llama-cpp-browser] console diagnostics. GPU failures may require selecting CPU and trying again.";

export const audioGeneration__generation_settings = (): string => "Einstellungen bei der Erzeugung";

export const audioGeneration__generation_stopped = (): string => "Generation stopped. No partial audio was published.";

export const audioGeneration__history_memory_usage = ({ count, mebibytes }: { count: number, mebibytes: string }): string => `${count} Ergebnis(se) · ${mebibytes} MiB Audiodaten (zusätzlicher Speicher für die Wiedergabe)`;

export const audioGeneration__input_placeholder = (): string => "Enter a short sentence for the first test.";

export const audioGeneration__input_text = (): string => "Text to speak";

export const audioGeneration__integer_range = ({ minimum, maximum }: { minimum: number; maximum: number }): string => `Geben Sie eine ganze Zahl von ${minimum} bis ${maximum} ein.`;

export const audioGeneration__introduction = (): string => "Die Sprache wird offline in deinem Browser erzeugt. Text und Referenzaudio bleiben auf deinem Gerät.";

export const audioGeneration__invalid_reference = (): string => "The reference could not be decoded, is not audio, or exceeds 30 seconds. Use a short WAV, MP3 or FLAC recording.";

export const audioGeneration__invalid_text = (): string => "Geben Sie 1–8192 Zeichen ein, nicht nur Leerzeichen. Nullzeichen sind nicht erlaubt.";

export const audioGeneration__invalid_top_p = (): string => "Geben Sie eine Zahl größer als 0 und höchstens 1 ein.";

export const audioGeneration__language = (): string => "Language";

export const audioGeneration__language_help = (): string => "Die Anfangssprache entspricht der App-Sprache, sofern diese unterstützt wird. Wählen Sie die Sprache ausdrücklich aus. Die Modellvorgabe verwendet bei Qwen Englisch, keine automatische Erkennung. Pocket verwendet unabhängig von dieser Einstellung seine Trainingssprache.";

export const audioGeneration__limit_reached = (): string => "Stopped at the configured step or context limit. This audio may end before the text is complete. Increase the limit or shorten the text before trying again.";

export const audioGeneration__manage_models_and_runtime = (): string => "Models and runtime";

export const audioGeneration__maximum_steps = (): string => "Maximum generation steps";

export const audioGeneration__microphone_permission_denied = (): string => "Microphone permission was denied. Check your browser’s microphone permission or add an audio file.";

export const audioGeneration__microphone_unavailable = (): string => "The microphone could not be opened. Check the device and whether another application is using it.";

export const audioGeneration__model_default = (): string => "Model default";

export const audioGeneration__model_detection_help = (): string => "Kandidaten werden anhand der Metadaten des lokalen Modells und seiner ausgewählten Audiokomponente erkannt. Dies garantiert weder Kompatibilität noch Audioqualität. Dabei werden keine Modelle für die Inferenz geladen oder heruntergeladen.";

export const audioGeneration__model_setup_help = (): string => "Import a matching backbone GGUF and audio mmproj together as one model folder, or download the pair with the repository browser below. Keep only one backbone (or its shards) and one matching mmproj in the folder. Chat model suggestions are not shown here.";

export const audioGeneration__model_support_help = (): string => "Supported native pipelines: Qwen3-TTS Base and Pocket TTS. CustomVoice and VoiceDesign are not supported by this screen. Compatibility is checked after loading, not guessed from filenames. Runtime profile settings are shared with browser chat inference.";

export const audioGeneration__models_for_audio_generation = (): string => "Für die Audioerzeugung";

export const audioGeneration__native_diagnostics = (): string => "Detailed native diagnostics in the console";

export const audioGeneration__no_audio_models_detected = (): string => "Keine Kandidaten für die Audioerzeugung erkannt.";

export const audioGeneration__no_reference_selected = (): string => "No reference is selected. Models requiring reference audio still need a selection.";

export const audioGeneration__not_detected_as_audio = (): string => "Nicht als Audiomodell erkannt";

export const audioGeneration__number_range = ({ minimum, maximum }: { minimum: number; maximum: number }): string => `Geben Sie eine Zahl von ${minimum} bis ${maximum} ein.`;

export const audioGeneration__output_lifetime = (): string => "Fertige Audios und ihre Einstellungen bleiben im Speicher, solange diese Seite geöffnet ist, auch während der nächsten Erzeugung. Löschen Sie einzelne oder alle Ergebnisse, um sie freizugeben. Es wird nichts automatisch gespeichert. Speichern Sie benötigte WAV-Dateien vor dem Verlassen oder Neuladen. Die Wiedergabe startet nie automatisch.";

export const audioGeneration__preparing_model = (): string => "Modell wird vorbereitet…";

export const audioGeneration__preparing_recording = (): string => "Preparing recorded audio…";

export const audioGeneration__preparing_references = (): string => "Preparing selected reference audio…";

export const audioGeneration__preview_help = (): string => "Adds audio so far to history without ending generation. Qwen waits for a completed waveform block; short requests may finish before a preview is available. No automatic playback.";

export const audioGeneration__preview_pending = (): string => "Waiting for a safe audio boundary. Generation will continue.";

export const audioGeneration__preview_result = (): string => "Intermediate audio. Generation continued after this snapshot.";

export const audioGeneration__processor_help = (): string => "Diese Einstellung betrifft nur das Audio-Begleitmodell; das Hauptmodell folgt dem gemeinsamen Laufzeitprofil. Damit kann WebGPU genutzt werden, einzelne Operationen können aber auf der CPU bleiben. CPU-Zwang kann langsamer sein und dient auch zum Vergleich.";

export const audioGeneration__random_seed = (): string => "Zufällig (tatsächlicher Wert nicht aufgezeichnet)";

export const audioGeneration__record_reference = (): string => "Record with microphone";

export const audioGeneration__recorded_settings_help = (): string => "Dies sind die beim Start angeforderten Einstellungen. Der tatsächlich zugewiesene Kontext und das gewählte Profil können abweichen. Referenzaudio wird nicht im Verlauf gespeichert; ein zufälliger Seed lässt sich aus diesem Eintrag nicht rekonstruieren.";

export const audioGeneration__recording_audio = (): string => "Recording";

export const audioGeneration__recording_failed = (): string => "Recording failed. The microphone was released; try again or add an audio file.";

export const audioGeneration__recording_help = (): string => "Recording starts only after you press Record and allow microphone access. It stops automatically at about 30 seconds. No recording is sent to a server.";

export const audioGeneration__recording_limited_to_thirty_seconds = (): string => "The recording exceeded 30 seconds before capture stopped; only the first 30 seconds were added.";

export const audioGeneration__recording_unavailable = (): string => "Microphone recording or browser audio decoding is unavailable here. Use a supported browser on HTTPS or localhost, or add a WAV, MP3 or FLAC file.";

export const audioGeneration__reference_collection_help = (): string => "References stay in this page’s memory only. The newest file is selected; check others to join them in displayed order (not simultaneous mixing, 30 seconds total). Prefer recordings of the same speaker. Adding speakers does not guarantee a useful blended voice.";

export const audioGeneration__reference_decode_failed = (): string => "This browser could not decode the audio. Use WAV, MP3 or FLAC; a single file in these formats can also use native decoding.";

export const audioGeneration__reference_empty = (): string => "The audio is empty. Choose another file or record again.";

export const audioGeneration__reference_help = (): string => "Bei Qwen Base optional, bei Pocket erforderlich. Jede Datei darf höchstens 16 MiB groß sein; die ausgewählten Aufnahmen zusammen höchstens 30 Sekunden. WAV, MP3 und FLAC können einzeln direkt verwendet werden. Andere Formate und das Zusammenfügen erfordern eine Dekodierung im Browser. Verwenden Sie nur Stimmen, für die Sie eine Erlaubnis haben.";

export const audioGeneration__reference_library_full = (): string => "Reference memory is full (up to 32 files / 64 MiB). Delete unused references before adding more.";

export const audioGeneration__reference_required = (): string => "Pocket requires a reference voice. Choose an audio file and try again.";

export const audioGeneration__reference_too_large = (): string => "Each input file or recording must be no larger than 16 MiB.";

export const audioGeneration__reference_too_long = (): string => "Selected reference audio exceeds 30 seconds in total. Deselect clips or use shorter files. Nothing was trimmed automatically.";

export const audioGeneration__reference_usage_notes = (): string => "Referenzaufnahmen auswählen und zusammenfügen";

export const audioGeneration__reference_voice = (): string => "Reference voice";

export const audioGeneration__reinitialize_runtime = (): string => "Laufzeit neu initialisieren";

export const audioGeneration__reinitialize_runtime_help = (): string => "Nach einem Laufzeitfehler ohne Neuladen dieser Seite neu initialisieren. Gespeicherte Modelle, Text und Audioverlauf bleiben erhalten. Andere laufende Aufgaben werden nicht unterbrochen.";

export const audioGeneration__reinitializing_runtime = (): string => "Laufzeit wird neu initialisiert…";

export const audioGeneration__requested_profile = (): string => "Angefordertes Laufzeitprofil";

export const audioGeneration__requesting_microphone = (): string => "Waiting for microphone permission…";

export const audioGeneration__runtime_audio = (): string => "Use selected runtime profile (experimental)";

export const audioGeneration__runtime_settings = (): string => "Laufzeitumgebung";

export const audioGeneration__runtime_unavailable = (): string => "Open Models and runtime to select an available runtime and import a matching model pair.";

export const audioGeneration__sampling_help = (): string => "Token sampling controls apply to Qwen’s backbone. Top K, top P and seed also pass to the native audio helper. Pocket ignores token sampling and uses its native defaults. Temperature 0 does not guarantee deterministic audio. Step counts are not a predicted completion percentage or a fixed duration.";

export const audioGeneration__save_wav = (): string => "Save WAV";

export const audioGeneration__seed = (): string => "Seed (4294967295 = random)";

export const audioGeneration__selected_references = (): string => "Selected references";

export const audioGeneration__settings = (): string => "Einstellungen";

export const audioGeneration__show_all_llama_cpp_browser_models = (): string => "Alle gespeicherten Modelle für llama.cpp im Browser anzeigen";

export const audioGeneration__show_all_models = (): string => "Aus allen Modellen wählen";

export const audioGeneration__step_limit_help = (): string => "Die Schrittgrenze ist eine Sicherheitsgrenze, keine Ziellänge. Die Erzeugung endet früher, sobald das Modell fertig ist. Ein höherer Wert erlaubt längere Sprache, kann aber die Wartezeit verlängern, wenn das Modell nicht stoppt.";

export const audioGeneration__steps_completed = ({ completed, maximum }: { completed: number; maximum: number }): string => `${completed} / ${maximum} steps (limit)`;

export const audioGeneration__stop_and_use_recording = (): string => "Stop and use recording";

export const audioGeneration__stop_generation = (): string => "Stop";

export const audioGeneration__stopping = (): string => "Stopping and releasing the model…";

export const audioGeneration__text_copied = (): string => "Text kopiert";

export const audioGeneration__unsupported_model = (): string => "This model pair does not expose a supported audio-generation pipeline. Choose matching Qwen3-TTS Base or Pocket files, not a chat model or vision projector.";

export const audioGeneration__waiting = (): string => "Waiting for the inference lane…";

export const binaryObjects__binary_objects = (): string => 'Binärobjekte';

export const binaryObjects__close_with_escape = (): string => 'Schließen (Esc)';

export const binaryObjects__copy_name = (): string => 'Namen kopieren';

export const binaryObjects__date = (): string => 'Datum';

export const binaryObjects__delete = (): string => 'Löschen';

export const binaryObjects__download = (): string => 'Herunterladen';

export const binaryObjects__file_type_cannot_be_previewed = (): string => 'Dieser Dateityp kann nicht direkt in der Vorschau angezeigt werden.';

export const binaryObjects__loading = (): string => 'WIRD GELADEN...';

export const binaryObjects__loading_more = (): string => 'Weitere werden geladen... (zum manuellen Laden klicken)';

export const binaryObjects__loading_objects = (): string => 'Objekte werden geladen...';

export const binaryObjects__manage_persisted_files = (): string => 'Persistierte Dateien verwalten und durchsuchen';

export const binaryObjects__name = (): string => 'Name';

export const binaryObjects__no_objects_found = (): string => 'Keine Objekte gefunden';

export const binaryObjects__preview_unavailable = (): string => 'Vorschau nicht verfügbar';

export const binaryObjects__reset_zoom = (): string => 'Zoom zurücksetzen';

export const binaryObjects__search_by_name_id_or_type = (): string => 'Nach Name, ID oder Typ suchen...';

export const binaryObjects__size = (): string => 'Größe';

export const binaryObjects__unnamed = (): string => 'Unbenannt';

export const binaryObjects__zoom_in = (): string => 'Vergrößern';

export const binaryObjects__zoom_out = (): string => 'Verkleinern';

export const blockMarkdown__allow_all_external_images_in_this_session = (): string => 'Alle externen Bilder in dieser Sitzung zulassen';

export const blockMarkdown__code = (): string => 'Code';

export const blockMarkdown__copied = (): string => 'Kopiert';

export const blockMarkdown__copy_code = (): string => 'Code kopieren';

export const blockMarkdown__copy_source = (): string => 'Quelle kopieren';

export const blockMarkdown__external_image = (): string => 'Externes Bild';

export const blockMarkdown__failed_to_embed_metadata_in_image = (): string => 'Metadaten konnten nicht in das Bild eingebettet werden.';

export const blockMarkdown__failed_to_load_image = (): string => 'Bild konnte nicht geladen werden';

export const blockMarkdown__failed_to_render_mermaid_diagram = (): string => 'Mermaid-Diagramm konnte nicht gerendert werden';

export const blockMarkdown__image_not_found_in_storage = (): string => 'Bild wurde im Speicher nicht gefunden';

export const blockMarkdown__invalid_image_block_data = (): string => 'Ungültige Bildblockdaten';

export const blockMarkdown__preview = (): string => 'Vorschau';

export const blockMarkdown__split_view = (): string => 'Geteilte Ansicht';

export const blockMarkdown__toggle_line_wrap = (): string => 'Zeilenumbruch umschalten';

export const blockMarkdown__unknown_token_type = ({ tokenType }: { tokenType: string }): string => `Unbekannter Token-Typ: ${tokenType}`;

export const chatApproval__allow_action = ({ actionLabel }: { actionLabel: string }): string => (
  `${actionLabel} erlauben?`
);

export const chatApproval__allow_for_this_chat = (): string => 'Für diesen Chat erlauben';

export const chatApproval__allow_globally = (): string => 'Global erlauben';

export const chatApproval__allow_once = (): string => 'Einmal erlauben';

export const chatApproval__deny = (): string => 'Ablehnen';

export const chatApproval__get_wikipedia_page = (): string => 'Wikipedia-Seite abrufen';

export const chatApproval__keyword_label = (): string => 'Schlüsselwort:';

export const chatApproval__page_id_label = (): string => 'Seiten-ID:';

export const chatApproval__search_wikipedia = (): string => 'Wikipedia durchsuchen';

export const chatGenerationFlow__attachments_cannot_be_saved = (): string => 'Anhänge können nicht gespeichert werden';

export const chatGenerationFlow__cancel = (): string => 'Abbrechen';

export const chatGenerationFlow__continue_anyway = (): string => 'Trotzdem fortfahren';

export const chatGenerationFlow__generation_failed_in_chat = ({ chatTitle }: { chatTitle: string }): string => `Generierung in „${chatTitle}“ fehlgeschlagen`;

export const chatGenerationFlow__local_storage_attachments_are_only_available_during_this_session = (): string => 'Du verwendest Local Storage mit einem Limit von 5 MB. Anhänge sind während dieser Sitzung verfügbar, werden jedoch NICHT im Verlauf gespeichert. Wechsle in den Einstellungen zu OPFS-Speicher, um dauerhaftes Speichern zu aktivieren.';

export const chatGenerationFlow__no_image_generation_model_was_found = (): string => 'Kein Bildgenerierungsmodell gefunden (beginnend mit x/z-image-turbo:).';

export const chatGenerationFlow__view = (): string => 'Anzeigen';

export const chatHistoryFlow__fork_of_chat = ({ chatTitle }: { chatTitle: string }): string => `Abzweigung von ${chatTitle}`;

export const chatModelFetch__failed_to_fetch_models_for_resolution = (): string => 'Modelle für die Auflösung konnten nicht abgerufen werden';

export const contextCompact__aborted = (): string => 'Abgebrochen.';

export const contextCompact__applying_compact_branch = (): string => 'Kompaktierungs-Branch wird angewendet.';

export const contextCompact__balanced = (): string => 'Ausgewogen';

export const contextCompact__building_compact_request = (): string => 'Kompaktierungsanfrage wird erstellt.';

export const contextCompact__cancel = (): string => 'Abbrechen';

export const contextCompact__compact = (): string => 'Komprimieren';

export const contextCompact__compact_context = (): string => 'Kontext komprimieren';

export const contextCompact__compact_now = (): string => 'Jetzt komprimieren';

export const contextCompact__compact_prompt = (): string => 'Kompaktierungs-Prompt';

export const contextCompact__compacting_context = (): string => 'Kontext wird komprimiert';

export const contextCompact__compacting_context_failed = (): string => 'Kontext konnte nicht komprimiert werden';

export const contextCompact__compacting_will_condense_messages_into_a_single_summary = ({ count }: { count: number }): string => (
  `${count === 1 ? 'Beim Komprimieren wird die erste Nachricht' : `Beim Komprimieren werden die ersten ${count} Nachrichten`} zu einer einzigen Zusammenfassung verdichtet. Das reduziert die Token-Nutzung und bewahrt den wesentlichen Kontext.`
);

export const contextCompact__complete = (): string => 'Abgeschlossen.';

export const contextCompact__deep = (): string => 'Tief';

export const contextCompact__editable_prompt = (): string => 'Bearbeitbarer Prompt';

export const contextCompact__generating_compact_context_with_characters_received = ({ outputChars }: { outputChars: number }): string => (
  `Komprimierter Kontext wird erzeugt, ${outputChars} Zeichen empfangen.`
);

export const contextCompact__memory_reconfiguration = (): string => 'Speicherneukonfiguration';

export const contextCompact__messages_to_keep = (): string => 'Zu behaltende Nachrichten';

export const contextCompact__more_context = (): string => 'Mehr Kontext';

export const contextCompact__more_history = (): string => 'Mehr Verlauf';

export const contextCompact__preparing_messages_and_keeping_recent_messages = ({ compactedMessageCount, suffixMessageCount }: { compactedMessageCount: number; suffixMessageCount: number }): string => (
  `${compactedMessageCount} ${compactedMessageCount === 1 ? 'Nachricht wird' : 'Nachrichten werden'} vorbereitet, ${suffixMessageCount} ${suffixMessageCount === 1 ? 'aktuelle bleibt' : 'aktuelle bleiben'} erhalten.`
);

export const contextCompact__requires_a_configured_model_and_endpoint = (): string => 'Zum Komprimieren des Kontexts sind ein konfiguriertes Modell und ein Endpunkt erforderlich.';

export const contextCompact__response_was_empty = (): string => 'Die Antwort zur Kontextkomprimierung war leer.';

export const contextCompact__to_compact = ({ count }: { count: number }): string => `${count} zu komprimieren`;

export const contextCompact__to_keep = ({ count }: { count: number }): string => `${count} zu behalten`;

export const contextCompact__waiting_for_the_model = (): string => 'Warten auf das Modell.';

export const dataDeletion__advanced_mode = (): string => 'Erweiterter Modus';

export const dataDeletion__checked_selectors_matching_entries = (): string => 'Zeigt Einträge an, die den ausgewählten Selektoren entsprechen.';

export const dataDeletion__choose_a_preset_or_select_items_individually = (): string => 'Wähle eine Vorlage oder einzelne Elemente aus und prüfe vor dem Löschen die Vorschau.';

export const dataDeletion__clear_all_selections = (): string => 'Alle Auswahlen aufheben';

export const dataDeletion__delete_application_data = (): string => 'Anwendungsdaten löschen';

export const dataDeletion__delete_data_matched_by_selected_selectors = ({ selectedCount, storageType }: { selectedCount: number; storageType: string }): string => (
  `Dadurch werden Daten gelöscht, die für diesen Ursprung mit ${selectedCount} ${selectedCount === 1 ? 'ausgewähltem Selektor' : 'ausgewählten Selektoren'} übereinstimmen. Aktueller Speicheranbieter: ${storageType}.`
);

export const dataDeletion__delete_selected_data = (): string => 'Ausgewählte Daten löschen';

export const dataDeletion__delete_selected_data_and_reload = (): string => 'Ausgewählte Daten löschen und neu laden';

export const dataDeletion__delete_selected_data_question = (): string => 'Ausgewählte Daten löschen?';

export const dataDeletion__deletion_preview = (): string => 'Löschvorschau';

export const dataDeletion__developer_focused_deletion_controls_for_naidan_storage_selectors = (): string => 'Entwicklerorientierte Löschsteuerung für Naidan-Speicherselektoren.';

export const dataDeletion__factory_reset = (): string => 'Zurücksetzen auf Werkseinstellungen';

export const dataDeletion__no_matching_entries = (): string => 'Keine passenden Einträge.';

export const dataDeletion__not_available_in_this_runtime = (): string => 'In dieser Laufzeitumgebung nicht verfügbar';

export const dataDeletion__preview_entries = (): string => 'Einträge in der Vorschau anzeigen';

export const dataDeletion__scanning_storage = (): string => 'Speicher wird durchsucht...';

export const dataDeletion__select_all = (): string => 'Alle auswählen';

export const dataDeletion__select_at_least_one_deletion_selector = (): string => 'Wähle mindestens einen Löschselektor aus.';

export const dataDeletion__select_factory_reset_items = (): string => 'Elemente für das Zurücksetzen auswählen';

export const dataDeletion__selection_presets = (): string => 'Auswahlvorlagen';

export const endpointTypeDescription__connect_to_an_ollama_server = (): string => 'Mit einem Ollama-Server verbinden';

export const endpointTypeDescription__connect_to_an_openai_compatible_api = (): string => 'Mit einer OpenAI-kompatiblen API verbinden';

export const endpointTypeDescription__run_gguf_models_in_this_browser = (): string => 'GGUF-Modelle in diesem Browser ausführen';

export const endpointTypeDescription__run_onnx_models_in_this_browser = (): string => 'ONNX-Modelle in diesem Browser ausführen';

export const endpointTypeDescription__use_models_built_into_your_browser = (): string => 'Im Browser integrierte Modelle verwenden';

export const endpointTypeDescription__use_models_from_a_registered_connection = (): string => 'Modelle einer registrierten Verbindung verwenden';

export const fileExplorer__add = (): string => 'Hinzufügen';
