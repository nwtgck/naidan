export function llamaCppPerformance__qwen4_optimization_status({ state }: { state: 'checking' | 'planned-on' | 'planned-off' | 'profile-unavailable' | 'compare-off-first' | 'compare-on-first' | 'using' | 'off' | 'fallback' }) {
  return {
    'checking': 'Qwen4 最適化の設定を確認中…',
    'planned-on': 'Qwen4 最適化はオンです（対応モデルのみ）',
    'planned-off': '今回の計測では Qwen4 最適化はオフです',
    'profile-unavailable': 'この実行プロファイルでは Qwen4 最適化はオフです',
    'compare-off-first': 'Qwen4 最適化を比較（オフ → オン）',
    'compare-on-first': 'Qwen4 最適化を比較（オン → オフ）',
    'using': 'このモデルでは Qwen4 最適化が有効です',
    'off': 'Qwen4 最適化はオフ',
    'fallback': 'Qwen4 の通常経路',
  }[state];
}
