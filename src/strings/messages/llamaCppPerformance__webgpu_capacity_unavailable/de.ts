export const llamaCppPerformance__webgpu_capacity_unavailable = ({ status }: { status: 'not_used' | 'unsupported' | 'unavailable' }): string => ({
  not_used: "WebGPU nicht verwendet",
  unsupported: "Nicht unterstützt",
  unavailable: "Nicht verfügbar",
}[status]);
