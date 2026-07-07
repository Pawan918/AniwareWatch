<script setup lang="ts">
// Canonical section-level error state: amber cloud-off message + cyan refresh
// button. Vertical padding comes from the caller via the class attribute.
defineProps<{ title?: string; message: string }>()

defineEmits<{ retry: [] }>()
</script>

<template>
  <BaseEmptyState icon="lucide:cloud-off" tone="amber" :title="title" size="md">
    {{ message }}
    <template #actions>
      <RefreshButton class="mt-1" @click="$emit('retry')" />
    </template>
  </BaseEmptyState>
</template>
