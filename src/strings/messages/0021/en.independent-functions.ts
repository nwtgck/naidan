export const naidanRpc__responder = (): string => "Wait for the connection";

export const naidanRpc__rpc_connections_stopped = (): string => "RPC connections have stopped.";

export const naidanRpc__save_connection = (): string => "Save connection settings without connecting";

export const naidanRpc__saved = (): string => "Trust and connection settings saved";

export const naidanRpc__saving = (): string => "Saving…";

export const naidanRpc__server = (): string => "Piping Server origin";

export const naidanRpc__start = (): string => "Start pairing";

export const naidanRpc__stop_not_confirmed_check_managing_tab = (): string => "Stopping could not be confirmed. Check the tab managing the connections.";

export const naidanRpc__stopping = (): string => "Stopping; waiting for active work to end";

export const naidanRpc__summary = (): string => "Connect to another Naidan and choose what to provide. Communication content is encrypted between the Naidan instances.";

export const naidanRpc__temporary = (): string => "This connection only";

export const naidanRpc__title = (): string => "Naidan RPC";

export const naidanRpc__transport = (): string => "Transport";

export const naidanRpc__use_help = (): string => "Choose this connection in Chat settings or as the image generation compute target. Remote availability is decided by the peer.";

export const naidanRpc__waiting_for_capacity = (): string => "Waiting for an available connection to this server";

export const stableDiffusionCppBrowser__add_models = (): string => "Add models";

export const stableDiffusionCppBrowser__advanced_parameters = (): string => "Advanced parameters";

export const stableDiffusionCppBrowser__advanced_parameters_help = (): string => "auto uses the loaded model’s defaults. Seed -1 requests a random seed. Qwen Image 2.1 can use substantial prefix-cache memory; model arguments can disable it with qwen_image_2_1_prefix_cache=false.";

export const stableDiffusionCppBrowser__apply_recommended_settings = (): string => "Apply recommended settings";

export const stableDiffusionCppBrowser__artifact_not_installed = (): string => "Image runtime artifacts are not installed in this Naidan build. See the feature README for the bicore artifact installation step.";

export const stableDiffusionCppBrowser__bf16_retention_requires_an_updated_image_engine = (): string => "Update the image generation engine to retain weights in BF16.";

export const stableDiffusionCppBrowser__bf16_weight_conversion = (): string => "BF16 weight conversion";

export const stableDiffusionCppBrowser__bf16_weight_conversion_help = (): string => "F32 preserves BF16 values and doubles their weight memory. F16 uses the same weight memory but can lose precision and numeric range. Existing quantization is unchanged.";

export const stableDiffusionCppBrowser__bf16_weight_storage = (): string => "BF16 weight storage";

export const stableDiffusionCppBrowser__bf16_weight_storage_help = (): string => "F32 preserves BF16 values and doubles weight memory. F16 uses less memory but can lose precision and numeric range. BF16 retains supported matrix and embedding weights; normalization weights and biases may still use F32. Existing quantization is unchanged.";

export const stableDiffusionCppBrowser__cancel = (): string => "Cancel";

export const stableDiffusionCppBrowser__cancel_wait_help = (): string => "Wait for the current native operation to return so the model can stay loaded. Force stop releases it immediately.";

export const stableDiffusionCppBrowser__cancelled = (): string => "Generation cancelled.";

export const stableDiffusionCppBrowser__catalog_download = (): string => "Download file";

export const stableDiffusionCppBrowser__catalog_drop_help = (): string => "Create the three repository folders shown above, preserve every inner path, then drop those three folders into the local library (together or separately). Do not drop their common parent. Select the diffusion model; matching components are found across the imported repositories.";

export const stableDiffusionCppBrowser__catalog_file_notice = (): string => "Only selected files are downloaded. Check each publisher’s terms. Sizes estimate disk storage, not runtime memory.";

export const stableDiffusionCppBrowser__catalog_help = (): string => "Choose the diffusion model, image decoder and text encoder for each recipe. Download and select explicitly fetches only the chosen files into local storage. Opening the catalog or changing options makes no network request. Select from saved files stays offline.";

export const stableDiffusionCppBrowser__catalog_layout = (): string => "Local folder layout";

export const stableDiffusionCppBrowser__catalog_qwen_image = (): string => "Three required files for text-to-image: diffusion model, the dedicated Qwen Image 2.1 VAE, and Qwen3-VL-8B text encoder. Do not substitute the earlier Qwen Image VAE. No mmproj is needed for text-to-image; image editing is not provided here.";

