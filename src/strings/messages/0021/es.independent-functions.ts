export const naidanRpc__responder = (): string => "Esperar la conexión";

export const naidanRpc__rpc_connections_stopped = (): string => "Las conexiones RPC se han detenido.";

export const naidanRpc__save_connection = (): string => "Guardar los ajustes sin conectar";

export const naidanRpc__saved = (): string => "Confianza y ajustes de conexión guardados";

export const naidanRpc__saving = (): string => "Guardando…";

export const naidanRpc__server = (): string => "Origen del servidor Piping";

export const naidanRpc__start = (): string => "Iniciar emparejamiento";

export const naidanRpc__stop_not_confirmed_check_managing_tab = (): string => "No se pudo confirmar la detención. Revisa la pestaña que gestiona las conexiones.";

export const naidanRpc__stopping = (): string => "Deteniendo; esperando a que termine el trabajo en curso";

export const naidanRpc__summary = (): string => "Conecta con otro Naidan y elige qué ofrecer. El contenido de la comunicación se cifra entre las instancias de Naidan.";

export const naidanRpc__temporary = (): string => "Solo esta conexión";

export const naidanRpc__title = (): string => "Naidan RPC";

export const naidanRpc__transport = (): string => "Transporte";

export const naidanRpc__use_help = (): string => "Elige esta conexión en los ajustes de chat o como destino de cálculo para generar imágenes. El otro dispositivo decide qué funciones ofrece.";

export const naidanRpc__waiting_for_capacity = (): string => "Esperando una conexión disponible con este servidor";

export const stableDiffusionCppBrowser__add_models = (): string => "Añadir modelos";

export const stableDiffusionCppBrowser__advanced_parameters = (): string => "Parámetros avanzados";

export const stableDiffusionCppBrowser__advanced_parameters_help = (): string => "auto usa los valores del modelo. La semilla -1 es aleatoria. La caché de prefijos de Qwen Image 2.1 puede ocupar mucha memoria; se desactiva con qwen_image_2_1_prefix_cache=false en los argumentos del modelo.";

export const stableDiffusionCppBrowser__apply_recommended_settings = (): string => "Aplicar ajustes recomendados";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__artifact_not_installed = (): string => "Image runtime artifacts are not installed in this Naidan build. See the feature README for the lcore artifact installation step.";

export const stableDiffusionCppBrowser__bf16_retention_requires_an_updated_image_engine = (): string => "Actualiza el motor de generación de imágenes para conservar los pesos en BF16.";

export const stableDiffusionCppBrowser__bf16_weight_conversion = (): string => "Conversión de pesos BF16";

export const stableDiffusionCppBrowser__bf16_weight_conversion_help = (): string => "F32 conserva los valores BF16 y duplica la memoria de esos pesos. F16 usa la misma memoria, pero puede perder precisión y rango numérico. La cuantización existente no cambia.";

export const stableDiffusionCppBrowser__bf16_weight_storage = (): string => "Almacenamiento de pesos BF16";

export const stableDiffusionCppBrowser__bf16_weight_storage_help = (): string => "F32 conserva los valores BF16 y duplica la memoria de los pesos. F16 usa menos memoria, pero puede perder precisión y rango numérico. BF16 conserva los pesos de matrices e incrustaciones compatibles; los pesos de normalización y los sesgos pueden seguir usando F32. La cuantización existente no cambia.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__cancel = (): string => "Cancel";

export const stableDiffusionCppBrowser__cancel_wait_help = (): string => "Espera a que termine la operación nativa actual para mantener el modelo cargado. La parada forzada lo libera.";

export const stableDiffusionCppBrowser__cancelled = (): string => "Generación cancelada.";

export const stableDiffusionCppBrowser__catalog_download = (): string => "Descargar archivo";

