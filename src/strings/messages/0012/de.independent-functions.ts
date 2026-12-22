export const NotFoundPage__returning_to_home = (): string => "Zur Startseite zurückkehren…";

export const OllamaManagementView__ollama_runtime = (): string => 'Ollama-Laufzeit';

export const OllamaManagementView__view_and_unload_models_currently_held_in_memory_by_this_ollama_server = (): string => 'Modelle anzeigen und entladen, die dieser Ollama-Server derzeit im Arbeitsspeicher hält.';

export const OllamaPsView__checking = (): string => 'Wird geprüft…';

export const OllamaPsView__context_length = ({ length }: { length: string }): string => `${length} Kontext`;

export const OllamaPsView__could_not_load_running_models = (): string => 'Laufende Modelle konnten nicht geladen werden.';

export const OllamaPsView__digest = (): string => 'Digest';

export const OllamaPsView__enter_an_ollama_endpoint_url_to_view_running_models = (): string => 'Gib eine Ollama-Endpunkt-URL ein, um laufende Modelle anzuzeigen.';

export const OllamaPsView__expires_at = ({ dateTime }: { dateTime: string }): string => `Läuft ${dateTime} ab`;

export const OllamaPsView__expires_in_minutes = ({ minutes }: { minutes: number }): string => `Läuft in ${minutes} ${minutes === 1 ? 'Minute' : 'Minuten'} ab`;

export const OllamaPsView__expires_soon = (): string => 'Läuft bald ab';

export const OllamaPsView__families = (): string => 'Familien';

export const OllamaPsView__family = (): string => 'Familie';

export const OllamaPsView__format = (): string => 'Format';

export const OllamaPsView__kept_indefinitely = (): string => 'Wird unbegrenzt beibehalten';

export const OllamaPsView__loaded_count = ({ count }: { count: number }): string => `${count} geladen`;

export const OllamaPsView__loaded_models = (): string => 'Geladene Modelle';

export const OllamaPsView__loaded_models_remain_available_until_their_keep_alive_period_expires = (): string => 'Geladene Modelle bleiben verfügbar, bis ihre Keep-Alive-Zeit abläuft.';

export const OllamaPsView__loading_models = (): string => 'Modelle werden geladen…';

export const OllamaPsView__memory_size = ({ size }: { size: string }): string => `${size} Arbeitsspeicher`;

export const OllamaPsView__model = (): string => 'Modell';

export const OllamaPsView__model_details = (): string => 'Modelldetails';

export const OllamaPsView__model_details_aria = ({ modelName }: { modelName: string }): string => `Details zu ${modelName}`;

export const OllamaPsView__model_unload_requested = ({ modelName }: { modelName: string }): string => `Entladen von ${modelName} angefordert`;

export const OllamaPsView__model_unloaded = ({ modelName }: { modelName: string }): string => `${modelName} entladen`;

export const OllamaPsView__models_appear_here_after_ollama_loads_them_for_a_request = (): string => 'Modelle erscheinen hier, nachdem Ollama sie für eine Anfrage geladen hat.';

export const OllamaPsView__models_currently_using_system_or_video_memory = (): string => 'Modelle, die derzeit System- oder Videospeicher verwenden.';

export const OllamaPsView__no_models_are_currently_loaded = (): string => 'Derzeit sind keine Modelle geladen.';

export const OllamaPsView__not_checked = (): string => 'Nicht geprüft';

export const OllamaPsView__parent_model = (): string => 'Übergeordnetes Modell';

export const OllamaPsView__refresh = (): string => 'Aktualisieren';

export const OllamaPsView__refresh_to_check_this_ollama_server = (): string => 'Aktualisieren, um diesen Ollama-Server zu prüfen.';

export const OllamaPsView__refreshing = (): string => 'Wird aktualisiert…';

export const OllamaPsView__running_models = (): string => 'Laufende Modelle';

export const OllamaPsView__running_ollama_models = (): string => 'Laufende Ollama-Modelle';

export const OllamaPsView__try_again = (): string => 'Erneut versuchen';

