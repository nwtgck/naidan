import { Secret } from '@/utils/secret';
import { imageInferenceLocationToDomain, imageInferenceLocationToDto, remoteImageModelEditorPreferenceToDomain, remoteImageModelEditorPreferenceToDto } from './image-generation-editor';
import { toNaidanRpcRegistrationId } from '@/01-models/ids';
import { browserImageModelSelectionToDomain, browserImageModelSelectionToDto } from './browser-image-model-selection';
import { llamaCppBrowserSettingsToDomain, llamaCppBrowserSettingsToDto } from './llama-cpp-browser-settings';
import { fileExplorerSettingsToDomain, fileExplorerSettingsToDto } from './file-explorer-settings';
import { defaultVolumeSettings, defaultWeshToolSettings } from '@/01-models/experimental-settings';
/**
 * Mappers
 */
import type { TextOrBinaryObject, ToolConfig, ToolExecutionResult } from '@/01-models/tool';
import type {
  ExperimentalToolConfigDto,
  ExperimentalToolConfigsDto,
} from '@/00-format/00-dto/experimental.dto';

import { MessageNodeDtoV1Schema } from '@/00-format/00-dto/dto';
import type {
  RoleDto,
  MessageNodeDto,
  MessageNodeDtoV1,
  MessageNodeDtoV2,
  MessageBranchDtoV2,
  TextOrBinaryObjectDto,
  ToolCallDto,
  ToolExecutionResultDto,
  ChatDto,
  ChatDtoV2,
  ChatMetaDto,
  ChatMetaDtoV2,
  ChatGroupDto,
  ChatGroupDtoV2,
  SettingsDto,
  SettingsDtoV2,
  EndpointDto,
  StorageTypeDto,
  AttachmentDto,
  HierarchyDto,
  ChatContentDto,
  BinaryObjectDto,
  LmParametersDto,
  MountDto,
  VolumeDto,
} from '@/00-format/00-dto/dto';
import type {
  Role,
  MessageNode,
  AssistantMessageNode,
  UserMessageNode,
  SystemMessageNode,
  ToolMessageNode,
  ToolCall,
  MessageBranch,
  Chat,
  ChatGroup,
  Settings,
  BrowserImageGenerationSettings,
  Endpoint,
  StorageType,
  SystemPrompt,
  Attachment,
  ChatMeta,
  ChatContent,
  Hierarchy,
  BinaryObject,
  LmParameters,
  Mount,
  Volume,
  SettingsTitleGeneration,
  ScopedTitleGeneration,
} from '@/01-models/types';
import { EMPTY_LM_PARAMETERS } from '@/01-models/types';
import {
  idToRaw,
  toAttachmentId,
  toBinaryObjectId,
  toChatGroupId,
  toChatId,
  toMessageId,
  toHostModelDirectoryId,
  toProviderProfileId,
  toToolCallId,
  toVolumeId,
} from '@/01-models/ids';
import { exactObject } from '@/utils/exact-object';
import {
  LM_PARAMETER_KEYS,
  normalizeLmParameters,
  REASONING_PARAMETER_KEYS,
} from '@/utils/lm-parameters';


/**
 * Persistence mappers deliberately use both source-side destructuring checks and
 * destination-side exact object construction. Persisted DTO fields are often
 * optional for backward compatibility, so a plain return type annotation or
 * `satisfies Destination` would not fail when a new optional field is added and
 * forgotten by the mapper. The paired checks below make every currently known
 * field an explicit decision: read it from the source, and either write it to
 * the destination or document why it is intentionally not persisted.
 */

function emptyLmParametersDto(): LmParametersDto {
  return {
    temperature: undefined,
    experimental: undefined,
    topP: undefined,
    maxCompletionTokens: undefined,
    presencePenalty: undefined,
    frequencyPenalty: undefined,
    stop: undefined,
    reasoning: undefined,
  };
}

const titleModelToDomain = ({
  model,
}: {
  model: 'same_scope' | { id: string },
}): 'same_scope' | { id: string } => {
  if (model === 'same_scope') {
    return 'same_scope';
  }

  const { id, ...unhandled } = model;
  unhandled satisfies Record<PropertyKey, never>;

  return exactObject<{ id: string }>()({ id });
};

const explicitTitleModelToDomain = ({
  model,
}: {
  model: { id: string },
}): { id: string } => {
  const { id, ...unhandled } = model;
  unhandled satisfies Record<PropertyKey, never>;

  return exactObject<{ id: string }>()({ id });
};

const modelFromLegacyTitleModelId = ({
  titleModelId,
}: {
  titleModelId: string | undefined,
}): 'same_scope' | { id: string } => titleModelId === undefined
  ? 'same_scope'
  : exactObject<{ id: string }>()({ id: titleModelId });

const titleLmParametersToDomain = ({
  dto,
}: {
  dto: 'same_scope' | LmParametersDto,
}): 'same_scope' | LmParameters => {
  if (dto === 'same_scope') {
    return 'same_scope';
  }
  return lmParametersToDomain({ dto }) ?? EMPTY_LM_PARAMETERS;
};

const explicitTitleLmParametersToDomain = ({
  dto,
}: {
  dto: LmParametersDto,
}): LmParameters => lmParametersToDomain({ dto }) ?? EMPTY_LM_PARAMETERS;

const titleLmParametersToDto = ({
  lmParameters,
}: {
  lmParameters: 'same_scope' | LmParameters,
}): 'same_scope' | LmParametersDto => {
  if (lmParameters === 'same_scope') {
    return 'same_scope';
  }
  return lmParametersToDto({ domain: lmParameters }) ?? emptyLmParametersDto();
};

const explicitTitleLmParametersToDto = ({
  lmParameters,
}: {
  lmParameters: LmParameters,
}): LmParametersDto => lmParametersToDto({ domain: lmParameters }) ?? emptyLmParametersDto();

const settingsTitleGenerationToDomain = ({
  dto,
}: {
  dto: SettingsDto,
}): SettingsTitleGeneration => {
  if ('titleGeneration' in dto) {
    if (dto.titleGeneration === 'disabled') {
      return 'disabled';
    }

    const {
      endpoint,
      model,
      lmParameters,
      ...unhandled
    } = dto.titleGeneration;
    unhandled satisfies Record<PropertyKey, never>;

    if (endpoint === 'same_scope') {
      return exactObject<Extract<SettingsTitleGeneration, { endpoint: 'same_scope' }>>()({
        endpoint,
        model: titleModelToDomain({ model }),
        lmParameters: titleLmParametersToDomain({ dto: lmParameters }),
      });
    }

    return exactObject<Extract<SettingsTitleGeneration, { endpoint: Endpoint }>>()({
      endpoint: endpointToDomain({ dto: endpoint }),
      model: explicitTitleModelToDomain({ model }),
      lmParameters: explicitTitleLmParametersToDomain({ dto: lmParameters }),
    });
  }

  if (dto.autoTitleEnabled === false) {
    return 'disabled';
  }

  return exactObject<Exclude<SettingsTitleGeneration, 'disabled'>>()({
    endpoint: 'same_scope',
    model: modelFromLegacyTitleModelId({ titleModelId: dto.titleModelId }),
    lmParameters: EMPTY_LM_PARAMETERS,
  });
};

const scopedTitleGenerationToDomain = ({
  dto,
}: {
  dto: ChatGroupDto | ChatMetaDto | ChatDto,
}): ScopedTitleGeneration => {
  if ('titleGeneration' in dto) {
    switch (dto.titleGeneration) {
    case 'inherit':
    case 'disabled':
      return dto.titleGeneration;
    default: {
      const {
        endpoint,
        model,
        lmParameters,
        ...unhandled
      } = dto.titleGeneration;
      unhandled satisfies Record<PropertyKey, never>;

      if (endpoint === 'same_scope') {
        return exactObject<Extract<ScopedTitleGeneration, { endpoint: 'same_scope' }>>()({
          endpoint,
          model: titleModelToDomain({ model }),
          lmParameters: titleLmParametersToDomain({ dto: lmParameters }),
        });
      }

      return exactObject<Extract<ScopedTitleGeneration, { endpoint: Endpoint }>>()({
        endpoint: endpointToDomain({ dto: endpoint }),
        model: explicitTitleModelToDomain({ model }),
        lmParameters: explicitTitleLmParametersToDomain({ dto: lmParameters }),
      });
    }
    }
  }

  if (dto.autoTitleEnabled === false) {
    return 'disabled';
  }
  if (dto.autoTitleEnabled === undefined && dto.titleModelId === undefined) {
    return 'inherit';
  }

  return exactObject<Exclude<ScopedTitleGeneration, 'disabled' | 'inherit'>>()({
    endpoint: 'same_scope',
    model: modelFromLegacyTitleModelId({ titleModelId: dto.titleModelId }),
    lmParameters: EMPTY_LM_PARAMETERS,
  });
};

const settingsTitleGenerationToDto = ({
  titleGeneration,
}: {
  titleGeneration: SettingsTitleGeneration,
}): SettingsDtoV2['titleGeneration'] => {
  if (titleGeneration === 'disabled') {
    return 'disabled';
  }

  const {
    endpoint,
    model,
    lmParameters,
    ...unhandled
  } = titleGeneration;
  unhandled satisfies Record<PropertyKey, never>;

  if (endpoint === 'same_scope') {
    return exactObject<Extract<SettingsDtoV2['titleGeneration'], { endpoint: 'same_scope' }>>()({
      endpoint,
      model,
      lmParameters: titleLmParametersToDto({ lmParameters }),
    });
  }

  return exactObject<Exclude<Exclude<SettingsDtoV2['titleGeneration'], 'disabled'>, { endpoint: 'same_scope' }>>()({
    endpoint: endpointToDto({ endpoint }),
    model,
    lmParameters: explicitTitleLmParametersToDto({ lmParameters }),
  });
};

const scopedTitleGenerationToDto = ({
  titleGeneration,
}: {
  titleGeneration: ScopedTitleGeneration,
}): ChatMetaDtoV2['titleGeneration'] => {
  switch (titleGeneration) {
  case 'inherit':
  case 'disabled':
    return titleGeneration;
  default: {
    const {
      endpoint,
      model,
      lmParameters,
      ...unhandled
    } = titleGeneration;
    unhandled satisfies Record<PropertyKey, never>;

    if (endpoint === 'same_scope') {
      return exactObject<Extract<ChatMetaDtoV2['titleGeneration'], { endpoint: 'same_scope' }>>()({
        endpoint,
        model,
        lmParameters: titleLmParametersToDto({ lmParameters }),
      });
    }

    return exactObject<Exclude<Exclude<ChatMetaDtoV2['titleGeneration'], 'disabled' | 'inherit'>, { endpoint: 'same_scope' }>>()({
      endpoint: endpointToDto({ endpoint }),
      model,
      lmParameters: explicitTitleLmParametersToDto({ lmParameters }),
    });
  }
  }
};


const fakeLmToExperimentalDto = ({
  status,
}: {
  status: 'disabled' | 'enabled' | undefined,
}): 'enabled' | undefined => {
  const normalized = status ?? 'disabled';
  switch (normalized) {
  case 'disabled':
    return undefined;
  case 'enabled':
    return 'enabled';
  default: {
    const _exhaustive: never = normalized;
    throw new Error(`Unhandled fake LM setting: ${String(_exhaustive)}`);
  }
  }
};

export const toolConfigToDomain = ({
  dto,
}: {
  dto: ExperimentalToolConfigDto,
}): ToolConfig => {
  switch (dto.key) {
  case 'builtin.calculator':
  case 'builtin.choices':
  case 'builtin.wikipedia':
    return {
      key: dto.key,
      status: dto.status,
    };
  case 'builtin.wesh':
    return {
      key: dto.key,
      status: dto.status,
      naidanSysfs: {
        accessScope: dto.naidanSysfs.accessScope,
      },
    };
  default: {
    const _ex: never = dto;
    throw new Error(`Unhandled tool config DTO: ${String(_ex)}`);
  }
  }
};

