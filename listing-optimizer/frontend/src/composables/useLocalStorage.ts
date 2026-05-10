import { ref, watch } from 'vue'
import type { UsageData, HistoryItem } from '../types'

const USAGE_KEY = 'listing_optimizer_usage'
const HISTORY_KEY = 'listing_optimizer_history'
const MAX_HISTORY = 10
const DEFAULT_DAILY_LIMIT = 5

export function useUsage() {
  const usage = ref<UsageData>({ date: '', count: 0 })

  const loadUsage = () => {
    const today = new Date().toISOString().split('T')[0]
    const stored = localStorage.getItem(USAGE_KEY)
    if (stored) {
      const data = JSON.parse(stored) as UsageData
      if (data.date === today) {
        usage.value = data
      } else {
        usage.value = { date: today, count: 0 }
      }
    } else {
      usage.value = { date: today, count: 0 }
    }
  }

  const incrementUsage = () => {
    const today = new Date().toISOString().split('T')[0]
    usage.value = { date: today, count: usage.value.count + 1 }
    localStorage.setItem(USAGE_KEY, JSON.stringify(usage.value))
  }

  const remaining = () => Math.max(0, DEFAULT_DAILY_LIMIT - usage.value.count)
  const isLimited = () => remaining() <= 0

  loadUsage()

  return { usage, incrementUsage, remaining, isLimited, DEFAULT_DAILY_LIMIT }
}

export function useHistory() {
  const history = ref<HistoryItem[]>([])

  const loadHistory = () => {
    const stored = localStorage.getItem(HISTORY_KEY)
    if (stored) {
      history.value = JSON.parse(stored) as HistoryItem[]
    }
  }

  const addHistory = (item: Omit<HistoryItem, 'id' | 'timestamp'>) => {
    const newItem: HistoryItem = {
      ...item,
      id: Date.now().toString(),
      timestamp: Date.now()
    }
    history.value = [newItem, ...history.value].slice(0, MAX_HISTORY)
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history.value))
  }

  const removeHistory = (id: string) => {
    history.value = history.value.filter(item => item.id !== id)
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history.value))
  }

  loadHistory()

  return { history, addHistory, removeHistory }
}