export const OllamaPsView__unavailable = (): string => 'Nicht verfügbar';

export const OllamaPsView__unload = (): string => 'Entladen';

export const OllamaPsView__unload_requested = (): string => 'Entladen angefordert';

export const OllamaPsView__unload_requested_ollama_may_keep_showing_this_model_until_active_requests_finish_refresh_to_check_again = (): string => 'Entladen angefordert. Ollama kann dieses Modell weiter anzeigen, bis aktive Anfragen abgeschlossen sind; aktualisieren, um erneut zu prüfen.';

export const OllamaPsView__unloading = (): string => 'Wird entladen…';

export const OllamaPsView__vram_size = ({ size }: { size: string }): string => `${size} VRAM`;

export const OnBoardingModalV2LocalModelInput__could_not_open_local_model_files = (): string => 'Die Modelldateien konnten nicht geöffnet werden.';

export const OnBoardingModalV2LocalModelInput__load_model = (): string => 'Modell laden';

export const OnBoardingModalV2ModelSources__download_a_model = (): string => "Modell herunterladen";

export const OnBoardingModalV2ModelSources__download_and_run_models_in_these_naidan_sites = (): string => "Auf den folgenden Naidan-Websites lassen sich Modelle direkt in der App herunterladen und ausführen.";

export const OnBoardingModalV2ModelSources__download_and_use_in_naidan = (): string => "In Naidan herunterladen und verwenden";

export const OnBoardingModalV2ModelSources__download_from_hugging_face = (): string => "Von Hugging Face herunterladen";

export const OnBoardingModalV2ModelSources__enter_a_valid_parameter_range = (): string => "Gültigen Parameterbereich eingeben.";

export const OnBoardingModalV2ModelSources__find_models_on_hugging_face = (): string => "Modelle auf Hugging Face suchen";

export const OnBoardingModalV2ModelSources__find_models_with_a_parameter_range_on_hugging_face = ({ minimum, maximum }: { minimum: string, maximum: string }): string => `Modelle mit ${minimum}–${maximum}B Parametern auf Hugging Face finden`;

export const OnBoardingModalV2ModelSources__find_models_with_at_least_billion_parameters_on_hugging_face = ({ count }: { count: string }): string => `Modelle mit mindestens ${count}B Parametern auf Hugging Face finden`;

export const OnBoardingModalV2ModelSources__find_models_with_up_to_billion_parameters_on_hugging_face = ({ count }: { count: string }): string => `Modelle mit bis zu ${count}B Parametern auf Hugging Face finden`;

export const OnBoardingModalV2ModelSources__load_the_downloaded_gguf_files_here = (): string => 'Außerhalb von Naidan heruntergeladene GGUF-Dateien lassen sich im Bereich oben laden.';

export const OnBoardingModalV2__could_not_open_connection_settings = (): string => "Die Verbindungseinstellungen konnten nicht geöffnet werden. Bitte erneut versuchen.";

export const OnBoardingModalV2__could_not_open_model_files_view = (): string => "Die Ansicht für Modelldateien konnte nicht geöffnet werden. Bitte erneut versuchen.";

export const OnBoardingModalV2__download_and_run_in_naidan = (): string => "Modelle in Naidan herunterladen und ausführen.";

export const OnBoardingModalV2__model_files = (): string => "Modelldateien";

export const OnBoardingModalV2__model_source = (): string => "Modellquelle";

export const OnBoardingModalV2__try_a_model = (): string => "Modell testen";

export const OnBoardingModalV2__use_downloaded_model_files = (): string => "Bereits heruntergeladene Modelldateien verwenden.";

export const OnboardingModal__add_header = (): string => 'Header hinzufügen';

export const OnboardingModal__back = (): string => 'Zurück';

export const OnboardingModal__cancel = (): string => 'Abbrechen';

export const OnboardingModal__check_connection = (): string => 'Verbindung prüfen';

export const OnboardingModal__connecting = (): string => 'Verbindung wird hergestellt...';

export const OnboardingModal__connection_attempt_cancelled = (): string => 'Verbindungsversuch abgebrochen.';

