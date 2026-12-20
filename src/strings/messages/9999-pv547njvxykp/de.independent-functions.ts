export const AudioDrama__script_voice = (): string => 'Stimme im Skript';

export const AudioDrama__choose_automatically = (): string => 'Automatisch auswählen';

export const AudioDrama__use_a_line_or_sample = (): string => 'Eine passende Zeile dient als Stimmreferenz. Fehlt eine solche Zeile, wird eine separate Hörprobe erzeugt.';

export const AudioDrama__choose_a_new_voice = (): string => 'Neue Stimme wählen';

export const AudioDrama__use_this_voice = (): string => 'Die Stimme dieser Zeile für die Figur verwenden';

export const AudioDrama__preview_voice = (): string => 'Stimme anhören';

export const AudioDrama__preparing_voice = (): string => 'Stimme wird vorbereitet…';

export const generateDrama__could_not_establish_voice = (): string => 'Die Stimmreferenz konnte nicht erstellt werden. Versuche es erneut oder wähle eine gespeicherte Stimme.';

export const scriptData__line = ({ line, message }: { line: number; message: string }): string => `Zeile ${line} – ${message}`;

export const scriptData__entry = ({ entry, message }: { entry: number; message: string }): string => `Eintrag ${entry} – ${message}`;

export const scriptData__enter_script = (): string => 'Gib ein Skript ein.';

export const scriptData__check_yaml = (): string => 'Prüfe die YAML-Syntax.';

export const scriptData__check_json = (): string => 'Prüfe die JSON-Syntax.';

export const scriptData__specify_either_model_id_or_models = (): string => 'Gib entweder modelId oder models an.';

export const scriptData__model_id_must_be_nonempty = (): string => 'Gib für modelId eine nicht leere Zeichenfolge ein.';

export const scriptData__one_model_request_per_import = (): string => (
  'Gib die Modellkriterien für den gesamten Import einmal auf oberster Ebene an.'
);

export const scriptData__check_model_pattern = ({ index }: { index: number | undefined }): string => (
  `Prüfe ${index === undefined ? 'models' : 'models[' + (index - 1) + ']'}. Verwende regex für type und eine Zeichenfolge für pattern. Setze flags auf [i] oder lass es weg.`
);

export const scriptData__use_a_top_level_array = ({ key }: { key: string }): string => `Gib ${key} als Array auf oberster Ebene an.`;

export const scriptData__enter_at_least_one_script = (): string => 'Gib mindestens ein Skript ein.';

export const scriptData__enter_dialogue = (): string => 'Gib mindestens eine Dialogzeile ein.';

export const scriptData__seed_must_be_a_nonnegative_integer = (): string => 'Gib für seed eine ganze Zahl ab 0 an.';

export const scriptData__use_speaker_name_or_number = (): string => 'Gib für speaker einen Namen oder eine Zahl von 0 bis 15 an.';

export const scriptData__pause_in_seconds = (): string => 'Gib für pause eine Dauer zwischen 0 und 3 Sekunden an.';

export const scriptData__check_speaker_tags = (): string => 'Prüfe die Sprecher-Tags. Verwende Zahlen von 0 bis 15.';

export const scriptData__use_speaker_or_tags = (): string => (
  'Verwende das Feld speaker oder füge den gesamten Quelltext mit Sprecher-Tags ein.'
);

export const scriptData__must_be_a_string = ({ key }: { key: string }): string => `Gib ${key} als Zeichenfolge an.`;

export const scriptData__unsupported_fields = ({ keys }: { keys: string }): string => `Nicht unterstützte Felder – ${keys}`;

export const ScriptModelChoice__current_model = (): string => 'Aktuelles Modell';

export const ScriptModelChoice__model_id_matched = (): string => 'modelId stimmt überein';

export const ScriptModelChoice__model_id_not_found = (): string => 'Kein Modell mit dieser modelId';

export const ScriptModelChoice__select_a_model = (): string => 'Modell auswählen';

export const ScriptModelChoice__no_matching_models = (): string => 'Keine passenden Modelle';

