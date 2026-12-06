export const llamaCppDiagnostics__layer_embedding_placement = ({ placement }: { placement: 'gpu-resident' | 'file-backed' }): string => ({
  'gpu-resident': '逐层嵌入常驻 GPU 内存',
  'file-backed': '逐层嵌入从文件读取',
})[placement];
