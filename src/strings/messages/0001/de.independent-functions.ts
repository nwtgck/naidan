export const SHARED__all_chats = (): string => 'Alle Chats';

export const SHARED__assistant = (): string => 'Assistent';

export const SHARED__browser_provided = (): string => 'Vom Browser bereitgestellt';

export const SHARED__cancel = (): string => 'Abbrechen';

export const SHARED__choose_which_chats_are_visible_to_the_shell = (): string => 'Lege fest, welche Chats in der Shell sichtbar sind.';

export const SHARED__configure_browser_based_shell_access = (): string => 'Browserbasierten Shell-Zugriff konfigurieren.';

export const SHARED__confirm = (): string => 'Bestätigen';

export const SHARED__connection_failed_check_url_or_provider = (): string => 'Verbindung fehlgeschlagen. URL oder Anbieter prüfen.';

export const SHARED__current_chat = (): string => 'Aktueller Chat';

export const SHARED__current_chat_plus_chat_group = (): string => 'Aktueller Chat + Chatgruppe';

export const SHARED__download_portable_html_edition = (): string => "Portable HTML-Version herunterladen";

export const SHARED__expose_chat_discovery_paths = (): string => 'Pfade zur Chat-Erkennung verfügbar machen';

export const SHARED__extract_the_zip_and_open_index_html_no_http_server_required = (): string => "Entpacke die ZIP-Datei und öffne index.html direkt im Browser (file://). Ein HTTP-Server ist nicht erforderlich.";

export const SHARED__generated_image = (): string => 'generiertes Bild';

export const SHARED__local_and_memory_storage_expose_wesh_as_read_only_without_tmp = (): string => 'Lokaler Speicher und Arbeitsspeicher stellen Wesh schreibgeschützt und ohne /tmp bereit.';

export const SHARED__model_folders_choose_folder_above_owner = (): string => 'Wähle den übergeordneten Ordner der Hugging-Face-Inhaberordner. Behalte die Dateipfade innerhalb jedes Repositorys bei.';

export const SHARED__model_folders_choose_one_parent_folder_not_a_file = (): string => "Einen übergeordneten Ordner mit Eigentümer-/Repository-Ordnern wählen, keine einzelne Datei.";

export const SHARED__model_folders_folder_access = ({ access }: { access: 'readwrite' | 'read' | 'prompt' | 'missing' | 'error' | 'unsupported' }): string => ({
  readwrite: 'Lese- und Schreibzugriff',
  read: 'Schreibberechtigung erforderlich',
  prompt: 'Berechtigung erforderlich',
  missing: 'Ordner erneut auswählen',
  error: 'Ordner nicht verfügbar',
  unsupported: 'In diesem Browser oder Build nicht verfügbar',
})[access];

export const SHARED__model_folders_linked_folders_unavailable = (): string => 'Linking folders on your device is not available in this environment.';

export const SHARED__model_folders_reconnect = (): string => 'Erneut verbinden';

export const SHARED__model_folders_unlink = (): string => 'Verknüpfung aufheben';

export const SHARED__model_folders_unlink_keeps_files = (): string => 'Beim Aufheben der Verknüpfung bleiben alle Dateien im Ordner erhalten.';

export const SHARED__model_folders_use_models_directly_from_your_device = (): string => 'Use model files directly from a folder on your device. No copy is stored in the browser, saving browser storage space.';

export const SHARED__model_folders_use_the_folder_button_to_link_this_folder = (): string => "Diesen Ordner über die Ordnerschaltfläche verknüpfen. Ein dauerhafter Verzeichniszugriff ist erforderlich.";

export const SHARED__model_import_how_to_use_files = (): string => "Verwendung der Modelldateien";

export const SHARED__model_import_link_folder = (): string => 'Ordner verknüpfen';

export const SHARED__model_import_save_for_after_reload = (): string => "Eine Kopie im Browser speichern, um sie nach dem Neuladen weiterzuverwenden.";

export const SHARED__model_import_save_in_browser = (): string => "Im Browser speichern";

export const SHARED__model_import_temporary_until_reload = (): string => "Dateien ohne gespeicherte Kopie verwenden. Verfügbar, bis diese Seite neu geladen oder geschlossen wird.";

export const SHARED__model_import_unavailable = (): string => 'Unavailable';

export const SHARED__model_import_use_temporarily = (): string => "Vorübergehend verwenden";

export const SHARED__mount = (): string => 'Einbinden';

