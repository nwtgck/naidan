export const imageComposition__input_structure_help = (): string => "Verwende pro YAML-Dokument (mit --- trennen) oder JSONL-Zeile ein flaches Objekt. prompt ist erforderlich. Nicht angegebene Felder verwenden die gemeinsamen Einstellungen. Keine umschließenden defaults-, jobs- oder overrides-Strukturen hinzufügen.";

export const imageComposition__input_values_help = (): string => "Für seed eine Zeichenfolge in Anführungszeichen für einen festen Wert oder null für Zufall verwenden. steps, guidance und vaeTileSize akzeptieren auch auto.";

export const imageComposition__multiple = (): string => "Mehrere Prompts";

export const imageComposition__operation = (): string => "Generierungsvorgang";

export const imageComposition__overrides = (): string => "Individuelle Einstellungen";

export const imageComposition__parse = (): string => "Eingefügte Anfragen prüfen";

export const imageComposition__paste = (): string => "YAML / JSONL einfügen";

export const imageComposition__paste_help = (): string => "Text direkt einfügen. Das Format wird automatisch erkannt. Jedes Objekt benötigt prompt.";

export const imageComposition__pending_metadata = (): string => "Generierungsvorgang wartet auf Speicherung";

export const imageComposition__random = (): string => "Zufälliger Seed";

export const imageComposition__recover = (): string => "Unvollständige Anfragen als unterbrochen markieren";

export const imageComposition__recover_notice = (): string => "Unfertige Anfragen nur markieren, wenn kein Tab den Vorgang oder ungespeicherte Ergebnisse besitzt. Es werden keine Bilder erzeugt oder gelöscht.";

export const imageComposition__reload = (): string => "Gespeicherten Editor neu laden";

export const imageComposition__reload_notice = (): string => "Nicht gespeicherte Änderungen in diesem Editor verwerfen und die gespeicherte Version laden? Generierte Bilder bleiben unverändert.";

export const imageComposition__remove = (): string => "Anfrage entfernen";

export const imageComposition__replace = (): string => "Liste ersetzen";

export const imageComposition__replace_notice = (): string => "Alle Anfragen im Editor ersetzen? Gespeicherte Ergebnisse bleiben unverändert.";

export const imageComposition__save_only = (): string => "Nur Speicherung wiederholen. Keine erneute Inferenz; nicht gestartete Anfragen werden als unterbrochen markiert.";

export const imageComposition__shared_negative_prompt = (): string => "Gemeinsamer negativer Prompt";

export const imageComposition__single = (): string => "Ein Prompt";

export const imageComposition__slot_help = (): string => "Modelle mit den vorhandenen Steuerelementen wählen und jedem benannten Platz zuweisen. Ohne Angabe gilt die gemeinsame Konfiguration.";

export const imageComposition__summary = ({ requests, images }: { requests: number, images: number }): string => `${requests} Anfragen · ${images} Bilder`;

export const imageComposition__unassigned = (): string => "Zuweisung erforderlich";

export const imageComposition__unsupported = (): string => "Mehrere Anfragen benötigen dauerhaften Bildspeicher und einen Anbieter mit Vorbereitung.";

export const imageComposition__up = (): string => "Nach oben";

export const imageGeneration__action_applied = (): string => "Applied to the draft. Close this viewer to continue editing.";

export const imageGeneration__active_images = (): string => "Images";

export const imageGeneration__actual_seed = (): string => "Actual seed";

export const imageGeneration__add_tag = (): string => "Add tag";

export const imageGeneration__after = (): string => "After";

export const imageGeneration__all_images = (): string => "All images";

export const imageGeneration__all_tags = (): string => "All tags";

export const imageGeneration__apply_tag = (): string => "Toggle tag on this image";

export const imageGeneration__apply_this_setting = (): string => 'Apply only this setting';

export const imageGeneration__apply_to_next_run = (): string => 'Applies to the next generation';

export const imageGeneration__archive = (): string => "Archive";

export const imageGeneration__archive_help = (): string => "Archived images keep their files and tags. Switch to Archived to review or restore them.";

export const imageGeneration__archive_run = (): string => "Archive this run";

export const imageGeneration__archived_images = (): string => "Archived";

export const imageGeneration__assistant = (): string => "Chat";

export const imageGeneration__assistant_help = (): string => "Use an existing chat to translate or improve your prompt. Reading Workspace context and editing the prompt use tools and permissions. This does not generate images.";