export const stableDiffusionCppBrowser__catalog_source = (): string => "File and license information";

export const stableDiffusionCppBrowser__catalog_title = (): string => "Model catalog";

export const stableDiffusionCppBrowser__catalog_validation = (): string => "These are upstream-based configurations, not certified browser inference results. Actual generation and memory use still depend on the browser and device. File sizes are approximate download sizes, not GPU memory requirements.";

export const stableDiffusionCppBrowser__catalog_z_image = (): string => "Three required files: diffusion model, Z-Image/FLUX.1-compatible VAE, and Qwen3-4B text encoder. Start with 8 steps and guidance 1. The VAE below comes from the Z-Image distribution.";

export const stableDiffusionCppBrowser__check_inputs = (): string => "Check the selected files and parameter ranges.";

export const stableDiffusionCppBrowser__checkpoint = (): string => "Self-contained checkpoint";

export const stableDiffusionCppBrowser__choose_repository_folder = (): string => "Choose folder";

export const stableDiffusionCppBrowser__clear_previews = (): string => "Clear previews";

export const stableDiffusionCppBrowser__clear_results = (): string => "Clear results";

export const stableDiffusionCppBrowser__clip_g_file = (): string => "CLIP-G text encoder";

export const stableDiffusionCppBrowser__clip_l_file = (): string => "CLIP-L text encoder";

export const stableDiffusionCppBrowser__companion_files_help = (): string => "Manual files bypass automatic component selection. Use GGUF or safetensors supported by the backend. For repository shards or index files, import the complete folder above.";

export const stableDiffusionCppBrowser__component_evidence_help = (): string => "Automatic choices use tensor structure, not just filenames. Compatible-shaped fine-tunes may still change results. Projectors for image editing are not used in this text-to-image workspace.";

export const stableDiffusionCppBrowser__component_required = (): string => "Required";

export const stableDiffusionCppBrowser__components_detected = (): string => "Model components";

export const stableDiffusionCppBrowser__conditioning_cache = (): string => "Conditioning cache entries";

export const stableDiffusionCppBrowser__copy_logs = (): string => "Copy logs";

export const stableDiffusionCppBrowser__debug_help = (): string => "Enable beside Generate before starting to record per-run/step wall time, transfer bytes and existing GPU waits. These waits are not GPU execution timestamps. Repeated waits can overlap; use the union, not just their sum. Saved logs are bounded and stay local; prompts and token dumps are suppressed, but review filenames and technical details before sharing.";

export const stableDiffusionCppBrowser__debug_mode = (): string => "Debug mode (verbose logs)";

export const stableDiffusionCppBrowser__decoding_image = (): string => 'Decoding image…';

export const stableDiffusionCppBrowser__diagnostics = (): string => "Diagnostics";

export const stableDiffusionCppBrowser__diffusion_file = (): string => "Diffusion model file";

export const stableDiffusionCppBrowser__distilled_guidance = (): string => "Distilled guidance";

export const stableDiffusionCppBrowser__download_and_select = (): string => "Download and select";

export const stableDiffusionCppBrowser__download_cancelled = (): string => "Download cancelled. Completed files are kept; retry restarts the unfinished file.";

export const stableDiffusionCppBrowser__download_complete = (): string => "Downloaded";

export const stableDiffusionCppBrowser__download_failed = (): string => "Download failed. See the library error below; existing files were not overwritten.";

export const stableDiffusionCppBrowser__download_png = (): string => "Download PNG";

export const stableDiffusionCppBrowser__downloaded_but_incomplete = (): string => "Files saved, but required model components could not be identified. See the inspection details.";

export const stableDiffusionCppBrowser__downloading_selected = (): string => "Downloading…";

export const stableDiffusionCppBrowser__encoding = (): string => "Encoding image…";

export const stableDiffusionCppBrowser__experimental_local_workspace = (): string => "Generate images locally in your browser.";

export const stableDiffusionCppBrowser__file_count = ({ count }: { count: number }): string => `${count} files`;

export const stableDiffusionCppBrowser__files_available = ({ available, total }: { available: number, total: number }): string => `${available}/${total} available`;

export const stableDiffusionCppBrowser__filter_components = (): string => "Filter files and repositories";

