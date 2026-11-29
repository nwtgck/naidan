// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { openOpfsModelDirectory, openOpfsModelRevisionDirectory, openOpfsModelSubdirectory, opfsModelPath, opfsModelRevisionPath } from './model-files';
import { createWorkflowTestFileSystem } from './workflow-files.test-support';

describe('OPFS model file locations', () => {
  it('opens the legacy directory for existing files and uses the user directory for new imports', async () => {
    using files = createWorkflowTestFileSystem();
    await expect(openOpfsModelDirectory({ root: files.root, directory: 'legacy-local', create: false }))
      .rejects.toMatchObject({ name: 'NotFoundError' });
    await expect(files.root.getDirectoryHandle('models')).rejects.toMatchObject({ name: 'NotFoundError' });

    const models = await files.root.getDirectoryHandle('models', { create: true });
    const legacy = await models.getDirectoryHandle('local', { create: true });
    const legacyModel = await openOpfsModelSubdirectory({ models, directory: 'legacy-local', create: false });
    expect(await legacyModel.isSameEntry(legacy)).toBe(true);
    const user = await openOpfsModelDirectory({ root: files.root, directory: 'user', create: true });
    expect(await files.root.resolve(user)).toEqual(['models', 'user']);
    expect(opfsModelPath({ directory: 'legacy-local', relativePath: 'old/model.onnx' })).toBe('models/local/old/model.onnx');
  });

  it('uses the same Hugging Face revision location for walking OPFS and reporting a file path', async () => {
    using files = createWorkflowTestFileSystem();
    const directory = await openOpfsModelRevisionDirectory({ root: files.root, repository: 'owner/model', revision: 'main', create: true });
    expect(await files.root.resolve(directory)).toEqual(['models', 'huggingface.co', 'owner', 'model', 'resolve', 'main']);
    expect(opfsModelRevisionPath({ repository: 'owner/model', revision: 'main', relativePath: 'weights.gguf' }))
      .toBe('models/huggingface.co/owner/model/resolve/main/weights.gguf');
  });
});