export const stableDiffusionCppBrowser__catalog_drop_help = (): string => "Cree las tres carpetas de repositorio indicadas y conserve las rutas internas. Arrástrelas juntas o por separado a la biblioteca local, no su carpeta superior común. Seleccione el modelo de difusión; se buscarán componentes compatibles en los repositorios importados.";

export const stableDiffusionCppBrowser__catalog_file_notice = (): string => "Solo se descargan los archivos seleccionados. Consulta las condiciones de cada editor. Los tamaños estiman almacenamiento, no memoria de ejecución.";

export const stableDiffusionCppBrowser__catalog_help = (): string => "Elija el modelo de difusión, decodificador y codificador de texto. Descargar y seleccionar obtiene solo esos archivos en el almacenamiento local. Abrir el catálogo o cambiar opciones no usa la red. Los archivos guardados se seleccionan sin conexión.";

export const stableDiffusionCppBrowser__catalog_layout = (): string => "Estructura de carpetas locales";

export const stableDiffusionCppBrowser__catalog_qwen_image = (): string => "Para texto a imagen se necesitan tres archivos: modelo de difusión, VAE específico de Qwen Image 2.1 y codificador Qwen3-VL-8B. No use el VAE de Qwen Image anterior. No se necesita mmproj para texto a imagen; esta pantalla no ofrece edición de imágenes.";

export const stableDiffusionCppBrowser__catalog_source = (): string => "Archivo y condiciones de uso";

export const stableDiffusionCppBrowser__catalog_title = (): string => "Catálogo de modelos";

export const stableDiffusionCppBrowser__catalog_validation = (): string => "Son configuraciones basadas en el proyecto original, no resultados de inferencia verificados en el navegador. La generación y la memoria dependen del navegador y el dispositivo. Los tamaños son descargas aproximadas, no requisitos de memoria de GPU.";

export const stableDiffusionCppBrowser__catalog_z_image = (): string => "Se necesitan tres archivos: modelo de difusión, VAE compatible con Z-Image/FLUX.1 y codificador de texto Qwen3-4B. Comience con 8 pasos y guía 1. El VAE siguiente procede de la distribución Z-Image.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__check_inputs = (): string => "Check the selected files and parameter ranges.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__checkpoint = (): string => "Self-contained checkpoint";

export const stableDiffusionCppBrowser__choose_repository_folder = (): string => "Elegir carpeta";

export const stableDiffusionCppBrowser__clear_previews = (): string => "Borrar vistas previas";

export const stableDiffusionCppBrowser__clear_results = (): string => "Borrar resultados";

export const stableDiffusionCppBrowser__clip_g_file = (): string => "Codificador de texto CLIP-G";

export const stableDiffusionCppBrowser__clip_l_file = (): string => "Codificador de texto CLIP-L";

export const stableDiffusionCppBrowser__companion_files_help = (): string => "Los archivos manuales omiten la selección automática. Usa GGUF o safetensors compatibles. Para fragmentos o índices, importa la carpeta completa arriba.";

export const stableDiffusionCppBrowser__component_evidence_help = (): string => "La selección automática usa estructuras de tensores. Variantes de igual estructura pueden cambiar el resultado. No se usan proyectores de edición en este espacio de texto a imagen.";

export const stableDiffusionCppBrowser__component_required = (): string => "Obligatorio";

export const stableDiffusionCppBrowser__components_detected = (): string => "Componentes del modelo";

export const stableDiffusionCppBrowser__conditioning_cache = (): string => "Entradas de caché de condicionamiento";

export const stableDiffusionCppBrowser__copy_logs = (): string => "Copiar registros";

export const stableDiffusionCppBrowser__debug_help = (): string => "Actívalo junto a Generar antes de empezar para registrar tiempos por generación y paso, bytes transferidos y esperas existentes de GPU. Las esperas no son tiempos de ejecución de GPU y pueden solaparse; no sumarlas sin descontar ese solapamiento. Los registros son limitados y locales; se ocultan textos y volcados de tokens. Revisa nombres de archivo y detalles técnicos antes de compartir.";

