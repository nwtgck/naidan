export const LlamaCppBrowserGenerationPreferences__image_input = (): string => "图像输入";

export const LlamaCppBrowserGenerationPreferences__multi_token_prediction = (): string => "多令牌预测（MTP）";

export const LlamaCppBrowserGenerationPreferences__when_available = (): string => "可用时使用";

export const LlamaCppBrowserGenerationPreferences__disabled = (): string => "停用";

export const LlamaCppBrowserGenerationPreferences__mtp_support_is_pending = (): string => "聊天中的 MTP 支持正在准备中。此设置会保存。";

export const LlamaCppBrowserGenerationPreferences__inherit = ({ value }: { value: string | undefined }): string => value === undefined ? "继承" : "继承：" + value;

export const LlamaCppBrowserGlobalGenerationPreferences__could_not_save = (): string => "无法保存这些偏好设置。";

export const llamaCppBrowserChatPreferences__image_disabled_input = (): string => "此聊天已停用图像输入。请移除图像，或在聊天设置中允许图像输入。";
