export const naidanRpc__responder = (): string => "Auf Verbindung warten";

export const naidanRpc__rpc_connections_stopped = (): string => "RPC-Verbindungen wurden gestoppt.";

export const naidanRpc__save_connection = (): string => "Verbindungseinstellungen speichern, ohne zu verbinden";

export const naidanRpc__saved = (): string => "Vertrauen und Verbindungseinstellungen gespeichert";

export const naidanRpc__saving = (): string => "Wird gespeichert…";

export const naidanRpc__server = (): string => "Origin des Piping Servers";

export const naidanRpc__start = (): string => "Kopplung starten";

export const naidanRpc__stop_not_confirmed_check_managing_tab = (): string => "Der Stopp konnte nicht bestätigt werden. Prüfen Sie den Tab, der die Verbindungen verwaltet.";

export const naidanRpc__stopping = (): string => "Wird gestoppt; auf das Ende laufender Vorgänge warten";

export const naidanRpc__summary = (): string => "Verbinde dich mit einem anderen Naidan und wähle, was du bereitstellen möchtest. Die Kommunikationsinhalte werden zwischen den Naidan-Instanzen verschlüsselt.";

export const naidanRpc__temporary = (): string => "Nur diese Verbindung";

export const naidanRpc__title = (): string => "Naidan RPC";

export const naidanRpc__transport = (): string => "Verbindungstyp";

export const naidanRpc__use_help = (): string => "Wähle diese Verbindung in den Chat-Einstellungen oder als Rechenziel für die Bilderzeugung. Das andere Gerät bestimmt, welche Funktionen verfügbar sind.";

export const naidanRpc__waiting_for_capacity = (): string => "Warten auf eine freie Verbindung zu diesem Server";

export const stableDiffusionCppBrowser__add_models = (): string => "Modelle hinzufügen";

export const stableDiffusionCppBrowser__advanced_parameters = (): string => "Erweiterte Parameter";

export const stableDiffusionCppBrowser__advanced_parameters_help = (): string => "auto verwendet die Modellvorgaben. Seed -1 wählt einen Zufallswert. Der Präfix-Cache von Qwen Image 2.1 kann viel Speicher belegen; qwen_image_2_1_prefix_cache=false deaktiviert ihn in den Modellargumenten.";

export const stableDiffusionCppBrowser__apply_recommended_settings = (): string => "Empfohlene Einstellungen anwenden";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__artifact_not_installed = (): string => "Image runtime artifacts are not installed in this Naidan build. See the feature README for the lcore artifact installation step.";

export const stableDiffusionCppBrowser__bf16_retention_requires_an_updated_image_engine = (): string => "Aktualisiere die Bildgenerierungs-Engine, um Gewichte in BF16 beizubehalten.";

export const stableDiffusionCppBrowser__bf16_weight_conversion = (): string => "Konvertierung von BF16-Gewichten";

export const stableDiffusionCppBrowser__bf16_weight_conversion_help = (): string => "F32 erhält BF16-Werte und verdoppelt deren Gewichtsspeicher. F16 benötigt gleich viel Speicher, kann aber Präzision und Wertebereich verlieren. Vorhandene Quantisierung bleibt unverändert.";

export const stableDiffusionCppBrowser__bf16_weight_storage = (): string => "Speicherformat für BF16-Gewichte";

export const stableDiffusionCppBrowser__bf16_weight_storage_help = (): string => "F32 erhält BF16-Werte und verdoppelt den Gewichtsspeicher. F16 benötigt weniger Speicher, kann aber Genauigkeit und Zahlenbereich verringern. BF16 behält unterstützte Matrix- und Einbettungsgewichte bei; Normalisierungsgewichte und Bias können weiterhin F32 verwenden. Vorhandene Quantisierung bleibt unverändert.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__cancel = (): string => "Cancel";

export const stableDiffusionCppBrowser__cancel_wait_help = (): string => "Für ein geladenes Modell wird auf die sichere Rückkehr der nativen Operation gewartet. Sofortiges Beenden gibt es frei.";

export const stableDiffusionCppBrowser__cancelled = (): string => "Generierung abgebrochen.";

export const stableDiffusionCppBrowser__catalog_download = (): string => "Datei herunterladen";

