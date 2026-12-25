<script setup lang="ts">
import { computed, inject, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ArrowLeft,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Eye,
  Flag,
  Heart,
  Layers,
  MapPin,
  MessageSquare,
  Send,
  Share2,
  Shuffle,
  Volume2,
  VolumeX,
  X,
} from 'lucide-vue-next'
import SmartImage from '../components/SmartImage.vue'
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
  getComments,
  addComment,
  reportContent,
  recordVisit,
  getRandomPublication,
  isLiked,
  toggleLike,
  isSaved,
  toggleSave,
  shareItem,
  addPublicationToCollection,
} = useAppStore()

const { isEnabled, currentScore, toggleSound, setTheme } = useClassicalAudio()

const showCollectionPicker = ref(false)
const contemplationMode = ref(false)
const commentDraft = ref('')
const showReportModal = ref(false)
const reportReason = ref('')

const publication = computed(() =>
  getPublicationById((route.params.id as string) || 1)
)

const currentIndex = computed(() =>
  publication.value
    ? publications.value.findIndex(
        (p) => String(p.id) === String(publication.value!.id)
      )
    : -1
)

const itemComments = computed(() =>
  publication.value ? getComments(publication.value.id) : []
)

const relatedWorks = computed(() => {
  if (!publication.value) return []
  return publications.value
    .filter((p) => String(p.id) !== String(publication.value!.id))
    .sort((a, b) =>
      a.theme === publication.value!.theme
        ? -1
        : b.theme === publication.value!.theme
          ? 1
          : 0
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
      recordVisit(pub.id)
    }
  },
  { immediate: true }
)

function goPrev() {
  if (currentIndex.value > 0) {
    router.push(`/artwork/${publications.value[currentIndex.value - 1].id}`)
  }
}

function goNext() {
  if (currentIndex.value >= 0 && currentIndex.value < publications.value.length - 1) {
    router.push(`/artwork/${publications.value[currentIndex.value + 1].id}`)
  }
}

function discoverRandom() {
  const picked = getRandomPublication()
  if (picked) router.push(`/artwork/${picked.id}`)
}

function submitComment() {
  if (!publication.value || !commentDraft.value.trim()) return
  addComment(publication.value.id, commentDraft.value)
  commentDraft.value = ''
}