export const stableDiffusionCppBrowser__debug_mode = (): string => "Modo de depuración (registros detallados)";

export const stableDiffusionCppBrowser__decoding_image = (): string => 'Decodificando imagen…';

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__diagnostics = (): string => "Diagnostics";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__diffusion_file = (): string => "Diffusion model file";

export const stableDiffusionCppBrowser__distilled_guidance = (): string => "Guía destilada";

export const stableDiffusionCppBrowser__download_and_select = (): string => "Descargar y seleccionar";

export const stableDiffusionCppBrowser__download_cancelled = (): string => "Descarga cancelada. Se conservan los archivos completos; al reintentar se reinicia el archivo pendiente.";

export const stableDiffusionCppBrowser__download_complete = (): string => "Descargado";

export const stableDiffusionCppBrowser__download_failed = (): string => "Error de descarga. Consulte el error de la biblioteca; no se sobrescribieron archivos existentes.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__download_png = (): string => "Download PNG";

export const stableDiffusionCppBrowser__downloaded_but_incomplete = (): string => "Los archivos están guardados, pero no se identificaron los componentes necesarios. Revise los detalles.";

export const stableDiffusionCppBrowser__downloading_selected = (): string => "Descargando…";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__encoding = (): string => "Encoding image…";

export const stableDiffusionCppBrowser__experimental_local_workspace = (): string => "Genera imágenes localmente en tu navegador.";

export const stableDiffusionCppBrowser__file_count = ({ count }: { count: number }): string => `${count} archivos`;

export const stableDiffusionCppBrowser__files_available = ({ available, total }: { available: number, total: number }): string => `${available}/${total} disponibles`;

export const stableDiffusionCppBrowser__filter_components = (): string => "Filtrar archivos y repositorios";

export const stableDiffusionCppBrowser__flash_attention = (): string => "Flash Attention (experimental)";

export const stableDiffusionCppBrowser__force_stop = (): string => "Forzar parada y liberar modelo";

export const stableDiffusionCppBrowser__gallery_budget = (): string => "Se eliminan las imágenes más antiguas al alcanzar el límite o el presupuesto: resultados 256 MiB, vistas previas 64 MiB. Guarde lo que desee conservar.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__generate = (): string => "Generate";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__generated_images = (): string => "Generated images";

export const stableDiffusionCppBrowser__generation_time = (): string => "Tiempo";

export const stableDiffusionCppBrowser__gpu_budget = (): string => "Objetivo de memoria de trabajo de GPU (MiB)";

export const stableDiffusionCppBrowser__gpu_budget_help = (): string => "Déjelo vacío para usar los límites de asignación del dispositivo sin un presupuesto administrado. El presupuesto opcional incluye los pesos residentes y los búferes de trabajo, no el tamaño del archivo del modelo. Un valor demasiado bajo puede impedir la generación o aumentar las transferencias; uno mayor no garantiza memoria disponible. Los presupuestos explícitos de Wasm32 deben ser inferiores a 4096 MiB.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__guidance = (): string => "Guidance scale";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__height = (): string => "Height";

export const stableDiffusionCppBrowser__history_is_temporary = (): string => "Las imágenes son temporales en esta página. Guárdelas antes de salir.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__hosted_build_required = (): string => "This experiment currently requires the hosted version. Other Naidan features remain available in the standalone version.";

export const stableDiffusionCppBrowser__image_generation_lab = (): string => 'Generación de imágenes';

export const stableDiffusionCppBrowser__import_models = (): string => "Importar modelos locales";

export const stableDiffusionCppBrowser__import_repository_help = (): string => "Arrastra una carpeta de modelo aquí o selecciona una para añadirla.";

export const stableDiffusionCppBrowser__importing_repository = (): string => "Copiando repositorio al almacenamiento local…";

export const stableDiffusionCppBrowser__incompatible_candidate = (): string => "No seleccionable";