export const imageGeneration__assistant_privacy = (): string => "Context is sent to the connected chat model. The conversation is also available in the regular chat view.";

export const imageGeneration__attach_chat = (): string => "Connect an existing chat";

export const imageGeneration__back_to_chats = (): string => "Back to chats";

export const imageGeneration__batch_failed = ({ succeeded, failed }: { succeeded: number; failed: number }): string => `${succeeded} completed; ${failed} failed. Completed changes were kept. Reload before retrying.`;

export const imageGeneration__before = (): string => "Before";

export const imageGeneration__cancelled = (): string => "Cancelled";

export const imageGeneration__capture_for_assistant = (): string => "Create a session to connect the prompt assistant.";

export const imageGeneration__change_chat = (): string => "Choose another chat";

export const imageGeneration__chat_help = (): string => "About chat assistance";

export const imageGeneration__choose_chat_help = (): string => "Choose an existing chat to talk here. You can change the attached chat at any time.";

export const imageGeneration__clear_selection = (): string => "Clear selection";

export const imageGeneration__close_chat = (): string => "Close chat";

export const imageGeneration__close_details = (): string => "Close details";

export const imageGeneration__compare = (): string => "Compare";

export const imageGeneration__compare_equal = (): string => "Include identical settings";

export const imageGeneration__compare_help = (): string => "Select two images from the gallery. Their saved settings, not the current draft, are compared.";

export const imageGeneration__compare_notice = (): string => "Compare saved settings only. Identical settings do not guarantee identical pixels across runtime versions, devices or changed model files.";

export const imageGeneration__completed = (): string => "Completed";

export const imageGeneration__copied = (): string => "Copied";

export const imageGeneration__copy_failed = (): string => "Could not copy. Select the text and copy it manually.";

export const imageGeneration__copy_negative_prompt = (): string => "Copy negative prompt";

export const imageGeneration__copy_prompt = (): string => "Copy prompt";

export const imageGeneration__copy_settings = (): string => "Copy settings";

export const imageGeneration__count_help = (): string => "Use the same settings with different seeds, one image at a time.";

export const imageGeneration__create_and_connect_chat = (): string => "New chat and connect";

export const imageGeneration__create_chat_in_group = ({ name }: { name: string }): string => `Create a chat in ${name}`;

export const imageGeneration__current_value = (): string => 'Current value';

export const imageGeneration__delete_images = (): string => "Delete images permanently";

export const imageGeneration__delete_images_notice = ({ count }: { count: number }): string => `Permanently delete ${count} images and their saved previews? This also deletes their BinaryObjects. Chats and other generations referencing the same files will no longer be able to display or reuse them. Initial/reference input files and models are not recursively deleted. This cannot be undone. Use Archive to keep the images.`;

export const imageGeneration__delete_session = (): string => "Delete session";

export const imageGeneration__delete_session_notice = ({ title }: { title: string }): string => `Delete the generation history, draft and image annotations in “${title}”? Image files and the connected chat will remain. This cannot be undone. Export anything you need first.`;

export const imageGeneration__detach = (): string => "Disconnect chat";

export const imageGeneration__dock_chat = (): string => "Dock on the right";

export const imageGeneration__draft_dirty = (): string => "Draft has unsaved changes";

export const imageGeneration__draft_failed = (): string => "Draft could not be saved";

export const imageGeneration__draft_saved = (): string => "Draft saved";

export const imageGeneration__draft_saving = (): string => "Saving draft…";

export const imageGeneration__editor = (): string => "Generation settings";

export const imageGeneration__empty_gallery = (): string => "Generated images will appear here. Change your prompt or model freely within this session.";

export const imageGeneration__execution = (): string => "Execution, previews and temporary results";

export const imageGeneration__export_cancelled = (): string => "Export cancelled.";

export const imageGeneration__export_notice = (): string => "Includes prompts, local model paths and input/output images. Model weights are not included.";

export const imageGeneration__export_session = (): string => "Export session";

export const imageGeneration__exporting = (): string => "Exporting…";

export const imageGeneration__failed = (): string => "Failed";

export const imageGeneration__favorite = (): string => "Favorite";

export const imageGeneration__finish_session_work_before_deleting = (): string => "Finish or cancel this session’s generation and resolve pending saves before deleting it.";

export const imageGeneration__float_chat = (): string => "Show as overlay";

export const imageGeneration__gallery = (): string => "Gallery";

export const imageGeneration__generation_session = (): string => "Generating in session";

