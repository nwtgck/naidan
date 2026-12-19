export const RecipeImportTab__paste_recipe_json_concatenated_json_objects_supported = (): string => 'Paste Recipe JSON (Concatenated JSON objects supported)';

export const RecipeImportTab__recipes = (): string => 'Recipes';

export const RecipeImportTab__system_prompt = ({ behavior }: { behavior: string }): string => (
  `System Prompt (${behavior})`
);

export const RecipeImportTab__use_default_model = (): string => 'Use Default Model';

export const RelativeTime__days_ago = ({ days }: { days: number }): string => `${days}d ago`;

export const RelativeTime__hours_ago = ({ hours }: { hours: number }): string => `${hours}h ago`;

export const RelativeTime__just_now = (): string => 'just now';

export const RelativeTime__minutes_ago = ({ minutes }: { minutes: number }): string => `${minutes}m ago`;

export const RelativeTime__seconds_ago = ({ seconds }: { seconds: number }): string => `${seconds}s ago`;

export const RpcPeerProvision__available_from_peer = (): string => "Available from peer";

export const RpcPeerProvision__chat_inference = (): string => "Chat inference";

export const RpcPeerProvision__checking_provided_functions = (): string => "Checking provided functions…";

export const RpcPeerProvision__connect_to_check = (): string => "Connect to check the peer’s provided functions";

export const RpcPeerProvision__could_not_check = (): string => "Could not check provided functions. Try refreshing.";

export const RpcPeerProvision__image_generation = (): string => "Image generation";

export const RpcPeerProvision__not_provided = (): string => "Not provided";

export const RpcPeerProvision__partially_provided = (): string => "Partially provided";

export const RpcPeerProvision__provided = (): string => "Provided";

export const ScopedMountSettings__files = (): string => "Files";

export const ScopedMountSettings__folder_operation_failed = (): string => "Folder operation failed";

export const ScopedMountSettings__folder_permissions = ({ path }: { path: string }): string => `Permissions for ${path}`;

export const ScopedMountSettings__folder_unavailable = (): string => "This folder is unavailable";

export const ScopedMountSettings__folders = (): string => "Folders";

export const ScopedMountSettings__inherited_folders = (): string => "Folders from parent settings";

export const ScopedMountSettings__overridden_here = (): string => "Same path is configured here";

export const ScopedMountSettings__read_and_write = (): string => "Read and write";

export const ScopedMountSettings__read_only = (): string => "Read only";

export const ScopedMountSettings__remove = (): string => "Remove";

export const ScopedMountSettings__remove_folder = ({ path }: { path: string }): string => `Remove ${path} from these settings`;

export const ScopedMountSettings__remove_from_this_chat = (): string => "Remove this folder from this chat's own settings. The folder registration and files will be kept. Inherited folder settings will not change.";

export const ScopedMountSettings__remove_from_this_chat_group = (): string => "Remove this folder from this chat group's own settings. The folder registration and files will be kept. Inherited folder settings will not change.";

export const ScopedMountSettings__removing_a_folder_does_not_delete_files = (): string => "Removing a folder here does not delete its files. Parent folders cannot be edited here.";

export const SearchPreview__alt_branch = (): string => 'ALT BRANCH';

export const SearchPreview__conversation_match = (): string => 'Conversation Match';

export const SearchPreview__following_messages = (): string => '... following messages ...';

export const SearchPreview__message_count = ({ count }: { count: number }): string => `${count} messages`;

export const SearchPreview__previous_messages = (): string => '... previous messages ...';

export const SearchPreview__recent_history = (): string => 'Recent History';

export const SearchPreview__select_an_item_to_preview = (): string => 'Select an item to preview';

export const ServerSetupGuide__download_the_installer_from_the_official_website = (): string => 'Download the installer from the official website.';

export const ServerSetupGuide__download_the_latest_binary_or_build_from_source = (): string => 'Download the latest binary from the llama.cpp releases page or build from source.';

export const ServerSetupGuide__external = (): string => 'External';

export const ServerSetupGuide__install_using_homebrew = (): string => 'Install using Homebrew:';

export const ServerSetupGuide__releases = (): string => 'Releases';

export const ServerSetupGuide__run_gemma_3n = (): string => 'Run Gemma 3n:';

export const ServerSetupGuide__run_the_installation_script = (): string => 'Run the installation script:';

export const ServerSetupGuide__start_server = (): string => 'Start Server:';

export const SettingsModal__about = (): string => 'About';

export const SettingsModal__connection = (): string => 'Connection';

export const SettingsModal__developer = (): string => 'Developer';

export const SettingsModal__discard = (): string => 'Discard';

export const SettingsModal__discard_unsaved_changes = (): string => 'Discard Unsaved Changes?';

