<template>
  <div class="flex h-full">
    <!-- 竖向 Tab -->
    <div class="flex w-14 flex-col items-center gap-1 border-r border-slate-200 bg-slate-50 py-2">
      <button
        v-for="t in tabs"
        :key="t.key"
        class="flex w-12 flex-col items-center gap-0.5 rounded-md py-2 text-[11px] transition"
        :class="active === t.key ? 'bg-primary/10 text-primary' : 'text-slate-500 hover:bg-slate-100'"
        @click="active = t.key"
      >
        <span v-html="t.icon" class="block"></span>
        {{ t.label }}
      </button>
    </div>

    <!-- 面板内容 -->
    <div class="w-60 overflow-y-auto bg-white">
      <TextPanel v-if="active === 'text'" />
      <ShapePanel v-else-if="active === 'shape'" />
      <ImagePanel v-else />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import TextPanel from './TextPanel.vue'
import ShapePanel from './ShapePanel.vue'
import ImagePanel from './ImagePanel.vue'

type TabKey = 'text' | 'shape' | 'image'
const active = ref<TabKey>('text')

const tabs: { key: TabKey; label: string; icon: string }[] = [
  { key: 'text', label: '文本', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/></svg>' },
  { key: 'shape', label: '形状', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="8" height="8" rx="1"/><circle cx="17" cy="17" r="4"/><path d="M14 7l3-4 3 4z"/></svg>' },
  { key: 'image', label: '图片', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>' },
]
</script>
