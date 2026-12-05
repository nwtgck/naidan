export function llamaCppPerformance__qwen4_optimization_status({ state }: { state: 'checking' | 'planned-on' | 'planned-off' | 'profile-unavailable' | 'compare-off-first' | 'compare-on-first' | 'using' | 'off' | 'fallback' }) {
  return {
    'checking': 'Comprobando el ajuste de optimización de Qwen4…',
    'planned-on': 'La optimización de Qwen4 está activada para los modelos compatibles',
    'planned-off': 'La optimización de Qwen4 está desactivada para esta prueba',
    'profile-unavailable': 'La optimización de Qwen4 está desactivada en este perfil de ejecución',
    'compare-off-first': 'Comparar la optimización de Qwen4 (desactivada → activada)',
    'compare-on-first': 'Comparar la optimización de Qwen4 (activada → desactivada)',
    'using': 'La optimización de Qwen4 está activada para este modelo',
    'off': 'La optimización de Qwen4 está desactivada',
    'fallback': 'Ruta estándar de Qwen4',
  }[state];
}
