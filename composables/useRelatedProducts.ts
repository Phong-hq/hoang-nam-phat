// SP liên quan cho trang chi tiết: 1 lần tải dùng chung cho khối "Sản phẩm tương tự"
// (4 SP đầu) và sidebar "Có thể bạn quan tâm" (6 SP tiếp, không trùng).
// Ưu tiên endpoint related của BE; BE chưa có thì tự xếp hạng ở FE
// (utils/relatedProducts.ts). Bỏ nhánh fallback khi endpoint BE đã chạy ổn.

import { computed, type Ref } from 'vue'
import { productCatalogService } from '~/services/productCatalog.service'
import { modelCode, modelFamily, rankRelatedProducts, SIDEBAR_LIMIT, SIMILAR_LIMIT, type RelatedTarget } from '~/utils/relatedProducts'
import type { ProductCatalogItem, ProductDetail } from '~/types'

const TOTAL = SIMILAR_LIMIT + SIDEBAR_LIMIT
const CANDIDATE_PAGE_SIZE = 30

// Cache ngắn trên server (stale-while-revalidate): trong FRESH_MS trả ngay; quá hạn vẫn
// trả bản cũ và làm mới ở nền. Chỉ chạy phía server -- trình duyệt có payload SSR rồi.
const FRESH_MS = 5 * 60 * 1000
const MAX_ENTRIES = 500
const cache = new Map<string, { at: number; value: ProductCatalogItem[] }>()
const inflight = new Map<string, Promise<ProductCatalogItem[]>>()
// BE chưa có endpoint related -> nhớ 10 phút, khỏi gọi thử (và chờ 404) ở mọi lượt.
let relatedMissingUntil = 0

async function fetchFromBackend(slug: string): Promise<ProductCatalogItem[] | null> {
  if (Date.now() < relatedMissingUntil) return null
  try {
    return await productCatalogService.getRelated(slug, TOTAL)
  } catch {
    relatedMissingUntil = Date.now() + 10 * 60 * 1000
    return null
  }
}

async function fetchAndRank(target: RelatedTarget, categorySlug: string, brandSlug?: string): Promise<ProductCatalogItem[]> {
  const base = { type: 'new', category_slug: categorySlug, 'per-page': CANDIDATE_PAGE_SIZE }
  const safe = (p: Promise<ProductCatalogItem[]>) => p.catch(() => [] as ProductCatalogItem[])
  // Cùng dòng model (vd RG-ES220GS-P / -P-V2 / -LP) có thể không nằm trong 30 SP mới nhất.
  const family = modelFamily(target.sku ?? null)
  const lists = await Promise.all([
    family ? safe(productCatalogService.getList({ ...base, keyword: family })) : [],
    target.subCategoryId && brandSlug
      ? safe(productCatalogService.getList({ ...base, sub_category_id: String(target.subCategoryId), brand_slug: brandSlug }))
      : [],
    target.subCategoryId ? safe(productCatalogService.getList({ ...base, sub_category_id: String(target.subCategoryId) })) : [],
    brandSlug ? safe(productCatalogService.getList({ ...base, brand_slug: brandSlug })) : [],
    safe(productCatalogService.getList(base)),
  ])
  return rankRelatedProducts(lists.flat(), target)
}

async function loadRelated(product: ProductDetail): Promise<ProductCatalogItem[]> {
  const target: RelatedTarget = {
    slug: product.slug,
    sku: modelCode(product),
    brandId: product.brand?.id,
    categoryId: product.category?.id,
    subCategoryId: product.sub_category?.id,
  }
  const fromBackend = await fetchFromBackend(product.slug)
  const ranked = fromBackend
    ? fromBackend.filter((p) => p.slug !== product.slug).slice(0, TOTAL)
    : await fetchAndRank(target, product.category.slug, product.brand?.slug)
  if (ranked.length >= TOTAL) return ranked

  // Danh mục chỉ có vài SP -> bù bằng SP mới nhất để sidebar không trống.
  const latest = await productCatalogService
    .getList({ type: 'new', 'per-page': CANDIDATE_PAGE_SIZE })
    .catch(() => [] as ProductCatalogItem[])
  const seen = new Set([product.slug, ...ranked.map((p) => p.slug)])
  return [...ranked, ...latest.filter((p) => !seen.has(p.slug))].slice(0, TOTAL)
}

function loadCached(product: ProductDetail): Promise<ProductCatalogItem[]> {
  if (!import.meta.server) return loadRelated(product)

  const key = product.slug
  const hit = cache.get(key)
  const refresh = () => {
    if (!inflight.has(key)) {
      const job = loadRelated(product)
        .then((value) => {
          if (cache.size >= MAX_ENTRIES) cache.delete(cache.keys().next().value!)
          cache.set(key, { at: Date.now(), value })
          return value
        })
        .finally(() => inflight.delete(key))
      inflight.set(key, job)
    }
    return inflight.get(key)!
  }

  if (hit) {
    if (Date.now() - hit.at > FRESH_MS) refresh().catch(() => {})
    return Promise.resolve(hit.value)
  }
  return refresh()
}

export async function useRelatedProducts(product: Ref<ProductDetail | null | undefined>) {
  const { data } = await useAsyncData(
    `related-${product.value?.slug ?? 'none'}`,
    async () => (product.value ? loadCached(product.value) : []),
    { watch: [() => product.value?.slug] },
  )

  const related = computed(() => data.value ?? [])
  const inCategory = (p: ProductCatalogItem) => p.category?.id === product.value?.category?.id
  // SP bù (khác danh mục) chỉ vào sidebar, không vào khối "tương tự".
  const similarProducts = computed(() => related.value.slice(0, SIMILAR_LIMIT).filter(inCategory))
  const sidebarProducts = computed(() =>
    related.value.filter((p) => !similarProducts.value.includes(p)).slice(0, SIDEBAR_LIMIT),
  )
  // Sidebar toàn SP khác danh mục -> đổi phụ đề.
  const sidebarIsFallback = computed(
    () => sidebarProducts.value.length > 0 && !sidebarProducts.value.some(inCategory),
  )

  return { similarProducts, sidebarProducts, sidebarIsFallback }
}