export const imageGeneration__images = (): string => "Images per run";

export const imageGeneration__initial_image = (): string => "Use as initial image";

export const imageGeneration__inspect = (): string => "Image details";

export const imageGeneration__interrupted = (): string => "Interrupted";

export const imageGeneration__interrupted_help = (): string => "An unfinished run may belong to another open tab, or to an interrupted generation. Already saved images remain available.";

export const imageGeneration__leave_warning = (): string => "Generation or unsaved data remains. Leaving may stop generation and discard unsaved images or edits. Leave anyway?";

export const imageGeneration__lineage = (): string => "Sources";

export const imageGeneration__load_more = (): string => "Load more";

export const imageGeneration__loading = (): string => "Loading…";

export const imageGeneration__manage_tags = (): string => "Manage tags";

export const imageGeneration__model_parameter_inspection_failed = (): string => 'Das Modell konnte nicht geprüft werden. Automatische Einstellungen konnten daher nicht ermittelt werden. Prüfe das Modell erneut oder gib Zahlenwerte ein.';

export const imageGeneration__more_execution = (): string => "View previews, temporary results and diagnostics";

export const imageGeneration__name = (): string => "Image Generation";

export const imageGeneration__new_session = (): string => "New session";

export const imageGeneration__new_tag = (): string => "New tag";

export const imageGeneration__newest_first = (): string => "Newest first";

export const imageGeneration__next_image = (): string => "Next image";

export const imageGeneration__next_unavailable = (): string => "Load more images to continue reviewing.";

export const imageGeneration__no_chat = (): string => "Not connected";

export const imageGeneration__no_chat_choices = (): string => "No matching chats or groups. Create a chat here or change the search.";

export const imageGeneration__no_sessions = (): string => "Start generating to create your first session.";

export const imageGeneration__notice_body = (): string => "Save important images, prompts and settings outside Naidan. Experimental data formats may change without migration.";

export const imageGeneration__notice_dismiss = (): string => "Understood; do not show again";

export const imageGeneration__notice_title = (): string => "Image generation is experimental";

export const imageGeneration__open_assistant_chat = (): string => "Connect a chat";

export const imageGeneration__open_chat = (): string => "Open regular chat";

export const imageGeneration__other_session_running = (): string => 'Generating in another session';

export const imageGeneration__parameters = (): string => "Saved parameters";

export const imageGeneration__pending_deletions = (): string => "Some images are pending permanent deletion. Retry to finish removing their files.";

export const imageGeneration__pending_save = (): string => "Saving failed. Completed images are still held here. Do not close this page before retrying or downloading them.";

export const imageGeneration__preview_empty = (): string => "The next generation appears here. Completed images collect in the gallery below.";

export const imageGeneration__previous_image = (): string => "Previous image";

export const imageGeneration__progress_only = (): string => 'Progress only';

export const imageGeneration__prompt_edit = (): string => "Edit Image Generation prompt";

export const imageGeneration__queued = (): string => "Queued";

export const imageGeneration__recommended_value = (): string => 'Recommended';

export const imageGeneration__reference_image = (): string => "Use as reference image";

export const imageGeneration__refresh = (): string => "Refresh";

export const imageGeneration__remove_tag = (): string => "Remove tag";

export const imageGeneration__rename = (): string => "Rename";

export const imageGeneration__rename_session = (): string => "Rename session";

export const imageGeneration__rename_tag = (): string => "Rename tag";

export const imageGeneration__restore = (): string => "Restore";

export const imageGeneration__restore_run = (): string => "Restore this run";

export const imageGeneration__retry_deletions = (): string => "Retry deletion";

export const imageGeneration__reuse_prompt = (): string => "Reuse prompt only";

export const imageGeneration__reuse_settings = (): string => "Reuse saved settings";

export const imageGeneration__review = (): string => "Review";

export const imageGeneration__run_empty = (): string => "No saved images in this run yet.";

export const imageGeneration__run_status = (): string => "Run status";

export const imageGeneration__running = (): string => "Generating";

export const imageGeneration__runs = (): string => "Runs";

export const imageGeneration__save_retry = (): string => "Retry saving without regenerating";

export const imageGeneration__saving_required = (): string => "Save the draft successfully before exporting.";

export const imageGeneration__search_chats = (): string => "Search chats and groups";

export const imageGeneration__search_images = (): string => "Search prompts or models";

export const imageGeneration__select_compare = (): string => "Select for comparison (up to two)";

