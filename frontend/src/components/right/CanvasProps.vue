<template>
  <div class="space-y-5 p-4">
    <h3 class="text-sm font-semibold text-slate-700">画布</h3>

    <!-- 画布尺寸 -->
    <div>
      <div class="mb-2 flex items-center justify-between">
        <span class="text-xs text-slate-500">画布尺寸</span>
        <button
          class="flex items-center gap-1 text-[11px]"
          :class="s.lockRatio ? 'text-primary' : 'text-slate-400'"
          @click="s.lockRatio = !s.lockRatio"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
          锁定宽高比
        </button>
      </div>
      <div class="flex items-center gap-2">
        <div class="flex flex-1 items-center rounded border border-slate-200 px-2">
          <input
            type="number"
            v-model.number="width"
            class="w-full py-1.5 text-xs outline-none"
            @change="applySize('w')"
          />
          <span class="text-[10px] text-slate-400">宽</span>
        </div>
        <span class="text-slate-300">×</span>
        <div class="flex flex-1 items-center rounded border border-slate-200 px-2">
          <input
            type="number"
            v-model.number="height"
            class="w-full py-1.5 text-xs outline-none"
            @change="applySize('h')"
          />
          <span class="text-[10px] text-slate-400">高</span>
        </div>
      </div>
    </div>

    <!-- 画布背景 -->
    <div>
      <div class="mb-2 flex items-center justify-between">
        <span class="text-xs text-slate-500">画布背景</span>
        <button class="text-[11px] text-slate-400 hover:text-primary" @click="editor.resetBackground()">
          重置背景
        </button>
      </div>
      <div class="mb-3 flex gap-1 rounded-lg bg-slate-100 p-1">
        <button
          class="flex-1 rounded-md py-1.5 text-xs transition"
          :class="s.bgMode === 'color' ? 'bg-white text-slate-800 shadow font-medium' : 'text-slate-500'"
          @click="s.bgMode = 'color'"
        >
          纯色
        </button>
        <label
          class="flex flex-1 cursor-pointer items-center justify-center rounded-md py-1.5 text-xs transition"
          :class="s.bgMode === 'image' ? 'bg-white text-slate-800 shadow font-medium' : 'text-slate-500'"
        >
          贴图
          <input type="file" accept="image/*" class="hidden" @change="onBgImage" />
        </label>
      </div>

      <template v-if="s.bgMode === 'color'">
        <p class="mb-1.5 text-[11px] text-slate-400">当前背景色</p>
        <ColorField :model-value="s.bgColor" @update:model-value="editor.setBgColor($event)" />

        <p class="mb-1.5 mt-3 text-[11px] text-slate-400">推荐颜色</p>
        <div class="grid grid-cols-10 gap-1.5">
          <button
            v-for="c in colors"
            :key="c"
            class="aspect-square rounded border border-slate-200 transition hover:scale-110"
            :style="{ background: c }"
            @click="editor.setBgColor(c)"
          ></button>
        </div>
      </template>
      <template v-else>
        <p class="text-[11px] leading-5 text-slate-400">
          已使用上传图片作为背景，可点击上方「贴图」重新选择，或点击「重置背景」恢复默认。
        </p>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import ColorField from '@/components/ui/ColorField.vue'
import { useEditor } from '@/core/PosterEditor'
import { RECOMMEND_COLORS } from '@/core/constants'

const editor = useEditor()
const s = editor.state
const colors = RECOMMEND_COLORS

const width = ref(s.designWidth)
const height = ref(s.designHeight)

watch(
  () => [s.designWidth, s.designHeight],
  ([w, h]) => {
    width.value = w
    height.value = h
  },
)

function applySize(changed: 'w' | 'h') {
  let w = width.value
  let h = height.value
  if (s.lockRatio) {
    const ratio = s.designWidth / s.designHeight
    if (changed === 'w') h = Math.round(w / ratio)
    else w = Math.round(h * ratio)
    width.value = w
    height.value = h
  }
  editor.setCanvasSize(w, h)
}

async function onBgImage(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => editor.setBgImage(reader.result as string)
  reader.readAsDataURL(file)
  ;(e.target as HTMLInputElement).value = ''
}
</script>