export const toolConfigToDto = ({
  domain,
}: {
  domain: ToolConfig,
}): ExperimentalToolConfigDto => {
  switch (domain.key) {
  case 'builtin.calculator':
  case 'builtin.choices':
  case 'builtin.wikipedia':
    return {
      key: domain.key,
      status: domain.status,
    };
  case 'builtin.wesh':
    return {
      key: domain.key,
      status: domain.status,
      naidanSysfs: {
        accessScope: domain.naidanSysfs.accessScope,
      },
    };
  default: {
    const _ex: never = domain;
    throw new Error(`Unhandled tool config domain: ${String(_ex)}`);
  }
  }
};

const toolConfigsToDomain = ({
  toolConfigs,
}: {
  toolConfigs: ExperimentalToolConfigsDto | undefined,
}): ToolConfig[] | undefined => toolConfigs?.map(dto => toolConfigToDomain({ dto }));

const scopedChatSettingsToExperimentalDto = ({
  toolConfigs,
  llamaCppBrowser,
}: {
  toolConfigs: ToolConfig[] | undefined,
  llamaCppBrowser: Chat['llamaCppBrowser'] & ChatMeta['llamaCppBrowser'] & ChatGroup['llamaCppBrowser'],
}): ChatMetaDto['experimental'] => {
  // Account for every field declared by any of the three scopes.
  const { multimodalInput, mtp, ...unhandledBrowser } = llamaCppBrowser ?? { multimodalInput: undefined, mtp: undefined };
  unhandledBrowser satisfies Record<PropertyKey, never>;
  const { image, ...unhandledMultimodalInput } = multimodalInput ?? { image: undefined };
  unhandledMultimodalInput satisfies Record<PropertyKey, never>;
  const { mode, ...unhandledMtp } = mtp ?? { mode: undefined };
  unhandledMtp satisfies Record<PropertyKey, never>;
  if (toolConfigs === undefined && image === undefined && mode === undefined) {
    return undefined;
  }
  return {
    toolConfigs: toolConfigs?.map(domain => toolConfigToDto({ domain })),
    llamaCppBrowser: image === undefined && mode === undefined ? undefined : {
      multimodalInput: image === undefined ? undefined : { image },
      mtp: mode === undefined ? undefined : { mode },
    },
  };
};

const mountToDomain = ({ dto }: { dto: MountDto }): Mount => {
  const type = dto.type;
  switch (type) {
  case 'volume': {
    const {
      type,
      experimental: _experimental,
      volumeId,
      mountPath,
      readOnly,
      ...unhandled
    } = dto;

    unhandled satisfies Record<PropertyKey, never>;

    return exactObject<Mount>()({
      type,
      volumeId: toVolumeId({ raw: volumeId }),
      mountPath,
      readOnly,
    });
  }
  default: {
    const _ex: never = type;
    throw new Error(`Unhandled mount type: ${_ex}`);
  }
  }
};

const mountToDto = ({ domain }: { domain: Mount }): MountDto => {
  const type = domain.type;
  switch (type) {
  case 'volume': {
    const {
      type,
      volumeId,
      mountPath,
      readOnly,
      ...unhandled
    } = domain;

    unhandled satisfies Record<PropertyKey, never>;

    return exactObject<MountDto>()({
      type,
      experimental: undefined,
      volumeId: idToRaw({ id: volumeId }),
      mountPath,
      readOnly,
    });
  }
  default: {
    const _ex: never = type;
    throw new Error(`Unhandled mount type: ${_ex}`);
  }
  }
};

export const roleToDomain = ({ dto }: { dto: RoleDto }): Role => {
  switch (dto) {
  case 'user': return 'user';
  case 'assistant': return 'assistant';
  case 'system': return 'system';
  case 'tool': return 'tool';
  default: throw new Error(`Unknown role: ${dto}`);
  }
};

/**
 * Hierarchy Mappers
 */
export const hierarchyToDomain = ({ dto }: { dto: HierarchyDto }): Hierarchy => ({
  items: dto.items.map(item => {
    switch (item.type) {
    case 'chat':
      return { type: 'chat', id: toChatId({ raw: item.id }) };
    case 'chat_group':
      return {
        type: 'chat_group',
        id: toChatGroupId({ raw: item.id }),
        chat_ids: item.chat_ids.map(raw => toChatId({ raw })),
      };
    default: {
      const _ex: never = item;
      throw new Error(`Unhandled hierarchy item type: ${_ex}`);
    }
    }
  }),
});

export const hierarchyToDto = ({ domain }: { domain: Hierarchy }): HierarchyDto => ({
  items: domain.items.map(item => {
    switch (item.type) {
    case 'chat':
      return { type: 'chat', id: idToRaw({ id: item.id }) };
    case 'chat_group':
      return {
        type: 'chat_group',
        id: idToRaw({ id: item.id }),
        chat_ids: item.chat_ids.map(id => idToRaw({ id })),
      };
    default: {
      const _ex: never = item;
      throw new Error(`Unhandled hierarchy item type: ${_ex}`);
    }
    }
  }),
});

export const chatMetaToDomain = ({ dto }: { dto: ChatMetaDto }): ChatMeta => {
  const titleGeneration = scopedTitleGenerationToDomain({ dto });

  const {
    id,
    experimental,
    title,
    currentLeafId,
    updatedAt,
    createdAt,
    debugEnabled,
    endpoint,
    modelId,
    titleGeneration: _titleGeneration,
    autoTitleEnabled: _legacyAutoTitleEnabled,
    titleModelId: _legacyTitleModelId,
    originChatId,
    originMessageId,
    systemPrompt,
    lmParameters,
    mounts,
    ...unhandled
  } = dto as ChatMetaDto & {
    titleGeneration?: ChatMetaDtoV2['titleGeneration'],
    autoTitleEnabled?: boolean,
    titleModelId?: string,
  };

  unhandled satisfies Record<PropertyKey, never>;

  return exactObject<ChatMeta>()({
    id: toChatId({ raw: id }),
    title,
    groupId: undefined,
    currentLeafId: currentLeafId === undefined ? undefined : toMessageId({ raw: currentLeafId }),
    createdAt,
    updatedAt,
    debugEnabled,
    endpoint: endpoint === undefined
      ? undefined
      : endpointToDomain({ dto: endpoint }),
    modelId,
    titleGeneration,
    originChatId: originChatId === undefined ? undefined : toChatId({ raw: originChatId }),
    originMessageId: originMessageId === undefined ? undefined : toMessageId({ raw: originMessageId }),
    systemPrompt: systemPrompt as SystemPrompt | undefined,
    lmParameters: lmParametersToDomain({ dto: lmParameters }),
    mounts: mounts?.map(dto => mountToDomain({ dto })),
    toolConfigs: toolConfigsToDomain({ toolConfigs: experimental?.toolConfigs }),
    llamaCppBrowser: {
      multimodalInput: experimental?.llamaCppBrowser?.multimodalInput,
      mtp: experimental?.llamaCppBrowser?.mtp,
    },
  });
};

export function chatGroupConfigurationToDomain({ dto }: { dto: ChatGroupDto }): Omit<ChatGroup, 'items'> {
  const titleGeneration = scopedTitleGenerationToDomain({ dto });

  const {
    id,
    experimental,
    name,
    updatedAt,
    isCollapsed,
    endpoint,
    modelId,
    titleGeneration: _titleGeneration,
    autoTitleEnabled: _legacyAutoTitleEnabled,
    titleModelId: _legacyTitleModelId,
    systemPrompt,
    lmParameters,
    mounts,
    ...unhandled
  } = dto as ChatGroupDto & {
    titleGeneration?: ChatGroupDtoV2['titleGeneration'],
    autoTitleEnabled?: boolean,
    titleModelId?: string,
  };

  unhandled satisfies Record<PropertyKey, never>;

  return exactObject<Omit<ChatGroup, 'items'>>()({
    id: toChatGroupId({ raw: id }),
    name,
    isCollapsed,
    updatedAt,
    endpoint: endpoint === undefined
      ? undefined
      : endpointToDomain({ dto: endpoint }),
    modelId,
    titleGeneration,
    systemPrompt: systemPrompt as SystemPrompt | undefined,
    lmParameters: lmParametersToDomain({ dto: lmParameters }),
    mounts: mounts?.map(dto => mountToDomain({ dto })),
    toolConfigs: toolConfigsToDomain({ toolConfigs: experimental?.toolConfigs }),
    llamaCppBrowser: {
      multimodalInput: experimental?.llamaCppBrowser?.multimodalInput,
      mtp: experimental?.llamaCppBrowser?.mtp,
    },
  });
}

export const chatGroupToDto = ({ domain }: { domain: ChatGroup }): ChatGroupDto => {
  const {
    id,
    name,
    isCollapsed,
    items: _items,
    updatedAt,
    endpoint,
    modelId,
    titleGeneration,
    systemPrompt,
    lmParameters,
    mounts,
    toolConfigs,
    llamaCppBrowser,
    ...unhandled
  } = domain;

  unhandled satisfies Record<PropertyKey, never>;

  return exactObject<ChatGroupDtoV2>()({
    id: idToRaw({ id }),
    experimental: scopedChatSettingsToExperimentalDto({ toolConfigs, llamaCppBrowser }),
    name,
    updatedAt,
    isCollapsed,
    endpoint: endpoint ? endpointToDto({ endpoint }) : undefined,
    modelId,
    titleGeneration: scopedTitleGenerationToDto({
      titleGeneration: titleGeneration ?? 'inherit',
    }),
    systemPrompt,
    lmParameters: lmParametersToDto({ domain: lmParameters }),
    mounts: mounts?.map(domain => mountToDto({ domain })),
  });
};

export const lmParametersToDomain = (
  { dto }: { dto: LmParametersDto | undefined },
): LmParameters | undefined => {
  if (!dto) {
    return undefined;
  }

  const lmParameters: LmParameters = {
    ...EMPTY_LM_PARAMETERS,
    reasoning: { ...EMPTY_LM_PARAMETERS.reasoning },
  };

  // Map from the canonical domain key set rather than a hand-maintained object.
  // Adding an LM or reasoning parameter must fail typechecking here until its
  // DTO conversion is reviewed, preventing persistence omissions in refactors.
  for (const key of LM_PARAMETER_KEYS) {
    switch (key) {
    case 'temperature':
      lmParameters.temperature = dto.temperature;
      break;
    case 'topP':
      lmParameters.topP = dto.topP;
      break;
    case 'maxCompletionTokens':
      lmParameters.maxCompletionTokens = dto.maxCompletionTokens;
      break;
    case 'presencePenalty':
      lmParameters.presencePenalty = dto.presencePenalty;
      break;
    case 'frequencyPenalty':
      lmParameters.frequencyPenalty = dto.frequencyPenalty;
      break;
    case 'stop':
      lmParameters.stop = dto.stop;
      break;
    case 'reasoning':
      for (const reasoningKey of REASONING_PARAMETER_KEYS) {
        switch (reasoningKey) {
        case 'effort':
          lmParameters.reasoning.effort = dto.reasoning?.effort;
          break;
        default: {
          const _ex: never = reasoningKey;
          throw new Error(`Unhandled reasoning parameter key: ${_ex}`);
        }
        }
      }
      break;
    default: {
      const _ex: never = key;
      throw new Error(`Unhandled LM parameter key: ${_ex}`);
    }
    }
  }

  return normalizeLmParameters({ lmParameters });
};

