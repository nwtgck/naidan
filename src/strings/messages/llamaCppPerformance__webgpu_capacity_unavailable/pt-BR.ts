export const llamaCppPerformance__webgpu_capacity_unavailable = ({ status }: { status: 'not_used' | 'unsupported' | 'unavailable' }): string => ({
  not_used: "WebGPU não usada",
  unsupported: "Não compatível",
  unavailable: "Indisponível",
}[status]);
