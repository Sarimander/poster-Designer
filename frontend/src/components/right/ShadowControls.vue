<template>
  <div>
    <div class="mb-2 flex items-center justify-between">
      <span class="text-xs text-slate-500">阴影</span>
      <button
        class="relative h-5 w-9 rounded-full transition"
        :class="s.shadowEnabled ? 'bg-primary' : 'bg-slate-300'"
        @click="editor.setShadow({ enabled: !s.shadowEnabled }); editor.commit()"
      >
        <span class="absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all" :class="s.shadowEnabled ? 'left-4' : 'left-0.5'"></span>
      </button>
    </div>
    <div v-if="s.shadowEnabled" class="space-y-2">
      <ColorField label="颜色" :model-value="s.shadowColor" @update:model-value="update({ color: $event })" />
      <SliderField label="模糊" :min="0" :max="50" :model-value="s.shadowBlur" @update:model-value="update({ blur: $event })" @change="editor.commit()" />
      <SliderField label="水平" :min="-50" :max="50" :model-value="s.shadowOffsetX" @update:model-value="update({ offsetX: $event })" @change="editor.commit()" />
      <SliderField label="垂直" :min="-50" :max="50" :model-value="s.shadowOffsetY" @update:model-value="update({ offsetY: $event })" @change="editor.commit()" />
    </div>
  </div>
</template>

<script setup lang="ts">
import ColorField from '@/components/ui/ColorField.vue'
import SliderField from '@/components/ui/SliderField.vue'
import { useEditor } from '@/core/PosterEditor'

const editor = useEditor()
const s = editor.state.sel

function update(p: any) {
  editor.setShadow(p)
}
</script>
