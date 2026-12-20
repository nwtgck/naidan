<script setup lang="ts">
import { computed } from 'vue';
import { lazyStrings } from '@/strings';
import type { useScriptModel } from './script-model';
import StudioModelSelector from './StudioModelSelector.vue';

const props = defineProps<{
  choice: ReturnType<typeof useScriptModel>, dialog?: HTMLDialogElement, collection: 'lines' | 'scripts',
}>();
const { id, match, manual, remoteIds, reset } = props.choice;
const reason = computed(() => {
  const result = match.value;
  switch (result.kind) {
  case 'current': return lazyStrings.ScriptModelChoice__current_model();
  case 'exact': return lazyStrings.ScriptModelChoice__model_id_matched();
  case 'missing': return lazyStrings.ScriptModelChoice__model_id_not_found();
  case 'unavailable': return lazyStrings.ScriptModelChoice__select_a_model();
  case 'unmatched': return lazyStrings.ScriptModelChoice__no_matching_models();
  case 'matched': return lazyStrings.ScriptModelChoice__matched_pattern({ index: result.index });
  case 'invalid': return lazyStrings.ScriptModelChoice__check_pattern({ index: result.index });
  default: throw new Error(String(result satisfies never));
  }
});

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <section class="model-choice">
    <div class="ms-between ms-wrap">
      <small v-if="manual" class="ms-row">
        {{ lazyStrings.ScriptModelChoice__selected_manually() }}
        <button class="ms-accent" type="button" data-testid="script-reset-model" @click="reset">{{ lazyStrings.ScriptModelChoice__reset() }}</button>
      </small>
      <small v-else role="status" :class="{ warning: !id }">{{ reason }}</small>
      <slot />
    </div>
    <StudioModelSelector purpose="synthesis" :label="lazyStrings.ScriptModelChoice__model_to_use()" :model-value="id"
                         :remote-model-ids="remoteIds" :popup-target="dialog" @update:model-value="manual = $event" />
    <details>
      <summary>{{ lazyStrings.ScriptModelChoice__specify_a_model() }}</summary>
      <p>{{ lazyStrings.ScriptModelChoice__matching_order() }}
        {{ remoteIds ? lazyStrings.ScriptModelChoice__provider_models_only() : lazyStrings.ScriptModelChoice__prefer_local_models() }}
      </p>
      <pre>models:
  - type: regex
    pattern: 'Irodori-TTS-v5.*MF.*Q8_0$'
    flags: [i]
  - type: regex
    pattern: 'Irodori-TTS-v5'
{{ collection }}:
  - {{ collection === 'lines' ? 'speaker: Mina\n    ' : '' }}text: '[calm]{{ lazyStrings.ScriptModelChoice__it_was_a_quiet_night() }}'</pre>
    </details>
  </section>
</template>

<style scoped>
.model-choice {
  min-width: 0;
  padding-top: 12px;
  border-top: 1px solid var(--line);
}
.model-choice > .ms-between {
  margin-bottom: 5px;
}
.model-choice .warning {
  color: light-dark(#93511a, #efbb76);
}
details {
  color: var(--muted);
  font-size: 12px;
  margin-top: 5px;
}
summary {
  cursor: pointer;
  width: fit-content;
}
p {
  margin-block: 8px;
  line-height: 1.6;
}
pre {
  overflow: auto;
  border-radius: 8px;
  background: var(--canvas);
  padding: 10px;
  line-height: 1.6;
}
</style>
