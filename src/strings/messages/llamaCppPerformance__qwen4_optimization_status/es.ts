export function llamaCppPerformance__qwen4_optimization_status({ state }: { state: 'checking' | 'planned-on' | 'planned-off' | 'profile-unavailable' | 'using' | 'off' | 'fallback' }) {
  return {
    'checking': 'Comprobando el ajuste de optimización de Qwen4…',
    'planned-on': 'Se solicitará la optimización de Qwen4 para los modelos compatibles',
    'planned-off': 'La optimización de Qwen4 está desactivada para esta prueba',
    'profile-unavailable': 'Este perfil de ejecución no admite la optimización de Qwen4',
    'using': 'La optimización de Qwen4 está activada para este modelo',
    'off': 'La optimización de Qwen4 está desactivada',
    'fallback': 'Ruta estándar de Qwen4',
  }[state];
}
