import type { Q8KernelDiagnosticResult, Q8KernelDiagnosticVariant } from './q8-kernel-diagnostic';

const forcedLaunches = {
  auto: undefined,
  'cooperative-wg256-r4': { algorithm: 'cooperative', workgroup: 256, rows: 4 },
  'independent-wg128-r4': { algorithm: 'independent', workgroup: 128, rows: 4 },
  'independent-wg128-r1': { algorithm: 'independent', workgroup: 128, rows: 1 },
  'independent-wg128-r2': { algorithm: 'independent', workgroup: 128, rows: 2 },
  'cooperative-wg128-r2': { algorithm: 'cooperative', workgroup: 128, rows: 2 },
} as const satisfies Record<Q8KernelDiagnosticVariant, unknown>;

function advertisedSubgroupSize({ size }: { size: number }): boolean {
  return Number.isInteger(size) && size >= 4 && size <= 128 && (size & (size - 1)) === 0;
}

export function isQ8NativeLaunchReport({ report }: {
  report: Pick<Q8KernelDiagnosticResult, 'codegenRevision' | 'variant' | 'algorithm' | 'workgroupSize' | 'logicalSubgroupSize'
    | 'realMinSubgroupSize' | 'realMaxSubgroupSize' | 'rowsPerTile' | 'outputsPerWorkgroup' | 'cooperativeSubgroupReduction' | 'grid'>,
}): boolean {
  const { codegenRevision, variant, algorithm, workgroupSize, logicalSubgroupSize, realMinSubgroupSize, realMaxSubgroupSize,
    rowsPerTile, outputsPerWorkgroup, cooperativeSubgroupReduction, grid } = report;
  if (!grid.x || !grid.y || grid.z !== 1 || realMinSubgroupSize > realMaxSubgroupSize) {
    return false;
  }
  if (codegenRevision === 2) {
    // The requested size leaves the advertised subgroup range unchanged.
    return variant === 'auto' && algorithm === 'independent' && workgroupSize === 128 && logicalSubgroupSize === 16
      && rowsPerTile === 4 && outputsPerWorkgroup === 32 && !cooperativeSubgroupReduction
      && advertisedSubgroupSize({ size: realMinSubgroupSize }) && advertisedSubgroupSize({ size: realMaxSubgroupSize })
      && realMinSubgroupSize <= 16 && realMaxSubgroupSize >= 16;
  }
  if (codegenRevision !== 1) {
    return false;
  }
  const forced = forcedLaunches[variant];
  if (forced && (algorithm !== forced.algorithm || workgroupSize !== forced.workgroup || rowsPerTile !== forced.rows)) {
    return false;
  }
  const standardTile = [1, 2, 4].includes(rowsPerTile);
  switch (algorithm) {
  case 'none': return false;
  case 'cooperative':
    return standardTile && [32, 64, 128, 256].includes(workgroupSize)
      && logicalSubgroupSize === 0 && outputsPerWorkgroup === rowsPerTile;
  case 'independent': break;
  default: {
    const exhaustive: never = algorithm;
    throw new Error(`Unhandled Q8 diagnostic algorithm: ${exhaustive}`);
  }
  }
  if (cooperativeSubgroupReduction || !advertisedSubgroupSize({ size: logicalSubgroupSize })
    || logicalSubgroupSize > 64 || workgroupSize % logicalSubgroupSize !== 0
    || outputsPerWorkgroup !== rowsPerTile * workgroupSize / logicalSubgroupSize) {
    return false;
  }
  const fixed = logicalSubgroupSize === realMinSubgroupSize && logicalSubgroupSize === realMaxSubgroupSize;
  if (fixed && workgroupSize === 128 && standardTile) {
    return true;
  }
  if (variant !== 'auto' || (logicalSubgroupSize !== 16 && logicalSubgroupSize !== 32)) {
    return false;
  }
  // Narrow projections use one fixed subgroup. The short wide projection's
  // eight-row tile uses the advertised maximum as its logical subgroup size.
  return (rowsPerTile === 4 && fixed && workgroupSize === logicalSubgroupSize)
    || (rowsPerTile === 8 && workgroupSize === 128 && logicalSubgroupSize === realMaxSubgroupSize
      && realMinSubgroupSize >= 8 && advertisedSubgroupSize({ size: realMinSubgroupSize }));
}

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