export const SHARED__no_models_found_at_this_endpoint = (): string => 'An diesem Endpunkt wurden keine Modelle gefunden.';

export const SHARED__portable_html_edition = (): string => "Portable HTML-Version";

export const SHARED__run_in_your_browser = (): string => "Im Browser ausführen";

export const SHARED__unsupported_experimental_endpoint = (): string => 'Nicht unterstützter experimenteller Endpunkt';

export const SHARED__use_model_in_this_chat = (): string => "Use in this chat";

export const SHARED__uses_a_language_model_provided_and_managed_by_the_browser = (): string => 'Verwendet ein vom Browser bereitgestelltes und verwaltetes Sprachmodell.';

export const SHARED__visibility = (): string => 'Sichtbarkeit';

export const SHARED__writable_tmp_is_available_with_opfs_storage = (): string => 'Mit OPFS-Speicher steht ein beschreibbares /tmp zur Verfügung.';

export const AboutPortableEditionHelp__how_to_use_the_portable_html_edition = (): string => 'So verwendest du die portable HTML-Ausgabe';

export const AboutTab__about_naidan = (): string => 'Über Naidan';

export const AboutTab__built_with_open_source_software = (): string => 'Naidan basiert auf großartiger Open-Source-Software. Wir danken der Community für ihre Beiträge.';

export const AboutTab__documentation = (): string => 'Dokumentation';

export const AboutTab__download_zip = (): string => 'ZIP herunterladen';

export const AboutTab__github_repository = (): string => 'GitHub-Repository';

export const AboutTab__learn_how_to_use_naidan = (): string => 'Erfahre, wie du Naidan verwendest.';

export const AboutTab__loading_licenses = (): string => 'Lizenzen werden geladen...';

export const AboutTab__open_source_licenses = (): string => 'Open-Source-Lizenzen';

export const AboutTab__privacy_focused_local_lm_interface = (): string => 'Eine datenschutzorientierte LLM-Oberfläche für die lokale Nutzung, die direkt aus einem portablen Verzeichnis ausgeführt werden kann.';

export const AboutTab__unknown_package = (): string => 'Unbekanntes Paket';

export const AboutTab__version = ({ version }: { version: string }): string => (
  `Version ${version}`
);

export const AboutTab__view_license_text = (): string => 'Lizenztext anzeigen';

export const AboutTab__view_source_code = (): string => 'Quellcode ansehen';

export const AppCommandRuntime__could_not_create_chat = (): string => "Der Chat konnte nicht erstellt werden.";

export const AppCommandRuntime__retry = (): string => "Erneut versuchen";

export const AppEntrySurface__could_not_open_local_model = (): string => "Dieses lokale Modell konnte nicht geöffnet werden. Prüfe die ausgewählten GGUF-Dateien und versuche es erneut.";

export const AppEntrySurface__drop_gguf_files_or_model_folders = (): string => "GGUF-Dateien oder Modellordner hier ablegen";

export const AppSidebar__back_to_chats = (): string => "Zurück zu den Chats";

export const AppSidebar__could_not_load_sidebar = (): string => "Die Seitenleiste konnte nicht geladen werden.";

export const AppSidebar__model_preview = (): string => "Modellvorschau";

export const AppSidebar__preparing_sidebar = (): string => "Wird vorbereitet…";

export const AppSidebar__retry = (): string => "Erneut versuchen";

export const AssistantProcessSequence__and_more = ({ count }: { count: number }): string => `und ${count} weitere`;

export const AssistantProcessSequence__less = (): string => 'Weniger';

export const AssistantProcessSequence__process_details = (): string => 'Prozessdetails';

export const AssistantProcessSequence__show = (): string => 'Anzeigen';

export const AssistantProcessSequence__thinking_steps = ({ count }: { count: number }): string => `${count} Denkschritt${count === 1 ? '' : 'e'}`;

export const AssistantProcessSequence__tool_executions = ({ count }: { count: number }): string => `${count} Werkzeugausführung${count === 1 ? '' : 'en'}`;

export const AssistantProcessSequence__used_tools = ({ toolNames }: { toolNames: string }): string => `${toolNames} verwendet`;

export const AssistantWaitingIndicator__waiting_for_response = (): string => 'Warten auf Antwort...';

export const AudioTranscriptionModelSelector__compatibility_unconfirmed = (): string => "Kompatibilität ungeprüft";

export const AudioTranscriptionModelSelector__could_not_get_quantizations = (): string => "Die Quantisierungsoptionen konnten nicht geladen werden.";

