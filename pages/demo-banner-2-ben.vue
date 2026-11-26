<template>
  <div class="bg-[#EEF2F7] min-h-screen">
    <!-- Bản xem thử: trang chủ + 2 banner dọc hai bên. Không index, không có trong sitemap. -->
    <HomeHero />
    <HomeFlashSale />
    <LazyHomeBestSellers hydrate-on-visible />
    <div v-for="(s, i) in productSections" :key="s.id" :class="altBgs[i % 2]">
      <LazyHomeProductSection v-bind="s.props" hydrate-on-visible />
    </div>
    <div :class="altBgs[productSections.length % 2]"><LazyHomeBrands hydrate-on-visible /></div>
    <div class="bg-primary"><LazyHomeTrustFeatures hydrate-on-visible /></div>

    <!-- Banner trái: Flash Sale, lấy sản phẩm thật từ store, tự chuyển từng món -->
    <aside
      class="side-rail left-[calc((50%_-_640px)/2_-_75px)]"
      :class="{ 'is-placed': railPlaced }"
      :style="railStyle"
      aria-label="Ưu đãi Flash Sale"
    >
      <div class="rail-card" @mouseenter="paused = true" @mouseleave="paused = false">
        <span class="rail-tag">
          <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" /></svg>
          Flash sale
        </span>
        <span class="rail-title">Ưu đãi<br>có hạn</span>
        <span class="rail-bar" />

        <!-- All deals stacked; only the active one is visible, so a stalled transition can never hide it -->
        <div class="relative mt-3 h-[252px]">
          <NuxtLink
            v-for="(deal, i) in deals"
            :key="deal.slug"
            :to="`/products/${deal.slug}`"
            class="absolute inset-0 flex flex-col group transition-opacity duration-300"
            :class="i === dealIndex ? 'opacity-100' : 'opacity-0 pointer-events-none'"
            :aria-hidden="i !== dealIndex"
            :tabindex="i === dealIndex ? 0 : -1"
          >
            <span class="relative block aspect-square rounded-lg bg-white overflow-hidden">
              <span v-if="deal.discount" class="absolute top-1.5 left-1.5 z-10 rounded bg-primary px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                -{{ deal.discount }}%
              </span>
              <NuxtImg
                v-if="deal.image"
                :src="deal.image"
                :alt="deal.name"
                width="240"
                height="240"
                fit="inside"
                format="webp"
                loading="lazy"
                class="w-full h-full object-contain p-2 transition-transform duration-500 group-hover:scale-105"
              />
            </span>
            <span class="mt-2 text-[12px] leading-[17px] text-white/90 line-clamp-3 h-[51px]">{{ deal.name }}</span>
            <span class="mt-1 text-[15px] font-extrabold leading-tight text-[#ff4d4d]">{{ formatPrice(deal.price) }}</span>
            <span v-if="deal.originalPrice" class="text-[12px] leading-tight text-white/65 line-through">{{ formatCurrency(deal.originalPrice) }}</span>
            <span class="mt-1 text-[12px] font-bold text-amber-300">Còn {{ deal.quantity }} suất</span>
          </NuxtLink>
        </div>

        <span v-if="deals.length > 1" class="mt-2 flex justify-center gap-1" aria-hidden="true">
          <span
            v-for="(d, i) in deals"
            :key="d.slug"
            class="h-1 rounded-full transition-all duration-300"
            :class="i === dealIndex ? 'w-4 bg-primary' : 'w-1 bg-white/30'"
          />
        </span>

        <a href="#flash-sale" class="rail-btn mt-auto">Xem tất cả</a>
      </div>
    </aside>

    <!-- Banner phải: báo giá dự án. Zalo/điện thoại đã có nút nổi ở góc nên chỉ giữ 1 nút chính. -->
    <aside
      class="side-rail right-[calc((50%_-_640px)/2_-_75px)]"
      :class="{ 'is-placed': railPlaced }"
      :style="railStyle"
      aria-label="Báo giá dự án"
    >
      <div class="rail-card">
        <span class="rail-tag">Doanh nghiệp</span>
        <span class="rail-title">Báo giá<br>dự án</span>
        <span class="rail-bar" />

        <!-- Ảnh một thiết bị Switch thật trong kho, nạp ở client -->
        <span class="mt-3 block aspect-[4/3] rounded-lg bg-white overflow-hidden">
          <NuxtImg
            v-if="projectImage"
            :src="projectImage.src"
            :alt="projectImage.alt"
            width="240"
            height="180"
            fit="inside"
            format="webp"
            loading="lazy"
            class="w-full h-full object-contain p-2"
          />
        </span>

        <ul class="mt-3 space-y-1.5 text-[12px] text-white/85">
          <li v-for="item in projectScopes" :key="item" class="flex items-center gap-1.5">
            <svg class="w-3 h-3 flex-shrink-0 text-[#ff4d4d]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg>
            {{ item }}
          </li>
        </ul>

        <div class="mt-auto">
          <a :href="phoneHref" class="block text-white hover:text-[#ff4d4d] transition-colors">
            <span class="block text-[10px] uppercase tracking-widest text-white/60">Hotline</span>
            <span class="block text-[15px] font-bold leading-tight">{{ phoneDisplay }}</span>
          </a>
          <NuxtLink to="/contact" class="rail-btn mt-2.5">Nhận báo giá</NuxtLink>
        </div>
      </div>
    </aside>

    <!-- Ghi chú cho người duyệt; không có trên trang thật -->
    <div class="fixed bottom-4 left-4 z-50 max-w-xs rounded-lg bg-black/80 px-3 py-2 text-xs text-white shadow-lg">
      <b>Bản xem thử banner 2 bên.</b>
      <span v-if="viewportWidth && viewportWidth < 1660">
        Màn hình đang rộng {{ viewportWidth }}px, banner chỉ hiện từ 1660px. Bấm Ctrl và phím trừ (-) để thu nhỏ trang.
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useCategoryStore } from '~/stores/category.store'
import { useBusinessStore } from '~/stores/business.store'
import { useFlashSaleStore } from '~/stores/flashSale.store'
import { formatCurrency, formatPrice, getProductThumbnail } from '~/utils'
import { useProductCatalog } from '~/composables/useProductCatalog'
import type { FlashSaleRecordWithPricing } from '~/types'