export const lmParametersToDto = (
  { domain }: { domain: LmParameters | undefined },
): LmParametersDto | undefined => {
  const normalized = normalizeLmParameters({ lmParameters: domain });
  if (normalized === undefined) {
    return undefined;
  }

  const reasoningDto: NonNullable<LmParametersDto['reasoning']> = { effort: undefined };
  const dto: LmParametersDto = {
    temperature: undefined,
    topP: undefined,
    maxCompletionTokens: undefined,
    presencePenalty: undefined,
    frequencyPenalty: undefined,
    stop: undefined,
    reasoning: reasoningDto,
  };

  // DTO fields are optional, so an object literal alone would not reveal a new
  // domain parameter that was forgotten here. Keep this exhaustive traversal as
  // a compile-time review gate for every persisted LM and reasoning parameter.
  for (const key of LM_PARAMETER_KEYS) {
    switch (key) {
    case 'temperature':
      dto.temperature = normalized.temperature;
      break;
    case 'topP':
      dto.topP = normalized.topP;
      break;
    case 'maxCompletionTokens':
      dto.maxCompletionTokens = normalized.maxCompletionTokens;
      break;
    case 'presencePenalty':
      dto.presencePenalty = normalized.presencePenalty;
      break;
    case 'frequencyPenalty':
      dto.frequencyPenalty = normalized.frequencyPenalty;
      break;
    case 'stop':
      dto.stop = normalized.stop;
      break;
    case 'reasoning':
      for (const reasoningKey of REASONING_PARAMETER_KEYS) {
        switch (reasoningKey) {
        case 'effort':
          reasoningDto.effort = normalized.reasoning.effort;
          break;
        default: {
          const _ex: never = reasoningKey;
          throw new Error(`Unhandled reasoning parameter key: ${_ex}`);
        }
        }
      }
      break;
    default: {
      const _ex: never = key;
      throw new Error(`Unhandled LM parameter key: ${_ex}`);
    }
    }
  }

  return dto;
};

type ExperimentalEndpointDto = NonNullable<Extract<EndpointDto, { type: 'experimental_type' }>['experimental']>;

export const endpointToDomain = ({ dto }: { dto: EndpointDto }): Endpoint => {
  switch (dto.type) {
  case 'openai':
  case 'ollama': {
    const {
      type,
      experimental: _experimental,
      url,
      httpHeaders,
      ...unhandled
    } = dto;

    unhandled satisfies Record<PropertyKey, never>;

    return exactObject<Extract<Endpoint, { type: 'openai' | 'ollama' }>>()({
      type,
      url,
      httpHeaders: httpHeaders?.map(([name, value]): [name: string, value: Secret<string>] => [name, Secret.from({ value })]),
    });
  }
  case 'transformers_js': {
    const {
      type,
      experimental: _experimental,
      ...unhandled
    } = dto;

    unhandled satisfies Record<PropertyKey, never>;

    return exactObject<Extract<Endpoint, { type: 'transformers_js' }>>()({ type });
  }
  case 'llama_cpp_browser': {
    const { type, experimental: _experimental, ...unhandled } = dto;
    unhandled satisfies Record<PropertyKey, never>;
    return exactObject<Extract<Endpoint, { type: 'llama_cpp_browser' }>>()({ type });
  }
  case 'experimental_type': {
    const {
      type: _type,
      experimental,
      ...unhandled
    } = dto;

    unhandled satisfies Record<PropertyKey, never>;

    const { endpoint, unreadable, ...unhandledExperimental } = experimental ?? { endpoint: undefined, unreadable: undefined };
    unhandledExperimental satisfies Record<PropertyKey, never>;
    if (endpoint !== undefined) {
      switch (endpoint.type) {
      case 'naidan_rpc': {
        const { type, registrationId, ...rest } = endpoint;
        rest satisfies Record<PropertyKey, never>;
        if (registrationId !== undefined && !/^[A-Za-z0-9_-]{8,128}$/.test(registrationId)) {
          return { type: 'unsupported_experimental_endpoint', persistedType: type };
        }
        return exactObject<Extract<Endpoint, { type: 'naidan_rpc' }>>()({
          type,
          registrationId: registrationId === undefined ? undefined : toNaidanRpcRegistrationId({ raw: registrationId }),
        });
      }
      case 'browser_provided_lm': {
        const { type, ...unhandledEndpoint } = endpoint;
        unhandledEndpoint satisfies Record<PropertyKey, never>;
        return exactObject<Extract<Endpoint, { type: 'browser_provided_lm' }>>()({ type });
      }
      case 'llama_cpp_browser': {
        const { type, ...unhandledEndpoint } = endpoint;
        unhandledEndpoint satisfies Record<PropertyKey, never>;
        return exactObject<Extract<Endpoint, { type: 'llama_cpp_browser' }>>()({ type });
      }
      default: {
        const _ex: never = endpoint;
        throw new Error(`Unhandled experimental endpoint: ${String(_ex)}`);
      }
      }
    }
    const unreadableEndpoint = unreadable?.endpoint;
    const persistedType = typeof unreadableEndpoint === 'object' && unreadableEndpoint !== null
      && 'type' in unreadableEndpoint && typeof unreadableEndpoint.type === 'string'
      ? unreadableEndpoint.type : undefined;
    return exactObject<Extract<Endpoint, { type: 'unsupported_experimental_endpoint' }>>()({
      type: 'unsupported_experimental_endpoint',
      persistedType,
    });
  }
  default: {
    const _ex: never = dto;
    throw new Error(`Unhandled endpoint DTO: ${String(_ex)}`);
  }
  }
};

export const endpointToDto = ({ endpoint }: { endpoint: Endpoint }): EndpointDto => {
  switch (endpoint.type) {
  case 'naidan_rpc': {
    const { type, registrationId, ...rest } = endpoint;
    rest satisfies Record<PropertyKey, never>;
    const payload = exactObject<Extract<NonNullable<ExperimentalEndpointDto['endpoint']>, { type: 'naidan_rpc' }>>()({
      type,
      registrationId: registrationId === undefined ? undefined : idToRaw({ id: registrationId }),
    });
    return exactObject<Extract<EndpointDto, { type: 'experimental_type' }>>()({
      type: 'experimental_type',
      experimental: { endpoint: payload, unreadable: undefined },
    });
  }
  case 'openai':
  case 'ollama': {
    const {
      type,
      url,
      httpHeaders,
      ...unhandled
    } = endpoint;

    unhandled satisfies Record<PropertyKey, never>;

    return exactObject<Extract<EndpointDto, { type: 'openai' | 'ollama' }>>()({
      type,
      experimental: undefined,
      url,
      httpHeaders: httpHeaders?.map(([name, value]): [string, string] => [name, value.reveal()]),
    });
  }
  case 'transformers_js': {
    const {
      type,
      ...unhandled
    } = endpoint;

    unhandled satisfies Record<PropertyKey, never>;

    return exactObject<Extract<EndpointDto, { type: 'transformers_js' }>>()({
      type,
      experimental: undefined,
    });
  }
  case 'llama_cpp_browser': {
    const { type, ...unhandled } = endpoint;
    unhandled satisfies Record<PropertyKey, never>;
    return exactObject<Extract<EndpointDto, { type: 'llama_cpp_browser' }>>()({ type, experimental: undefined });
  }
  case 'browser_provided_lm': {
    const { type, ...unhandled } = endpoint;
    unhandled satisfies Record<PropertyKey, never>;
    const payload = exactObject<Extract<NonNullable<ExperimentalEndpointDto['endpoint']>, { type: 'browser_provided_lm' }>>()({ type });
    const experimental = exactObject<ExperimentalEndpointDto>()({ endpoint: payload, unreadable: undefined });
    return exactObject<Extract<EndpointDto, { type: 'experimental_type' }>>()({ type: 'experimental_type', experimental });
  }
  case 'unsupported_experimental_endpoint': {
    const {
      type: _type,
      persistedType: _persistedType,
      ...unhandled
    } = endpoint;

    unhandled satisfies Record<PropertyKey, never>;

    return exactObject<Extract<EndpointDto, { type: 'experimental_type' }>>()({
      type: 'experimental_type',
      experimental: undefined,
    });
  }
  default: {
    const _ex: never = endpoint;
    throw new Error(`Unhandled endpoint: ${String(_ex)}`);
  }
  }
};

type AttachmentDtoV2 = Extract<AttachmentDto, { binaryObjectId: string }>;

const attachmentToDomain = ({ dto }: { dto: AttachmentDto }): Attachment => {
  if ('binaryObjectId' in dto) {
    // V2
    const {
      id,
      experimental: _experimental,
      binaryObjectId,
      name,
      status,
      ...unhandled
    } = dto;

    unhandled satisfies Record<PropertyKey, never>;

    const base = {
      id: toAttachmentId({ raw: id }),
      binaryObjectId: toBinaryObjectId({ raw: binaryObjectId }),
      originalName: name,
      // Metadata will be hydrated by the StorageProvider
      mimeType: 'application/octet-stream',
      size: 0,
      uploadedAt: Date.now(),
    };

    switch (status) {
    case 'persisted':
      return exactObject<Extract<Attachment, { status: 'persisted' }>>()({ ...base, status });
    case 'missing':
      return exactObject<Extract<Attachment, { status: 'missing' }>>()({ ...base, status });
    case 'memory':
      // Persisted V2 memory attachments can be reconstructed only as metadata here;
      // the provider may reattach the in-memory blob from its separate blob cache.
      return { ...base, status } as unknown as Attachment;
    default: {
      const _ex: never = status;
      throw new Error(`Unhandled attachment status: ${_ex}`);
    }
    }
  } else {
    // V1 (Legacy)
    const {
      id,
      experimental: _experimental,
      originalName,
      mimeType,
      size,
      uploadedAt,
      status,
      ...unhandled
    } = dto;

    unhandled satisfies Record<PropertyKey, never>;

    const base = {
      id: toAttachmentId({ raw: id }),
      binaryObjectId: toBinaryObjectId({ raw: id }), // Legacy use id as binaryObjectId
      originalName,
      mimeType,
      size,
      uploadedAt,
    };

    switch (status) {
    case 'persisted':
      return exactObject<Extract<Attachment, { status: 'persisted' }>>()({ ...base, status });
    case 'missing':
      return exactObject<Extract<Attachment, { status: 'missing' }>>()({ ...base, status });
    case 'memory':
      // Legacy memory attachments likewise depend on the provider blob cache.
      return { ...base, status } as unknown as Attachment;
    default: {
      const _ex: never = status;
      throw new Error(`Unhandled attachment status: ${_ex}`);
    }
    }
  }
};

const attachmentToDto = ({ domain }: { domain: Attachment }): AttachmentDtoV2 => {
  const toDto = ({ id, binaryObjectId, originalName, status }: {
    id: Attachment['id'],
    binaryObjectId: Attachment['binaryObjectId'],
    originalName: string,
    status: Attachment['status'],
  }): AttachmentDtoV2 => exactObject<AttachmentDtoV2>()({
    id: idToRaw({ id }),
    experimental: undefined,
    binaryObjectId: idToRaw({ id: binaryObjectId }),
    name: originalName,
    status,
  });

  switch (domain.status) {
  case 'persisted':
  case 'missing': {
    const {
      id,
      binaryObjectId,
      originalName,
      mimeType: _mimeType,
      size: _size,
      uploadedAt: _uploadedAt,
      status,
      ...unhandled
    } = domain;

    unhandled satisfies Record<PropertyKey, never>;

    return toDto({ id, binaryObjectId, originalName, status });
  }
  case 'memory': {
    const {
      id,
      binaryObjectId,
      originalName,
      mimeType: _mimeType,
      size: _size,
      uploadedAt: _uploadedAt,
      status,
      blob: _blob,
      ...unhandled
    } = domain;

    unhandled satisfies Record<PropertyKey, never>;

    return toDto({ id, binaryObjectId, originalName, status });
  }
  default: {
    const _ex: never = domain;
    throw new Error(`Unhandled attachment status: ${(_ex as { status: string }).status}`);
  }
  }
};

