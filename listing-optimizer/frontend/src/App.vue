<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import axios from 'axios'
import type { GenerateRequest, GenerateResponse, HistoryItem } from './types'
import { useUsage, useHistory } from './composables/useLocalStorage'
import CopyButton from './components/CopyButton.vue'
import UsageBadge from './components/UsageBadge.vue'
import HistoryPanel from './components/HistoryPanel.vue'

const { usage, incrementUsage, remaining, isLimited, DEFAULT_DAILY_LIMIT } = useUsage()
const { history, addHistory, removeHistory } = useHistory()

const productName = ref('')
const features = ref('')
const platform = ref<'Amazon' | 'Shopify' | 'Etsy'>('Amazon')
const language = ref('English')
const tone = ref<'professional' | 'friendly' | 'urgent'>('professional')
const keywordCount = ref(10)

const loading = ref(false)
const result = ref<GenerateResponse | null>(null)
const error = ref('')

const platforms = ['Amazon', 'Shopify', 'Etsy'] as const
const languages = ['English', 'German', 'French', 'Japanese', 'Spanish']
const tones = [
  { value: 'professional', label: '专业' },
  { value: 'friendly', label: '亲切' },
  { value: 'urgent', label: '紧迫' }
]

const totalChars = computed(() => {
  if (!result.value) return 0
  return result.value.title.length + result.value.bullet_points.join('').length
})

const readTime = computed(() => Math.ceil(totalChars.value / 300))

const fillDemo = () => {
  productName.value = 'Wireless Bluetooth Headphones'
  features.value = '主动降噪,30小时续航,蓝牙5.0,舒适耳罩,内置麦克风'
  platform.value = 'Amazon'
  language.value = 'English'
  tone.value = 'professional'
  keywordCount.value = 10
}

const generate = async () => {
  if (!productName.value || !features.value || isLimited.value) return

  loading.value = true
  error.value = ''
  result.value = null

  try {
    const res = await axios.post<GenerateResponse>('/api/generate', {
      productName: productName.value,
      features: features.value,
      platform: platform.value,
      language: language.value,
      tone: tone.value,
      keywordCount: keywordCount.value
    } as GenerateRequest, { timeout: 30000 })

    result.value = res.data
    incrementUsage()

    if (result.value) {
      addHistory({
        productName: productName.value,
        platform: platform.value,
        titlePreview: result.value.title.slice(0, 30),
        fullData: result.value
      })
    }
  } catch (err: any) {
    if (err.response?.data?.error) {
      error.value = err.response.data.error
    } else if (err.code === 'ECONNABORTED') {
      error.value = 'AI 响应较慢，请稍候重试'
    } else {
      error.value = '生成失败，请稍后重试'
    }
  } finally {
    loading.value = false
  }
}

const selectHistory = (item: HistoryItem) => {
  productName.value = item.productName
  platform.value = item.platform as typeof platform.value
  result.value = item.fullData
  error.value = ''
}

const copyAllBulletPoints = async () => {
  if (!result.value) return
  const text = result.value.bullet_points.map((bp, i) => `${i + 1}. ${bp}`).join('\n')
  await navigator.clipboard.writeText(text)
}

const copyAllKeywords = async () => {
  if (!result.value) return
  await navigator.clipboard.writeText(result.value.keywords.join(', '))
}

let debounceTimer: number | null = null
const debouncedGenerate = () => {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = window.setTimeout(generate, 500) as unknown as number
}
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <header class="bg-white shadow-sm">
      <div class="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <h1 class="text-xl font-bold text-gray-800">跨境 Listing AI 优化师</h1>
        <div class="flex items-center gap-4">
          <UsageBadge :remaining="remaining()" :total="DEFAULT_DAILY_LIMIT" />
          <button
            @click="fillDemo"
            class="px-3 py-1.5 text-sm bg-purple-100 text-purple-700 rounded-full hover:bg-purple-200 transition-colors"
          >
            ✨ 示例
          </button>
        </div>
      </div>
    </header>

    <main class="max-w-6xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 space-y-6">
        <div class="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
          <h2 class="font-semibold text-gray-700 mb-4">产品信息</h2>

          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">产品名称</label>
              <input
                v-model="productName"
                type="text"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="输入产品名称"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">产品特性</label>
              <textarea
                v-model="features"
                rows="3"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="输入特性，用逗号或换行分隔"
              ></textarea>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">目标平台</label>
                <select
                  v-model="platform"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option v-for="p in platforms" :key="p" :value="p">{{ p }}</option>
                </select>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">目标语言</label>
                <select
                  v-model="language"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option v-for="lang in languages" :key="lang" :value="lang">{{ lang }}</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">语气风格</label>
                <select
                  v-model="tone"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option v-for="t in tones" :key="t.value" :value="t.value">{{ t.label }}</option>
                </select>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">关键词数量: {{ keywordCount }}</label>
                <input
                  v-model="keywordCount"
                  type="range"
                  min="5"
                  max="15"
                  class="w-full"
                />
              </div>
            </div>

            <button
              @click="debouncedGenerate"
              :disabled="loading || !productName || !features || isLimited()"
              class="w-full py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              {{ loading ? '生成中...' : isLimited() ? '今日次数已用完' : '生成优化文案' }}
            </button>

            <p v-if="error" class="text-red-500 text-sm text-center">{{ error }}</p>
          </div>
        </div>

        <div v-if="result" class="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
          <h2 class="font-semibold text-gray-700 mb-4">优化结果</h2>

          <div class="space-y-6">
            <div>
              <div class="flex items-center justify-between mb-2">
                <span class="font-medium text-gray-700">SEO 标题</span>
                <span class="text-xs text-gray-500">{{ result.title.length }} 字符</span>
              </div>
              <div class="p-3 bg-gray-50 rounded-lg flex items-center justify-between">
                <span class="text-gray-800">{{ result.title }}</span>
                <CopyButton :text="result.title" />
              </div>
            </div>

            <div>
              <span class="font-medium text-gray-700 mb-2 block">五点描述</span>
              <div class="space-y-2">
                <div
                  v-for="(bp, idx) in result.bullet_points"
                  :key="idx"
                  class="p-3 bg-gray-50 rounded-lg flex items-start gap-3"
                >
                  <span class="text-lg">{{ ['💡', '⚡', '🎯', '✨', '🔧'][idx] }}</span>
                  <span class="text-gray-800 flex-1">{{ bp }}</span>
                  <CopyButton :text="bp" />
                </div>
              </div>
              <button
                @click="copyAllBulletPoints"
                class="mt-2 px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded transition-colors"
              >
                复制全部
              </button>
            </div>

            <div>
              <div class="flex items-center justify-between mb-2">
                <span class="font-medium text-gray-700">关键词</span>
                <button
                  @click="copyAllKeywords"
                  class="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded"
                >
                  复制全部
                </button>
              </div>
              <div class="flex flex-wrap gap-2">
                <span
                  v-for="kw in result.keywords"
                  :key="kw"
                  class="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm"
                >
                  {{ kw }}
                </span>
              </div>
            </div>

            <div class="text-sm text-gray-500 text-center pt-2 border-t">
              总字符: {{ totalChars }} | 预估阅读时间: {{ readTime }} 秒
            </div>
          </div>
        </div>
      </div>

      <div class="lg:col-span-1">
        <HistoryPanel
          :history="history"
          @select="selectHistory"
          @delete="removeHistory"
        />
      </div>
    </main>
  </div>
</template>