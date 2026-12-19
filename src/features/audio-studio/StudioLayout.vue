<script setup lang="ts">
import { ref, type Component } from 'vue';
import { PencilIcon } from 'lucide-vue-next';
import { lazyStrings } from '@/strings';
import './studio-layout.css';

defineProps<{ title: string | undefined, icon: Component }>();
const name = defineModel<string>('name', { required: true });
const editor = ref<HTMLInputElement>();
const editing = ref(false);

function finishRename({ save }: { save: boolean }): void {
  const nextName = editor.value?.value.trim();
  if (editing.value && save && nextName) {
    name.value = nextName;
  }
  editing.value = false;
}

function handleKeydown({ event }: { event: KeyboardEvent }): void {
  if (event.isComposing || event.keyCode === 229 || (event.key !== 'Enter' && event.key !== 'Escape')) {
    return;
  }
  event.preventDefault();
  event.stopPropagation();
  finishRename({ save: event.key === 'Enter' });
}

defineExpose({ ...((__BUILD_MODE_IS_TEST__ && { TEST_ONLY: {} }) || {}) });
</script>

<template>
  <div class="media-studio">
    <header class="studio-bar">
      <div class="ms-row ms-flex">
        <component :is="icon" :size="20" aria-hidden="true" class="ms-accent" />
        <h1>{{ title }}</h1>
        <span aria-hidden="true" class="ms-separator">/</span>
        <input v-if="editing" ref="editor" :value="name" :aria-label="lazyStrings.StudioLayout__session_name()" class="ms-flex" data-testid="studio-session-name" @blur="finishRename({ save: true })" @keydown="handleKeydown({ event: $event })" @vue:mounted="editor?.select()" />
        <button v-else type="button" class="ms-row ms-name" :title="lazyStrings.StudioLayout__rename_session({ name })" :aria-label="lazyStrings.StudioLayout__rename_session({ name })" data-testid="studio-rename-session" @click="editing = true">
          <span class="ms-truncate">{{ name }}</span><PencilIcon aria-hidden="true" :size="12" />
        </button>
      </div>
      <slot name="actions" />
    </header>
    <div class="studio-inner">
      <slot />
    </div>
  </div>
</template>
