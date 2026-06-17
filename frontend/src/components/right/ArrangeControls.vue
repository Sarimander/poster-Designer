<template>
  <div class="space-y-3">
    <div>
      <p class="mb-1.5 text-[11px] text-slate-400">排版对齐</p>
      <div class="grid grid-cols-6 gap-1">
        <button v-for="a in aligns" :key="a.key" :title="a.title"
          class="flex items-center justify-center rounded border border-slate-200 py-1.5 text-slate-500 hover:border-primary hover:text-primary"
          @click="editor.align(a.key as any)" v-html="a.icon"></button>
      </div>
    </div>
    <div>
      <p class="mb-1.5 text-[11px] text-slate-400">图层</p>
      <div class="grid grid-cols-4 gap-1">
        <button v-for="l in layers" :key="l.key" :title="l.title"
          class="flex items-center justify-center rounded border border-slate-200 py-1.5 text-slate-500 hover:border-primary hover:text-primary"
          @click="editor.layer(l.key as any)" v-html="l.icon"></button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useEditor } from '@/core/PosterEditor'
const editor = useEditor()

const aligns = [
  { key: 'left', title: '左对齐', icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4v16M8 8h10M8 16h6"/></svg>' },
  { key: 'center-h', title: '水平居中', icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 4v16M7 8h10M9 16h6"/></svg>' },
  { key: 'right', title: '右对齐', icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 4v16M6 8h10M10 16h6"/></svg>' },
  { key: 'top', title: '顶对齐', icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16M8 8v10M16 8v6"/></svg>' },
  { key: 'center-v', title: '垂直居中', icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h16M8 7v10M16 9v6"/></svg>' },
  { key: 'bottom', title: '底对齐', icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h16M8 6v10M16 10v6"/></svg>' },
]

const layers = [
  { key: 'up', title: '上移一层', icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 19V5M5 12l7-7 7 7"/></svg>' },
  { key: 'down', title: '下移一层', icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12l7 7 7-7"/></svg>' },
  { key: 'top', title: '置顶', icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16M12 20V9M7 13l5-5 5 5"/></svg>' },
  { key: 'bottom', title: '置底', icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h16M12 4v11M7 11l5 5 5-5"/></svg>' },
]
</script>
