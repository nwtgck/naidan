export const llamaCppDiagnostics__layer_embedding_placement = ({ placement }: { placement: 'gpu-resident' | 'file-backed' }): string => ({
  'gpu-resident': '레이어별 임베딩을 GPU 메모리에 상주시킴',
  'file-backed': '레이어별 임베딩을 파일에서 읽음',
})[placement];