export const SettingsModal__discard_unsaved_connection_changes = (): string => 'You have unsaved changes in your connection settings. Are you sure you want to discard them?';

export const SettingsModal__failed_to_import_recipes = ({ errorMessage }: { errorMessage: string }): string => (
  `Failed to import recipes: ${errorMessage}`
);

export const SettingsModal__files = (): string => 'Files';

export const SettingsModal__folders = (): string => 'Folders';

export const SettingsModal__keep_editing = (): string => 'Keep Editing';

export const SettingsModal__llama_cpp_browser = (): string => "llama.cpp in the browser";

export const SettingsModal__provider_profiles = (): string => 'Provider Profiles';

export const SettingsModal__recipes = (): string => 'Recipes';

export const SettingsModal__settings = (): string => 'Settings';

export const SettingsModal__storage = (): string => 'Storage';

export const SettingsModal__successfully_imported_recipes_as_chat_groups = ({ recipeCount }: { recipeCount: number }): string => (
  `Successfully imported ${recipeCount} recipes as chat groups`
);

export const SettingsModal__tools = (): string => 'Tools';

export const SettingsModal__transformers_js = (): string => 'Transformers.js';

export const SettingsSourceBadge__chat_group = (): string => "Chat group";

export const SettingsSourceBadge__follows_changes_to_source = ({ source }: { source: string | undefined }): string => `Follows changes to ${source}`;

export const SettingsSourceBadge__global = (): string => "Global";

export const SettingsSourceBadge__same_chat = (): string => "Same chat";

export const SidebarDebugControls__debug_events = (): string => 'Debug Events';

export const SidebarDebugControls__file_explorer = (): string => 'File Explorer';

export const SidebarDebugControls__more_actions = (): string => 'More Actions';

export const SidebarDebugControls__quick_access = (): string => 'Quick Access';

export const SidebarDebugControls__recent_chats = (): string => 'Recent Chats';

export const SidebarDebugControls__wesh_terminal = (): string => 'Wesh Terminal';

export const Sidebar__add_chat = (): string => 'Add Chat';

export const Sidebar__cancel = (): string => 'Cancel';

export const Sidebar__close_sidebar = (): string => 'Close Sidebar';

export const Sidebar__create_chat_group = (): string => 'Create Chat Group';

export const Sidebar__current_group = (): string => 'current group';

export const Sidebar__default_model = (): string => 'Default model';

export const Sidebar__delete_group = (): string => 'Delete Group';

export const Sidebar__delete_group_question = (): string => 'Delete Group?';

export const Sidebar__delete_group_warning = ({ groupName, chatCount }: { groupName: string; chatCount: number }): string => (
  `Are you sure you want to delete "${groupName}"? This will permanently delete all ${chatCount} chats inside it.`
);

export const Sidebar__ephemeral_session = (): string => 'Ephemeral Session';

export const Sidebar__failed_to_save_reasoning = (): string => "Could not save the default reasoning setting. Try again.";

export const Sidebar__find_models = (): string => "Find models";

export const Sidebar__group_name = (): string => 'Group name...';

export const Sidebar__model_selection_is_unavailable_for_this_connection = (): string => 'You cannot change the model for this connection. The reasoning setting is still available.';

export const Sidebar__new_chat_in_group = ({ groupName }: { groupName: string }): string => `New Chat in ${groupName}`;

export const Sidebar__none = (): string => 'None';

export const Sidebar__open_sidebar = (): string => 'Open Sidebar';

export const Sidebar__rename_group = (): string => 'Rename Group';

export const Sidebar__search_cmd_k = (): string => 'Search (Cmd+K)';

export const Sidebar__select_default_model = (): string => 'Select default model';

export const Sidebar__settings = (): string => 'Settings';

export const Sidebar__show_less = (): string => 'Show less';

export const Sidebar__show_more = ({ count }: { count: number }): string => `Show ${count} more`;

export const SpeechControl__pause = (): string => 'Pause';

export const SpeechControl__read_aloud = (): string => 'Read aloud';

export const SpeechControl__restart = (): string => 'Restart';

export const SpeechControl__resume = (): string => 'Resume';

export const SpeechControl__stop = (): string => 'Stop';

export const SpeechLanguageSelector__auto = (): string => 'Auto';

export const SpeechLanguageSelector__auto_detect = (): string => 'Auto Detect';

export const SpeechLanguageSelector__auto_detect_with_language = ({ language }: { language: string }): string => `Auto Detect (${language})`;

export const SpeechLanguageSelector__english = (): string => 'English';

export const SpeechLanguageSelector__language = (): string => 'Language';

export const SpeechLanguageSelector__redetect_language = (): string => 'Redetect language';

