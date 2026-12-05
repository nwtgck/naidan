export function llamaCppPerformance__qwen4_optimization_status({ state }: { state: 'checking' | 'planned-on' | 'planned-off' | 'profile-unavailable' | 'compare-off-first' | 'compare-on-first' | 'using' | 'off' | 'fallback' }) {
  return {
    'checking': 'Verificando a configuração de otimização do Qwen4…',
    'planned-on': 'A otimização do Qwen4 está ativada para os modelos compatíveis',
    'planned-off': 'A otimização do Qwen4 está desativada nesta medição',
    'profile-unavailable': 'A otimização do Qwen4 está desativada neste perfil de execução',
    'compare-off-first': 'Comparar a otimização do Qwen4 (desativada → ativada)',
    'compare-on-first': 'Comparar a otimização do Qwen4 (ativada → desativada)',
    'using': 'A otimização do Qwen4 está ativada para este modelo',
    'off': 'A otimização do Qwen4 está desativada',
    'fallback': 'Caminho padrão do Qwen4',
  }[state];
}
