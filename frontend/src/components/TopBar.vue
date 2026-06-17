<template>
  <div class="flex h-12 items-center justify-between border-b border-slate-200 bg-white px-3">
    <div class="flex items-center gap-3">
      <div class="flex items-center gap-1.5">
        <span class="flex h-6 w-6 items-center justify-center rounded bg-rose-500 text-xs font-bold text-white">海</span>
        <span class="text-sm font-semibold text-slate-700">在线海报设计</span>
      </div>
      <div class="ml-2 flex items-center gap-1">
        <button
          class="rounded p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent"
          :disabled="!editor.state.canUndo"
          title="撤销 (Ctrl+Z)"
          @click="editor.undo()"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg>
        </button>
        <button
          class="rounded p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent"
          :disabled="!editor.state.canRedo"
          title="重做 (Ctrl+Y)"
          @click="editor.redo()"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 14l5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/></svg>
        </button>
      </div>
    </div>

    <div class="flex items-center gap-2">
      <span v-if="saveStatus" class="text-xs text-slate-400">{{ saveStatus }}</span>
      <span class="text-xs text-slate-500">{{ auth.user?.username }}</span>
      <button class="rounded-md px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100" @click="onLogout">
        退出登录
      </button>
      <button
        class="flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-600"
        @click="$emit('download')"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/></svg>
        下载
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useEditor } from '@/core/PosterEditor'

defineProps<{ saveStatus?: string }>()
defineEmits<{ download: [] }>()

const router = useRouter()
const auth = useAuthStore()
const editor = useEditor()

function onLogout() {
  auth.logout()
  router.push('/login')
}
</script>
