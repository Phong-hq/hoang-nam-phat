<template>
  <div class="bg-[#EEF2F7] min-h-screen">
    <!-- Page banner -->
    <div class="bg-white border-b border-gray-200 py-8">
      <div class="container mx-auto px-4">
        <nav class="text-sm text-gray-400 mb-3 flex items-center gap-1.5">
          <NuxtLink to="/" class="hover:text-primary transition-colors">Trang chủ</NuxtLink>
          <span>/</span>
          <span class="text-gray-600">Thương hiệu</span>
        </nav>
        <h1 class="heading-1 mb-2">Thương hiệu</h1>
        <p class="heading-2 max-w-2xl">
          Các thương hiệu thiết bị mạng, camera và thiết bị công nghệ chính hãng đang được phân phối tại Hoàng Nam Phát.
        </p>
      </div>
    </div>

    <div class="container mx-auto px-4 py-8">
      <div
        v-if="brands.length === 0"
        class="bg-white rounded-2xl border border-gray-200 shadow py-16 text-center text-gray-400"
      >
        <p class="font-medium">Chưa có thương hiệu nào</p>
      </div>

      <ul v-else class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <li v-for="brand in brands" :key="brand.slug">
          <NuxtLink
            :to="brandPath(brand.slug)"
            class="group h-full flex flex-col items-center justify-center rounded-xl border border-base-200 bg-white p-4 hover:shadow-lg hover:border-primary/20 transition-all duration-300"
          >
            <div class="w-full h-[74px] flex items-center justify-center">
              <div
                v-if="brand.logoFit"
                class="relative overflow-hidden max-w-full"
                :style="brand.logoFit.box"
              >
                <img
                  :src="brand.logo"
                  :alt="brand.name"
                  class="absolute h-auto max-w-none"
                  :style="brand.logoFit.img"
                  loading="lazy"
                >
              </div>
              <img
                v-else-if="brand.logo"
                :src="brand.logo"
                :alt="brand.name"
                class="w-auto h-auto max-w-full max-h-full object-contain"
                loading="lazy"
              >
              <span
                v-else
                class="text-sm font-extrabold text-base-content/70 tracking-wide text-center group-hover:text-primary transition-colors"
              >{{ brand.name }}</span>
            </div>
          </NuxtLink>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useBrandStore } from '~/stores/brand.store'
import { useCategoryStore } from '~/stores/category.store'
import { brandPath } from '~/utils'
import type { CategoryBrand } from '~/types'

useSeo({
  title: 'Thương hiệu',
  description:
    'Danh sách thương hiệu thiết bị mạng, camera và thiết bị công nghệ chính hãng được Hoàng Nam Phát phân phối.',
})

useBreadcrumb([
  { name: 'Trang chủ', path: '/' },
  { name: 'Thương hiệu', path: '/brand' },
])

