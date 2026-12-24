<script setup lang="ts">
import { Compass, Layers, Volume2 } from 'lucide-vue-next'
</script>

<template>
  <div class="w-full max-w-4xl mx-auto px-6 py-8 space-y-12">
    <header class="text-center space-y-4">
      <p class="text-xs uppercase tracking-[0.22em] text-amber-200/85">
        À propos du musée
      </p>
      <h1 class="text-4xl sm:text-5xl font-semibold text-white leading-tight">
        Un lieu chaleureux pour vivre l’art sans hâte.
      </h1>
      <p class="text-base sm:text-lg text-white/75 max-w-2xl mx-auto leading-relaxed">
        Conçu comme une promenade lumineuse de salle en salle, ce musée
        numérique rassemble des chefs-d’œuvre, des collections libres et une
        ambiance musicale pensée pour accompagner chaque émotion.
      </p>
    </header>

    <section class="grid sm:grid-cols-3 gap-5">
      <div
        class="p-6 rounded-3xl bg-white/10 backdrop-blur-2xl border border-white/20 space-y-3"
      >
        <Compass class="size-6 text-amber-200" />
        <h2 class="text-lg font-semibold text-white">Exploration fluide</h2>
        <p class="text-sm text-white/70 leading-relaxed">
          Parcourez les œuvres au clavier ou au glisser dans un carrousel
          quasi-3D pensé pour la contemplation.
        </p>
      </div>

      <div
        class="p-6 rounded-3xl bg-white/10 backdrop-blur-2xl border border-white/20 space-y-3"
      >
        <Layers class="size-6 text-amber-200" />
        <h2 class="text-lg font-semibold text-white">Collections vivantes</h2>
        <p class="text-sm text-white/70 leading-relaxed">
          Composez vos propres salles thématiques, enregistrez celles qui vous
          touchent et partagez-les autour de vous.
        </p>
      </div>

      <div
        class="p-6 rounded-3xl bg-white/10 backdrop-blur-2xl border border-white/20 space-y-3"
      >
        <Volume2 class="size-6 text-amber-200" />
        <h2 class="text-lg font-semibold text-white">Écoute classique</h2>
        <p class="text-sm text-white/70 leading-relaxed">
          Activez le mode sonore pour entendre une mélodie classique générée
          selon le courant de chaque tableau.
        </p>
      </div>
    </section>

    <div class="text-center">
      <RouterLink
        to="/explore"
        class="inline-block px-7 py-3.5 rounded-full text-sm font-semibold
               bg-amber-200/95 text-neutral-950 hover:bg-amber-100 transition"
      >
        Entrer dans la galerie
      </RouterLink>
    </div>
  </div>
</template>