export const imageGeneration__select_image = (): string => "Select image";

export const imageGeneration__select_loaded = (): string => "Select loaded images";

export const imageGeneration__selected_images = ({ count }: { count: number }): string => `${count} selected`;

export const imageGeneration__session_deletion_pending = (): string => "Deletion pending — retry";

export const imageGeneration__session_unavailable = (): string => "This image-generation session was deleted or is unavailable. Choose another session or create a new one.";

export const imageGeneration__sessions = (): string => "Sessions";

export const imageGeneration__show_connected_chat = (): string => "Open chat";

export const imageGeneration__storage_required = (): string => "Sessions require browser storage (OPFS). Temporary generation is still available.";

export const imageGeneration__suggested_value = (): string => 'Starting value';

export const imageGeneration__tag_rules = (): string => "Tags are shared across sessions. Renaming updates all uses. Unicode names are supported; @ is reserved.";

export const imageGeneration__tags = (): string => "Tags";

export const imageGeneration__translation_add_header = (): string => "Add header";

export const imageGeneration__translation_cancelled = (): string => "Translation canceled.";

export const imageGeneration__translation_choose_model = (): string => "Choose a model in the translation settings below or in global settings.";

export const imageGeneration__translation_close = (): string => "Close translation";

export const imageGeneration__translation_copy = (): string => "Copy translation";

export const imageGeneration__translation_default_settings = (): string => "Prompt translation";

export const imageGeneration__translation_defaults_help = (): string => "Default connection for all image-generation sessions";

export const imageGeneration__translation_effective = (): string => "Translation destination";

export const imageGeneration__translation_endpoint = (): string => "Translation endpoint";

export const imageGeneration__translation_header_name = (): string => "Header name";

export const imageGeneration__translation_header_value = (): string => "Header value";

export const imageGeneration__translation_headers = (): string => "Request headers";

export const imageGeneration__translation_inherit = (): string => "Inherit";

export const imageGeneration__translation_language = (): string => "Translate into";

export const imageGeneration__translation_loading_model = (): string => 'Loading the translation model';

export const imageGeneration__translation_model = (): string => "Translation model (blank to inherit)";

export const imageGeneration__translation_partial = (): string => 'Translation in progress / incomplete';

export const imageGeneration__translation_previous_source = (): string => 'Translation of an earlier prompt';

export const imageGeneration__translation_priority = (): string => "Translation inherits each setting from this session, then Image Generation settings, then global settings. Blank fields inherit. Changing these settings never changes ordinary chats.";

export const imageGeneration__translation_processing_input = (): string => 'Processing the prompt';

export const imageGeneration__translation_profile = (): string => "Copy from a connection profile";

export const imageGeneration__translation_read_only = (): string => "View a translation without replacing the original prompt. Only this text is sent to the selected endpoint when you translate. No chat or translation history is saved.";

export const imageGeneration__translation_remove_header = (): string => "Remove header";

export const imageGeneration__translation_reset = (): string => "Inherit all fields";

export const imageGeneration__translation_result = (): string => "Translation";

export const imageGeneration__translation_running = (): string => "Translating…";

export const imageGeneration__translation_save_settings = (): string => "Save translation settings";

export const imageGeneration__translation_session_settings = (): string => "Translation settings for this session";

export const imageGeneration__translation_settings_not_saved = (): string => "Could not save translation settings. Retry before translating.";

export const imageGeneration__translation_source_text = (): string => "Original text";

export const imageGeneration__translation_start = (): string => "Translate";

export const imageGeneration__translation_waiting = (): string => 'Waiting for the engine';

export const imageGeneration__unfavorite = (): string => "Remove from favorites";

export const imageGeneration__vae_tile_inspection_failed = (): string => "Das Modell konnte nicht geprüft werden. Die automatische Kachelgröße kann daher nicht bestimmt werden. Prüfe das Modell erneut oder gib eine feste Kachelgröße ein.";

export const imageGeneration__view_translation = (): string => "View translation";

export const imageGeneration__viewing_other = (): string => "Browsing another session. Editing resumes after the current run finishes. Outputs remain in the session where generation began.";

export const imageGeneration__visual_progress = (): string => 'Visual progress';

export const launcher__all = (): string => "Alle";

export const launcher__audio_drama = (): string => "Hörspiel";

export const launcher__audio_generation = (): string => "Audiogenerierung";

export const launcher__audio_transcription = (): string => "Audiotranskription";
