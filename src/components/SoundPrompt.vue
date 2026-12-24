<script setup lang="ts">
import { Volume2, VolumeX, X } from 'lucide-vue-next'
import { useClassicalAudio } from '../composables/useClassicalAudio'

const {
  isEnabled,
  isPromptDismissed,
  currentScore,
  enableSound,
  disableSound,
  dismissPrompt,
} = useClassicalAudio()
</script>

<template>
  <!-- Invite chaleureuse à activer le mode son classique -->
  <Transition name="sound-pop">
    <div
      v-if="!isEnabled && !isPromptDismissed"
      class="fixed bottom-5 right-5 z-50 max-w-[min(92vw,340px)] p-4 rounded-3xl
             bg-neutral-950/65 backdrop-blur-2xl backdrop-saturate-[180%]
             border border-amber-200/25
             shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_18px_45px_rgba(0,0,0,0.38)]"
      role="dialog"
      aria-label="Activer le mode sonore classique"
    >
      <div class="flex items-start gap-3">
        <div
          class="grid place-items-center size-10 rounded-2xl bg-amber-300/15 border border-amber-200/30 shrink-0"
        >
          <Volume2 class="size-5 text-amber-200" />
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-sm font-semibold text-white">
            Ambiance sonore classique
          </p>
          <p class="mt-0.5 text-xs text-white/70 leading-relaxed">
            Activez le mode son pour accompagner chaque œuvre d’une mélodie adaptée à son thème.
          </p>
          <div class="mt-3 flex items-center gap-2">
            <button
              type="button"
              class="px-4 py-1.5 rounded-full text-xs font-semibold
                     bg-amber-200/90 text-neutral-950 hover:bg-amber-100 transition cursor-pointer"
              @click="enableSound()"
            >
              Activer le son
            </button>
            <button
              type="button"
              class="px-3 py-1.5 rounded-full text-xs text-white/70 hover:text-white hover:bg-white/10 transition cursor-pointer"
              @click="dismissPrompt"
            >
              Plus tard
            </button>
          </div>
        </div>
        <button
          type="button"
          aria-label="Fermer"
          class="text-white/50 hover:text-white transition cursor-pointer"
          @click="dismissPrompt"
        >
          <X class="size-4" />
        </button>
      </div>
    </div>
  </Transition>

  <!-- Mini-contrôle permanent discret une fois fermé ou activé -->
  <Transition name="sound-pop">
    <button
      v-if="isEnabled || isPromptDismissed"
      type="button"
      class="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-3.5 py-2.5 rounded-full
             bg-neutral-950/55 backdrop-blur-2xl backdrop-saturate-[180%]
             border transition-all duration-300 cursor-pointer
             shadow-[inset_0_1px_1px_rgba(255,255,255,0.35),0_12px_30px_rgba(0,0,0,0.28)]"
      :class="
        isEnabled
          ? 'border-amber-200/40 text-amber-100'
          : 'border-white/20 text-white/75 hover:text-white hover:bg-white/15'
      "
      :aria-pressed="isEnabled"
      :aria-label="isEnabled ? 'Couper le mode son' : 'Activer le mode son'"
      @click="isEnabled ? disableSound() : enableSound()"
    >
      <Volume2 v-if="isEnabled" class="size-4 text-amber-200 shrink-0" />
      <VolumeX v-else class="size-4 shrink-0" />
      <span v-if="isEnabled" class="text-xs font-medium max-w-[140px] truncate">
        {{ currentScore.label }}
      </span>
      <span v-else class="text-xs font-medium hidden sm:inline">Son</span>
      <span
        v-if="isEnabled"
        class="flex items-end gap-[2px] h-3"
        aria-hidden="true"
      >
        <span class="w-[2px] rounded-full bg-amber-200 eq-bar-1" />
        <span class="w-[2px] rounded-full bg-amber-200 eq-bar-2" />
        <span class="w-[2px] rounded-full bg-amber-200 eq-bar-3" />
      </span>
    </button>
  </Transition>
</template>

<style scoped>
.sound-pop-enter-active,
.sound-pop-leave-active {
  transition: all 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}
.sound-pop-enter-from,
.sound-pop-leave-to {
  opacity: 0;
  transform: translateY(12px) scale(0.95);
}

.eq-bar-1 {
  animation: eq 0.9s ease-in-out infinite;
}
.eq-bar-2 {
  animation: eq 0.7s ease-in-out infinite 0.15s;
}
.eq-bar-3 {
  animation: eq 1.1s ease-in-out infinite 0.3s;
}

@keyframes eq {
  0%, 100% { height: 4px; }
  50% { height: 12px; }
}
</style>
