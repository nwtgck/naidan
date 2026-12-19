export const ImageInfoDisplay__size = (): string => 'Größe';

export const ImageInfoDisplay__steps = (): string => 'Schritte';

export const ImageInputControls__add_reference_images = (): string => "Referenzbilder hinzufügen";

export const ImageInputControls__change_strength = (): string => "Änderungsstärke";

export const ImageInputControls__choose_image = (): string => "Bild auswählen";

export const ImageInputControls__choose_png_jpeg_or_webp = (): string => "Wähle ein nicht leeres PNG-, JPEG- oder WebP-Bild.";

export const ImageInputControls__clipboard_failed = (): string => "Could not read the clipboard. Check browser permissions or focus this area and use Ctrl+V or ⌘V.";

export const ImageInputControls__clipboard_no_image = (): string => "There is no PNG, JPEG or WebP image on the clipboard.";

export const ImageInputControls__clipboard_unavailable = (): string => "Clipboard reading is unavailable. Focus this area and use Ctrl+V or ⌘V instead.";

export const ImageInputControls__drop_image_here = (): string => "Bild hier ablegen oder Datei auswählen";

export const ImageInputControls__expand_image = (): string => "Bild vergrößern";

export const ImageInputControls__image_count = ({ count }: { count: number }): string => `${count} Bilder`;

export const ImageInputControls__initial_image = (): string => "Ausgangsbild (Bild zu Bild)";

export const ImageInputControls__initial_image_help = (): string => "Das Ausgangsbild wird auf die Ausgabegröße skaliert. Höhere Stärke verändert es stärker. Transparente Pixel erhalten einen weißen Hintergrund.";

export const ImageInputControls__input_images = (): string => "Eingabebilder";

export const ImageInputControls__model_support_required = (): string => "Referenzbilder erfordern ein dafür trainiertes Modell. Eine erfolgreiche Generierung belegt ihre Verwendung nicht. Ausgangs- und Referenzbilder können kombiniert werden.";

export const ImageInputControls__move_earlier = (): string => "Nach vorne";

export const ImageInputControls__move_later = (): string => "Nach hinten";

export const ImageInputControls__paste_help = (): string => "Focus this area and paste an image with Ctrl+V or ⌘V. Plain text is not imported.";

export const ImageInputControls__paste_image = (): string => "Paste image";

export const ImageInputControls__preview_unavailable = (): string => "Dieses Bild kann nicht angezeigt werden. Wähle ein anderes Bild.";

export const ImageInputControls__reading_clipboard = (): string => "Reading clipboard…";

export const ImageInputControls__reference_images = (): string => "Referenzbilder (Konditionierung)";

export const ImageInputControls__reference_images_help = (): string => "Referenzbilder werden in dieser Reihenfolge an das Modell übergeben. Die Bildunterstützung hängt vom Modell ab.";

export const ImageInputControls__remove = (): string => "Entfernen";

export const ImageInputControls__replace_image = (): string => "Ersetzen";

export const ImageLoraControls__add_adapter = (): string => "Adapter hinzufügen";

export const ImageLoraControls__choose_adapters_for_selected_model = (): string => 'Wähle Adapter für das ausgewählte Modell. Ein erzeugtes Bild bestätigt nicht die LoRA-Anwendung. Aktiviere den Debug-Modus für Laufzeitprotokolle. Diese Auswahl wird nicht gespeichert.';

export const ImageLoraControls__choose_files = (): string => 'Dateien auswählen';

export const ImageLoraControls__choose_saved_adapter = (): string => "Gespeicherten Adapter auswählen";

export const ImageLoraControls__choose_up_to_16_gguf_or_safetensors_files = (): string => 'Wähle bis zu 16 nicht leere GGUF- oder safetensors-Dateien.';

export const ImageLoraControls__enabled = (): string => 'Aktiviert';

export const ImageLoraControls__lora_adapters = (): string => 'LoRA';

export const ImageLoraControls__remove = (): string => 'Entfernen';