export const stableDiffusionCppBrowser__flash_attention = (): string => "Flash Attention (experimental)";

export const stableDiffusionCppBrowser__force_stop = (): string => "Force stop and release model";

export const stableDiffusionCppBrowser__gallery_budget = (): string => "Oldest images are removed at the chosen count or memory budget: results 256 MiB, previews 64 MiB. Save images you wish to keep.";

export const stableDiffusionCppBrowser__generate = (): string => "Generate";

export const stableDiffusionCppBrowser__generated_images = (): string => "Generated images";

export const stableDiffusionCppBrowser__generation_time = (): string => "Time";

export const stableDiffusionCppBrowser__gpu_budget = (): string => "GPU working-memory target (MiB)";

export const stableDiffusionCppBrowser__gpu_budget_help = (): string => "Leave empty to use device allocation limits without a managed budget. An optional budget covers resident weights and working buffers, not model file size. Too small can prevent generation or increase transfers; a larger value does not guarantee available memory. Explicit Wasm32 budgets must be below 4096 MiB.";

export const stableDiffusionCppBrowser__guidance = (): string => "Guidance scale";

export const stableDiffusionCppBrowser__height = (): string => "Height";

export const stableDiffusionCppBrowser__history_is_temporary = (): string => "Images are temporary on this page. Save those you wish to keep before leaving.";

export const stableDiffusionCppBrowser__hosted_build_required = (): string => "This experiment currently requires the hosted version. Other Naidan features remain available in the standalone version.";

export const stableDiffusionCppBrowser__image_generation_lab = (): string => 'Image generation';

export const stableDiffusionCppBrowser__import_models = (): string => "Import local models";

export const stableDiffusionCppBrowser__import_repository_help = (): string => "Drop a model folder here, or choose one to add it.";

export const stableDiffusionCppBrowser__importing_repository = (): string => "Copying repository to local storage…";

export const stableDiffusionCppBrowser__incompatible_candidate = (): string => "Not selectable";

export const stableDiffusionCppBrowser__incomplete_components = (): string => "Select the required model components.";

export const stableDiffusionCppBrowser__inspection_issues = (): string => "Files needing attention";

export const stableDiffusionCppBrowser__jspi_unavailable = (): string => "This browser does not expose JSPI (JavaScript Promise Integration). Select the Asyncify profile.";

export const stableDiffusionCppBrowser__keep_model_loaded = (): string => "Keep model loaded";

export const stableDiffusionCppBrowser__keep_previews = (): string => "Keep preview history";

export const stableDiffusionCppBrowser__listing_repositories = (): string => "Listing saved model files…";

export const stableDiffusionCppBrowser__lm_file = (): string => "Text encoder (language model)";

export const stableDiffusionCppBrowser__loading_model = (): string => "Loading model…";

export const stableDiffusionCppBrowser__loading_runtime = (): string => "Loading runtime…";

export const stableDiffusionCppBrowser__local_files_only = (): string => "Model acquisition requires an explicit action. Generation reads saved files locally and does not download missing components.";

export const stableDiffusionCppBrowser__local_library = (): string => "Local model repositories";

export const stableDiffusionCppBrowser__logs_copied = (): string => "Logs copied.";

export const stableDiffusionCppBrowser__logs_copy_failed = (): string => "Clipboard access failed. Use Save logs instead.";

export const stableDiffusionCppBrowser__main_image_model = (): string => "Image model";

export const stableDiffusionCppBrowser__manual_model_files = (): string => "Manual file selection (advanced)";

export const stableDiffusionCppBrowser__memory64_unavailable = (): string => "This browser cannot run 64-bit WebAssembly. Select a Wasm32 profile.";

export const stableDiffusionCppBrowser__memory_and_cancellation = (): string => "Models can remain loaded after a normal stop. Force stop, failure or leaving this page releases the runtime, not the saved model files.";

export const stableDiffusionCppBrowser__model_and_runtime = (): string => "Model and runtime";

export const stableDiffusionCppBrowser__model_arguments = (): string => "Model arguments";

export const stableDiffusionCppBrowser__model_file = (): string => "Checkpoint file";

export const stableDiffusionCppBrowser__model_layout = (): string => "Model layout";

export const stableDiffusionCppBrowser__model_resident = (): string => "Model loaded";

export const stableDiffusionCppBrowser__negative_prompt = (): string => "Negative prompt";

