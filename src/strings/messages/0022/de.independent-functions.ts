export const translation__detect_language = (): string => "Sprache erkennen";

export const translation__easy_japanese = (): string => "Einfaches Japanisch";

export const translation__enter_source_text = (): string => "Zu übersetzenden Text eingeben";

export const translation__find_translation_models = (): string => "Übersetzungsmodelle finden";

export const translation__glossary = (): string => "Glossar";

export const translation__japanese_style = (): string => "Japanischer Stil";

export const translation__model_selection_help = (): string => "Nach dem Hinzufügen „Zum Übersetzen verwenden“ wählen. Das Standardmodell für Chats wird nicht geändert.";

export const translation__model_unreadable = (): string => "Das Modell konnte nicht gelesen werden. Prüfen Sie, ob die Dateien noch verfügbar sind.";

export const translation__models_on_your_device = (): string => 'Modelle auf deinem Gerät';

export const translation__no_matching_languages = (): string => 'Keine passenden Sprachen';

export const translation__plain_style = (): string => "Neutral";

export const translation__polite_style = (): string => "Höflich";

export const translation__preferences_not_saved = (): string => "Die Einstellungen konnten nicht gespeichert werden. Die vorherige Auswahl bleibt unverändert. Wählen Sie erneut.";

export const translation__preparing_model = (): string => "Modell wird vorbereitet…";

export const translation__previous_translation = (): string => 'Vorherige Übersetzung';

export const translation__privacy_notice = (): string => "Nur Modell und Sprachen werden gespeichert. Ausgangstext, Übersetzungen und zusätzliche Optionen werden nicht gespeichert.";

export const translation__processing_source = (): string => "Ausgangstext wird verarbeitet…";

export const translation__reference_context = (): string => "Referenzkontext";

export const translation__remove_term = (): string => "Begriff entfernen";

export const translation__reserved_tokens_not_allowed = (): string => "Ausgangstext, Kontext und Glossar dürfen keine reservierten Tokens enthalten, die mit <|plamo: beginnen.";

export const translation__runtime_busy = (): string => "Eine andere Aufgabe verwendet die Modelllaufzeit.";

export const translation__runtime_unavailable = (): string => "Diese Umgebung kann die ausgewählte Laufzeit nicht ausführen. Prüfen Sie die Modelleinstellungen.";

export const translation__search_languages = (): string => 'Sprachen suchen';

export const translation__selected_model = (): string => "Ausgewählt";

export const translation__source_language = (): string => "Ausgangssprache";

export const translation__source_term = (): string => "Ausgangsbegriff";

export const translation__source_text = (): string => "Ausgangstext";

export const translation__source_too_long = (): string => "Ein- und Ausgabe überschreiten den Modellkontext. Teilen Sie den Ausgangstext oder passen Sie die Kontextgrenze an.";

export const translation__stop = (): string => "Stoppen";

export const translation__stopping = (): string => "Wird gestoppt…";

export const translation__supported_models_help = (): string => "PLaMo 3 Translate wird unterstützt. Beim Auswählen wird die eingebettete Übersetzungsvorlage geprüft. Andere gespeicherte Modelle bleiben in der gemeinsamen Bibliothek verfügbar.";

export const translation__swap_languages = (): string => "Sprachen tauschen (Ausgangssprache muss angegeben sein)";

export const translation__target_language = (): string => "Zielsprache";

export const translation__translate = (): string => "Übersetzen";

export const translation__translated_term = (): string => "Übersetzter Begriff";

export const translation__translated_text = (): string => "Übersetzung";

export const translation__translating = (): string => "Übersetzung läuft…";

export const translation__translation = (): string => "Übersetzung";

export const translation__translation_appears_here = (): string => "Die Übersetzung erscheint hier";

export const translation__translation_complete = (): string => "Übersetzung abgeschlossen";

export const translation__translation_failed = (): string => "Übersetzung fehlgeschlagen. Prüfen Sie Modell und Laufzeiteinstellungen und versuchen Sie es erneut.";

export const translation__translation_options = (): string => "Übersetzungsoptionen";

export const translation__translation_stopped = (): string => "Gestoppt. Der angezeigte Text ist unvollständig.";

export const translation__translation_truncated = (): string => "Die Ausgabelänge ist begrenzt. Teilen Sie den Ausgangstext und übersetzen Sie erneut.";

