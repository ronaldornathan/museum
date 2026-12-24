<script setup lang="ts">
import { useAppStore } from '../composables/useAppStore'

const { toasts } = useAppStore()
</script>

<template>
  <div
    class="fixed top-24 right-4 sm:right-6 z-[90] flex flex-col gap-2 pointer-events-none"
    aria-live="polite"
  >
    <TransitionGroup name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="pointer-events-auto px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium
               backdrop-blur-2xl backdrop-saturate-[180%] border
               shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_12px_30px_rgba(0,0,0,0.28)]"
        :class="
          toast.tone === 'warm'
            ? 'bg-amber-400/20 border-amber-200/40 text-amber-50'
            : toast.tone === 'success'
              ? 'bg-emerald-400/20 border-emerald-200/40 text-emerald-50'
              : 'bg-white/15 border-white/25 text-white'
        "
      >
        {{ toast.text }}
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(0.95);
}
</style>
