<template>
  <div class="space-y-4 p-4">
    <h3 class="text-sm font-semibold text-slate-700">形状</h3>

    <ColorField label="背景色" :model-value="fillColor" @update:model-value="setFill($event)" />
    <SliderField label="透明度" :min="0" :max="1" :step="0.01" :model-value="s.opacity" @update:model-value="editor.set('opacity', $event)" @change="editor.commit()" />

    <StrokeControls />
    <ShadowControls />
    <hr class="border-slate-100" />
    <ArrangeControls />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import ColorField from '@/components/ui/ColorField.vue'
import SliderField from '@/components/ui/SliderField.vue'
import StrokeControls from './StrokeControls.vue'
import ShadowControls from './ShadowControls.vue'
import ArrangeControls from './ArrangeControls.vue'
import { useEditor } from '@/core/PosterEditor'

const editor = useEditor()
const s = editor.state.sel

const fillColor = computed(() => (typeof s.fill === 'string' ? s.fill : '#ef4444'))

// 形状由 SVG group 构成，需要为组内每个子对象统一设置填充色
function setFill(color: string) {
  const obj: any = editor.canvas.getActiveObject()
  if (!obj) return
  if (obj.type === 'group' && obj._objects) {
    obj._objects.forEach((child: any) => child.set('fill', color))
  }
  obj.set('fill', color)
  s.fill = color
  editor.canvas.requestRenderAll()
  editor.commit()
}
</script>