export const AudioTranscriptionModelSelector__for_transcription = (): string => "Für Transkription";

export const AudioTranscriptionModelSelector__model_groups = (): string => "Modellgruppen";

export const AudioTranscriptionModelSelector__models_to_download = (): string => "Modelle zum Herunterladen";

export const AudioTranscriptionModelSelector__more_matching_models = ({ count }: { count: number }): string => `Weitere gespeicherte Modelle (${count})`;

export const AudioTranscriptionModelSelector__no_gguf_choices = (): string => "Keine auswählbaren GGUF-Dateien vorhanden.";

export const AudioTranscriptionModelSelector__no_saved_models = (): string => "Keine gespeicherten Modelle vorhanden";

export const AudioTranscriptionModelSelector__other_saved_models = (): string => "Weitere gespeicherte Modelle";

export const AudioTranscriptionModelSelector__supports_transcription = (): string => "Unterstützt Transkription";

export const AudioTranscriptionModelSources__checking_repository = (): string => "Repository wird geprüft …";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__choose_a_file = (): string => "Choose a file";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__could_not_check_repository = (): string => "Could not check the repository. Try again.";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__could_not_prepare_model = (): string => "Could not prepare the model. Choose a complete speech recognition GGUF or try again.";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__model_file = (): string => "Model file";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__no_single_file_models = (): string => "No complete single-file GGUF models were found in this repository.";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__preparing_model = (): string => "Preparing model…";

// TODO: Translate this message.
export const AudioTranscriptionModelSources__select_model = (): string => "Select model";

// TODO: Translate this message into German.
export const AudioTranscriptionSidebar__transcribe_a_file = (): string => 'Transcribe a file';

// TODO: Translate this message into German.
export const AudioTranscriptionSidebar__voice_input = (): string => 'Voice input';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__about_automatic_copy = (): string => 'About automatic copy';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__audio_language = (): string => 'Audio language';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__audio_source = (): string => 'Audio source';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__automatic_copy = (): string => 'Automatic copy';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__automatic_detection = (): string => 'Automatic detection';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__automatically_copy_recognized_text = (): string => 'Automatically copies recognized text to the clipboard so you can paste it into other apps. Your browser or the focused window may limit automatic copying.';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__cancel = (): string => "Cancel";

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__change_file = (): string => 'Change file';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__characters = ({ count }: { count: number }): string => `${count.toLocaleString('en')} ${count === 1 ? 'character' : 'characters'}`;

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__choose_audio_or_video_file = (): string => 'Choose an audio or video file';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__choose_file = (): string => 'Choose a file';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__clear_text = (): string => "Clear text";

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__copied = (): string => 'Copied';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__copy = (): string => 'Copy';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__could_not_auto_copy = (): string => "Could not copy automatically. You can use the Copy button.";

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__could_not_copy_select_the_text = (): string => 'Could not copy the text. Select it and copy it manually.';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__could_not_open_floating_window = (): string => "Could not open the floating window.";

export const AudioTranscriptionWorkspace__could_not_save_the_transcript = (): string => 'Das Transkript konnte nicht gespeichert werden.';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__drop_audio_or_video_file = (): string => 'Drop an audio or video file';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__edit_transcribed_text = (): string => 'Edit transcribed text';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__end_voice_input = (): string => 'End voice input';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__english = (): string => 'English';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__file = (): string => 'File';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__finishing_input = (): string => "Processing input…";

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__floating_window_unavailable = (): string => "The floating window is unavailable in this browser.";

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__full_transcription_copied = ({ count }: { count: number }): string => `${count.toLocaleString('en')} ${count === 1 ? 'character' : 'characters'} copied in full`;

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__full_transcription_not_copied = ({ count }: { count: number }): string => `${count.toLocaleString('en')} ${count === 1 ? 'character' : 'characters'} · full text not copied`;

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__input_stopped_backpressure = (): string => "Voice input stopped because there was too much audio waiting to be processed.";

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__input_stopped_text_limit = (): string => "Voice input stopped because the text limit was reached.";

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__japanese = (): string => 'Japanese';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__load_local_model_automatically = (): string => "Load the saved model automatically";

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__microphone = (): string => 'Microphone';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__microphone_input_active = (): string => "Microphone active";

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__microphone_segment_max_seconds = (): string => "Max. microphone segment (seconds)";

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__open_floating_window = (): string => "Open floating window";

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__or = (): string => 'or';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__partial_transcription = (): string => "Transcription in progress";

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__pause = (): string => 'Pause';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__pause_voice_input = (): string => 'Pause voice input';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__preparing_model = (): string => "Preparing model…";

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__remove_file = (): string => 'Remove file';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__resume = (): string => 'Resume';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__resume_voice_input = (): string => 'Resume voice input';

