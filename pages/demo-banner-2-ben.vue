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

    <!-- Banner trái: Flash Sale -->
    <aside class="side-rail left-[calc((50%_-_768px)/2_-_75px)]" aria-label="Ưu đãi Flash Sale">
      <a href="#flash-sale" class="rail-card bg-gradient-to-b from-[#e52020] via-[#b31212] to-[#5c0000]">
        <svg class="w-14 h-14 text-yellow-300 drop-shadow" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" />
        </svg>
        <span class="mt-3 text-3xl font-black leading-none tracking-tight text-yellow-300 drop-shadow">FLASH<br>SALE</span>
        <span class="mt-4 text-sm text-white/90 leading-snug">Ưu đãi có hạn<br>Số lượng giới hạn mỗi ngày</span>
        <span class="mt-auto w-full rounded-lg bg-yellow-300 py-2 text-sm font-bold text-[#8b0000]">Xem ưu đãi</span>
      </a>
    </aside>

    <!-- Banner phải: báo giá dự án -->
    <aside class="side-rail right-[calc((50%_-_768px)/2_-_75px)]" aria-label="Báo giá dự án">
      <div class="rail-card bg-gradient-to-b from-[#1E3A5F] via-[#0F172A] to-[#0F172A] border border-white/10">
        <span class="text-xs font-bold tracking-widest text-red-400">DOANH NGHIỆP</span>
        <span class="mt-2 text-2xl font-black leading-tight text-white">BÁO GIÁ<br>DỰ ÁN</span>
        <span class="mt-3 text-sm text-white/75 leading-snug">Router · Switch<br>WiFi · Camera<br>Tổng đài IP</span>
        <a :href="phoneHref" class="mt-5 block text-white hover:text-yellow-300">
          <span class="block text-xs text-white/60">Hotline</span>
          <span class="block text-lg font-bold">{{ phoneDisplay }}</span>
        </a>
        <a
          :href="zaloHref"
          target="_blank"
          rel="noopener noreferrer"
          class="mt-auto w-full rounded-lg bg-blue-600 py-2 text-sm font-bold text-white hover:bg-blue-700"
        >Chat Zalo</a>
        <NuxtLink to="/contact" class="mt-2 w-full rounded-lg border border-white/30 py-2 text-sm font-semibold text-white hover:bg-white/10">
          Gửi yêu cầu
        </NuxtLink>
      </div>
    </aside>

    <!-- Ghi chú cho người duyệt; không có trên trang thật -->
    <div class="fixed bottom-4 left-4 z-50 max-w-xs rounded-lg bg-black/80 px-3 py-2 text-xs text-white shadow-lg">
      <b>Bản xem thử banner 2 bên.</b>
      <span v-if="viewportWidth && viewportWidth < 1900">
        Màn hình đang rộng {{ viewportWidth }}px, banner chỉ hiện từ 1900px. Bấm Ctrl và phím trừ (-) để thu nhỏ trang.
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useCategoryStore } from '~/stores/category.store'
import { useBusinessStore } from '~/stores/business.store'
import { useSocialStore } from '~/stores/social.store'

useSeo({
  title: 'Bản xem thử banner 2 bên - Hoàng Nam Phát',
  description: 'Trang nội bộ để duyệt giao diện, không dành cho khách.',
  noIndex: true,
  noFollow: true,
})

const categoryStore = useCategoryStore()
const { businessInfo } = storeToRefs(useBusinessStore())
const { socialLinks } = storeToRefs(useSocialStore())

const phoneDisplay = computed(() => businessInfo.value?.phone?.[0] ?? '0937.813.788')
const phoneHref = computed(() => `tel:${phoneDisplay.value.replace(/\D/g, '')}`)
const zaloHref = computed(() => socialLinks.value?.zalo ?? '#')

const viewportWidth = ref(0)
const readWidth = () => (viewportWidth.value = window.innerWidth)

onMounted(() => {
  if (!categoryStore.categories.length) categoryStore.fetchCategories()
  readWidth()
  window.addEventListener('resize', readWidth)
})
onBeforeUnmount(() => window.removeEventListener('resize', readWidth))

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
/* 150px wide, centred in the gutter beside the 1536px container. A 1920px screen leaves
   ~190px per side, so below 1900px there is no room and the rails stay hidden. */
.side-rail {
  position: fixed;
  z-index: 30;
  top: max(13rem, calc(50vh - 14rem));
  width: 150px;
  height: 28rem;
  display: none;
}

@media (min-width: 1900px) {
  .side-rail {
    display: block;
  }
}

.rail-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 100%;
  padding: 1.25rem 0.75rem;
  border-radius: 0.75rem;
  text-align: center;
  box-shadow: 0 10px 25px rgb(0 0 0 / 0.25);
  transition: transform 0.2s;
}

.rail-card:hover {
  transform: translateY(-2px);
}
</style>
