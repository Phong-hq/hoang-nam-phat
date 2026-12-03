// Flash sale store -- Pinia setup store
// Caches the flash-sale list (fetched once in app.vue during SSR) and is the
// single source of truth for "what price does this product sell at": every
// section that shows a product price (home sections, best sellers, listing,
// similar, sidebar, search, product detail) goes through resolvePrice so a
// product on flash sale never shows one price here and another price there.

import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useFlashSale } from '~/composables/useFlashSale'
import type { FlashSaleRecordWithPricing } from '~/types'

export interface ResolvedPrice {
  price: number
  originalPrice?: number
  discount?: number
  isFlashSale: boolean
  flashSaleRecord?: FlashSaleRecordWithPricing
}

export const useFlashSaleStore = defineStore('flashSale', () => {
  const records = ref<FlashSaleRecordWithPricing[]>([])
  const loaded = ref(false)
  const isLoading = ref(false)
  const error = ref<string | null>(null)
  let inflight: Promise<void> | null = null
  // Plain variable, not state: it is NOT carried over from the server payload.
  // Product/category pages are served from cache (s-maxage, nuxt generate), so
  // the list baked into the HTML can be stale -- the browser must always fetch
  // a fresh list once per visit, even though `loaded` came back true from SSR.
  let fetchedOnClient = false

  async function fetchFlashSaleProducts() {
    if (import.meta.client ? fetchedOnClient : loaded.value) return
    if (inflight) return inflight
    isLoading.value = true
    error.value = null
    inflight = (async () => {
      try {
        records.value = await useFlashSale().fetchFlashSaleProducts()
        loaded.value = true
        if (import.meta.client) fetchedOnClient = true
      } catch {
        error.value = 'Không thể tải dữ liệu flash sale'
      } finally {
        isLoading.value = false
        inflight = null
      }
    })()
    return inflight
  }

  // Matched by slug, never by id -- the flash_sale record's product.id is a
  // variant id that can collide with unrelated catalog product ids. Callers may
  // pass both the product slug and the variant slug; either one matching counts.
  function findBySlug(...slugs: (string | null | undefined)[]): FlashSaleRecordWithPricing | undefined {
    const wanted = slugs.filter((s): s is string => !!s)
    if (!wanted.length) return undefined
    return records.value.find(
      (r) => r.new_price > 0 && (wanted.includes(r.product.slug) || wanted.includes(r.product.product_slug)),
    )
  }

  // Display/cart price for a product. On flash sale: new_price is the selling
  // price and the regular unit_price is the struck-through price (same rule as
  // HomeFlashSale and the product page). Otherwise: unit_price vs compare_price.
  function resolvePrice(
    slugs: (string | null | undefined)[],
    unitPrice: number,
    comparePrice?: number | null,
  ): ResolvedPrice {
    const record = findBySlug(...slugs)
    if (record) {
      const regular = unitPrice > 0 ? unitPrice : record.unitPrice
      const hasDiscount = regular > record.new_price
      return {
        price: record.new_price,
        originalPrice: hasDiscount ? regular : undefined,
        discount: hasDiscount ? Math.round(((regular - record.new_price) / regular) * 100) : undefined,
        isFlashSale: true,
        flashSaleRecord: record,
      }
    }
    const hasDiscount = comparePrice != null && comparePrice > unitPrice
    return {
      price: unitPrice,
      originalPrice: hasDiscount ? comparePrice! : undefined,
      discount: hasDiscount ? Math.round(((comparePrice! - unitPrice) / comparePrice!) * 100) : undefined,
      isFlashSale: false,
    }
  }

  return {
    records,
    loaded,
    isLoading,
    error,
    fetchFlashSaleProducts,
    findBySlug,
    resolvePrice,
  }
})
