export const LlamaCppBrowserGenerationPreferences__image_input = (): string => "이미지 입력";

export const LlamaCppBrowserGenerationPreferences__multi_token_prediction = (): string => "다중 토큰 예측(MTP)";

export const LlamaCppBrowserGenerationPreferences__when_available = (): string => "사용 가능한 경우";

export const LlamaCppBrowserGenerationPreferences__disabled = (): string => "사용 안 함";

export const LlamaCppBrowserGenerationPreferences__mtp_support_is_pending = (): string => "채팅의 MTP 지원은 준비 중입니다. 이 설정은 저장됩니다.";

export const LlamaCppBrowserGenerationPreferences__inherit = ({ value }: { value: string | undefined }): string => value === undefined ? "상속" : "상속: " + value;

export const LlamaCppBrowserGlobalGenerationPreferences__could_not_save = (): string => "이 설정을 저장할 수 없습니다.";

export const llamaCppBrowserChatPreferences__image_disabled_input = (): string => "이 채팅에서는 이미지 입력을 사용할 수 없습니다. 이미지를 삭제하거나 채팅 설정에서 이미지 입력을 허용하세요.";
