export const launcher__back = (): string => "Zurück";

export const launcher__categories = (): string => "Kategorien";

export const launcher__chat = (): string => "Chat";

export const launcher__close = (): string => "Schließen";

export const launcher__connect_and_run_multiple_steps = (): string => "Mehrere Schritte verbinden und ausführen";

export const launcher__create = (): string => "Erstellen";

export const launcher__create_images_from_text = (): string => "Bilder aus Text erstellen";

export const launcher__create_subtitles_and_edit_video = (): string => "Untertitel erstellen und Videos bearbeiten";

export const launcher__developer_tools = (): string => "Entwicklerwerkzeuge";

export const launcher__edit = (): string => "Bearbeiten";

export const launcher__features = (): string => "Funktionen";

export const launcher__find_a_feature = (): string => "Eine Funktion finden";

export const launcher__image_generation = (): string => "Bildgenerierung";

export const launcher__live_conversation = (): string => "Live-Gespräch";

export const launcher__long_form_dictation = (): string => "Längere Texte diktieren";

export const launcher__more_features = (): string => "Weitere Funktionen";

export const launcher__no_matching_features = (): string => "Keine passenden Funktionen";

export const launcher__perform_a_script_with_multiple_voices = (): string => "Ein Drehbuch mit mehreren Stimmen vertonen";

export const launcher__read_text_in_a_voice_you_choose = (): string => "Text mit einer Stimme nach Wahl vorlesen";

export const launcher__recording_enhancement = (): string => "Aufnahmen verbessern";

export const launcher__reduce_noise_and_echo_in_recordings = (): string => "Rauschen und Echo in Aufnahmen reduzieren";

export const launcher__return_to_your_conversation = (): string => "Zum Gespräch zurückkehren";

export const launcher__speak_and_write = (): string => "Sprechen und Schreiben";

export const launcher__talk_with_ai_using_your_voice = (): string => "Per Sprache mit KI sprechen";

export const launcher__translate_text_into_another_language = (): string => "Text in eine andere Sprache übersetzen";

export const launcher__translation = (): string => "Übersetzung";

export const launcher__turn_recordings_and_videos_into_text = (): string => "Aufnahmen und Videos in Text umwandeln";

export const launcher__video_and_subtitle_editing = (): string => "Video- und Untertitelbearbeitung";

export const launcher__workflows = (): string => "Workflows";

export const launcher__write_by_speaking = (): string => "Texte beim Sprechen verfassen";

export const liveConversation__add_attachment = (): string => 'Add an attachment';

export const liveConversation__allow_shell_tools = (): string => 'Allow browser shell tools';

export const liveConversation__allow_writes = (): string => 'Allow writes to this folder';

export const liveConversation__answer_text = (): string => 'Answer text';

export const liveConversation__applied_volume_multiplier = (): string => "Angewendeter Faktor";

export const liveConversation__approval = (): string => 'Waiting for tool approval';

export const liveConversation__approval_required = (): string => 'Review the commands before continuing';

export const liveConversation__approve_commands = (): string => 'Approve the listed commands';

export const liveConversation__as_fast_as_possible = (): string => "So schnell wie möglich";

export const liveConversation__assistant = (): string => 'Model';

export const liveConversation__attach_images = (): string => 'Attach images to the next turn';

export const liveConversation__attachment_limits = (): string => 'Attach up to 4 images and 1 audio file (16 MiB each). Audio must be at most 3 minutes and supported by this browser.';

export const liveConversation__audio_details = (): string => 'Audio details';

export const liveConversation__audio_details_help = (): string => 'Measured from the samples sent to the model. Replay uses those same samples, after conversion to mono and the model sample rate. No loudness normalization is applied.';

export const liveConversation__audio_file = (): string => 'Audio file';

export const liveConversation__audio_file_generation_unavailable = (): string => "Die Analyse mit Audiodateien ist für das ausgewählte Modell noch nicht verfügbar.";

export const liveConversation__audio_file_limits = (): string => "Wähle eine Audiodatei mit höchstens 16 MiB und 180 Sekunden.";

export const liveConversation__audio_input_method = (): string => "Audioeingabe";

export const liveConversation__audio_retention_failed = (): string => 'Could not keep this audio for replay. The conversation can continue.';

export const liveConversation__audio_retention_limit = (): string => 'The 64 MiB audio retention limit was reached. This audio will not be kept for replay; the conversation can continue.';

export const liveConversation__audio_sent_to_model = (): string => 'Audio sent to the model';

