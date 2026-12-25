<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  Award,
  Bookmark,
  Grid3x3,
  Heart,
  History,
  ImagePlus,
  Layers,
  LogOut,
  Pencil,
  Share2,
  Trash2,
  Upload,
  X,
} from 'lucide-vue-next'
import SmartImage from '../components/SmartImage.vue'
import { useAppStore } from '../composables/useAppStore'
import type { ArtworkTheme } from '../composables/useClassicalAudio'

type Tab = 'posts' | 'likes' | 'saved' | 'collections' | 'received' | 'history'

const router = useRouter()
const {
  currentUser,
  isAuthenticated,
  myPublications,
  myLikedPublications,
  mySavedPublications,
  likedOnMyPublications,
  recentVisitedPublications,
  totalLikesReceived,
  myCollections,
  savedCollections,
  uploadImageFile,
  addPublication,
  deletePublication,
  updateProfile,
  clearHistory,
  shareItem,
  logout,
} = useAppStore()

const activeTab = ref<Tab>('posts')

const showPublishModal = ref(false)
const showEditModal = ref(false)

const newTitle = ref('')
const newMedium = ref('')
const newYear = ref(String(new Date().getFullYear()))
const newLocation = ref('')
const newTheme = ref<ArtworkTheme>('Moderne')
const newImage = ref('')
const newDescription = ref('')
const uploadError = ref('')
const isUploading = ref(false)

const editName = ref('')
const editHandle = ref('')
const editBio = ref('')

const themeOptions: ArtworkTheme[] = [
  'Portrait',
  'Impressionnisme',
  'Baroque',
  'Surréalisme',
  'Expressionnisme',
  'Paysage',
  'Moderne',
]

function openEdit() {
  editName.value = currentUser.value?.name ?? ''
  editHandle.value = currentUser.value?.handle ?? ''
  editBio.value = currentUser.value?.bio ?? ''
  showEditModal.value = true
}

function saveEdit() {
  updateProfile({
    name: editName.value.trim() || currentUser.value?.name,
    handle: editHandle.value.trim() || currentUser.value?.handle,
    bio: editBio.value.trim(),
  })
  showEditModal.value = false
}

async function handleFileSelect(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  uploadError.value = ''
  isUploading.value = true
  try {
    newImage.value = await uploadImageFile(file)
  } catch (err) {
    uploadError.value =
      err instanceof Error ? err.message : 'Erreur lors du chargement de l’image.'
  } finally {
    isUploading.value = false
  }
}

function handlePublish() {
  if (!newTitle.value.trim() || !newImage.value.trim()) return
  addPublication({
    title: newTitle.value,
    medium: newMedium.value,
    year: newYear.value,
    location: newLocation.value,
    theme: newTheme.value,
    image: newImage.value,
    description: newDescription.value,
  })
  newTitle.value = ''
  newMedium.value = ''
  newLocation.value = ''
  newImage.value = ''
  newDescription.value = ''
  uploadError.value = ''
  showPublishModal.value = false
  activeTab.value = 'posts'
}

function handleShareProfile() {
  if (!currentUser.value) return
  shareItem({
    title: `Galerie de ${currentUser.value.name}`,
    text: `Découvrez les œuvres et collections de ${currentUser.value.name}`,
    hashPath: '/profile',
  })
}

function handleLogout() {
  logout()
  router.push('/auth')
}

const displayedPublications = computed(() => {
  switch (activeTab.value) {
    case 'posts':
      return myPublications.value
    case 'likes':
      return myLikedPublications.value
    case 'saved':
      return mySavedPublications.value
    case 'received':
      return likedOnMyPublications.value
    case 'history':
      return recentVisitedPublications.value
    default:
      return []
  }
})

const allProfileCollections = computed(() => {
  const seen = new Set<string>()
  return [...myCollections.value, ...savedCollections.value].filter((c) => {
    if (seen.has(c.id)) return false
    seen.add(c.id)
    return true
  })
})
</script>

