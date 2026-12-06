export const llamaCppDiagnostics__layer_embedding_placement = ({ placement }: { placement: 'gpu-resident' | 'file-backed' }): string => ({
  'gpu-resident': '層ごとの埋め込みを GPU メモリに常駐',
  'file-backed': '層ごとの埋め込みをファイルから参照',
})[placement];