export const OnboardingModal__custom_http_headers = (): string => 'Benutzerdefinierte HTTP-Header';

export const OnboardingModal__default_model = (): string => 'Standardmodell';

export const OnboardingModal__do_not_have_a_server = (): string => 'Noch keinen Server?';

export const OnboardingModal__endpoint_configuration = (): string => 'Endpunktkonfiguration';

export const OnboardingModal__enter_existing_server_url = (): string => '* Wenn Ollama oder llama-server bereits läuft, gib einfach links die URL ein.';

export const OnboardingModal__enter_valid_url = (): string => 'Bitte eine gültige URL eingeben (z. B. localhost:11434)';

export const OnboardingModal__experimental = (): string => 'Experimentell';

export const OnboardingModal__failed_to_connect = (): string => 'Verbindung zum Endpunkt fehlgeschlagen.';

export const OnboardingModal__failed_to_save_settings = (): string => 'Einstellungen konnten nicht gespeichert werden.';

export const OnboardingModal__get_started = (): string => 'Loslegen';

export const OnboardingModal__help_and_guide = (): string => 'Hilfe & Anleitung';

export const OnboardingModal__in_browser_ai = (): string => 'KI im Browser';

export const OnboardingModal__llama_cpp_browser = (): string => "llama.cpp";

export const OnboardingModal__name = (): string => 'Name';

export const OnboardingModal__ollama = (): string => 'Ollama';

export const OnboardingModal__openai_compatible = (): string => 'OpenAI-kompatibel';

export const OnboardingModal__quick_presets = (): string => 'Schnelle Voreinstellungen';

export const OnboardingModal__run_models_in_browser = (): string => 'Führe Modelle mit Transformers.js lokal im Browser aus. Kein Server erforderlich.';

export const OnboardingModal__select_a_model = (): string => 'Modell auswählen';

export const OnboardingModal__settings_can_be_changed_later = (): string => 'Du kannst diese Einstellungen später im Einstellungsmenü ändern.';

export const OnboardingModal__settings_saved_for_local_inference = (): string => 'Die Einstellungen werden für lokale Inferenz gespeichert.';

export const OnboardingModal__setup_endpoint = (): string => 'Endpunkt einrichten';

export const OnboardingModal__setup_endpoint_description = (): string => 'Richte deinen lokalen oder entfernten LM-Endpunkt ein, um mit dem Chatten zu beginnen.';

export const OnboardingModal__successfully_connected = (): string => 'Erfolgreich verbunden!';

export const OnboardingModal__transformers_js = (): string => 'Transformers.js';

export const OnboardingModal__value = (): string => 'Wert';

export const OpenSourceLicenseFilter__clear_search = (): string => 'Suche leeren';

export const OpenSourceLicenseFilter__filter_by_name = (): string => 'Nach Namen filtern…';

export const OpenSourceLicenseFilter__filter_licenses = (): string => 'Lizenzen filtern';

export const OpenSourceLicenses__matching_packages = ({ count, total }: { count: number; total: number }): string => `${count} von ${total} Paketen`;

export const OpenSourceLicenses__no_matching_packages = (): string => 'Keine passenden Pakete.';

export const PWAManager__app_ready_to_work_offline = (): string => 'App ist für die Offline-Nutzung bereit';

export const PWAManager__reopen_to_use_offline = (): string => "Die Offline-Dateien sind bereit. Öffnen Sie die App erneut, um sie offline zu verwenden.";

export const PWAUpdateNotification__applying_update = (): string => 'Update wird angewendet…';

export const PWAUpdateNotification__preparing_update = (): string => 'Update gefunden — wird vorbereitet…';

export const PWAUpdateNotification__reload_to_update = (): string => 'Zum Aktualisieren alle Naidan-Tabs neu laden';

export const PWAUpdateNotification__temporary_online_update = (): string => "Jetzt über das Netzwerk wechseln. Die Offline-Nutzung kann vorübergehend nicht verfügbar sein.";

export const PromptApiPreparationProgress__downloading_browser_provided_model = (): string => 'Vom Browser bereitgestelltes Modell wird heruntergeladen…';