function submitReport() {
  if (!publication.value || !reportReason.value.trim()) return
  reportContent('publication', publication.value.id, reportReason.value)
  reportReason.value = ''
  showReportModal.value = false
}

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

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && contemplationMode.value) {
    contemplationMode.value = false
  } else if (contemplationMode.value && e.key === 'ArrowLeft') {
    goPrev()
  } else if (contemplationMode.value && e.key === 'ArrowRight') {
    goNext()
  }
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <div v-if="publication" class="w-full max-w-6xl mx-auto px-6 py-6 space-y-14">
    <!-- Barre supérieure -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <button
        type="button"
        class="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm text-white/80
               bg-white/10 backdrop-blur-xl border border-white/20 hover:bg-white/20 hover:text-white transition cursor-pointer"
        @click="router.back()"
      >
        <ArrowLeft class="size-4" />
        Retour
      </button>

      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium
                 bg-white/10 border border-white/20 text-white/85 hover:bg-white/20 transition cursor-pointer"
          @click="discoverRandom"
        >
          <Shuffle class="size-3.5 text-amber-200" />
          Découvrir une œuvre
        </button>

        <button
          type="button"
          class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium
                 bg-amber-200/15 border border-amber-200/35 text-amber-100 hover:bg-amber-200/25 transition cursor-pointer"
          @click="contemplationMode = true"
        >
          <Eye class="size-3.5" />
          Mode contemplation
        </button>
      </div>
    </div>

    <!-- Fiche principale -->
    <section class="grid lg:grid-cols-12 gap-10 items-start">
      <div class="lg:col-span-6">
        <div
          class="rounded-[2rem] overflow-hidden border border-white/25 bg-neutral-900/60
                 shadow-[0_28px_70px_rgba(0,0,0,0.45)] cursor-zoom-in aspect-[4/5]"
          @click="contemplationMode = true"
        >
          <SmartImage
            :src="publication.image"
            :alt="publication.title"
            loading="eager"
            class="w-full h-full"
          />
        </div>
      </div>

      <div class="lg:col-span-6 space-y-6">
        <div class="space-y-2.5">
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

        <!-- Actions -->
        <div class="flex flex-wrap items-center gap-2.5 relative">
          <button
            type="button"
            class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium border transition cursor-pointer"
            :class="
              liked
                ? 'bg-red-500/20 border-red-400/50 text-red-200'
                : 'bg-white/10 border-white/25 text-white hover:bg-white/20'
            "
            @click="toggleLike(publication.id)"
          >
            <Heart class="size-4" :class="liked ? 'text-red-500 fill-red-500' : ''" />
            {{ publication.likesBy.length }}
          </button>

          <button
            type="button"
            class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium border transition cursor-pointer"
            :class="
              saved
                ? 'bg-yellow-400/20 border-yellow-300/50 text-yellow-200'
                : 'bg-white/10 border-white/25 text-white hover:bg-white/20'
            "
            @click="toggleSave(publication.id)"
          >
            <Bookmark class="size-4" :class="saved ? 'text-yellow-400 fill-yellow-400' : ''" />
            {{ saved ? 'Enregistrée' : 'Favoris' }}
          </button>

          <button
            type="button"
            class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium
                   bg-white/10 border border-white/25 text-white hover:bg-white/20 transition cursor-pointer"
            @click="handleShare"
          >
            <Share2 class="size-4" />
            Partager
          </button>

          <div class="relative">
            <button
              type="button"
              class="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium
                     bg-white/10 border border-white/25 text-white hover:bg-white/20 transition cursor-pointer"
              @click="showCollectionPicker = !showCollectionPicker"
            >
              <Layers class="size-4" />
              Collection
            </button>

            <div
              v-if="showCollectionPicker"
              class="absolute left-0 mt-2 w-60 p-2 rounded-2xl z-30
                     bg-neutral-950/92 backdrop-blur-2xl border border-white/25 shadow-2xl"
            >
              <button
                v-for="col in collections"
                :key="col.id"
                type="button"
                class="w-full text-left px-3 py-2 rounded-xl text-xs text-white/85 hover:bg-white/15 transition cursor-pointer"
                @click="handleAddToCollection(col.id)"
              >
                {{ col.title }}
              </button>
            </div>
          </div>

          <button
            type="button"
            aria-label="Signaler cette publication"
            class="grid place-items-center size-10 rounded-full bg-white/8 border border-white/15 text-white/55 hover:text-red-300 hover:bg-red-500/15 transition cursor-pointer"
            @click="showReportModal = true"
          >
            <Flag class="size-4" />
          </button>
        </div>

        <!-- Musique classique par thème -->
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
              <p class="text-sm font-semibold text-white">{{ currentScore.label }}</p>
              <p class="text-xs text-white/65">
                {{ currentScore.composer }} · Thème {{ publication.theme }}
              </p>
            </div>
          </div>
          <span class="text-xs font-medium text-amber-200 shrink-0">
            {{ isEnabled ? 'En lecture' : 'Écouter' }}
          </span>
        </button>

        <!-- Contexte & analyse documentée -->
        <div
          v-if="publication.historicalContext || publication.artisticAnalysis"
          class="p-5 rounded-3xl bg-white/8 border border-white/18 space-y-4"
        >
          <div v-if="publication.historicalContext">
            <h2 class="text-xs uppercase tracking-wider text-amber-200/85 mb-1">
              Contexte historique
            </h2>
            <p class="text-sm text-white/80 leading-relaxed">
              {{ publication.historicalContext }}
            </p>
          </div>
          <div v-if="publication.artisticAnalysis">
            <h2 class="text-xs uppercase tracking-wider text-amber-200/85 mb-1">
              Analyse artistique
            </h2>
            <p class="text-sm text-white/80 leading-relaxed">
              {{ publication.artisticAnalysis }}
            </p>
          </div>
        </div>

        <!-- Fiche technique & droits -->
        <dl
          class="grid grid-cols-2 gap-4 p-5 rounded-3xl bg-white/8 border border-white/18"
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
              <dt class="text-[11px] uppercase tracking-wider text-white/50">Conservation</dt>
              <dd class="text-sm text-white font-medium">{{ publication.location }}</dd>
            </div>
          </div>
          <div v-if="publication.provenance || publication.license" class="col-span-2 pt-2 border-t border-white/10 text-xs text-white/55">
            Source : {{ publication.provenance || 'Collection communautaire' }} · {{ publication.license || 'Droits réservés' }}
          </div>
        </dl>
      </div>
    </section>

    <!-- Commentaires centrés sur l'art -->
    <section class="max-w-3xl space-y-5">
      <h2 class="text-xl font-semibold text-white flex items-center gap-2">
        <MessageSquare class="size-5 text-amber-200" />
        Regards & commentaires ({{ itemComments.length }})
      </h2>

      <form class="flex gap-2" @submit.prevent="submitComment">
        <input
          v-model="commentDraft"
          placeholder="Partagez votre ressenti sur cette œuvre..."
          class="flex-1 px-4 py-3 rounded-full bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/45 outline-none focus:border-amber-200/60"
        />
        <button
          type="submit"
          aria-label="Publier le commentaire"
          class="grid place-items-center size-11 rounded-full bg-amber-200/90 text-neutral-950 hover:bg-amber-100 cursor-pointer shrink-0"
        >
          <Send class="size-4" />
        </button>
      </form>

      <div v-if="itemComments.length" class="space-y-3">
        <div
          v-for="cmt in itemComments"
          :key="cmt.id"
          class="p-4 rounded-2xl bg-white/8 border border-white/15"
        >
          <div class="flex items-center justify-between text-xs mb-1">
            <span class="font-semibold text-amber-100">{{ cmt.authorName }}</span>
            <span class="text-white/45">{{ cmt.createdAt }}</span>
          </div>
          <p class="text-sm text-white/80">{{ cmt.body }}</p>
        </div>
      </div>
      <p v-else class="text-xs text-white/50">
        Soyez le premier à laisser une note sur cette œuvre.
      </p>
    </section>

    <!-- Œuvres liées -->
    <section v-if="relatedWorks.length" class="space-y-5 pt-4">
      <h2 class="text-2xl font-semibold text-white">Dans la même ambiance</h2>
      <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <RouterLink
          v-for="item in relatedWorks"
          :key="item.id"
          :to="`/artwork/${item.id}`"
          class="block transition-transform duration-300 hover:-translate-y-1"
        >
          <GalleryCard :publication="item" class="!w-full" />
        </RouterLink>
      </div>
    </section>

    <!-- Mode contemplation plein écran -->
    <div
      v-if="contemplationMode"
      class="fixed inset-0 z-[100] bg-[#0b0907]/96 backdrop-blur-xl flex flex-col items-center justify-center p-4 sm:p-8"
      role="dialog"
      aria-label="Mode contemplation"
    >
      <button
        type="button"
        aria-label="Quitter le mode contemplation"
        class="fixed top-5 right-5 grid place-items-center size-11 rounded-full bg-white/10 border border-white/25 text-white hover:bg-white/20 cursor-pointer"
        @click="contemplationMode = false"
      >
        <X class="size-5" />
      </button>

      <div class="relative w-full max-w-5xl max-h-[78vh] flex items-center justify-center">
        <button
          v-if="currentIndex > 0"
          type="button"
          aria-label="Œuvre précédente"
          class="hidden sm:grid place-items-center size-11 rounded-full bg-white/10 border border-white/20 text-white mr-4 hover:bg-white/20 cursor-pointer shrink-0"
          @click="goPrev"
        >
          <ChevronLeft class="size-5" />
        </button>

        <img
          :src="publication.image"
          :alt="publication.title"
          class="max-h-[78vh] max-w-full rounded-2xl object-contain shadow-[0_30px_90px_rgba(0,0,0,0.65)]"
        />

        <button
          v-if="currentIndex < publications.length - 1"
          type="button"
          aria-label="Œuvre suivante"
          class="hidden sm:grid place-items-center size-11 rounded-full bg-white/10 border border-white/20 text-white ml-4 hover:bg-white/20 cursor-pointer shrink-0"
          @click="goNext"
        >
          <ChevronRight class="size-5" />
        </button>
      </div>

      <div class="mt-5 text-center space-y-1">
        <p class="text-lg font-medium text-white">{{ publication.title }}</p>
        <p class="text-xs text-white/60">
          {{ publication.author }} · {{ publication.year }} · Échap pour quitter
        </p>
      </div>
    </div>

    <!-- Modale Signalement -->
    <div
      v-if="showReportModal"
      class="fixed inset-0 z-[90] grid place-items-center p-4 bg-black/65 backdrop-blur-md"
    >
      <div class="w-full max-w-md rounded-3xl p-6 bg-neutral-950 border border-white/25 space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-white">Signaler cette publication</h2>
          <button type="button" class="text-white/60 hover:text-white cursor-pointer" @click="showReportModal = false">
            <X class="size-5" />
          </button>
        </div>
        <textarea
          v-model="reportReason"
          rows="3"
          placeholder="Précisez la raison (droit d’auteur, contenu inapproprié, erreur)..."
          class="w-full px-4 py-3 rounded-2xl bg-white/10 border border-white/20 text-sm text-white outline-none resize-none"
        />
        <button
          type="button"
          class="w-full py-2.5 rounded-full text-sm font-semibold bg-amber-200/90 text-neutral-950 cursor-pointer"
          @click="submitReport"
        >
          Envoyer le signalement
        </button>
      </div>
    </div>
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