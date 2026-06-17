<template>
  <div class="flex h-screen flex-col overflow-hidden">
    <TopBar :save-status="saveStatus" @download="download" />
    <div class="flex min-h-0 flex-1">
      <LeftPanel />
      <CanvasStage class="flex-1" />
      <RightPanel />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import TopBar from '@/components/TopBar.vue'
import LeftPanel from '@/components/left/LeftPanel.vue'
import CanvasStage from '@/components/CanvasStage.vue'
import RightPanel from '@/components/right/RightPanel.vue'
import { useEditor } from '@/core/PosterEditor'
import { posterApi } from '@/api'

const editor = useEditor()
const saveStatus = ref('')
const posterId = ref<number | null>(null)
let saveTimer: number | undefined

// 初始化：加载用户当前海报，没有则新建
onMounted(async () => {
  try {
    const { data } = await posterApi.list()
    if (data.posters.length > 0) {
      posterId.value = data.posters[0].id
      const res = await posterApi.get(posterId.value)
      await editor.loadFromData(res.data.poster.data)
    } else {
      const res = await posterApi.create({ name: '我的海报' })
      posterId.value = res.data.poster.id
    }
  } catch (e) {
    console.error('加载海报失败', e)
  }
  // 监听变更，防抖自动保存
  watch(
    () => editor.state.version,
    () => scheduleSave(),
  )
})

function scheduleSave() {
  if (!posterId.value) return
  saveStatus.value = '编辑中...'
  clearTimeout(saveTimer)
  saveTimer = window.setTimeout(save, 1200)
}

async function save() {
  if (!posterId.value) return
  try {
    saveStatus.value = '保存中...'
    await posterApi.update(posterId.value, {
      data: editor.toJSON(),
      thumbnail: editor.thumbnail(),
    })
    saveStatus.value = '已保存'
    setTimeout(() => {
      if (saveStatus.value === '已保存') saveStatus.value = ''
    }, 2000)
  } catch (e) {
    saveStatus.value = '保存失败'
  }
}

function download() {
  const url = editor.exportPNG()
  const a = document.createElement('a')
  a.href = url
  a.download = `海报_${Date.now()}.png`
  a.click()
}
</script>