export const stableDiffusionCppBrowser__catalog_drop_help = (): string => "Erstellen Sie die drei Repository-Ordner oben und behalten Sie alle inneren Pfade bei. Ziehen Sie die drei Ordner gemeinsam oder einzeln in die lokale Bibliothek, nicht den übergeordneten Ordner. Wählen Sie das Diffusionsmodell; passende Komponenten werden repositoryübergreifend gesucht.";

export const stableDiffusionCppBrowser__catalog_file_notice = (): string => "Nur ausgewählte Dateien werden geladen. Beachten Sie die Bedingungen der Anbieter. Größen beziehen sich auf Speicherplatz, nicht Arbeitsspeicher.";

export const stableDiffusionCppBrowser__catalog_help = (): string => "Wählen Sie Diffusionsmodell, Bilddecoder und Textencoder. Herunterladen und auswählen lädt nur diese Dateien in den lokalen Speicher. Öffnen und Ändern von Optionen verursacht keine Netzwerkanfragen. Gespeicherte Dateien werden offline ausgewählt.";

export const stableDiffusionCppBrowser__catalog_layout = (): string => "Lokale Ordnerstruktur";

export const stableDiffusionCppBrowser__catalog_qwen_image = (): string => "Für Text-zu-Bild werden drei Dateien benötigt: Diffusionsmodell, der spezielle Qwen Image 2.1 VAE und Qwen3-VL-8B-Textencoder. Verwenden Sie nicht den früheren Qwen Image VAE. Für Text-zu-Bild ist kein mmproj nötig; Bildbearbeitung ist hier nicht verfügbar.";

export const stableDiffusionCppBrowser__catalog_source = (): string => "Datei und Nutzungsbedingungen";

export const stableDiffusionCppBrowser__catalog_title = (): string => "Modellkatalog";

export const stableDiffusionCppBrowser__catalog_validation = (): string => "Dies sind auf dem Upstream basierende Konfigurationen, keine bestätigten Browser-Inferenzergebnisse. Generierung und Speicherbedarf hängen vom Browser und Gerät ab. Die Größen sind ungefähre Downloadgrößen, kein GPU-Speicherbedarf.";

export const stableDiffusionCppBrowser__catalog_z_image = (): string => "Drei benötigte Dateien: Diffusionsmodell, Z-Image/FLUX.1-kompatibler VAE und Qwen3-4B-Textencoder. Beginnen Sie mit 8 Schritten und Guidance 1. Der VAE unten stammt aus der Z-Image-Distribution.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__check_inputs = (): string => "Check the selected files and parameter ranges.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__checkpoint = (): string => "Self-contained checkpoint";

export const stableDiffusionCppBrowser__choose_repository_folder = (): string => "Ordner auswählen";

export const stableDiffusionCppBrowser__clear_previews = (): string => "Vorschauen löschen";

export const stableDiffusionCppBrowser__clear_results = (): string => "Ergebnisse löschen";

export const stableDiffusionCppBrowser__clip_g_file = (): string => "CLIP-G-Textencoder";

export const stableDiffusionCppBrowser__clip_l_file = (): string => "CLIP-L-Textencoder";

export const stableDiffusionCppBrowser__companion_files_help = (): string => "Manuelle Dateien umgehen die automatische Komponentenauswahl. Unterstützte GGUF- oder safetensors-Dateien verwenden. Shards und Indexdateien als vollständigen Ordner importieren.";

export const stableDiffusionCppBrowser__component_evidence_help = (): string => "Automatische Auswahl nutzt Tensorstrukturen. Gleich strukturierte Varianten können andere Ergebnisse liefern. Projektoren zur Bildbearbeitung werden hier nicht verwendet.";

export const stableDiffusionCppBrowser__component_required = (): string => "Erforderlich";

export const stableDiffusionCppBrowser__components_detected = (): string => "Modellkomponenten";

export const stableDiffusionCppBrowser__conditioning_cache = (): string => "Conditioning-Cache-Einträge";

export const stableDiffusionCppBrowser__copy_logs = (): string => "Protokolle kopieren";

