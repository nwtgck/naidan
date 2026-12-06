export const llamaCppDiagnostics__layer_embedding_placement = ({ placement }: { placement: 'gpu-resident' | 'file-backed' }): string => ({
  'gpu-resident': 'Schichtweise Einbettungen im GPU-Speicher',
  'file-backed': 'Schichtweise Einbettungen aus der Datei',
})[placement];
