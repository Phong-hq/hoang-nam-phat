<template>
  <section v-if="products.length > 0" class="mt-12 lg:mt-16">
    <BaseSectionHeader
      label="Có thể bạn thích"
      title="Sản phẩm tương tự"
      :to="viewMoreLink"
    />

    <!-- Product grid -->
    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 lg:gap-4">
      <NuxtLink
        v-for="item in products"
        :key="item.id"
        :to="`/products/${item.slug}`"
        class="card bg-white border border-base-200 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 rounded-xl overflow-hidden"
        @click="productStore.setSelectedProduct(item)"
      >
        <figure class="aspect-square overflow-hidden bg-base-200 p-4">
          <NuxtImg
            format="webp"
            fit="inside"
            :src="getProductThumbnail(item)"
            :alt="item.name"
            width="300"
            height="300"
            loading="lazy"
            decoding="async"
            sizes="(max-width: 640px) 50vw, 300px"
            class="w-full h-full object-contain mix-blend-multiply"
          />
        </figure>
        <div class="card-body p-3">
          <span v-if="item.brand" class="badge badge-ghost badge-sm">{{ item.brand.name }}</span>
          <h3 class="card-title text-sm line-clamp-2">{{ item.name }}</h3>
          <p v-if="priceOf(item).originalPrice" class="text-xs text-base-content/40 line-through">
            {{ formatCurrency(priceOf(item).originalPrice!) }}
          </p>
          <p class="text-primary font-bold">{{ formatPrice(priceOf(item).price) }}</p>
        </div>
      </NuxtLink>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { formatCurrency, formatPrice, getProductThumbnail } from '~/utils'
import { useProductStore } from '~/stores/product.store'
import { useFlashSaleStore } from '~/stores/flashSale.store'
import type { ProductCatalogItem, ProductCategorySummary } from '~/types'

// Danh sách đã xếp hạng sẵn ở trang (composables/useRelatedProducts.ts) --
// component chỉ hiển thị, không tự gọi API.
const props = defineProps<{
  products: ProductCatalogItem[]
  categorySlug: string
  subCategory?: ProductCategorySummary | null
}>()

// Giá flash sale (nếu có) thắng giá catalog.
const flashSaleStore = useFlashSaleStore()
const priceOf = (item: ProductCatalogItem) =>
  flashSaleStore.resolvePrice([item.slug, item.variants?.slug], item.unit_price, item.compare_price)

const productStore = useProductStore()

const viewMoreLink = computed(() => categoryPath(props.categorySlug, props.subCategory?.slug))
</script>
