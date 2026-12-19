export const LlamaCppBrowserGenerationPreferences__image_input = (): string => "Entrada de imagens";

export const LlamaCppBrowserGenerationPreferences__multi_token_prediction = (): string => "Previsão de vários tokens (MTP)";

export const LlamaCppBrowserGenerationPreferences__when_available = (): string => "Quando disponível";

export const LlamaCppBrowserGenerationPreferences__disabled = (): string => "Desativado";

export const LlamaCppBrowserGenerationPreferences__mtp_support_is_pending = (): string => "O suporte a MTP no chat está em preparação. Esta preferência é salva.";

export const LlamaCppBrowserGenerationPreferences__inherit = ({ value }: { value: string | undefined }): string => value === undefined ? "Herdar" : "Herdar: " + value;

export const LlamaCppBrowserGlobalGenerationPreferences__could_not_save = (): string => "Não foi possível salvar estas preferências.";

export const llamaCppBrowserChatPreferences__image_disabled_input = (): string => "A entrada de imagens está desativada neste chat. Remova as imagens ou permita a entrada de imagens nas configurações do chat.";