const toolCallToDomain = ({ dto }: { dto: ToolCallDto }): ToolCall => {
  const {
    id,
    experimental: _experimental,
    type,
    function: functionDto,
    ...unhandled
  } = dto;

  unhandled satisfies Record<PropertyKey, never>;

  const {
    name,
    experimental: _functionExperimental,
    arguments: rawArguments,
    ...unhandledFunction
  } = functionDto;

  unhandledFunction satisfies Record<PropertyKey, never>;

  return exactObject<ToolCall>()({
    id: toToolCallId({ raw: id }),
    type,
    function: exactObject<ToolCall['function']>()({
      name,
      arguments: rawArguments,
    }),
  });
};

const toolCallToDto = ({ domain }: { domain: ToolCall }): ToolCallDto => {
  const {
    id,
    type,
    function: functionDomain,
    ...unhandled
  } = domain;

  unhandled satisfies Record<PropertyKey, never>;

  const {
    name,
    arguments: rawArguments,
    ...unhandledFunction
  } = functionDomain;

  unhandledFunction satisfies Record<PropertyKey, never>;

  return exactObject<ToolCallDto>()({
    id: idToRaw({ id }),
    experimental: undefined,
    type,
    function: exactObject<ToolCallDto['function']>()({
      name,
      experimental: undefined,
      arguments: rawArguments,
    }),
  });
};

const textOrBinaryObjectToDomain = ({ dto }: { dto: TextOrBinaryObjectDto }): TextOrBinaryObject => {
  switch (dto.type) {
  case 'text': {
    const {
      type,
      text,
      experimental: _experimental,
      ...unhandled
    } = dto;

    unhandled satisfies Record<PropertyKey, never>;

    return exactObject<Extract<TextOrBinaryObject, { type: 'text' }>>()({ type, text });
  }
  case 'binary_object': {
    const {
      type,
      id,
      experimental: _experimental,
      ...unhandled
    } = dto;

    unhandled satisfies Record<PropertyKey, never>;

    return exactObject<Extract<TextOrBinaryObject, { type: 'binary_object' }>>()({
      type,
      id: toBinaryObjectId({ raw: id }),
    });
  }
  default: {
    const _ex: never = dto;
    throw new Error(`Unhandled text or binary object DTO: ${(_ex as { type: string }).type}`);
  }
  }
};

const textOrBinaryObjectToDto = ({ domain }: { domain: TextOrBinaryObject }): TextOrBinaryObjectDto => {
  switch (domain.type) {
  case 'text': {
    const {
      type,
      text,
      ...unhandled
    } = domain;

    unhandled satisfies Record<PropertyKey, never>;

    return exactObject<Extract<TextOrBinaryObjectDto, { type: 'text' }>>()({
      type,
      experimental: undefined,
      text,
    });
  }
  case 'binary_object': {
    const {
      type,
      id,
      ...unhandled
    } = domain;

    unhandled satisfies Record<PropertyKey, never>;

    return exactObject<Extract<TextOrBinaryObjectDto, { type: 'binary_object' }>>()({
      type,
      experimental: undefined,
      id: idToRaw({ id }),
    });
  }
  default: {
    const _ex: never = domain;
    throw new Error(`Unhandled text or binary object: ${(_ex as { type: string }).type}`);
  }
  }
};

const toolExecutionResultToDomain = ({ dto }: { dto: ToolExecutionResultDto }): ToolExecutionResult => {
  switch (dto.status) {
  case 'executing': {
    const {
      toolCallId,
      status,
      experimental: _experimental,
      ...unhandled
    } = dto;

    unhandled satisfies Record<PropertyKey, never>;

    return exactObject<Extract<ToolExecutionResult, { status: 'executing' }>>()({
      toolCallId: toToolCallId({ raw: toolCallId }),
      status,
    });
  }
  case 'success': {
    const {
      toolCallId,
      status,
      experimental: _experimental,
      content,
      ...unhandled
    } = dto;

    unhandled satisfies Record<PropertyKey, never>;

    return exactObject<Extract<ToolExecutionResult, { status: 'success' }>>()({
      toolCallId: toToolCallId({ raw: toolCallId }),
      status,
      content: textOrBinaryObjectToDomain({ dto: content }),
    });
  }
  case 'error': {
    const {
      toolCallId,
      status,
      experimental: _experimental,
      error,
      ...unhandled
    } = dto;

    unhandled satisfies Record<PropertyKey, never>;

    const {
      code,
      experimental: _errorExperimental,
      message,
      ...unhandledError
    } = error;

    unhandledError satisfies Record<PropertyKey, never>;

    return exactObject<Extract<ToolExecutionResult, { status: 'error' }>>()({
      toolCallId: toToolCallId({ raw: toolCallId }),
      status,
      error: exactObject<Extract<ToolExecutionResult, { status: 'error' }>['error']>()({
        code,
        message: textOrBinaryObjectToDomain({ dto: message }),
      }),
    });
  }
  default: {
    const _ex: never = dto;
    throw new Error(`Unhandled tool execution result status: ${(_ex as { status: string }).status}`);
  }
  }
};

const toolExecutionResultToDto = ({ domain }: { domain: ToolExecutionResult }): ToolExecutionResultDto => {
  switch (domain.status) {
  case 'executing': {
    const {
      toolCallId,
      status,
      ...unhandled
    } = domain;

    unhandled satisfies Record<PropertyKey, never>;

    return exactObject<Extract<ToolExecutionResultDto, { status: 'executing' }>>()({
      toolCallId: idToRaw({ id: toolCallId }),
      status,
      experimental: undefined,
    });
  }
  case 'success': {
    const {
      toolCallId,
      status,
      content,
      ...unhandled
    } = domain;

    unhandled satisfies Record<PropertyKey, never>;

    return exactObject<Extract<ToolExecutionResultDto, { status: 'success' }>>()({
      toolCallId: idToRaw({ id: toolCallId }),
      status,
      experimental: undefined,
      content: textOrBinaryObjectToDto({ domain: content }),
    });
  }
  case 'error': {
    const {
      toolCallId,
      status,
      error,
      ...unhandled
    } = domain;

    unhandled satisfies Record<PropertyKey, never>;

    const {
      code,
      message,
      ...unhandledError
    } = error;

    unhandledError satisfies Record<PropertyKey, never>;

    return exactObject<Extract<ToolExecutionResultDto, { status: 'error' }>>()({
      toolCallId: idToRaw({ id: toolCallId }),
      status,
      experimental: undefined,
      error: exactObject<Extract<ToolExecutionResultDto, { status: 'error' }>['error']>()({
        code,
        experimental: undefined,
        message: textOrBinaryObjectToDto({ domain: message }),
      }),
    });
  }
  default: {
    const _ex: never = domain;
    throw new Error(`Unhandled tool execution result status: ${(_ex as { status: string }).status}`);
  }
  }
};

const messageNodeRepliesToDomain = ({ replies }: { replies: MessageNodeDto['replies'] }): MessageBranch => {
  const { items, experimental: _experimental, ...unhandled } = replies;
  unhandled satisfies Record<PropertyKey, never>;
  return exactObject<MessageBranch>()({ items: items.map(dto => messageNodeToDomain({ dto })) });
};

const messageNodeRepliesToDto = ({ replies }: { replies: MessageBranch }): MessageBranchDtoV2 => {
  const { items, ...unhandled } = replies;
  unhandled satisfies Record<PropertyKey, never>;
  return exactObject<MessageBranchDtoV2>()({
    items: items.map(domain => messageNodeToDto({ domain })),
    experimental: undefined,
  });
};

// Legacy records remain readable without rewriting them until the ordinary save path.
const legacyMessageNodeToDomain = ({ dto }: { dto: MessageNodeDtoV1 }): MessageNode => {
  switch (dto.role) {
  case 'user': {
    const { id, role, content, attachments, timestamp, thinking: _thinking, modelId: _modelId, lmParameters, toolCalls: _toolCalls, results: _results, parts: _parts, replies, experimental: _experimental , ...unhandled } = dto;
    unhandled satisfies Record<PropertyKey, never>;
    const parts: UserMessageNode['parts'] = [];
    parts.push({ type: 'text', text: content, completeness: 'complete' });
    attachments?.forEach(attachment => parts.push({ type: 'attachment', attachment: attachmentToDomain({ dto: attachment }) }));
    return exactObject<UserMessageNode>()({
      id: toMessageId({ raw: id }),
      role,
      createdAt: timestamp,
      parts,
      modelId: undefined,
      lmParameters: lmParametersToDomain({ dto: lmParameters }),
      replies: messageNodeRepliesToDomain({ replies }),
    });
  }
  case 'assistant': {
    const { id, role, content, attachments: _attachments, timestamp, thinking, modelId, lmParameters, toolCalls, results: _results, parts: _parts, replies, experimental: _experimental , ...unhandled } = dto;
    unhandled satisfies Record<PropertyKey, never>;
    const parts: AssistantMessageNode['parts'] = [];
    if (thinking !== undefined) {
      parts.push({ type: 'reasoning', text: thinking, completeness: 'complete' });
    }
    parts.push({ type: 'text', text: content, completeness: 'complete' });
    toolCalls?.forEach(call => parts.push({ type: 'tool_call', toolCall: toolCallToDomain({ dto: call }) }));
    return exactObject<AssistantMessageNode>()({
      id: toMessageId({ raw: id }),
      role,
      createdAt: timestamp,
      parts,
      modelId: modelId,
      lmParameters: lmParametersToDomain({ dto: lmParameters }),
      interruption: undefined,
      replies: messageNodeRepliesToDomain({ replies }),
    });
  }
  case 'system': {
    const { id, role, content, attachments: _attachments, timestamp, thinking: _thinking, modelId: _modelId, lmParameters: _lmParameters, toolCalls: _toolCalls, results: _results, parts: _parts, replies, experimental: _experimental , ...unhandled } = dto;
    unhandled satisfies Record<PropertyKey, never>;
    const parts: SystemMessageNode['parts'] = [];
    parts.push({ type: 'text', text: content, completeness: 'complete' });
    return exactObject<SystemMessageNode>()({
      id: toMessageId({ raw: id }),
      role,
      createdAt: timestamp,
      parts,
      modelId: undefined,
      lmParameters: undefined,
      replies: messageNodeRepliesToDomain({ replies }),
    });
  }
  case 'tool': {
    const { id, role, content: _content, attachments: _attachments, timestamp, thinking: _thinking, modelId: _modelId, lmParameters: _lmParameters, toolCalls: _toolCalls, results, parts: _parts, replies, experimental: _experimental , ...unhandled } = dto;
    unhandled satisfies Record<PropertyKey, never>;
    const parts: ToolMessageNode['parts'] = [];
    results.forEach(result => parts.push({ type: 'tool_result', result: toolExecutionResultToDomain({ dto: result }) }));
    return exactObject<ToolMessageNode>()({
      id: toMessageId({ raw: id }),
      role,
      createdAt: timestamp,
      parts,
      modelId: undefined,
      lmParameters: undefined,
      replies: messageNodeRepliesToDomain({ replies }),
    });
  }
  default: {
    const _ex: never = dto;
    throw new Error(`Unhandled legacy message: ${_ex}`);
  }
  }
};

