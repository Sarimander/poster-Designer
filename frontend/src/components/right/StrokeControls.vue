<template>
  <div>
    <div class="mb-2 flex items-center justify-between">
      <span class="text-xs text-slate-500">描边</span>
      <button
        class="relative h-5 w-9 rounded-full transition"
        :class="s.strokeEnabled ? 'bg-primary' : 'bg-slate-300'"
        @click="editor.setStroke({ enabled: !s.strokeEnabled }); editor.commit()"
      >
        <span class="absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all" :class="s.strokeEnabled ? 'left-4' : 'left-0.5'"></span>
      </button>
    </div>
    <div v-if="s.strokeEnabled" class="space-y-2">
      <ColorField label="颜色" :model-value="s.stroke" @update:model-value="editor.setStroke({ color: $event }); editor.commit()" />
      <SliderField label="粗细" :min="1" :max="40" :model-value="s.strokeWidth" @update:model-value="editor.setStroke({ width: $event })" @change="editor.commit()" />
    </div>
  </div>
</template>

<script setup lang="ts">
import ColorField from '@/components/ui/ColorField.vue'
import SliderField from '@/components/ui/SliderField.vue'
import { useEditor } from '@/core/PosterEditor'

const editor = useEditor()
const s = editor.state.sel
</script>
