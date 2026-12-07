export const LlamaCppBrowserGenerationPreferences__image_input = (): string => "Bildeingabe";

export const LlamaCppBrowserGenerationPreferences__multi_token_prediction = (): string => "Mehrtoken-Vorhersage (MTP)";

export const LlamaCppBrowserGenerationPreferences__when_available = (): string => "Wenn verfügbar";

export const LlamaCppBrowserGenerationPreferences__disabled = (): string => "Deaktiviert";

export const LlamaCppBrowserGenerationPreferences__mtp_support_is_pending = (): string => "Die Chat-Unterstützung für MTP ist in Vorbereitung. Die Einstellung wird gespeichert.";

export const LlamaCppBrowserGenerationPreferences__inherit = ({ value }: { value: string | undefined }): string => value === undefined ? "Übernehmen" : "Übernehmen: " + value;

export const LlamaCppBrowserGlobalGenerationPreferences__could_not_save = (): string => "Die Einstellungen konnten nicht gespeichert werden.";

export const llamaCppBrowserChatPreferences__image_disabled_input = (): string => "Die Bildeingabe ist in diesem Chat deaktiviert. Entferne die Bilder oder erlaube die Bildeingabe in den Chat-Einstellungen.";