export const stableDiffusionCppBrowser__incomplete_components = (): string => "Selecciona los componentes de modelo necesarios.";

export const stableDiffusionCppBrowser__inspection_issues = (): string => "Archivos que requieren atención";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__jspi_unavailable = (): string => "This browser does not expose JSPI (JavaScript Promise Integration). Select the Asyncify profile.";

export const stableDiffusionCppBrowser__keep_model_loaded = (): string => "Mantener el modelo cargado";

export const stableDiffusionCppBrowser__keep_previews = (): string => "Guardar historial de vistas previas";

export const stableDiffusionCppBrowser__listing_repositories = (): string => "Enumerando archivos de modelos guardados…";

export const stableDiffusionCppBrowser__lm_file = (): string => "Codificador de texto (modelo de lenguaje)";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__loading_model = (): string => "Loading model…";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__loading_runtime = (): string => "Loading runtime…";

export const stableDiffusionCppBrowser__local_files_only = (): string => "La obtención de modelos requiere una acción explícita. La generación lee archivos locales y no descarga componentes faltantes.";

export const stableDiffusionCppBrowser__local_library = (): string => "Repositorios de modelos locales";

export const stableDiffusionCppBrowser__logs_copied = (): string => "Registros copiados.";

export const stableDiffusionCppBrowser__logs_copy_failed = (): string => "No se pudo copiar. Use Guardar registros.";

export const stableDiffusionCppBrowser__main_image_model = (): string => "Modelo de imagen";

export const stableDiffusionCppBrowser__manual_model_files = (): string => "Selección manual de archivos (avanzado)";

export const stableDiffusionCppBrowser__memory64_unavailable = (): string => "Este navegador no admite WebAssembly de 64 bits. Selecciona un perfil Wasm32.";

export const stableDiffusionCppBrowser__memory_and_cancellation = (): string => "El modelo puede seguir cargado tras una parada normal. La parada forzada, un fallo o salir de la página libera el motor, no los archivos guardados.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__model_and_runtime = (): string => "Model and runtime";

export const stableDiffusionCppBrowser__model_arguments = (): string => "Argumentos del modelo";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__model_file = (): string => "Checkpoint file";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__model_layout = (): string => "Model layout";

export const stableDiffusionCppBrowser__model_resident = (): string => "Modelo cargado";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__negative_prompt = (): string => "Negative prompt";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__no_images_yet = (): string => "No images generated yet.";

export const stableDiffusionCppBrowser__preset_policy = (): string => "Usa estructura y metadatos o un recibo verificado, no nombres. Vista previa, resolución y memoria son valores iniciales de Naidan. Conserva textos, semilla, activación de vista previa, perfil y presupuesto.";

export const stableDiffusionCppBrowser__preset_sources = (): string => "Fuentes y valores de la aplicación";

export const stableDiffusionCppBrowser__preset_unknown = (): string => "No hay un ajuste verificado para este modelo o variante. Configura manualmente; el nombre del archivo no basta.";

export const stableDiffusionCppBrowser__preview_after_step = (): string => "A partir del paso";

export const stableDiffusionCppBrowser__preview_empty = (): string => "La vista previa aparecerá en el paso correspondiente.";

export const stableDiffusionCppBrowser__preview_enabled = (): string => "Previsualizar durante la generación";

export const stableDiffusionCppBrowser__preview_help = (): string => "Puede cambiar la activación, el intervalo y el lado máximo durante la generación. Las proyecciones pequeñas se amplían solo en pantalla, sin añadir detalle ni píxeles a la imagen guardada. Las vistas detalladas requieren decodificación adicional; una pantalla más pequeña no reduce ese trabajo.";

export const stableDiffusionCppBrowser__preview_interval = (): string => "Intervalo de pasos (1 = cada paso)";

export const stableDiffusionCppBrowser__preview_limit = (): string => "Límite del historial de vistas previas";

export const stableDiffusionCppBrowser__preview_max_edge = (): string => "Lado máximo de la vista previa";

