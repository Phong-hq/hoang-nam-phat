// Product catalog service
// Calls the ERP API directly via httpClient -- no repository layer
// Flow: Composable -> Service -> API

import { httpClient } from '~/utils/httpClient'
import { buildQueryString, normalizeProductPrice } from '~/utils'
import { stripDetailOnlyFields } from '~/utils/product'
import type { ApiListMeta, ApiListResponse, ProductCatalogItem, ProductDetail, ProductQueryParams, ProductVariant } from '~/types'

const PRODUCT_API_URL = '/api/v1/frontend/product/product'

// The ERP API returns `variants` as an array on the detail endpoint; the app only ever
// deals with a single variant per product, so normalize it to an object right after
// the API boundary. The list endpoint already returns `variants` as a single object.
type ApiProductListItem = Omit<ProductCatalogItem, 'images'> & { images: string }
type ApiProductDetail = Omit<ProductDetail, 'variants' | 'images'> & { variants: ProductVariant[]; images: string }

function normalizeVariants<T extends { variants: ProductVariant[] }>(
  item: T,
): Omit<T, 'variants'> & { variants: ProductVariant } {
  return { ...item, variants: item.variants[0] }
}

// `images` comes back from the ERP API as a JSON-encoded string (or empty string);
// parse it once here so every screen that renders a product can just read a string[].
function normalizeImages<T extends { images: string }>(item: T): Omit<T, 'images'> & { images: string[] } {
  let images: string[] = []
  try {
    const parsed = JSON.parse(item.images)
    if (Array.isArray(parsed)) images = parsed.filter((value): value is string => typeof value === 'string')
  } catch {
    images = []
  }
  return { ...item, images }
}

export const productCatalogService = {
  async getList(params?: ProductQueryParams): Promise<ProductCatalogItem[]> {
    const query = buildQueryString(params ?? {})
    const res = await httpClient.get<ApiListResponse<ApiProductListItem>>(`${PRODUCT_API_URL}${query}`)
    return res.items.map((item) => stripDetailOnlyFields(normalizeProductPrice(normalizeImages(item))))
  },

  // Same list endpoint, but also hands back the `_meta` page info -- used by
  // screens that render a pager instead of just a flat list.
  async getListWithMeta(params?: ProductQueryParams): Promise<{ items: ProductCatalogItem[]; meta: ApiListMeta }> {
    const query = buildQueryString(params ?? {})
    const res = await httpClient.get<ApiListResponse<ApiProductListItem>>(`${PRODUCT_API_URL}${query}`)
    return { items: res.items.map((item) => stripDetailOnlyFields(normalizeProductPrice(normalizeImages(item)))), meta: res._meta }
  },

  // SP liên quan đã được BE xếp hạng (xem utils/relatedProducts.ts cho thứ tự).
  // BE cũ chưa có endpoint này -> ném lỗi, nơi gọi tự xếp hạng ở FE.
  async getRelated(slug: string, limit: number): Promise<ProductCatalogItem[]> {
    const query = buildQueryString({ slug, limit })
    const res = await httpClient.get<ApiListResponse<ApiProductListItem> | ApiProductListItem[]>(
      `${PRODUCT_API_URL}/related${query}`,
    )
    const items = Array.isArray(res) ? res : res?.items
    if (!Array.isArray(items)) throw new Error('related: unexpected response')
    return items.map((item) => stripDetailOnlyFields(normalizeProductPrice(normalizeImages(item))))
  },

  async getDetail(slug: string): Promise<ProductDetail> {
    const query = buildQueryString({ slug })
    const res = await httpClient.get<{ product: ApiProductDetail }>(`${PRODUCT_API_URL}/view${query}`)
    return normalizeProductPrice(normalizeImages(normalizeVariants(res.product)))
  },
}