export const AudioTranscriptionWorkspace__save_as_text_file = (): string => 'Als Textdatei speichern';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__start_voice_input = (): string => 'Start voice input';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__tap_to_resume_auto_copy = (): string => "Click or tap to retry auto-copy.";

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__text = (): string => 'Text';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__transcribe = (): string => 'Transcribe';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__transcribed_text = (): string => 'Transcribed text';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__transcription_result = (): string => 'Transcription result';

// TODO: Translate this message into German.
export const AudioTranscriptionWorkspace__use_audio_from_video = (): string => 'Use audio from the video';

export const BrowserConnectionSelection__api_key = (): string => 'API-Schlüssel';

export const BrowserConnectionSelection__api_url = (): string => 'API-URL';

export const BrowserConnectionSelection__available_in_this_browser = (): string => 'In diesem Browser verfügbar';

export const BrowserConnectionSelection__browser_managed_models = (): string => 'Vom Browser verwaltete Modelle';

export const BrowserConnectionSelection__browser_provided_model = (): string => 'Vom Browser bereitgestelltes Modell';

export const BrowserConnectionSelection__checking_browser_model = (): string => 'Verfügbarkeit in diesem Browser wird geprüft';

export const BrowserConnectionSelection__choose_model = (): string => 'Modell auswählen';

export const BrowserConnectionSelection__configure_api_key = (): string => 'API-Schlüssel festlegen';

export const BrowserConnectionSelection__configured = (): string => 'Eingerichtet';

export const BrowserConnectionSelection__connect_to_ai_outside_the_browser_or_browser_provided_models = (): string => "Verbinde dich mit KI außerhalb des Webbrowsers oder mit vom Browser bereitgestellten Modellen.";

export const BrowserConnectionSelection__connection = (): string => 'Verbindung';

export const BrowserConnectionSelection__could_not_check_browser_model = (): string => 'Das Browsermodell konnte nicht geprüft werden. Versuche es erneut.';

export const BrowserConnectionSelection__could_not_fetch_models = (): string => 'Die Modellliste konnte nicht abgerufen werden. Prüfe URL und Authentifizierung und versuche es erneut.';

export const BrowserConnectionSelection__could_not_prepare_browser_model = (): string => 'Das Browsermodell konnte nicht vorbereitet werden. Versuche es erneut.';

export const BrowserConnectionSelection__could_not_save_connection = (): string => 'Die Verbindung konnte nicht gespeichert werden. Deine Eingaben bleiben erhalten. Versuche es erneut.';

export const BrowserConnectionSelection__enter_api_key = (): string => 'API-Schlüssel eingeben';

export const BrowserConnectionSelection__fetch_models = (): string => 'Modellliste abrufen';

export const BrowserConnectionSelection__first_preparation_required = (): string => 'Vor der ersten Nutzung ist eine Vorbereitung nötig';

export const BrowserConnectionSelection__header_name_example = (): string => 'Authorization, X-API-Key usw.';

export const BrowserConnectionSelection__hide_api_key = (): string => 'API-Schlüssel ausblenden';

export const BrowserConnectionSelection__http_headers_optional = (): string => 'HTTP-Header (optional)';

export const BrowserConnectionSelection__invalid_api_url = (): string => 'Gib eine gültige HTTP- oder HTTPS-URL ein.';

export const BrowserConnectionSelection__localhost_models_are_fetched_automatically = (): string => 'Modelllisten werden nur für localhost-URLs automatisch abgerufen.';

export const BrowserConnectionSelection__model = (): string => 'Modell';

export const BrowserConnectionSelection__model_selection = (): string => 'Modellauswahl';

export const BrowserConnectionSelection__model_type_depends_on_browser = (): string => 'Modell und Vorbereitung hängen von deinem Browser ab.';

export const BrowserConnectionSelection__models_on_your_device_or_server = (): string => 'Modelle auf einem Gerät oder Server';

export const BrowserConnectionSelection__no_models_returned = (): string => 'Es wurden keine Modelle gefunden. Prüfe die Verbindung und versuche es erneut.';

export const BrowserConnectionSelection__ollama_url = (): string => 'Ollama-URL';

