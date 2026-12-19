export const liveConversation__model_finished_before_all_input = (): string => "Das Modell hat die Sitzung beendet, bevor die gesamte geplante Eingabe gesendet war.";

export const liveConversation__model_inventory_failed = (): string => 'Could not find the selected model. Refresh the model list or choose another model.';

export const liveConversation__model_load_estimate_uses_stage_weights = (): string => "Geschätzter Fortschritt der Modellvorbereitung und des Ladens.";

export const liveConversation__model_loaded = (): string => 'Model loaded';

export const liveConversation__model_loading_time = (): string => "Laden des Modells (zuletzt)";

export const liveConversation__model_preference_failed = (): string => 'Could not save the model selection. You can still use it for this conversation.';

export const liveConversation__model_read_bytes = ({ loaded, total }: { loaded: string, total: string }): string => `Gelesen: ${loaded} / ${total} MiB`;

export const liveConversation__model_setup = (): string => 'Choose a model and its companion file together. These conversations require a WebGPU JSPI runtime.';

export const liveConversation__mute_microphone = (): string => "Mikrofon stummschalten";

export const liveConversation__mute_playback = (): string => 'Mute playback (still generates audio)';

export const liveConversation__new_conversation = (): string => 'New conversation';

export const liveConversation__new_conversation_confirmation = (): string => "Ein neues Gespräch beginnen? Das aktuelle Gespräch, der Entwurf, wartende Nachrichten, im Speicher gehaltenes Audio sowie das Eingabeaudio und die Ergebnisse der Analysetools werden gelöscht. Das geladene Modell bleibt im Speicher. Lade das ausgewählte Modell separat, um das Modell zu wechseln. Dateien, die von der Browser-Shell geschrieben wurden, werden nicht gelöscht.";

export const liveConversation__no_folder = (): string => 'Choose an existing folder';

export const liveConversation__no_text_recognized = (): string => "Es wurde kein Text erkannt. Höre dir das Eingabeaudio an und versuche es mit einem anderen Modell.";

export const liveConversation__open_transcription_tools = (): string => "Transkription öffnen";

export const liveConversation__output_audio_cannot_keep_up = (): string => "Die Wiedergabe des Antwortaudios konnte nicht mithalten. Das Gespräch wurde gestoppt. Starte es erneut.";

export const liveConversation__output_audio_length = (): string => "Dauer des Ausgabeaudios";

export const liveConversation__output_channels = (): string => 'Generate for the next response';

export const liveConversation__output_lateness_includes_input_and_queue = (): string => "Die Ausgabeverzögerung wird vom geplanten Zeitpunkt der zugehörigen Eingabe bis zum Empfang ihrer Ausgabe gemessen, ohne den Anfangsframe. Sie umfasst Eingabeplanung, Verarbeitung und Übertragung und ist nicht die Wartezeit auf eine gesprochene Antwort.";

export const liveConversation__overall_model_load_estimate = (): string => "Gesamtfortschritt (geschätzt)";

export const liveConversation__partial_audio = (): string => 'Partial audio from an interrupted turn';

export const liveConversation__partial_conversation_audio = (): string => 'Dieses Audio enthält möglicherweise nur einen Teil des Gesprächs.';

export const liveConversation__partial_generation_saved = (): string => "Dieses Ergebnis enthält das Audio, das vor dem Abbruch oder Fehler generiert wurde.";

export const liveConversation__partial_microphone_recording = (): string => "Diese Aufnahme ist möglicherweise unvollständig. Höre sie zur Überprüfung an.";

export const liveConversation__peak_volume_help = (): string => "Auf die gesamte Aufnahme wird derselbe Faktor angewendet, sodass ihr Spitzenwert 80% erreicht. Der Faktor bleibt durchgehend konstant. Stille bleibt unverändert.";

export const liveConversation__pending_failed = (): string => 'The message could not be sent. Review it and retry, or remove it from the queue.';

export const liveConversation__pending_input_audio = (): string => "Ausstehende Eingabe";

export const liveConversation__pending_limit = (): string => 'You can queue up to 8 messages. Your draft has been kept.';

export const liveConversation__pending_messages = (): string => 'Send after the response';

export const liveConversation__playback_muted = (): string => "Wiedergabe stummgeschaltet";

export const liveConversation__playing = (): string => 'Playing response';

export const liveConversation__prepare_next_message = (): string => 'You can prepare the next message while the model responds. Send queues it; the microphone interrupts.';

export const liveConversation__preparing_audio = (): string => 'Preparing audio…';

export const liveConversation__preparing_model = (): string => "Modell wird vorbereitet…";

