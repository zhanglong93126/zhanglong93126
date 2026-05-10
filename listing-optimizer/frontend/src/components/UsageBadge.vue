<script setup lang="ts">
defineProps<{
  remaining: number
  total: number
}>()
</script>

<template>
  <div class="flex items-center gap-2 px-3 py-1.5 bg-amber-50 rounded-full text-sm">
    <span class="text-amber-600">📅 今日剩余</span>
    <span class="font-semibold text-amber-700">{{ remaining }}/{{ total }} 次</span>
  </div>
</template>