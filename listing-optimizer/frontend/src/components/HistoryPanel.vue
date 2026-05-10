<script setup lang="ts">
import type { HistoryItem } from '../types'

defineProps<{
  history: HistoryItem[]
}>()

const emit = defineEmits<{
  select: [item: HistoryItem]
  delete: [id: string]
}>()

const formatTime = (ts: number) => {
  const date = new Date(ts)
  return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`
}
</script>

<template>
  <div class="bg-white rounded-lg shadow-sm border border-gray-100 p-4">
    <h3 class="font-semibold text-gray-700 mb-3">历史记录</h3>
    <div v-if="history.length === 0" class="text-gray-400 text-sm text-center py-4">
      暂无历史记录
    </div>
    <ul v-else class="space-y-2">
      <li
        v-for="item in history"
        :key="item.id"
        class="group flex items-center justify-between p-2 rounded hover:bg-gray-50 cursor-pointer transition-colors"
        @click="emit('select', item)"
      >
        <div class="flex-1 min-w-0">
          <div class="text-sm font-medium text-gray-800 truncate">{{ item.productName }}</div>
          <div class="text-xs text-gray-500 flex gap-2">
            <span>{{ item.platform }}</span>
            <span>•</span>
            <span class="truncate">{{ item.titlePreview }}</span>
          </div>
          <div class="text-xs text-gray-400">{{ formatTime(item.timestamp) }}</div>
        </div>
        <button
          @click.stop="emit('delete', item.id)"
          class="opacity-0 group-hover:opacity-100 px-2 py-1 text-xs text-red-500 hover:bg-red-50 rounded transition-all"
        >
          删除
        </button>
      </li>
    </ul>
  </div>
</template>