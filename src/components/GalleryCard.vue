<script setup lang="ts">
import SmartImage from './SmartImage.vue'
import type { Publication } from '../composables/useAppStore'

export type { Publication }

defineProps<{
  publication: Pick<
    Publication,
    'id' | 'title' | 'subtitle' | 'author' | 'image' | 'theme'
  >
  isActive?: boolean
}>()
</script>

<template>
  <article
    class="grid w-[min(78vw,380px)] aspect-[4/5] rounded-[2rem] overflow-hidden
           border border-white/25 select-none bg-neutral-900/60
           shadow-[0_24px_60px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.35)]
           transition-all duration-500"
    :class="isActive ? 'ring-1 ring-amber-200/35' : 'brightness-90'"
  >
    <!-- Élément 1 : image avec skeleton et icône de secours -->
    <SmartImage
      :src="publication.image"
      :alt="publication.title"
      class="col-start-1 row-start-1 w-full h-full"
    />

    <!-- Élément 2 : bandeau texte superposé en bas (glassmorphism sobre) -->
    <div
      class="col-start-1 row-start-1 self-end m-3 p-4 rounded-2xl z-10
             bg-black/38 backdrop-blur-2xl backdrop-saturate-[160%]
             border border-white/20
             shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_8px_24px_rgba(0,0,0,0.22)]"
    >
      <div class="flex items-center justify-between gap-2 mb-1">
        <span
          v-if="publication.theme"
          class="text-[10px] uppercase tracking-[0.14em] font-medium text-amber-200/90"
        >
          {{ publication.theme }}
        </span>
      </div>
      <h3 class="text-lg font-semibold text-white leading-tight truncate">
        {{ publication.title }}
      </h3>
      <p
        v-if="publication.subtitle || publication.author"
        class="mt-1 text-xs sm:text-sm text-white/75 line-clamp-2"
      >
        {{ publication.subtitle }}
        <span v-if="publication.author" class="text-white/95 font-medium">
          {{ publication.subtitle ? ' · ' : '' }}{{ publication.author }}
        </span>
      </p>
    </div>
  </article>
</template>
