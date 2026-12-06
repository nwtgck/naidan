export function llamaCppPerformance__qwen4_optimization_status({ state }: { state: 'checking' | 'planned-on' | 'planned-off' | 'profile-unavailable' | 'compare-off-first' | 'compare-on-first' | 'using' | 'off' | 'fallback' }) {
  return {
    'checking': 'Qwen4 최적화 설정 확인 중…',
    'planned-on': '호환 모델에서 Qwen4 최적화가 켜져 있습니다',
    'planned-off': '이번 측정에서는 Qwen4 최적화가 꺼져 있습니다',
    'profile-unavailable': '이 실행 프로필에서는 Qwen4 최적화가 꺼져 있습니다',
    'compare-off-first': 'Qwen4 최적화 비교 (끔 → 켬)',
    'compare-on-first': 'Qwen4 최적화 비교 (켬 → 끔)',
    'using': '이 모델에 Qwen4 최적화가 활성화됨',
    'off': 'Qwen4 최적화 꺼짐',
    'fallback': 'Qwen4 기본 경로',
  }[state];
}
