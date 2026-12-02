export const llamaCppPerformance__webgpu_capacity_unavailable = ({ status }: { status: 'not_used' | 'unsupported' | 'unavailable' }): string => ({
  not_used: "WebGPU 사용 안 함",
  unsupported: "지원되지 않음",
  unavailable: "가져올 수 없음",
}[status]);
