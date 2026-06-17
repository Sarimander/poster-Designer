<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-4">
    <div class="w-full max-w-sm rounded-2xl bg-white p-8 shadow-xl">
      <div class="text-center mb-6">
        <h1 class="text-2xl font-bold text-slate-800">在线海报设计</h1>
        <p class="text-xs text-slate-400 mt-1">登录后编辑内容将自动保存到服务器</p>
      </div>

      <div class="flex rounded-lg bg-slate-100 p-1 mb-6">
        <button
          class="flex-1 py-2 text-sm rounded-md transition"
          :class="mode === 'login' ? 'bg-white text-slate-800 shadow font-medium' : 'text-slate-500'"
          @click="switchMode('login')"
        >
          登录
        </button>
        <button
          class="flex-1 py-2 text-sm rounded-md transition"
          :class="mode === 'register' ? 'bg-white text-rose-500 shadow font-medium' : 'text-slate-500'"
          @click="switchMode('register')"
        >
          注册
        </button>
      </div>

      <form @submit.prevent="submit" class="space-y-4">
        <div>
          <label class="block text-xs text-slate-600 mb-1">
            <span class="text-rose-500">*</span> 用户名
          </label>
          <input
            v-model.trim="username"
            type="text"
            placeholder="请输入用户名"
            class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
          />
        </div>

        <div>
          <label class="block text-xs text-slate-600 mb-1">
            <span class="text-rose-500">*</span> 密码
          </label>
          <div class="relative">
            <input
              v-model="password"
              :type="showPwd ? 'text' : 'password'"
              placeholder="请输入密码"
              class="w-full rounded-lg border border-slate-300 px-3 py-2 pr-10 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
            <button
              type="button"
              class="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs"
              @click="showPwd = !showPwd"
            >
              {{ showPwd ? '隐藏' : '显示' }}
            </button>
          </div>
        </div>

        <p v-if="error" class="text-xs text-rose-500">{{ error }}</p>

        <button
          type="submit"
          :disabled="loading"
          class="w-full rounded-lg bg-primary py-2.5 text-sm font-medium text-white transition hover:bg-blue-600 disabled:opacity-60"
        >
          {{ loading ? '处理中...' : mode === 'login' ? '登录' : '注册并登录' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

const mode = ref<'login' | 'register'>('login')
const username = ref('')
const password = ref('')
const showPwd = ref(false)
const loading = ref(false)
const error = ref('')

function switchMode(m: 'login' | 'register') {
  mode.value = m
  error.value = ''
}

async function submit() {
  if (!username.value || !password.value) {
    error.value = '请输入用户名和密码'
    return
  }
  loading.value = true
  error.value = ''
  try {
    if (mode.value === 'login') {
      await auth.login(username.value, password.value)
    } else {
      await auth.register(username.value, password.value)
    }
    router.push('/')
  } catch (e: any) {
    error.value = e.response?.data?.error || '操作失败，请重试'
  } finally {
    loading.value = false
  }
}
</script>
