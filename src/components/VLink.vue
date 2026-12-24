<script setup lang="ts">
import { computed, type Component } from 'vue'
import { useLink, type RouteLocationRaw } from 'vue-router'

defineOptions({ inheritAttrs: false })

type ClassValue =
  | string
  | Record<string, boolean>
  | Array<string | Record<string, boolean>>

const props = withDefaults(
  defineProps<{
    to: RouteLocationRaw
    label?: string
    icon?: Component
    asListItem?: boolean
    className?: ClassValue
    exact?: boolean
  }>(),
  {
    asListItem: true,
    exact: false,
  }
)

const { href, navigate, isActive, isExactActive } = useLink(props)

const isCurrent = computed(() =>
  props.exact ? isExactActive.value : isActive.value
)

const baseClasses =
  'flex items-center justify-center gap-2.5 rounded-full border text-base font-medium transition-all duration-300 ease-out active:scale-95 select-none whitespace-nowrap'

const stateClasses = computed(() =>
  isCurrent.value
    ? 'text-white bg-white/25 border-white/35 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_6px_18px_rgba(0,0,0,0.14)]'
    : 'text-white/75 border-transparent hover:text-white hover:bg-white/15 hover:border-white/20'
)
</script>

<template>
  <!-- Avec <li> -->
  <li v-if="asListItem" class="flex-1">
    <a
      v-bind="$attrs"
      :href="href"
      :aria-current="isCurrent ? 'page' : undefined"
      :class="[baseClasses, stateClasses, 'w-full px-6 py-3', className]"
      @click="navigate"
    >
      <component :is="icon" v-if="icon" class="size-4.5 shrink-0" aria-hidden="true" />
      <slot>{{ label }}</slot>
    </a>
  </li>

  <!-- Sans <li> (utile pour la barre du bas ou des boutons isolés) -->
  <a
    v-else
    v-bind="$attrs"
    :href="href"
    :aria-current="isCurrent ? 'page' : undefined"
    :class="[baseClasses, stateClasses, 'px-4 py-2.5 text-sm', className]"
    @click="navigate"
  >
    <component :is="icon" v-if="icon" class="size-4 shrink-0" aria-hidden="true" />
    <slot>{{ label }}</slot>
  </a>
</template>
