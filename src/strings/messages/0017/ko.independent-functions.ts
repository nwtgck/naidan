export const imageComposition__input_structure_help = (): string => "YAML 문서마다(---로 구분) 또는 JSONL의 각 줄에 중첩 없는 객체 하나를 작성합니다. prompt는 필수입니다. 생략한 항목은 공통 설정을 사용합니다. defaults, jobs, overrides로 감싸지 마세요.";

export const imageComposition__input_values_help = (): string => "seed의 고정값은 따옴표로 묶은 문자열로, 무작위 값은 null로 지정합니다. steps, guidance, vaeTileSize에는 auto도 사용할 수 있습니다.";

export const imageComposition__multiple = (): string => "여러 프롬프트";

export const imageComposition__operation = (): string => "생성 작업";

export const imageComposition__overrides = (): string => "개별 설정";

export const imageComposition__parse = (): string => "붙여넣은 요청 확인";

export const imageComposition__paste = (): string => "YAML / JSONL 붙여넣기";

export const imageComposition__paste_help = (): string => "텍스트를 바로 붙여넣으세요. 형식은 자동으로 감지됩니다. 각 객체에 prompt가 필요합니다.";

export const imageComposition__pending_metadata = (): string => "생성 작업 저장 대기";

export const imageComposition__random = (): string => "무작위 시드";

export const imageComposition__recover = (): string => "미완료 요청을 중단됨으로 표시";

export const imageComposition__recover_notice = (): string => "작업이나 저장되지 않은 결과를 보유한 탭이 없을 때만 미완료 요청을 중단됨으로 표시합니다. 이미지를 다시 생성하거나 삭제하지 않습니다.";

export const imageComposition__reload = (): string => "저장된 편집 내용 다시 불러오기";

export const imageComposition__reload_notice = (): string => "이 편집 화면의 저장하지 않은 변경 사항을 버리고 저장된 내용을 다시 불러올까요? 생성된 이미지는 변경되지 않습니다.";

export const imageComposition__remove = (): string => "요청 삭제";

export const imageComposition__replace = (): string => "목록 바꾸기";

export const imageComposition__replace_notice = (): string => "편집 중인 모든 요청을 바꾸시겠습니까? 저장된 생성 결과는 변경되지 않습니다.";

export const imageComposition__save_only = (): string => "저장만 다시 시도합니다. 추론은 다시 실행하지 않으며 시작하지 않은 요청은 중단됨으로 표시합니다.";

export const imageComposition__shared_negative_prompt = (): string => "공통 네거티브 프롬프트";

export const imageComposition__single = (): string => "단일 프롬프트";

export const imageComposition__slot_help = (): string => "기존 모델 설정에서 구성을 선택한 뒤 이름이 있는 슬롯에 할당하세요. 슬롯을 지정하지 않으면 공통 모델 구성을 사용합니다.";

export const imageComposition__summary = ({ requests, images }: { requests: number, images: number }): string => `요청 ${requests}개 · 이미지 ${images}장`;

export const imageComposition__unassigned = (): string => "할당 필요";

export const imageComposition__unsupported = (): string => "여러 요청에는 영구 이미지 저장소와 사전 준비를 지원하는 제공자가 필요합니다.";

export const imageComposition__up = (): string => "위로 이동";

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

export const imageGeneration__model_parameter_inspection_failed = (): string => '모델을 확인할 수 없어 자동 설정을 결정하지 못했습니다. 모델을 다시 확인하거나 숫자로 값을 입력하세요.';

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

export const imageGeneration__vae_tile_inspection_failed = (): string => "모델을 확인하지 못해 자동 타일 크기를 결정할 수 없습니다. 모델을 다시 확인하거나 타일 크기를 숫자로 지정하세요.";

export const imageGeneration__view_translation = (): string => "View translation";

export const imageGeneration__viewing_other = (): string => "Browsing another session. Editing resumes after the current run finishes. Outputs remain in the session where generation began.";

export const imageGeneration__visual_progress = (): string => 'Visual progress';

export const launcher__all = (): string => "전체";

export const launcher__audio_drama = (): string => "오디오 드라마";

export const launcher__audio_generation = (): string => "오디오 생성";

export const launcher__audio_transcription = (): string => "음성 받아쓰기";
