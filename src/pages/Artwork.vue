<script setup lang="ts">
import { computed, inject, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ArrowLeft,
  Bookmark,
  Heart,
  Layers,
  MapPin,
  Share2,
  Volume2,
  VolumeX,
} from 'lucide-vue-next'
import GalleryCard from '../components/GalleryCard.vue'
import { useAppStore } from '../composables/useAppStore'
import { useClassicalAudio } from '../composables/useClassicalAudio'

const route = useRoute()
const router = useRouter()
const setBackground = inject<(url?: string) => void>('setBackground')

const {
  publications,
  collections,
  getPublicationById,
  isLiked,
  toggleLike,
  isSaved,
  toggleSave,
  shareItem,
  addPublicationToCollection,
} = useAppStore()

const { isEnabled, currentScore, toggleSound, setTheme } = useClassicalAudio()

const showCollectionPicker = ref(false)

const publication = computed(() =>
  getPublicationById((route.params.id as string) || 1)
)

const relatedWorks = computed(() => {
  if (!publication.value) return []
  return publications.value
    .filter((p) => String(p.id) !== String(publication.value!.id))
    .sort((a, b) =>
      a.theme === publication.value!.theme ? -1 : b.theme === publication.value!.theme ? 1 : 0
    )
    .slice(0, 3)
})

const liked = computed(() =>
  publication.value ? isLiked(publication.value.id) : false
)
const saved = computed(() =>
  publication.value ? isSaved(publication.value.id) : false
)

watch(
  publication,
  (pub) => {
    if (pub) {
      setBackground?.(pub.image)
      setTheme(pub.theme)
    }
  },
  { immediate: true }
)

function handleShare() {
  if (!publication.value) return
  shareItem({
    title: publication.value.title,
    text: `Découvrez « ${publication.value.title} » de ${publication.value.author}`,
    hashPath: `/artwork/${publication.value.id}`,
    pubId: publication.value.id,
  })
}

function handleAddToCollection(colId: string) {
  if (!publication.value) return
  addPublicationToCollection(colId, publication.value.id)
  showCollectionPicker.value = false
}
</script>

