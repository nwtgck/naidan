import type { VolumeId } from '@/01-models/ids';
import type { Volume } from '@/01-models/types';
import type { ManagedVolumeReference } from '@/01-models/volume-access';

export type StoredVolumeAccess =
  | { kind: 'native', volume: Volume, handle: FileSystemDirectoryHandle }
  | { kind: 'incomplete', volumeId: VolumeId, handle: FileSystemDirectoryHandle }
  | { kind: 'missing', volumeId: VolumeId };

export type VolumeAccess = StoredVolumeAccess
  | { kind: 'managed', volume: Volume, reference: ManagedVolumeReference };

export const TEST_ONLY = {
};
