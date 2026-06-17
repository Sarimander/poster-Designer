import axios from 'axios'
import client from './client'

export interface User {
  id: number
  username: string
}

export interface PosterMeta {
  id: number
  name: string
  thumbnail: string
  updatedAt: string
  createdAt: string
}

export interface Poster extends PosterMeta {
  data: string
}

export const authApi = {
  register(username: string, password: string) {
    return client.post<{ token: string; user: User }>('/register', { username, password })
  },
  login(username: string, password: string) {
    return client.post<{ token: string; user: User }>('/login', { username, password })
  },
  me() {
    return client.get<{ user: User }>('/me')
  },
}

export const posterApi = {
  list() {
    return client.get<{ posters: PosterMeta[] }>('/posters')
  },
  get(id: number) {
    return client.get<{ poster: Poster }>(`/posters/${id}`)
  },
  create(payload: { name?: string; data?: string; thumbnail?: string }) {
    return client.post<{ poster: Poster }>('/posters', payload)
  },
  update(id: number, payload: { name?: string; data?: string; thumbnail?: string }) {
    return client.put<{ poster: Poster }>(`/posters/${id}`, payload)
  },
  remove(id: number) {
    return client.delete(`/posters/${id}`)
  },
}

interface OSSPolicy {
  ossEnabled: boolean
  accessKeyId?: string
  policy?: string
  signature?: string
  host?: string
  dir?: string
}

// 本地上传降级方案
async function uploadLocal(file: File): Promise<string> {
  const form = new FormData()
  form.append('file', file)
  const { data } = await client.post<{ url: string }>('/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data.url
}

// 阿里云 OSS 前端直传（PostObject 表单上传）
async function uploadToOSS(file: File, policy: OSSPolicy): Promise<string> {
  const ext = file.name.includes('.') ? file.name.slice(file.name.lastIndexOf('.')) : ''
  const key = `${policy.dir}${Date.now()}_${Math.random().toString(36).slice(2, 8)}${ext}`

  const form = new FormData()
  form.append('key', key)
  form.append('policy', policy.policy!)
  form.append('OSSAccessKeyId', policy.accessKeyId!)
  form.append('signature', policy.signature!)
  form.append('success_action_status', '200')
  form.append('file', file)

  // 直接 POST 到 OSS，不携带本应用的 Authorization 头
  await axios.post(policy.host!, form)
  return `${policy.host}/${key}`
}

export const uploadApi = {
  async upload(file: File): Promise<string> {
    try {
      const { data } = await client.get<OSSPolicy>('/oss/policy')
      if (data.ossEnabled) {
        return await uploadToOSS(file, data)
      }
    } catch (e) {
      console.warn('获取 OSS 签名失败，回退本地上传', e)
    }
    return uploadLocal(file)
  },
}

export const aiApi = {
  generate(prompt: string, size = '1024*1024') {
    return client.post<{ url: string; fallback: boolean; message?: string }>('/ai/image', {
      prompt,
      size,
    })
  },
}
