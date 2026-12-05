export function llamaCppPerformance__qwen4_optimization_status({ state }: { state: 'checking' | 'planned-on' | 'planned-off' | 'profile-unavailable' | 'using' | 'off' | 'fallback' }) {
  return {
    'checking': 'Verificando a configuração de otimização do Qwen4…',
    'planned-on': 'A otimização do Qwen4 será solicitada para os modelos compatíveis',
    'planned-off': 'A otimização do Qwen4 está desativada nesta medição',
    'profile-unavailable': 'Este perfil de execução não é compatível com a otimização do Qwen4',
    'using': 'A otimização do Qwen4 está ativada para este modelo',
    'off': 'A otimização do Qwen4 está desativada',
    'fallback': 'Caminho padrão do Qwen4',
  }[state];
}
