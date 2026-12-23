<template>
  <section class="py-12 border-y border-base-200">
    <div class="container mx-auto px-4 max-w-screen-xl">
      <div class="flex items-center justify-between mb-6">
        <div class="flex items-center gap-2.5">
          <span class="w-1 h-6 bg-primary rounded-full block flex-shrink-0" />
          <h2 class="text-base font-bold text-[#0F172A]">Thương Hiệu Thiết Bị Mạng Nổi Bật</h2>
        </div>
      </div>
      <ClientOnly>
        <Swiper
          v-if="brands.length"
          :modules="swiperModules"
          :slides-per-view="'auto'"
          :space-between="16"
          :autoplay="autoplay"
          :speed="4000"
          :loop="loopBrands.length > MAX_VISIBLE_BRANDS"
          :free-mode="{ enabled: true, momentum: false }"
          :grab-cursor="false"
          :allow-touch-move="false"
          class="brands-swiper"
        >
          <SwiperSlide v-for="brand in loopBrands" :key="brand.loopKey" style="width: 140px;">
            <component
              :is="brand.to ? NuxtLink : 'div'"
              :to="brand.to"
              :title="brand.to ? `${brand.name} chính hãng` : undefined"
              class="w-full h-full flex flex-col items-center justify-center my-auto gap-2 rounded-xl border border-base-200 bg-white"
              :class="brand.to && 'hover:border-primary/30 hover:shadow-md transition-all'"
            >
              <div class="w-full h-[74px] flex items-center justify-center">
                <img
                  v-if="brand.icon?.length"
                  :src="brand.icon[0]"
                  :alt="brand.name"
                  class="w-auto h-auto max-w-full max-h-full object-contain"
                  loading="lazy"
                >
                <span
                  v-else
                  class="text-sm font-extrabold text-base-content/70 tracking-wide"
                >
                  {{ brand.name }}
                </span>
              </div>
            </component>
          </SwiperSlide>
        </Swiper>

        <!-- Same box as the Swiper slide above (140px wide, 74px logo area, 16px gap),
             so the strip keeps its height when Swiper takes over. -->
        <template #fallback>
          <div class="flex gap-4 overflow-hidden">
            <component
              :is="brand.to ? NuxtLink : 'div'"
              v-for="brand in brands"
              :key="brand.id"
              :to="brand.to"
              :title="brand.to ? `${brand.name} chính hãng` : undefined"
              class="flex-shrink-0 w-[140px] flex flex-col items-center justify-center gap-2 rounded-xl border border-base-200 bg-white"
            >
              <div class="w-full h-[74px] flex items-center justify-center">
                <img
                  v-if="brand.icon?.length"
                  :src="brand.icon[0]"
                  :alt="brand.name"
                  class="w-auto h-auto max-w-full max-h-full object-contain"
                  loading="lazy"
                >
                <span v-else class="text-sm font-extrabold text-base-content/70 tracking-wide">{{ brand.name }}</span>
              </div>
            </component>
          </div>
        </template>
      </ClientOnly>
    </div>
  </section>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Autoplay, FreeMode } from 'swiper/modules'
import { useBrandStore } from '~/stores/brand.store'
import { useCategoryStore } from '~/stores/category.store'
import { brandPath } from '~/utils'

const swiperModules = [Autoplay, FreeMode]
const autoplay = { delay: 0, disableOnInteraction: false }

const brandStore = useBrandStore()
const { brands: allBrands } = storeToRefs(brandStore)

const NuxtLink = resolveComponent('NuxtLink')
const categoryStore = useCategoryStore()

// API thương hiệu không trả slug; slug chỉ có trong cây danh mục (giống /brand và
// /brand/<slug>). Tra slug theo id để mỗi logo link về trang hãng. Hãng không có
// trong cây danh mục thì không có trang, giữ logo không link.
const slugById = computed(() => {
  const map = new Map<number, string>()
  for (const category of categoryStore.categories) {
    for (const b of category.brands ?? []) if (b.slug) map.set(b.id, b.slug)
    for (const child of category.children ?? []) {
      for (const b of child.brands ?? []) if (b.slug) map.set(b.id, b.slug)
    }
  }
  return map
})

// Home strip only shows brands the CMS marked to appear on the homepage --
// the full list still backs the /products filter sidebar elsewhere.
const brands = computed(() =>
  allBrands.value
    .filter((brand) => brand.show_on_home === 1)
    .map((brand) => {
      const slug = slugById.value.get(brand.id)
      return { ...brand, to: slug ? brandPath(slug) : undefined }
    }),
)

// slidesPerView 'auto': 140px slide + 16px gap in a max 1248px container shows ~8 logos.
// Swiper loop needs more slides than are visible, otherwise it warns and the marquee
// stops -- so repeat the list until there's a full extra screen of logos.
const MAX_VISIBLE_BRANDS = 8
const loopBrands = computed(() => {
  const list = brands.value
  if (!list.length) return []
  const minSlides = MAX_VISIBLE_BRANDS * 2
  const repeated = []
  for (let i = 0; i < Math.max(list.length, minSlides); i++) {
    const brand = list[i % list.length]!
    repeated.push({ ...brand, loopKey: `${brand.id}-${i}` })
  }
  return repeated
})
</script>

<style>
.brands-swiper .swiper-wrapper {
  transition-timing-function: linear !important;
}
</style>
