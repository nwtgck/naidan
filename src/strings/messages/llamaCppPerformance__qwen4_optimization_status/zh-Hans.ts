export function llamaCppPerformance__qwen4_optimization_status({ state }: { state: 'checking' | 'planned-on' | 'planned-off' | 'profile-unavailable' | 'compare-off-first' | 'compare-on-first' | 'using' | 'off' | 'fallback' }) {
  return {
    'checking': '正在检查 Qwen4 优化设置…',
    'planned-on': '兼容模型将启用 Qwen4 优化',
    'planned-off': '本次测量已关闭 Qwen4 优化',
    'profile-unavailable': '此运行时配置已关闭 Qwen4 优化',
    'compare-off-first': '比较 Qwen4 优化（关闭 → 开启）',
    'compare-on-first': '比较 Qwen4 优化（开启 → 关闭）',
    'using': '已为此模型启用 Qwen4 优化',
    'off': 'Qwen4 优化已关闭',
    'fallback': 'Qwen4 标准路径',
  }[state];
}
