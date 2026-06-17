<template>
  <div class="p-3">
    <div class="mb-3 flex gap-1 rounded-lg bg-slate-100 p-1">
      <button
        class="flex-1 rounded-md py-1.5 text-xs transition"
        :class="tab === 'upload' ? 'bg-white text-slate-800 shadow font-medium' : 'text-slate-500'"
        @click="tab = 'upload'"
      >
        上传
      </button>
      <button
        class="flex-1 rounded-md py-1.5 text-xs transition"
        :class="tab === 'ai' ? 'bg-white text-slate-800 shadow font-medium' : 'text-slate-500'"
        @click="tab = 'ai'"
      >
        AI 生图
      </button>
    </div>

    <!-- 上传 -->
    <div v-if="tab === 'upload'">
      <label
        class="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-slate-300 py-5 text-xs text-slate-500 hover:border-primary hover:text-primary"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5"/><path d="M12 3v12"/></svg>
        <span>{{ uploading ? '上传中...' : '点击选择本地图片' }}</span>
        <input type="file" accept="image/*" class="hidden" @change="onUpload" />
      </label>

      <!-- 我的上传 -->
      <div v-if="gallery.uploads.value.length" class="mt-4">
        <p class="mb-2 text-xs font-medium text-slate-500">我的上传 ({{ gallery.uploads.value.length }})</p>
        <div class="grid grid-cols-2 gap-2">
          <div
            v-for="(img, i) in gallery.uploads.value"
            :key="i"
            class="group relative aspect-square overflow-hidden rounded-lg border border-slate-200 hover:border-primary"
          >
            <img :src="img" class="h-full w-full cursor-pointer object-cover" referrerpolicy="no-referrer" @click="editor.addImage(img)" />
            <button class="absolute right-1 top-1 hidden h-5 w-5 items-center justify-center rounded-full bg-black/50 text-white group-hover:flex" @click.stop="gallery.removeUpload(img)">×</button>
          </div>
        </div>
      </div>
    </div>

    <!-- AI 生图 -->
    <div v-else>
      <textarea
        v-model="prompt"
        rows="3"
        placeholder="输入提示词，如：一只橘猫趴在窗台上晒太阳"
        class="w-full resize-none rounded-lg border border-slate-200 px-2 py-2 text-xs outline-none focus:border-primary"
      ></textarea>

      <!-- 风格选择 -->
      <p class="mb-1.5 mt-3 text-[11px] text-slate-400">风格</p>
      <div class="flex flex-wrap gap-1.5">
        <button
          v-for="st in styles"
          :key="st"
          class="rounded-full px-2.5 py-1 text-[11px] transition"
          :class="style === st ? 'bg-primary text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
          @click="style = st"
        >
          {{ st }}
        </button>
      </div>

      <!-- 尺寸选择 -->
      <p class="mb-1.5 mt-3 text-[11px] text-slate-400">尺寸</p>
      <div class="flex flex-wrap gap-1.5">
        <button
          v-for="sz in sizes"
          :key="sz.label"
          class="rounded-md px-2.5 py-1 text-[11px] transition"
          :class="size === sz.value ? 'bg-primary text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
          @click="size = sz.value"
        >
          {{ sz.label }}
        </button>
      </div>

      <button
        class="mt-3 w-full rounded-lg bg-primary py-2 text-xs font-medium text-white hover:bg-blue-600 disabled:opacity-60"
        :disabled="aiLoading || !prompt.trim()"
        @click="generate"
      >
        {{ aiLoading ? '生成中（约需 10-30 秒）...' : '生成图片' }}
      </button>
      <p v-if="aiMsg" class="mt-2 text-[11px] text-amber-600">{{ aiMsg }}</p>

      <!-- AI 生成历史 -->
      <div v-if="gallery.aiImages.value.length" class="mt-4">
        <div class="mb-2 flex items-center justify-between">
          <p class="text-xs font-medium text-slate-500">AI 生成 ({{ gallery.aiImages.value.length }})</p>
          <button class="text-[11px] text-slate-400 hover:text-rose-500" @click="gallery.clearAI()">清空</button>
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div
            v-for="(img, i) in gallery.aiImages.value"
            :key="i"
            class="group relative aspect-square overflow-hidden rounded-lg border border-slate-200 hover:border-primary"
          >
            <img :src="img" class="h-full w-full cursor-pointer object-cover" referrerpolicy="no-referrer" @click="editor.addImage(img)" />
            <button class="absolute right-1 top-1 hidden h-5 w-5 items-center justify-center rounded-full bg-black/50 text-white group-hover:flex" @click.stop="gallery.removeAI(img)">×</button>
          </div>
        </div>
      </div>
    </div>

    <p class="mb-2 mt-4 text-xs font-medium text-slate-500">素材图片</p>
    <div class="grid grid-cols-2 gap-2">
      <button
        v-for="(img, i) in presets"
        :key="i"
        class="aspect-square overflow-hidden rounded-lg border border-slate-200 hover:border-primary"
        @click="editor.addImage(img)"
      >
        <img :src="img" class="h-full w-full object-cover" referrerpolicy="no-referrer" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useEditor } from '@/core/PosterEditor'
import { useGallery } from '@/core/useGallery'
import { uploadApi, aiApi } from '@/api'
import { PRESET_IMAGES } from '@/core/constants'

const editor = useEditor()
const gallery = useGallery()
const tab = ref<'upload' | 'ai'>('upload')
const presets = PRESET_IMAGES

const uploading = ref(false)
async function onUpload(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  uploading.value = true
  try {
    const url = await uploadApi.upload(file)
    gallery.addUpload(url)
    await editor.addImage(url)
  } catch (err) {
    alert('上传失败，请重试')
  } finally {
    uploading.value = false
    ;(e.target as HTMLInputElement).value = ''
  }
}

// AI 风格与尺寸
const styles = ['不限', '摄影', '插画', '水彩', '3D', '像素', '油画', '海报']
const style = ref('不限')
const sizes = [
  { label: '1:1', value: '1024*1024' },
  { label: '4:3', value: '1024*768' },
  { label: '3:4', value: '768*1024' },
  { label: '16:9', value: '1280*720' },
  { label: '9:16', value: '720*1280' },
]
const size = ref('1024*1024')

const prompt = ref('')
const aiLoading = ref(false)
const aiMsg = ref('')
async function generate() {
  aiLoading.value = true
  aiMsg.value = ''
  try {
    const fullPrompt = style.value === '不限' ? prompt.value.trim() : `${prompt.value.trim()}，${style.value}风格`
    const { data } = await aiApi.generate(fullPrompt, size.value)
    if (data.fallback && data.message) aiMsg.value = data.message
    gallery.addAI(data.url)
    await editor.addImage(data.url)
  } catch (err: any) {
    aiMsg.value = err.response?.data?.error || 'AI 生图失败，请重试'
  } finally {
    aiLoading.value = false
  }
}
</script>