export const PromptApiPreparationProgress__downloading_browser_provided_model_progress = ({ progress }: { progress: number }): string => (
  `Vom Browser bereitgestelltes Modell wird heruntergeladen: ${progress}%`
);

export const PromptApiPreparationProgress__preparing_browser_provided_model = (): string => 'Vom Browser bereitgestelltes Modell wird vorbereitet…';

export const PromptApiStatus__browser_provided_language_models_are_not_available_in_this_browser = (): string => 'Vom Browser bereitgestellte Sprachmodelle sind in diesem Browser nicht verfügbar.';

export const PromptApiStatus__browser_provided_model_is_not_available_on_this_device = (): string => 'Das vom Browser bereitgestellte Modell ist auf diesem Gerät derzeit nicht verfügbar.';

export const PromptApiStatus__browser_provided_model_is_ready = (): string => 'Das vom Browser bereitgestellte Modell ist bereit.';

export const PromptApiStatus__browser_reported_model_unavailable = (): string => 'Dein Browser unterstützt die LanguageModel API, kann derzeit aber kein Sprachmodell bereitstellen. Der Browser nennt keinen genauen Grund.';

export const PromptApiStatus__browser_returned_an_error_while_checking_availability = (): string => 'Der Browser hat beim Prüfen der Modellverfügbarkeit einen Fehler zurückgegeben.';

export const PromptApiStatus__browser_returned_an_error_while_preparing_model = (): string => 'Der Browser hat beim Herunterladen oder Vorbereiten des Modells einen Fehler zurückgegeben.';

export const PromptApiStatus__checking_browser_provided_language_model_availability = (): string => 'Verfügbarkeit des vom Browser bereitgestellten Sprachmodells wird geprüft…';

export const PromptApiStatus__chrome_148_or_later_desktop = (): string => 'Google Chrome 148 oder höher (Desktop)';

export const PromptApiStatus__chrome_gpu_with_4_gb_vram_or_less = (): string => 'Eine GPU mit höchstens 4 GB VRAM.';

export const PromptApiStatus__common_reasons_include = (): string => 'Häufige Gründe sind:';

export const PromptApiStatus__could_not_check_browser_provided_model_availability = (): string => 'Die Verfügbarkeit des vom Browser bereitgestellten Modells konnte nicht geprüft werden.';

export const PromptApiStatus__edge_canary_or_dev_138_or_later_with_prompt_api_flag = (): string => 'Microsoft Edge Canary oder Dev 138.0.3309.2 oder höher mit aktiviertem Prompt-API-Flag';

export const PromptApiStatus__edge_gpu_with_less_than_5_5_gb_vram_for_phi_4_mini = (): string => 'Eine GPU mit weniger als 5,5 GB VRAM bei Verwendung des Standardmodells Phi-4-mini.';

export const PromptApiStatus__if_unavailable_in_a_supported_browser = (): string => 'Wenn es in einem unterstützten Browser nicht verfügbar ist';

export const PromptApiStatus__language_model_api_was_not_detected = (): string => 'Die LanguageModel API wurde in diesem Browser nicht erkannt.';

export const PromptApiStatus__less_than_16_gb_ram_or_fewer_than_4_cpu_cores_for_cpu_inference = (): string => 'Weniger als 16 GB RAM oder weniger als 4 CPU-Kerne bei CPU-Inferenz.';

export const PromptApiStatus__less_than_required_free_space_on_browser_profile_volume = ({ browser, gigabytes }: { browser: string; gigabytes: number }): string => (
  `Weniger als ${gigabytes} GB freier Speicher auf dem Volume mit deinem ${browser}-Profil.`
);

export const PromptApiStatus__metered_or_unavailable_network_during_initial_download = (): string => 'Eine getaktete oder nicht verfügbare Netzwerkverbindung während des ersten Downloads.';

export const PromptApiStatus__model_download_may_require_an_unmetered_network = (): string => 'Das Modell kann über die aktuelle Netzwerkverbindung möglicherweise nicht heruntergeladen werden.';