export const liveConversation__audio_statistics = ({ seconds, sampleRate, peak, rms, clipped }: { seconds: string, sampleRate: number, peak: string, rms: string, clipped: number }): string => `${seconds}s · ${sampleRate} Hz · peak ${peak} · RMS ${rms} · clipped ${clipped}`;

export const liveConversation__audio_to_response = (): string => "Audio → Antwort";

export const liveConversation__audio_to_transcription = (): string => "Audio → Transkription";

export const liveConversation__automatic_recognition_language = (): string => "Automatisch / Modellstandard";

export const liveConversation__back_to_chats = (): string => "Zurück zu den Chats";

export const liveConversation__cancel_generation = (): string => "Generierung abbrechen";

export const liveConversation__cancel_model_loading = (): string => "Laden abbrechen";

export const liveConversation__cancel_pending = (): string => 'Remove from queue';

export const liveConversation__cancel_transcription = (): string => "Transkription abbrechen";

export const liveConversation__capture_processing = (): string => "Audioverarbeitung des Browsers";

export const liveConversation__catch_up_input_frames = (): string => "Aufholend gesendete Eingabeframes";

export const liveConversation__channels_and_playback = (): string => 'Channels and playback';

export const liveConversation__channels_help = (): string => 'Captured when you send or start talking. Queued messages keep their choices. Changing channels does not reload the model.';

export const liveConversation__checking_loaded_model = (): string => "Geladenes Modell wird geprüft…";

export const liveConversation__checking_model = (): string => "Modell wird geprüft…";

export const liveConversation__choose_a_valid_seed = (): string => "Wähle in den Analyseeinstellungen einen ganzzahligen Seed ab 0.";

export const liveConversation__choose_a_valid_session_duration = (): string => "Wähle in den Einstellungen eine maximale Gesprächsdauer zwischen 1 und 3600 Sekunden.";

export const liveConversation__choose_audio_file = (): string => "Audiodatei auswählen";

export const liveConversation__choose_model = (): string => 'Choose a local model';

export const liveConversation__choose_output_channel = (): string => 'Choose voice, text, or both for the next response.';

export const liveConversation__clear_conversation = (): string => 'Clear conversation';

export const liveConversation__clear_investigation_record = (): string => "Protokoll löschen";

export const liveConversation__close_settings = (): string => 'Close settings';

export const liveConversation__closing = (): string => 'Ending session…';

export const liveConversation__compare_the_same_audio = (): string => "Übergib dasselbe Audio an das geladene Modell und höre dir die Antwort an oder speichere sie. Das Mikrofon wird nicht verwendet.";

export const liveConversation__comparison_audio_retention_limit = (): string => "Die Generierung wurde wegen des Speicherlimits für Audiodaten gestoppt. Verfügbar sind nur die Audiodaten, die im Speicher behalten werden konnten.";

export const liveConversation__comparison_retention_limit_reached = (): string => "Die Generierung wurde wegen des Speicherlimits für Vergleichsergebnisse gestoppt.";

export const liveConversation__continuous_audio_session = (): string => "Fortlaufende Audiositzung";

export const liveConversation__continuous_conversation = (): string => "Fortlaufendes Sprachgespräch";

export const liveConversation__continuous_conversation_help = (): string => 'Kopfhörer werden empfohlen. Sprich kurz, sobald das Mikrofon bereit ist, und warte dann auf die Antwort, ohne zu stoppen. Die Stopp-Taste beendet das gesamte Gespräch einschließlich der Antwort. Texteingabe, Anhänge, Transkription und Shell-Werkzeuge sind bei Mikrofongesprächen nicht verfügbar.';

export const liveConversation__continuous_conversation_running = (): string => "Gespräch läuft";

export const liveConversation__conversation = (): string => 'Conversation';

export const liveConversation__conversation_and_responses = (): string => "Mit dem ausgewählten Modell sprechen";

export const liveConversation__conversation_language = (): string => "Gesprächssprache";

export const liveConversation__conversation_language_help = (): string => 'Um die Gesprächssprache festzulegen, gib auch Anweisungen ein. Ohne Anweisungen antwortet das Modell möglicherweise in einer anderen Sprache.';

export const liveConversation__conversation_settings = (): string => 'Conversation settings';

export const liveConversation__conversation_stopped = (): string => "Gespräch gestoppt; das Modell bleibt geladen";

export const liveConversation__conversation_time_limit_reached = (): string => "Das Gespräch hat sein Zeitlimit erreicht. Starte es erneut, um fortzufahren.";

