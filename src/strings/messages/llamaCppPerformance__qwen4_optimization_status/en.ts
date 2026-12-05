export function llamaCppPerformance__qwen4_optimization_status({ state }: { state: 'checking' | 'planned-on' | 'planned-off' | 'profile-unavailable' | 'using' | 'off' | 'fallback' }) {
  return {
    'checking': 'Checking the Qwen4 optimization setting…',
    'planned-on': 'Qwen4 optimization will be requested for compatible models',
    'planned-off': 'Qwen4 optimization is off for this run',
    'profile-unavailable': 'This runtime profile does not support Qwen4 optimization',
    'using': 'Qwen4 optimization is enabled for this model',
    'off': 'Qwen4 optimization is off',
    'fallback': 'Standard Qwen4 path',
  }[state];
}
