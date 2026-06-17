<template>
  <div class="h-full w-72 overflow-y-auto border-l border-slate-200 bg-white">
    <CanvasProps v-if="type === 'none'" />
    <TextProps v-else-if="type === 'text'" />
    <ShapeProps v-else-if="type === 'shape'" />
    <ImageProps v-else-if="type === 'image'" />
    <div v-else class="space-y-4 p-4">
      <h3 class="text-sm font-semibold text-slate-700">多选</h3>
      <p class="text-xs text-slate-400">已选中多个元素，可进行对齐与图层操作。</p>
      <ArrangeControls />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import CanvasProps from './CanvasProps.vue'
import TextProps from './TextProps.vue'
import ShapeProps from './ShapeProps.vue'
import ImageProps from './ImageProps.vue'
import ArrangeControls from './ArrangeControls.vue'
import { useEditor } from '@/core/PosterEditor'

const editor = useEditor()
const type = computed(() => editor.state.selectionType)
</script>
