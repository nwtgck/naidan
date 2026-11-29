import { chatContentToDto, chatGroupToDto, chatMetaToDomain, chatMetaToDto } from '@/00-format/mapper/mappers';
import { idToRaw } from '@/01-models/ids';
import type { ChatContent, ChatGroup, ChatMeta } from '@/01-models/types';
import {
  naidanSysfsRemoteChatContentPayloadSchema,
  naidanSysfsRemoteChatGroupPayloadSchema,
  naidanSysfsRemoteChatMetaPayloadSchema,
} from './remote-reader-schema';

export function createRemoteChatRecords({ chatMeta, chatContent, chatGroup }: {
  chatMeta: ChatMeta, chatContent: ChatContent, chatGroup: ChatGroup,
}) {
  const dto = chatMetaToDto({ domain: chatMeta });
  const expectedMetadata = chatMetaToDomain({ dto });
  expectedMetadata.groupId = chatGroup.id;
  return {
    expectedMetadata,
    remoteMetadata: naidanSysfsRemoteChatMetaPayloadSchema.parse({ dto, groupId: idToRaw({ id: chatGroup.id }) }),
    remoteContent: naidanSysfsRemoteChatContentPayloadSchema.parse(chatContentToDto({ domain: chatContent })),
    remoteGroup: naidanSysfsRemoteChatGroupPayloadSchema.parse({ dto: chatGroupToDto({ domain: chatGroup }), items: chatGroup.items }),
  };
}
