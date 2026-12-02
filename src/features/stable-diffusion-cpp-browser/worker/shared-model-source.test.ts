import { expect, it } from 'vitest';
import { toHostModelDirectoryId } from '@/01-models/ids';
import { requestFixture } from '@/features/stable-diffusion-cpp-browser/test-fixtures';
import { managedImageRequestSources, rememberManagedImageFile, sharedImageGenerateRequestSchema } from './shared-model-source';

it('keeps the captured Files while identifying their managed models, companions and ordered LoRAs', () => {
  const fixture = requestFixture();
  const directoryId = toHostModelDirectoryId({ raw: 'linked-directory' });
  const primary = { kind: 'opfs', path: 'models/huggingface.co/org/model/resolve/main/model.gguf' } as const;
  const companion = { kind: 'opfs', path: 'models/huggingface.co/org/model/resolve/main/weights.gguf' } as const;
  const loraA = { kind: 'host', directoryId, path: 'loras/first.gguf' } as const;
  const loraB = { kind: 'host', directoryId, path: 'loras/second.gguf' } as const;
  const weightFile = new File(['weight data'], 'weights.gguf');
  const firstLoraFile = new File(['first weights'], 'first.gguf');
  const secondLoraFile = new File(['second weights'], 'second.gguf');
  const model = fixture.models[0]!;
  rememberManagedImageFile({ file: model.file, location: primary });
  rememberManagedImageFile({ file: weightFile, location: companion });
  rememberManagedImageFile({ file: firstLoraFile, location: loraA });
  rememberManagedImageFile({ file: secondLoraFile, location: loraB });
  const request = {
    ...fixture,
    models: [{ ...model, companions: [{ relativePath: weightFile.name, file: weightFile }] }],
    loras: [
      { file: secondLoraFile, strength: 1 },
      { file: firstLoraFile, strength: 0.5 },
    ],
  };
  const managedSources = managedImageRequestSources({ request });
  expect(managedSources).toEqual({
    models: [{ primary, companions: [companion] }],
    loras: [{ ...loraB, directoryId: 'linked-directory' }, { ...loraA, directoryId: 'linked-directory' }],
  });
  const parsed = sharedImageGenerateRequestSchema.parse({ request, managedSources });
  expect(parsed.request.models[0]?.file).toBe(model.file);
  expect(parsed.request.models[0]?.companions?.[0]?.file).toBe(weightFile);
  expect(parsed.request.loras[0]?.file).toBe(secondLoraFile);
  expect(sharedImageGenerateRequestSchema.safeParse({ request, managedSources: { ...managedSources, loras: [] } }).success).toBe(false);
});

it('leaves unmanaged Files and mixed managed and temporary requests without a shared storage key', () => {
  const request = requestFixture();
  const model = request.models[0]!;
  expect(managedImageRequestSources({ request })).toBeUndefined();
  rememberManagedImageFile({ file: model.file, location: { kind: 'opfs', path: 'models/registered/model.gguf' } });
  const loraFile = new File(['weight data'], 'adapter.gguf');
  rememberManagedImageFile({ file: loraFile, location: { kind: 'temp', path: 'temp/test/adapter.gguf' } });
  expect(managedImageRequestSources({ request: { ...request, loras: [{ file: loraFile, strength: 1 }] } })).toBeUndefined();
});
