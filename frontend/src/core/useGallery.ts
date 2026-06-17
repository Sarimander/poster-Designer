import { ref, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'

// 用户图库：保存「我的上传」与「AI 生成」的图片地址，按用户区分并持久化到 localStorage。
export interface GalleryData {
  uploads: string[]
  aiImages: string[]
}

function keyOf(username: string) {
  return `gallery_${username}`
}

function load(username: string): GalleryData {
  try {
    const raw = localStorage.getItem(keyOf(username))
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore */
  }
  return { uploads: [], aiImages: [] }
}

const uploads = ref<string[]>([])
const aiImages = ref<string[]>([])
let bound = ''

export function useGallery() {
  const auth = useAuthStore()
  const username = auth.user?.username || 'guest'

  // 切换用户时重新加载
  if (bound !== username) {
    const data = load(username)
    uploads.value = data.uploads
    aiImages.value = data.aiImages
    bound = username
  }

  watch(
    [uploads, aiImages],
    () => {
      localStorage.setItem(
        keyOf(username),
        JSON.stringify({ uploads: uploads.value, aiImages: aiImages.value }),
      )
    },
    { deep: true },
  )

  function addUpload(url: string) {
    if (!uploads.value.includes(url)) uploads.value.unshift(url)
  }
  function addAI(url: string) {
    if (!aiImages.value.includes(url)) aiImages.value.unshift(url)
  }
  function removeUpload(url: string) {
    uploads.value = uploads.value.filter((u) => u !== url)
  }
  function removeAI(url: string) {
    aiImages.value = aiImages.value.filter((u) => u !== url)
  }
  function clearAI() {
    aiImages.value = []
  }

  return { uploads, aiImages, addUpload, addAI, removeUpload, removeAI, clearAI }
}