export const translation__unexpected_model_output = (): string => "Das Modell hat statt einer Übersetzung eine nicht unterstützte Antwort zurückgegeben.";

export const translation__unsupported_model = (): string => "Dieses Modell enthält keine unterstützte Übersetzungsvorlage. Wählen Sie ein PLaMo 3 Translate GGUF-Modell.";

export const translation__use_for_translation = (): string => "Zum Übersetzen verwenden";

export const translation__waiting_for_translation = (): string => "Warten auf den ersten übersetzten Text…";

export const useAppEntry__could_not_open_model_browser = () => "Die Modellübersicht konnte nicht geöffnet werden.";

// TODO: Translate this message into German.
export const useAudioTranscriptionPreferences__could_not_save_auto_copy = (): string => 'Could not save the automatic copy setting. Try again.';

// TODO: Translate this message into German.
export const useAudioTranscriptionPreferences__could_not_save_microphone_segment_length = (): string => "Could not save the microphone segment length.";

// TODO: Translate this message into German.
export const useAudioTranscriptionPreferences__could_not_save_model_auto_load = (): string => "Could not save the automatic model loading setting.";

// TODO: Translate this message into German.
export const useAudioTranscriptionPreferences__could_not_save_model_selection = (): string => "Could not save the selected transcription model.";

// TODO: Translate this message into German.
export const useAudioTranscriptionPreferences__could_not_save_recognition_language = (): string => "Could not save the audio language.";

export const useBinaryActions__delete_binary_object = (): string => 'Binärobjekt löschen?';

export const useBinaryActions__delete_binary_object_warning = ({ name }: { name: string }): string => `Möchtest du „${name}“ wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden. Chatnachrichten, die auf diese Datei verweisen, zeigen sie als fehlend an.`;

export const useBinaryActions__delete_permanently = (): string => 'Dauerhaft löschen';

export const useChatLifecycle__chat_was_deleted = ({ chatTitle }: {
  readonly chatTitle:
    | { readonly type: 'titled', readonly value: string }
    | { readonly type: 'untitled' },
}): string => {
  switch (chatTitle.type) {
  case 'titled':
    return `Chat „${chatTitle.value}“ gelöscht`;
  case 'untitled':
    return 'Chat „Ohne Titel“ gelöscht';
  default: {
    const _ex: never = chatTitle;
    return _ex;
  }
  }
};

export const useChatLifecycle__undo = (): string => 'Rückgängig';

export const useChatOrganization__copy_of_chat_group = ({ groupName }: { groupName: string }): string => `Kopie von ${groupName}`;

export const useImageGeneration__failed_to_generate_image = (): string => 'Bild konnte nicht generiert werden.';

export const useImageGeneration__failed_to_reencode_image = ({ format }: { format: string }): string => `Bild konnte nicht in ${format} neu kodiert werden; das Original wird verwendet`;

export const useImageGeneration__no_suitable_image_generation_model_found = (): string => 'Kein geeignetes Bildgenerierungsmodell gefunden (beginnend mit x/z-image-turbo:)';

export const useLocalModelStart__could_not_save_the_default_model_your_chat_is_ready = (): string => 'Das Standardmodell konnte nicht gespeichert werden. Dein Chat ist bereit.';

export const usePrompt__prompt = (): string => 'Prompt';

export const useSettings__data_successfully_imported_from_url = (): string => 'Daten wurden erfolgreich von der URL importiert.';

export const useSettings__failed_to_fetch_models_for_settings = (): string => 'Modelle für die Einstellungen konnten nicht abgerufen werden';

export const useSettings__failed_to_import_data_from_url = (): string => 'Daten konnten nicht von der URL importiert werden.';

export const useSettings__invalid_storage_type_falling_back_to_default_detection = (): string => 'Ungültiger Speichertyp in localStorage gefunden. Es wird auf die Standarderkennung zurückgegriffen.';

export const useSettings__ok = (): string => 'OK';

export const useSettings__request_to_use_storage_type_was_ignored = ({ savedStorageType, requestedStorageType }: { savedStorageType: string; requestedStorageType: string }): string => `Der Speichertyp ist bereits auf „${savedStorageType}“ gesetzt. Die Anfrage, „${requestedStorageType}“ über einen Query-Parameter zu verwenden, wurde ignoriert.`;

export const useSettings__storage_already_initialized = (): string => 'Speicher bereits initialisiert';