// File logo trên CMS có viền trắng dày mỏng khác nhau nên hiển thị to nhỏ không đều.
// Vùng logo thật trong từng file: [rộng file, x, y, rộng logo, cao logo] (px).
// Khóa là tên file: logo mới upload có tên mới, chưa có ở đây thì hiện nguyên ảnh.
const LOGO_BOUNDS: Record<string, [number, number, number, number, number]> = {
  '9t30vJyh_otJfXhsKwDs7trUh1lFST0g.png': [194, 25, 37, 142, 81], // Aruba
  'COW0c4gAYvcspF0f7cunih-mGcP8YSFf.png': [1831, 0, 70, 1831, 447], // BDCOM
  'eOcLvVlmDA42ssnl0tr5DGgk0Mkqig6B.png': [200, 30, 32, 138, 82], // Cisco
  'kxpp7TgC4CK9AwUnrK4J4IJIvI-TxM2_.jpg': [500, 0, 203, 500, 94], // Cyber Power
  '1LESRHkdnOKtybt59c5j08bO9bnE7TXM.png': [248, 37, 46, 158, 57], // Dahua
  'BmczJXvXl_TdfT6G4mwWmE6NI17HDREm.png': [2568, 0, 0, 2568, 707], // Ezviz
  'Wg0HAZ21UaT1mmUy_ZC2r9JcXNqlrMkN.png': [249, 16, 59, 217, 49], // Grandstream
  'dog6CNW1qvjVmpYffV9dzTC6nQnzKqnW.png': [197, 27, 51, 139, 44], // H3C
  'Fo-CbQSXexwBmTbuQpYHUr3wOQPjU3ur.png': [211, 17, 62, 167, 29], // Hikvision
  'p8QoCD212rdzO6MvN1TO0QOR6uexF9a6.jpg': [570, 88, 236, 393, 100], // Imou
  'hjg7PCUjddXAQZ0uYCvU0GRWEKU9M8hH.jpg': [1000, 59, 457, 899, 87], // Mercusys
  '-khyPLaz5P6UjDgxq9Yuu81sHHwkLcsq.png': [202, 18, 53, 171, 56], // MikroTik
  'u8gzq5yWEorD7wnOc6JAwwpBbU0bZmXG.png': [207, 20, 48, 155, 53], // Ruijie-Reyee
  'KV09sDbhqTZrziPmWE_CA6fhyHhT0aey.jpg': [1000, 101, 442, 797, 116], // Santak
  'hEgLgu0ix4yADhC462zKr_WZEU6aIkFl.png': [3380, 505, 500, 2376, 1967], // Seagate
  'WFr9bAYNyZ01n_GAgtDG2LU2wqINNQ5D.png': [1356, 21, 195, 1312, 257], // Teltonika
  'vFo0Vese7Mru-ZaPgTbQDMj9hUJ3D-zX.jpg': [3400, 100, 275, 3182, 485], // Toshiba
  'xDC3FL1PO6TXicSdxdEQxKGs5AUZUkLV.png': [245, 31, 29, 175, 69], // TP-Link
  'CShhmTJbuaRkz1jVmnGvMhg15Fs0_tJT.png': [207, 36, 37, 131, 72], // UniFi (Ubiquiti)
  'A6-_dkdjFPRE2pQiGxeMFrSHfq546uJd.png': [196, 41, 37, 112, 66], // UNV
}

const LOGO_AREA = 4000
const LOGO_MAX_WIDTH = 120
const LOGO_MAX_HEIGHT = 56

/** Cắt viền trắng và đưa các logo về cùng diện tích hiển thị. */
function fitLogo(url: string) {
  const bounds = LOGO_BOUNDS[url.split('/').pop() ?? '']
  if (!bounds) return null
  const [fileWidth, x, y, width, height] = bounds
  const ratio = width / height
  const boxWidth = Math.min(Math.sqrt(LOGO_AREA * ratio), LOGO_MAX_WIDTH, LOGO_MAX_HEIGHT * ratio)
  return {
    box: { width: `${boxWidth.toFixed(1)}px`, aspectRatio: `${width} / ${height}` },
    img: {
      width: `${((fileWidth / width) * 100).toFixed(2)}%`,
      left: `${((-x / width) * 100).toFixed(2)}%`,
      top: `${((-y / height) * 100).toFixed(2)}%`,
    },
  }
}

const categoryStore = useCategoryStore()
const brandStore = useBrandStore()

// API thương hiệu không trả slug; slug chỉ có trong cây danh mục (giống /brand/<slug>
// và sitemap), nên chỉ liệt kê thương hiệu có trong cây -- mỗi link đều mở được.
// Chỉ hiện thương hiệu CMS đánh dấu show_on_home, giống dải thương hiệu ở trang chủ.
const brands = computed(() => {
  const bySlug = new Map<string, CategoryBrand>()
  for (const category of categoryStore.categories) {
    for (const b of category.brands ?? []) if (b.slug) bySlug.set(b.slug, b)
    for (const child of category.children ?? []) {
      for (const b of child.brands ?? []) if (b.slug) bySlug.set(b.slug, b)
    }
  }

  const infoById = new Map(brandStore.brands.map((b) => [b.id, b]))
  return [...bySlug.values()]
    .filter((b) => infoById.get(b.id)?.show_on_home === 1)
    .map((b) => {
      const info = infoById.get(b.id)
      const logo = info?.icon?.[0] || (b.icon || '')
      return { slug: b.slug, name: b.name, logo, logoFit: fitLogo(logo) }
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'vi'))
})
</script>