export const ImageLoraControls__saved_adapter_compatibility_unverified = (): string => "Die Kompatibilität mit dem ausgewählten Modell ist ungeprüft. Adapter werden nur auf Ihre Auswahl hin hinzugefügt.";

export const ImageLoraControls__saved_adapters = (): string => "Gespeicherte Adapter";

export const ImageLoraControls__selected_adapters = ({ count }: { count: number }): string => `${count} aktiviert`;

export const ImageLoraControls__strength = (): string => 'Stärke';

export const ImageModelCatalog__checking_saved_models = (): string => 'Gespeicherte Modelle werden geprüft. Downloads sind danach verfügbar.';

export const ImageModelCatalog__download_queue = (): string => "Download-Warteschlange";

export const ImageModelCatalog__int8_convrot_download_and_use_are_unavailable = (): string => 'Die aktuelle Bild-Engine unterstützt INT8 ConvRot nicht. Diese Konfiguration kann in der App weder heruntergeladen noch verwendet werden.';

export const ImageModelCatalog__optional_lora = (): string => "Optionale LoRA";

export const ImageModelCatalog__queued = (): string => "In der Warteschlange";

export const ImageModelCatalog__recommended = (): string => 'Empfohlen';

export const ImageModelCatalog__reference_style_lora_help = (): string => "Stilreferenz-/Bearbeitungsadapter für Krea 2 Turbo. Erfordert ein Referenzbild. Nach dem Download in den LoRA-Einstellungen hinzufügen. Die native Anwendung ist nicht verifiziert.";

export const ImageModelCatalog__saved_choose_in_lora_controls = (): string => "Gespeichert – in den LoRA-Einstellungen auswählen";

export const ImageModelCatalog__update_the_image_engine_to_use_this_quantization = (): string => 'Aktualisiere die Bildgenerierungs-Engine, um diese Quantisierung in der App herunterzuladen und zu verwenden.';

export const ImageModelLocalFileRecovery__add_image_model_files_then_select_the_model = (): string => 'Add image model files already on your device or link their folder, then select the model in image generation.';

export const ImageModelLocalFileRecovery__could_not_open_local_image_model_files = (): string => 'Could not open the local image model files.';

export const ImageModelNumberInput__automatic = (): string => 'Automatisch';

export const ImageModelNumberInput__fixed = (): string => 'Fest';

export const ImageModelNumberInput__model_recommended_value = (): string => 'Modell-Empfehlung';

export const ImageModelNumberInput__naidan_standard_value = (): string => 'Naidan-Standardwert';

export const ImageModelPicker__choose_a_model = (): string => "Modell auswählen";

export const ImageModelPicker__search_choices = (): string => "Auswahl durchsuchen";

export const ImageModelPicker__use_built_in_component = (): string => 'Integrierte Komponente verwenden';

export const ImageNumberPreferenceMenu__change_with_model = (): string => 'Mit dem Modell ändern';

export const ImageNumberPreferenceMenu__keep_using_this_number = (): string => 'Diese Zahl beibehalten';

export const ImagePendingHistory__discard = (): string => "Nicht gespeicherte Daten verwerfen";

export const ImagePendingHistory__discard_warning = (): string => "Dieses nicht gespeicherte Bild verwerfen? Gespeicherte Bilder werden nicht gelöscht.";

export const ImagePendingHistory__download_image = (): string => "Bild herunterladen";

export const ImagePendingHistory__save_without_generating_again = (): string => "Speichern Sie die ursprünglichen Bilder erneut, ohne sie neu zu erzeugen. Nicht gespeicherte Bilder gehen beim Schließen dieses Tabs verloren.";

export const ImagePendingHistory__unsaved_images = (): string => "Nicht gespeicherte Bilder";

export const ImagePendingRuns__completion_unconfirmed = (): string => "Abschluss unbestätigt — Speichern kennzeichnet diesen Vorgang nicht als erfolgreich.";