export const stableDiffusionCppBrowser__debug_help = (): string => "Vor dem Start neben „Generieren“ aktivieren: erfasst Lauf-/Schrittzeiten, übertragene Bytes und bestehende GPU-Wartevorgänge. Wartezeit ist keine GPU-Ausführungszeit. Überlappende Wartezeiten nicht einfach addieren. Begrenzte Logs bleiben lokal; Prompts und Token-Ausgaben werden unterdrückt. Dateinamen und technische Angaben vor dem Teilen prüfen.";

export const stableDiffusionCppBrowser__debug_mode = (): string => "Debugmodus (ausführliche Protokolle)";

export const stableDiffusionCppBrowser__decoding_image = (): string => 'Bild wird dekodiert…';

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__diagnostics = (): string => "Diagnostics";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__diffusion_file = (): string => "Diffusion model file";

export const stableDiffusionCppBrowser__distilled_guidance = (): string => "Destillierte Guidance";

export const stableDiffusionCppBrowser__download_and_select = (): string => "Herunterladen und auswählen";

export const stableDiffusionCppBrowser__download_cancelled = (): string => "Download abgebrochen. Fertige Dateien bleiben erhalten; unvollständige Dateien werden beim erneuten Versuch neu geladen.";

export const stableDiffusionCppBrowser__download_complete = (): string => "Heruntergeladen";

export const stableDiffusionCppBrowser__download_failed = (): string => "Download fehlgeschlagen. Beachten Sie den Fehler unten; vorhandene Dateien wurden nicht überschrieben.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__download_png = (): string => "Download PNG";

export const stableDiffusionCppBrowser__downloaded_but_incomplete = (): string => "Dateien gespeichert, aber erforderliche Modellkomponenten wurden nicht erkannt. Prüfen Sie die Details.";

export const stableDiffusionCppBrowser__downloading_selected = (): string => "Wird heruntergeladen…";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__encoding = (): string => "Encoding image…";

export const stableDiffusionCppBrowser__experimental_local_workspace = (): string => "Bilder lokal im Browser erzeugen.";

export const stableDiffusionCppBrowser__file_count = ({ count }: { count: number }): string => `${count} Dateien`;

export const stableDiffusionCppBrowser__files_available = ({ available, total }: { available: number, total: number }): string => `${available}/${total} verfügbar`;

export const stableDiffusionCppBrowser__filter_components = (): string => "Dateien und Repositories filtern";

export const stableDiffusionCppBrowser__flash_attention = (): string => "Flash Attention (experimentell)";

export const stableDiffusionCppBrowser__force_stop = (): string => "Sofort beenden und Modell freigeben";

export const stableDiffusionCppBrowser__gallery_budget = (): string => "Die ältesten Bilder werden beim Anzahl- oder Speicherlimit entfernt: Ergebnisse 256 MiB, Vorschauen 64 MiB. Gewünschte Bilder bitte speichern.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__generate = (): string => "Generate";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__generated_images = (): string => "Generated images";

export const stableDiffusionCppBrowser__generation_time = (): string => "Zeit";

export const stableDiffusionCppBrowser__gpu_budget = (): string => "Ziel für GPU-Arbeitsspeicher (MiB)";

export const stableDiffusionCppBrowser__gpu_budget_help = (): string => "Leer lassen, um ohne verwaltetes Budget die Zuweisungsgrenzen des Geräts zu verwenden. Ein optionales Budget umfasst gehaltene Gewichte und Arbeitspuffer, nicht die Modelldateigröße. Ein zu kleiner Wert kann die Generierung verhindern oder Transfers erhöhen; ein größerer Wert garantiert keinen freien Speicher. Explizite Wasm32-Budgets müssen unter 4096 MiB liegen.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__guidance = (): string => "Guidance scale";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__height = (): string => "Height";

export const stableDiffusionCppBrowser__history_is_temporary = (): string => "Bilder bleiben nur vorübergehend auf dieser Seite. Speichern Sie sie vor dem Verlassen.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__hosted_build_required = (): string => "This experiment currently requires the hosted version. Other Naidan features remain available in the standalone version.";

export const stableDiffusionCppBrowser__image_generation_lab = (): string => 'Bildgenerierung';

export const stableDiffusionCppBrowser__import_models = (): string => "Lokale Modelle importieren";

export const stableDiffusionCppBrowser__import_repository_help = (): string => "Modellordner hier ablegen oder zum Hinzufügen auswählen.";

export const stableDiffusionCppBrowser__importing_repository = (): string => "Repository wird lokal kopiert…";

