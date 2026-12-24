<script setup lang="ts">
import { computed, provide, ref, watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import ToastHost from './components/ToastHost.vue'
import SoundPrompt from './components/SoundPrompt.vue'

const defaultBg = '/museum-hall.jpg'
const currentBg = ref(defaultBg)
const route = useRoute()

const isDefaultBg = computed(() => currentBg.value === defaultBg)
const isHomeRoute = computed(() => route.path === '/')

let requestId = 0

function setBackground(url?: string) {
  const id = ++requestId

  if (!url || url === defaultBg) {
    currentBg.value = defaultBg
    return
  }

  const img = new Image()

  img.onload = () => {
    if (id === requestId) {
      currentBg.value = url
    }
  }

  img.onerror = () => {
    if (id === requestId) {
      currentBg.value = defaultBg
    }
  }

  img.src = url
}

provide('setBackground', setBackground)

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
    <!-- Couche 1 : Image de fond (avance lentement vers la salle sur Home) -->
    <div
      class="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat transition-[background-image] duration-700 ease-out"
      :class="isHomeRoute && isDefaultBg ? 'hall-walk-zoom' : 'scale-105'"
      :style="{ backgroundImage: `url('${currentBg}')` }"
      aria-hidden="true"
    />

    <!-- Couche 2 : Flou dosé + lumière chaude accueillante -->
    <div
      class="fixed inset-0 z-0 transition-all duration-700"
      :class="
        isDefaultBg
          ? isHomeRoute
            ? 'backdrop-blur-[3px] bg-gradient-to-b from-[#1a130c]/45 via-[#18120c]/30 to-[#120d09]/70'
            : 'backdrop-blur-md bg-[#18120d]/40'
          : 'backdrop-blur-[6px] bg-[#14100d]/35'
      "
      aria-hidden="true"
    />

    <!-- Couche 3 : Reflet doré très doux pour une atmosphère chaleureuse -->
    <div
      class="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_top,rgba(253,224,155,0.12),transparent_58%)]"
      aria-hidden="true"
    />

    <!-- Contenu -->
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
/* Donne l'impression d'avancer continuellement vers la salle du musée */
.hall-walk-zoom {
  animation: museumWalkForward 26s ease-in-out infinite alternate;
  will-change: transform;
}

@keyframes museumWalkForward {
  0% {
    transform: scale(1.04) translateY(0%);
  }
  100% {
    transform: scale(1.22) translateY(-2.5%);
  }
}

.page-enter-active,
.page-leave-active {
  transition: opacity 0.28s ease, transform 0.28s ease;
}

.page-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

.page-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
