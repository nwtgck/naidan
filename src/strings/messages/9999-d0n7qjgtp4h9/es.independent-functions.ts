export const LlamaCppBrowserGenerationPreferences__image_input = (): string => "Entrada de imágenes";

export const LlamaCppBrowserGenerationPreferences__multi_token_prediction = (): string => "Predicción de varios tokens (MTP)";

export const LlamaCppBrowserGenerationPreferences__when_available = (): string => "Si está disponible";

export const LlamaCppBrowserGenerationPreferences__disabled = (): string => "Desactivado";

export const LlamaCppBrowserGenerationPreferences__mtp_support_is_pending = (): string => "La compatibilidad con MTP en el chat está pendiente. Esta preferencia se guarda.";

export const LlamaCppBrowserGenerationPreferences__inherit = ({ value }: { value: string | undefined }): string => value === undefined ? "Heredar" : "Heredar: " + value;

export const LlamaCppBrowserGlobalGenerationPreferences__could_not_save = (): string => "No se pudieron guardar estas preferencias.";

export const llamaCppBrowserChatPreferences__image_disabled_input = (): string => "La entrada de imágenes está desactivada en este chat. Quita las imágenes o permite la entrada de imágenes en los ajustes del chat.";