export const stableDiffusionCppBrowser__incompatible_candidate = (): string => "Nicht auswählbar";

export const stableDiffusionCppBrowser__incomplete_components = (): string => "Wählen Sie die erforderlichen Modellkomponenten.";

export const stableDiffusionCppBrowser__inspection_issues = (): string => "Zu prüfende Dateien";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__jspi_unavailable = (): string => "This browser does not expose JSPI (JavaScript Promise Integration). Select the Asyncify profile.";

export const stableDiffusionCppBrowser__keep_model_loaded = (): string => "Modell geladen halten";

export const stableDiffusionCppBrowser__keep_previews = (): string => "Vorschauverlauf behalten";

export const stableDiffusionCppBrowser__listing_repositories = (): string => "Gespeicherte Modelldateien werden aufgelistet…";

export const stableDiffusionCppBrowser__lm_file = (): string => "Textencoder (Sprachmodell)";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__loading_model = (): string => "Loading model…";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__loading_runtime = (): string => "Loading runtime…";

export const stableDiffusionCppBrowser__local_files_only = (): string => "Modelldownloads erfordern eine ausdrückliche Aktion. Die Generierung liest lokale Dateien und lädt fehlende Komponenten nicht nach.";

export const stableDiffusionCppBrowser__local_library = (): string => "Lokale Modell-Repositories";

export const stableDiffusionCppBrowser__logs_copied = (): string => "Protokolle kopiert.";

export const stableDiffusionCppBrowser__logs_copy_failed = (): string => "Zwischenablage nicht verfügbar. Speichern Sie die Protokolle.";

export const stableDiffusionCppBrowser__main_image_model = (): string => "Bildmodell";

export const stableDiffusionCppBrowser__manual_model_files = (): string => "Manuelle Dateiauswahl (erweitert)";

export const stableDiffusionCppBrowser__memory64_unavailable = (): string => "Dieser Browser unterstützt kein 64-Bit-WebAssembly. Wählen Sie ein Wasm32-Profil.";

export const stableDiffusionCppBrowser__memory_and_cancellation = (): string => "Nach normalem Anhalten kann das Modell geladen bleiben. Sofortiges Beenden, Fehler oder Verlassen der Seite gibt die Laufzeit frei, nicht die gespeicherten Dateien.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__model_and_runtime = (): string => "Model and runtime";

export const stableDiffusionCppBrowser__model_arguments = (): string => "Modellargumente";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__model_file = (): string => "Checkpoint file";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__model_layout = (): string => "Model layout";

export const stableDiffusionCppBrowser__model_resident = (): string => "Modell geladen";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__negative_prompt = (): string => "Negative prompt";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__no_images_yet = (): string => "No images generated yet.";

export const stableDiffusionCppBrowser__preset_policy = (): string => "Nutzt Tensorstruktur und Variantenmetadaten oder geprüfte Downloadbelege, keine Dateinamen. Vorschau, Auflösung und Speicher sind Naidan-Vorgaben. Prompts, Seed, Vorschau-Aktivierung, Profil und Budget bleiben erhalten.";

export const stableDiffusionCppBrowser__preset_sources = (): string => "Quellen und Anwendungsvorgaben";

export const stableDiffusionCppBrowser__preset_unknown = (): string => "Kein geprüftes Preset für dieses Modell oder diese Variante. Bitte manuell einstellen; ein Dateiname genügt nicht.";

export const stableDiffusionCppBrowser__preview_after_step = (): string => "Ab Schritt";

export const stableDiffusionCppBrowser__preview_empty = (): string => "Die Vorschau erscheint beim passenden Schritt.";

export const stableDiffusionCppBrowser__preview_enabled = (): string => "Vorschau während der Generierung";

export const stableDiffusionCppBrowser__preview_help = (): string => "Ein/Aus, Intervall und maximale Kantenlänge sind während der Generierung änderbar. Kleine Projektionsvorschauen werden nur für die Anzeige vergrößert, ohne zusätzliche Details oder gespeicherte Pixel. Detaillierte Vorschauen benötigen zusätzliche Decoderarbeit; eine kleinere Anzeige reduziert diese nicht.";

export const stableDiffusionCppBrowser__preview_interval = (): string => "Schrittintervall (1 = jeder Schritt)";

