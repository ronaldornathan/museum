<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import {
  Home,
  Layers,
  Compass,
  BookOpen,
  GalleryVerticalEnd,
  User,
  LogIn,
} from 'lucide-vue-next'
import VLink from '../components/VLink.vue'
import { useAppStore } from '../composables/useAppStore'

const route = useRoute()
const { currentUser, isAuthenticated } = useAppStore()

const isExplorePage = computed(() => route.path.startsWith('/explore'))

const navLinks = [
  { label: 'Accueil', to: '/', icon: Home, exact: true },
  { label: 'Explorer', to: '/explore', icon: Compass },
  { label: 'Histoire', to: '/history', icon: BookOpen },
  { label: 'Expositions', to: '/exhibitions', icon: GalleryVerticalEnd },
  { label: 'Collections', to: '/collections', icon: Layers },
]

const glassBarClass =
  'rounded-full bg-white/10 backdrop-blur-2xl backdrop-saturate-[180%] border border-white/25 shadow-[inset_0_1px_1px_rgba(255,255,255,0.42),inset_0_-1px_1px_rgba(255,255,255,0.1),0_18px_45px_rgba(0,0,0,0.22)]'
</script>

<template>
  <div id="main-layout" class="relative min-h-dvh w-full flex flex-col">
    <!-- Barre de navigation principale centrée en haut -->
    <header
      :class="[
        glassBarClass,
        'fixed top-5 left-1/2 -translate-x-1/2 z-50 w-[min(95vw,760px)] p-1.5',
      ]"
    >
      <nav class="w-full" aria-label="Navigation principale">
        <ul class="w-full flex items-center justify-between gap-1 overflow-x-auto no-scrollbar">
          <VLink
            v-for="link in navLinks"
            :key="link.label"
            :to="link.to"
            :label="link.label"
            :icon="link.icon"
            :exact="link.exact"
            class-name="!px-2.5 sm:!px-4 !py-2 !text-[11px] sm:!text-xs"
          />
          <VLink
            v-if="!isAuthenticated"
            to="/auth"
            label="Connexion"
            :icon="LogIn"
            class-name="!px-2.5 sm:!px-4 !py-2 !text-[11px] sm:!text-xs !bg-amber-200/20 !border-amber-200/35 !text-amber-100 hover:!bg-amber-200/30"
          />
        </ul>
      </nav>
    </header>

    <!-- Barre de profil HORS Explore (en haut à droite, visible uniquement connecté) -->
    <RouterLink
      v-if="isAuthenticated && !isExplorePage"
      to="/profile"
      :class="[
        glassBarClass,
        'fixed top-5 right-5 z-50 hidden xl:flex items-center gap-2.5 pl-2 pr-4 py-1.5 hover:bg-white/18 transition-all duration-300',
      ]"
      aria-label="Ouvrir mon profil"
    >
      <div class="relative shrink-0">
        <img
          :src="currentUser?.avatar"
          :alt="currentUser?.name"
          class="size-9 rounded-full object-cover border border-amber-200/50"
        />
        <span
          class="absolute bottom-0 right-0 size-2.5 rounded-full bg-emerald-400 border border-neutral-900"
          aria-hidden="true"
        />
      </div>
      <div class="flex flex-col leading-tight">
        <span class="text-xs font-semibold text-white max-w-[110px] truncate">
          {{ currentUser?.name }}
        </span>
        <span class="text-[10px] text-white/60">Mon espace</span>
      </div>
    </RouterLink>

    <!-- Contenu principal -->
    <main
      class="flex-1 w-full flex flex-col items-center pt-28"
      :class="isExplorePage ? 'justify-center pb-28 px-4' : 'pb-12'"
    >
      <RouterView />
    </main>

    <!-- Pied de page discret avec mentions légales (hors Explore) -->
    <footer
      v-if="!isExplorePage"
      class="w-full max-w-6xl mx-auto px-6 py-8 border-t border-white/10
             flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/55"
    >
      <span>Museum · Plateforme culturelle numérique - by OrssiMp</span>
      <div class="flex flex-wrap items-center gap-4">
        <RouterLink to="/about" class="hover:text-white transition">À propos</RouterLink>
        <RouterLink to="/terms" class="hover:text-white transition">Conditions d’utilisation</RouterLink>
        <RouterLink to="/privacy" class="hover:text-white transition">Confidentialité</RouterLink>
        <RouterLink v-if="isAuthenticated" to="/profile" class="xl:hidden text-amber-200 hover:text-amber-100 transition">
          Mon profil
        </RouterLink>
      </div>
    </footer>

    <!-- Barre de profil EN BAS : uniquement sur /explore ET lorsque connecté -->
    <footer
      v-if="isAuthenticated && isExplorePage"
      :class="[
        glassBarClass,
        'fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-fit max-w-[92vw] px-3 py-2',
      ]"
    >
      <div class="flex items-center gap-3 sm:gap-4">
        <div class="relative shrink-0">
          <img
            :src="currentUser?.avatar"
            :alt="currentUser?.name"
            class="size-10 rounded-full object-cover border border-amber-200/50 shadow-sm"
          />
          <span
            class="absolute bottom-0 right-0 size-2.5 rounded-full bg-emerald-400 border border-neutral-900"
            aria-label="En ligne"
          />
        </div>

        <div class="flex flex-col leading-tight pr-1">
          <span class="text-sm font-semibold text-white">{{ currentUser?.name }}</span>
          <span class="text-xs text-white/65">{{ currentUser?.handle }}</span>
        </div>

        <span class="h-6 w-px bg-white/20" aria-hidden="true" />

        <VLink
          to="/profile"
          label="Profil"
          :icon="User"
          :as-list-item="false"
          class-name="!px-4 !py-2 !text-xs"
        />
      </div>
    </footer>
  </div>
</template>