export const useSettings__storage_type_is_already_set_and_requested_type_was_ignored = ({ savedStorageType, requestedStorageType }: { savedStorageType: string; requestedStorageType: string }): string => `Der Speichertyp ist bereits auf „${savedStorageType}“ gesetzt. Der über einen Query-Parameter angeforderte Typ „${requestedStorageType}“ wurde ignoriert.`;

export const volumes__access_mode = (): string => 'Zugriffsmodus';

export const volumes__active_count = ({ count }: { count: number }): string => `${count} aktiv`;

export const volumes__add_folder = (): string => 'Ordner hinzufügen';

export const volumes__add_folder_requires_chromium = (): string => 'Zum Hinzufügen eines Ordners ist ein Chromium-basierter Browser erforderlich';

export const volumes__add_or_copy_folder_into_browser_storage = (): string => 'Füge einen Ordner hinzu oder kopiere einen in den Browserspeicher.';

export const volumes__ai_can_read_and_modify_files = (): string => 'Die KI kann Dateien lesen und ändern';

export const volumes__ai_can_read_not_write = (): string => 'Die KI kann Dateien lesen, aber nicht schreiben';

export const volumes__cancel = (): string => 'Abbrechen';

export const volumes__change_access_later = (): string => 'Du kannst dies später in den Ordnereinstellungen ändern.';

export const volumes__choose_access_level = (): string => 'Zugriffsstufe auswählen';

export const volumes__chromium_browser_over_https = (): string => 'Verwende Chrome, Edge, Brave, Opera, Vivaldi oder Arc über HTTPS.';

export const volumes__configure = (): string => 'Konfigurieren';

export const volumes__copied = (): string => 'Kopiert';

export const volumes__copied_folder = (): string => 'Kopierter Ordner';

export const volumes__copy_does_not_change_disk_files = (): string => 'Es wird eine Kopie erstellt; deine Dateien auf dem Datenträger bleiben unverändert.';

export const volumes__copy_folder = (): string => 'Ordner kopieren';

export const volumes__copy_is_stored_in_browser_opfs = (): string => (
  'Die Kopie wird im nach Ursprung isolierten privaten Browserspeicher (OPFS) gespeichert, bleibt sitzungsübergreifend erhalten und funktioniert offline.'
);

export const volumes__copy_single_file_instead = (): string => 'Stattdessen eine einzelne Datei kopieren';

export const volumes__copying_file_to_browser = (): string => 'Datei wird in den Browser kopiert...';

export const volumes__copying_folder_to_browser = (): string => 'Ordner wird in den Browser kopiert...';

export const volumes__delete = (): string => 'Löschen';

export const volumes__delete_folder = (): string => 'Ordner löschen';

export const volumes__delete_folder_warning = ({ name }: { name: string }): string => (
  `„${name}“ wirklich löschen? Dadurch werden alle in den Browser kopierten Daten dauerhaft gelöscht.`
);

export const volumes__drop_to_copy_to_browser = (): string => 'Ablegen, um in den Browser zu kopieren';

export const volumes__failed_to_add_folder = (): string => 'Ordner konnte nicht hinzugefügt werden';

export const volumes__failed_to_add_folder_with_error = ({ errorMessage }: { errorMessage: string }): string => `Ordner konnte nicht hinzugefügt werden: ${errorMessage}`;

export const volumes__failed_to_copy = ({ errorMessage }: { errorMessage: string }): string => `Kopieren fehlgeschlagen: ${errorMessage}`;

export const volumes__failed_to_copy_file = ({ errorMessage }: { errorMessage: string }): string => `Datei konnte nicht kopiert werden: ${errorMessage}`;

export const volumes__failed_to_copy_folder = ({ errorMessage }: { errorMessage: string }): string => `Ordner konnte nicht kopiert werden: ${errorMessage}`;

export const volumes__failed_to_delete_folder = (): string => 'Ordner konnte nicht gelöscht werden';

export const volumes__failed_to_load_folders = (): string => 'Ordner konnten nicht geladen werden';

export const volumes__failed_to_remove_folder = (): string => 'Ordner konnte nicht entfernt werden';

export const volumes__failed_to_rename_folder = (): string => 'Ordner konnte nicht umbenannt werden';

export const volumes__failed_to_update_path_settings = (): string => 'Pfadeinstellungen konnten nicht aktualisiert werden';