<template>
  <section
    v-if="!isAuthenticated"
    class="max-w-md mx-auto my-12 text-center p-8 rounded-[2rem]
           bg-white/10 backdrop-blur-2xl border border-white/25"
  >
    <h1 class="text-2xl font-semibold text-white">Votre espace personnel</h1>
    <p class="mt-2 text-sm text-white/70">
      Connectez-vous pour retrouver vos œuvres, likes, favoris, collections et carnet de visite.
    </p>
    <RouterLink
      to="/auth"
      class="inline-block mt-6 px-7 py-3 rounded-full text-sm font-semibold
             bg-amber-200/95 text-neutral-950 hover:bg-amber-100 transition"
    >
      Se connecter
    </RouterLink>
  </section>

  <div v-else class="w-full max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
    <header class="flex flex-col items-center text-center pt-4 space-y-4">
      <div class="relative">
        <img
          :src="currentUser?.avatar"
          :alt="currentUser?.name"
          class="size-24 sm:size-28 rounded-full object-cover border-2 border-amber-200/60
                 shadow-[0_14px_38px_rgba(0,0,0,0.35)]"
        />
        <span
          class="absolute bottom-1 right-1 size-4 rounded-full bg-emerald-400 border-2 border-neutral-950"
          aria-label="En ligne"
        />
      </div>

      <div class="space-y-1">
        <h1 class="text-xl sm:text-2xl font-bold text-white">{{ currentUser?.name }}</h1>
        <p class="text-sm text-amber-200/85 font-medium">{{ currentUser?.handle }}</p>
      </div>

      <div class="flex items-center justify-center gap-8 sm:gap-12 py-1">
        <div class="flex flex-col items-center">
          <span class="text-lg sm:text-xl font-bold text-white">{{ myPublications.length }}</span>
          <span class="text-xs text-white/60">Œuvres</span>
        </div>
        <div class="h-6 w-px bg-white/15" aria-hidden="true" />
        <div class="flex flex-col items-center">
          <span class="text-lg sm:text-xl font-bold text-white">{{ totalLikesReceived }}</span>
          <span class="text-xs text-white/60">J’aime reçus</span>
        </div>
        <div class="h-6 w-px bg-white/15" aria-hidden="true" />
        <div class="flex flex-col items-center">
          <span class="text-lg sm:text-xl font-bold text-white">{{ mySavedPublications.length }}</span>
          <span class="text-xs text-white/60">Favoris</span>
        </div>
      </div>

      <p class="text-sm text-white/75 max-w-md leading-relaxed">{{ currentUser?.bio }}</p>

      <div class="flex flex-wrap items-center justify-center gap-2 pt-1">
        <button
          type="button"
          class="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-semibold
                 bg-amber-200/95 text-neutral-950 hover:bg-amber-100 active:scale-95 transition cursor-pointer"
          @click="showPublishModal = true"
        >
          <ImagePlus class="size-4" />
          Publier
        </button>

        <button
          type="button"
          class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-medium
                 bg-white/12 border border-white/25 text-white hover:bg-white/20 active:scale-95 transition cursor-pointer"
          @click="openEdit"
        >
          <Pencil class="size-3.5" />
          Modifier
        </button>

        <button
          type="button"
          class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-medium
                 bg-white/12 border border-white/25 text-white hover:bg-white/20 active:scale-95 transition cursor-pointer"
          @click="handleShareProfile"
        >
          <Share2 class="size-3.5" />
          Partager
        </button>

        <button
          type="button"
          aria-label="Déconnexion"
          class="grid place-items-center size-10 rounded-full
                 bg-red-500/15 border border-red-400/30 text-red-200 hover:bg-red-500/25 active:scale-95 transition cursor-pointer"
          @click="handleLogout"
        >
          <LogOut class="size-4" />
        </button>
      </div>
    </header>

    <!-- Onglets soulignés façon TikTok + Carnet de visite -->
    <nav class="grid grid-cols-6 border-b border-white/15" aria-label="Sections du profil">
      <button
        type="button"
        class="flex items-center justify-center gap-1 py-3.5 border-b-2 text-[11px] sm:text-xs font-medium transition cursor-pointer"
        :class="activeTab === 'posts' ? 'border-amber-200 text-white' : 'border-transparent text-white/55 hover:text-white/85'"
        @click="activeTab = 'posts'"
      >
        <Grid3x3 class="size-4" />
        <span class="hidden sm:inline">Œuvres</span>
      </button>

      <button
        type="button"
        class="flex items-center justify-center gap-1 py-3.5 border-b-2 text-[11px] sm:text-xs font-medium transition cursor-pointer"
        :class="activeTab === 'likes' ? 'border-red-400 text-white' : 'border-transparent text-white/55 hover:text-white/85'"
        @click="activeTab = 'likes'"
      >
        <Heart class="size-4" />
        <span class="hidden sm:inline">Likes</span>
      </button>

      <button
        type="button"
        class="flex items-center justify-center gap-1 py-3.5 border-b-2 text-[11px] sm:text-xs font-medium transition cursor-pointer"
        :class="activeTab === 'saved' ? 'border-yellow-300 text-white' : 'border-transparent text-white/55 hover:text-white/85'"
        @click="activeTab = 'saved'"
      >
        <Bookmark class="size-4" />
        <span class="hidden sm:inline">Favoris</span>
      </button>

      <button
        type="button"
        class="flex items-center justify-center gap-1 py-3.5 border-b-2 text-[11px] sm:text-xs font-medium transition cursor-pointer"
        :class="activeTab === 'collections' ? 'border-amber-200 text-white' : 'border-transparent text-white/55 hover:text-white/85'"
        @click="activeTab = 'collections'"
      >
        <Layers class="size-4" />
        <span class="hidden sm:inline">Collections</span>
      </button>

      <button
        type="button"
        class="flex items-center justify-center gap-1 py-3.5 border-b-2 text-[11px] sm:text-xs font-medium transition cursor-pointer"
        :class="activeTab === 'received' ? 'border-amber-200 text-white' : 'border-transparent text-white/55 hover:text-white/85'"
        @click="activeTab = 'received'"
      >
        <Award class="size-4" />
        <span class="hidden sm:inline">Reçus</span>
      </button>

      <button
        type="button"
        class="flex items-center justify-center gap-1 py-3.5 border-b-2 text-[11px] sm:text-xs font-medium transition cursor-pointer"
        :class="activeTab === 'history' ? 'border-amber-200 text-white' : 'border-transparent text-white/55 hover:text-white/85'"
        @click="activeTab = 'history'"
      >
        <History class="size-4" />
        <span class="hidden sm:inline">Carnet</span>
      </button>
    </nav>

    <!-- Grille 3 colonnes -->
    <section v-if="activeTab !== 'collections'" class="space-y-4">
      <div v-if="activeTab === 'history' && recentVisitedPublications.length" class="flex justify-end">
        <button
          type="button"
          class="text-xs text-white/60 hover:text-red-300 transition cursor-pointer"
          @click="clearHistory"
        >
          Effacer l’historique de visite
        </button>
      </div>

      <div
        v-if="displayedPublications.length"
        class="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3"
      >
        <div
          v-for="pub in displayedPublications"
          :key="pub.id"
          class="group relative aspect-[3/4] rounded-2xl overflow-hidden bg-neutral-900 border border-white/15"
        >
          <RouterLink :to="`/artwork/${pub.id}`" class="block w-full h-full">
            <SmartImage :src="pub.image" :alt="pub.title" class="w-full h-full" />
            <div
              class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-3"
            >
              <p class="text-xs font-medium text-white truncate">{{ pub.title }}</p>
              <p class="mt-0.5 flex items-center gap-1 text-[11px] text-white/85">
                <Heart class="size-3 text-red-400 fill-red-400" />
                {{ pub.likesBy.length }}
              </p>
            </div>
          </RouterLink>

          <button
            v-if="activeTab === 'posts'"
            type="button"
            aria-label="Supprimer cette publication"
            class="absolute top-2.5 right-2.5 grid place-items-center size-8 rounded-full
                   bg-black/55 backdrop-blur-md text-red-300 opacity-0 group-hover:opacity-100
                   hover:bg-red-500/40 transition cursor-pointer"
            @click.prevent="deletePublication(pub.id)"
          >
            <Trash2 class="size-3.5" />
          </button>
        </div>
      </div>

      <p v-else class="text-center text-sm text-white/60 py-16">
        Aucun élément dans cette section pour le moment.
      </p>
    </section>

    <section v-else>
      <div v-if="allProfileCollections.length" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <RouterLink
          v-for="col in allProfileCollections"
          :key="col.id"
          to="/collections"
          class="group grid aspect-[4/3] rounded-2xl overflow-hidden border border-white/20"
        >
          <SmartImage :src="col.coverImage" :alt="col.title" class="col-start-1 row-start-1 w-full h-full" />
          <div class="col-start-1 row-start-1 z-10 bg-gradient-to-t from-black/85 via-black/25 to-transparent p-4 flex flex-col justify-end">
            <span class="text-[10px] uppercase tracking-[0.14em] text-amber-200">
              {{ col.theme }} · {{ col.publicationIds.length }} œuvres
            </span>
            <h3 class="text-base font-semibold text-white">{{ col.title }}</h3>
          </div>
        </RouterLink>
      </div>
      <p v-else class="text-center text-sm text-white/60 py-16">
        Aucune collection créée ou enregistrée pour le moment.
      </p>
    </section>

    <!-- Modale Publication : upload de fichier image OU lien -->
    <div
      v-if="showPublishModal"
      class="fixed inset-0 z-[80] grid place-items-center p-4 bg-black/70 backdrop-blur-md"
    >
      <div class="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[2rem] p-6 sm:p-7 bg-neutral-950/95 border border-white/25 space-y-5">
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-semibold text-white">Publier une œuvre</h2>
          <button type="button" class="text-white/60 hover:text-white cursor-pointer" @click="showPublishModal = false">
            <X class="size-5" />
          </button>
        </div>

        <form class="space-y-3.5" @submit.prevent="handlePublish">
          <!-- Upload de fichier local -->
          <label
            class="flex flex-col items-center justify-center gap-2 p-5 rounded-2xl border-2 border-dashed border-white/25 bg-white/5 hover:bg-white/10 hover:border-amber-200/50 transition cursor-pointer"
          >
            <Upload class="size-6 text-amber-200" />
            <span class="text-xs font-medium text-white">
              {{ isUploading ? 'Chargement...' : 'Importer une image depuis votre appareil' }}
            </span>
            <span class="text-[11px] text-white/50">JPG, PNG, WebP · 5 Mo max</span>
            <input
              type="file"
              accept="image/*"
              class="sr-only"
              @change="handleFileSelect"
            />
          </label>

          <!-- Aperçu en direct -->
          <div v-if="newImage" class="relative h-44 rounded-2xl overflow-hidden border border-white/20">
            <SmartImage :src="newImage" alt="Aperçu de l’œuvre" class="w-full h-full" />
            <button
              type="button"
              class="absolute top-2 right-2 grid place-items-center size-7 rounded-full bg-black/60 text-white cursor-pointer"
              @click="newImage = ''"
            >
              <X class="size-4" />
            </button>
          </div>

          <p v-if="uploadError" class="text-xs text-red-300">{{ uploadError }}</p>

          <input
            v-model="newImage"
            placeholder="Ou collez un lien d’image (https://...)"
            class="w-full px-4 py-3 rounded-2xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/40 outline-none"
          />

          <input
            v-model="newTitle"
            required
            placeholder="Titre de l’œuvre"
            class="w-full px-4 py-3 rounded-2xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/40 outline-none"
          />

          <div class="grid grid-cols-2 gap-3">
            <select
              v-model="newTheme"
              class="px-4 py-3 rounded-2xl bg-neutral-900 border border-white/20 text-sm text-white outline-none"
            >
              <option v-for="t in themeOptions" :key="t" :value="t">{{ t }}</option>
            </select>
            <input
              v-model="newYear"
              placeholder="Année"
              class="px-4 py-3 rounded-2xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/40 outline-none"
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <input
              v-model="newMedium"
              placeholder="Technique"
              class="px-4 py-3 rounded-2xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/40 outline-none"
            />
            <input
              v-model="newLocation"
              placeholder="Lieu"
              class="px-4 py-3 rounded-2xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/40 outline-none"
            />
          </div>

          <textarea
            v-model="newDescription"
            rows="3"
            placeholder="Histoire ou description de l’œuvre..."
            class="w-full px-4 py-3 rounded-2xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/40 outline-none resize-none"
          />

          <button
            type="submit"
            :disabled="!newImage"
            class="w-full py-3 rounded-full text-sm font-semibold bg-amber-200/95 text-neutral-950 hover:bg-amber-100 disabled:opacity-40 cursor-pointer"
          >
            Publier dans la galerie
          </button>
        </form>
      </div>
    </div>

    <!-- Modale Édition profil -->
    <div
      v-if="showEditModal"
      class="fixed inset-0 z-[80] grid place-items-center p-4 bg-black/70 backdrop-blur-md"
    >
      <div class="w-full max-w-md rounded-[2rem] p-6 sm:p-7 bg-neutral-950/95 border border-white/25 space-y-5">
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-semibold text-white">Modifier le profil</h2>
          <button type="button" class="text-white/60 hover:text-white cursor-pointer" @click="showEditModal = false">
            <X class="size-5" />
          </button>
        </div>
        <form class="space-y-3.5" @submit.prevent="saveEdit">
          <input
            v-model="editName"
            placeholder="Nom affiché"
            class="w-full px-4 py-3 rounded-2xl bg-white/10 border border-white/20 text-sm text-white outline-none"
          />
          <input
            v-model="editHandle"
            placeholder="@pseudo"
            class="w-full px-4 py-3 rounded-2xl bg-white/10 border border-white/20 text-sm text-white outline-none"
          />
          <textarea
            v-model="editBio"
            rows="3"
            placeholder="Votre bio..."
            class="w-full px-4 py-3 rounded-2xl bg-white/10 border border-white/20 text-sm text-white outline-none resize-none"
          />
          <button
            type="submit"
            class="w-full py-3 rounded-full text-sm font-semibold bg-amber-200/95 text-neutral-950 hover:bg-amber-100 cursor-pointer"
          >
            Enregistrer
          </button>
        </form>
      </div>
    </div>
  </div>
</template>
