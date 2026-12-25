<script setup lang="ts">
import { computed, provide, ref, watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import ToastHost from './components/ToastHost.vue'
import SoundPrompt from './components/SoundPrompt.vue'

// Fonds de salle qui alternent toutes les 6 secondes sur Home / navigation générale
const ambientBackgrounds = [
  '/museum-hall.jpg',
  'https://www.lysandre-lecleach.com/upload/document/B_20220228030252_pars-pour-ecole-bernardlagac-lysandrelecleach4.jpg',
  'https://images.openai.com/static-rsc-4/eY-kPma5OMisGMOYGS8A6UMxQVG1NxmLs5hezF_GFF5bAbI4KkKUno6F6qJq05bFg3DwqK9Tk5sk4oKg39qkIyeUXvtL5OmXnNxrjyyAGJ-3OZzyf90DaNMV7v575xOVn4T9W8TlJwnPXCHnfCDTFO0dTlBARPHfNAh583127SWmAQmOWzBxvpxAJRvBIeVc?purpose=fullsize',
]

const defaultBg = ambientBackgrounds[0]
const currentBg = ref(defaultBg)
const ambientIndex = ref(0)
const overrideBg = ref<string | null>(null)
const route = useRoute()

const isDefaultBg = computed(() => !overrideBg.value)
const isHomeRoute = computed(() => route.path === '/')

let requestId = 0
let rotateTimer: number | null = null

function preloadAndApply(url: string, isOverride: boolean) {
  const id = ++requestId
  const img = new Image()
  img.onload = () => {
    if (id !== requestId) return
    currentBg.value = url
    if (isOverride) overrideBg.value = url
  }
  img.onerror = () => {
    if (id !== requestId) return
    if (isOverride) {
      overrideBg.value = null
      currentBg.value = defaultBg
    } else {
      currentBg.value = defaultBg
    }
  }
  img.src = url
}

function setBackground(url?: string) {
  if (!url || url === defaultBg) {
    overrideBg.value = null
    currentBg.value = ambientBackgrounds[ambientIndex.value] || defaultBg
    return
  }
  preloadAndApply(url, true)
}

provide('setBackground', setBackground)

// Rotation douce toutes les 6 secondes tant qu'aucune œuvre ne fixe le fond
function startRotation() {
  if (rotateTimer !== null) return
  rotateTimer = window.setInterval(() => {
    if (overrideBg.value) return
    ambientIndex.value = (ambientIndex.value + 1) % ambientBackgrounds.length
    preloadAndApply(ambientBackgrounds[ambientIndex.value], false)
  }, 6000)
}

startRotation()

watch(
  () => route.path,
  (path) => {
    if (!path.startsWith('/explore') && !path.startsWith('/artwork')) {
      setBackground(defaultBg)
    }
  }
)
</script>

<template>
  <div class="relative min-h-dvh overflow-x-clip bg-[#14100d] text-white antialiased">
    <!-- Image de fond en rotation douce (6s) -->
    <div
      class="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat transition-[background-image] duration-[1400ms] ease-in-out"
      :class="isHomeRoute && isDefaultBg ? 'hall-walk-zoom' : 'scale-105'"
      :style="{ backgroundImage: `url('${currentBg}')` }"
      aria-hidden="true"
    />

    <!-- Flou sobre + lumière chaude de galerie -->
    <div
      class="fixed inset-0 z-0 transition-all duration-700"
      :class="
        isDefaultBg
          ? isHomeRoute
            ? 'backdrop-blur-[3px] bg-gradient-to-b from-[#1a130c]/50 via-[#18120c]/35 to-[#120d09]/78'
            : 'backdrop-blur-md bg-[#18120d]/48'
          : 'backdrop-blur-[6px] bg-[#14100d]/42'
      "
      aria-hidden="true"
    />

    <div
      class="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_top,rgba(253,224,155,0.10),transparent_58%)]"
      aria-hidden="true"
    />

    <div class="relative z-10 min-h-dvh">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </div>

    <ToastHost />
    <SoundPrompt />
  </div>
</template>

<style scoped>
.hall-walk-zoom {
  animation: museumWalkForward 26s ease-in-out infinite alternate;
  will-change: transform;
}

@keyframes museumWalkForward {
  0% {
    transform: scale(1.04) translateY(0%);
  }
  100% {
    transform: scale(1.16) translateY(-2%);
  }
}

.page-enter-active,
.page-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.page-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.page-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
