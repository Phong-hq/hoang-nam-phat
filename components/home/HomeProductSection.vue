<template>
  <section class="py-14">
    <div class="container mx-auto px-4 max-w-screen-xl 2xl:max-w-screen-2xl">
      <BaseSectionHeader :label="label" :title="title" :subtitle="subtitle" :to="to" />

      <div v-if="brands.length" class="flex gap-1.5 overflow-x-auto scrollbar-none -mt-4 mb-6">
        <button
v-for="brand in brands" :key="brand.id" class="px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors flex-shrink-0 border"
          :class="activeBrand?.id === brand.id
            ? 'bg-primary text-primary-content border-primary'
            : 'bg-white text-base-content/70 border-base-200 hover:text-primary hover:border-primary'"
          @click="activeBrand = brand">
          {{ brand.name }}
        </button>
      </div>

      <div class="relative transition-opacity duration-200" :class="{ 'opacity-50': isLoading }">
        <ClientOnly>
          <Swiper :key="activeBrand?.id" :modules="swiperModules" :breakpoints="breakpoints" :autoplay="autoplayConfig" :loop="activeProducts.length > 1" @swiper="onSwiper">
            <SwiperSlide v-for="p in activeProducts" :key="p.id" class="!h-auto pb-1">
              <HomeProductCard :product="p" />
            </SwiperSlide>
          </Swiper>

          <button
aria-label="Trước" class="absolute -left-4 top-1/2 -translate-y-6 z-10 w-9 h-9 bg-white rounded-full shadow-md border border-base-200 items-center justify-center text-base-content/60 hover:text-primary hover:border-primary transition-colors hidden md:flex"
            @click="swiper?.slidePrev()">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
aria-label="Tiếp" class="absolute -right-4 top-1/2 -translate-y-6 z-10 w-9 h-9 bg-white rounded-full shadow-md border border-base-200 items-center justify-center text-base-content/60 hover:text-primary hover:border-primary transition-colors hidden md:flex"
            @click="swiper?.slideNext()">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>

          <!-- Same slide width / gap as the Swiper breakpoints below (sm/lg/xl/2xl = 640/1024/1280/1536),
               so cards keep their size when Swiper takes over -- no layout jump on hydration. -->
          <template #fallback>
            <div class="flex gap-3 sm:gap-4 overflow-hidden">
              <div v-for="p in activeProducts" :key="p.id" class="flex-shrink-0 pb-1 w-full sm:w-[calc((100%_-_32px)/3)] lg:w-[calc((100%_-_48px)/4)] xl:w-[calc((100%_-_64px)/5)]" :class="{ '2xl:w-[calc((100%_-_80px)/6)]': sixPerView }">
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
import { computed, ref, watch } from 'vue'
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Autoplay } from 'swiper/modules'
import type { Swiper as SwiperType } from 'swiper'
import type { CategoryBrand, HomeProduct, ProductCatalogItem } from '~/types'
import { useProductCatalog } from '~/composables/useProductCatalog'
import { useCategoryStore } from '~/stores/category.store'
import { getProductThumbnail } from '~/utils'

const props = defineProps<{
  label: string
  title: string
  subtitle?: string
  to: string
  categoryId: number
  autoplayDelay?: number
}>()

const { fetchProducts } = useProductCatalog()
const categoryStore = useCategoryStore()

// Brand tabs come from the category itself, not from the CMS session record --
// the category endpoint already carries the brands attached to that category,
// so the tabs can never drift from the catalog.
const brands = computed<CategoryBrand[]>(
  () => {
    // console.log(categoryStore.categories);
    
    return categoryStore.categories.find((c) => c.id === props.categoryId)?.brands ?? []}
)
const activeBrand = ref<CategoryBrand | null>(null)
watch(brands, (newBrands) => {
  if (!newBrands.some((b) => b.id === activeBrand.value?.id)) activeBrand.value = newBrands[0] ?? null
}, { immediate: true })

// Fetched during server-side rendering so the section's products (names, links,
// prices) are already in the HTML crawlers read. Categories -- and so
// `activeBrand` -- are loaded in app.vue before any page renders; switching the
// brand tab refetches on the client.
//
// Performance: each section used to render the API's default page (up to 20
// cards) -- across all sections that was ~170 product cards / 3,800 DOM nodes on
// the homepage, the main cause of the 1.8s Total Blocking Time on mobile. A
// carousel only shows 1-5 at a time and links to the full category, so 10 is
// plenty. `transform` keeps only the fields a card needs, so the full ERP product
// objects are not serialized into the page payload (__NUXT_DATA__).
const HOME_SECTION_LIMIT = 10
const { data: activeProducts, status } = await useAsyncData(
  `home-section-${props.categoryId}`,
  () =>
    fetchProducts({
      category_id: String(props.categoryId),
      ...(activeBrand.value ? { brand_id: String(activeBrand.value.id) } : {}),
      'per-page': HOME_SECTION_LIMIT,
    }),
  {
    watch: [activeBrand],
    transform: (items: ProductCatalogItem[]) => items.slice(0, HOME_SECTION_LIMIT).map(toHomeProduct),
    default: () => [] as HomeProduct[],
  },
)
const isLoading = computed(() => status.value === 'pending')

function toHomeProduct(item: ProductCatalogItem): HomeProduct {
  const hasDiscount = item.compare_price != null && item.compare_price > item.unit_price
  return {
    id: item.id,
    variantId: item.variants?.id ?? item.id,
    slug: item.slug,
    name: item.name,
    brand: item.brand?.name ?? '',
    price: item.unit_price,
    originalPrice: hasDiscount ? item.compare_price! : undefined,
    discount: hasDiscount ? Math.round(((item.compare_price! - item.unit_price) / item.compare_price!) * 100) : undefined,
    rating: 0,
    ratingCount: 0,
    image: getProductThumbnail(item),
  }
}

const swiper = ref<SwiperType | null>(null)
const onSwiper = (s: SwiperType) => { swiper.value = s }
const swiperModules = [Autoplay]
// 2xl shows 6 cards only when there are enough of them, otherwise it keeps 5.
const sixPerView = computed(() => activeProducts.value.length >= 6)
const breakpoints = computed(() => ({
  320: { slidesPerView: 1, spaceBetween: 12 },
  640: { slidesPerView: 3, spaceBetween: 16 },
  1024: { slidesPerView: 4, spaceBetween: 16 },
  1280: { slidesPerView: 5, spaceBetween: 16 },
  1536: { slidesPerView: sixPerView.value ? 6 : 5, spaceBetween: 16 },
}))
const autoplayConfig = computed(() => ({
  delay: props.autoplayDelay ?? 4000,
  disableOnInteraction: false,
  pauseOnMouseEnter: true,
}))
</script>