export const StandaloneVerificationPage__checks_file_protocol_startup_routing_styles_lazy_chunks_systemjs_and_repeated_worker_creation_without_changing_chats_or_settings = (): string => 'Checks file protocol startup, routing, styles, lazy chunks, SystemJS, and repeated Worker creation without changing chats or settings.';

export const StandaloneVerificationPage__copied_diagnostics_may_contain_local_file_paths_in_browser_provided_error_stacks_or_resource_timing_entries = (): string => 'Copied diagnostics may contain local file paths in browser-provided error stacks or resource timing entries.';

export const StandaloneVerificationPage__copy_json = (): string => 'Copy JSON';

export const StandaloneVerificationPage__failed_to_copy_verification_json = ({ errorMessage }: { errorMessage: string }): string => `Failed to copy standalone verification JSON: ${errorMessage}`;

export const StandaloneVerificationPage__run_standalone_verification = (): string => 'Run standalone verification';

export const StandaloneVerificationPage__running = (): string => 'Running…';

export const StandaloneVerificationPage__standalone_verification = (): string => 'Standalone Verification';

export const StandaloneVerificationPage__standalone_verification_json_copied = (): string => 'Standalone verification JSON copied';

export const StandaloneVerificationPage__these_checks_require_a_standalone_build_opened_through_file = (): string => 'These checks require a standalone build opened through file://.';

export const StandaloneVerificationPage__verification_failed_to_run = ({ errorMessage }: { errorMessage: string }): string => `Standalone verification failed to run: ${errorMessage}`;

export const StandaloneVerificationPage__verification_summary = ({ status, passed, failed }: { status: string; passed: number; failed: number }): string => (
  `${status} — ${passed} passed / ${failed} failed`
);

export const StorageService__an_error_occurred_during_a_storage_operation = (): string => 'An error occurred during a storage operation.';

export const StorageTab__active = (): string => 'Active';

export const StorageTab__active_storage_provider = (): string => 'Active Storage Provider';

export const StorageTab__attachments_will_be_inaccessible = (): string => 'Attachments will be inaccessible';

export const StorageTab__backup_and_restore = (): string => 'Backup & Restore';

export const StorageTab__backup_restore_description = (): string => 'Backup your entire chat history and settings to a ZIP file, or restore from a previous export.';

export const StorageTab__best_effort = (): string => 'Best Effort';

export const StorageTab__browser_declined_persistence = (): string => 'The browser declined the request for persistent storage. This can happen if the site has not been used enough or if the browser settings prevent it.';

export const StorageTab__checking = (): string => 'Checking...';

export const StorageTab__clear_all = (): string => 'Clear All';

export const StorageTab__clear_all_conversation_history = (): string => 'Clear All Conversation History';

export const StorageTab__clear_conversation_history = (): string => 'Clear Conversation History';

export const StorageTab__clear_history = (): string => 'Clear History';

export const StorageTab__clear_history_description = (): string => 'This will permanently delete all your chats and chat groups. Your settings and provider profiles will be preserved.';

export const StorageTab__confirm_storage_switch = (): string => 'Confirm Storage Switch';

export const StorageTab__confirm_switch_to_storage = ({ storageName }: { storageName: string }): string => `Are you sure you want to switch to ${storageName}? This will migrate all your data and the application will reload.`;

export const StorageTab__copy_link = (): string => 'Copy Link';

export const StorageTab__data_cleanup = (): string => 'Data Cleanup';

export const StorageTab__data_durability = (): string => 'Data Durability';

export const StorageTab__delete_all_chats_warning = (): string => 'Are you absolutely sure you want to delete ALL chats and chat groups? This action cannot be undone.';

export const StorageTab__enable = (): string => 'Enable';

export const StorageTab__ephemeral = (): string => 'Ephemeral';

export const StorageTab__ephemeral_description = (): string => 'In-memory storage. All data will be lost on page reload or tab closure. No persistent footprint.';

export const StorageTab__error = (): string => 'Error';

export const StorageTab__exclude_attachments = (): string => 'Exclude Attachments';

export const StorageTab__exclude_chat_history = (): string => 'Exclude Chat History';

export const StorageTab__exclude_chats = (): string => 'Exclude Chats';

export const StorageTab__experimental = (): string => 'Experimental';

export const StorageTab__export_import = (): string => 'Export / Import';

export const StorageTab__export_url_copied = (): string => 'Export URL copied to clipboard!';

export const StorageTab__failed_to_enable_persistence = ({ errorMessage }: { errorMessage: string }): string => `An error occurred while enabling persistent storage: ${errorMessage}`;

export const StorageTab__failed_to_generate_export_url = ({ errorMessage }: { errorMessage: string }): string => `Failed to generate export URL: ${errorMessage}`;

export const StorageTab__failed_to_migrate_data = ({ errorMessage }: { errorMessage: string }): string => `Failed to migrate data. ${errorMessage}`;

