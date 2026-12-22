import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { renderChatMetadataMarkdown } from './naidan-sysfs/render/metadata-markdown';
import { createMountedNaidanSysfsWesh, executeInWesh, mainChatContent, mainChatMetadata } from './naidan-sysfs.test-support';
import { rgCommandDefinition } from './commands/rg/definition';
import type { Wesh } from './index';

beforeAll(async () => {
  await rgCommandDefinition.load();
});

describe('naidan sysfs current_chat_only', () => {
  let wesh: Wesh;

  beforeEach(async () => {
    wesh = await createMountedNaidanSysfsWesh({ visibility: 'current_chat_only' });
  });

  it('exposes the current chat paths but denies sibling chat traversal', async () => {
    const lsRoot = await executeInWesh({ wesh, script: 'ls -1 /sys/fs/naidan' });
    expect(lsRoot.stdout.text).toBe(`\
binary-objects
chat-groups
chats
current-chat
current-chat-group
hierarchy
version
`);
    expect(lsRoot.stderr.text).toBe('');
    expect(lsRoot.result.exitCode).toBe(0);

    const currentChatLink = await executeInWesh({ wesh, script: 'readlink /sys/fs/naidan/current-chat' });
    expect(currentChatLink.stdout.text).toBe('/sys/fs/naidan/chats/chat-1\n');
    expect(currentChatLink.stderr.text).toBe('');
    expect(currentChatLink.result.exitCode).toBe(0);

    const currentChatMetadata = await executeInWesh({ wesh, script: 'cat /sys/fs/naidan/chats/chat-1/metadata.md' });
    expect(currentChatMetadata.stdout.text).toBe(renderChatMetadataMarkdown({ metadata: mainChatMetadata }));
    expect(currentChatMetadata.stderr.text).toBe('');
    expect(currentChatMetadata.result.exitCode).toBe(0);

    const chatEntries = await executeInWesh({ wesh, script: 'ls -1 /sys/fs/naidan/chats' });
    expect(chatEntries.stdout.text).toBe(`\
chat-1
`);
    expect(chatEntries.stderr.text).toBe('');
    expect(chatEntries.result.exitCode).toBe(0);

    const siblingMetadata = await executeInWesh({ wesh, script: 'cat /sys/fs/naidan/chats/chat-2/metadata.md' });
    expect(siblingMetadata.stdout.text).toBe('');
    expect(siblingMetadata.stderr.text).toBe('cat: /sys/fs/naidan/chats/chat-2/metadata.md: No such file or directory\n');
    expect(siblingMetadata.result.exitCode).toBe(1);
  });

  it('shows the restricted chats directory but denies traversal', async () => {
    const groupEntries = await executeInWesh({ wesh, script: 'ls -1 /sys/fs/naidan/chat-groups/chat-group-1' });
    expect(groupEntries.stdout.text).toBe(`\
chats
metadata.json
metadata.md
`);
    expect(groupEntries.stderr.text).toBe('');
    expect(groupEntries.result.exitCode).toBe(0);

    const restricted = await executeInWesh({ wesh, script: 'ls /sys/fs/naidan/chat-groups/chat-group-1/chats' });
    expect(restricted.stdout.text).toBe('');
    expect(restricted.stderr.text).toBe('ls: /sys/fs/naidan/chat-groups/chat-group-1/chats: Permission denied: /sys/fs/naidan/chat-groups/chat-group-1/chats\n');
    expect(restricted.result.exitCode).toBe(2);
  });

  it('finds the end of a generated current-chat message beyond its estimated size', async () => {
    const content = structuredClone(mainChatContent);
    const prefix = 'first-match';
    const suffix = 'last-match';
    content.root.items[0]!.parts = [{
      type: 'text',
      text: [prefix, ...Array<string>(400).fill('one filler line'), suffix].join('\n'),
      completeness: 'complete',
    }];
    const currentChat = await createMountedNaidanSysfsWesh({ visibility: 'current_chat_only', mainContent: content });
    const path = '/sys/fs/naidan/current-chat/content-md/1-user-Ku1rA1B2c3D4e5F6g7H8.md';
    const handle = await currentChat.vfs.open({
      path,
      flags: { access: 'read', creation: 'never', truncate: 'preserve', append: 'preserve' },
      mode: undefined,
    });
    try {
      expect(await handle.stat()).toMatchObject({ type: 'file', size: 4096 });
    } finally {
      await handle.close();
    }
    expect(await currentChat.vfs.tryReadBlobEfficiently({ path })).toMatchObject({ kind: 'fallback_required' });

    for (const marker of [prefix, suffix]) {
      const search = await executeInWesh({ wesh: currentChat, script: `rg ${marker} ${path}` });
      expect(search.stderr.text).toBe('');
      expect(search.result.exitCode).toBe(0);
      expect(search.stdout.text).toBe(`${marker}\n`);
    }
  });
});