export const liveConversation__preparing_output_audio = (): string => "Ausgabeaudio wird vorbereitet…";

export const liveConversation__preparing_runtime = (): string => "Laufzeitumgebung wird vorbereitet…";

export const liveConversation__preview_image = ({ name }: { name: string }): string => `Preview image: ${name}`;

export const liveConversation__processing_after_input = (): string => "Verarbeitung nach der Eingabe";

export const liveConversation__processing_remaining_input = (): string => "Verbleibende Eingabe wird verarbeitet…";

export const liveConversation__random_seed = (): string => "Zufalls-Seed";

export const liveConversation__reading_model_file = (): string => "Modelldatei wird gelesen…";

export const liveConversation__ready = (): string => 'Ready for your next turn';

export const liveConversation__ready_for_continuous_conversation = (): string => "Das Modell ist bereit. Starte das Gespräch unten.";

export const liveConversation__ready_to_talk = (): string => 'Ready. Talk, type a message, or add an image or audio file.';

export const liveConversation__real_time_input_pacing_help = (): string => "Sendet die Datei im ursprünglichen Audiotempo. Wartezeiten zählen zur Ausführungszeit; weder Mikrofonaufnahme noch Live-Wiedergabe erfolgen.";

export const liveConversation__real_time_pace = (): string => "In Echtzeit";

export const liveConversation__recognition_language = (): string => "Audiosprache";

export const liveConversation__recorded_audio = (): string => 'Recorded audio';

export const liveConversation__recorded_microphone_audio = (): string => "Aufgenommenes Audio";

export const liveConversation__recording = (): string => 'Recording — press finish to send';

export const liveConversation__recording_limit_reached = (): string => "Die Aufnahme wurde nach Erreichen des 3-Minuten-Limits gestoppt.";

export const liveConversation__refresh_folders = (): string => 'Refresh folders';

export const liveConversation__release_model = (): string => 'Release model';

export const liveConversation__release_model_confirmation = (): string => 'Release the model from memory? Any active response and queued messages will stop. Starting again will reload the model. Downloaded model files and browser shell files will remain.';

export const liveConversation__release_to_change_session_setup = (): string => 'To change the instructions or folder permissions, release the model and start again.';

export const liveConversation__releasing_model = (): string => 'Releasing model…';

export const liveConversation__remaining_conditions_not_run = ({ count }: { count: number }): string => `Die verbleibenden ${count} Bedingungen wurden nicht ausgeführt.`;

export const liveConversation__remove = (): string => 'Remove';

export const liveConversation__remove_audio_to_talk = (): string => 'Remove the attached audio file before using the microphone';

export const liveConversation__responding = (): string => 'Generating a response…';

export const liveConversation__response_condition_progress = ({ completed, total }: { completed: number, total: number }): string => `${completed} von ${total} Bedingungen verarbeitet`;

export const liveConversation__response_microphone_recording_help = (): string => "Du kannst bis zu 3 Minuten aufnehmen, auch bevor ein Modell geladen ist. Wähle nach dem Stoppen „Antwort generieren“, um die Aufnahme an das Modell zu übergeben. Dies ist unabhängig von einem Live-Gespräch.";

export const liveConversation__retained_conversation_audio = (): string => 'Gespeichertes Gesprächsaudio';

export const liveConversation__retained_conversation_audio_help = (): string => 'Beende das Gespräch vor der Wiedergabe. Das Eingabeaudio enthält PCM-Daten, deren Übergabe an das Modell angenommen wurde. Das bedeutet nicht, dass das Modell alle Samples verarbeitet hat. Nach einem Stopp oder Fehler können noch wartende oder unvollständige Eingaben enthalten sein. Das Antwortaudio ist die Modellausgabe vor der Wiedergabe.';

export const liveConversation__retry_pending = (): string => 'Retry';

export const liveConversation__run_total = (): string => "Gesamtdauer einschließlich Eingabevorbereitung";

export const liveConversation__runtime_loading_bytes = ({ fetched, loaded, total }: { fetched: string, loaded: string, total: string }): string => `Abgerufen: ${fetched} MiB · Wasm ${loaded} / ${total} MiB`;

export const liveConversation__save_input_audio_wav = (): string => 'Eingabe als WAV speichern';

export const liveConversation__save_investigation_zip = (): string => "ZIP speichern";

export const liveConversation__save_recorded_audio = (): string => "Aufnahme als WAV speichern";

export const liveConversation__save_response_wav = (): string => "Antwort als WAV speichern";

export const liveConversation__save_submitted_input_wav = (): string => "Angenommenes Eingabeaudio als WAV speichern";

