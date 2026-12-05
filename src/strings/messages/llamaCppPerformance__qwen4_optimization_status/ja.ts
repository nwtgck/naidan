export function llamaCppPerformance__qwen4_optimization_status({ state }: { state: 'checking' | 'planned-on' | 'planned-off' | 'profile-unavailable' | 'using' | 'off' | 'fallback' }) {
  return {
    'checking': 'Qwen4 最適化の設定を確認中…',
    'planned-on': '対応モデルで Qwen4 最適化を要求します',
    'planned-off': '今回の計測では Qwen4 最適化はオフです',
    'profile-unavailable': 'この実行プロファイルは Qwen4 最適化に対応していません',
    'using': 'このモデルでは Qwen4 最適化が有効です',
    'off': 'Qwen4 最適化はオフ',
    'fallback': 'Qwen4 の通常経路',
  }[state];
}