export const BrowserConnectionSelection__openai_and_other_api_services = (): string => 'OpenAI und andere API-Dienste';

export const BrowserConnectionSelection__openai_compatible_api = (): string => 'OpenAI-kompatible API';

export const BrowserConnectionSelection__optional = (): string => '(optional)';

export const BrowserConnectionSelection__retry_check = (): string => 'Erneut prüfen';

export const BrowserConnectionSelection__run_on_your_device = (): string => 'Auf deinem Gerät ausführen';

export const BrowserConnectionSelection__show_api_key = (): string => 'API-Schlüssel anzeigen';

export const BrowserConnectionSelection__unavailable_in_this_environment = (): string => 'In dieser Umgebung nicht verfügbar';

export const BrowserConnectionSelection__use_browser_managed_model = (): string => 'Verwende auf diesem Gerät ein vom Browser bereitgestelltes und verwaltetes Modell.';

export const BrowserConnectionSelection__use_openai_ollama_and_more = (): string => 'OpenAI, Ollama und weitere verwenden';

export const BrowserConnectionSelection__use_this_connection = (): string => 'Diese Verbindung verwenden';

export const BrowserInferenceWorkerSettings__could_not_save_inference_settings = (): string => 'Die Inferenz-Einstellungen konnten nicht gespeichert werden.';

export const BrowserInferenceWorkerSettings__could_not_start_sharing_across_tabs = (): string => 'Das Teilen zwischen Tabs konnte nicht gestartet werden.';

export const BrowserInferenceWorkerSettings__currently_using_inference_mode = ({ engine, mode }: { engine: string, mode: string }): string => `${engine} verwendet derzeit „${mode}“.`;

export const BrowserInferenceWorkerSettings__dedicatedworker_and_sharedworker = (): string => '„In jedem Tab ausführen“ verwendet DedicatedWorker. „Zwischen Tabs teilen“ verwendet SharedWorker.';

export const BrowserInferenceWorkerSettings__default_model_limit = ({ count }: { count: number }): string => `Standard (${count})`;

export const BrowserInferenceWorkerSettings__how_browser_inference_runs = (): string => 'Ausführung der Inferenz im Browser';

export const BrowserInferenceWorkerSettings__how_to_use_llama_cpp_models = (): string => 'Nutzung von llama.cpp-Modellen';

export const BrowserInferenceWorkerSettings__inference_settings_differ_by_engine = (): string => 'Für die Engines sind unterschiedliche Ausführungsarten eingestellt.';

export const BrowserInferenceWorkerSettings__keep_loaded_models_or_use_them_together = (): string => 'Beim Wechsel können geladene Modelle wiederverwendet werden, solange genügend Speicher verfügbar ist. Anfragen laufen nacheinander. Die gleichzeitige Nutzung verschiedener Modelle kann mehr Speicher benötigen.';

export const BrowserInferenceWorkerSettings__maximum_models_in_one_worker = (): string => "Modelllimit pro Worker";

export const BrowserInferenceWorkerSettings__model_limit_applies_when_models_use_one_worker = (): string => "Wenn ein Worker Platz für ein neues Modell braucht, gibt er das Modell frei, das am längsten nicht verwendet wurde.";

export const BrowserInferenceWorkerSettings__no_model_limit = (): string => "Unbegrenzt";

export const BrowserInferenceWorkerSettings__preset_applies_to_engines_that_can_share = (): string => 'Die gemeinsame Auswahl gilt für Engines, die Modelle zwischen Tabs teilen können.';

export const BrowserInferenceWorkerSettings__reuse_loaded_models_across_tabs = (): string => 'Beim Teilen können Tabs derselben Naidan-Version geladene Modelle wiederverwenden und so Speicher sparen. Änderungen gelten nach Abschluss laufender Vorgänge.';

export const BrowserInferenceWorkerSettings__run_in_each_tab = (): string => 'In jedem Tab ausführen';

export const BrowserInferenceWorkerSettings__share_across_tabs = (): string => 'Zwischen Tabs teilen';

export const BrowserInferenceWorkerSettings__switch_between_models = (): string => 'Zwischen Modellen wechseln';

export const BrowserInferenceWorkerSettings__tab_sharing_unavailable = (): string => 'Das Teilen zwischen Tabs ist in dieser Umgebung nicht verfügbar.';

export const BrowserInferenceWorkerSettings__tab_sharing_unavailable_in_standalone = (): string => 'Das Teilen zwischen Tabs ist in der Standalone-Version nicht verfügbar.';
