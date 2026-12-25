<script setup lang="ts">
import { computed, ref } from 'vue'
import { ART_MOVEMENTS } from '../data/artHistory'
import { useAppStore } from '../composables/useAppStore'
import GalleryCard from '../components/GalleryCard.vue'

const { publications } = useAppStore()
const activeId = ref(ART_MOVEMENTS[0].id)

const activeMovement = computed(
  () => ART_MOVEMENTS.find((m) => m.id === activeId.value) ?? ART_MOVEMENTS[0]
)

const movementWorks = computed(() =>
  publications.value.filter((p) => p.theme === activeMovement.value.theme)
)
</script>

<template>
  <div class="w-full max-w-6xl mx-auto px-6 py-6 space-y-12">
    <header class="max-w-2xl space-y-3">
      <p class="text-xs uppercase tracking-[0.2em] text-amber-200/85">
        Repères chronologiques
      </p>
      <h1 class="text-3xl sm:text-5xl font-semibold text-white">
        Histoire de l’art
      </h1>
      <p class="text-sm sm:text-base text-white/75 leading-relaxed">
        Traversez les grands mouvements artistiques du XVIIe siècle à nos jours
        et découvrez comment chaque époque a réinventé la lumière, la forme et
        l’émotion.
      </p>
    </header>

    <!-- Frise de navigation -->
    <nav
      class="flex flex-wrap gap-2 pb-4 border-b border-white/15"
      aria-label="Mouvements artistiques"
    >
      <button
        v-for="movement in ART_MOVEMENTS"
        :key="movement.id"
        type="button"
        class="px-4 py-2 rounded-full text-sm font-medium border transition cursor-pointer"
        :class="
          activeId === movement.id
            ? 'bg-amber-200/95 text-neutral-950 border-amber-200'
            : 'bg-white/10 text-white/80 border-white/15 hover:bg-white/20 hover:text-white'
        "
        @click="activeId = movement.id"
      >
        {{ movement.name }}
      </button>
    </nav>

    <!-- Détail du mouvement sélectionné -->
    <section class="grid lg:grid-cols-12 gap-8 items-start">
      <div
        class="lg:col-span-5 p-6 sm:p-7 rounded-[2rem] space-y-6
               bg-white/10 backdrop-blur-2xl border border-white/20"
      >
        <div>
          <p class="text-xs uppercase tracking-[0.16em] text-amber-200/90">
            {{ activeMovement.period }}
          </p>
          <h2 class="mt-1 text-3xl font-semibold text-white">
            {{ activeMovement.name }}
          </h2>
          <p class="mt-1 text-xs text-white/60">
            Origines : {{ activeMovement.origins }}
          </p>
        </div>

        <p class="text-sm text-white/80 leading-relaxed">
          {{ activeMovement.description }}
        </p>

        <div class="space-y-2">
          <h3 class="text-xs uppercase tracking-wider text-white/55">
            Contexte historique
          </h3>
          <p class="text-sm text-white/75 leading-relaxed">
            {{ activeMovement.context }}
          </p>
        </div>

        <div class="space-y-2">
          <h3 class="text-xs uppercase tracking-wider text-white/55">
            Caractéristiques clés
          </h3>
          <ul class="space-y-1.5 text-sm text-white/80 list-disc list-inside">
            <li v-for="trait in activeMovement.characteristics" :key="trait">
              {{ trait }}
            </li>
          </ul>
        </div>

        <div class="space-y-2">
          <h3 class="text-xs uppercase tracking-wider text-white/55">
            Artistes représentatifs
          </h3>
          <div class="flex flex-wrap gap-1.5">
            <span
              v-for="artist in activeMovement.artists"
              :key="artist"
              class="px-3 py-1 rounded-full text-xs bg-white/10 border border-white/15 text-white/85"
            >
              {{ artist }}
            </span>
          </div>
        </div>
      </div>

      <div class="lg:col-span-7 space-y-5">
        <h3 class="text-xl font-semibold text-white">
          Œuvres associées ({{ movementWorks.length }})
        </h3>
        <div
          v-if="movementWorks.length"
          class="grid sm:grid-cols-2 gap-5"
        >
          <RouterLink
            v-for="pub in movementWorks"
            :key="pub.id"
            :to="`/artwork/${pub.id}`"
            class="block transition-transform duration-300 hover:-translate-y-1"
          >
            <GalleryCard :publication="pub" class="!w-full" />
          </RouterLink>
        </div>
        <p v-else class="text-sm text-white/60">
          Aucune œuvre de ce mouvement n’est encore cataloguée dans votre galerie.
        </p>
      </div>
    </section>
  </div>
</template>