export const liveConversation__copy_transcription = (): string => "Gesamten Text kopieren";

export const liveConversation__could_not_copy_transcription = (): string => "Das Transkript konnte nicht kopiert werden. Wähle den Text aus und kopiere ihn manuell.";

export const liveConversation__creating_investigation_zip = (): string => "ZIP wird erstellt…";

export const liveConversation__ctrl_or_cmd_enter_to_send = (): string => 'Ctrl / Cmd + Enter to send';

export const liveConversation__deny_commands = (): string => 'Decline commands';

export const liveConversation__diagnostics = (): string => "Analysetools";

export const liveConversation__dialogue_start_ready_time = (): string => "Gesprächsstart abgeschlossen nach";

export const liveConversation__discard_microphone_recording = (): string => "Aufnahme verwerfen";

export const liveConversation__discarded = (): string => 'Discarded from model memory';

export const liveConversation__download_then_start = (): string => 'Download a model from the catalog, or select an existing one, then start the conversation. You can prepare a message below.';

export const liveConversation__draft_channel_disabled = (): string => 'This draft includes a disabled or unsupported input channel. Enable it or remove the attachment before sending.';

export const liveConversation__drop_attachments = (): string => 'Drop images or an audio file';

export const liveConversation__drop_or_choose_audio = (): string => "Lege hier eine Audiodatei ab oder wähle eine aus.";

export const liveConversation__edit_pending_message = (): string => 'Next message';

export const liveConversation__empty_conversation = (): string => 'Start a session, then speak, type, or add an image. Microphone access starts only when you press record.';

export const liveConversation__end_session = (): string => 'End session';

export const liveConversation__enter_to_send = (): string => 'Enter to send · Shift+Enter for a new line';

export const liveConversation__ephemeral_session = (): string => 'Conversation and audio disappear on reload. Files written by the browser shell remain.';

export const liveConversation__execution_interruption = (): string => "Unterbrechungsgrund";

export const liveConversation__execution_rtf = (): string => "Ausführungs-RTF";

export const liveConversation__execution_rtf_includes_waits = (): string => "Der Ausführungs-RTF ist die Ausführungszeit pro Sekunde Ausgabeaudio. Er umfasst Wartezeiten für Eingabetempo, Verarbeitung und Übertragung und misst nicht allein die Inferenzgeschwindigkeit. Modellladen und Eingabevorbereitung werden getrennt gemessen.";

export const liveConversation__execution_time = (): string => "Ausführungszeit";

export const liveConversation__failed = (): string => 'The operation could not be completed. Check the details below.';

export const liveConversation__fast_input_pacing_help = (): string => "Sendet jeden Teil, sobald die Verarbeitung es zulässt, ohne absichtliche Wartezeiten.";

export const liveConversation__file_generation_statistics = ({ submitted, frames, seconds, tail, gaps }: { submitted: number, frames: number, seconds: string, tail: string, gaps: number }): string => `Angenommen: ${submitted} Samples · Ausgabe: ${frames} Frames · Verstrichen: ${seconds} s · Stille am Ende: ${tail} s · Sequenzlücken: ${gaps}`;

export const liveConversation__first_output_frame = (): string => "Erster Ausgabeframe";

export const liveConversation__first_output_may_precede_input = (): string => "Die erste Ausgabe kann ein Anfangsframe vor dem Senden der Eingabe sein. Dies ist nicht die Wartezeit auf eine Antwort auf das Audio.";

export const liveConversation__fixed_seed_help = (): string => "Der Standardwert ist 0. Verwende beim Vergleichen denselben Seed. Die Ergebnisse können dennoch je nach Umgebung abweichen.";

export const liveConversation__folder = (): string => 'Folder';

export const liveConversation__generate_again = (): string => "Erneut generieren";

export const liveConversation__generate_from_audio_file = (): string => "Aus einer Audiodatei generieren";

export const liveConversation__generate_response = (): string => "Antwort generieren";

export const liveConversation__generated_response = (): string => "Generierte Antwort";

export const liveConversation__generating_response = (): string => "Antwort wird generiert…";

export const liveConversation__generation_cancelled = (): string => "Generierung abgebrochen";

export const liveConversation__generation_complete = (): string => "Generierung abgeschlossen";

export const liveConversation__generation_stopped = (): string => "Generierung gestoppt";

export const liveConversation__hide_answer_text = (): string => 'Hide generated answer text';

export const liveConversation__idle = (): string => 'Not started';

export const liveConversation__image_limit = (): string => 'Use up to four images, each no larger than 16 MiB.';