export const liveConversation__send = (): string => 'Send';

export const liveConversation__send_after_response = (): string => 'Send after the response';

export const liveConversation__sending_input_audio = (): string => "Eingabeaudio wird gesendet…";

export const liveConversation__session_ended = (): string => "Gespräch beendet";

export const liveConversation__session_setup = (): string => 'Session setup';

export const liveConversation__set_volume_multiplier = (): string => "Faktor festlegen";

export const liveConversation__setting_unknown = (): string => "Nicht erfasst";

export const liveConversation__shell_in_browser = (): string => 'Shell in browser';

export const liveConversation__speech_cpp_in_browser = (): string => "speech.cpp im Browser";

export const liveConversation__speech_model_setup = (): string => "Wähle eine GGUF-Modelldatei für Haru-Gespräche aus. Starte nach dem Laden ein fortlaufendes Sprachgespräch.";

export const liveConversation__speech_requires_hosted_version = (): string => "Sprachgespräche erfordern die gehostete Version.";

export const liveConversation__speech_runtime_unavailable = (): string => "Sprachgespräche sind in dieser Umgebung nicht verfügbar.";

export const liveConversation__speech_sdk_not_available = (): string => "Diese Version enthält noch keine Laufzeitumgebung für Sprachgespräche.";

export const liveConversation__start_continuous_conversation = (): string => "Gespräch starten";

export const liveConversation__start_microphone_recording = (): string => "Aufnahme starten";

export const liveConversation__start_recording = (): string => 'Start recording';

export const liveConversation__start_session = (): string => 'Start session';

export const liveConversation__starting_dialogue = (): string => "Gespräch wird gestartet…";

export const liveConversation__stop_and_send = (): string => 'Finish speaking and send';

export const liveConversation__stop_continuous_conversation = (): string => "Gespräch stoppen";

export const liveConversation__stop_microphone_recording = (): string => "Aufnahme stoppen";

export const liveConversation__stop_response = (): string => 'Interrupt';

export const liveConversation__stopping = (): string => 'Stopping safely…';

export const liveConversation__submitted_input_audio = (): string => "Übergebenes Eingabeaudio";

export const liveConversation__talk = (): string => 'Talk';

export const liveConversation__text_input = (): string => 'Text input';

export const liveConversation__text_to_speech = (): string => "Text → Sprache";

export const liveConversation__text_to_speech_unavailable = (): string => "Die Analyse von Text-zu-Sprache ist für dieses Modell noch nicht verfügbar.";

export const liveConversation__time_to_first_output = (): string => "Erste Ausgabe nach Generierungsstart";

export const liveConversation__timings = (): string => "Zeitmessungen";

export const liveConversation__transcribe_again = (): string => "Erneut transkribieren";

export const liveConversation__transcribe_audio_file = (): string => "Audio transkribieren";

export const liveConversation__transcribe_audio_file_help = (): string => "Transkribiere eine Audiodatei oder Mikrofonaufnahme mit dem geladenen Modell und prüfe das Transkript sowie die Verarbeitungszeit.";

export const liveConversation__transcribe_file = (): string => "Transkribieren";

export const liveConversation__transcribe_my_audio = (): string => 'Transcribe my audio on this turn';

export const liveConversation__transcribing = (): string => 'Transcribing with the same model…';

export const liveConversation__transcribing_audio_file = (): string => "Transkription läuft…";

export const liveConversation__transcript = (): string => 'Input transcript';

export const liveConversation__transcription_cancelled = (): string => "Transkription abgebrochen.";

export const liveConversation__transcription_copied = (): string => "Kopiert";

export const liveConversation__transcription_cost = (): string => 'Optional extra inference with the same model before answering. Audio is understood directly even when this is off.';

export const liveConversation__transcription_model_is_not_for_conversation = (): string => "Dies ist ein Spracherkennungsmodell. Öffne die Analysetools, um eine Audiodatei oder Mikrofonaufnahme zu transkribieren.";

export const liveConversation__transcription_model_limit = (): string => "Das Modell hat seine Verarbeitungsgrenze erreicht. Versuche es mit kürzerem Audio.";

export const liveConversation__transcription_model_required = (): string => "Wähle ein Modell mit Transkriptionsunterstützung aus und lade es.";

export const liveConversation__transcription_processing_time = (): string => "Verarbeitungszeit der Transkription";

export const liveConversation__transcription_processing_time_help = (): string => "Verstrichene Zeit von der Übergabe des Audios an die Spracherkennung bis zum Abschluss, einschließlich Übertragung und Kopieren der Eingabe. Das Laden des Modells und die Vorbereitung der Eingabe werden getrennt gemessen.";

