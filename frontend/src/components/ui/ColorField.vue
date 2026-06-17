<template>
  <div class="flex items-center gap-2">
    <label v-if="label" class="w-14 shrink-0 text-xs text-slate-500">{{ label }}</label>
    <div class="relative flex items-center gap-2">
      <input
        type="color"
        :value="normalized"
        class="h-7 w-9 cursor-pointer rounded border border-slate-200 bg-white p-0.5"
        @input="onInput"
      />
      <input
        type="text"
        :value="modelValue"
        class="w-20 rounded border border-slate-200 px-2 py-1 text-xs outline-none focus:border-primary"
        @change="onText"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ modelValue: string; label?: string }>()
const emit = defineEmits<{ 'update:modelValue': [string]; change: [] }>()

const normalized = computed(() => {
  const v = props.modelValue || '#000000'
  return v.startsWith('#') ? v.slice(0, 7) : v
})

function onInput(e: Event) {
  emit('update:modelValue', (e.target as HTMLInputElement).value)
}
function onText(e: Event) {
  emit('update:modelValue', (e.target as HTMLInputElement).value)
  emit('change')
}
</script>
