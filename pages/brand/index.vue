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
            class="group h-full flex flex-col items-center justify-center gap-3 rounded-xl border border-base-200 bg-white p-4 hover:shadow-lg hover:border-primary/20 transition-all duration-300"
          >
            <div class="w-full h-[74px] flex items-center justify-center">
              <img
                v-if="brand.logo"
                :src="brand.logo"
                :alt="brand.name"
                class="w-auto h-auto max-w-full max-h-full object-contain"
                loading="lazy"
              >
              <span v-else class="text-sm font-extrabold text-base-content/70 tracking-wide">{{ brand.name }}</span>
            </div>
            <span class="text-sm font-medium text-base-content group-hover:text-primary transition-colors text-center">
              {{ brand.name }}
            </span>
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
      return {
        slug: b.slug,
        name: b.name,
        logo: info?.icon?.[0] || (b.icon || ''),
      }
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'vi'))
})
</script>