export const ScriptModelChoice__matched_pattern = ({ index }: { index: number }): string => `Muster ${index} passt`;

export const ScriptModelChoice__check_pattern = ({ index }: { index: number }): string => `Prüfe den regulären Ausdruck ${index}`;

export const ScriptModelChoice__selected_manually = (): string => 'Manuell ausgewählt';

export const ScriptModelChoice__reset = (): string => 'Skriptvorgaben verwenden';

export const ScriptModelChoice__model_to_use = (): string => 'Zu verwendendes Modell';

export const ScriptModelChoice__specify_a_model = (): string => 'Modell vorgeben';

export const ScriptModelChoice__matching_order = (): string => (
  'Gib in modelId die vollständige ID an oder liste unter models reguläre Ausdrücke nach Priorität auf.'
);

export const ScriptModelChoice__provider_models_only = (): string => 'Nur Modelle auf dem ausgewählten Gerät werden berücksichtigt.';

export const ScriptModelChoice__prefer_local_models = (): string => 'Bei mehreren Treffern haben Modelle auf diesem Gerät Vorrang.';

export const ScriptModelChoice__it_was_a_quiet_night = (): string => 'Es war eine ruhige Nacht.';

export const ScriptJson__edit_json_jsonl_or_yaml = (): string => 'Skript in JSON, JSONL oder YAML bearbeiten';

export const ScriptJson__script_data = (): string => 'Skriptdaten';

export const ScriptJson__edit_script_and_settings = (): string => 'Skript und Einstellungen bearbeiten';

export const ScriptJson__close = (): string => 'Schließen';

export const ScriptJson__create_a_session_per_script = (): string => (
  'Jedes Skript wird mit dem gewählten Modell in einer neuen Sitzung geöffnet.'
);

export const ScriptJson__paste_multiple_scripts = (): string => 'Füge ein oder mehrere Skripte als JSON, JSONL oder YAML ein.';

export const ScriptJson__ignored_fields = ({ fields }: { fields: string }): string => (
  `Bei diesen Einstellungen werden folgende Felder ignoriert – ${fields}`
);

export const ScriptJson__copied = (): string => 'Kopiert';

export const ScriptJson__copy_script_data = (): string => 'Skriptdaten kopieren';

export const ScriptJson__copy_manually = (): string => 'Kopiere den markierten Text manuell.';

export const ScriptJson__add_scripts = ({ count }: { count: number }): string => `${count} Skripte hinzufügen`;

export const ScriptJson__add_as_new = (): string => 'Als neu hinzufügen';

export const ScriptJson__apply_to_script = (): string => 'Auf Skript anwenden';

export const DramaScriptDialog__speaker_number = ({ name, number }: { name: string; number: number }): string => (
  `${name} (Sprecher ${number})`
);

export const DramaScriptDialog__actor_voice = ({ name, voice }: { name: string; voice: string }): string => `${name} (${voice})`;

export const DramaScriptDialog__edit_raw_drama_3 = (): string => 'Drama 3-Quelltext bearbeiten';

export const DramaScriptDialog__edit_script_formats = (): string => 'JSONL, JSON, YAML oder Drama 3-Quelltext bearbeiten';

export const DramaScriptDialog__bulk_edit = (): string => 'Alle bearbeiten';

export const DramaScriptDialog__edit_entire_script = (): string => 'Gesamtes Skript bearbeiten';

export const DramaScriptDialog__close = (): string => 'Schließen';

export const DramaScriptDialog__script_formats = (): string => 'JSONL, JSON, YAML oder Drama 3-Quelltext';

export const DramaScriptDialog__copied = (): string => 'Kopiert';

export const DramaScriptDialog__copy = (): string => 'Kopieren';

export const DramaScriptDialog__script_data = (): string => 'Skriptdaten';

export const DramaScriptDialog__example_line = (): string => (
  '{"speaker":"Mina","text":"Hörst du mich?","instructions":"Flüstern","pause":0.5}'
);

export const DramaScriptDialog__copy_manually = (): string => 'Kopiere das markierte Skript manuell.';