export const stableDiffusionCppBrowser__preview_limit = (): string => "Anzahl gespeicherter Vorschauen";

export const stableDiffusionCppBrowser__preview_max_edge = (): string => "Maximale Vorschaukante";

export const stableDiffusionCppBrowser__preview_mode = (): string => "Vorschaumethode";

export const stableDiffusionCppBrowser__preview_mode_locked = (): string => "Diese Laufzeit legt den Vorschaudecoder beim Samplingstart fest. Modus vor der nächsten Generierung ändern; andere Einstellungen bleiben live.";

export const stableDiffusionCppBrowser__preview_original = (): string => "Originale Vorschaugröße";

export const stableDiffusionCppBrowser__preview_projection = (): string => "Leichte Projektion";

export const stableDiffusionCppBrowser__preview_start_step = (): string => "Vorschau ab Schritt";

export const stableDiffusionCppBrowser__preview_title = (): string => "Generierungsvorschau";

export const stableDiffusionCppBrowser__preview_vae = (): string => "Detailliert (Bilddecoder)";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__profile = (): string => "Execution profile";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__prompt = (): string => "Prompt";

export const stableDiffusionCppBrowser__qwen_preset_policy = (): string => "Qwen: Guidance 6 und Euler stammen aus dem Upstream-Beispiel. 20 Schritte und die Vorschauschwelle sind Naidan-Vorgaben.";

export const stableDiffusionCppBrowser__qwen_vae_bounded = (): string => "Qwen-VAE-Kacheln auf 16 × 16 begrenzen";

export const stableDiffusionCppBrowser__qwen_vae_help = (): string => "Für Qwen Image 2.1 mit aktivierten Kacheln. Behält die Ausgabeauflösung bei und vermeidet große Einzelkacheln. Eine Kompatibilitätsmaßnahme, keine Garantie gegen einfarbige Ergebnisse.";

export const stableDiffusionCppBrowser__recommended_preview_summary = (): string => "Empfohlene Vorschauwerte:";

export const stableDiffusionCppBrowser__recommended_settings = (): string => "Empfohlene Einstellungen";

export const stableDiffusionCppBrowser__refresh_repositories = (): string => "Lokale Modelle aktualisieren";

export const stableDiffusionCppBrowser__release_model = (): string => "Modell freigeben";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__remove = (): string => "Remove";

export const stableDiffusionCppBrowser__result_limit = (): string => "Anzahl gespeicherter Ergebnisse";

export const stableDiffusionCppBrowser__runtime_settings = (): string => "Laufzeit und erweiterte Einstellungen";

export const stableDiffusionCppBrowser__sampler = (): string => "Sampler";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__sampling = (): string => "Generating image…";

export const stableDiffusionCppBrowser__save_logs = (): string => "Protokolle speichern";

export const stableDiffusionCppBrowser__scanning_repositories = (): string => "Lokale Dateiheader werden geprüft…";

export const stableDiffusionCppBrowser__scheduler = (): string => "Scheduler";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__seed = (): string => "Seed";

export const stableDiffusionCppBrowser__select_component = (): string => "Modelldatei auswählen";

export const stableDiffusionCppBrowser__select_saved_recipe = (): string => "Gespeicherte Dateien auswählen";

export const stableDiffusionCppBrowser__selected = (): string => "Ausgewählt";

export const stableDiffusionCppBrowser__selected_model = (): string => "Verwendetes Modell";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__separate_components = (): string => "Separate components (advanced)";

export const stableDiffusionCppBrowser__show_all_weights = (): string => "Ungeprüfte lokale Gewichte anzeigen (erweitert)";

export const stableDiffusionCppBrowser__show_logs = (): string => "Erfasste Protokolle anzeigen";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__steps = (): string => "Sampling steps";

export const stableDiffusionCppBrowser__stopping_retained = (): string => "Wird sicher angehalten…";

export const stableDiffusionCppBrowser__structural_match = (): string => "Struktur passend; Gewichte ungeprüft";

export const stableDiffusionCppBrowser__t5_file = (): string => "T5-Textencoder";

export const stableDiffusionCppBrowser__uniform_image_warning = (): string => "Die ausgegebenen Pixel sind einfarbig. Falls unbeabsichtigt, prüfen Sie das Diagnoseprotokoll. Keine automatische Neugenerierung.";