export const stableDiffusionCppBrowser__no_images_yet = (): string => "No images generated yet.";

export const stableDiffusionCppBrowser__preset_policy = (): string => "Uses tensor structure plus variant metadata or a verified download receipt, not filenames. Preview timing, resolution and memory settings are Naidan starting points, not provider guarantees. Applying preserves prompts, seed, preview ON/OFF, runtime profile and memory budget.";

export const stableDiffusionCppBrowser__preset_sources = (): string => "Sources and application defaults";

export const stableDiffusionCppBrowser__preset_unknown = (): string => "No verified preset for this model or variant. Set parameters manually; a filename is not enough to identify training.";

export const stableDiffusionCppBrowser__preview_after_step = (): string => "After step";

export const stableDiffusionCppBrowser__preview_empty = (): string => "A preview will appear at an eligible step.";

export const stableDiffusionCppBrowser__preview_enabled = (): string => "Preview during generation";

export const stableDiffusionCppBrowser__preview_help = (): string => "ON/OFF, interval and maximum edge can change while generating. Small projection previews are enlarged for display, not given more detail or saved pixels. Detailed previews add decoder work; a smaller display does not reduce it.";

export const stableDiffusionCppBrowser__preview_interval = (): string => "Interval in steps (1 = every step)";

export const stableDiffusionCppBrowser__preview_limit = (): string => "Preview history limit";

export const stableDiffusionCppBrowser__preview_max_edge = (): string => "Maximum preview edge";

export const stableDiffusionCppBrowser__preview_mode = (): string => "Preview method";

export const stableDiffusionCppBrowser__preview_mode_locked = (): string => "This runtime fixes the preview decoder at sampling start. Change the mode before the next generation; other preview controls remain live.";

export const stableDiffusionCppBrowser__preview_original = (): string => "Original preview size";

export const stableDiffusionCppBrowser__preview_projection = (): string => "Lightweight projection";

export const stableDiffusionCppBrowser__preview_start_step = (): string => "Preview from step";

export const stableDiffusionCppBrowser__preview_title = (): string => "Generation preview";

export const stableDiffusionCppBrowser__preview_vae = (): string => "Detailed (image decoder)";

export const stableDiffusionCppBrowser__profile = (): string => "Execution profile";

export const stableDiffusionCppBrowser__prompt = (): string => "Prompt";

export const stableDiffusionCppBrowser__qwen_preset_policy = (): string => "Qwen: guidance 6 and Euler come from the upstream example. Twenty steps and the preview threshold are Naidan starting points, not published optimal values.";

export const stableDiffusionCppBrowser__qwen_vae_bounded = (): string => "Limit Qwen VAE tiles to 16 × 16";

export const stableDiffusionCppBrowser__qwen_vae_help = (): string => "For Qwen Image 2.1 with tiling enabled. Keeps the output resolution; avoids the large single-tile decode path. This is a compatibility workaround, not a guarantee against uniform output.";

export const stableDiffusionCppBrowser__recommended_preview_summary = (): string => "Preview defaults:";

export const stableDiffusionCppBrowser__recommended_settings = (): string => "Recommended settings";

export const stableDiffusionCppBrowser__refresh_repositories = (): string => "Refresh local models";

export const stableDiffusionCppBrowser__release_model = (): string => "Release model";

export const stableDiffusionCppBrowser__remove = (): string => "Remove";

export const stableDiffusionCppBrowser__result_limit = (): string => "Result history limit";

export const stableDiffusionCppBrowser__runtime_settings = (): string => "Runtime and advanced settings";

export const stableDiffusionCppBrowser__sampler = (): string => "Sampler";

export const stableDiffusionCppBrowser__sampling = (): string => "Generating image…";

export const stableDiffusionCppBrowser__save_logs = (): string => "Save logs";

export const stableDiffusionCppBrowser__scanning_repositories = (): string => "Inspecting local file headers…";

export const stableDiffusionCppBrowser__scheduler = (): string => "Scheduler";

export const stableDiffusionCppBrowser__seed = (): string => "Seed";

export const stableDiffusionCppBrowser__select_component = (): string => "Select a model file";

export const stableDiffusionCppBrowser__select_saved_recipe = (): string => "Select from saved files";

export const stableDiffusionCppBrowser__selected = (): string => "Selected";

export const stableDiffusionCppBrowser__selected_model = (): string => "Model to use";

