<template>
  <div v-if="props.childOfList === true">
    <li class="list-none flex">
      <a :href="props?.href || '/'" class="" :class="[...props.className]"></a>
    </li>
  </div>
  <div v-else>
    <a :href="props?.href || '/'" class="" :class="[...props.className]"></a>
  </div>
</template>

<script setup>
const props = defineProps({
  childOfList: {
    type: boolean,
    default: false,
  },
  className: {
    type: [],
  },
  href: {
    type: string,
  },
});
</script>
