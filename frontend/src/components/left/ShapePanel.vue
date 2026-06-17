<template>
  <div class="p-3">
    <div class="mb-3 flex gap-1 rounded-lg bg-slate-100 p-1">
      <button
        v-for="cat in shapeCategories"
        :key="cat.key"
        class="flex-1 rounded-md py-1.5 text-xs transition"
        :class="active === cat.key ? 'bg-white text-slate-800 shadow font-medium' : 'text-slate-500'"
        @click="active = cat.key"
      >
        {{ cat.label }}
      </button>
    </div>

    <div class="grid grid-cols-3 gap-2">
      <button
        v-for="item in currentItems"
        :key="item.id"
        class="flex aspect-square items-center justify-center rounded-lg border border-slate-200 p-2 transition hover:border-primary hover:bg-slate-50"
        :title="item.name"
        @click="editor.addShape(item.svg)"
        v-html="item.svg"
      ></button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { shapeCategories } from '@/core/shapes'
import { useEditor } from '@/core/PosterEditor'

const editor = useEditor()
const active = ref(shapeCategories[0].key)
const currentItems = computed(
  () => shapeCategories.find((c) => c.key === active.value)?.items ?? [],
)
</script>
