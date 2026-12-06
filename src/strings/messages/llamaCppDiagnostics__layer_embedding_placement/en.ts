export const llamaCppDiagnostics__layer_embedding_placement = ({ placement }: { placement: 'gpu-resident' | 'file-backed' }): string => ({
  'gpu-resident': 'Per-layer embeddings in GPU memory',
  'file-backed': 'Per-layer embeddings read from file',
})[placement];