export const liveConversation__images = (): string => 'Images';

export const liveConversation__images_require_omni = (): string => 'Image input is available after an Omni model has loaded. Video is not included.';

export const liveConversation__include_input_audio = (): string => "Eingabeaudio einschließen";

export const liveConversation__include_instruction_text = (): string => "Anweisungstext einschließen";

export const liveConversation__inference_engine = (): string => "Inferenz-Engine";

export const liveConversation__input_after_volume_adjustment = (): string => "Eingabeaudio nach der Lautstärkeanpassung";

export const liveConversation__input_after_volume_adjustment_help = (): string => "Die Originaldatei bleibt unverändert. Du kannst das nach der Lautstärkeanpassung zur Übertragung angenommene Audio abspielen oder speichern. Bei einem vorzeitigen Stopp kann es Audio enthalten, das das Modell noch nicht verarbeitet hat.";

export const liveConversation__input_audio = (): string => "Eingabeaudio";

export const liveConversation__input_audio_cannot_keep_up = (): string => "Die Verarbeitung des Mikrofonaudios konnte nicht mithalten. Das Gespräch wurde gestoppt, um Audioverluste zu vermeiden. Starte es erneut.";

export const liveConversation__input_audio_length = (): string => "Dauer des Eingabeaudios";

export const liveConversation__input_before_volume_adjustment = (): string => "Eingabeaudio vor der Lautstärkeanpassung";

export const liveConversation__input_channels = (): string => 'Input channels';

export const liveConversation__input_finished_early = (): string => "Die Eingabe wurde beendet, bevor das gesamte geplante Audio gesendet war.";

export const liveConversation__input_level_not_observed = (): string => "Noch nicht gemessen";

export const liveConversation__input_pacing = (): string => "Eingabetempo";

export const liveConversation__input_pacing_measurements = (): string => "Messwerte zum Eingabetempo";

export const liveConversation__input_preparation_time = (): string => "Vorbereitung der Eingabe";

export const liveConversation__input_processed_offline = (): string => 'Audio und Nachrichten werden offline in deinem Browser verarbeitet.';

export const liveConversation__input_queue_limit_reached = (): string => "Unterbrochen, weil ausstehende Eingaben das Limit erreicht haben. Die Verarbeitung konnte mit diesem Eingabetempo nicht mithalten.";

export const liveConversation__input_submission_time = (): string => "Dauer der Eingabeübermittlung";

export const liveConversation__input_text = (): string => 'Message';

export const liveConversation__input_volume = (): string => "Eingabelautstärke";

export const liveConversation__input_volume_clipped = ({ count }: { count: number }): string => `Bei der Lautstärkeanpassung wurden ${count} Samples begrenzt. Verringere den Faktor und versuche es erneut, um Verzerrungen zu vermeiden.`;

export const liveConversation__input_volume_comparison = (): string => "Vergleich der Eingabelautstärke";

export const liveConversation__input_volume_comparison_help = (): string => "Wähle eine oder mehrere Eingabelautstärken. Die Antworten werden nacheinander mit demselben Audio, Modell und denselben Einstellungen generiert.";

export const liveConversation__input_volume_help = (): string => "Passe die Eingabelautstärke mit dem gewählten Faktor an. Bei 1× bleibt sie unverändert. Die Lautstärke wird nicht automatisch angepasst.";

export const liveConversation__instructions = (): string => 'Conversation instructions';

export const liveConversation__interrupt = (): string => 'Interrupt / discard this turn';

export const liveConversation__interrupt_and_talk = (): string => 'Interrupt and talk';

export const liveConversation__interrupted_when_page_hidden = (): string => "Unterbrochen, weil die Seite ausgeblendet wurde. Halte diese Seite beim Vergleich des Echtzeittempos sichtbar.";

export const liveConversation__interruption_help = (): string => 'Stop playback and discard the current turn from the model context, including your input. Browser shell file changes are not undone.';

export const liveConversation__introduction = (): string => 'Talk with one local LFM3-Audio or Omni model. Add text or images without changing your existing chats.';

export const liveConversation__investigation_record = (): string => "Analyseprotokoll";

export const liveConversation__investigation_record_after_run = (): string => "Führe eine Analyse aus, um das Protokoll speichern zu können.";

export const liveConversation__investigation_settings = (): string => "Einstellungen für die Analyse";

export const liveConversation__investigation_task = (): string => "Analyseaufgabe";

