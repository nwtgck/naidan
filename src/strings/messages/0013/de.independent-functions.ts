export const RecipeImportTab__paste_recipe_json_concatenated_json_objects_supported = (): string => 'Rezept-JSON einfügen (verkettete JSON-Objekte werden unterstützt)';

export const RecipeImportTab__recipes = (): string => 'Rezepte';

export const RecipeImportTab__system_prompt = ({ behavior }: { behavior: string }): string => (
  `System-Prompt (${behavior})`
);

export const RecipeImportTab__use_default_model = (): string => 'Standardmodell verwenden';

export const RelativeTime__days_ago = ({ days }: { days: number }): string => `vor ${days} T.`;

export const RelativeTime__hours_ago = ({ hours }: { hours: number }): string => `vor ${hours} Std.`;

export const RelativeTime__just_now = (): string => 'gerade eben';

export const RelativeTime__minutes_ago = ({ minutes }: { minutes: number }): string => `vor ${minutes} Min.`;

export const RelativeTime__seconds_ago = ({ seconds }: { seconds: number }): string => `vor ${seconds} Sek.`;

export const RpcPeerProvision__available_from_peer = (): string => "Von der Gegenstelle verfügbare Funktionen";

export const RpcPeerProvision__chat_inference = (): string => "Chat-Inferenz";

export const RpcPeerProvision__checking_provided_functions = (): string => "Angebotene Funktionen werden geprüft…";

export const RpcPeerProvision__connect_to_check = (): string => "Verbinde dich, um die angebotenen Funktionen zu prüfen";

export const RpcPeerProvision__could_not_check = (): string => "Die angebotenen Funktionen konnten nicht geprüft werden. Versuche es erneut.";

export const RpcPeerProvision__image_generation = (): string => "Bilderzeugung";

export const RpcPeerProvision__not_provided = (): string => "Nicht angeboten";

export const RpcPeerProvision__partially_provided = (): string => "Teilweise bereitgestellt";

export const RpcPeerProvision__provided = (): string => "Angeboten";

export const ScopedMountSettings__files = (): string => "Dateien";

export const ScopedMountSettings__folder_operation_failed = (): string => "Ordneraktion fehlgeschlagen";

export const ScopedMountSettings__folder_permissions = ({ path }: { path: string }): string => `Berechtigungen für ${path}`;

export const ScopedMountSettings__folder_unavailable = (): string => "Dieser Ordner ist nicht verfügbar";

export const ScopedMountSettings__folders = (): string => "Ordner";

export const ScopedMountSettings__inherited_folders = (): string => "Ordner aus übergeordneten Einstellungen";

export const ScopedMountSettings__overridden_here = (): string => "Derselbe Pfad ist hier konfiguriert";

export const ScopedMountSettings__read_and_write = (): string => "Lesen und schreiben";

export const ScopedMountSettings__read_only = (): string => "Nur lesen";

export const ScopedMountSettings__remove = (): string => "Entfernen";

export const ScopedMountSettings__remove_folder = ({ path }: { path: string }): string => `${path} aus diesen Einstellungen entfernen`;

export const ScopedMountSettings__remove_from_this_chat = (): string => "Entferne diesen Ordner aus den eigenen Einstellungen dieses Chats. Die Ordnerregistrierung und die Dateien bleiben erhalten. Geerbte Ordnereinstellungen werden nicht geändert.";

export const ScopedMountSettings__remove_from_this_chat_group = (): string => "Entferne diesen Ordner aus den eigenen Einstellungen dieser Chatgruppe. Die Ordnerregistrierung und die Dateien bleiben erhalten. Geerbte Ordnereinstellungen werden nicht geändert.";

export const ScopedMountSettings__removing_a_folder_does_not_delete_files = (): string => "Das Entfernen löscht keine Dateien. Übergeordnete Ordner können hier nicht bearbeitet werden.";

export const SearchPreview__alt_branch = (): string => 'ANDERER BRANCH';

export const SearchPreview__conversation_match = (): string => 'Gesprächstreffer';

export const SearchPreview__following_messages = (): string => '... folgende Nachrichten ...';