export const DramaScriptDialog__line_count = ({ count }: { count: number }): string => count === 1 ? '1 Zeile' : `${count} Zeilen`;

export const DramaScriptDialog__keep_cues_in_speaker_lines = (): string => (
  'Sprecher-Tags beginnen eine neue Dialogzeile. Regieanweisungen bleiben im Text.'
);

export const DramaScriptDialog__speaker_and_text_help = (): string => (
  'Gib unter speaker die Figur und unter text die Dialogzeile an. Gleiche Namen gehören zur selben Rolle. Verwende instructions für Regieanweisungen und pause für die Pause in Sekunden nach der Zeile.'
);

export const DramaScriptDialog__generate_together = (): string => 'Zusammen generieren';

export const DramaScriptDialog__generate_per_line = (): string => 'Zeilenweise generieren';

export const DramaScriptDialog__applying_replaces_takes = (): string => (
  'Beim Anwenden wird erzeugtes Audio entfernt. Wähle „Als neues Skript öffnen“, um es zu behalten.'
);

export const DramaScriptDialog__open_as_new_script = (): string => 'Als neues Skript öffnen';

export const DramaScriptDialog__apply_to_script = (): string => 'Auf Skript anwenden';

export const MediaSource__change = (): string => 'Ändern';

export const MediaSource__choose_file = (): string => 'Datei auswählen';

export const MediaSource__drop_an_audio_or_video_file = (): string => "Audio- oder Videodatei hier ablegen";

export const MediaSource__drop_an_audio_file = (): string => 'Audiodatei hier ablegen';

export const MediaSource__drop_here = (): string => 'Hier ablegen';

export const RecordingEnhancement__after = (): string => 'Nachher';

export const RecordingEnhancement__apply_to = (): string => 'Anwenden auf';

export const RecordingEnhancement__before = (): string => 'Vorher';

export const RecordingEnhancement__choose_a_recording_to_show_waveform = (): string => 'Wähle eine Aufnahme aus, um die Wellenform anzuzeigen.';

export const RecordingEnhancement__choose_range = (): string => 'Bereich wählen';

export const RecordingEnhancement__clearer_speech = (): string => 'Klarere Sprache';

export const RecordingEnhancement__compare = (): string => 'Vergleichen';

export const RecordingEnhancement__could_not_enhance = (): string => 'Diese Aufnahme konnte nicht verbessert werden.';

export const RecordingEnhancement__download_and_enhance = (): string => 'Herunterladen und verbessern';

export const RecordingEnhancement__end = (): string => 'Ende';

export const RecordingEnhancement__enhance_recording = (): string => 'Aufnahme verbessern';

export const RecordingEnhancement__enhanced_playback_position = (): string => 'Wiedergabeposition nach der Verbesserung';

export const RecordingEnhancement__enhancement_method = (): string => 'Methode';

export const RecordingEnhancement__enhancing = (): string => 'Wird verbessert';

export const RecordingEnhancement__keep_laughter = (): string => 'Lachen beibehalten';

export const RecordingEnhancement__model_file = (): string => 'Modelldatei';

export const RecordingEnhancement__original_playback_position = (): string => 'Wiedergabeposition im Original';

export const RecordingEnhancement__original_recording = (): string => 'Originalaufnahme';

export const RecordingEnhancement__reduce_noise_and_echo = (): string => 'Rauschen und Hall reduzieren, damit Sprache deutlicher klingt';

export const RecordingEnhancement__reduce_noise_and_keep_laughter = (): string => 'Rauschen reduzieren und Lachen beibehalten';

export const RecordingEnhancement__save_enhanced_recording = (): string => 'Verbesserte Aufnahme speichern';

export const RecordingEnhancement__start = (): string => 'Anfang';

export const RecordingEnhancement__undo_enhancement = (): string => 'Verbesserung rückgängig machen';

export const RecordingEnhancement__whole_recording = (): string => 'Gesamte Aufnahme';

export const SubtitleEditor__add_subtitle = (): string => 'Untertitel hinzufügen';

export const SubtitleEditor__automatic = (): string => 'Automatisch';

