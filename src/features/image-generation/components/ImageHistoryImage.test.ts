import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { toBinaryObjectId } from '@/01-models/ids';
import { ensureAllStringsForTest } from '@/strings/utils.test-support';
import { storageService } from '@/storage/service';
import { notifyBinaryObjectDeletion } from '@/storage/service/binary-object-reads.test-support';
import ImageHistoryImage from './ImageHistoryImage.vue';

vi.mock('@/storage/service', async () => ({
  storageService: (await import('@/storage/service/binary-object-reads.test-support')).withBinaryObjectReads({ storage: { getFile: vi.fn() } }),
}));

const views: VueWrapper[] = [];

beforeEach(async () => {
  await ensureAllStringsForTest({ locale: 'en' });
  vi.spyOn(URL, 'createObjectURL').mockImplementation(() => `blob:${Math.random()}`);
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
});

afterEach(() => {
  for (const view of views.splice(0)) {
    view.unmount();
  }
  vi.restoreAllMocks();
});

it('invalidates every view of the deleted binary while preserving unrelated image elements and URLs', async () => {
  const deleted = toBinaryObjectId({ raw: 'deleted' }), other = toBinaryObjectId({ raw: 'other' });
  const getImage = vi.fn(async ({ binaryObjectId: _binaryObjectId }: { binaryObjectId: typeof deleted }) => new Blob(['PNG'], { type: 'image/png' }) as Blob | undefined);
  for (const binaryObjectId of [deleted, deleted, other]) {
    views.push(mount(ImageHistoryImage, { props: { binaryObjectId, width: 256, height: 256, alt: 'image', source: 'stored', eager: true, getImage } }));
  }
  views.push(mount(ImageHistoryImage, { props: { binaryObjectId: deleted, width: 256, height: 256, alt: 'pending image', source: 'independent', eager: true, getImage } }));
  await flushPromises();
  const untouched = views[2]!.get('img').element;
  const untouchedUrl = untouched.getAttribute('src');
  notifyBinaryObjectDeletion({ storage: storageService, binaryObjectId: deleted });
  await flushPromises();
  expect(views[0]!.find('img').exists()).toBe(false);
  expect(views[1]!.find('img').exists()).toBe(false);
  expect(views[0]!.get('[role="status"]').text()).toContain('unavailable');
  expect(views[2]!.get('img').element).toBe(untouched);
  expect(views[2]!.get('img').attributes('src')).toBe(untouchedUrl);
  expect(views[3]!.find('img').exists()).toBe(true);
  expect(URL.revokeObjectURL).toHaveBeenCalledTimes(2);
  expect(getImage).toHaveBeenCalledTimes(4);
  // A later deletion of another ID must not reload the previous missing image.
  notifyBinaryObjectDeletion({ storage: storageService, binaryObjectId: other });
  await flushPromises();
  expect(views[2]!.find('img').exists()).toBe(false);
  expect(getImage).toHaveBeenCalledTimes(4);
});

it('does not restore a deleted image when an older file read resolves after invalidation', async () => {
  const binaryObjectId = toBinaryObjectId({ raw: 'deleted-during-read' });
  const read = Promise.withResolvers<Blob | undefined>();
  const getImage = vi.fn().mockReturnValueOnce(read.promise).mockResolvedValue(undefined);
  const view = mount(ImageHistoryImage, { props: { binaryObjectId, width: 256, height: 256, alt: 'image', source: 'stored', eager: true, getImage } });
  views.push(view);
  await flushPromises();
  notifyBinaryObjectDeletion({ storage: storageService, binaryObjectId });
  await flushPromises();
  read.resolve(new Blob(['old image']));
  await flushPromises();
  expect(view.find('img').exists()).toBe(false);
  expect(URL.createObjectURL).not.toHaveBeenCalled();
  expect(view.get('[role="status"]').text()).toContain('unavailable');
});