export const volumes__file_copied_to_your_folders = ({ name }: { name: string }): string => `„${name}“ wurde in deine Ordner kopiert`;

export const volumes__file_progress = ({ processed, total }: { processed: number; total: number }): string => `${processed} / ${total} ${total === 1 ? 'Datei' : 'Dateien'}`;

export const volumes__folder_added_to_your_folders = ({ name }: { name: string }): string => `„${name}“ wurde zu deinen Ordnern hinzugefügt`;

export const volumes__folder_deleted = (): string => 'Ordner gelöscht';

export const volumes__folder_is_no_longer_in_use = ({ name }: { name: string }): string => `„${name}“ wird nicht mehr verwendet`;

export const volumes__folder_is_now_in_use = ({ name }: { name: string }): string => `„${name}“ wird jetzt verwendet`;

export const volumes__folder_or_file = (): string => 'Ordner oder Datei';

export const volumes__folder_removed = (): string => 'Ordner entfernt';

export const volumes__folders = (): string => 'Ordner';

export const volumes__give_ai_access_to_files_in_your_folders = (): string => 'Der KI Zugriff auf Dateien in deinen Ordnern geben';

export const volumes__imported_folder = (): string => 'Importierter Ordner';

export const volumes__in_use = (): string => 'In Verwendung';

export const volumes__in_use_globally = (): string => 'Global in Verwendung';

export const volumes__linked = (): string => 'Verknüpft';

export const volumes__linked_folder = (): string => 'Verknüpfter Ordner';

export const volumes__linking_external_folders_not_supported = (): string => 'Dieser Browser unterstützt das Verknüpfen externer Ordner nicht.';

export const volumes__more_actions = (): string => 'Weitere Aktionen';

export const volumes__mount_path_already_in_use = (): string => 'Mount-Pfad wird bereits verwendet';

export const volumes__name_cannot_be_empty = (): string => 'Name darf nicht leer sein';

export const volumes__no_folders_configured = (): string => 'Keine Ordner konfiguriert';

export const volumes__not_in_use = (): string => 'Nicht in Verwendung';

export const volumes__not_in_use_globally = (): string => 'Global nicht in Verwendung';

export const volumes__not_supported_in_browser_or_context = (): string => 'In diesem Browser oder Kontext nicht unterstützt.';

export const volumes__opfs_not_supported = (): string => 'Dieser Browser unterstützt OPFS nicht.';

export const volumes__original_folder_is_never_touched = (): string => 'Dein ursprünglicher Ordner wird niemals verändert';

export const volumes__path = (): string => 'Pfad';

export const volumes__path_settings_updated = (): string => 'Pfadeinstellungen aktualisiert';

export const volumes__permission_denied_folder_may_not_be_accessible = (): string => 'Zugriff verweigert. Der Ordner ist möglicherweise nicht zugänglich.';

export const volumes__read_only = (): string => 'Nur Lesen';

export const volumes__read_write = (): string => 'Lesen/Schreiben';

export const volumes__remove = (): string => 'Entfernen';

export const volumes__remove_folder = (): string => 'Ordner entfernen';

export const volumes__remove_folder_warning = ({ name }: { name: string }): string => (
  `„${name}“ wirklich entfernen? Der Ordner wird nicht mehr verwendet. Deine Originaldateien bleiben unverändert.`
);

export const volumes__rename = (): string => 'Umbenennen';

export const volumes__save = (): string => 'Speichern';

export const volumes__save_changes = (): string => 'Änderungen speichern';

export const volumes__stop_using = (): string => 'Nicht mehr verwenden';

export const volumes__use = (): string => 'Verwenden';

export const volumes__what_is_copy_folder = (): string => 'Was bedeutet „Ordner kopieren“?';

export const volumes__why_add_folder_disabled = (): string => 'Warum ist „Ordner hinzufügen“ deaktiviert?';

export const weshTerminal__cancel = (): string => 'Abbrechen';

export const weshTerminal__close_session = (): string => 'Sitzung schließen';

export const weshTerminal__close_session_aria = (): string => 'Sitzung schließen';

export const weshTerminal__close_session_question = (): string => 'Sitzung schließen?';

export const weshTerminal__close_terminal = (): string => 'Terminal schließen';

export const weshTerminal__debug_terminal = (): string => 'Debug-Terminal';

export const weshTerminal__initializing_worker = (): string => 'Worker wird initialisiert…';