export const stableDiffusionCppBrowser__preview_mode = (): string => "Método de vista previa";

export const stableDiffusionCppBrowser__preview_mode_locked = (): string => "Este motor fija el decodificador al iniciar el muestreo. Cambia el modo antes de la siguiente generación; los demás controles siguen activos.";

export const stableDiffusionCppBrowser__preview_original = (): string => "Tamaño original de la vista previa";

export const stableDiffusionCppBrowser__preview_projection = (): string => "Proyección ligera";

export const stableDiffusionCppBrowser__preview_start_step = (): string => "Vista previa desde el paso";

export const stableDiffusionCppBrowser__preview_title = (): string => "Vista previa de generación";

export const stableDiffusionCppBrowser__preview_vae = (): string => "Detallada (decodificador)";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__profile = (): string => "Execution profile";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__prompt = (): string => "Prompt";

export const stableDiffusionCppBrowser__qwen_preset_policy = (): string => "Qwen: guidance 6 y Euler vienen del ejemplo original. Veinte pasos y el umbral de vista previa son valores iniciales de Naidan.";

export const stableDiffusionCppBrowser__qwen_vae_bounded = (): string => "Limitar mosaicos VAE de Qwen a 16 × 16";

export const stableDiffusionCppBrowser__qwen_vae_help = (): string => "Para Qwen Image 2.1 con mosaicos activados. Mantiene la resolución y evita decodificar un único mosaico grande. Es una medida de compatibilidad, no una garantía contra resultados uniformes.";

export const stableDiffusionCppBrowser__recommended_preview_summary = (): string => "Valores recomendados de vista previa:";

export const stableDiffusionCppBrowser__recommended_settings = (): string => "Ajustes recomendados";

export const stableDiffusionCppBrowser__refresh_repositories = (): string => "Actualizar modelos locales";

export const stableDiffusionCppBrowser__release_model = (): string => "Liberar modelo";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__remove = (): string => "Remove";

export const stableDiffusionCppBrowser__result_limit = (): string => "Límite del historial de resultados";

export const stableDiffusionCppBrowser__runtime_settings = (): string => "Entorno y ajustes avanzados";

export const stableDiffusionCppBrowser__sampler = (): string => "Muestreador";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__sampling = (): string => "Generating image…";

export const stableDiffusionCppBrowser__save_logs = (): string => "Guardar registros";

export const stableDiffusionCppBrowser__scanning_repositories = (): string => "Analizando cabeceras locales…";

export const stableDiffusionCppBrowser__scheduler = (): string => "Planificador";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__seed = (): string => "Seed";

export const stableDiffusionCppBrowser__select_component = (): string => "Seleccionar archivo de modelo";

export const stableDiffusionCppBrowser__select_saved_recipe = (): string => "Seleccionar archivos guardados";

export const stableDiffusionCppBrowser__selected = (): string => "Seleccionado";

export const stableDiffusionCppBrowser__selected_model = (): string => "Modelo a utilizar";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__separate_components = (): string => "Separate components (advanced)";

export const stableDiffusionCppBrowser__show_all_weights = (): string => "Mostrar pesos locales no verificados (avanzado)";

export const stableDiffusionCppBrowser__show_logs = (): string => "Mostrar registros capturados";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__steps = (): string => "Sampling steps";

export const stableDiffusionCppBrowser__stopping_retained = (): string => "Deteniendo de forma segura…";

export const stableDiffusionCppBrowser__structural_match = (): string => "Estructura coincidente; pesos no verificados";

export const stableDiffusionCppBrowser__t5_file = (): string => "Codificador de texto T5";

export const stableDiffusionCppBrowser__uniform_image_warning = (): string => "Los píxeles devueltos son uniformes. Si no es intencionado, revise el registro. No se ha regenerado automáticamente.";

export const stableDiffusionCppBrowser__unverified_candidate = (): string => "No verificado";