export const messageNodeToDomain = ({ dto }: { dto: MessageNodeDto }): MessageNode => {
  // The schema rejects a present but invalid parts key before this boundary.
  if (dto.parts === undefined) {
    return legacyMessageNodeToDomain({ dto });
  }
  switch (dto.role) {
  case 'user': {
    const { id, role, createdAt, modelId: _modelId, lmParameters, parts, replies, experimental: _experimental, ...unhandled } = dto;
    unhandled satisfies Record<PropertyKey, never>;
    return exactObject<UserMessageNode>()({
      id: toMessageId({ raw: id }),
      role,
      createdAt,
      modelId: undefined,
      lmParameters: lmParametersToDomain({ dto: lmParameters }),
      parts: parts.map((part): UserMessageNode['parts'][number] => {
        switch (part.type) {
        case 'text': {
          const { type, text, completeness, experimental: _partExperimental, ...unhandledPart } = part;
          unhandledPart satisfies Record<PropertyKey, never>;
          return exactObject<Extract<UserMessageNode['parts'][number], { type: 'text' }>>()({ type, text, completeness: completeness ?? 'complete' });
        }
        case 'attachment': {
          const { type, attachment, experimental: _partExperimental, ...unhandledPart } = part;
          unhandledPart satisfies Record<PropertyKey, never>;
          return exactObject<Extract<UserMessageNode['parts'][number], { type: 'attachment' }>>()({ type, attachment: attachmentToDomain({ dto: attachment }) });
        }
        default: {
          const _ex: never = part;
          throw new Error(`Unhandled message part: ${_ex}`);
        }
        }
      }),
      replies: messageNodeRepliesToDomain({ replies }),
    });
  }
  case 'assistant': {
    const { id, role, createdAt, modelId, lmParameters, parts, interruption, replies, experimental: _experimental, ...unhandled } = dto;
    unhandled satisfies Record<PropertyKey, never>;
    let recordedInterruption: AssistantMessageNode['interruption'];
    if (interruption !== undefined) {
      switch (interruption.type) {
      case 'cancelled': {
        const { type, experimental: _interruptionExperimental, ...unhandledInterruption } = interruption;
        unhandledInterruption satisfies Record<PropertyKey, never>;
        recordedInterruption = { type };
        break;
      }
      case 'error': {
        const { type, message, experimental: _interruptionExperimental, ...unhandledInterruption } = interruption;
        unhandledInterruption satisfies Record<PropertyKey, never>;
        recordedInterruption = { type, message };
        break;
      }
      default: {
        const _ex: never = interruption;
        throw new Error(`Unhandled interruption: ${_ex}`);
      }
      }
    }
    return exactObject<AssistantMessageNode>()({
      id: toMessageId({ raw: id }),
      role,
      createdAt,
      modelId: modelId,
      lmParameters: lmParametersToDomain({ dto: lmParameters }),
      interruption: recordedInterruption,
      parts: parts.map((part): AssistantMessageNode['parts'][number] => {
        switch (part.type) {
        case 'reasoning': {
          const { type, text, completeness, experimental: _partExperimental, ...unhandledPart } = part;
          unhandledPart satisfies Record<PropertyKey, never>;
          return exactObject<Extract<AssistantMessageNode['parts'][number], { type: 'reasoning' }>>()({ type, text, completeness: completeness ?? 'complete' });
        }
        case 'text': {
          const { type, text, completeness, experimental: _partExperimental, ...unhandledPart } = part;
          unhandledPart satisfies Record<PropertyKey, never>;
          return exactObject<Extract<AssistantMessageNode['parts'][number], { type: 'text' }>>()({ type, text, completeness: completeness ?? 'complete' });
        }
        case 'tool_call': {
          const { type, toolCall, experimental: _partExperimental, ...unhandledPart } = part;
          unhandledPart satisfies Record<PropertyKey, never>;
          return exactObject<Extract<AssistantMessageNode['parts'][number], { type: 'tool_call' }>>()({ type, toolCall: toolCallToDomain({ dto: toolCall }) });
        }
        default: {
          const _ex: never = part;
          throw new Error(`Unhandled message part: ${_ex}`);
        }
        }
      }),
      replies: messageNodeRepliesToDomain({ replies }),
    });
  }
  case 'system': {
    const { id, role, createdAt, modelId: _modelId, lmParameters: _lmParameters, parts, replies, experimental: _experimental, ...unhandled } = dto;
    unhandled satisfies Record<PropertyKey, never>;
    return exactObject<SystemMessageNode>()({
      id: toMessageId({ raw: id }),
      role,
      createdAt,
      modelId: undefined,
      lmParameters: undefined,
      parts: parts.map((part): SystemMessageNode['parts'][number] => {
        switch (part.type) {
        case 'text': {
          const { type, text, completeness, experimental: _partExperimental, ...unhandledPart } = part;
          unhandledPart satisfies Record<PropertyKey, never>;
          return exactObject<Extract<SystemMessageNode['parts'][number], { type: 'text' }>>()({ type, text, completeness: completeness ?? 'complete' });
        }
        default: {
          const _ex: never = part.type;
          throw new Error(`Unhandled message part: ${_ex}`);
        }
        }
      }),
      replies: messageNodeRepliesToDomain({ replies }),
    });
  }
  case 'tool': {
    const { id, role, createdAt, modelId: _modelId, lmParameters: _lmParameters, parts, replies, experimental: _experimental, ...unhandled } = dto;
    unhandled satisfies Record<PropertyKey, never>;
    return exactObject<ToolMessageNode>()({
      id: toMessageId({ raw: id }),
      role,
      createdAt,
      modelId: undefined,
      lmParameters: undefined,
      parts: parts.map((part): ToolMessageNode['parts'][number] => {
        switch (part.type) {
        case 'tool_result': {
          const { type, result, experimental: _partExperimental, ...unhandledPart } = part;
          unhandledPart satisfies Record<PropertyKey, never>;
          return exactObject<Extract<ToolMessageNode['parts'][number], { type: 'tool_result' }>>()({ type, result: toolExecutionResultToDomain({ dto: result }) });
        }
        default: {
          const _ex: never = part.type;
          throw new Error(`Unhandled message part: ${_ex}`);
        }
        }
      }),
      replies: messageNodeRepliesToDomain({ replies }),
    });
  }
  default: {
    const _ex: never = dto;
    throw new Error(`Unhandled message: ${_ex}`);
  }
  }
};

const messagePartCompletenessToDto = ({ completeness }: {
  completeness: 'complete' | 'partial',
}): undefined | 'partial' => {
  switch (completeness) {
  case 'complete': return undefined;
  case 'partial': return 'partial';
  default: {
    const _ex: never = completeness;
    throw new Error(`Unhandled completeness: ${_ex}`);
  }
  }
};

// Writes always use V2, including unselected descendants of the saved chat.
export const messageNodeToDto = ({ domain }: { domain: MessageNode }): MessageNodeDtoV2 => {
  switch (domain.role) {
  case 'user': {
    const { id, role, createdAt, modelId: _modelId, lmParameters, parts, replies, ...unhandled } = domain;
    unhandled satisfies Record<PropertyKey, never>;
    return exactObject<Extract<MessageNodeDtoV2, { role: 'user' }>>()({
      id: idToRaw({ id }),
      role,
      createdAt,
      modelId: undefined,
      lmParameters: lmParametersToDto({ domain: lmParameters }),
      parts: parts.map((part): Extract<MessageNodeDtoV2, { role: 'user' }>['parts'][number] => {
        switch (part.type) {
        case 'text': {
          const { type, text, completeness, ...unhandledPart } = part;
          unhandledPart satisfies Record<PropertyKey, never>;
          return exactObject<Extract<Extract<MessageNodeDtoV2, { role: 'user' }>['parts'][number], { type: 'text' }>>()({ type, text, completeness: messagePartCompletenessToDto({ completeness }), experimental: undefined });
        }
        case 'attachment': {
          const { type, attachment, ...unhandledPart } = part;
          unhandledPart satisfies Record<PropertyKey, never>;
          return exactObject<Extract<Extract<MessageNodeDtoV2, { role: 'user' }>['parts'][number], { type: 'attachment' }>>()({ type, attachment: attachmentToDto({ domain: attachment }), experimental: undefined });
        }
        default: {
          const _ex: never = part;
          throw new Error(`Unhandled message part: ${_ex}`);
        }
        }
      }),
      replies: messageNodeRepliesToDto({ replies }),
      experimental: undefined,
    });
  }
  case 'assistant': {
    const { id, role, createdAt, modelId, lmParameters, parts, interruption, replies, ...unhandled } = domain;
    unhandled satisfies Record<PropertyKey, never>;
    let recordedInterruption: Extract<MessageNodeDtoV2, { role: 'assistant' }>['interruption'];
    if (interruption !== undefined) {
      switch (interruption.type) {
      case 'cancelled': {
        const { type, ...unhandledInterruption } = interruption;
        unhandledInterruption satisfies Record<PropertyKey, never>;
        recordedInterruption = { type, experimental: undefined };
        break;
      }
      case 'error': {
        const { type, message, ...unhandledInterruption } = interruption;
        unhandledInterruption satisfies Record<PropertyKey, never>;
        // Persist the recorded text; a later UI locale does not retranslate it.
        recordedInterruption = { type, message, experimental: undefined };
        break;
      }
      default: {
        const _ex: never = interruption;
        throw new Error(`Unhandled interruption: ${_ex}`);
      }
      }
    }
    return exactObject<Extract<MessageNodeDtoV2, { role: 'assistant' }>>()({
      id: idToRaw({ id }),
      role,
      createdAt,
      modelId: modelId,
      lmParameters: lmParametersToDto({ domain: lmParameters }),
      interruption: recordedInterruption,
      parts: parts.map((part): Extract<MessageNodeDtoV2, { role: 'assistant' }>['parts'][number] => {
        switch (part.type) {
        case 'reasoning': {
          const { type, text, completeness, ...unhandledPart } = part;
          unhandledPart satisfies Record<PropertyKey, never>;
          return exactObject<Extract<Extract<MessageNodeDtoV2, { role: 'assistant' }>['parts'][number], { type: 'reasoning' }>>()({ type, text, completeness: messagePartCompletenessToDto({ completeness }), experimental: undefined });
        }
        case 'text': {
          const { type, text, completeness, ...unhandledPart } = part;
          unhandledPart satisfies Record<PropertyKey, never>;
          return exactObject<Extract<Extract<MessageNodeDtoV2, { role: 'assistant' }>['parts'][number], { type: 'text' }>>()({ type, text, completeness: messagePartCompletenessToDto({ completeness }), experimental: undefined });
        }
        case 'tool_call': {
          const { type, toolCall, ...unhandledPart } = part;
          unhandledPart satisfies Record<PropertyKey, never>;
          return exactObject<Extract<Extract<MessageNodeDtoV2, { role: 'assistant' }>['parts'][number], { type: 'tool_call' }>>()({ type, toolCall: toolCallToDto({ domain: toolCall }), experimental: undefined });
        }
        default: {
          const _ex: never = part;
          throw new Error(`Unhandled message part: ${_ex}`);
        }
        }
      }),
      replies: messageNodeRepliesToDto({ replies }),
      experimental: undefined,
    });
  }
  case 'system': {
    const { id, role, createdAt, modelId: _modelId, lmParameters: _lmParameters, parts, replies, ...unhandled } = domain;
    unhandled satisfies Record<PropertyKey, never>;
    return exactObject<Extract<MessageNodeDtoV2, { role: 'system' }>>()({
      id: idToRaw({ id }),
      role,
      createdAt,
      modelId: undefined,
      lmParameters: undefined,
      parts: parts.map((part): Extract<MessageNodeDtoV2, { role: 'system' }>['parts'][number] => {
        switch (part.type) {
        case 'text': {
          const { type, text, completeness, ...unhandledPart } = part;
          unhandledPart satisfies Record<PropertyKey, never>;
          return exactObject<Extract<Extract<MessageNodeDtoV2, { role: 'system' }>['parts'][number], { type: 'text' }>>()({ type, text, completeness: messagePartCompletenessToDto({ completeness }), experimental: undefined });
        }
        default: {
          const _ex: never = part.type;
          throw new Error(`Unhandled message part: ${_ex}`);
        }
        }
      }),
      replies: messageNodeRepliesToDto({ replies }),
      experimental: undefined,
    });
  }
  case 'tool': {
    const { id, role, createdAt, modelId: _modelId, lmParameters: _lmParameters, parts, replies, ...unhandled } = domain;
    unhandled satisfies Record<PropertyKey, never>;
    return exactObject<Extract<MessageNodeDtoV2, { role: 'tool' }>>()({
      id: idToRaw({ id }),
      role,
      createdAt,
      modelId: undefined,
      lmParameters: undefined,
      parts: parts.map((part): Extract<MessageNodeDtoV2, { role: 'tool' }>['parts'][number] => {
        switch (part.type) {
        case 'tool_result': {
          const { type, result, ...unhandledPart } = part;
          unhandledPart satisfies Record<PropertyKey, never>;
          return exactObject<Extract<Extract<MessageNodeDtoV2, { role: 'tool' }>['parts'][number], { type: 'tool_result' }>>()({ type, result: toolExecutionResultToDto({ domain: result }), experimental: undefined });
        }
        default: {
          const _ex: never = part.type;
          throw new Error(`Unhandled message part: ${_ex}`);
        }
        }
      }),
      replies: messageNodeRepliesToDto({ replies }),
      experimental: undefined,
    });
  }
  default: {
    const _ex: never = domain;
    throw new Error(`Unhandled message: ${_ex}`);
  }
  }
};

