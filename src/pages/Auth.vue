<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { LogIn, UserPlus } from 'lucide-vue-next'
import { useAppStore } from '../composables/useAppStore'

const router = useRouter()
const { login, register } = useAppStore()

const mode = ref<'login' | 'register'>('login')
const name = ref('')
const email = ref('')
const password = ref('')
const error = ref('')

function handleSubmit() {
  error.value = ''
  if (!email.value.trim() || !password.value.trim()) {
    error.value = 'Veuillez remplir tous les champs requis.'
    return
  }

  if (mode.value === 'register') {
    if (!name.value.trim()) {
      error.value = 'Indiquez votre nom ou pseudo.'
      return
    }
    const res = register(name.value, email.value, password.value)
    if (!res.ok) {
      error.value = res.error ?? 'Impossible de créer le compte.'
      return
    }
  } else {
    const res = login(email.value, password.value)
    if (!res.ok) {
      error.value = res.error ?? 'Connexion échouée.'
      return
    }
  }

  router.push('/')
}
</script>

<template>
  <section class="w-full max-w-md mx-auto px-4 py-8">
    <div
      class="rounded-[2rem] p-7 sm:p-9
             bg-white/10 backdrop-blur-2xl backdrop-saturate-[180%]
             border border-white/25
             shadow-[inset_0_1px_1px_rgba(255,255,255,0.42),0_24px_60px_rgba(0,0,0,0.3)]"
    >
      <div
        class="grid grid-cols-2 gap-1 p-1.5 rounded-full bg-white/10 border border-white/20 mb-8"
      >
        <button
          type="button"
          class="py-2.5 rounded-full text-sm font-medium transition-all duration-300 cursor-pointer"
          :class="
            mode === 'login'
              ? 'bg-white/25 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.5)]'
              : 'text-white/70 hover:text-white'
          "
          @click="mode = 'login'; error = ''"
        >
          Connexion
        </button>
        <button
          type="button"
          class="py-2.5 rounded-full text-sm font-medium transition-all duration-300 cursor-pointer"
          :class="
            mode === 'register'
              ? 'bg-white/25 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.5)]'
              : 'text-white/70 hover:text-white'
          "
          @click="mode = 'register'; error = ''"
        >
          Inscription
        </button>
      </div>

      <div class="mb-7 text-center">
        <p class="text-xs uppercase tracking-[0.18em] text-amber-200/85 mb-2">
          Espace Membre
        </p>
        <h1 class="text-2xl sm:text-3xl font-semibold text-white">
          {{ mode === 'login' ? 'Bienvenue parmi nous' : 'Ouvrez votre galerie' }}
        </h1>
        <p class="mt-2 text-sm text-white/65">
          {{
            mode === 'login'
              ? 'Retrouvez vos œuvres, vos collections et vos coups de cœur.'
              : 'Partagez vos créations et composez vos propres salles d’exposition.'
          }}
        </p>
      </div>

      <form class="space-y-4" @submit.prevent="handleSubmit">
        <div v-if="mode === 'register'">
          <label class="block text-xs font-medium text-white/75 mb-1.5">
            Nom / Pseudo
          </label>
          <input
            v-model="name"
            type="text"
            placeholder="Ex : Camille Laurent"
            class="w-full px-4 py-3 rounded-2xl bg-white/10 border border-white/20
                   text-white placeholder:text-white/40 outline-none
                   focus:border-amber-200/60 focus:bg-white/15 transition"
          />
        </div>

        <div>
          <label class="block text-xs font-medium text-white/75 mb-1.5">
            E-mail
          </label>
          <input
            v-model="email"
            type="email"
            placeholder="vous@exemple.com"
            class="w-full px-4 py-3 rounded-2xl bg-white/10 border border-white/20
                   text-white placeholder:text-white/40 outline-none
                   focus:border-amber-200/60 focus:bg-white/15 transition"
          />
        </div>

        <div>
          <label class="block text-xs font-medium text-white/75 mb-1.5">
            Mot de passe
          </label>
          <input
            v-model="password"
            type="password"
            placeholder="••••••••"
            class="w-full px-4 py-3 rounded-2xl bg-white/10 border border-white/20
                   text-white placeholder:text-white/40 outline-none
                   focus:border-amber-200/60 focus:bg-white/15 transition"
          />
        </div>

        <p
          v-if="error"
          class="text-xs text-red-200 bg-red-500/15 border border-red-400/30 rounded-xl px-3.5 py-2.5"
        >
          {{ error }}
        </p>

        <button
          type="submit"
          class="w-full mt-2 flex items-center justify-center gap-2 py-3.5 rounded-full
                 bg-amber-200/90 text-neutral-950 font-semibold
                 hover:bg-amber-100 active:scale-[0.98] transition-all cursor-pointer"
        >
          <LogIn v-if="mode === 'login'" class="size-4.5" />
          <UserPlus v-else class="size-4.5" />
          {{ mode === 'login' ? 'Se connecter' : 'Créer mon compte' }}
        </button>
      </form>
    </div>
  </section>
</template>
