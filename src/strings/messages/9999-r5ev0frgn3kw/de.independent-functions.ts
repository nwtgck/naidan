export const Narration__audio_generation = (): string => 'Audiogenerierung';

export const Narration__switch_to_llama_cpp = (): string => 'Zu llama.cpp';

export const Narration__loading_session = (): string => 'Sitzung wird geladen…';

export const Narration__text_to_read_aloud = (): string => 'Text zum Vorlesen';

export const Narration__reading_language = (): string => 'Vorlesesprache';

export const Narration__enter_text_to_read_aloud = (): string => 'Text zum Vorlesen eingeben…';

export const Narration__clear_text = (): string => 'Text löschen';

export const Narration__voice = (): string => 'Stimme';

export const Narration__built_in_voice = (): string => 'Im Modell enthaltene Stimme';

export const Narration__choose_a_reference_file = (): string => 'Wähle eine Referenzdatei aus.';

export const Narration__choose_reference_file_again = (): string => 'Wähle die Referenzdatei erneut aus, um Audio zu erzeugen.';

export const Narration__voice_description = (): string => 'Stimmbeschreibung';

export const Narration__voice_description_example = (): string => 'Beispiel: eine sanfte, klare, eher tiefe Stimme';

export const Narration__speaking_style = (): string => 'Sprechweise';

export const Narration__speaking_style_example = (): string => 'Beispiel: langsam, wie in einem Gespräch';

export const Narration__voice_library_and_new_voices = (): string => 'Stimmbibliothek und neue Stimmen';

export const Narration__irodori_voice_help = (): string => 'Mit Irodori-TTS kannst du gespeicherte Stimmen oder Referenzdateien verwenden.';

export const Narration__create_a_new_voice = (): string => 'Neue Stimme erstellen';

export const Narration__add_reference_audio_or_gguf = (): string => 'Referenzaudio oder Stimmen-GGUF hinzufügen';

export const Narration__advanced_settings = (): string => 'Erweiterte Einstellungen';

export const Narration__seed = (): string => 'Seed';

export const Narration__random = (): string => 'Zufällig';

export const Narration__downloading_model = (): string => 'Modell wird heruntergeladen';

export const Narration__generating_audio = (): string => 'Audio wird erzeugt';

export const Narration__download_and_generate = (): string => 'Herunterladen und erzeugen';

export const Narration__generate_with_new_voice = (): string => 'Mit neuer Stimme erzeugen';

export const Narration__generate_audio = (): string => 'Audio erzeugen';

export const Narration__generated_audio = (): string => 'Erzeugtes Audio';

export const Narration__model_length_limit = (): string => 'Das Längenlimit des Modells wurde erreicht. Das Textende fehlt möglicherweise.';

export const Narration__favorite = (): string => 'Favorit';

export const Narration__export_audio = (): string => 'Audio exportieren';

export const Narration__script_and_generation_settings = (): string => 'Manuskript und Einstellungen';

export const Narration__restore_script_and_settings = (): string => 'Manuskript und Einstellungen wiederherstellen';

export const Narration__save_this_voice = (): string => 'Diese Stimme speichern';

export const Narration__voice_name = (): string => 'Stimmname';

export const Narration__add = (): string => 'Hinzufügen';

export const Narration__generation_history = (): string => 'Verlauf';

export const Narration__preparing_audio = (): string => 'Audio wird vorbereitet…';

export const Narration__generated_audio_appears_here = (): string => 'Hier erscheint dein erzeugtes Audio.';

export const Narration__character_count = ({ count }: { count: number }): string => String(count) + ' Zeichen';

export const audioStudio__new_session = (): string => "Neue Sitzung";

export const audioStudio__memory_only = (): string => "Dieser Speichermodus speichert keine Entwürfe oder Takes. Exportiere das Audio vor dem Verlassen.";

export const audioStudio__cannot_read = (): string => "Sitzungen konnten nicht geladen werden. Zum Schutz der Daten ist das automatische Speichern deaktiviert.";

