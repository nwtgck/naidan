export const LlamaCppBrowserGenerationPreferences__image_input = (): string => "Image input";

export const LlamaCppBrowserGenerationPreferences__multi_token_prediction = (): string => "Multi-token prediction (MTP)";

export const LlamaCppBrowserGenerationPreferences__when_available = (): string => "When available";

export const LlamaCppBrowserGenerationPreferences__disabled = (): string => "Disabled";

export const LlamaCppBrowserGenerationPreferences__mtp_support_is_pending = (): string => "Support for MTP in chat is pending. This preference is saved.";

export const LlamaCppBrowserGenerationPreferences__inherit = ({ value }: { value: string | undefined }): string => value === undefined ? "Inherit" : "Inherit: " + value;

export const LlamaCppBrowserGlobalGenerationPreferences__could_not_save = (): string => "Could not save these preferences.";

export const llamaCppBrowserChatPreferences__image_disabled_input = (): string => "Image input is disabled in this chat. Remove the images or allow image input in the chat settings.";
