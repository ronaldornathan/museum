<script setup lang="ts">
import { computed, ref } from 'vue'
import { ArrowLeft, ArrowRight } from 'lucide-vue-next'
import { VIRTUAL_EXHIBITIONS, type VirtualExhibition } from '../data/artHistory'
import { useAppStore } from '../composables/useAppStore'
import SmartImage from '../components/SmartImage.vue'
import GalleryCard from '../components/GalleryCard.vue'

const { publications } = useAppStore()
const activeExhibition = ref<VirtualExhibition | null>(null)

const exhibitionWorks = computed(() => {
  if (!activeExhibition.value) return []
  return activeExhibition.value.publicationIds
    .map((id) => publications.value.find((p) => String(p.id) === String(id)))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
})
</script>

<template>
  <div class="w-full max-w-6xl mx-auto px-6 py-6 space-y-12">
    <template v-if="activeExhibition">
      <button
        type="button"
        class="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm text-white/85
               bg-white/10 border border-white/20 hover:bg-white/20 transition cursor-pointer"
        @click="activeExhibition = null"
      >
        <ArrowLeft class="size-4" />
        Toutes les expositions
      </button>

      <header class="max-w-3xl space-y-3">
        <p class="text-xs uppercase tracking-[0.2em] text-amber-200/85">
          Exposition virtuelle · {{ activeExhibition.theme }}
        </p>
        <h1 class="text-3xl sm:text-5xl font-semibold text-white leading-tight">
          {{ activeExhibition.title }}
        </h1>
        <p class="text-base text-white/75 leading-relaxed">
          {{ activeExhibition.introduction }}
        </p>
      </header>

      <section class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <RouterLink
          v-for="(pub, idx) in exhibitionWorks"
          :key="pub.id"
          :to="`/artwork/${pub.id}`"
          class="space-y-2 block group"
        >
          <span class="text-[11px] uppercase tracking-[0.16em] text-amber-200/80">
            Étape {{ idx + 1 }}
          </span>
          <GalleryCard
            :publication="pub"
            class="!w-full transition-transform duration-300 group-hover:-translate-y-1"
          />
        </RouterLink>
      </section>

      <footer
        class="p-6 sm:p-8 rounded-3xl bg-white/8 border border-white/20 max-w-3xl space-y-2"
      >
        <p class="text-xs uppercase tracking-[0.16em] text-amber-200/85">
          Note de fin de visite
        </p>
        <p class="text-sm sm:text-base text-white/80 leading-relaxed">
          {{ activeExhibition.conclusion }}
        </p>
      </footer>
    </template>

    <template v-else>
      <header class="max-w-2xl space-y-3">
        <p class="text-xs uppercase tracking-[0.2em] text-amber-200/85">
          Visites guidées
        </p>
        <h1 class="text-3xl sm:text-5xl font-semibold text-white">
          Expositions virtuelles
        </h1>
        <p class="text-sm sm:text-base text-white/75 leading-relaxed">
          Des parcours thématiques scénarisés pour relier les œuvres entre elles
          et comprendre le regard des artistes.
        </p>
      </header>

      <section class="grid sm:grid-cols-2 gap-6">
        <article
          v-for="expo in VIRTUAL_EXHIBITIONS"
          :key="expo.id"
          class="group grid aspect-[16/10] rounded-[2rem] overflow-hidden border border-white/25 cursor-pointer
                 shadow-[0_20px_50px_rgba(0,0,0,0.35)]"
          @click="activeExhibition = expo"
        >
          <SmartImage
            :src="expo.coverImage"
            :alt="expo.title"
            class="col-start-1 row-start-1 w-full h-full"
          />
          <div
            class="col-start-1 row-start-1 z-10 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-6 flex flex-col justify-end"
          >
            <span class="text-[10px] uppercase tracking-[0.16em] text-amber-200">
              {{ expo.theme }} · {{ expo.publicationIds.length }} étapes
            </span>
            <h2 class="mt-1 text-2xl font-semibold text-white leading-snug">
              {{ expo.title }}
            </h2>
            <p class="mt-1 text-xs sm:text-sm text-white/75">
              {{ expo.subtitle }}
            </p>
            <span
              class="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-amber-200 group-hover:translate-x-1 transition-transform"
            >
              Commencer la visite
              <ArrowRight class="size-3.5" />
            </span>
          </div>
        </article>
      </section>
    </template>
  </div>
</template>
