<script setup lang="ts">
import { computed, inject, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Heart, Bookmark, Share2, Maximize2 } from 'lucide-vue-next'
import GalleryCard from '../components/GalleryCard.vue'
import { useAppStore } from '../composables/useAppStore'
import { useClassicalAudio } from '../composables/useClassicalAudio'

const router = useRouter()
const setBackground = inject<(url?: string) => void>('setBackground')
const { publications, isLiked, toggleLike, isSaved, toggleSave, shareItem } =
  useAppStore()
const { setTheme } = useClassicalAudio()

const currentIndex = ref(0)

const currentPublication = computed(
  () => publications.value[currentIndex.value]
)

const isCurrentLiked = computed(() =>
  currentPublication.value ? isLiked(currentPublication.value.id) : false
)

const isCurrentSaved = computed(() =>
  currentPublication.value ? isSaved(currentPublication.value.id) : false
)

function goTo(index: number) {
  if (!publications.value.length) return
  currentIndex.value = Math.max(
    0,
    Math.min(index, publications.value.length - 1)
  )
}

function goPrev() {
  goTo(currentIndex.value - 1)
}

function goNext() {
  goTo(currentIndex.value + 1)
}

function handleCardClick(index: number) {
  if (index === currentIndex.value) {
    const pub = publications.value[index]
    if (pub) router.push(`/artwork/${pub.id}`)
  } else {
    goTo(index)
  }
}

function handleLike() {
  if (currentPublication.value) toggleLike(currentPublication.value.id)
}

function handleSave() {
  if (currentPublication.value) toggleSave(currentPublication.value.id)
}

function handleShare() {
  const pub = currentPublication.value
  if (!pub) return
  shareItem({
    title: pub.title,
    text: `Découvrez « ${pub.title} » de ${pub.author}`,
    hashPath: `/artwork/${pub.id}`,
    pubId: pub.id,
  })
}

function openDetail() {
  if (currentPublication.value) {
    router.push(`/artwork/${currentPublication.value.id}`)
  }
}

// Disposition quasi-3D
function getCardStyle(index: number) {
  const offset = index - currentIndex.value
  const abs = Math.abs(offset)

  if (abs === 0) {
    return {
      transform: 'translateX(0px) translateZ(0px) rotateY(0deg) scale(1)',
      opacity: 1,
      zIndex: 30,
      pointerEvents: 'auto' as const,
    }
  }

  if (abs === 1) {
    const dir = Math.sign(offset)
    return {
      transform: `translateX(${dir * 62}%) translateZ(-140px) rotateY(${-dir * 26}deg) scale(0.86)`,
      opacity: 0.72,
      zIndex: 20,
      pointerEvents: 'auto' as const,
    }
  }

  const dir = Math.sign(offset)
  return {
    transform: `translateX(${dir * 105}%) translateZ(-280px) rotateY(${-dir * 38}deg) scale(0.7)`,
    opacity: 0,
    zIndex: 10,
    pointerEvents: 'none' as const,
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (
    event.target instanceof HTMLInputElement ||
    event.target instanceof HTMLTextAreaElement
  ) {
    return
  }

  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    goPrev()
  } else if (event.key === 'ArrowRight') {
    event.preventDefault()
    goNext()
  } else if (event.key === 'Enter' && currentPublication.value) {
    openDetail()
  }
}

let startX = 0
function handlePointerDown(event: PointerEvent) {
  startX = event.clientX
}
function handlePointerUp(event: PointerEvent) {
  const deltaX = event.clientX - startX
  if (deltaX > 55) goPrev()
  else if (deltaX < -55) goNext()
}

