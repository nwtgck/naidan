import { opfsFormat } from '@/00-format/01-layout/layout';

export function isProtectedOpfsFileEditTarget({ path }: { path: string }): boolean {
  return [opfsFormat.storage.settings, opfsFormat.storage.hierarchy, opfsFormat.storage.migrationState]
    .some(entry => path === '/' + entry.path.join('/'));
}

export const TEST_ONLY = {
};