export const SubtitleEditor__automatic_subtitles = (): string => 'Automatische Untertitel';

export const SubtitleEditor__could_not_generate_subtitles = (): string => 'Untertitel konnten nicht erstellt werden.';

export const SubtitleEditor__could_not_read_media = (): string => "Audio oder Video konnte nicht geladen werden.";

export const SubtitleEditor__delete_subtitle = (): string => 'Untertitel löschen';

export const SubtitleEditor__download_and_generate_subtitles = (): string => 'Herunterladen und Untertitel erstellen';

export const SubtitleEditor__drop_srt_or_webvtt = (): string => "SRT- oder WebVTT-Datei hier ablegen";

export const SubtitleEditor__end_seconds = (): string => 'Ende (Sekunden)';

export const SubtitleEditor__enter_subtitle = (): string => 'Untertitel eingeben';

export const SubtitleEditor__generate_subtitles = (): string => 'Untertitel erstellen';

export const SubtitleEditor__generating_subtitles = (): string => 'Untertitel werden erstellt';

export const SubtitleEditor__no_speech_recognized = (): string => 'Keine Sprache erkannt.';

export const SubtitleEditor__regenerate_subtitles = (): string => 'Untertitel neu erstellen';

export const SubtitleEditor__save_subtitles = (): string => 'Untertitel speichern';

export const SubtitleEditor__show_subtitles = (): string => 'Untertitel anzeigen';

export const SubtitleEditor__spoken_language = (): string => 'Gesprochene Sprache';

export const SubtitleEditor__start_seconds = (): string => 'Anfang (Sekunden)';

export const SubtitleEditor__subtitle_number = ({ number }: { number: number }): string => `Untertitel ${number}`;

export const SubtitleEditor__subtitle_text = (): string => 'Untertiteltext';

export const SubtitleEditor__subtitles = (): string => 'Untertitel';

export const SubtitleEditor__timing_follows_audio_segments = (): string => 'Die Zeiten richten sich nach den erkannten Audioabschnitten. Du kannst sie anschließend anpassen.';

export const SubtitleEditor__transcription_model = (): string => 'Transkriptionsmodell';

export const audioStudio__could_not_read_audio = (): string => 'Audiospur konnte nicht gelesen werden.';

export const audioStudio__loading_model = (): string => 'Modell wird geladen';

export const audioStudio__reading_audio = (): string => 'Audio wird gelesen…';

export const NaidanRpcTab__speech_synthesis = (): string => 'Sprachsynthese';

export const NaidanRpcTab__speech_recognition = (): string => 'Spracherkennung';

export const NaidanRpcTab__audio_enhancement = (): string => 'Audioverbesserung';

export const NaidanRpcTab__voice_conversation = (): string => 'Sprachdialog';

export const RpcPeerProvision__speech_synthesis = (): string => 'Sprachsynthese';

export const RpcPeerProvision__speech_recognition = (): string => 'Spracherkennung';

export const RpcPeerProvision__audio_enhancement = (): string => 'Audioverbesserung';

export const RpcPeerProvision__voice_conversation = (): string => 'Sprachdialog';

export const SubtitleEditor__open_subtitles = (): string => "Untertitel öffnen";

export const SubtitleEditor__replace_subtitles_with_file = ({ fileName }: { fileName: string }): string => `Aktuelle Untertitel durch „${fileName}“ ersetzen?`;

export const SubtitleEditor__replace_subtitles = (): string => "Ersetzen";

export const SubtitleEditor__only_text_and_timing = (): string => "Nur Text und Zeiten werden übernommen. Formatierungen und Metadaten entfallen.";

export const SubtitleEditor__invalid_subtitles_at_line = ({ line }: { line: number }): string => `Prüfe Zeile ${line} der Untertiteldatei.`;

export const SubtitleEditor__could_not_open_subtitles = (): string => "Wähle eine UTF-8-Datei im SRT- oder WebVTT-Format.";

export const SubtitleEditor__subtitle_file_too_large = (): string => "Wähle eine Datei bis 4 MiB mit maximal 10.000 Untertiteln.";
