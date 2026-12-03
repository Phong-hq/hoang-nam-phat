<script setup lang="ts">
const categoryStore = useCategoryStore()
const brandStore = useBrandStore()
const businessStore = useBusinessStore()
const socialStore = useSocialStore()
const bannerStore = useBannerStore()
const flashSaleStore = useFlashSaleStore()

useBusinessSeo()

// Shared site data is fetched during server-side rendering so the HTML sent to
// the browser (and to Google / Facebook / Zalo crawlers) already holds the real
// page -- menu, banner, headings, products -- instead of an empty loading
// screen. callOnce runs it on the server only; Pinia hands the state over to
// the client, so the browser does not fetch it again. Each store action catches
// its own errors, so one failing API never blocks the page from rendering.
await callOnce('app-init', () =>
  Promise.all([
    categoryStore.fetchCategories(),
    businessStore.fetchBusinessInfo(),
    bannerStore.fetchBanner(),
    brandStore.fetchBrands(),
    socialStore.fetchSocialLinks(),
    // Flash sale prices override catalog prices in every product section, so
    // the list must be ready before any page renders a price.
    flashSaleStore.fetchFlashSaleProducts(),
  ]),
)

// Cached pages may carry a stale flash sale list -- refresh it in the browser
// so a product just put on flash sale shows its tag and price on every page.
onMounted(() => flashSaleStore.fetchFlashSaleProducts())

// No splash overlay: a full-screen cover that only lifts after hydration made
// the real page invisible until all JS had run, pushing LCP past 10s on mobile.

// The hero banner (the LCP element) is preloaded by its own <NuxtImg preload> in
// HomeHero.vue -- resized webp, home page only.
</script>

<template>
  <div>
    <div id="fb-root" />
    <NuxtLoadingIndicator color="#e52020" />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
