export const llamaCppPerformance__webgpu_capacity_unavailable = ({ status }: { status: 'not_used' | 'unsupported' | 'unavailable' }): string => ({
  not_used: "WebGPU 未使用",
  unsupported: "計測非対応",
  unavailable: "取得できません",
}[status]);