export const stableDiffusionCppBrowser__unverified_candidate = (): string => "Ungeprüft";

export const stableDiffusionCppBrowser__vae_file = (): string => "Bilddecoder (VAE)";

export const stableDiffusionCppBrowser__vae_tile_size = (): string => "VAE-Kachelgröße (latente Pixel)";

export const stableDiffusionCppBrowser__vae_tiling = (): string => "VAE-Dekodierung in Kacheln";

export const stableDiffusionCppBrowser__validation_limits = (): string => "Beginnen Sie mit Stable Diffusion 1.5 und einem Bild mit 256–512 Pixeln. Die auswählbaren Größen und Modelle garantieren keine erfolgreiche GPU-Inferenz.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__webgpu_required = (): string => "WebGPU, secure context, gzip decompression and canvas support are required.";

export const stableDiffusionCppBrowser__weight_residency = (): string => 'Gewichts-Residenz';

export const stableDiffusionCppBrowser__weight_residency_auto = (): string => 'Automatisch (empfohlen)';

export const stableDiffusionCppBrowser__weight_residency_cpu = (): string => 'CPU-gestützte Gewichte';

export const stableDiffusionCppBrowser__weight_residency_disk = (): string => 'Festplatten-gestützte Gewichte';

export const stableDiffusionCppBrowser__weight_residency_help = (): string => "Automatisch lädt unterstützte Gewichte vor der Generierung auf die GPU und behält sie dort während des Vorgangs. CPU, Hybrid und Datenträger bleiben manuelle Alternativen. Nicht unterstützte native Operationen können weiterhin die CPU verwenden.";

export const stableDiffusionCppBrowser__weight_residency_hybrid = (): string => 'Hybrid (Text/VAE auf CPU, Diffusion von Datenträger)';

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__width = (): string => "Width";

export const toolCall__arguments = (): string => 'Argumente';

export const toolCall__code = (): string => 'Code:';

export const toolCall__disable_wrap = (): string => 'Zeilenumbruch deaktivieren';

export const toolCall__enable_wrap = (): string => 'Zeilenumbruch aktivieren';

export const toolCall__error = (): string => 'Fehler';

export const toolCall__executing = (): string => 'Wird ausgeführt...';

export const toolCall__hide_tool_executions = (): string => 'Tool-Ausführungen ausblenden';

export const toolCall__live_output = (): string => 'Live-Ausgabe';

export const toolCall__loading_large_result = (): string => 'Großes Ergebnis wird geladen...';

export const toolCall__raw_json = (): string => 'Rohes JSON';

export const toolCall__result = (): string => 'Ergebnis';

export const toolCall__show_tools_count = ({ count }: { count: number }): string => `Tools anzeigen (${count})`;

export const toolCall__tool_executions = (): string => 'Tool-Ausführungen';

export const translation__add_term = (): string => "Begriff hinzufügen";

export const translation__automatic_translation = (): string => 'Automatisch übersetzen';

export const translation__automatic_translation_settings = (): string => 'Einstellungen für automatische Übersetzung';

export const translation__back_to_chats = (): string => "Zurück zu den Chats";

export const translation__back_to_translation = (): string => "Zurück zur Übersetzung";

export const translation__candidate_models = (): string => 'Modellvorschläge';

export const translation__check_again = (): string => "Erneut prüfen";

export const translation__checking_model = (): string => "Modell wird geprüft…";

export const translation__choose_model_to_start = (): string => "Wählen Sie zunächst ein Übersetzungsmodell.";

export const translation__choose_supported_languages = (): string => "Wählen Sie vom Modell unterstützte Sprachen.";

export const translation__clear = (): string => "Leeren";

export const translation__complete_glossary_entries = (): string => "Geben Sie für jeden Glossareintrag den Ausgangsbegriff und die Übersetzung ein.";

export const translation__copied = (): string => "Kopiert";

export const translation__copy = (): string => "Kopieren";

export const translation__copy_failed_select_text = (): string => "Kopieren fehlgeschlagen. Markieren und kopieren Sie die Übersetzung manuell.";

export const translation__default_style = (): string => "Modellstandard";

export const translation__delay_after_editing_ms = (): string => 'Wartezeit nach der Eingabe (ms)';