watch(
  currentPublication,
  (pub) => {
    if (pub?.image) setBackground?.(pub.image)
    if (pub?.theme) setTheme(pub.theme)
  },
  { immediate: true }
)

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <section
    class="relative w-full max-w-6xl mx-auto flex flex-col-reverse sm:flex-row items-center justify-center gap-6 sm:gap-10 px-4"
    aria-label="Explorer les publications"
  >
    <!-- Barre latérale à gauche : Like, Favoris + Partager / Détails -->
    <aside
      class="flex sm:flex-col items-center gap-3 p-2 rounded-full
             bg-white/10 backdrop-blur-2xl backdrop-saturate-[180%]
             border border-white/25
             shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_16px_40px_rgba(0,0,0,0.22)]"
      aria-label="Actions sur la publication"
    >
      <button
        type="button"
        :aria-pressed="isCurrentLiked"
        :aria-label="isCurrentLiked ? 'Retirer le j’aime' : 'Aimer cette publication'"
        class="grid place-items-center size-12 sm:size-13 rounded-full border transition-all duration-300 ease-out active:scale-90 cursor-pointer"
        :class="
          isCurrentLiked
            ? 'bg-red-500/20 border-red-400/50 shadow-[0_0_20px_rgba(239,68,68,0.35)]'
            : 'bg-white/10 border-white/20 hover:bg-white/20'
        "
        @click="handleLike"
      >
        <Heart
          class="size-5.5 transition-all duration-300"
          :class="
            isCurrentLiked
              ? 'text-red-500 fill-red-500 scale-110'
              : 'text-white/85 fill-transparent'
          "
        />
      </button>

      <button
        type="button"
        :aria-pressed="isCurrentSaved"
        :aria-label="isCurrentSaved ? 'Retirer des favoris' : 'Enregistrer aux favoris'"
        class="grid place-items-center size-12 sm:size-13 rounded-full border transition-all duration-300 ease-out active:scale-90 cursor-pointer"
        :class="
          isCurrentSaved
            ? 'bg-yellow-400/20 border-yellow-300/50 shadow-[0_0_20px_rgba(250,204,21,0.35)]'
            : 'bg-white/10 border-white/20 hover:bg-white/20'
        "
        @click="handleSave"
      >
        <Bookmark
          class="size-5.5 transition-all duration-300"
          :class="
            isCurrentSaved
              ? 'text-yellow-400 fill-yellow-400 scale-110'
              : 'text-white/85 fill-transparent'
          "
        />
      </button>

      <span class="hidden sm:block w-6 h-px bg-white/15" aria-hidden="true" />

      <button
        type="button"
        aria-label="Partager cette œuvre"
        class="grid place-items-center size-11 rounded-full border border-white/15 bg-white/8 text-white/80 hover:bg-white/20 hover:text-white active:scale-90 transition cursor-pointer"
        @click="handleShare"
      >
        <Share2 class="size-4.5" />
      </button>

      <button
        type="button"
        aria-label="Voir les détails de l'œuvre"
        class="grid place-items-center size-11 rounded-full border border-white/15 bg-white/8 text-white/80 hover:bg-white/20 hover:text-white active:scale-90 transition cursor-pointer"
        @click="openDetail"
      >
        <Maximize2 class="size-4.5" />
      </button>
    </aside>

    <!-- Carrousel quasi-3D -->
    <div class="flex-1 flex flex-col items-center gap-4 w-full">
      <div
        class="relative grid place-items-center w-full max-w-[920px] min-h-[470px] sm:min-h-[520px]
               [perspective:1200px] touch-pan-y"
        @pointerdown="handlePointerDown"
        @pointerup="handlePointerUp"
      >
        <div
          v-for="(publication, index) in publications"
          :key="publication.id"
          class="col-start-1 row-start-1 cursor-pointer
                 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]
                 [transform-style:preserve-3d]"
          :style="getCardStyle(index)"
          @click="handleCardClick(index)"
        >
          <GalleryCard
            :publication="publication"
            :is-active="index === currentIndex"
          />
        </div>
      </div>

      <!-- Indicateur discret -->
      <div class="flex items-center gap-3 text-xs text-white/65">
        <span>{{ currentIndex + 1 }} / {{ publications.length }}</span>
        <span aria-hidden="true">·</span>
        <span>Flèches ← → ou cliquez sur l’œuvre pour ses détails</span>
      </div>
    </div>
  </section>
</template>
