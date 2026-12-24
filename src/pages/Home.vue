<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  ArrowRight,
  Bookmark,
  Compass,
  Heart,
  Layers,
  Volume2,
} from 'lucide-vue-next'
import GalleryCard from '../components/GalleryCard.vue'
import { useAppStore } from '../composables/useAppStore'
import {
  useClassicalAudio,
  type ArtworkTheme,
} from '../composables/useClassicalAudio'

const {
  currentUser,
  isAuthenticated,
  publications,
  collections,
  isLiked,
  toggleLike,
  isSaved,
  toggleSave,
} = useAppStore()

const { enableSound, currentScore, isEnabled } = useClassicalAudio()

const themes: Array<'Tout' | ArtworkTheme> = [
  'Tout',
  'Portrait',
  'Impressionnisme',
  'Baroque',
  'Surréalisme',
  'Expressionnisme',
  'Paysage',
  'Moderne',
]

const selectedTheme = ref<'Tout' | ArtworkTheme>('Tout')

const spotlightWork = computed(() => publications.value[1] ?? publications.value[0])
const featuredWorks = computed(() => publications.value.slice(0, 4))

const filteredWorks = computed(() => {
  if (selectedTheme.value === 'Tout') return publications.value
  return publications.value.filter((p) => p.theme === selectedTheme.value)
})

// Trois colonnes de publications pour le défilement infini plein écran
const col1 = computed(() => {
  const base = publications.value.filter((_, i) => i % 3 === 0)
  return [...base, ...base, ...base]
})
const col2 = computed(() => {
  const base = publications.value.filter((_, i) => i % 3 === 1)
  return [...base, ...base, ...base]
})
const col3 = computed(() => {
  const base = publications.value.filter((_, i) => i % 3 === 2)
  return [...base, ...base, ...base]
})

function playSpotlightTheme() {
  if (spotlightWork.value) {
    enableSound(spotlightWork.value.theme)
  }
}
</script>