export const ImagePendingRuns__discard_pending_save = (): string => "Ausstehende Speicherung verwerfen";

export const ImagePendingRuns__discard_warning = (): string => "Ausstehende Speicherung verwerfen? Nicht gespeicherte Daten gehen verloren. Bereits gespeicherte Bilder werden nicht gelöscht.";

export const ImagePendingRuns__download_image = (): string => "Bild herunterladen";

export const ImagePendingRuns__run_information_pending = (): string => "Die Informationen zum Durchlauf wurden nicht gespeichert. Die Bilddaten sind möglicherweise bereits gespeichert.";

export const ImagePendingRuns__save_without_generating_again = (): string => "Erneut im ursprünglichen Speicher speichern, ohne neu zu generieren. Nicht gespeicherte Daten gehen beim Schließen dieses Tabs verloren.";

export const ImagePendingRuns__unsaved_runs = (): string => "Nicht gespeicherte Durchläufe";

export const ImageRecoveredOutputs__discard_image = (): string => "Wiederhergestelltes Bild verwerfen";

export const ImageRecoveredOutputs__discard_warning = (): string => "Dieses wiederhergestellte Bild aus dem Speicher verwerfen? Bereits gespeicherte Bilder werden nicht gelöscht. Warte, bis laufende Speichervorgänge beendet sind.";

export const ImageRecoveredOutputs__download_image = (): string => "Bild herunterladen";

export const ImageRecoveredOutputs__managed_by_pending_run = (): string => "Dieses Bild gehört zu einem ungespeicherten Vorgang. Verwende dessen Eintrag in der Liste ungespeicherter Vorgänge, um das Speichern erneut zu versuchen oder den Vorgang zu verwerfen.";

export const ImageRecoveredOutputs__recovery_explanation = (): string => "Die vollständigen Bilddaten wurden empfangen, der Abschluss der Erzeugung konnte jedoch nicht bestätigt werden. Speichern oder Herunterladen macht den Vorgang nicht erfolgreich. Die Daten bleiben beim Schließen des Arbeitsbereichs erhalten, aber nicht beim Schließen dieses Browser-Tabs.";

export const ImageRecoveredOutputs__unconfirmed = (): string => "Abschluss unbestätigt";

export const ImageRecoveredOutputs__unconfirmed_images = (): string => "Wiederhergestellte Bilder — Abschluss unbestätigt";

export const ImageRemoteModelConfiguration__select_automatically = (): string => "Automatisch auswählen";

export const ImageRepositoryImport__choose_files = (): string => "Modelldateien auswählen";

export const ImageRepositoryImport__drop_help = (): string => "Einen Modellordner oder GGUF- bzw. safetensors-Dateien hier ablegen.";

export const ImageSamplingReceipt__name_not_reported = (): string => 'Name nicht gemeldet';

export const ImageSamplingReceipt__used_for_generation = (): string => 'Für die Generierung verwendet';

export const ImageVaeTileSizeInput__automatic = (): string => 'Auto';

export const ImageVaeTileSizeInput__fixed = (): string => 'Fest';

export const ImportExportModal__add_new = (): string => 'Neu hinzufügen';

export const ImportExportModal__also_in_this_zip = (): string => "Ebenfalls in dieser ZIP-Datei";

export const ImportExportModal__analyzing_file = (): string => 'Datei wird analysiert...';

export const ImportExportModal__append_keeps_current_data = (): string => 'Fügt neue Elemente aus der ZIP-Datei hinzu und lässt die aktuellen Daten unverändert.';

export const ImportExportModal__append_merge = (): string => 'Anhängen (Zusammenführen)';

export const ImportExportModal__append_preset = (): string => 'Voreinstellung anhängen';

export const ImportExportModal__append_restores_initial_settings = (): string => 'Wenn du noch die Standardeinstellungen verwendest, werden beim Hinzufügen auch die Einstellungen aus der ZIP-Datei übernommen.';

