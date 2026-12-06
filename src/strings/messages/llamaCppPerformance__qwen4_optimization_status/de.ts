export function llamaCppPerformance__qwen4_optimization_status({ state }: { state: 'checking' | 'planned-on' | 'planned-off' | 'profile-unavailable' | 'compare-off-first' | 'compare-on-first' | 'using' | 'off' | 'fallback' }) {
  return {
    'checking': 'Einstellung für Qwen4-Optimierung wird geprüft…',
    'planned-on': 'Qwen4-Optimierung ist für kompatible Modelle aktiviert',
    'planned-off': 'Qwen4-Optimierung ist für diesen Lauf deaktiviert',
    'profile-unavailable': 'Qwen4-Optimierung ist für dieses Laufzeitprofil deaktiviert',
    'compare-off-first': 'Vergleich der Qwen4-Optimierung (aus → an)',
    'compare-on-first': 'Vergleich der Qwen4-Optimierung (an → aus)',
    'using': 'Qwen4-Optimierung ist für dieses Modell aktiviert',
    'off': 'Qwen4-Optimierung ist deaktiviert',
    'fallback': 'Qwen4-Standardpfad',
  }[state];
}