export const liveConversation__investigation_zip_contents = (): string => "Speichert Ergebnistext, Modellinformationen, Messwerte und verfügbare Protokolle. Eingabeaudio und Anweisungstext sind standardmäßig nicht enthalten.";

export const liveConversation__keep_audio_help = (): string => 'Standardmäßig aus. Aktiviere die Option vor dem Gespräch oder der Nachricht. Audio bleibt nur zur Wiedergabe oder zum WAV-Download im Speicher. Ausschalten löscht das gespeicherte Gesprächsaudio. Erneutes Einschalten gilt erst für das nächste Gespräch oder die nächste Nachricht. Untersuchungsergebnisse werden dadurch nicht gelöscht. Ein neues Gespräch oder Neuladen löscht gespeichertes Audio.';

export const liveConversation__keep_audio_in_memory = (): string => "Audio zur Wiedergabe im Speicher behalten";

export const liveConversation__latest_messages = (): string => 'Latest messages';

export const liveConversation__limit = (): string => 'Response reached its limit';

export const liveConversation__listening = (): string => 'Listening…';

export const liveConversation__live_conversation = (): string => 'Live conversation';

export const liveConversation__live_input_auto_gain_control = (): string => "Automatische Verstärkungsregelung (AGC)";

export const liveConversation__live_input_clipped = (): string => "Verringere den Eingabefaktor, um Verzerrungen zu vermeiden.";

export const liveConversation__live_input_echo_cancellation = (): string => "Echounterdrückung (AEC)";

export const liveConversation__live_input_level_help = (): string => "Der Faktor wird auf das Mikrofonaudio angewendet. Die Pegel werden nur gemessen, solange dieser Bereich geöffnet ist.";

export const liveConversation__live_input_noise_suppression = (): string => "Rauschunterdrückung (NS)";

export const liveConversation__live_input_processing_off = (): string => "Aus";

export const liveConversation__live_input_processing_on = (): string => "Ein";

export const liveConversation__llama_cpp_investigation_unavailable = (): string => "llama.cpp im Browser (für diese Analyse nicht unterstützt)";

export const liveConversation__load_model = (): string => "Modell laden";

export const liveConversation__load_model_to_generate = (): string => "Lade vor dem Generieren ein Modell in den Gesprächseinstellungen.";

export const liveConversation__load_selected_model_to_switch = (): string => "Wähle „Modell laden“, um das Modell zu wechseln. Bis dahin bleibt das aktuelle Modell geladen.";

export const liveConversation__loaded_model = ({ name }: { name: string }): string => `Geladen: ${name}`;

export const liveConversation__loading = (): string => 'Loading model…';

export const liveConversation__loading_runtime = (): string => "Laufzeitumgebung (Wasm) wird geladen…";

export const liveConversation__manage_models_and_runtime = (): string => 'Manage models and runtime';

export const liveConversation__match_peak_to_percent = ({ percent }: { percent: string }): string => `Spitzenwert auf ${percent}% angleichen`;

export const liveConversation__maximum_input_schedule_delay = (): string => "Maximale Verzögerung beim Senden";

export const liveConversation__maximum_output_lateness = (): string => "Maximale Ausgabeverzögerung";

export const liveConversation__maximum_pending_input = (): string => "Maximale ausstehende Eingabe";

export const liveConversation__maximum_session_seconds = (): string => "Maximale Gesprächsdauer (Sekunden)";

export const liveConversation__message_placeholder = (): string => 'Type a message, paste an image, or talk…';

export const liveConversation__microphone = (): string => 'Microphone';

export const liveConversation__microphone_and_response_audio_run_together = (): string => 'Verwende Kopfhörer. Sprich kurz, sobald das Mikrofon bereit ist, und warte auf die Antwort, ohne zu stoppen. Die Stopp-Taste beendet das gesamte Gespräch.';

export const liveConversation__microphone_audio_delay = ({ seconds }: { seconds: string }): string => `Das Mikrofonaudio ist um ${seconds} Sekunden verzögert.`;

export const liveConversation__microphone_muted = (): string => "Mikrofon stummgeschaltet";

export const liveConversation__microphone_recording_help = (): string => "Beim Stoppen wird die Aufnahme mit dem geladenen Spracherkennungsmodell transkribiert. Ohne geladenes Modell kannst du die Aufnahme abspielen und speichern. Aufnahmen sind auf 3 Minuten begrenzt.";

export const liveConversation__microphone_recording_in_progress = (): string => "Mikrofonaufnahme läuft";

export const liveConversation__model = (): string => 'Model';
