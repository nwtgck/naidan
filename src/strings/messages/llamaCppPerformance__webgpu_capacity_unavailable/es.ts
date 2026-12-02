export const llamaCppPerformance__webgpu_capacity_unavailable = ({ status }: { status: 'not_used' | 'unsupported' | 'unavailable' }): string => ({
  not_used: "WebGPU sin usar",
  unsupported: "No compatible",
  unavailable: "No disponible",
}[status]);