<template>
  <div v-if="publication" class="w-full max-w-6xl mx-auto px-6 py-6 space-y-16">
    <!-- Retour -->
    <button
      type="button"
      class="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm text-white/80
             bg-white/10 backdrop-blur-xl border border-white/20 hover:bg-white/20 hover:text-white transition cursor-pointer"
      @click="router.back()"
    >
      <ArrowLeft class="size-4" />
      Retour
    </button>

    <!-- Grille principale -->
    <section class="grid lg:grid-cols-12 gap-10 items-start">
      <!-- Image HD -->
      <div class="lg:col-span-6">
        <div
          class="rounded-[2rem] overflow-hidden border border-white/25 bg-neutral-900/60
                 shadow-[0_28px_70px_rgba(0,0,0,0.45)]"
        >
          <img
            :src="publication.image"
            :alt="publication.title"
            class="w-full h-auto max-h-[75vh] object-cover"
          />
        </div>
      </div>

      <!-- Détails éditoriaux -->
      <div class="lg:col-span-6 space-y-7">
        <div class="space-y-3">
          <div class="flex flex-wrap items-center gap-2">
            <span
              class="px-3 py-1 rounded-full text-[11px] uppercase tracking-[0.14em] font-medium
                     bg-amber-200/15 border border-amber-200/35 text-amber-200"
            >
              {{ publication.theme }}
            </span>
            <span class="text-xs text-white/60">{{ publication.year }}</span>
          </div>

          <h1 class="text-3xl sm:text-5xl font-semibold text-white leading-[1.08]">
            {{ publication.title }}
          </h1>
          <p class="text-lg text-amber-100/85 font-medium">
            {{ publication.author }}
          </p>
        </div>

        <p class="text-base text-white/80 leading-relaxed">
          {{ publication.description }}
        </p>

        <!-- Actions principales -->
        <div class="flex flex-wrap items-center gap-3 relative">
          <button
            type="button"
            class="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-medium border transition cursor-pointer"
            :class="
              liked
                ? 'bg-red-500/20 border-red-400/50 text-red-200'
                : 'bg-white/10 border-white/25 text-white hover:bg-white/20'
            "
            @click="toggleLike(publication.id)"
          >
            <Heart
              class="size-4.5"
              :class="liked ? 'text-red-500 fill-red-500' : ''"
            />
            {{ publication.likesBy.length }}
          </button>

          <button
            type="button"
            class="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-medium border transition cursor-pointer"
            :class="
              saved
                ? 'bg-yellow-400/20 border-yellow-300/50 text-yellow-200'
                : 'bg-white/10 border-white/25 text-white hover:bg-white/20'
            "
            @click="toggleSave(publication.id)"
          >
            <Bookmark
              class="size-4.5"
              :class="saved ? 'text-yellow-400 fill-yellow-400' : ''"
            />
            {{ saved ? 'Enregistrée' : 'Favoris' }}
          </button>

          <button
            type="button"
            class="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-medium
                   bg-white/10 border border-white/25 text-white hover:bg-white/20 transition cursor-pointer"
            @click="handleShare"
          >
            <Share2 class="size-4.5" />
            Partager
          </button>

          <div class="relative">
            <button
              type="button"
              class="inline-flex items-center gap-2 px-5 py-3 rounded-full text-sm font-medium
                     bg-white/10 border border-white/25 text-white hover:bg-white/20 transition cursor-pointer"
              @click="showCollectionPicker = !showCollectionPicker"
            >
              <Layers class="size-4.5" />
              Collection
            </button>

            <div
              v-if="showCollectionPicker"
              class="absolute left-0 mt-2 w-64 p-2 rounded-2xl z-30
                     bg-neutral-950/85 backdrop-blur-2xl border border-white/25
                     shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
            >
              <p class="px-3 py-1.5 text-[11px] uppercase tracking-wider text-white/55">
                Ajouter à une collection
              </p>
              <button
                v-for="col in collections"
                :key="col.id"
                type="button"
                class="w-full text-left px-3 py-2 rounded-xl text-sm text-white/85 hover:bg-white/15 transition cursor-pointer"
                @click="handleAddToCollection(col.id)"
              >
                {{ col.title }}
              </button>
            </div>
          </div>
        </div>

        <!-- Ambiance sonore classique liée au thème -->
        <button
          type="button"
          class="w-full flex items-center justify-between gap-4 p-4 rounded-2xl border transition cursor-pointer text-left"
          :class="
            isEnabled
              ? 'bg-amber-200/15 border-amber-200/40'
              : 'bg-white/8 border-white/20 hover:bg-white/14'
          "
          @click="toggleSound(publication.theme)"
        >
          <div class="flex items-center gap-3.5">
            <div class="grid place-items-center size-11 rounded-2xl bg-amber-200/15">
              <Volume2 v-if="isEnabled" class="size-5 text-amber-200" />
              <VolumeX v-else class="size-5 text-white/75" />
            </div>
            <div>
              <p class="text-sm font-semibold text-white">
                {{ currentScore.label }}
              </p>
              <p class="text-xs text-white/65">
                {{ currentScore.composer }} · Thème {{ publication.theme }}
              </p>
            </div>
          </div>
          <span class="text-xs font-medium text-amber-200 shrink-0">
            {{ isEnabled ? 'En lecture' : 'Écouter' }}
          </span>
        </button>

        <!-- Fiche technique -->
        <dl
          class="grid grid-cols-2 gap-4 p-5 rounded-3xl
                 bg-white/8 backdrop-blur-2xl border border-white/20"
        >
          <div>
            <dt class="text-[11px] uppercase tracking-wider text-white/50">Technique</dt>
            <dd class="mt-1 text-sm text-white font-medium">{{ publication.medium }}</dd>
          </div>
          <div>
            <dt class="text-[11px] uppercase tracking-wider text-white/50">Dimensions</dt>
            <dd class="mt-1 text-sm text-white font-medium">{{ publication.dimensions }}</dd>
          </div>
          <div class="col-span-2 flex items-start gap-2 pt-2 border-t border-white/10">
            <MapPin class="size-4 text-amber-200 mt-0.5 shrink-0" />
            <div>
              <dt class="text-[11px] uppercase tracking-wider text-white/50">Lieu de conservation</dt>
              <dd class="text-sm text-white font-medium">{{ publication.location }}</dd>
            </div>
          </div>
        </dl>
      </div>
    </section>

    <!-- Dans la même ambiance -->
    <section v-if="relatedWorks.length" class="space-y-6 pt-4">
      <h2 class="text-2xl font-semibold text-white">Dans la même ambiance</h2>
      <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <RouterLink
          v-for="item in relatedWorks"
          :key="item.id"
          :to="`/artwork/${item.id}`"
          class="block transition-transform duration-300 hover:-translate-y-1.5"
        >
          <GalleryCard :publication="item" class="!w-full" />
        </RouterLink>
      </div>
    </section>
  </div>

  <div v-else class="text-center py-24 px-6">
    <p class="text-lg text-white/80">Œuvre introuvable.</p>
    <RouterLink
      to="/explore"
      class="inline-block mt-4 px-6 py-2.5 rounded-full bg-white/15 border border-white/25 text-sm text-white"
    >
      Retour à l’exploration
    </RouterLink>
  </div>
</template>