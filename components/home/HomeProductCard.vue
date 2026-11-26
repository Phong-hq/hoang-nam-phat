<template>
  <NuxtLink
    :to="product.slug ? `/products/${product.slug}` : ''"
    class="group relative h-full bg-white rounded-xl border border-base-200 overflow-hidden hover:shadow-lg hover:border-primary/20 transition-all duration-300 flex flex-col"
  >
    <!-- Image area -->
    <div class="relative bg-base-200 overflow-hidden aspect-square">
      <!-- Discount badge -->
      <span
        v-if="product.discount"
        class="absolute top-2 left-2 z-10 bg-primary text-white text-sm font-extrabold px-2.5 py-1 rounded shadow-md"
      >
        -{{ product.discount }}%
      </span>
      <!-- New badge -->
      <span
        v-if="product.isNew && !product.discount"
        class="absolute top-2 left-2 z-10 bg-success text-white text-[10px] font-bold px-2 py-0.5 rounded"
      >
        Mới
      </span>
      <!-- Wishlist -->
      <button
        class="absolute top-2 right-2 z-10 w-8 h-8 bg-white rounded-full shadow-sm border border-base-200 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-110"
        :class="{ '!opacity-100': wishlisted }"
        :aria-label="wishlisted ? 'Bỏ yêu thích' : 'Yêu thích'"
        @click.prevent="wishlisted = !wishlisted"
      >
        <svg
          class="w-3.5 h-3.5 transition-colors"
          :class="wishlisted ? 'text-primary fill-primary' : 'text-base-content/70 fill-none'"
          viewBox="0 0 24 24"
          stroke="currentColor"
          stroke-width="2"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
          />
        </svg>
      </button>
      <!-- Product image -->
      <NuxtImg
        v-if="product.image"
        format="webp"
        fit="inside"
        :src="product.image"
        :alt="product.name"
        width="300"
        height="300"
        loading="lazy"
        class="w-full h-full object-contain p-4 mix-blend-multiply transition-transform duration-500 group-hover:scale-105 group-hover:-translate-y-1 group-hover:drop-shadow-xl"
      />
    </div>

    <!-- Info -->
    <div class="p-3 flex flex-col flex-1">
      <span class="text-[10px] font-bold uppercase tracking-widest text-base-content/70">
        {{ product.brand }}
      </span>
      <h3 class="text-sm font-medium text-base-content mt-0.5 line-clamp-3 leading-snug h-[4.125rem]">
        {{ product.name }}
      </h3>

      <!-- Price -->
      <div class="mt-2 min-h-[38px]">
        <div
          class="text-[11px] text-base-content/70 line-through leading-none mb-0.5"
          :class="{ invisible: !product.originalPrice }"
        >
          {{ formatCurrency(product.originalPrice ?? 0) }}
        </div>
        <div class="text-base font-extrabold text-primary leading-tight">
          {{ formatPrice(product.price) }}
        </div>
      </div>

      <!-- Stock -->
      <div class="mt-1.5 flex items-center gap-1">
        <span
          class="w-1.5 h-1.5 rounded-full flex-shrink-0"
          :class="product.inStock !== false ? 'bg-success' : 'bg-error'"
        />
        <span class="text-[10px]" :class="product.inStock !== false ? 'text-emerald-700' : 'text-error'">
          {{ product.inStock !== false ? 'Còn hàng' : 'Hết hàng' }}
        </span>
      </div>

      <div class="flex-1" />

      <!-- CTA: no price -> ask for a quote instead of adding a priceless item to the cart -->
      <button
        v-if="!(product.price > 0)"
        class="btn btn-outline btn-primary btn-sm w-full mt-3 font-semibold gap-1.5"
        @click.stop.prevent="requestQuote()"
      >
        <svg class="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M8 10h8M8 14h5m-9 6 2.5-3H18a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v14z" /></svg>
        Nhận báo giá
      </button>
      <button
        v-else
        class="btn btn-primary btn-sm w-full mt-3 text-white font-semibold gap-1.5"
        :disabled="product.inStock === false"
        @click.stop.prevent="handleAddToCart"
      >
        <svg class="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
          />
        </svg>
        Thêm vào giỏ
      </button>
    </div>
  </NuxtLink>
</template>

<script setup lang="ts">
import { formatCurrency, formatPrice } from '~/utils'
import { useCartStore } from '~/stores/cart.store'
import { useUiStore } from '~/stores/ui.store'
import { useQuoteRequest } from '~/composables/useQuoteRequest'
import type { HomeProduct } from '~/types'

const props = defineProps<{ product: HomeProduct }>()

const wishlisted = ref(false)

const cartStore = useCartStore()
const uiStore = useUiStore()
const { requestQuote } = useQuoteRequest()

function handleAddToCart() {
  if (props.product.inStock === false) return

  cartStore.addItem({
    id: props.product.id,
    productId: props.product.id,
    productVariantId: props.product.variantId ?? props.product.id,
    name: props.product.name,
    thumbnail: props.product.image ?? '',
    price: props.product.price,
    originalPrice: props.product.originalPrice,
    discount: props.product.discount,
    slug: props.product.slug ?? '',
  })

  uiStore.addToast({ type: 'success', message: 'Đã thêm sản phẩm vào giỏ hàng' })
}
</script>
