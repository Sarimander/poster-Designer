<template>
  <div class="p-3">
    <button
      class="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 py-2.5 text-sm text-slate-700 transition hover:border-primary hover:text-primary"
      @click="editor.addText()"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
      添加文本
    </button>

    <p class="mt-3 text-[11px] leading-5 text-slate-400">
      点击「添加文本」后会在画布中央生成文本框，双击可直接编辑文字内容，选中后可在右侧调整样式。
    </p>

    <div class="mt-4 space-y-2">
      <p class="text-xs font-medium text-slate-500">文字样式</p>
      <button
        v-for="p in presets"
        :key="p.label"
        class="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-left hover:border-primary"
        @click="addPreset(p)"
      >
        <span :style="{ fontSize: p.size + 'px', fontWeight: p.weight }">{{ p.label }}</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useEditor } from '@/core/PosterEditor'

const editor = useEditor()

const presets = [
  { label: '标题文字', size: 22, weight: 700 as const, fontSize: 44 },
  { label: '副标题', size: 16, weight: 600 as const, fontSize: 30 },
  { label: '正文文字', size: 13, weight: 400 as const, fontSize: 20 },
]

function addPreset(p: (typeof presets)[number]) {
  editor.addText()
  editor.set('text', p.label)
  editor.set('fontSize', p.fontSize)
  editor.set('fontWeight', p.weight)
  editor.commit()
}
</script>