export const stableDiffusionCppBrowser__vae_file = (): string => "Decodificador de imágenes (VAE)";

export const stableDiffusionCppBrowser__vae_tile_size = (): string => "Tamaño de mosaico VAE (píxeles latentes)";

export const stableDiffusionCppBrowser__vae_tiling = (): string => "Decodificación VAE por mosaicos";

export const stableDiffusionCppBrowser__validation_limits = (): string => "Empieza con Stable Diffusion 1.5 y una imagen de 256–512 píxeles. Esta integración experimental no garantiza que todos los modelos o tamaños seleccionables funcionen en GPU.";

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__webgpu_required = (): string => "WebGPU, secure context, gzip decompression and canvas support are required.";

export const stableDiffusionCppBrowser__weight_residency = (): string => 'Residencia de pesos';

export const stableDiffusionCppBrowser__weight_residency_auto = (): string => 'Automático (recomendado)';

export const stableDiffusionCppBrowser__weight_residency_cpu = (): string => 'Pesos respaldados por CPU';

export const stableDiffusionCppBrowser__weight_residency_disk = (): string => 'Pesos desde disco';

export const stableDiffusionCppBrowser__weight_residency_help = (): string => "Automático carga los pesos compatibles en la GPU antes de generar y los mantiene allí durante la operación. CPU, híbrido y disco siguen disponibles como alternativas manuales. Las operaciones nativas no compatibles pueden seguir usando la CPU.";

export const stableDiffusionCppBrowser__weight_residency_hybrid = (): string => 'Híbrido (texto/VAE en CPU, difusión desde disco)';

// English fallback for this experimental workspace.
export const stableDiffusionCppBrowser__width = (): string => "Width";

export const toolCall__arguments = (): string => 'Argumentos';

export const toolCall__code = (): string => 'Código:';

export const toolCall__disable_wrap = (): string => 'Desactivar ajuste de línea';

export const toolCall__enable_wrap = (): string => 'Activar ajuste de línea';

export const toolCall__error = (): string => 'Error';

export const toolCall__executing = (): string => 'Ejecutando...';

export const toolCall__hide_tool_executions = (): string => 'Ocultar ejecuciones de herramientas';

export const toolCall__live_output = (): string => 'Salida en tiempo real';

export const toolCall__loading_large_result = (): string => 'Cargando resultado grande...';

export const toolCall__raw_json = (): string => 'JSON sin procesar';

export const toolCall__result = (): string => 'Resultado';

export const toolCall__show_tools_count = ({ count }: { count: number }): string => `Mostrar herramientas (${count})`;

export const toolCall__tool_executions = (): string => 'Ejecuciones de herramientas';

export const translation__add_term = (): string => "Añadir término";

export const translation__automatic_translation = (): string => 'Traducción automática';

export const translation__automatic_translation_settings = (): string => 'Configuración de traducción automática';

export const translation__back_to_chats = (): string => "Volver a los chats";

export const translation__back_to_translation = (): string => "Volver a la traducción";

export const translation__candidate_models = (): string => 'Modelos sugeridos';

export const translation__check_again = (): string => "Volver a comprobar";

export const translation__checking_model = (): string => "Comprobando el modelo…";

export const translation__choose_model_to_start = (): string => "Elige un modelo de traducción para empezar.";

export const translation__choose_supported_languages = (): string => "Selecciona idiomas compatibles con este modelo.";

export const translation__clear = (): string => "Borrar";

export const translation__complete_glossary_entries = (): string => "Introduce el término original y su traducción en cada entrada del glosario.";

export const translation__copied = (): string => "Copiado";

export const translation__copy = (): string => "Copiar";

export const translation__copy_failed_select_text = (): string => "No se pudo copiar. Selecciona la traducción y cópiala manualmente.";

export const translation__default_style = (): string => "Predeterminado del modelo";

export const translation__delay_after_editing_ms = (): string => 'Espera después de editar (ms)';
