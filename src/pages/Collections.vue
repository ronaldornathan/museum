<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  ArrowLeft,
  Bookmark,
  Check,
  Plus,
  Share2,
  Trash2,
  X,
} from 'lucide-vue-next'
import GalleryCard from '../components/GalleryCard.vue'
import {
  useAppStore,
  type GalleryCollection,
} from '../composables/useAppStore'
import type { ArtworkTheme } from '../composables/useClassicalAudio'

const {
  currentUser,
  isAuthenticated,
  publications,
  collections,
  createCollection,
  deleteCollection,
  isCollectionSaved,
  toggleCollectionSave,
  shareItem,
} = useAppStore()

const filter = ref<'all' | 'saved'>('all')
const activeCollection = ref<GalleryCollection | null>(null)
const showCreateModal = ref(false)

const newTitle = ref('')
const newDescription = ref('')
const newTheme = ref<ArtworkTheme>('Impressionnisme')
const selectedPubIds = ref<Array<string | number>>([])

const themeOptions: ArtworkTheme[] = [
  'Portrait',
  'Impressionnisme',
  'Baroque',
  'Surréalisme',
  'Expressionnisme',
  'Paysage',
  'Moderne',
]

const visibleCollections = computed(() => {
  if (filter.value === 'saved') {
    return collections.value.filter((c) => isCollectionSaved(c.id))
  }
  return collections.value
})

const activeCollectionWorks = computed(() => {
  if (!activeCollection.value) return []
  return publications.value.filter((p) =>
    activeCollection.value!.publicationIds.some(
      (id) => String(id) === String(p.id)
    )
  )
})

function togglePick(pubId: string | number) {
  const idx = selectedPubIds.value.findIndex((id) => String(id) === String(pubId))
  if (idx >= 0) selectedPubIds.value.splice(idx, 1)
  else selectedPubIds.value.push(pubId)
}

function handleCreate() {
  if (!newTitle.value.trim() || !selectedPubIds.value.length) return
  const created = createCollection({
    title: newTitle.value,
    description: newDescription.value,
    theme: newTheme.value,
    publicationIds: [...selectedPubIds.value],
  })
  newTitle.value = ''
  newDescription.value = ''
  selectedPubIds.value = []
  showCreateModal.value = false
  if (created) activeCollection.value = created
}

function handleShareCollection(col: GalleryCollection) {
  shareItem({
    title: col.title,
    text: `Explorez la collection « ${col.title} »`,
    hashPath: '/collections',
  })
}
</script>

