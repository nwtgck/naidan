export const llamaCppDiagnostics__layer_embedding_placement = ({ placement }: { placement: 'gpu-resident' | 'file-backed' }): string => ({
  'gpu-resident': 'Embeddings por capa en la memoria de la GPU',
  'file-backed': 'Embeddings por capa leídos del archivo',
})[placement];