export const ImportExportModal__back = (): string => 'Zurück';

export const ImportExportModal__back_to_menu = (): string => '← Zurück zum Menü';

export const ImportExportModal__base64_contains_the_same_zip_data_without_a_url = (): string => "Prepare the same selected ZIP data as a Base64 string, then copy it. The data is not placed in a URL.";

export const ImportExportModal__base64_copied = (): string => "Base64 copied.";

export const ImportExportModal__base64_string = (): string => "Base64 string";

export const ImportExportModal__cancel = (): string => 'Abbrechen';

export const ImportExportModal__chat_count = ({ count }: { count: number }): string => `${count} ${count === 1 ? 'Chat' : 'Chats'}`;

export const ImportExportModal__chat_title_prefix = (): string => 'Präfix für Chattitel';

export const ImportExportModal__chats = (): string => 'Chats';

export const ImportExportModal__compressing_data = (): string => 'Daten werden komprimiert...';

export const ImportExportModal__content_preview = (): string => 'Inhaltsvorschau';

export const ImportExportModal__copy_base64 = (): string => "Copy Base64";

export const ImportExportModal__copy_zip_as_base64 = (): string => "Copy ZIP as Base64";

export const ImportExportModal__could_not_copy_base64 = (): string => "Could not copy Base64.";

export const ImportExportModal__could_not_prepare_base64 = (): string => "Could not prepare Base64.";

export const ImportExportModal__could_not_read_base64_zip = (): string => "Could not read the ZIP from Base64.";

export const ImportExportModal__custom_click_to_reset = (): string => 'Benutzerdefiniert (zum Zurücksetzen klicken)';

export const ImportExportModal__default_marker = (): string => '(Standard)';

export const ImportExportModal__default_model = (): string => 'Standardmodell';

export const ImportExportModal__download_full_backup = (): string => "Lade eine ZIP-Sicherung deiner Naidan-Daten herunter.";

export const ImportExportModal__download_zip = (): string => 'ZIP herunterladen';

export const ImportExportModal__drop_one_zip_at_a_time = (): string => 'Ziehe jeweils nur eine ZIP-Datei hierher.';

export const ImportExportModal__error = (): string => 'Fehler';

export const ImportExportModal__exclude_chat_files = (): string => "Chatdateien ausschließen";

export const ImportExportModal__exclude_chat_history = (): string => 'Chatverlauf ausschließen';

export const ImportExportModal__exclude_chats = (): string => 'Chats ausschließen';

export const ImportExportModal__experimental = (): string => 'Experimentell';

export const ImportExportModal__export = (): string => 'Exportieren';

export const ImportExportModal__export_failed = (): string => 'Export fehlgeschlagen';

export const ImportExportModal__export_now = (): string => 'Jetzt exportieren';

export const ImportExportModal__export_options = (): string => 'Exportoptionen';

export const ImportExportModal__export_successful = (): string => 'Export erfolgreich!';

export const ImportExportModal__failed_to_analyze_file = (): string => 'Datei konnte nicht analysiert werden';

export const ImportExportModal__filename_tag_example = (): string => 'z. B. before-update';

export const ImportExportModal__filename_tag_optional = (): string => 'Dateinamen-Tag (Optional)';

export const ImportExportModal__files = (): string => 'Dateien';

export const ImportExportModal__folders = (): string => "Ordner";

export const ImportExportModal__global_system_prompt = (): string => 'Globaler System-Prompt';

export const ImportExportModal__group_name_prefix = (): string => 'Präfix für Gruppennamen';

export const ImportExportModal__groups = (): string => 'Gruppen';

export const ImportExportModal__ignore = (): string => 'Ignorieren';

export const ImportExportModal__image_generation_data = (): string => "Bildgenerierungsdaten";

export const ImportExportModal__image_generation_files_are_still_included = (): string => "Die ZIP-Datei enthält weiterhin Dateien, die von gespeicherten Bildgenerierungen verwendet werden.";

