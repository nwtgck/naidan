export const llamaCppPerformance__webgpu_capacity_unavailable = ({ status }: { status: 'not_used' | 'unsupported' | 'unavailable' }): string => ({
  not_used: "未使用 WebGPU",
  unsupported: "不支持",
  unavailable: "无法获取",
}[status]);
