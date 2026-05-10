<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  text: string
}>()

const copied = ref(false)

const copy = async () => {
  try {
    await navigator.clipboard.writeText(props.text)
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  } catch (err) {
    console.error('Copy failed:', err)
  }
}
</script>

<template>
  <button
    @click="copy"
    class="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded transition-colors"
  >
    {{ copied ? '✓ 已复制' : '复制' }}
  </button>
</template>