export const PromptApiStatus__model_download_may_require_more_free_space = (): string => 'Möglicherweise ist nicht genügend freier Speicher vorhanden, um das Modell herunterzuladen und zu behalten.';

export const PromptApiStatus__model_preparation_failed = (): string => 'Das vom Browser bereitgestellte Modell konnte nicht vorbereitet werden.';

export const PromptApiStatus__operating_system_or_hardware_requirements_may_not_be_met = (): string => 'Die Anforderungen an Betriebssystem oder Hardware sind möglicherweise nicht erfüllt.';

export const PromptApiStatus__prepare_browser_provided_model = (): string => 'Vom Browser bereitgestelltes Modell vorbereiten';

export const PromptApiStatus__prompt_api_may_be_disabled_by_browser_settings_flags_or_policy = (): string => 'Die Prompt API ist möglicherweise durch Browsereinstellungen, experimentelle Flags oder Organisationsrichtlinien deaktiviert.';

export const PromptApiStatus__required_edge_experimental_flags_are_not_enabled = (): string => 'Die erforderlichen experimentellen Edge-Flags sind nicht aktiviert.';

export const PromptApiStatus__supported_browsers = (): string => 'Die folgenden Browser werden unterstützt.';

export const PromptApiStatus__supported_browsers_and_requirements = (): string => 'Unterstützte Browser und Anforderungen';

export const PromptApiStatus__technical_details = (): string => 'Technische Details';

export const PromptApiStatus__try_again = (): string => 'Erneut versuchen';

export const PromptApiStatus__unsupported_operating_system_or_device = (): string => 'Ein nicht unterstütztes Betriebssystem oder Gerät.';

export const PromptApiStatus__unsupported_operating_system_or_device_performance_class = (): string => 'Ein nicht unterstütztes Betriebssystem oder eine nicht unterstützte Geräte-Leistungsklasse.';

export const ProviderProfilePreview__configuration_preview = (): string => 'Konfigurationsvorschau';

export const ProviderProfilePreview__endpoint_url = (): string => 'Endpunkt-URL';

export const ProviderProfilePreview__headers = (): string => 'Header';

export const ProviderProfilePreview__lm_params = (): string => 'LM-Parameter';

export const ProviderProfilePreview__none = (): string => 'Keine';

export const ProviderProfilePreview__provider_and_model = (): string => 'Anbieter & Modell';

export const ProviderProfilePreview__system_prompt = (): string => 'System-Prompt';

export const ProviderProfilesTab__delete_profile = (): string => 'Profil löschen';

export const ProviderProfilesTab__go_to_connection_to_create_one = (): string => 'Unter „Verbindung“ ein Profil erstellen';

export const ProviderProfilesTab__no_default_model = (): string => 'Kein Standardmodell';

export const ProviderProfilesTab__no_profiles_saved_yet = (): string => 'Noch keine Profile gespeichert.';

export const ProviderProfilesTab__profile_was_deleted = ({ profileName }: { profileName: string }): string => (
  `Profil „${profileName}“ wurde gelöscht`
);

export const ProviderProfilesTab__provider_profiles = (): string => 'Anbieterprofile';

export const ProviderProfilesTab__rename_profile = (): string => 'Profil umbenennen';

export const ProviderProfilesTab__save_and_switch_provider_configurations = (): string => 'Verschiedene KI-Anbieterkonfigurationen einfach speichern und wechseln.';

export const ProviderProfilesTab__title_model = ({ modelId }: { modelId: string }): string => (
  `Titel: ${modelId}`
);

export const ProviderProfilesTab__undo = (): string => 'Rückgängig';

export const ReasoningSettings__default = (): string => 'Standard';

export const ReasoningSettings__effort_levels_may_be_ignored_by_some_models = (): string => '* Die Aufwandsstufen werden von manchen Modellen möglicherweise ignoriert.';

export const ReasoningSettings__high = (): string => 'Hoch';

export const ReasoningSettings__low = (): string => 'Niedrig';

export const ReasoningSettings__med = (): string => 'Mittel';