function migrateFlatMessagesToTree({ messages }: { messages: unknown[] }): MessageBranch {
  const nodes = messages.map(message => {
    if (typeof message !== 'object' || message === null || Array.isArray(message)) {
      throw new Error('Invalid legacy flat message');
    }
    // Validate the old payload instead of casting unknown input to a message type.
    const dto = MessageNodeDtoV1Schema.parse({ ...message, replies: { items: [] } });
    const node = legacyMessageNodeToDomain({ dto });
    switch (node.role) {
    case 'tool': throw new Error('Tool role migration not implemented for legacy messages');
    case 'system': break;
    case 'user':
    case 'assistant':
      if (node.lmParameters === undefined) {
        node.lmParameters = { ...EMPTY_LM_PARAMETERS, reasoning: { effort: undefined } };
      }
      break;
    default: {
      const _ex: never = node;
      throw new Error(`Unhandled legacy message: ${_ex}`);
    }
    }
    return node;
  });
  for (let i = 0; i < nodes.length - 1; i++) {
    const current = nodes[i];
    const next = nodes[i + 1];
    if (current && next) {
      current.replies.items.push(next);
    }
  }
  return { items: nodes[0] ? [nodes[0]] : [] };
}

export const chatToDomain = ({ dto }: { dto: ChatDto }): Chat => {
  const titleGeneration = scopedTitleGenerationToDomain({ dto });

  const {
    id,
    experimental,
    title,
    currentLeafId,
    updatedAt,
    createdAt,
    debugEnabled,
    endpoint,
    modelId,
    titleGeneration: _titleGeneration,
    autoTitleEnabled: _legacyAutoTitleEnabled,
    titleModelId: _legacyTitleModelId,
    originChatId,
    originMessageId,
    systemPrompt,
    lmParameters,
    mounts,
    root: dtoRoot,
    messages,
    ...unhandled
  } = dto as ChatDto & {
    titleGeneration?: ChatDtoV2['titleGeneration'],
    autoTitleEnabled?: boolean,
    titleModelId?: string,
  };

  unhandled satisfies Record<PropertyKey, never>;

  let root: MessageBranch = { items: [] };

  if (dtoRoot && dtoRoot.items && dtoRoot.items.length > 0) {
    root = exactObject<MessageBranch>()({ items: (dtoRoot.items as MessageNodeDto[]).map(dto => messageNodeToDomain({ dto })) });
  } else if (messages && messages.length > 0) {
    // Priority to legacy flat messages if tree is empty
    root = migrateFlatMessagesToTree({ messages });
  } else if (dtoRoot && !('items' in dtoRoot)) {
    // Handle edge case where root might be a single node
    root = exactObject<MessageBranch>()({ items: [messageNodeToDomain({ dto: dtoRoot as MessageNodeDto })] });
  }

  return exactObject<Chat>()({
    id: toChatId({ raw: id }),
    title,
    groupId: undefined,
    root,
    currentLeafId: currentLeafId === undefined ? undefined : toMessageId({ raw: currentLeafId }),
    createdAt,
    updatedAt,
    debugEnabled: debugEnabled ?? false,
    endpoint: endpoint === undefined ? undefined : endpointToDomain({ dto: endpoint }),
    modelId,
    titleGeneration,
    originChatId: originChatId === undefined ? undefined : toChatId({ raw: originChatId }),
    originMessageId: originMessageId === undefined ? undefined : toMessageId({ raw: originMessageId }),
    systemPrompt: systemPrompt as SystemPrompt | undefined,
    lmParameters: lmParametersToDomain({ dto: lmParameters }),
    mounts: mounts?.map(dto => mountToDomain({ dto })),
    toolConfigs: toolConfigsToDomain({ toolConfigs: experimental?.toolConfigs }),
    llamaCppBrowser: {
      multimodalInput: experimental?.llamaCppBrowser?.multimodalInput,
      mtp: experimental?.llamaCppBrowser?.mtp,
    },
  });
};

export const chatMetaToDto = ({ domain }: { domain: ChatMeta }): ChatMetaDto => {
  const {
    id,
    title,
    groupId: _groupId,
    currentLeafId,
    createdAt,
    updatedAt,
    debugEnabled,
    endpoint,
    modelId,
    titleGeneration,
    originChatId,
    originMessageId,
    systemPrompt,
    lmParameters,
    mounts,
    toolConfigs,
    llamaCppBrowser,
    ...unhandled
  } = domain;

  unhandled satisfies Record<PropertyKey, never>;

  return exactObject<ChatMetaDtoV2>()({
    id: idToRaw({ id }),
    experimental: scopedChatSettingsToExperimentalDto({ toolConfigs, llamaCppBrowser }),
    title,
    currentLeafId: currentLeafId === undefined ? undefined : idToRaw({ id: currentLeafId }),
    updatedAt,
    createdAt,
    debugEnabled,
    endpoint: endpoint ? endpointToDto({ endpoint }) : undefined,
    modelId,
    titleGeneration: scopedTitleGenerationToDto({
      titleGeneration: titleGeneration ?? 'inherit',
    }),
    originChatId: originChatId === undefined ? undefined : idToRaw({ id: originChatId }),
    originMessageId: originMessageId === undefined ? undefined : idToRaw({ id: originMessageId }),
    systemPrompt,
    lmParameters: lmParametersToDto({ domain: lmParameters }),
    mounts: mounts?.map(domain => mountToDto({ domain })),
  });
};

export const chatContentToDto = ({ domain }: { domain: ChatContent }): ChatContentDto => {
  const {
    root,
    currentLeafId,
    ...unhandled
  } = domain;

  unhandled satisfies Record<PropertyKey, never>;

  return exactObject<ChatContentDto>()({
    root: exactObject<ChatContentDto['root']>()({
      items: root.items.map(domain => messageNodeToDto({ domain })),
      experimental: undefined,
    }),
    experimental: undefined,
    currentLeafId: currentLeafId === undefined ? undefined : idToRaw({ id: currentLeafId }),
  });
};

export const chatContentToDomain = ({ dto }: { dto: ChatContentDto }): ChatContent => {
  const {
    root,
    experimental: _experimental,
    currentLeafId,
    ...unhandled
  } = dto;

  unhandled satisfies Record<PropertyKey, never>;

  return exactObject<ChatContent>()({
    root: exactObject<MessageBranch>()({
      items: root.items.map(dto => messageNodeToDomain({ dto })),
    }),
    currentLeafId: currentLeafId === undefined ? undefined : toMessageId({ raw: currentLeafId }),
  });
};

export const chatToDto = ({ domain }: { domain: Chat }): ChatDto => {
  const {
    id,
    title,
    groupId: _groupId,
    root,
    currentLeafId,
    createdAt,
    updatedAt,
    debugEnabled,
    endpoint,
    modelId,
    titleGeneration,
    originChatId,
    originMessageId,
    systemPrompt,
    lmParameters,
    mounts,
    toolConfigs,
    llamaCppBrowser,
    ...unhandled
  } = domain;

  unhandled satisfies Record<PropertyKey, never>;

  return exactObject<ChatDtoV2>()({
    id: idToRaw({ id }),
    experimental: scopedChatSettingsToExperimentalDto({ toolConfigs, llamaCppBrowser }),
    title,
    currentLeafId: currentLeafId === undefined ? undefined : idToRaw({ id: currentLeafId }),
    updatedAt,
    createdAt,
    debugEnabled,
    endpoint: endpoint === undefined ? undefined : endpointToDto({ endpoint }),
    modelId,
    titleGeneration: scopedTitleGenerationToDto({
      titleGeneration: titleGeneration ?? 'inherit',
    }),
    originChatId: originChatId === undefined ? undefined : idToRaw({ id: originChatId }),
    originMessageId: originMessageId === undefined ? undefined : idToRaw({ id: originMessageId }),
    systemPrompt,
    lmParameters: lmParametersToDto({ domain: lmParameters }),
    mounts: mounts?.map(domain => mountToDto({ domain })),
    root: exactObject<NonNullable<ChatDto['root']>>()({
      items: root.items.map(domain => messageNodeToDto({ domain })),
      experimental: undefined,
    }),
    messages: undefined,
  });
};

type BrowserImageGenerationDto = NonNullable<NonNullable<SettingsDto['experimental']>['browserImageGeneration']>;

const browserImageGenerationToDomain = ({ dto }: { dto: BrowserImageGenerationDto | undefined }): BrowserImageGenerationSettings | undefined => {
  if (dto === undefined) {
    return undefined;
  }
  const { width, height, seedMode, seed, debug, historyPersistence, modelDownloadDestination, imageDownload, modelSelection, inferenceLocation, remoteModelEditors,
    preview, keepPreviews, maxPreviews, maxResults, bf16WeightType, ...unhandled } = dto;
  unhandled satisfies Record<PropertyKey, never>;
  const destination: BrowserImageGenerationSettings['modelDownloadDestination'] = (() => {
    if (modelDownloadDestination === undefined) {
      return undefined;
    }
    switch (modelDownloadDestination.kind) {
    case 'opfs': {
      const { kind, ...unhandledDestination } = modelDownloadDestination;
      unhandledDestination satisfies Record<PropertyKey, never>;
      return exactObject<{ kind: 'opfs' }>()({ kind });
    }
    case 'host': {
      const { kind, directoryId, ...unhandledDestination } = modelDownloadDestination;
      unhandledDestination satisfies Record<PropertyKey, never>;
      return exactObject<Extract<NonNullable<BrowserImageGenerationSettings['modelDownloadDestination']>, { kind: 'host' }>>()({ kind, directoryId: toHostModelDirectoryId({ raw: directoryId }) });
    }
    default: {
      const exhaustive: never = modelDownloadDestination;
      throw new Error(String(exhaustive));
    }
    }
  })();
  const mappedDownload = (() => {
    if (imageDownload === undefined) {
      return undefined;
    }
    const { format, metadata, ...unhandledDownload } = imageDownload;
    unhandledDownload satisfies Record<PropertyKey, never>;
    return exactObject<NonNullable<BrowserImageGenerationSettings['imageDownload']>>()({ format, metadata });
  })();
  const mappedPreview = (() => {
    if (preview === undefined) {
      return undefined;
    }
    const { enabled, mode, interval, startStep, maxEdge, ...unhandledPreview } = preview;
    unhandledPreview satisfies Record<PropertyKey, never>;
    return exactObject<NonNullable<BrowserImageGenerationSettings['preview']>>()({ enabled, mode, interval, startStep, maxEdge });
  })();
  return exactObject<BrowserImageGenerationSettings>()({
    width,
    height,
    seedMode,
    seed,
    debug,
    historyPersistence,
    modelDownloadDestination: destination,
    imageDownload: mappedDownload,
    modelSelection: modelSelection && browserImageModelSelectionToDomain({ dto: modelSelection }),
    preview: mappedPreview,
    inferenceLocation: inferenceLocation && imageInferenceLocationToDomain({ dto: inferenceLocation }),
    remoteModelEditors: remoteModelEditors?.flatMap(dto => {
      const value = remoteImageModelEditorPreferenceToDomain({ dto });
      return value === undefined ? [] : [value];
    }),
    keepPreviews,
    maxPreviews,
    maxResults,
    bf16WeightType,
  });
};