export const audioStudio__cannot_save = (): string => "Änderungen wurden nicht gespeichert. Prüfe den freien Speicherplatz vor dem Verlassen.";

export const audioStudio__another_editor = (): string => "Ein anderes Fenster hat die Sitzungen geändert. Sichere deine Arbeit vor dem Neuladen.";

export const Narration__new_voice = (): string => "Neue Stimme";

export const Narration__reference_audio = (): string => "Referenzaufnahme";

export const Narration__voice_library = (): string => "Stimmbibliothek";

export const Narration__from_description = (): string => "Aus einer Beschreibung";

export const Narration__without_a_reference = (): string => "Ohne Referenzaufnahme";

export const Narration__select_audio = (): string => "Audiodatei auswählen";

export const Narration__no_compatible_voice_model = (): string => "Auf diesem Gerät gibt es kein kompatibles Sprachmodell.";

export const Narration__take = ({ number }: { number: string }): string => `Aufnahme ${number}`;

export const Narration__script = ({ number }: { number: number }): string => `Skript ${number}`;

export const AudioDrama__select_voice = (): string => 'Stimme auswählen';

export const AudioDrama__choose_voices_for = ({ names }: { names: string }): string => `Wähle eine gespeicherte Stimme für ${names}.`;

export const AudioDrama__save_a_voice_first = (): string => 'Speichere bei der Audioerzeugung eine Stimme und weise sie den Figuren zu.';

export const AudioDrama__acting_direction = (): string => 'Regieanweisung';

export const AudioDrama__add = (): string => 'Hinzufügen';

export const AudioDrama__add_line = (): string => 'Zeile hinzufügen';

export const AudioDrama__calmly = (): string => 'Ruhig';

export const AudioDrama__cast = (): string => 'Figuren';

export const AudioDrama__character = (): string => 'Figur';

export const AudioDrama__character_number = ({ number }: { number: number }): string => `Figur ${number}`;

export const AudioDrama__cheerfully = (): string => 'Fröhlich';

export const AudioDrama__choose_matching_model = (): string => 'Wähle Drama 3 für das ganze Skript oder ein Sprachsynthesemodell für einzelne Zeilen.';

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

export const AudioDrama__regenerate = (): string => 'Erneut generieren';

export const AudioDrama__save_audio = (): string => 'Audio speichern';

export const AudioDrama__script = (): string => 'Skript';

export const AudioDrama__seconds = ({ seconds }: { seconds: string }): string => `${seconds} s`;

export const AudioDrama__select_a_speech_model = (): string => 'Wähle ein unterstütztes Sprachmodell.';

export const AudioDrama__slowly = (): string => 'Langsam';

export const AudioDrama__stop_preview = (): string => 'Vorschau stoppen';

export const AudioDrama__surprised = (): string => 'Überrascht';

export const AudioDrama__timeline = (): string => 'Zeitleiste';

export const AudioDrama__voice_for = ({ name }: { name: string }): string => `Stimme für ${name}`;

export const AudioDrama__whisper = (): string => 'Flüsternd';

export const AudioDrama__whole_script = (): string => 'Ganzes Skript';

export const speechCues__pause = (): string => 'Pause';

export const speechCues__emphasis = (): string => 'Betonung';

export const speechCues__whisper = (): string => 'Flüstern';

export const speechCues__slow = (): string => 'Langsam';

export const speechCues__fast = (): string => 'Schnell';

export const speechCues__soft = (): string => 'Sanft';

export const speechCues__stress = (): string => 'Akzent';

export const speechCues__forceful = (): string => 'Kraftvoll';

export const speechCues__calm_narration = (): string => 'Ruhig erzählen';

export const speechCues__giggle = (): string => 'Kichern';

export const speechCues__inhale = (): string => 'Einatmen';

export const speechCues__sigh = (): string => 'Seufzen';

