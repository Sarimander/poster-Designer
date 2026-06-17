<template>
  <div class="space-y-4 p-4">
    <h3 class="text-sm font-semibold text-slate-700">图片</h3>

    <label class="flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary py-2 text-xs font-medium text-white hover:bg-blue-600">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>
      替换图片
      <input type="file" accept="image/*" class="hidden" @change="onReplace" />
    </label>

    <div class="grid grid-cols-2 gap-2">
      <button class="rounded-lg border border-slate-200 py-2 text-xs text-slate-600 hover:border-primary" @click="flip('x')">水平翻转</button>
      <button class="rounded-lg border border-slate-200 py-2 text-xs text-slate-600 hover:border-primary" @click="flip('y')">垂直翻转</button>
    </div>

    <SliderField label="透明度" :min="0" :max="1" :step="0.01" :model-value="s.opacity" @update:model-value="editor.set('opacity', $event)" @change="editor.commit()" />

    <StrokeControls />
    <ShadowControls />
    <hr class="border-slate-100" />
    <ArrangeControls />
  </div>
</template>

<script setup lang="ts">
import SliderField from '@/components/ui/SliderField.vue'
import StrokeControls from './StrokeControls.vue'
import ShadowControls from './ShadowControls.vue'
import ArrangeControls from './ArrangeControls.vue'
import { useEditor } from '@/core/PosterEditor'
import { uploadApi } from '@/api'

const editor = useEditor()
const s = editor.state.sel

function flip(axis: 'x' | 'y') {
  const obj: any = editor.canvas.getActiveObject()
  if (!obj) return
  const key = axis === 'x' ? 'flipX' : 'flipY'
  obj.set(key, !obj[key])
  editor.canvas.requestRenderAll()
  editor.commit()
}

async function onReplace(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  try {
    const url = await uploadApi.upload(file)
    await editor.replaceActiveImage(url)
  } catch {
    alert('替换失败，请重试')
  } finally {
    ;(e.target as HTMLInputElement).value = ''
  }
}
</script>