export const liveConversation__transcription_result = (): string => "Transkript";

export const liveConversation__unmute_microphone = (): string => "Mikrofon-Stummschaltung aufheben";

export const liveConversation__unmute_playback = (): string => "Stummschaltung der Wiedergabe aufheben";

export const liveConversation__voice = (): string => 'Voice';

export const liveConversation__voice_message = (): string => 'Voice message';

export const liveConversation__voice_response = (): string => 'Voice response';

export const liveConversation__wait_for_response_after_input = ({ seconds }: { seconds: number }): string => `Nach der Eingabe werden ${seconds} Sekunden Stille gesendet, um eine Antwort zu ermöglichen. Dieselbe Eingabe bleibt für einen weiteren Durchlauf bereit.`;

export const liveConversation__waiting_for_audio = (): string => "Warten auf Audio";

export const liveConversation__wav_contains_generated_audio = (): string => "Die WAV-Datei enthält die Modellausgabe vor der Wiedergabe. Du kannst sie in einem anderen Player vergleichen oder für die Analyse teilen.";

export const liveConversation__wesh_help = (): string => 'Choose a folder before starting. Every command requires approval. Only /workspace is mounted; chat data is not exposed.';

export const liveConversation__wesh_tools = (): string => 'Allow Wesh tool requests';

export const liveConversation__working = (): string => 'Running approved commands…';

export const liveConversation__you = (): string => 'You';

export const llamaCppBrowserDownloads__active_downloads = ({ count }: { count: number }): string => `${count} aktiv`;

export const llamaCppBrowserDownloads__all = (): string => "Alle";

export const llamaCppBrowserDownloads__approximately_size = ({ size }: { size: string }): string => `Etwa ${size}`;

export const llamaCppBrowserDownloads__change_default_model = (): string => "Standardmodell ändern?";

export const llamaCppBrowserDownloads__check_download_contents = (): string => 'Inhalt prüfen';

export const llamaCppBrowserDownloads__checking_hugging_face = (): string => "Hugging Face wird abgefragt…";

export const llamaCppBrowserDownloads__clear_search = (): string => "Suche löschen";

export const llamaCppBrowserDownloads__default_model = (): string => "Standardmodell";

export const llamaCppBrowserDownloads__details = (): string => "Details";

export const llamaCppBrowserDownloads__download = (): string => "Herunterladen";

export const llamaCppBrowserDownloads__download_contents = (): string => 'Download-Inhalt';

export const llamaCppBrowserDownloads__endpoint_type = (): string => "Endpunkttyp";

export const llamaCppBrowserDownloads__global_settings_scope = (): string => "Die Standardeinstellungen werden geändert. Eigene Einstellungen von Chats und Gruppen bleiben erhalten.";

export const llamaCppBrowserDownloads__in_use = (): string => "In Verwendung";

export const llamaCppBrowserDownloads__memory = (): string => "Arbeitsspeicher";

export const llamaCppBrowserDownloads__model_catalog = (): string => 'Modellkatalog';

export const llamaCppBrowserDownloads__no_matching_models = (): string => "Keine passenden Modelle";

export const llamaCppBrowserDownloads__not_set = (): string => "Nicht festgelegt";

export const llamaCppBrowserDownloads__pause = (): string => "Pausieren";

export const llamaCppBrowserDownloads__paused = (): string => "Download pausiert";

export const llamaCppBrowserDownloads__pausing = (): string => "Wird pausiert…";

export const llamaCppBrowserDownloads__plan_needs_review = (): string => "Die vorgeschlagenen Dateien konnten nicht ausgewählt werden. Prüfen Sie den Download-Inhalt oder wählen Sie Dateien über die Repository-Eingabe.";

export const llamaCppBrowserDownloads__queue_position = ({ position }: { position: number }): string => `Wartet · Position ${position}`;

export const llamaCppBrowserDownloads__refresh_download_contents = (): string => 'Inhalt aktualisieren';

export const llamaCppBrowserDownloads__required_companion_included = (): string => "Required companion included";

export const llamaCppBrowserDownloads__resume = (): string => "Fortsetzen";

export const llamaCppBrowserDownloads__retry = (): string => "Erneut versuchen";

export const llamaCppBrowserDownloads__save_file_to_device = (): string => "Datei auf dem Gerät speichern";

export const llamaCppBrowserDownloads__set_as_default = (): string => "Als Standard festlegen";

export const llamaCppBrowserDownloads__settings_changed_review_again = (): string => "Die Einstellungen wurden inzwischen geändert. Prüfen Sie die neuen Werte und versuchen Sie es erneut.";