export const speechCues__laugh = (): string => 'Lachen';

export const speechCues__speaker = ({ number }: { number: number }): string => `Sprecher ${number}`;

export const SpeechScriptEditor__edit_cue = ({ label }: { label: string }): string => (
  `Regieanweisung „${label}“ bearbeiten`
);

export const SpeechScriptEditor__edit_end_of_cue = ({ label }: { label: string }): string => (
  `Ende der Regieanweisung „${label}“ bearbeiten`
);

export const SpeechScriptEditor__apply_to_selection = ({ label }: { label: string }): string => (
  `„${label}“ auf die Auswahl anwenden`
);

export const SpeechScriptEditor__cues = (): string => 'Regie';

export const SpeechScriptEditor__edit = (): string => 'Bearbeiten';

export const SpeechScriptEditor__raw = (): string => 'Quelltext';

export const SpeechCuePalette__change_cue = (): string => 'Regieanweisung ändern';

export const SpeechCuePalette__add_cue = (): string => 'Regieanweisung hinzufügen';

export const SpeechCuePalette__speaker_tag = (): string => 'Sprecher-Tag';

export const SpeechCuePalette__change_range_cue = (): string => 'Regieanweisung für den Bereich ändern';

export const SpeechCuePalette__close = (): string => 'Schließen';

export const SpeechCuePalette__at_cursor = (): string => 'An der Cursorposition';

export const SpeechCuePalette__custom_cue = (): string => 'Eigene Regieanweisung';

export const SpeechCuePalette__in_english_for_example_calm = (): string => 'Auf Englisch, z. B. calm';

export const SpeechCuePalette__for_example_whisper_softly = (): string => 'Z. B. leise flüstern';

export const SpeechCuePalette__change = (): string => 'Ändern';

export const SpeechCuePalette__insert = (): string => 'Einfügen';

export const SpeechCuePalette__selected_range = (): string => 'Ausgewählter Bereich';

export const SpeechCuePalette__edit_in_raw = (): string => 'Im Quelltext bearbeiten';

export const SpeechCuePalette__remove_speaker_tag = (): string => 'Sprecher-Tag entfernen';

export const SpeechCuePalette__remove_cue = (): string => 'Regieanweisung entfernen';

export const AppSidebar__new_studio_session = (): string => 'Neue Sitzung';

export const MediaSessions__sessions = (): string => 'Sitzungen';

export const MediaSessions__delete_session = (): string => 'Sitzung löschen';

export const MediaSessions__delete_session_and_its_contents = ({ name }: { name: string }): string => `„${name}“ und alle Inhalte löschen? Diese Aktion lässt sich nicht rückgängig machen.`;

export const StudioLayout__session_name = (): string => 'Sitzungsname';

export const StudioLayout__rename_session = ({ name }: { name: string }): string => `„${name}“ umbenennen`;

export const StudioRunButton__stop = (): string => 'Stoppen';

export const StudioSelect__filter_options = (): string => 'Optionen filtern';

export const StudioSelect__no_matching_options = (): string => 'Keine passenden Optionen';

export const audioGeneration__switch_to_speech_cpp = (): string => 'Zu speech.cpp wechseln';

export const StudioModelSelector__model = (): string => "Modell";

export const StudioModelSelector__for_speech_synthesis = (): string => "Für Sprachsynthese";

export const StudioModelSelector__for_audio_enhancement = (): string => "Für Audioverbesserung";

export const StudioModelSelector__for_subtitles = (): string => "Für Untertitel";

export const StudioModelSelector__for_audio_drama = (): string => "Für Hörspiele";

export const StudioModelSelector__stored_on_this_device = (): string => "Auf diesem Gerät gespeichert";

export const StudioModelSelector__select_the_model_again = (): string => "Wähle das Modell erneut aus.";

export const StudioModelSelector__nine_built_in_voices = (): string => "Neun integrierte Stimmen";