useSeo({
  title: 'Bản xem thử banner 2 bên - Hoàng Nam Phát',
  description: 'Trang nội bộ để duyệt giao diện, không dành cho khách.',
  noIndex: true,
  noFollow: true,
})

const categoryStore = useCategoryStore()
const { businessInfo } = storeToRefs(useBusinessStore())

const phoneDisplay = computed(() => businessInfo.value?.phone?.[0] ?? '0937.813.788')
const phoneHref = computed(() => `tel:${phoneDisplay.value.replace(/\D/g, '')}`)

// Banner trái: sản phẩm Flash Sale thật (HomeFlashSale đã nạp store khi SSR).
// Cùng cách tính giá với HomeFlashSale: new_price là giá bán, unitPrice là giá gạch.
const flashSaleStore = useFlashSaleStore()
const deals = computed(() =>
  flashSaleStore.records.map((r: FlashSaleRecordWithPricing) => {
    const hasDiscount = r.new_price < r.unitPrice
    return {
      slug: r.product.product_slug,
      name: r.product.name,
      image: r.product.images[0],
      price: r.new_price,
      originalPrice: hasDiscount ? r.unitPrice : undefined,
      discount: hasDiscount ? Math.round(((r.unitPrice - r.new_price) / r.unitPrice) * 100) : undefined,
      quantity: r.quantity,
    }
  }),
)
const dealIndex = ref(0)
const paused = ref(false)

const projectScopes = ['Router · Firewall', 'Switch · WiFi', 'Camera · Đầu ghi', 'Tổng đài IP']

// Banner phải: ảnh 1 thiết bị Switch thật (danh mục "switch", không có thì danh mục đầu tiên).
const { fetchProducts } = useProductCatalog()
const projectImage = ref<{ src: string; alt: string } | null>(null)
async function loadProjectImage() {
  const cat = categoryStore.categories.find((c) => c.slug === 'switch') ?? categoryStore.categories[0]
  if (!cat || projectImage.value) return
  try {
    const [p] = await fetchProducts({ category_id: String(cat.id), 'per-page': 1 })
    if (p) projectImage.value = { src: getProductThumbnail(p), alt: p.name }
  } catch {
    // Không có ảnh thì khung trắng vẫn giữ bố cục.
  }
}

// Vị trí 2 banner: ở đầu trang thẳng hàng mép trên và cao bằng khối banner chính;
// khi cuộn thì bám ngay dưới header (header thu gọn bằng transform nên đo bằng getBoundingClientRect).
const railStyle = ref<Record<string, string>>({})
const railPlaced = ref(false)
let heroEl: HTMLElement | null = null
let headerEl: HTMLElement | null = null
let frame = 0
function placeRails() {
  frame = 0
  heroEl ??= document.querySelector<HTMLElement>('[data-hero-banners]')
  headerEl ??= document.querySelector<HTMLElement>('div.sticky.top-0')
  if (!heroEl) return
  const hero = heroEl.getBoundingClientRect()
  if (!hero.height) return
  const headerBottom = headerEl ? Math.max(0, headerEl.getBoundingClientRect().bottom) : 0
  const top = Math.max(hero.top, headerBottom + 16)
  const height = Math.min(hero.height, window.innerHeight - top - 16)
  railStyle.value = { top: `${Math.round(top)}px`, height: `${Math.round(height)}px` }
  railPlaced.value = true
}
const schedulePlace = () => { if (!frame) frame = requestAnimationFrame(placeRails) }
let heroObserver: ResizeObserver | undefined
let findTimer: ReturnType<typeof setInterval> | undefined