export const ImportExportModal__import = (): string => 'Importieren';

export const ImportExportModal__import_export = (): string => 'Import / Export';

export const ImportExportModal__import_failed = (): string => 'Import fehlgeschlagen';

export const ImportExportModal__import_successful = (): string => 'Import erfolgreich!';

export const ImportExportModal__importing_data = (): string => 'Daten werden importiert...';

export const ImportExportModal__keep_current = (): string => 'Aktuellen Wert beibehalten';

export const ImportExportModal__linked_folders_need_access_on_this_device = (): string => "Dateien in verknüpften Ordnern bleiben dort. Wiederhergestellte Verknüpfungen benötigen auf diesem Gerät Zugriff auf die Ordner.";

export const ImportExportModal__lm_parameters = (): string => 'LM-Parameter (Temperatur usw.)';

export const ImportExportModal__mode_and_data_strategy = (): string => 'Modus & Datenstrategie';

export const ImportExportModal__model_graph_definitions = (): string => "Modellgraph-Definitionen";

export const ImportExportModal__next = (): string => 'Weiter';

export const ImportExportModal__no_settings_or_profiles = (): string => 'In dieser Sicherung wurden keine Einstellungen oder Profile gefunden.';

export const ImportExportModal__output_filename = (): string => 'Ausgabedateiname';

export const ImportExportModal__overwrite = (): string => 'Überschreiben';

export const ImportExportModal__paste_base64_to_import = (): string => "Paste Base64 to import";

export const ImportExportModal__paste_the_base64_zip_to_review_before_importing = (): string => "Paste the copied Base64 string. Review the restored ZIP and import settings before importing.";

export const ImportExportModal__portable_data = (): string => 'Portable Daten';

export const ImportExportModal__prepare_base64 = (): string => "Prepare Base64";

export const ImportExportModal__preparing_base64 = (): string => "Preparing Base64…";

export const ImportExportModal__profiles = (): string => 'Profile';

export const ImportExportModal__provider_profiles = (): string => 'Anbieterprofile';

export const ImportExportModal__read_base64 = (): string => "Read Base64";

export const ImportExportModal__ready_to_export = (): string => 'Bereit zum Export';

export const ImportExportModal__replace_clears_current_data = (): string => "Löscht aktuelle Chats, Einstellungen, Workflows, Bildgenerierungsdaten, Browser-Ordner, Verknüpfungen zu Ordnern, Modellgraph-Definitionen und RPC-Verbindungen und stellt danach die Daten aus der ZIP-Datei wieder her. Aktuelle Einträge, die in der ZIP-Datei fehlen, werden entfernt.";

export const ImportExportModal__replace_restore = (): string => 'Ersetzen (Wiederherstellen)';

export const ImportExportModal__restore_if_initial = (): string => 'Bei Standardeinstellung wiederherstellen';

export const ImportExportModal__restore_preset = (): string => 'Voreinstellung wiederherstellen';

export const ImportExportModal__rpc_connections = (): string => "RPC-Verbindungen";

export const ImportExportModal__rpc_private_keys_stay_in_the_original_browser = (): string => "Private RPC-Schlüssel bleiben in dem Browser, der sie erstellt hat.";

export const ImportExportModal__settings_and_profiles = (): string => 'Einstellungen & Profile';

export const ImportExportModal__title_generation_model = (): string => 'Modell für Titelgenerierung';

export const ImportExportModal__untitled_chat = (): string => 'Unbenannter Chat';

export const ImportExportModal__upload_backup_to_restore_or_merge = (): string => 'Wähle eine Sicherungs-ZIP aus oder ziehe sie hierher, um deine Daten wiederherzustellen oder zusammenzuführen.';

export const ImportExportModal__url_and_http_headers = (): string => 'URL & HTTP-Header';

export const ImportExportModal__verifying_integrity = (): string => 'Integrität wird überprüft...';

export const ImportExportModal__view_in_file_explorer = (): string => 'Im Datei-Explorer anzeigen';