export const SearchPreview__message_count = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'Nachricht' : 'Nachrichten'}`;

export const SearchPreview__previous_messages = (): string => '... vorherige Nachrichten ...';

export const SearchPreview__recent_history = (): string => 'Letzter Verlauf';

export const SearchPreview__select_an_item_to_preview = (): string => 'Element für Vorschau auswählen';

export const ServerSetupGuide__download_the_installer_from_the_official_website = (): string => 'Lade das Installationsprogramm von der offiziellen Website herunter.';

export const ServerSetupGuide__download_the_latest_binary_or_build_from_source = (): string => 'Lade die neueste Binärdatei von der llama.cpp-Releases-Seite herunter oder erstelle sie aus dem Quellcode.';

export const ServerSetupGuide__external = (): string => 'Extern';

export const ServerSetupGuide__install_using_homebrew = (): string => 'Mit Homebrew installieren:';

export const ServerSetupGuide__releases = (): string => 'Releases';

export const ServerSetupGuide__run_gemma_3n = (): string => 'Gemma 3n ausführen:';

export const ServerSetupGuide__run_the_installation_script = (): string => 'Installationsskript ausführen:';

export const ServerSetupGuide__start_server = (): string => 'Server starten:';

export const SettingsModal__about = (): string => 'Über';

export const SettingsModal__connection = (): string => 'Verbindung';

export const SettingsModal__developer = (): string => 'Entwickler';

export const SettingsModal__discard = (): string => 'Verwerfen';

export const SettingsModal__discard_unsaved_changes = (): string => 'Nicht gespeicherte Änderungen verwerfen?';

export const SettingsModal__discard_unsaved_connection_changes = (): string => 'In den Verbindungseinstellungen gibt es nicht gespeicherte Änderungen. Möchtest du sie wirklich verwerfen?';

export const SettingsModal__failed_to_import_recipes = ({ errorMessage }: { errorMessage: string }): string => (
  `Rezepte konnten nicht importiert werden: ${errorMessage}`
);

export const SettingsModal__files = (): string => 'Dateien';

export const SettingsModal__folders = (): string => 'Ordner';

export const SettingsModal__keep_editing = (): string => 'Weiter bearbeiten';

export const SettingsModal__llama_cpp_browser = (): string => "llama.cpp im Browser";

export const SettingsModal__provider_profiles = (): string => 'Anbieterprofile';

export const SettingsModal__recipes = (): string => 'Rezepte';

export const SettingsModal__settings = (): string => 'Einstellungen';

export const SettingsModal__storage = (): string => 'Speicher';

export const SettingsModal__successfully_imported_recipes_as_chat_groups = ({ recipeCount }: { recipeCount: number }): string => recipeCount === 1
  ? '1 Rezept wurde erfolgreich als Chatgruppe importiert'
  : `${recipeCount} Rezepte wurden erfolgreich als Chatgruppen importiert`;

export const SettingsModal__tools = (): string => 'Tools';

export const SettingsModal__transformers_js = (): string => 'Transformers.js';

export const SettingsSourceBadge__chat_group = (): string => "Chatgruppe";

export const SettingsSourceBadge__follows_changes_to_source = ({ source }: { source: string | undefined }): string => `Folgt Änderungen an ${source}`;

export const SettingsSourceBadge__global = (): string => "Global";

export const SettingsSourceBadge__same_chat = (): string => "Dieser Chat";

export const SidebarDebugControls__debug_events = (): string => 'Debug-Ereignisse';

export const SidebarDebugControls__file_explorer = (): string => 'Datei-Explorer';

export const SidebarDebugControls__more_actions = (): string => 'Weitere Aktionen';

export const SidebarDebugControls__quick_access = (): string => 'Schnellzugriff';

export const SidebarDebugControls__recent_chats = (): string => 'Letzte Chats';

export const SidebarDebugControls__wesh_terminal = (): string => 'Wesh-Terminal';

export const Sidebar__add_chat = (): string => 'Chat hinzufügen';

export const Sidebar__cancel = (): string => 'Abbrechen';

export const Sidebar__close_sidebar = (): string => 'Seitenleiste schließen';

export const Sidebar__create_chat_group = (): string => 'Chatgruppe erstellen';

export const Sidebar__current_group = (): string => 'aktuelle Gruppe';

export const Sidebar__default_model = (): string => 'Standardmodell';

export const Sidebar__delete_group = (): string => 'Gruppe löschen';

export const Sidebar__delete_group_question = (): string => 'Gruppe löschen?';

export const Sidebar__delete_group_warning = ({ groupName, chatCount }: { groupName: string; chatCount: number }): string => (
  `Möchtest du „${groupName}“ wirklich löschen? Dadurch ${chatCount === 1 ? 'wird der enthaltene Chat' : `werden alle ${chatCount} enthaltenen Chats`} dauerhaft gelöscht.`
);

export const Sidebar__ephemeral_session = (): string => 'Temporäre Sitzung';

export const Sidebar__failed_to_save_reasoning = (): string => "Die Standard-Denk-Einstellung konnte nicht gespeichert werden. Bitte erneut versuchen.";

export const Sidebar__find_models = (): string => "Modelle suchen";

export const Sidebar__group_name = (): string => 'Gruppenname...';

export const Sidebar__model_selection_is_unavailable_for_this_connection = (): string => 'Das Modell kann für diese Verbindung nicht geändert werden. Die Denkeinstellung ist weiterhin verfügbar.';

export const Sidebar__new_chat_in_group = ({ groupName }: { groupName: string }): string => (
  `Neuer Chat in ${groupName}`
);

export const Sidebar__none = (): string => 'Keine';

export const Sidebar__open_sidebar = (): string => 'Seitenleiste öffnen';

export const Sidebar__rename_group = (): string => 'Gruppe umbenennen';

export const Sidebar__search_cmd_k = (): string => 'Suchen (Cmd+K)';

export const Sidebar__select_default_model = (): string => 'Standardmodell auswählen';

export const Sidebar__settings = (): string => 'Einstellungen';

export const Sidebar__show_less = (): string => 'Weniger anzeigen';

export const Sidebar__show_more = ({ count }: { count: number }): string => (
  `${count} weitere anzeigen`
);

export const SpeechControl__pause = (): string => 'Pause';

export const SpeechControl__read_aloud = (): string => 'Vorlesen';

export const SpeechControl__restart = (): string => 'Neu starten';

export const SpeechControl__resume = (): string => 'Fortsetzen';

export const SpeechControl__stop = (): string => 'Stoppen';

export const SpeechLanguageSelector__auto = (): string => 'Automatisch';

export const SpeechLanguageSelector__auto_detect = (): string => 'Automatisch erkennen';

export const SpeechLanguageSelector__auto_detect_with_language = ({ language }: { language: string }): string => `Automatisch erkennen (${language})`;

export const SpeechLanguageSelector__english = (): string => 'Englisch';

export const SpeechLanguageSelector__language = (): string => 'Sprache';

export const SpeechLanguageSelector__redetect_language = (): string => 'Sprache erneut erkennen';

export const StandaloneVerificationPage__checks_file_protocol_startup_routing_styles_lazy_chunks_systemjs_and_repeated_worker_creation_without_changing_chats_or_settings = (): string => 'Prüft den Start über das file-Protokoll, Routing, Styles, Lazy-Chunks, SystemJS und wiederholte Worker-Erstellung, ohne Chats oder Einstellungen zu ändern.';

export const StandaloneVerificationPage__copied_diagnostics_may_contain_local_file_paths_in_browser_provided_error_stacks_or_resource_timing_entries = (): string => 'Kopierte Diagnosedaten können lokale Dateipfade in vom Browser bereitgestellten Fehler-Stacks oder Resource-Timing-Einträgen enthalten.';

export const StandaloneVerificationPage__copy_json = (): string => 'JSON kopieren';

export const StandaloneVerificationPage__failed_to_copy_verification_json = ({ errorMessage }: { errorMessage: string }): string => (
  `Standalone-Verifizierungs-JSON konnte nicht kopiert werden: ${errorMessage}`
);

export const StandaloneVerificationPage__run_standalone_verification = (): string => 'Standalone-Verifizierung ausführen';

export const StandaloneVerificationPage__running = (): string => 'Wird ausgeführt…';

export const StandaloneVerificationPage__standalone_verification = (): string => 'Standalone-Verifizierung';

export const StandaloneVerificationPage__standalone_verification_json_copied = (): string => 'Standalone-Verifizierungs-JSON kopiert';

export const StandaloneVerificationPage__these_checks_require_a_standalone_build_opened_through_file = (): string => 'Diese Prüfungen erfordern einen Standalone-Build, der über file:// geöffnet wurde.';

export const StandaloneVerificationPage__verification_failed_to_run = ({ errorMessage }: { errorMessage: string }): string => (
  `Standalone-Verifizierung konnte nicht ausgeführt werden: ${errorMessage}`
);

export const StandaloneVerificationPage__verification_summary = ({ status, passed, failed }: { status: string; passed: number; failed: number }): string => (
  `${status} — ${passed} bestanden / ${failed} fehlgeschlagen`
);

export const StorageService__an_error_occurred_during_a_storage_operation = (): string => 'Bei einem Speichervorgang ist ein Fehler aufgetreten.';

export const StorageTab__active = (): string => 'Aktiv';

export const StorageTab__active_storage_provider = (): string => 'Aktiver Speicheranbieter';

export const StorageTab__attachments_will_be_inaccessible = (): string => 'Anhänge sind danach nicht mehr zugänglich';

export const StorageTab__backup_and_restore = (): string => 'Sichern & Wiederherstellen';

export const StorageTab__backup_restore_description = (): string => 'Sichere den gesamten Chatverlauf und die Einstellungen in einer ZIP-Datei oder stelle sie aus einem früheren Export wieder her.';

export const StorageTab__best_effort = (): string => 'Best Effort';

export const StorageTab__browser_declined_persistence = (): string => 'Der Browser hat die Anfrage für persistenten Speicher abgelehnt. Das kann passieren, wenn die Website noch nicht ausreichend genutzt wurde oder die Browsereinstellungen dies verhindern.';

export const StorageTab__checking = (): string => 'Wird geprüft...';

export const StorageTab__clear_all = (): string => 'Alles löschen';

export const StorageTab__clear_all_conversation_history = (): string => 'Gesamten Unterhaltungsverlauf löschen';

export const StorageTab__clear_conversation_history = (): string => 'Unterhaltungsverlauf löschen';

export const StorageTab__clear_history = (): string => 'Verlauf löschen';

export const StorageTab__clear_history_description = (): string => 'Dadurch werden alle Chats und Chatgruppen dauerhaft gelöscht. Deine Einstellungen und Anbieterprofile bleiben erhalten.';

export const StorageTab__confirm_storage_switch = (): string => 'Speicherwechsel bestätigen';

export const StorageTab__confirm_switch_to_storage = ({ storageName }: { storageName: string }): string => (
  `Möchtest du wirklich zu ${storageName} wechseln? Dabei werden alle Daten migriert und die Anwendung wird neu geladen.`
);

export const StorageTab__copy_link = (): string => 'Link kopieren';

export const StorageTab__data_cleanup = (): string => 'Datenbereinigung';

export const StorageTab__data_durability = (): string => 'Datenbeständigkeit';

export const StorageTab__delete_all_chats_warning = (): string => 'Möchtest du wirklich ALLE Chats und Chatgruppen löschen? Diese Aktion kann nicht rückgängig gemacht werden.';

export const StorageTab__enable = (): string => 'Aktivieren';

export const StorageTab__ephemeral = (): string => 'Temporär';

export const StorageTab__ephemeral_description = (): string => 'Speicherung nur im Arbeitsspeicher. Beim Neuladen der Seite oder Schließen des Tabs gehen alle Daten verloren. Es bleiben keine persistenten Daten zurück.';

export const StorageTab__error = (): string => 'Fehler';

export const StorageTab__exclude_attachments = (): string => 'Anhänge ausschließen';

export const StorageTab__exclude_chat_history = (): string => 'Chatverlauf ausschließen';

export const StorageTab__exclude_chats = (): string => 'Chats ausschließen';

export const StorageTab__experimental = (): string => 'Experimentell';

export const StorageTab__export_import = (): string => 'Export / Import';

export const StorageTab__export_url_copied = (): string => 'Export-URL in die Zwischenablage kopiert.';

export const StorageTab__failed_to_enable_persistence = ({ errorMessage }: { errorMessage: string }): string => (
  `Beim Aktivieren des persistenten Speichers ist ein Fehler aufgetreten: ${errorMessage}`
);

export const StorageTab__failed_to_generate_export_url = ({ errorMessage }: { errorMessage: string }): string => (
  `Export-URL konnte nicht erstellt werden: ${errorMessage}`
);

export const StorageTab__failed_to_migrate_data = ({ errorMessage }: { errorMessage: string }): string => (
  `Daten konnten nicht migriert werden. ${errorMessage}`
);

export const StorageTab__generating = (): string => 'Wird generiert...';

export const StorageTab__large_storage_link_warning = (): string => 'Hinweis: Wenn die gespeicherten Daten zu groß sind, kann das Kopieren oder Öffnen des Links fehlschlagen.';

export const StorageTab__local_storage = (): string => 'Local Storage';

export const StorageTab__local_storage_description = (): string => 'Speichert lokal im Standardspeicher des Browsers. Begrenzte Größe (5–10 MB). Gesendete Bilder werden NICHT dauerhaft gespeichert.';

export const StorageTab__local_storage_loses_attachments = (): string => 'Local Storage unterstützt keine dauerhafte Dateispeicherung. Daher sind die aktuellen Anhänge nach dem Wechsel nicht mehr zugänglich. Möchtest du fortfahren?';

export const StorageTab__manage_data = (): string => 'Daten verwalten';

export const StorageTab__migration_failed = (): string => 'Migration fehlgeschlagen';

export const StorageTab__not_supported = (): string => 'Nicht unterstützt';

export const StorageTab__opfs_description = (): string => 'Speichert lokal im hochkapazitiven Dateisystem des Browsers. Für große Datenmengen und Anhänge optimiert.';

export const StorageTab__origin_private_file_system = (): string => 'Origin Private File System (OPFS)';

export const StorageTab__persistence_denied = (): string => 'Persistenter Speicher abgelehnt';

export const StorageTab__persistent_storage = (): string => 'Persistenter Speicher';

export const StorageTab__persistent_storage_description = (): string => 'Aktiviere persistenten Speicher, damit der Browser bei knappem Speicherplatz den Chatverlauf und die Einstellungen nicht automatisch löscht.';

export const StorageTab__persistent_storage_not_supported = (): string => 'Der Browser unterstützt keinen persistenten Speicher.';

export const StorageTab__protected = (): string => 'Geschützt';

export const StorageTab__recommended = (): string => 'Empfohlen';

export const StorageTab__share_url_description = (): string => 'Erstellt einen Link mit dem gesamten, Base64-codierten Chatverlauf und kopiert ihn in die Zwischenablage.';

export const StorageTab__share_via_url = (): string => 'Über URL teilen';

export const StorageTab__storage_management = (): string => 'Speicherverwaltung';

export const StorageTab__storage_migration_description = (): string => 'Beim Wechsel des Speichers werden alle Chats, Chatgruppen und Einstellungen an den neuen Ort migriert. Der Vorgang startet nach der Bestätigung automatisch.';

export const StorageTab__switch_and_lose_attachments = (): string => 'Wechseln und Anhänge verlieren';

export const StorageTab__switch_and_migrate = (): string => 'Wechseln und migrieren';

export const StorageTab__understand = (): string => 'Verstanden';

export const StorageTab__unsupported = (): string => 'Nicht unterstützt';

export const TemporaryModelFolders__help = (): string => "Diese Ordner werden auf dieser Seite gemeinsam für die Text- und Bildgenerierung verwendet. Das Aufheben der Registrierung entfernt den Ordner aus beiden Listen. Originaldateien und im Browser gespeicherte Kopien bleiben erhalten.";

export const TemporaryModelFolders__title = (): string => "Auf dieser Seite geöffnete Modellordner";

export const TemporaryModelFolders__unregister = (): string => "Ordnerregistrierung entfernen";

export const TemporaryModelSaveNotice__available_after_page_reload = (): string => "Nach dem Speichern ist dieses Modell auch nach dem Neuladen dieser Seite verfügbar.";

export const TemporaryModelSaveNotice__close_save_notice = (): string => "Speicherhinweis schließen";

export const TemporaryModelSaveNotice__could_not_save_model = (): string => "Das Speichern dieses Modells konnte nicht abgeschlossen werden.";

export const TemporaryModelSaveNotice__finishing_model_settings = (): string => "Modelleinstellungen werden abgeschlossen";

export const TemporaryModelSaveNotice__keep_chatting_while_saving = (): string => "Du kannst weiter chatten.";

export const TemporaryModelSaveNotice__model_storage = (): string => "Modellspeicher";

export const TemporaryModelSaveNotice__save_in_browser = (): string => "Im Browser speichern";

export const TemporaryModelSaveNotice__save_this_model_in_your_browser = (): string => "Dieses Modell im Browser speichern?";

export const TemporaryModelSaveNotice__saved_in_your_browser = (): string => "Im Browser gespeichert";

export const TemporaryModelSaveNotice__saved_model_available_after_page_reload = (): string => "Das gespeicherte Modell ist auch nach dem Neuladen dieser Seite verfügbar.";

export const TemporaryModelSaveNotice__saving_in_your_browser = (): string => "Wird im Browser gespeichert";

export const TemporaryModelSaveNotice__saving_to_browser = (): string => "Wird im Browser gespeichert";

export const TemporaryModelSaveNotice__use_until_page_reload = (): string => "Bis zum Neuladen dieser Seite verwenden";

export const ThemeToggle__dark_mode = (): string => 'Dunkelmodus';

export const ThemeToggle__light_mode = (): string => 'Hellmodus';

export const ThemeToggle__system_mode = (): string => 'Systemmodus';

export const ToolCallDraftItem__generating_tool_call = (): string => 'Werkzeugaufruf wird generiert…';

export const ToolCallGroupItem__used_tools = ({ toolNames, remainingCount }: { toolNames: readonly string[]; remainingCount: number }): string => {
  const displayedNames = toolNames.join(', ');
  return remainingCount > 0 ? `${displayedNames} und ${remainingCount} weitere verwendet` : `${displayedNames} verwendet`;
};

export const ToolConfigHierarchySettings__access_global_knowledge = (): string => 'Auf globales Wissen zugreifen';

export const ToolConfigHierarchySettings__calculator = (): string => 'Rechner';