const browserImageGenerationToDto = ({ domain }: { domain: BrowserImageGenerationSettings | undefined }): BrowserImageGenerationDto | undefined => {
  if (domain === undefined) {
    return undefined;
  }
  const { width, height, seedMode, seed, debug, historyPersistence, modelDownloadDestination, imageDownload, modelSelection, inferenceLocation, remoteModelEditors,
    preview, keepPreviews, maxPreviews, maxResults, bf16WeightType, ...unhandled } = domain;
  unhandled satisfies Record<PropertyKey, never>;
  const destination: BrowserImageGenerationDto['modelDownloadDestination'] = (() => {
    if (modelDownloadDestination === undefined) {
      return undefined;
    }
    switch (modelDownloadDestination.kind) {
    case 'opfs': {
      const { kind, ...unhandledDestination } = modelDownloadDestination;
      unhandledDestination satisfies Record<PropertyKey, never>;
      return exactObject<{ kind: 'opfs' }>()({ kind });
    }
    case 'host': {
      const { kind, directoryId, ...unhandledDestination } = modelDownloadDestination;
      unhandledDestination satisfies Record<PropertyKey, never>;
      return exactObject<Extract<NonNullable<BrowserImageGenerationDto['modelDownloadDestination']>, { kind: 'host' }>>()({ kind, directoryId: idToRaw({ id: directoryId }) });
    }
    default: {
      const exhaustive: never = modelDownloadDestination;
      throw new Error(String(exhaustive));
    }
    }
  })();
  const mappedDownload = (() => {
    if (imageDownload === undefined) {
      return undefined;
    }
    const { format, metadata, ...unhandledDownload } = imageDownload;
    unhandledDownload satisfies Record<PropertyKey, never>;
    return exactObject<NonNullable<BrowserImageGenerationDto['imageDownload']>>()({ format, metadata });
  })();
  const mappedPreview = (() => {
    if (preview === undefined) {
      return undefined;
    }
    const { enabled, mode, interval, startStep, maxEdge, ...unhandledPreview } = preview;
    unhandledPreview satisfies Record<PropertyKey, never>;
    return exactObject<NonNullable<BrowserImageGenerationDto['preview']>>()({ enabled, mode, interval, startStep, maxEdge });
  })();
  return exactObject<BrowserImageGenerationDto>()({
    width,
    height,
    seedMode,
    seed,
    debug,
    historyPersistence,
    modelDownloadDestination: destination,
    imageDownload: mappedDownload,
    modelSelection: modelSelection && browserImageModelSelectionToDto({ domain: modelSelection }),
    preview: mappedPreview,
    inferenceLocation: inferenceLocation && imageInferenceLocationToDto({ location: inferenceLocation }),
    remoteModelEditors: remoteModelEditors?.map(preference => remoteImageModelEditorPreferenceToDto({ preference })),
    keepPreviews,
    maxPreviews,
    maxResults,
    bf16WeightType,
  });
};

function retainUnreadableSetting<T extends object>({ fallback, value }: { fallback: T, value: unknown }): T {
  return Object.defineProperty(fallback, 'unreadable', { value: { value } });
}

export const settingsToDomain = ({ dto }: { dto: SettingsDto }): Settings => {
  const titleGeneration = settingsTitleGenerationToDomain({ dto });

  const {
    endpoint,
    defaultModelId,
    titleGeneration: _titleGeneration,
    titleModelId: _legacyTitleModelId,
    autoTitleEnabled: _legacyAutoTitleEnabled,
    storageType,
    providerProfiles,
    mounts,
    heavyContentAlertDismissed,
    systemPrompt,
    lmParameters,
    experimental,
    ...unhandled
  } = dto as SettingsDto & {
    titleGeneration?: SettingsDtoV2['titleGeneration'],
    titleModelId?: string,
    autoTitleEnabled?: boolean,
  };

  unhandled satisfies Record<PropertyKey, never>;

  const experimentalDomain = (() => {
    const {
      locale,
      metaCsp,
      volume,
      weshTool,
      chatBrowserModelPickerTab,
      modelDiscoveryTab,
      huggingFaceModelSearch,
      markdownRendering,
      toolConfigPersistence,
      toolConfigs,
      fakeLm,
      naidanRpc,
      unimplementedLauncherEntries,
      audioTranscription,
      generationSpeed,
      debugPanelTab,
      sidebarSendMessageReorder,
      globalSearch,
      fileExplorer,
      liveConversationModelId,
      translation,
      browserInferenceMemory,
      browserInferenceWorkers,
      llamaCppBrowser,
      browserImageGeneration,
      unreadable,
      hostModelDirectories,
      ...unhandledExperimental
    } = experimental ?? {};

    unhandledExperimental satisfies Record<PropertyKey, never>;

    const { volume: unreadableVolume, weshTool: unreadableWeshTool, ...unreadableSettings } = unreadable ?? {};
    const globalSearchDomain = (() => {
      if (globalSearch === undefined) {
        return undefined;
      }

      const {
        scope,
        roleFilter,
        previewMode,
        previewContextSize,
        ...unhandledGlobalSearch
      } = globalSearch;

      unhandledGlobalSearch satisfies Record<PropertyKey, never>;

      return exactObject<NonNullable<NonNullable<Settings['experimental']>['globalSearch']>>()({
        scope,
        roleFilter,
        previewMode,
        previewContextSize,
      });
    })();

    return exactObject<NonNullable<Settings['experimental']>>()({
      locale,
      metaCspForDevelopmentNotForSecurity: metaCsp,
      volume: volume === undefined
        ? unreadableVolume === undefined ? undefined : retainUnreadableSetting({ fallback: defaultVolumeSettings(), value: unreadableVolume })
        : { status: volume.status, compatibilityRiskAcknowledgedAt: volume.compatibilityRiskAcknowledgedAt, params: volume.params },
      weshTool: weshTool === undefined
        ? unreadableWeshTool === undefined ? undefined : retainUnreadableSetting({ fallback: defaultWeshToolSettings(), value: unreadableWeshTool })
        : { status: weshTool.status, compatibilityRiskAcknowledgedAt: weshTool.compatibilityRiskAcknowledgedAt, params: weshTool.params },
      chatBrowserModelPickerTab,
      modelDiscoveryTab,
      huggingFaceModelSearch: huggingFaceModelSearch === undefined ? undefined : (() => {
        const { autoSearch, ...unhandledSearch } = huggingFaceModelSearch;
        unhandledSearch satisfies Record<PropertyKey, never>;
        return exactObject<NonNullable<NonNullable<Settings['experimental']>['huggingFaceModelSearch']>>()({ autoSearch });
      })(),
      markdownRendering,
      toolConfigPersistence: toolConfigPersistence ?? 'enabled',
      toolConfigs: toolConfigsToDomain({ toolConfigs }),
      fakeLm: fakeLm ?? 'disabled',
      naidanRpc: naidanRpc ?? 'disabled',
      unimplementedLauncherEntries,
      audioTranscription: audioTranscription === undefined ? undefined : (() => {
        const { microphoneAutoCopy, modelId, modelAutoLoad, microphoneSegmentMaxSeconds, recognitionLanguage, ...unhandledAudioTranscription } = audioTranscription;
        unhandledAudioTranscription satisfies Record<PropertyKey, never>;
        return exactObject<NonNullable<NonNullable<Settings['experimental']>['audioTranscription']>>()({ microphoneAutoCopy, modelId, modelAutoLoad, microphoneSegmentMaxSeconds, recognitionLanguage });
      })(),
      generationSpeed: generationSpeed === undefined ? undefined : (() => {
        const { status, inlineStats, llamaCppServerTimings, ...unhandledGenerationSpeed } = generationSpeed;
        unhandledGenerationSpeed satisfies Record<PropertyKey, never>;
        return exactObject<NonNullable<NonNullable<Settings['experimental']>['generationSpeed']>>()({ status, inlineStats, llamaCppServerTimings });
      })(),
      debugPanelTab,
      sidebarSendMessageReorder: sidebarSendMessageReorder ?? 'disabled',
      globalSearch: globalSearchDomain,
      fileExplorer: fileExplorerSettingsToDomain({ dto: fileExplorer }),
      liveConversationModelId,
      translation: translation === undefined ? undefined : (() => {
        const { modelId, autoTranslate, unreadable: _unreadable, ...unhandledTranslation } = translation;
        unhandledTranslation satisfies Record<PropertyKey, never>;
        return exactObject<NonNullable<NonNullable<Settings['experimental']>['translation']>>()({
          modelId,
          autoTranslate: autoTranslate === undefined ? undefined : (() => {
            const { enabled, debounceMs, ...unhandledAutomatic } = autoTranslate;
            unhandledAutomatic satisfies Record<PropertyKey, never>;
            return exactObject<NonNullable<NonNullable<NonNullable<Settings['experimental']>['translation']>['autoTranslate']>>()({ enabled, debounceMs });
          })(),
        });
      })(),
      browserInferenceWorkers: browserInferenceWorkers === undefined ? undefined : (() => {
        const { llamaCppBrowser, stableDiffusionCppBrowser, speechCppBrowser, unreadable: _unreadable, ...unhandledWorkers } = browserInferenceWorkers;
        unhandledWorkers satisfies Record<PropertyKey, never>;
        return exactObject<NonNullable<NonNullable<Settings['experimental']>['browserInferenceWorkers']>>()({ llamaCppBrowser, stableDiffusionCppBrowser, speechCppBrowser });
      })(),
      browserInferenceMemory: browserInferenceMemory === undefined ? undefined : (() => {
        const { gpuBytes, cpuBytes, unreadable: _unreadable, ...rest } = browserInferenceMemory;
        rest satisfies Record<PropertyKey, never>;
        return { gpuBytes, cpuBytes };
      })(),
      llamaCppBrowser: llamaCppBrowserSettingsToDomain({ dto: llamaCppBrowser }),
      // A structurally unreadable saved image block is not an absent location.
      // Preserve only the non-executable state, never its unknown raw fields.
      browserImageGeneration: browserImageGeneration === undefined && typeof unreadable?.browserImageGeneration === 'object' && unreadable.browserImageGeneration !== null && Object.hasOwn(unreadable.browserImageGeneration, 'inferenceLocation')
        ? { inferenceLocation: { kind: 'unavailable' } }
        : browserImageGenerationToDomain({ dto: browserImageGeneration }),
      unreadable: Object.keys(unreadableSettings).length === 0 ? undefined : unreadableSettings,
      hostModelDirectories: hostModelDirectories?.map(({ id, name, ...unhandledDirectory }) => {
        unhandledDirectory satisfies Record<PropertyKey, never>;
        return exactObject<NonNullable<NonNullable<Settings['experimental']>['hostModelDirectories']>[number]>()({
          id: toHostModelDirectoryId({ raw: id }),
          name,
        });
      }),
    });
  })();

  const profileDomains = providerProfiles.map(profile => {
    const {
      id,
      experimental: _experimental,
      name,
      endpoint,
      defaultModelId,
      titleModelId,
      systemPrompt,
      lmParameters,
      ...unhandledProfile
    } = profile;

    unhandledProfile satisfies Record<PropertyKey, never>;

    return exactObject<Settings['providerProfiles'][number]>()({
      id: toProviderProfileId({ raw: id }),
      name,
      endpoint: endpointToDomain({ dto: endpoint }),
      defaultModelId,
      titleModelId,
      systemPrompt,
      lmParameters: lmParametersToDomain({ dto: lmParameters }),
    });
  });

  return exactObject<Settings>()({
    endpoint: endpointToDomain({ dto: endpoint }),
    defaultModelId,
    titleGeneration,
    storageType: storageType as StorageType,
    providerProfiles: profileDomains,
    mounts: mounts.map(dto => mountToDomain({ dto })),
    heavyContentAlertDismissed,
    systemPrompt,
    lmParameters: lmParametersToDomain({ dto: lmParameters }),
    experimental: experimentalDomain,
  });
};

