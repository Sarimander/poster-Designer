<template>
  <div class="space-y-4 p-4">
    <h3 class="text-sm font-semibold text-slate-700">文本</h3>

    <!-- 文字内容 -->
    <div>
      <p class="mb-1.5 text-[11px] text-slate-400">文字内容</p>
      <textarea
        :value="s.text"
        rows="2"
        class="w-full resize-none rounded border border-slate-200 px-2 py-1.5 text-xs outline-none focus:border-primary"
        @input="set('text', ($event.target as HTMLTextAreaElement).value)"
        @change="editor.commit()"
      ></textarea>
    </div>

    <!-- 字体 / 字号 / 颜色 -->
    <div class="space-y-2">
      <div class="flex items-center gap-2">
        <label class="w-14 shrink-0 text-xs text-slate-500">字体</label>
        <select
          :value="s.fontFamily"
          class="flex-1 rounded border border-slate-200 px-2 py-1.5 text-xs outline-none focus:border-primary"
          @change="commitSet('fontFamily', ($event.target as HTMLSelectElement).value)"
        >
          <option v-for="f in fonts" :key="f.value" :value="f.value">{{ f.label }}</option>
        </select>
      </div>
      <div class="flex items-center gap-2">
        <label class="w-14 shrink-0 text-xs text-slate-500">字号</label>
        <input
          type="number"
          :value="s.fontSize"
          class="w-20 rounded border border-slate-200 px-2 py-1.5 text-xs outline-none focus:border-primary"
          @change="commitSet('fontSize', Number(($event.target as HTMLInputElement).value))"
        />
      </div>
      <ColorField label="颜色" :model-value="s.fill" @update:model-value="commitSet('fill', $event)" />
    </div>

    <!-- 样式 -->
    <div>
      <p class="mb-1.5 text-[11px] text-slate-400">样式</p>
      <div class="flex gap-1">
        <button :class="btn(s.fontWeight === 'bold' || s.fontWeight === 700)" @click="toggleWeight" title="加粗">
          <b>B</b>
        </button>
        <button :class="btn(s.fontStyle === 'italic')" @click="commitSet('fontStyle', s.fontStyle === 'italic' ? 'normal' : 'italic')" title="斜体">
          <i>I</i>
        </button>
        <button :class="btn(s.underline)" @click="commitSet('underline', !s.underline)" title="下划线">
          <u>U</u>
        </button>
        <button :class="btn(s.linethrough)" @click="commitSet('linethrough', !s.linethrough)" title="删除线">
          <s>S</s>
        </button>
      </div>
    </div>

    <!-- 对齐 -->
    <div>
      <p class="mb-1.5 text-[11px] text-slate-400">对齐方式</p>
      <div class="flex gap-1">
        <button v-for="a in ['left', 'center', 'right']" :key="a" :class="btn(s.textAlign === a)" @click="commitSet('textAlign', a)">
          <span class="text-xs">{{ a === 'left' ? '左' : a === 'center' ? '中' : '右' }}</span>
        </button>
      </div>
    </div>

    <SliderField label="字间距" :min="-20" :max="100" :model-value="s.charSpacing / 10" @update:model-value="set('charSpacing', $event * 10)" @change="editor.commit()" />
    <SliderField label="行间距" :min="0.5" :max="3" :step="0.1" :model-value="s.lineHeight" @update:model-value="set('lineHeight', $event)" @change="editor.commit()" />
    <SliderField label="透明度" :min="0" :max="1" :step="0.01" :model-value="s.opacity" @update:model-value="set('opacity', $event)" @change="editor.commit()" />

    <ShadowControls />
    <hr class="border-slate-100" />
    <ArrangeControls />
  </div>
</template>

<script setup lang="ts">
import ColorField from '@/components/ui/ColorField.vue'
import SliderField from '@/components/ui/SliderField.vue'
import ShadowControls from './ShadowControls.vue'
import ArrangeControls from './ArrangeControls.vue'
import { useEditor } from '@/core/PosterEditor'
import { FONT_FAMILIES } from '@/core/constants'

const editor = useEditor()
const s = editor.state.sel
const fonts = FONT_FAMILIES

function set(k: string, v: any) {
  editor.set(k, v)
}
function commitSet(k: string, v: any) {
  editor.set(k, v)
  editor.commit()
}
function toggleWeight() {
  const bold = s.fontWeight === 'bold' || s.fontWeight === 700
  commitSet('fontWeight', bold ? 'normal' : 'bold')
}
function btn(active: boolean) {
  return [
    'flex h-8 w-8 items-center justify-center rounded border text-sm transition',
    active ? 'border-primary bg-primary/10 text-primary' : 'border-slate-200 text-slate-600 hover:border-primary',
  ]
}
</script>