<template>
  <!-- ================================================================= -->
  <!-- NON CONNECTÉ : Parcours immersif, chaleureux et plein écran        -->
  <!-- ================================================================= -->
  <div v-if="!isAuthenticated" class="w-full flex flex-col">
    <!-- 1. HERO épuré (aucune étoile) -->
    <section
      class="w-full max-w-6xl mx-auto px-6 py-10 sm:py-16 grid lg:grid-cols-2 gap-12 lg:gap-16 items-center min-h-[76vh]"
    >
      <div class="space-y-7 text-center lg:text-left hero-fade">
        <p class="text-xs uppercase tracking-[0.22em] text-amber-200/90 font-medium">
          Votre galerie vivante
        </p>

        <h1
          class="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-white leading-[1.07]"
        >
          Entrez dans la lumière des
          <span class="text-amber-100/90 italic font-normal">grandes œuvres</span>.
        </h1>

        <p class="text-base sm:text-lg text-white/75 max-w-xl mx-auto lg:mx-0 leading-relaxed">
          Avancez de salle en salle, ressentez chaque tableau au rythme d’une
          musique classique choisie selon son thème, composez vos collections et
          partagez vos coups de cœur.
        </p>

        <div
          class="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1"
        >
          <RouterLink
            to="/auth"
            class="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-semibold
                   bg-amber-200/95 text-neutral-950
                   shadow-[0_14px_36px_rgba(251,191,36,0.2)]
                   hover:bg-amber-100 active:scale-95 transition-all"
          >
            Rejoindre la galerie
            <ArrowRight class="size-4" />
          </RouterLink>

          <RouterLink
            to="/explore"
            class="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-medium
                   text-white/90 bg-white/10 border border-white/25 backdrop-blur-xl
                   hover:bg-white/20 active:scale-95 transition-all"
          >
            <Compass class="size-4" />
            Visite libre
          </RouterLink>
        </div>
      </div>

      <!-- Showcase penché façon Tailwind CSS -->
      <div class="relative flex items-center justify-center [perspective:1200px] py-6">
        <div
          class="hidden sm:block absolute -translate-x-16 translate-y-8 -rotate-[11deg] scale-[0.82] opacity-65 showcase-float-back"
        >
          <RouterLink
            v-if="publications[2]"
            :to="`/artwork/${publications[2].id}`"
            class="block"
          >
            <GalleryCard :publication="publications[2]" class="!w-[260px]" />
          </RouterLink>
        </div>

        <RouterLink
          v-if="publications[0]"
          :to="`/artwork/${publications[0].id}`"
          class="relative z-10 block rotate-[4deg] hover:rotate-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] showcase-float"
        >
          <GalleryCard
            :publication="publications[0]"
            :is-active="true"
            class="!w-[min(80vw,340px)]"
          />
        </RouterLink>
      </div>
    </section>

    <!-- 2. MISE EN VALEUR DES PUBLICATIONS -->
    <section class="w-full max-w-6xl mx-auto px-6 py-20 space-y-12">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p class="text-xs uppercase tracking-[0.2em] text-amber-200/80 mb-2">
            En ce moment dans les salles
          </p>
          <h2 class="text-3xl sm:text-4xl font-semibold text-white">
            Œuvres à découvrir
          </h2>
        </div>
        <RouterLink
          to="/explore"
          class="text-sm text-amber-100/85 hover:text-white transition"
        >
          Parcourir le carrousel →
        </RouterLink>
      </div>

      <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <RouterLink
          v-for="(pub, idx) in featuredWorks"
          :key="pub.id"
          :to="`/artwork/${pub.id}`"
          class="group block transition-transform duration-500 hover:-translate-y-2"
          :class="idx % 2 === 1 ? 'lg:translate-y-6' : ''"
        >
          <GalleryCard :publication="pub" class="!w-full" />
        </RouterLink>
      </div>
    </section>

    <!-- 3. APERÇU DES COLLECTIONS -->
    <section class="w-full max-w-6xl mx-auto px-6 py-16 space-y-8">
      <div class="text-center max-w-2xl mx-auto space-y-2">
        <p class="text-xs uppercase tracking-[0.2em] text-amber-200/80">
          Parcours thématiques
        </p>
        <h2 class="text-3xl font-semibold text-white">
          Des salles pensées pour chaque humeur
        </h2>
      </div>

      <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <RouterLink
          v-for="col in collections"
          :key="col.id"
          to="/collections"
          class="group relative grid aspect-[4/3] rounded-3xl overflow-hidden border border-white/20"
        >
          <img
            :src="col.coverImage"
            :alt="col.title"
            class="col-start-1 row-start-1 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div
            class="col-start-1 row-start-1 bg-gradient-to-t from-black/80 via-black/25 to-transparent p-5 flex flex-col justify-end"
          >
            <span class="text-[10px] uppercase tracking-[0.16em] text-amber-200/90">
              {{ col.publicationIds.length }} œuvres
            </span>
            <h3 class="text-lg font-semibold text-white leading-snug">
              {{ col.title }}
            </h3>
          </div>
        </RouterLink>
      </div>
    </section>

    <!-- 4. CTA PLEIN ÉCRAN INTÉGRÉ AUX 3 RANGÉES DÉROULANTES (sans carte arrondie) -->
    <section
      class="relative w-screen ml-[calc(50%-50vw)] mt-16 min-h-[580px] sm:min-h-[660px]
             overflow-hidden flex items-center justify-center bg-[#120d09]"
    >
      <!-- 3 rangées / colonnes inclinées occupant toute la largeur -->
      <div
        class="pointer-events-none absolute inset-0 grid grid-cols-3 gap-4 sm:gap-7 px-3 sm:px-8
               -rotate-6 scale-115 opacity-55"
        aria-hidden="true"
      >
        <!-- Colonne 1 : haut -> bas -->
        <div class="flex flex-col gap-5 marquee-down">
          <div
            v-for="(pub, i) in col1"
            :key="`c1-${i}`"
            class="w-full aspect-[4/5] rounded-2xl overflow-hidden border border-white/15 shrink-0"
          >
            <img :src="pub.image" :alt="pub.title" class="w-full h-full object-cover" />
          </div>
        </div>

        <!-- Colonne 2 : bas -> haut -->
        <div class="flex flex-col gap-5 marquee-up">
          <div
            v-for="(pub, i) in col2"
            :key="`c2-${i}`"
            class="w-full aspect-[4/5] rounded-2xl overflow-hidden border border-white/15 shrink-0"
          >
            <img :src="pub.image" :alt="pub.title" class="w-full h-full object-cover" />
          </div>
        </div>

        <!-- Colonne 3 : haut -> bas -->
        <div class="flex flex-col gap-5 marquee-down-slow">
          <div
            v-for="(pub, i) in col3"
            :key="`c3-${i}`"
            class="w-full aspect-[4/5] rounded-2xl overflow-hidden border border-white/15 shrink-0"
          >
            <img :src="pub.image" :alt="pub.title" class="w-full h-full object-cover" />
          </div>
        </div>
      </div>

      <!-- Fondu chaleureux intégré (aucune bordure ni carte arrondie) -->
      <div
        class="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#120d09] via-[#120d09]/45 to-[#120d09]"
        aria-hidden="true"
      />
      <div
        class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(18,13,9,0.72)_0%,transparent_65%)]"
        aria-hidden="true"
      />

      <!-- CTA posé directement dans la section -->
      <div class="relative z-10 max-w-2xl mx-auto px-6 text-center space-y-6">
        <p class="text-xs uppercase tracking-[0.22em] text-amber-200/90 font-medium">
          Votre tour de visiter
        </p>
        <h2 class="text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-[1.08]">
          Faites de cette galerie votre maison d’art.
        </h2>
        <p class="text-base sm:text-lg text-white/80 max-w-lg mx-auto">
          Créez un compte librement pour exposer vos créations, composer vos
          collections et garder vos œuvres préférées à portée de main.
        </p>
        <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
          <RouterLink
            to="/auth"
            class="inline-flex items-center gap-2 px-8 py-4 rounded-full text-sm font-semibold
                   bg-amber-200/95 text-neutral-950 hover:bg-amber-100 active:scale-95 transition-all"
          >
            Ouvrir mon compte
            <ArrowRight class="size-4" />
          </RouterLink>
          <RouterLink
            to="/collections"
            class="inline-flex items-center gap-2 px-7 py-4 rounded-full text-sm font-medium
                   text-white bg-white/12 border border-white/30 backdrop-blur-xl
                   hover:bg-white/22 active:scale-95 transition-all"
          >
            <Layers class="size-4" />
            Voir les collections
          </RouterLink>
        </div>
      </div>
    </section>
  </div>

  <!-- ================================================================= -->
  <!-- CONNECTÉ : Hall éditorial riche (totalement différent du Profil)   -->
  <!-- ================================================================= -->
  <div v-else class="w-full max-w-6xl mx-auto px-6 space-y-16 py-4">
    <!-- En-tête éditorial + Œuvre du jour -->
    <section
      v-if="spotlightWork"
      class="grid lg:grid-cols-12 gap-8 items-center"
    >
      <div class="lg:col-span-5 space-y-5">
        <p class="text-xs uppercase tracking-[0.22em] text-amber-200/90">
          Bonjour {{ currentUser?.name?.split(' ')[0] }} · Œuvre du jour
        </p>
        <h1 class="text-3xl sm:text-5xl font-semibold text-white leading-[1.1]">
          {{ spotlightWork.title }}
        </h1>
        <p class="text-sm sm:text-base text-white/75 leading-relaxed">
          {{ spotlightWork.description }}
        </p>
        <div class="text-xs text-white/60">
          {{ spotlightWork.author }} · {{ spotlightWork.year }} ·
          {{ spotlightWork.location }}
        </div>

        <div class="flex flex-wrap items-center gap-2.5 pt-2">
          <RouterLink
            :to="`/artwork/${spotlightWork.id}`"
            class="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold
                   bg-amber-200/95 text-neutral-950 hover:bg-amber-100 transition"
          >
            Découvrir l’œuvre
            <ArrowRight class="size-4" />
          </RouterLink>

          <button
            type="button"
            class="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-medium
                   bg-white/10 border border-white/25 text-white hover:bg-white/20 transition cursor-pointer"
            @click="playSpotlightTheme"
          >
            <Volume2 class="size-4 text-amber-200" />
            {{ isEnabled ? currentScore.label : 'Écouter le thème' }}
          </button>

          <button
            type="button"
            class="grid place-items-center size-11 rounded-full border transition cursor-pointer"
            :class="
              isLiked(spotlightWork.id)
                ? 'bg-red-500/20 border-red-400/50 text-red-400'
                : 'bg-white/10 border-white/20 text-white/80 hover:bg-white/20'
            "
            aria-label="Liker l'œuvre du jour"
            @click="toggleLike(spotlightWork.id)"
          >
            <Heart
              class="size-4.5"
              :class="isLiked(spotlightWork.id) ? 'fill-red-500 text-red-500' : ''"
            />
          </button>

          <button
            type="button"
            class="grid place-items-center size-11 rounded-full border transition cursor-pointer"
            :class="
              isSaved(spotlightWork.id)
                ? 'bg-yellow-400/20 border-yellow-300/50 text-yellow-300'
                : 'bg-white/10 border-white/20 text-white/80 hover:bg-white/20'
            "
            aria-label="Enregistrer l'œuvre du jour"
            @click="toggleSave(spotlightWork.id)"
          >
            <Bookmark
              class="size-4.5"
              :class="isSaved(spotlightWork.id) ? 'fill-yellow-400 text-yellow-400' : ''"
            />
          </button>
        </div>
      </div>

      <RouterLink
        :to="`/artwork/${spotlightWork.id}`"
        class="lg:col-span-7 block group"
      >
        <div
          class="relative aspect-[16/10] rounded-[2rem] overflow-hidden border border-white/25
                 shadow-[0_24px_65px_rgba(0,0,0,0.4)]"
        >
          <img
            :src="spotlightWork.image"
            :alt="spotlightWork.title"
            class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </div>
      </RouterLink>
    </section>

    <!-- Salles thématiques / Collections -->
    <section class="space-y-5">
      <div class="flex items-end justify-between gap-4">
        <div>
          <p class="text-xs uppercase tracking-[0.18em] text-amber-200/80 mb-1">
            Salles ouvertes
          </p>
          <h2 class="text-2xl font-semibold text-white">
            Collections recommandées
          </h2>
        </div>
        <RouterLink
          to="/collections"
          class="text-sm text-white/75 hover:text-white transition"
        >
          Tout explorer →
        </RouterLink>
      </div>

      <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <RouterLink
          v-for="col in collections.slice(0, 4)"
          :key="col.id"
          to="/collections"
          class="group grid aspect-[5/4] rounded-3xl overflow-hidden border border-white/20"
        >
          <img
            :src="col.coverImage"
            :alt="col.title"
            class="col-start-1 row-start-1 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div
            class="col-start-1 row-start-1 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-4 flex flex-col justify-end"
          >
            <span class="text-[10px] uppercase tracking-[0.15em] text-amber-200/90">
              {{ col.theme }} · {{ col.publicationIds.length }}
            </span>
            <h3 class="text-base font-semibold text-white leading-snug">
              {{ col.title }}
            </h3>
          </div>
        </RouterLink>
      </div>
    </section>

    <!-- Fil complet de la galerie avec filtres par thème -->
    <section class="space-y-6">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p class="text-xs uppercase tracking-[0.18em] text-amber-200/80 mb-1">
            Flânerie libre
          </p>
          <h2 class="text-2xl font-semibold text-white">
            Parcours des œuvres ({{ filteredWorks.length }})
          </h2>
        </div>

        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="theme in themes"
            :key="theme"
            type="button"
            class="px-3.5 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer"
            :class="
              selectedTheme === theme
                ? 'bg-amber-200/90 text-neutral-950 border-amber-200'
                : 'bg-white/10 text-white/75 border-white/15 hover:bg-white/20 hover:text-white'
            "
            @click="selectedTheme = theme"
          >
            {{ theme }}
          </button>
        </div>
      </div>

      <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <RouterLink
          v-for="pub in filteredWorks"
          :key="pub.id"
          :to="`/artwork/${pub.id}`"
          class="group block transition-transform duration-300 hover:-translate-y-1.5"
        >
          <GalleryCard :publication="pub" class="!w-full" />
        </RouterLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero-fade {
  animation: fadeUp 0.85s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.showcase-float {
  animation: floatMain 6.5s ease-in-out infinite;
}

.showcase-float-back {
  animation: floatBack 8s ease-in-out infinite;
}

.marquee-down {
  animation: marqueeDown 38s linear infinite;
}

.marquee-down-slow {
  animation: marqueeDown 46s linear infinite;
}

.marquee-up {
  animation: marqueeUp 42s linear infinite;
}

@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(18px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes floatMain {
  0%, 100% {
    transform: translateY(0) rotate(4deg);
  }
  50% {
    transform: translateY(-14px) rotate(1.5deg);
  }
}

@keyframes floatBack {
  0%, 100% {
    transform: translate(-4rem, 2rem) rotate(-11deg) scale(0.82);
  }
  50% {
    transform: translate(-4rem, 1rem) rotate(-8deg) scale(0.82);
  }
}

@keyframes marqueeDown {
  from {
    transform: translateY(-33.33%);
  }
  to {
    transform: translateY(0%);
  }
}

@keyframes marqueeUp {
  from {
    transform: translateY(0%);
  }
  to {
    transform: translateY(-33.33%);
  }
}
</style>