export const ImportExportModal__workflow_run_history = (): string => "Workflow-Ausführungsverlauf";

export const ImportExportModal__workflows = (): string => "Workflows";

export const ImportExportModal__zip_may_include_connection_credentials = (): string => "Die ZIP-Datei kann Anmeldedaten aus deinen Verbindungseinstellungen enthalten.";

export const ImportExportService__export_dump_failed = (): string => 'Export des Dumps fehlgeschlagen';

export const ImportExportService__invalid_zip_file = (): string => 'Ungültige ZIP-Datei';

export const LanguageSelector__language = (): string => 'Sprache';

export const LauncherSettings__could_not_save_display_settings = (): string => 'Die Anzeigeeinstellungen konnten nicht gespeichert werden. Bitte erneut versuchen.';

export const LauncherSettings__only_changes_visibility_on_home_and_in_the_launcher = (): string => 'Ändert nur die Sichtbarkeit auf der Startseite und im Launcher.';

export const LauncherSettings__show_unimplemented_launcher_entries = (): string => 'Nicht implementierte Launcher-Einträge anzeigen';

export const LlamaCppBrowserArchitectureSettings__applies_on_next_qwen4_use = (): string => 'Gilt bei der nächsten Verwendung eines kompatiblen Qwen4-Modells. Wenn die Generierung deutlich langsamer wird, deaktiviere diese Einstellung testweise.';

export const LlamaCppBrowserArchitectureSettings__could_not_save_optimization_settings = (): string => 'Die Einstellungen zur Inferenzoptimierung konnten nicht gespeichert werden.';

export const LlamaCppBrowserArchitectureSettings__optimize_qwen4_inference = (): string => 'Qwen4-Inferenz optimieren';

export const LlamaCppBrowserDeletionDialog__also_delete_shared_multimodal_files = (): string => "Auch gemeinsam genutzte Multimodal-Dateien löschen";

export const LlamaCppBrowserDeletionDialog__other_variants_will_lose_multimodal_support = (): string => "Andere Varianten in diesem Repository verwenden diese Dateien ebenfalls und verlieren die Multimodal-Unterstützung.";

export const LlamaCppBrowserDownloadDestination__browser_storage = (): string => 'Browserspeicher (OPFS)';

export const LlamaCppBrowserDownloadDestination__download_to = (): string => 'Herunterladen nach';

export const LlamaCppBrowserDownloadDestination__linked_folder = (): string => 'Verknüpfter Ordner';

export const LlamaCppBrowserDownloadDestination__not_linked = (): string => 'Not linked';

export const LlamaCppBrowserDownloadDestination__reconnect_in_folder_settings = (): string => 'Open Link folder beside a download destination to reconnect.';

export const LlamaCppBrowserDownloadSources__copy_failed = (): string => "Kopieren fehlgeschlagen. Wählen Sie die URL zum manuellen Kopieren aus.";

export const LlamaCppBrowserDownloadSources__copy_url = (): string => "URL kopieren";

export const LlamaCppBrowserDownloadSources__current_file = (): string => "Aktuelle Datei";

export const LlamaCppBrowserDownloadSources__files_and_sources = (): string => "Dateien und Downloadquellen";

export const LlamaCppBrowserDownloadSources__request_urls_help = (): string => "Dies sind die von Naidan angeforderten Datei-URLs.";

export const LlamaCppBrowserDownloadSources__revision = (): string => "Revision";

export const LlamaCppBrowserDownloadSources__url_copied = (): string => "URL kopiert.";

export const LlamaCppBrowserErrorDetails__copied = (): string => "Kopiert";

export const LlamaCppBrowserErrorDetails__copy_details = (): string => "Details kopieren";

export const LlamaCppBrowserErrorDetails__copy_failed_select_the_text = (): string => "Kopieren fehlgeschlagen. Wähle den Text zum Kopieren aus.";

export const LlamaCppBrowserErrorDetails__details = (): string => "Details";
