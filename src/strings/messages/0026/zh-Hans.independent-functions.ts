export const scriptData__enter_script = (): string => '请输入脚本。';

export const scriptData__entry = ({ entry, message }: { entry: number; message: string }): string => `第 ${entry} 项\u3000${message}`;

export const scriptData__line = ({ line, message }: { line: number; message: string }): string => `第 ${line} 行\u3000${message}`;

export const scriptData__model_id_must_be_nonempty = (): string => 'modelId 必须是非空字符串。';

export const scriptData__must_be_a_string = ({ key }: { key: string }): string => `${key} 必须是字符串。`;

export const scriptData__one_model_request_per_import = (): string => '请在顶层为整个导入指定一组模型条件。';

export const scriptData__pause_in_seconds = (): string => 'pause 应为 0 到 3 秒。';

export const scriptData__seed_must_be_a_nonnegative_integer = (): string => 'seed 必须是非负整数。';

export const scriptData__specify_either_model_id_or_models = (): string => '请只指定 modelId 或 models 其中一项。';

export const scriptData__unsupported_fields = ({ keys }: { keys: string }): string => `不支持的字段\u3000${keys}`;

export const scriptData__use_a_top_level_array = ({ key }: { key: string }): string => `请将 ${key} 指定为顶层数组。`;

export const scriptData__use_speaker_name_or_number = (): string => 'speaker 应为名称或 0 到 15 之间的数字。';

export const scriptData__use_speaker_or_tags = (): string => '请使用 speaker 字段，或粘贴带有说话人标签的完整原文。';

export const speechCues__calm_narration = (): string => '平静叙述';

export const speechCues__emphasis = (): string => '强调';

export const speechCues__fast = (): string => '快速';

export const speechCues__forceful = (): string => '有力';

export const speechCues__giggle = (): string => '轻笑';

export const speechCues__inhale = (): string => '吸气';

export const speechCues__laugh = (): string => '笑';

export const speechCues__pause = (): string => '停顿';

export const speechCues__sigh = (): string => '叹气';

export const speechCues__slow = (): string => '慢速';

export const speechCues__soft = (): string => '轻柔';

export const speechCues__speaker = ({ number }: { number: number }): string => `说话人 ${number}`;

export const speechCues__stress = (): string => '重读';

export const speechCues__whisper = (): string => '耳语';

export const ChatGroupSettingsPanel__chat_group_settings = (): string => "聊天组设置";

export const ChatGroupSettingsPanel__close = (): string => "关闭";

export const ChatGroupSettingsPanel__model = (): string => "模型";

export const ChatGroupSettingsPanel__overridden_in_this_chat = (): string => "此聊天单独设置的项目";

export const ChatPaneHeader__chat_group_settings = (): string => "聊天组设置";

export const ChatPreparationProgress__adjusting_settings_and_retrying = (): string => "正在调整设置并重试";

export const ChatPreparationProgress__completed = (): string => "已完成";

export const ChatPreparationProgress__details = (): string => "详情";

export const ChatPreparationProgress__duration_elapsed = ({ duration }: { duration: string }): string => `已用时 ${duration}`;

export const ChatPreparationProgress__image_model = (): string => "加载视觉模型";

export const ChatPreparationProgress__inference_setup = (): string => "准备推理";

export const ChatPreparationProgress__loading_additional_weights = (): string => "正在加载额外权重";

export const ChatPreparationProgress__loading_image_model = (): string => "正在加载视觉模型";

export const ChatPreparationProgress__minutes_seconds = ({ minutes, seconds }: { minutes: number, seconds: number }): string => `${minutes} 分 ${seconds} 秒`;

export const ChatPreparationProgress__model_loading = (): string => "加载模型";

export const ChatPreparationProgress__pending = (): string => "等待中";

export const ChatPreparationProgress__preparing_cache = (): string => "正在准备模型缓存";

export const ChatPreparationProgress__preparing_for_inference = (): string => "正在准备推理";

export const ChatPreparationProgress__preparing_graph = (): string => "正在准备计算图";

export const ChatPreparationProgress__preparing_model = (): string => "准备模型";

export const ChatPreparationProgress__preparing_outputs = (): string => "正在准备输出缓冲区";

export const ChatPreparationProgress__runtime_startup = (): string => "启动运行环境";

export const ChatPreparationProgress__seconds = ({ value }: { value: number }): string => `${value} 秒`;

export const ChatPreparationProgress__starting_runtime = (): string => "正在启动运行环境";

export const ChatPreparationProgress__this_companion_model_lets_the_language_model_read_images = (): string => "此辅助模型用于识别图像。";

export const MessageItem__saving_or_sending_stops_the_current_operation = (): string => "保存或发送将停止当前操作。";

export const ModelActivity__all_engines = (): string => "所有浏览器内引擎";

export const ModelActivity__another_tab = (): string => "其他标签页";

export const ModelActivity__automatic = (): string => "自动";

export const ModelActivity__back = (): string => "返回";

export const ModelActivity__by_engine = (): string => "按引擎设置";

export const ModelActivity__by_model = (): string => "按模型";

export const ModelActivity__close = (): string => "关闭";

export const ModelActivity__could_not_unload = (): string => "无法卸载模型。";

export const ModelActivity__custom = (): string => "自定义";

export const ModelActivity__device_memory = ({ device }: { device: string }): string => `${device} 内存`;

export const ModelActivity__generating = (): string => "生成中";

export const ModelActivity__image_generation = (): string => "图像生成";

export const ModelActivity__language_model = (): string => "语言模型";

export const ModelActivity__loading = (): string => "加载中";

export const ModelActivity__measured_buffers = (): string => "仅统计已测量的模型缓冲区。短横线表示未知。";

export const ModelActivity__memory = (): string => "内存";

export const ModelActivity__memory_targets = (): string => "内存使用目标";

export const ModelActivity__model = (): string => "个模型";

export const ModelActivity__model_usage = (): string => "模型使用方式";

export const ModelActivity__models = (): string => "个模型";

export const ModelActivity__models_and_memory = (): string => "模型和内存";

export const ModelActivity__no_models_loaded = (): string => "没有已加载的模型。";

export const ModelActivity__per_worker = (): string => "每个工作线程的模型数";

export const ModelActivity__processing_prompt = (): string => "正在处理提示词";

export const ModelActivity__release = (): string => "卸载";

export const ModelActivity__releasing = (): string => "等待释放";

export const ModelActivity__retention_and_execution = (): string => "模型保留和运行";

export const ModelActivity__running = (): string => "运行中";

export const ModelActivity__save = (): string => "保存";

export const ModelActivity__shared = (): string => "跨标签页共享";

export const ModelActivity__sharing_across_tabs = (): string => "跨标签页共享模型";

export const ModelActivity__speech_recognition = (): string => "语音识别";

export const ModelActivity__this_tab = (): string => "此标签页";

export const ModelActivity__unlimited = (): string => "无限制";

export const ModelActivity__unload_all = (): string => "全部卸载";

export const ModelActivity__unload_model = ({ name }: { name: string }): string => `卸载 ${name}`;

export const ModelActivity__unload_unused = (): string => "卸载未使用的模型";

export const ModelActivity__voice_chat = (): string => "语音聊天";

export const ModelActivity__when_loading_exceeds_a_target = (): string => "如果加载新模型会使内存用量超过目标值，Naidan 会从最久未使用的模型开始释放空闲模型。即使新模型本身超过目标值，也会继续加载。";
