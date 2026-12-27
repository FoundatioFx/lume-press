<script setup lang="ts">
import { useData } from "vitepress";
import DefaultTheme from "vitepress/theme";
import HomeSections from "./HomeSections.vue";

const { frontmatter } = useData();
</script>

<template>
  <DefaultTheme.Layout>
    <template #home-features-after>
      <HomeSections :sections="frontmatter.homeSections ?? []" />
    </template>
  </DefaultTheme.Layout>
</template>