export const weshTerminal__new = (): string => 'Neu';

export const weshTerminal__no_sessions_press_new_to_start_a_worker_backed_shell = (): string => 'Keine Sitzungen. Klicke auf „Neu“, um eine Worker-basierte Shell zu starten.';

export const weshTerminal__session = ({ sessionNumber }: { sessionNumber: number }): string => `Sitzung ${sessionNumber}`;

export const weshTerminal__this_will_dispose_the_worker_and_lose_the_session_history_continue = (): string => 'Dadurch wird der Worker beendet und der Sitzungsverlauf geht verloren. Fortfahren?';

export const weshTerminal__wesh_terminal = (): string => 'Wesh-Terminal';

export const workflow__add_field = (): string => "Feld hinzufügen";

export const workflow__add_item = (): string => "Element hinzufügen";

export const workflow__add_message = (): string => "Add message";

export const workflow__add_numbers = (): string => 'Add (+)';

export const workflow__add_reference_image = (): string => "Referenzbild hinzufügen";

export const workflow__add_step = (): string => "Add step";

export const workflow__add_text_part = (): string => "Text hinzufügen";

export const workflow__all_conditions = (): string => 'All conditions are true';

export const workflow__allow = (): string => "Allow for this run";

export const workflow__any_condition = (): string => 'Any condition is true';

export const workflow__append_messages = (): string => "Append messages before generation";

export const workflow__apply = (): string => "Apply";

export const workflow__apply_image_model_selection = (): string => "Diese Modellauswahl übernehmen";

export const workflow__arithmetic = (): string => 'Calculate a number';

export const workflow__array = (): string => "Liste";

export const workflow__at_least = (): string => 'At least (≥)';

export const workflow__at_most = (): string => 'At most (≤)';

export const workflow__audio_connection_permission = (): string => "Lokale Audiogenerierung erlauben?";

export const workflow__audio_generation_limit = (): string => "Wenn Audio ein Generierungslimit erreicht";

export const workflow__audio_outputs_help = (): string => "Ausgaben: audio (WAV-Datei), metadata (tatsächliches Format und Beendigungsgrund) und complete (ob die Generierung normal endete). Beim Stoppen des Workflows wird das aktuell unfertige Audio immer verworfen.";

export const workflow__audio_reference_help = (): string => "Eine Binärausgabe aus „Datei lesen“ oder einem vorherigen Audioschritt verbinden. Referenzaudio darf höchstens 16 MiB groß und 30 Sekunden lang sein; es wird nicht automatisch gekürzt.";

export const workflow__back_to_chats = (): string => "Back to chats";

export const workflow__back_to_editor = (): string => "Back to editor";

export const workflow__backup_contains_content = (): string => "Vollständige Exporte enthalten eingegebene Inhalte, Verbindungseinstellungen und möglicherweise Zugangsdaten. Vor dem Teilen prüfen.";

export const workflow__body = (): string => "Steps to repeat";

export const workflow__boolean = (): string => "Wahr oder falsch";

export const workflow__call_tool = (): string => "Werkzeug aufrufen";

export const workflow__cancel = (): string => "Cancel";

export const workflow__cancelled = (): string => "Stopped";

export const workflow__choices_help = (): string => "Geben Sie 2–10 unterschiedliche einzeilige Texte an. Der ausgewählte Text wird ausgegeben.";

export const workflow__choose_value = (): string => "Wert auswählen";

export const workflow__clear_results = (): string => "Ergebnisansicht schließen";

export const workflow__close_result = (): string => "Ergebnis schließen";

export const workflow__collect_results = (): string => "Jedes Ergebnis sammeln";

export const workflow__compare_numbers = (): string => 'Compare numbers';

export const workflow__completed = (): string => "Completed";

export const workflow__compose_json = (): string => "JSON zusammensetzen";

export const workflow__condition = (): string => "Condition";

export const workflow__confirm_clear = (): string => "Die aktuelle Ergebnisansicht schließen? Gespeicherte Ausführungsverläufe und bereits in Ordner geschriebene Dateien bleiben erhalten. Für temporäre Dateien gilt die normale Lebensdauer.";

export const workflow__confirm_delete = (): string => "Delete this saved definition? Generated files will not be deleted.";

export const workflow__confirm_discard = (): string => "Discard unapplied JSON or unsaved changes?";