export const ReasoningSettings__medium = (): string => 'Mittel';

export const ReasoningSettings__off = (): string => 'Aus';

export const ReasoningSettings__think = (): string => 'Denken';

export const RecentChatsModal__filter = (): string => 'Filtern';

export const RecentChatsModal__filter_recent_chats = (): string => 'Letzte Chats filtern...';

export const RecentChatsModal__navigate = (): string => 'NAVIGIEREN';

export const RecentChatsModal__no_chats_match_filter = (): string => 'Keine Chats entsprechen dem Filter.';

export const RecentChatsModal__no_recent_chats = (): string => 'Keine letzten Chats.';

export const RecentChatsModal__off = (): string => 'aus';

export const RecentChatsModal__on = (): string => 'ein';

export const RecentChatsModal__peek = (): string => 'Kurzansicht';

export const RecentChatsModal__preview = (): string => 'VORSCHAU';

export const RecentChatsModal__select = (): string => 'AUSWÄHLEN';

export const RecipeExportModal__aa = (): string => 'Aa';

export const RecipeExportModal__add_rule = (): string => 'Regel hinzufügen';

export const RecipeExportModal__append = (): string => 'Anhängen';

export const RecipeExportModal__clear = (): string => 'Leeren';

export const RecipeExportModal__copied_to_clipboard = (): string => 'In die Zwischenablage kopiert!';

export const RecipeExportModal__copy_recipe_json = (): string => 'Rezept-JSON kopieren';

export const RecipeExportModal__description = (): string => 'Beschreibung';

export const RecipeExportModal__include_custom_instructions_in_the_recipe = (): string => 'Benutzerdefinierte Anweisungen in das Rezept aufnehmen...';

export const RecipeExportModal__invalid_regular_expression = (): string => 'Ungültiger regulärer Ausdruck';

export const RecipeExportModal__live_recipe_preview = (): string => 'Live-Rezeptvorschau';

export const RecipeExportModal__model_matching_rules_regex = (): string => 'Regeln für Modellabgleich (Regex)';

export const RecipeExportModal__no_matching_rules_recipe_will_use_the_default_model = (): string => 'Keine Abgleichregeln. Das Rezept verwendet das Standardmodell.';

export const RecipeExportModal__override = (): string => 'Überschreiben';

export const RecipeExportModal__parent_prompt_cleared = (): string => 'Übergeordneter Prompt geleert';

export const RecipeExportModal__recipe_editor = (): string => 'Rezepteditor';

export const RecipeExportModal__recipe_name = (): string => 'Rezeptname';

export const RecipeExportModal__recipe_system_prompt = (): string => 'System-Prompt des Rezepts';

export const RecipeExportModal__regex = (): string => 'Regex';

export const RecipeExportModal__temperature_top_p_and_other_lm_parameters_are_automatically_included_from_your_current_group_overrides = (): string => 'Temperatur, Top-P und andere LM-Parameter werden automatisch aus den Überschreibungen der aktuellen Gruppe übernommen.';

export const RecipeExportModal__this_recipe_will_explicitly_clear_any_inherited_system_instructions = (): string => 'Dieses Rezept löscht ausdrücklich alle geerbten Systemanweisungen.';

export const RecipeExportModal__toggle_case_sensitivity = (): string => 'Groß-/Kleinschreibung umschalten';

export const RecipeExportModal__what_makes_this_recipe_special = (): string => 'Was macht dieses Rezept besonders?';

export const RecipeImportTab__chat_group_name = (): string => 'Name der Chatgruppe';

export const RecipeImportTab__detected_recipes = ({ recipeCount }: { recipeCount: number }): string => (
  `Erkannte Rezepte (${recipeCount})`
);

export const RecipeImportTab__import_chat_group_recipes = (): string => 'Importiere vordefinierte Chatgruppen-Einstellungen (Prompts, Parameter und Modellregeln) aus JSON.';

export const RecipeImportTab__import_selected = (): string => 'Auswahl importieren';

export const RecipeImportTab__model_selection = (): string => 'Modellauswahl';