export const stableDiffusionCppBrowser__separate_components = (): string => "Separate components (advanced)";

export const stableDiffusionCppBrowser__show_all_weights = (): string => "Show unverified local weights (advanced)";

export const stableDiffusionCppBrowser__show_logs = (): string => "Show captured logs";

export const stableDiffusionCppBrowser__steps = (): string => "Sampling steps";

export const stableDiffusionCppBrowser__stopping_retained = (): string => "Stopping safely…";

export const stableDiffusionCppBrowser__structural_match = (): string => "Structure matches; weights not verified";

export const stableDiffusionCppBrowser__t5_file = (): string => "T5 text encoder";

export const stableDiffusionCppBrowser__uniform_image_warning = (): string => "The returned pixels are uniform. This can be intentional; otherwise review the diagnostic log. No automatic rerun was performed.";

export const stableDiffusionCppBrowser__unverified_candidate = (): string => "Unverified";

export const stableDiffusionCppBrowser__vae_file = (): string => "Image decoder (VAE)";

export const stableDiffusionCppBrowser__vae_tile_size = (): string => "VAE tile size (latent pixels)";

export const stableDiffusionCppBrowser__vae_tiling = (): string => "Tiled VAE decoding";

export const stableDiffusionCppBrowser__validation_limits = (): string => "Start with Stable Diffusion 1.5, one 256–512 pixel image. This integration is experimental; selectable dimensions and model files do not guarantee successful GPU inference.";

export const stableDiffusionCppBrowser__webgpu_required = (): string => "WebGPU, secure context, gzip decompression and canvas support are required.";

export const stableDiffusionCppBrowser__weight_residency = (): string => 'Weight residency';

export const stableDiffusionCppBrowser__weight_residency_auto = (): string => 'Auto (recommended)';

export const stableDiffusionCppBrowser__weight_residency_cpu = (): string => 'CPU-backed weights';

export const stableDiffusionCppBrowser__weight_residency_disk = (): string => 'Disk-backed weights';

export const stableDiffusionCppBrowser__weight_residency_help = (): string => "Auto loads supported weights onto the GPU before generation and keeps them there for the operation. CPU, hybrid and disk remain manual alternatives. Unsupported native operations may still use the CPU.";

export const stableDiffusionCppBrowser__weight_residency_hybrid = (): string => 'Hybrid (text/VAE in CPU, diffusion from disk)';

export const stableDiffusionCppBrowser__width = (): string => "Width";

export const toolCall__arguments = (): string => 'Arguments';

export const toolCall__code = (): string => 'Code:';

export const toolCall__disable_wrap = (): string => 'Disable wrap';

export const toolCall__enable_wrap = (): string => 'Enable wrap';

export const toolCall__error = (): string => 'Error';

export const toolCall__executing = (): string => 'Executing...';

export const toolCall__hide_tool_executions = (): string => 'Hide Tool Executions';

export const toolCall__live_output = (): string => 'Live Output';

export const toolCall__loading_large_result = (): string => 'Loading large result...';

export const toolCall__raw_json = (): string => 'Raw JSON';

export const toolCall__result = (): string => 'Result';

export const toolCall__show_tools_count = ({ count }: { count: number }): string => `Show Tools (${count})`;

export const toolCall__tool_executions = (): string => 'Tool Executions';

export const translation__add_term = (): string => "Add term";

export const translation__automatic_translation = (): string => 'Automatic translation';

export const translation__automatic_translation_settings = (): string => 'Automatic translation settings';

export const translation__back_to_chats = (): string => "Back to chats";

export const translation__back_to_translation = (): string => "Back to translation";

export const translation__candidate_models = (): string => 'Candidate models';

export const translation__check_again = (): string => "Check again";

export const translation__checking_model = (): string => "Checking model…";

export const translation__choose_model_to_start = (): string => "Choose a translation model to get started.";

export const translation__choose_supported_languages = (): string => "Choose languages supported by this model.";

export const translation__clear = (): string => "Clear";

export const translation__complete_glossary_entries = (): string => "Enter both the source term and its translation for each glossary entry.";

export const translation__copied = (): string => "Copied";

export const translation__copy = (): string => "Copy";

export const translation__copy_failed_select_text = (): string => "Could not copy. Select the translation and copy it manually.";

export const translation__default_style = (): string => "Model default";

export const translation__delay_after_editing_ms = (): string => 'Delay after editing (ms)';