const viewportWidth = ref(0)
const readWidth = () => (viewportWidth.value = window.innerWidth)

let dealTimer: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  if (!categoryStore.categories.length) categoryStore.fetchCategories()
  readWidth()
  window.addEventListener('resize', readWidth)
  window.addEventListener('resize', schedulePlace)
  window.addEventListener('scroll', schedulePlace, { passive: true })
  // Header thu gọn có transition 300ms: đo lại khi nó chạy xong.
  document.addEventListener('transitionend', schedulePlace)
  // Banner chính chỉ render sau khi API banner trả về: chờ nó xuất hiện rồi theo dõi kích thước.
  let tries = 0
  findTimer = setInterval(() => {
    const el = document.querySelector<HTMLElement>('[data-hero-banners]')
    if (el || ++tries > 60) {
      clearInterval(findTimer)
      if (el) {
        heroEl = el
        heroObserver = new ResizeObserver(schedulePlace)
        heroObserver.observe(el)
        placeRails()
      }
    }
  }, 200)
  watch(() => categoryStore.categories.length, (n) => { if (n) loadProjectImage() }, { immediate: true })
  // Tự chuyển sản phẩm mỗi 3.5s; dừng khi rê chuột vào hoặc khi người dùng chọn giảm chuyển động.
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    dealTimer = setInterval(() => {
      if (!paused.value && deals.value.length > 1) dealIndex.value = (dealIndex.value + 1) % deals.value.length
    }, 3500)
  }
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', readWidth)
  window.removeEventListener('resize', schedulePlace)
  window.removeEventListener('scroll', schedulePlace)
  document.removeEventListener('transitionend', schedulePlace)
  heroObserver?.disconnect()
  clearInterval(findTimer)
  if (frame) cancelAnimationFrame(frame)
  clearInterval(dealTimer)
})

const altBgs = ['bg-[#EEF2F7]', 'bg-white']

// Giống trang chủ: mỗi danh mục một khu sản phẩm, theo thứ tự store trả về.
const productSections = computed(() =>
  categoryStore.categories.map((c) => ({
    id: String(c.id),
    props: {
      label: c.description?.trim(),
      title: c.name,
      subtitle: c.description,
      to: categoryPath(c.slug),
      autoplayDelay: 4000,
      categoryId: c.id,
    },
  })),
)
</script>

<style scoped>
/* 150px wide, centred in the gutter beside the 1280px container. A 1660px screen leaves
   ~190px per side, so below 1660px there is no room and the rails stay hidden. */
.side-rail {
  position: fixed;
  z-index: 30;
  top: max(13rem, calc(50vh - 14rem));
  width: 150px;
  height: 28rem;
  display: none;
}

@media (min-width: 1660px) {
  .side-rail {
    display: block;
    opacity: 0;
    transition: opacity 0.3s;
  }

  .side-rail.is-placed {
    opacity: 1;
  }
}

/* Same language as the hero's side banners: near-black card, red glow in a corner,
   small red pill, uppercase title, short red underline. */
.rail-card {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 0.875rem 0.75rem 0.75rem;
  overflow: hidden;
  border-radius: 0.75rem;
  border: 1px solid rgb(255 255 255 / 0.14);
  background:
    radial-gradient(120% 60% at 100% 0%, rgb(229 32 32 / 0.35), transparent 60%),
    radial-gradient(90% 40% at 0% 100%, rgb(229 32 32 / 0.18), transparent 70%),
    linear-gradient(180deg, #161e2e 0%, #0b0f17 100%);
  box-shadow: 0 18px 40px -12px rgb(15 23 42 / 0.55);
}

.rail-card::before {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  height: 2px;
  background: linear-gradient(90deg, transparent, #e52020 30%, #e52020 70%, transparent);
}

.rail-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  align-self: flex-start;
  padding: 0.125rem 0.5rem;
  border-radius: 9999px;
  background: #e52020;
  color: #fff;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.rail-title {
  margin-top: 0.5rem;
  color: #fff;
  font-size: 19px;
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: 0.02em;
  text-transform: uppercase;
}

.rail-bar {
  display: block;
  width: 1.75rem;
  height: 3px;
  margin-top: 0.5rem;
  border-radius: 9999px;
  background: #e52020;
}

.rail-btn {
  display: block;
  padding: 0.5rem 0;
  border-radius: 0.5rem;
  background: #e52020;
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  text-align: center;
  transition: background-color 0.2s;
}

.rail-btn:hover {
  background: #c41a1a;
}

</style>
