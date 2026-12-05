export function llamaCppPerformance__qwen4_optimization_status({ state }: { state: 'checking' | 'planned-on' | 'planned-off' | 'profile-unavailable' | 'using' | 'off' | 'fallback' }) {
  return {
    'checking': 'Einstellung für Qwen4-Optimierung wird geprüft…',
    'planned-on': 'Qwen4-Optimierung wird für kompatible Modelle angefordert',
    'planned-off': 'Qwen4-Optimierung ist für diesen Lauf deaktiviert',
    'profile-unavailable': 'Dieses Laufzeitprofil unterstützt die Qwen4-Optimierung nicht',
    'using': 'Qwen4-Optimierung ist für dieses Modell aktiviert',
    'off': 'Qwen4-Optimierung ist deaktiviert',
    'fallback': 'Qwen4-Standardpfad',
  }[state];
}
