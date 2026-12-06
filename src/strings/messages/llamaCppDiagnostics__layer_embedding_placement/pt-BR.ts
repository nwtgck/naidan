export const llamaCppDiagnostics__layer_embedding_placement = ({ placement }: { placement: 'gpu-resident' | 'file-backed' }): string => ({
  'gpu-resident': 'Embeddings por camada na memória da GPU',
  'file-backed': 'Embeddings por camada lidos do arquivo',
})[placement];