<template>
  <div class="w-full max-w-6xl mx-auto px-6 py-4 space-y-10">
    <!-- Détail d'une collection ouverte -->
    <template v-if="activeCollection">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          class="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm text-white/85
                 bg-white/10 border border-white/20 hover:bg-white/20 transition cursor-pointer"
          @click="activeCollection = null"
        >
          <ArrowLeft class="size-4" />
          Toutes les collections
        </button>

        <div class="flex items-center gap-2">
          <button
            type="button"
            class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium border transition cursor-pointer"
            :class="
              isCollectionSaved(activeCollection.id)
                ? 'bg-yellow-400/20 border-yellow-300/50 text-yellow-200'
                : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
            "
            @click="toggleCollectionSave(activeCollection.id)"
          >
            <Bookmark
              class="size-4"
              :class="
                isCollectionSaved(activeCollection.id)
                  ? 'fill-yellow-400 text-yellow-400'
                  : ''
              "
            />
            {{ isCollectionSaved(activeCollection.id) ? 'Enregistrée' : 'Enregistrer' }}
          </button>

          <button
            type="button"
            class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium
                   bg-white/10 border border-white/20 text-white hover:bg-white/20 transition cursor-pointer"
            @click="handleShareCollection(activeCollection)"
          >
            <Share2 class="size-4" />
            Partager
          </button>

          <button
            v-if="currentUser && activeCollection.ownerId === currentUser.id"
            type="button"
            class="grid place-items-center size-9 rounded-full bg-red-500/15 border border-red-400/30 text-red-200 hover:bg-red-500/30 transition cursor-pointer"
            aria-label="Supprimer la collection"
            @click="
              deleteCollection(activeCollection.id);
              activeCollection = null;
            "
          >
            <Trash2 class="size-4" />
          </button>
        </div>
      </div>

      <header class="space-y-2 max-w-2xl">
        <p class="text-xs uppercase tracking-[0.2em] text-amber-200/85">
          {{ activeCollection.theme }} · Par {{ activeCollection.ownerName }}
        </p>
        <h1 class="text-3xl sm:text-5xl font-semibold text-white">
          {{ activeCollection.title }}
        </h1>
        <p class="text-base text-white/75">
          {{ activeCollection.description }}
        </p>
      </header>

      <section
        v-if="activeCollectionWorks.length"
        class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <RouterLink
          v-for="pub in activeCollectionWorks"
          :key="pub.id"
          :to="`/artwork/${pub.id}`"
          class="block transition-transform duration-300 hover:-translate-y-1.5"
        >
          <GalleryCard :publication="pub" class="!w-full" />
        </RouterLink>
      </section>
      <p v-else class="text-sm text-white/60 py-12">
        Cette collection ne contient pas encore d’œuvre.
      </p>
    </template>

    <!-- Vue principale des collections -->
    <template v-else>
      <header class="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div class="space-y-2">
          <p class="text-xs uppercase tracking-[0.2em] text-amber-200/85">
            Salles & Parcours
          </p>
          <h1 class="text-3xl sm:text-5xl font-semibold text-white">
            Collections
          </h1>
          <p class="text-sm sm:text-base text-white/70 max-w-xl">
            Explorez des sélections thématiques, enregistrez celles qui vous
            inspirent ou publiez votre propre salle d’exposition.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <div class="flex p-1 rounded-full bg-white/10 border border-white/20">
            <button
              type="button"
              class="px-4 py-1.5 rounded-full text-xs font-medium transition cursor-pointer"
              :class="filter === 'all' ? 'bg-white/25 text-white' : 'text-white/70'"
              @click="filter = 'all'"
            >
              Toutes
            </button>
            <button
              type="button"
              class="px-4 py-1.5 rounded-full text-xs font-medium transition cursor-pointer"
              :class="filter === 'saved' ? 'bg-yellow-400/25 text-yellow-200' : 'text-white/70'"
              @click="filter = 'saved'"
            >
              Enregistrées
            </button>
          </div>

          <button
            v-if="isAuthenticated"
            type="button"
            class="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold
                   bg-amber-200/95 text-neutral-950 hover:bg-amber-100 transition cursor-pointer"
            @click="showCreateModal = true"
          >
            <Plus class="size-4" />
            Créer une collection
          </button>
          <RouterLink
            v-else
            to="/auth"
            class="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold
                   bg-white/15 border border-white/25 text-white hover:bg-white/25 transition"
          >
            <Plus class="size-4" />
            Connectez-vous pour créer
          </RouterLink>
        </div>
      </header>

      <section
        v-if="visibleCollections.length"
        class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <article
          v-for="col in visibleCollections"
          :key="col.id"
          class="group relative grid aspect-[4/3] rounded-[2rem] overflow-hidden border border-white/25 cursor-pointer
                 shadow-[0_20px_50px_rgba(0,0,0,0.35)]"
          @click="activeCollection = col"
        >
          <img
            :src="col.coverImage"
            :alt="col.title"
            class="col-start-1 row-start-1 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div
            class="col-start-1 row-start-1 bg-gradient-to-t from-black/85 via-black/30 to-black/10 p-6 flex flex-col justify-between"
          >
            <div class="flex items-center justify-between">
              <span
                class="px-3 py-1 rounded-full text-[10px] uppercase tracking-[0.14em]
                       bg-black/35 backdrop-blur-md border border-white/20 text-amber-200"
              >
                {{ col.theme }}
              </span>
              <button
                type="button"
                aria-label="Enregistrer cette collection"
                class="grid place-items-center size-9 rounded-full backdrop-blur-md border transition cursor-pointer"
                :class="
                  isCollectionSaved(col.id)
                    ? 'bg-yellow-400/25 border-yellow-300/60 text-yellow-300'
                    : 'bg-black/35 border-white/20 text-white/85 hover:bg-white/20'
                "
                @click.stop="toggleCollectionSave(col.id)"
              >
                <Bookmark
                  class="size-4"
                  :class="isCollectionSaved(col.id) ? 'fill-yellow-400' : ''"
                />
              </button>
            </div>

            <div>
              <p class="text-xs text-white/70 mb-1">
                {{ col.publicationIds.length }} œuvres · {{ col.ownerName }}
              </p>
              <h2 class="text-xl font-semibold text-white leading-snug">
                {{ col.title }}
              </h2>
              <p class="mt-1 text-xs text-white/70 line-clamp-2">
                {{ col.description }}
              </p>
            </div>
          </div>
        </article>
      </section>

      <p v-else class="text-center text-sm text-white/60 py-16">
        Aucune collection enregistrée pour le moment.
      </p>
    </template>

    <!-- Modale Création de collection -->
    <div
      v-if="showCreateModal"
      class="fixed inset-0 z-[80] grid place-items-center p-4 bg-black/65 backdrop-blur-md"
    >
      <div
        class="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-[2rem] p-6 sm:p-7
               bg-neutral-950/92 border border-white/25 space-y-5"
      >
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-semibold text-white">Créer une collection</h2>
          <button
            type="button"
            class="text-white/60 hover:text-white cursor-pointer"
            @click="showCreateModal = false"
          >
            <X class="size-5" />
          </button>
        </div>

        <form class="space-y-4" @submit.prevent="handleCreate">
          <div class="grid sm:grid-cols-2 gap-3">
            <input
              v-model="newTitle"
              required
              placeholder="Nom de la collection"
              class="px-4 py-3 rounded-2xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/40 outline-none"
            />
            <select
              v-model="newTheme"
              class="px-4 py-3 rounded-2xl bg-neutral-900 border border-white/20 text-sm text-white outline-none"
            >
              <option v-for="t in themeOptions" :key="t" :value="t">{{ t }}</option>
            </select>
          </div>

          <textarea
            v-model="newDescription"
            rows="2"
            placeholder="Décrivez l’ambiance ou le thème de votre salle..."
            class="w-full px-4 py-3 rounded-2xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/40 outline-none resize-none"
          />

          <div class="space-y-2">
            <p class="text-xs text-white/70">
              Choisissez les œuvres ({{ selectedPubIds.length }} sélectionnée(s))
            </p>
            <div class="grid grid-cols-3 sm:grid-cols-4 gap-2.5 max-h-60 overflow-y-auto pr-1">
              <button
                v-for="pub in publications"
                :key="pub.id"
                type="button"
                class="relative aspect-[4/5] rounded-xl overflow-hidden border-2 transition cursor-pointer"
                :class="
                  selectedPubIds.some((id) => String(id) === String(pub.id))
                    ? 'border-amber-200 scale-[0.98]'
                    : 'border-transparent opacity-75 hover:opacity-100'
                "
                @click="togglePick(pub.id)"
              >
                <img :src="pub.image" :alt="pub.title" class="w-full h-full object-cover" />
                <span
                  v-if="selectedPubIds.some((id) => String(id) === String(pub.id))"
                  class="absolute top-1.5 right-1.5 grid place-items-center size-6 rounded-full bg-amber-200 text-neutral-950"
                >
                  <Check class="size-3.5" />
                </span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            :disabled="!selectedPubIds.length"
            class="w-full py-3 rounded-full text-sm font-semibold bg-amber-200/95 text-neutral-950 hover:bg-amber-100 disabled:opacity-40 cursor-pointer"
          >
            Publier la collection
          </button>
        </form>
      </div>
    </div>
  </div>
</template>