export const StudioModelSelector__describe_the_speaking_style = (): string => "Sprechstil mit Worten beschreiben";

export const StudioModelSelector__japanese_narration_with_cues = (): string => "Japanischer Sprechertext mit Regieanweisungen";

export const StudioModelSelector__voice_description_reference_audio_and_cues = (): string => "Stimmbeschreibung, Referenzaufnahme und Regieanweisungen";

export const StudioModelSelector__japanese_speech_synthesis = (): string => "Japanische Sprachsynthese";

export const StudioModelSelector__generate_multiple_characters_together = (): string => "Stimmen mehrerer Figuren zusammen erzeugen";

export const StudioModelSelector__multilingual_transcription = (): string => "Mehrsprachige Transkription";

export const StudioModelSelector__japanese_transcription = (): string => "Japanische Transkription";

export const StudioModelSelector__reduce_noise_and_echo = (): string => "Rauschen und Hall für klarere Sprache reduzieren";

export const StudioModelSelector__reduce_noise_and_keep_laughter = (): string => "Rauschen reduzieren und Lachen erhalten";

export const StudioModelSelector__download_to_check_compatibility = (): string => "Zum Prüfen der Kompatibilität herunterladen";

export const AudioTarget__compute_with = (): string => 'Berechnen auf';

export const AudioTarget__this_device = (): string => 'Diesem Gerät';

export const AudioTarget__connection_unavailable = (): string => 'Naidan RPC-Verbindung nicht verfügbar';

export const AudioTarget__refresh_models = (): string => 'Modellliste aktualisieren';

export const AudioTarget__connect_in_rpc_settings = (): string => 'Verbinde dich in den Naidan RPC-Einstellungen mit dem ausgewählten Gerät.';

export const AudioTarget__could_not_load_models = (): string => 'Die Modellliste konnte nicht geladen werden. Prüfe die Verbindung und die Berechtigungen und aktualisiere die Liste.';

export const AudioTarget__loading_models = (): string => 'Modellliste wird geladen…';

export const AudioTarget__no_models_available = (): string => 'Auf dem ausgewählten Gerät stehen keine Modelle für diese Aufgabe zur Verfügung.';

export const AudioTarget__input_sent_to_selected_device = (): string => 'Beim Start wird deine Eingabe an das ausgewählte Gerät gesendet.';

export const AudioTarget__local_audio_unavailable_in_portable_html = (): string => 'Die portable HTML-Version kann auf diesem Gerät kein Audio verarbeiten. Verwende Naidan RPC oder öffne die gehostete Version.';

export const AudioTarget__could_not_check_permissions = (): string => 'Die Berechtigungen auf dem ausgewählten Gerät konnten nicht bestätigt werden. Aktualisiere die Modellliste und versuche es erneut.';

export const AudioTarget__not_allowed_on_selected_device = (): string => 'Das ausgewählte Gerät erlaubt diese Aufgabe nicht. Prüfe dort die Naidan RPC-Berechtigungen und aktualisiere die Modellliste.';

export const StudioPlayer__play = (): string => 'Wiedergabe';

export const StudioPlayer__pause = (): string => 'Pause';

export const StudioPlayer__go_back_5_seconds = (): string => '5 Sekunden zurück';

export const StudioPlayer__skip_ahead_5_seconds = (): string => '5 Sekunden vor';

export const StudioPlayer__could_not_play_media = (): string => 'Die Datei konnte nicht wiedergegeben werden.';

export const StudioWaveform__playback_position = (): string => 'Wiedergabeposition';

export const ExportOptions__file_name = (): string => 'Dateiname';

export const ExportOptions__export = (): string => 'Exportieren';

export const ExportOptions__plain_text = (): string => 'Nur Text';

export const ExportOptions__could_not_export_file = (): string => 'Die Datei konnte nicht exportiert werden.';

export const ExportOptions__check_subtitle_times = (): string => 'Prüfe die Start- und Endzeiten der einzelnen Untertitel.';
