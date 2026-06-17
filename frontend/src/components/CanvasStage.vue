<template>
  <div class="relative flex h-full flex-col bg-slate-100">
    <!-- 画布滚动区 -->
    <div ref="scrollArea" class="flex flex-1 items-center justify-center overflow-auto p-8" @contextmenu.prevent="onContextMenu">
      <div class="shadow-xl" :style="{ lineHeight: 0 }">
        <canvas ref="canvasEl"></canvas>
      </div>
    </div>

    <!-- 缩放控制 -->
    <div class="absolute bottom-4 right-4 flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 shadow">
      <button class="px-1.5 text-lg text-slate-500 hover:text-primary" @click="zoomBy(-0.1)">−</button>
      <input
        :value="Math.round(editor.state.zoom * 100)"
        class="w-12 text-center text-xs outline-none"
        @change="onZoomInput"
      />
      <span class="text-xs text-slate-400">%</span>
      <button class="px-1.5 text-lg text-slate-500 hover:text-primary" @click="zoomBy(0.1)">+</button>
    </div>

    <!-- 右键菜单 -->
    <div
      v-if="menu.show"
      class="fixed z-50 w-36 rounded-lg border border-slate-200 bg-white py-1 text-sm shadow-lg"
      :style="{ left: menu.x + 'px', top: menu.y + 'px' }"
    >
      <button v-for="m in menuItems" :key="m.label" class="flex w-full items-center gap-2 px-3 py-1.5 text-left text-slate-600 hover:bg-slate-100" @click="m.action()">
        {{ m.label }}
      </button>
      <hr class="my-1 border-slate-100" />
      <button class="flex w-full items-center gap-2 px-3 py-1.5 text-left text-rose-500 hover:bg-rose-50" @click="run(() => editor.deleteActive())">
        删除
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, reactive, ref } from 'vue'
import { useEditor } from '@/core/PosterEditor'

const editor = useEditor()
const canvasEl = ref<HTMLCanvasElement>()

const menu = reactive({ show: false, x: 0, y: 0 })

const menuItems = [
  { label: '上移一层', action: () => run(() => editor.layer('up')) },
  { label: '下移一层', action: () => run(() => editor.layer('down')) },
  { label: '置顶', action: () => run(() => editor.layer('top')) },
  { label: '置底', action: () => run(() => editor.layer('bottom')) },
]

function run(fn: () => void) {
  fn()
  menu.show = false
}

function onContextMenu(e: MouseEvent) {
  if (!editor.hasSelection()) {
    menu.show = false
    return
  }
  menu.x = e.clientX
  menu.y = e.clientY
  menu.show = true
}

function closeMenu() {
  menu.show = false
}

function zoomBy(d: number) {
  editor.setZoom(editor.state.zoom + d)
}
function onZoomInput(e: Event) {
  const v = Number((e.target as HTMLInputElement).value)
  if (!isNaN(v)) editor.setZoom(v / 100)
}

function onKeydown(e: KeyboardEvent) {
  const target = e.target as HTMLElement
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault()
    e.shiftKey ? editor.redo() : editor.undo()
  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
    e.preventDefault()
    editor.redo()
  } else if (e.key === 'Delete' || e.key === 'Backspace') {
    if (editor.hasSelection()) {
      e.preventDefault()
      editor.deleteActive()
    }
  }
}

onMounted(() => {
  editor.init(canvasEl.value!)
  window.addEventListener('click', closeMenu)
  window.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => {
  window.removeEventListener('click', closeMenu)
  window.removeEventListener('keydown', onKeydown)
})
</script>
