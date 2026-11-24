<template>
  <section v-if="bestSellingRecords?.length" class="py-14 bg-white">
    <div class="container mx-auto px-4 max-w-screen-xl 2xl:max-w-screen-2xl">
      <BaseSectionHeader label="Được mua nhiều nhất" title="Sản phẩm bán chạy" to="" />

      <!-- Swiper -->
      <div class="relative">
        <ClientOnly>
          <Swiper
            :modules="swiperModules"
            :breakpoints="breakpoints"
            :autoplay="autoplay"
            :loop="products.length > MAX_SLIDES_PER_VIEW"
            @swiper="onSwiper"
          >
            <SwiperSlide v-for="product in products" :key="product.id" class="pb-1">
              <HomeProductCard :product="product" />
            </SwiperSlide>
          </Swiper>

          <!-- Prev -->
          <button
            aria-label="Trước"
            class="absolute -left-4 top-1/2 -translate-y-6 z-10 w-9 h-9 bg-white rounded-full shadow-md border border-base-200 items-center justify-center text-base-content/60 hover:text-primary hover:border-primary transition-colors hidden md:flex"
            @click="swiper?.slidePrev()"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <!-- Next -->
          <button
            aria-label="Tiếp"
            class="absolute -right-4 top-1/2 -translate-y-6 z-10 w-9 h-9 bg-white rounded-full shadow-md border border-base-200 items-center justify-center text-base-content/60 hover:text-primary hover:border-primary transition-colors hidden md:flex"
            @click="swiper?.slideNext()"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>

          <!-- Same slide width / gap as the Swiper breakpoints below (sm/lg/xl/2xl = 640/1024/1280/1536),
               so cards keep their size when Swiper takes over -- no layout jump on hydration. -->
          <template #fallback>
            <div class="flex gap-3 sm:gap-4 overflow-hidden">
              <div v-for="p in products" :key="p.id" class="flex-shrink-0 pb-1 w-full sm:w-[calc((100%_-_32px)/3)] lg:w-[calc((100%_-_48px)/4)] xl:w-[calc((100%_-_64px)/5)]" :class="{ '2xl:w-[calc((100%_-_80px)/6)]': sixPerView }">
                <HomeProductCard :product="p" />
              </div>
            </div>
          </template>
        </ClientOnly>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Autoplay } from 'swiper/modules'
import type { Swiper as SwiperType } from 'swiper'
import { storeToRefs } from 'pinia'
import type { BestSellingRecordWithPricing, HomeProduct } from '~/types'
import { useBestSellingStore } from '~/stores/bestSelling.store'
import { PRODUCT_IMAGE_PLACEHOLDER } from '~/constants'

const swiper = ref<SwiperType | null>(null)
const onSwiper = (s: SwiperType) => { swiper.value = s }

const swiperModules = [Autoplay]
// Swiper loop needs more slides than the widest breakpoint shows (2xl = 6).
const MAX_SLIDES_PER_VIEW = 6
// 2xl shows 6 cards only when there are enough of them, otherwise it keeps 5.
const sixPerView = computed(() => products.value.length >= 6)
const breakpoints = computed(() => ({
  320: { slidesPerView: 1, spaceBetween: 12 },
  640: { slidesPerView: 3, spaceBetween: 16 },
  1024: { slidesPerView: 4, spaceBetween: 16 },
  1280: { slidesPerView: 5, spaceBetween: 16 },
  1536: { slidesPerView: sixPerView.value ? 6 : 5, spaceBetween: 16 },
}))
const autoplay = { delay: 3500, disableOnInteraction: false, pauseOnMouseEnter: true }

function toHomeProduct(record: BestSellingRecordWithPricing): HomeProduct {
  const { product, brand } = record
  const { unit_price: unitPrice, compare_price: comparePrice } = product
  const hasDiscount = comparePrice != null && comparePrice > unitPrice
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    brand,
    price: unitPrice,
    originalPrice: hasDiscount ? comparePrice : undefined,
    discount: hasDiscount ? Math.round(((comparePrice - unitPrice) / comparePrice) * 100) : undefined,
    rating: 0,
    ratingCount: 0,
    image: product.images[0] ?? PRODUCT_IMAGE_PLACEHOLDER,
  }
}

const bestSellingStore = useBestSellingStore()
const { records: bestSellingRecords } = storeToRefs(bestSellingStore)
const products = computed(() => bestSellingRecords.value.map(toHomeProduct))

// Fetched during server-side rendering so the best sellers are in the HTML
// crawlers read; the store keeps the result for the rest of the visit.
await callOnce('home-best-sellers', () => bestSellingStore.fetchBestSellingProducts())
</script>