export const settingsToDto = ({ domain }: { domain: Settings }): SettingsDto => {
  const {
    endpoint,
    defaultModelId,
    titleGeneration,
    storageType,
    providerProfiles,
    mounts,
    heavyContentAlertDismissed,
    systemPrompt,
    lmParameters,
    experimental,
    ...unhandled
  } = domain;

  unhandled satisfies Record<PropertyKey, never>;

  const experimentalDto = (() => {
    const {
      locale,
      metaCspForDevelopmentNotForSecurity,
      volume,
      weshTool,
      chatBrowserModelPickerTab,
      modelDiscoveryTab,
      huggingFaceModelSearch,
      markdownRendering,
      toolConfigPersistence,
      toolConfigs,
      fakeLm,
      naidanRpc,
      unimplementedLauncherEntries,
      audioTranscription,
      generationSpeed,
      debugPanelTab,
      sidebarSendMessageReorder,
      globalSearch,
      fileExplorer,
      liveConversationModelId,
      translation,
      browserInferenceMemory,
      browserInferenceWorkers,
      llamaCppBrowser,
      browserImageGeneration,
      unreadable: _unreadable,
      hostModelDirectories,
      ...unhandledExperimental
    } = experimental ?? {};

    unhandledExperimental satisfies Record<PropertyKey, never>;

    const globalSearchDto = (() => {
      if (globalSearch === undefined) {
        return undefined;
      }

      const {
        scope,
        roleFilter,
        previewMode,
        previewContextSize,
        ...unhandledGlobalSearch
      } = globalSearch;

      unhandledGlobalSearch satisfies Record<PropertyKey, never>;

      return exactObject<NonNullable<NonNullable<SettingsDto['experimental']>['globalSearch']>>()({
        scope,
        roleFilter,
        previewMode,
        previewContextSize,
      });
    })();

    const value = exactObject<NonNullable<SettingsDto['experimental']>>()({
      locale,
      metaCsp: metaCspForDevelopmentNotForSecurity,
      volume: volume === undefined ? undefined : {
        status: volume.status,
        compatibilityRiskAcknowledgedAt: volume.compatibilityRiskAcknowledgedAt,
        params: volume.params,
      },
      weshTool: weshTool === undefined ? undefined : {
        status: weshTool.status,
        compatibilityRiskAcknowledgedAt: weshTool.compatibilityRiskAcknowledgedAt,
        params: weshTool.params,
      },
      chatBrowserModelPickerTab,
      modelDiscoveryTab,
      huggingFaceModelSearch: huggingFaceModelSearch === undefined ? undefined : (() => {
        const { autoSearch, ...unhandledSearch } = huggingFaceModelSearch;
        unhandledSearch satisfies Record<PropertyKey, never>;
        return exactObject<NonNullable<NonNullable<SettingsDto['experimental']>['huggingFaceModelSearch']>>()({ autoSearch });
      })(),
      markdownRendering,
      toolConfigPersistence: (() => {
        switch (toolConfigPersistence) {
        case 'disabled': return 'disabled';
        case 'enabled': case undefined: return undefined;
        default: {
          const exhaustive: never = toolConfigPersistence;
          return exhaustive;
        }
        }
      })(),
      toolConfigs: toolConfigs?.map(domain => toolConfigToDto({ domain })),
      naidanRpc: (() => {
        switch (naidanRpc) {
        case 'enabled': return 'enabled';
        case 'disabled': case undefined: return undefined;
        default: {
          const exhaustive: never = naidanRpc;
          return exhaustive;
        }
        }
      })(),
      fakeLm: fakeLmToExperimentalDto({
        status: fakeLm,
      }),
      unimplementedLauncherEntries,
      audioTranscription: audioTranscription === undefined ? undefined : (() => {
        const { microphoneAutoCopy, modelId, modelAutoLoad, microphoneSegmentMaxSeconds, recognitionLanguage, ...unhandledAudioTranscription } = audioTranscription;
        unhandledAudioTranscription satisfies Record<PropertyKey, never>;
        return exactObject<NonNullable<NonNullable<SettingsDto['experimental']>['audioTranscription']>>()({ microphoneAutoCopy, modelId, modelAutoLoad, microphoneSegmentMaxSeconds, recognitionLanguage });
      })(),
      generationSpeed: generationSpeed === undefined ? undefined : (() => {
        const { status, inlineStats, llamaCppServerTimings, ...unhandledGenerationSpeed } = generationSpeed;
        unhandledGenerationSpeed satisfies Record<PropertyKey, never>;
        return exactObject<NonNullable<NonNullable<SettingsDto['experimental']>['generationSpeed']>>()({ status, inlineStats, llamaCppServerTimings });
      })(),
      debugPanelTab,
      sidebarSendMessageReorder: (() => {
        switch (sidebarSendMessageReorder) {
        case 'move_sent_chat': return 'move_sent_chat';
        case 'disabled': case undefined: return undefined;
        default: {
          const exhaustive: never = sidebarSendMessageReorder;
          return exhaustive;
        }
        }
      })(),
      globalSearch: globalSearchDto,
      fileExplorer: fileExplorerSettingsToDto({ domain: fileExplorer }),
      liveConversationModelId,
      translation: translation === undefined ? undefined : (() => {
        const { modelId, autoTranslate, ...unhandledTranslation } = translation;
        unhandledTranslation satisfies Record<PropertyKey, never>;
        return exactObject<NonNullable<NonNullable<SettingsDto['experimental']>['translation']>>()({
          modelId,
          unreadable: undefined,
          autoTranslate: autoTranslate === undefined ? undefined : (() => {
            const { enabled, debounceMs, ...unhandledAutomatic } = autoTranslate;
            unhandledAutomatic satisfies Record<PropertyKey, never>;
            return exactObject<NonNullable<NonNullable<NonNullable<SettingsDto['experimental']>['translation']>['autoTranslate']>>()({ enabled, debounceMs });
          })(),
        });
      })(),
      browserInferenceWorkers: browserInferenceWorkers === undefined ? undefined : (() => {
        const { llamaCppBrowser, stableDiffusionCppBrowser, speechCppBrowser, ...unhandledWorkers } = browserInferenceWorkers;
        unhandledWorkers satisfies Record<PropertyKey, never>;
        return exactObject<NonNullable<NonNullable<SettingsDto['experimental']>['browserInferenceWorkers']>>()({ llamaCppBrowser, stableDiffusionCppBrowser, speechCppBrowser, unreadable: undefined });
      })(),
      browserInferenceMemory: browserInferenceMemory === undefined ? undefined : (() => {
        const { gpuBytes, cpuBytes, ...rest } = browserInferenceMemory;
        rest satisfies Record<PropertyKey, never>;
        return { gpuBytes, cpuBytes, unreadable: undefined };
      })(),
      llamaCppBrowser: llamaCppBrowserSettingsToDto({ domain: llamaCppBrowser }),
      browserImageGeneration: browserImageGenerationToDto({ domain: browserImageGeneration }),
      unreadable: undefined,
      hostModelDirectories: hostModelDirectories?.map(({ id, name, ...unhandledDirectory }) => {
        unhandledDirectory satisfies Record<PropertyKey, never>;
        return exactObject<NonNullable<NonNullable<SettingsDto['experimental']>['hostModelDirectories']>[number]>()({
          id: idToRaw({ id }),
          name,
        });
      }),
    });

    // Omit default-only experimental settings after the last saved value is
    // cleared. Explicit arrays and nested preference objects remain intact.
    return Object.values(value).every(field => field === undefined) ? undefined : value;
  })();

  const profileDtos = (providerProfiles ?? []).map(profile => {
    const {
      id,
      name,
      endpoint,
      defaultModelId,
      titleModelId,
      systemPrompt,
      lmParameters,
      ...unhandledProfile
    } = profile;

    unhandledProfile satisfies Record<PropertyKey, never>;

    return exactObject<SettingsDto['providerProfiles'][number]>()({
      id: idToRaw({ id }),
      experimental: undefined,
      name,
      endpoint: endpointToDto({ endpoint }),
      defaultModelId,
      titleModelId,
      systemPrompt,
      lmParameters: lmParametersToDto({ domain: lmParameters }),
    });
  });

  return exactObject<SettingsDtoV2>()({
    endpoint: endpointToDto({ endpoint }),
    defaultModelId,
    titleGeneration: settingsTitleGenerationToDto({ titleGeneration }),
    storageType: storageType as StorageTypeDto,
    providerProfiles: profileDtos,
    mounts: (mounts ?? []).map(domain => mountToDto({ domain })),
    heavyContentAlertDismissed,
    systemPrompt,
    lmParameters: lmParametersToDto({ domain: lmParameters }),
    experimental: experimentalDto,
  });
};

export const binaryObjectToDomain = ({ dto }: { dto: BinaryObjectDto }): BinaryObject => {
  const {
    id,
    experimental: _experimental,
    mimeType,
    size,
    createdAt,
    name,
    ...unhandled
  } = dto;

  unhandled satisfies Record<PropertyKey, never>;

  return exactObject<BinaryObject>()({
    id: toBinaryObjectId({ raw: id }),
    mimeType,
    size,
    createdAt,
    name,
  });
};

export const binaryObjectToDto = ({ domain }: { domain: BinaryObject }): BinaryObjectDto => {
  const {
    id,
    mimeType,
    size,
    createdAt,
    name,
    ...unhandled
  } = domain;

  unhandled satisfies Record<PropertyKey, never>;

  return exactObject<BinaryObjectDto>()({
    id: idToRaw({ id }),
    experimental: undefined,
    mimeType,
    size,
    createdAt,
    name,
  });
};


export const volumeToDomain = ({ dto }: { dto: VolumeDto }): Volume => {
  const {
    id,
    experimental: _experimental,
    name,
    type,
    createdAt,
    ...unhandled
  } = dto;

  unhandled satisfies Record<PropertyKey, never>;

  return exactObject<Volume>()({
    id: toVolumeId({ raw: id }),
    name,
    type,
    createdAt,
  });
};

export const volumeToDto = ({ domain }: { domain: Volume }): VolumeDto => {
  switch (domain.type) {
  case 'opfs': {
    const {
      type,
      id,
      name,
      createdAt,
      ...unhandled
    } = domain;

    unhandled satisfies Record<PropertyKey, never>;

    return exactObject<Extract<VolumeDto, { type: 'opfs' }>>()({
      type,
      experimental: undefined,
      id: idToRaw({ id }),
      name,
      createdAt,
    });
  }
  case 'host': {
    const {
      type,
      id,
      name,
      createdAt,
      ...unhandled
    } = domain;

    unhandled satisfies Record<PropertyKey, never>;

    return exactObject<Extract<VolumeDto, { type: 'host' }>>()({
      type,
      experimental: undefined,
      id: idToRaw({ id }),
      name,
      createdAt,
    });
  }
  default: {
    const _ex: never = domain.type;
    throw new Error(`Unhandled volume type: ${(_ex as { type: string }).type}`);
  }
  }
};

// Export internal state and logic used only for testing here. Do not reference these in production logic.
// ESLint-required for TypeScript modules.
export const TEST_ONLY = {
};
