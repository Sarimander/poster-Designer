<template>
  <div class="flex items-center gap-2">
    <label class="w-14 shrink-0 text-xs text-slate-500">{{ label }}</label>
    <input
      type="range"
      :min="min"
      :max="max"
      :step="step"
      :value="modelValue"
      class="h-1 flex-1"
      @input="onRange"
      @change="$emit('change')"
    />
    <input
      type="number"
      :min="min"
      :max="max"
      :step="step"
      :value="round(modelValue)"
      class="w-14 rounded border border-slate-200 px-1.5 py-1 text-xs outline-none focus:border-primary"
      @change="onNumber"
    />
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  modelValue: number
  label: string
  min?: number
  max?: number
  step?: number
}>()
const emit = defineEmits<{ 'update:modelValue': [number]; change: [] }>()

const min = props.min ?? 0
const max = props.max ?? 100
const step = props.step ?? 1

function round(v: number) {
  return Math.round((v ?? 0) * 100) / 100
}
function onRange(e: Event) {
  emit('update:modelValue', Number((e.target as HTMLInputElement).value))
}
function onNumber(e: Event) {
  emit('update:modelValue', Number((e.target as HTMLInputElement).value))
  emit('change')
}
</script>
