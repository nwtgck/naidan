export const LlamaCppBrowserGenerationPreferences__image_input = (): string => "画像入力";

export const LlamaCppBrowserGenerationPreferences__multi_token_prediction = (): string => "複数トークン予測（MTP）";

export const LlamaCppBrowserGenerationPreferences__when_available = (): string => "利用できる場合に使う";

export const LlamaCppBrowserGenerationPreferences__disabled = (): string => "無効";

export const LlamaCppBrowserGenerationPreferences__mtp_support_is_pending = (): string => "チャットでの MTP 対応は準備中です。設定は保存されます。";

export const LlamaCppBrowserGenerationPreferences__inherit = ({ value }: { value: string | undefined }): string => value === undefined ? "継承" : "継承: " + value;

export const LlamaCppBrowserGlobalGenerationPreferences__could_not_save = (): string => "設定を保存できませんでした。";

export const llamaCppBrowserChatPreferences__image_disabled_input = (): string => "このチャットでは画像入力が無効です。画像を外すか、チャット設定で画像入力を許可してください。";