export const StorageTab__generating = (): string => 'Generating...';

export const StorageTab__large_storage_link_warning = (): string => 'Note: If storage is too large, the link may fail to copy or open.';

export const StorageTab__local_storage = (): string => 'Local Storage';

export const StorageTab__local_storage_description = (): string => 'Save locally in the standard browser storage. Limited size (5-10MB). Sent images are NOT persisted.';

export const StorageTab__local_storage_loses_attachments = (): string => 'Local Storage does not support permanent file storage, so current attachments will not be accessible after switching. Are you sure you want to continue?';

export const StorageTab__manage_data = (): string => 'Manage Data';

export const StorageTab__migration_failed = (): string => 'Migration Failed';

export const StorageTab__not_supported = (): string => 'Not Supported';

export const StorageTab__opfs_description = (): string => "Save locally in the browser's high-capacity file system. Optimized for large data and attachments.";

export const StorageTab__origin_private_file_system = (): string => 'Origin Private File System (OPFS)';

export const StorageTab__persistence_denied = (): string => 'Persistence Denied';

export const StorageTab__persistent_storage = (): string => 'Persistent Storage';

export const StorageTab__persistent_storage_description = (): string => 'Enable persistent storage to prevent the browser from automatically deleting your chat history and settings during storage pressure.';

export const StorageTab__persistent_storage_not_supported = (): string => 'Persistent storage is not supported by the browser.';

export const StorageTab__protected = (): string => 'Protected';

export const StorageTab__recommended = (): string => 'Recommended';

export const StorageTab__share_url_description = (): string => 'Generate a link containing your entire chat history (Base64 encoded) and copy it to the clipboard.';

export const StorageTab__share_via_url = (): string => 'Share via URL';

export const StorageTab__storage_management = (): string => 'Storage Management';

export const StorageTab__storage_migration_description = (): string => 'Switching storage will migrate all your chats, chat groups, and settings to the new location. This process will start automatically after you confirm the switch.';

export const StorageTab__switch_and_lose_attachments = (): string => 'Switch and Lose Attachments';

export const StorageTab__switch_and_migrate = (): string => 'Switch and Migrate';

export const StorageTab__understand = (): string => 'Understand';

export const StorageTab__unsupported = (): string => 'Unsupported';

export const TemporaryModelFolders__help = (): string => "Shared by text and image generation in this page. Unregistering removes the folder from both lists; original files and copies saved in the browser are kept.";

export const TemporaryModelFolders__title = (): string => "Model folders open in this page";

export const TemporaryModelFolders__unregister = (): string => "Unregister folder";

export const TemporaryModelSaveNotice__available_after_page_reload = (): string => "Saving makes this model available after reloading this page.";

export const TemporaryModelSaveNotice__close_save_notice = (): string => "Close the save notice";

export const TemporaryModelSaveNotice__could_not_save_model = (): string => "Could not finish saving this model.";

export const TemporaryModelSaveNotice__finishing_model_settings = (): string => "Finishing model settings";

export const TemporaryModelSaveNotice__keep_chatting_while_saving = (): string => "You can keep chatting.";

export const TemporaryModelSaveNotice__model_storage = (): string => "Model storage";

export const TemporaryModelSaveNotice__save_in_browser = (): string => "Save in browser";

export const TemporaryModelSaveNotice__save_this_model_in_your_browser = (): string => "Save this model in your browser?";

export const TemporaryModelSaveNotice__saved_in_your_browser = (): string => "Saved in your browser";

export const TemporaryModelSaveNotice__saved_model_available_after_page_reload = (): string => "The saved model is available after reloading this page.";

export const TemporaryModelSaveNotice__saving_in_your_browser = (): string => "Saving in your browser";

export const TemporaryModelSaveNotice__saving_to_browser = (): string => "Saving to browser";

export const TemporaryModelSaveNotice__use_until_page_reload = (): string => "Use until this page reloads";

export const ThemeToggle__dark_mode = (): string => 'Dark Mode';

export const ThemeToggle__light_mode = (): string => 'Light Mode';

export const ThemeToggle__system_mode = (): string => 'System Mode';

export const ToolCallDraftItem__generating_tool_call = (): string => 'Generating tool call…';

export const ToolCallGroupItem__used_tools = ({ toolNames, remainingCount }: { toolNames: readonly string[]; remainingCount: number }): string => {
  const displayedNames = toolNames.join(', ');
  return remainingCount > 0 ? `Used ${displayedNames} and ${remainingCount} more` : `Used ${displayedNames}`;
};

export const ToolConfigHierarchySettings__access_global_knowledge = (): string => 'Access global knowledge';

export const ToolConfigHierarchySettings__calculator = (): string => 'Calculator';