export const llamaCppBrowserDownloads__total = (): string => "Gesamt";

export const llamaCppBrowserDownloads__use_this_model = (): string => "Use this model";

export const llamaCppBrowserDownloads__waiting = (): string => "Wartet";

export const llamaCppBrowser__approximately_gb = ({ size }: { size: string }): string => `Etwa ${size} GB`;

export const llamaCppBrowser__automatic_profile = ({ profile }: { profile: string | undefined }): string => profile === undefined ? 'Automatisch' : `Automatisch (${profile})`;

export const llamaCppBrowser__automatic_profile_description = (): string => "WebGPU wird automatisch verwendet, wenn es unterstützt wird. Andernfalls wird ein kompatibles CPU-Profil gewählt.";

export const llamaCppBrowser__automatic_recommended = (): string => "Automatisch (empfohlen)";

export const llamaCppBrowser__check_browser_support = (): string => 'Browser-Unterstützung prüfen';

export const llamaCppBrowser__checking_browser_support = (): string => 'Browser-Unterstützung wird geprüft…';

export const llamaCppBrowser__checking_model_files = (): string => "Modelldateien werden geprüft…";

export const llamaCppBrowser__choose_gguf_files = (): string => "GGUF-Dateien auswählen";

export const llamaCppBrowser__choose_model_folder = (): string => "Modellordner auswählen";

export const llamaCppBrowser__context_size = (): string => "Kontextgröße (Token)";

export const llamaCppBrowser__delete_model = (): string => "Modell löschen";

export const llamaCppBrowser__delete_model_confirmation = (): string => "Dieses lokale Modell dauerhaft aus dem Browserspeicher löschen?";

export const llamaCppBrowser__drop_model_folders_or_gguf_files_here = (): string => "Modellordner oder GGUF-Dateien hier ablegen";

export const llamaCppBrowser__endpoint_label = (): string => "llama.cpp im Browser";

export const llamaCppBrowser__files_changed_review_before_deleting = (): string => "Der Löschvorgang wurde gestoppt, da sich die Dateien geändert haben. Prüfe die Liste, bevor du es erneut versuchst.";

export const llamaCppBrowser__files_to_delete = (): string => "Zu löschende Dateien";

export const llamaCppBrowser__generating = (): string => "Generierung läuft";

export const llamaCppBrowser__gguf_files_only = (): string => "Wähle GGUF-Modelldateien (.gguf).";

export const llamaCppBrowser__gguf_model_files = (): string => "GGUF-Modelldateien";

export const llamaCppBrowser__image_chat_requires_matching_projector = (): string => "Für Bilder muss eine passende mmproj-GGUF im Modellordner liegen. Audio- und Videoeingaben werden nicht unterstützt.";

export const llamaCppBrowser__import_downloaded_gguf = (): string => "Wählen Sie eine bereits heruntergeladene GGUF-Datei. Sie wird im privaten Browserspeicher gespeichert.";

export const llamaCppBrowser__import_gguf = (): string => "GGUF importieren";

export const llamaCppBrowser__import_then_select = (): string => "Wählen Sie nach dem Import llama.cpp im Browser als Verbindung und die Datei als Modell. Dateinamen müssen eindeutig sein.";

export const llamaCppBrowser__imported_models = (): string => "Importierte Modelle";

export const llamaCppBrowser__importing = (): string => "Import läuft";

export const llamaCppBrowser__inference_settings = (): string => "Inferenzeinstellungen";

export const llamaCppBrowser__initializing = (): string => "Initialisierung läuft";

export const llamaCppBrowser__loading = (): string => "Modell wird geladen";

export const llamaCppBrowser__loading_model_list = (): string => "Modellliste wird geladen";

export const llamaCppBrowser__manage_gguf_models = (): string => "Lokale GGUF-Modelle";

export const llamaCppBrowser__memory_estimate_gib = ({ memory }: { memory: string }): string => `Geschätzter Speicherbedarf: ${memory} GiB`;

export const llamaCppBrowser__no_compatible_runtime = (): string => 'In diesem Browser ist keine kompatible Laufzeit verfügbar.';

export const llamaCppBrowser__no_imported_models = (): string => "Keine importierten Modelle";

export const llamaCppBrowser__not_checked = (): string => "Nicht geprüft";

export const llamaCppBrowser__operation_failed = (): string => "Vorgang fehlgeschlagen";

export const llamaCppBrowser__or_choose_files_from_your_device = (): string => "Oder heruntergeladene Dateien auf Ihrem Gerät auswählen.";
