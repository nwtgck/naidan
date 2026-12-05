export function llamaCppPerformance__qwen4_optimization_status({ state }: { state: 'checking' | 'planned-on' | 'planned-off' | 'profile-unavailable' | 'compare-off-first' | 'compare-on-first' | 'using' | 'off' | 'fallback' }) {
  return {
    'checking': 'Checking the Qwen4 optimization setting…',
    'planned-on': 'Qwen4 optimization is on for compatible models',
    'planned-off': 'Qwen4 optimization is off for this run',
    'profile-unavailable': 'Qwen4 optimization is off for this runtime profile',
    'compare-off-first': 'Compare Qwen4 optimization (off → on)',
    'compare-on-first': 'Compare Qwen4 optimization (on → off)',
    'using': 'Qwen4 optimization is enabled for this model',
    'off': 'Qwen4 optimization is off',
    'fallback': 'Standard Qwen4 path',
  }[state];
}
