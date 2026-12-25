<script setup lang="ts">
import { ref, watch } from 'vue'
import { ImageOff } from 'lucide-vue-next'

const props = withDefaults(
  defineProps<{
    src: string
    alt: string
    imgClass?: string
    loading?: 'lazy' | 'eager'
  }>(),
  {
    imgClass: 'w-full h-full object-cover',
    loading: 'lazy',
  }
)

const status = ref<'loading' | 'loaded' | 'error'>('loading')

watch(
  () => props.src,
  (val) => {
    if (!val) {
      status.value = 'error'
    } else {
      status.value = 'loading'
    }
  },
  { immediate: true }
)

function onLoad() {
  status.value = 'loaded'
}

function onError() {
  status.value = 'error'
}
</script>

<template>
  <div class="relative w-full h-full overflow-hidden bg-neutral-900/70">
    <!-- Skeleton sobre pendant le chargement -->
    <div
      v-if="status === 'loading'"
      class="absolute inset-0 bg-gradient-to-br from-white/8 via-white/4 to-white/10 animate-pulse"
      aria-hidden="true"
    />

    <!-- Icône élégante si l'image ne charge pas (jamais de texte alt brut) -->
    <div
      v-if="status === 'error'"
      class="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4
             bg-gradient-to-br from-[#231b14] to-[#14100d] text-amber-100/55"
      role="img"
      :aria-label="alt"
    >
      <ImageOff class="size-9 stroke-[1.5]" aria-hidden="true" />
      <span class="text-[11px] text-center leading-snug text-white/50 max-w-[160px] truncate">
        Image indisponible
      </span>
    </div>

    <img
      v-show="status !== 'error'"
      :src="src"
      :alt="alt"
      :loading="loading"
      draggable="false"
      :class="[
        imgClass,
        'transition-opacity duration-500',
        status === 'loaded' ? 'opacity-100' : 'opacity-0',
      ]"
      @load="onLoad"
      @error="onError"
    />
  </div>
</template>
