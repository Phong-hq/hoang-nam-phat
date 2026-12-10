// Xếp hạng "Sản phẩm tương tự" + sidebar "Có thể bạn quan tâm" ở FE.
// Đây là phương án tạm (fallback) khi BE chưa có endpoint related -- cùng một
// thứ tự với BE để khi chuyển sang BE, kết quả không đổi:
//   1. Độ liên quan: cùng hãng + cùng danh mục con > cùng danh mục con > cùng danh mục.
//   2. Ưu tiên (is_promoted = 1 và chưa quá promoted_until).
//   3. Độ giống SKU (tiền tố trùng dài nhất, vd RG-ES220GS-P <-> RG-ES220GS-P-V2).
//   4. Mới hơn trước (id lớn hơn).
// Khối "tương tự" (4 ô) chỉ nhận tối đa 2 SP ưu tiên, còn lại theo độ liên quan --
// để link nội bộ không dồn hết vào vài SP được đẩy.

import type { ProductCatalogItem } from '~/types'

export const SIMILAR_LIMIT = 4
export const SIDEBAR_LIMIT = 6
const MAX_PRIORITY_IN_SIMILAR = 2

export interface RelatedTarget {
  slug: string
  sku?: string | null
  brandId?: number | null
  categoryId?: number | null
  subCategoryId?: number | null
}

export function isPriorityActive(item: ProductCatalogItem, now = Date.now()): boolean {
  if (Number(item.is_promoted) !== 1) return false
  if (!item.promoted_until) return true
  // ERP trả "YYYY-MM-DD HH:mm:ss" -> đổi sang dạng ISO để Date đọc được.
  const until = Date.parse(item.promoted_until.replace(' ', 'T'))
  return Number.isNaN(until) || until >= now
}

function relevance(item: ProductCatalogItem, target: RelatedTarget): number {
  const sameSub = !!target.subCategoryId && item.sub_category?.id === target.subCategoryId
  const sameBrand = !!target.brandId && item.brand?.id === target.brandId
  if (sameSub && sameBrand) return 4
  if (sameSub) return 3
  // SP chưa gán danh mục con: cùng hãng trong cùng danh mục vẫn gần hơn khác hãng.
  if (sameBrand && item.category?.id === target.categoryId) return 2
  if (item.category?.id === target.categoryId) return 1
  return 0
}

// API danh sách không trả `sku` -> lấy mã model trong tên SP
// ("Switch mạng Ruijie RG-ES220GS-P-V2" -> "RG-ES220GS-P-V2").
const MODEL_CODE = /\b[A-Z]{2,}[A-Z0-9]*(?:-[A-Z0-9]+)+\b/
export function modelCode(item: { sku?: string | null; name?: string }): string | null {
  if (item.sku?.trim()) return item.sku.trim()
  return item.name?.toUpperCase().match(MODEL_CODE)?.[0] ?? null
}

// Họ model để tìm thêm ứng viên cùng dòng: "RG-ES220GS-P-V2" -> "RG-ES220GS".
export function modelFamily(code: string | null): string | null {
  if (!code) return null
  const parts = code.split('-')
  const family = parts[0]!.length <= 3 && parts.length > 1 ? `${parts[0]}-${parts[1]}` : parts[0]!
  return family.length >= 4 ? family : null
}

function skuPrefix(a?: string | null, b?: string | null): number {
  if (!a || !b) return 0
  const x = a.toUpperCase()
  const y = b.toUpperCase()
  let i = 0
  while (i < x.length && i < y.length && x[i] === y[i]) i++
  return i
}

// Trả danh sách đã xếp hạng, tối đa SIMILAR_LIMIT + SIDEBAR_LIMIT SP, không trùng.
// 4 SP đầu dành cho khối "tương tự", phần sau cho sidebar.
export function rankRelatedProducts(candidates: ProductCatalogItem[], target: RelatedTarget): ProductCatalogItem[] {
  const now = Date.now()
  const seen = new Set<string>([target.slug])
  const scored = candidates
    .filter((item) => {
      if (!item?.slug || seen.has(item.slug)) return false
      seen.add(item.slug)
      return true
    })
    .map((item) => ({
      item,
      rel: relevance(item, target),
      pri: isPriorityActive(item, now) ? 1 : 0,
      sku: skuPrefix(modelCode(item), target.sku),
    }))
    .sort((a, b) => b.rel - a.rel || b.pri - a.pri || b.sku - a.sku || b.item.id - a.item.id)

  // Khối "tương tự": duyệt theo thứ tự, bỏ qua SP ưu tiên thứ 3 trở đi.
  const similar: typeof scored = []
  let priorityCount = 0
  for (const entry of scored) {
    if (similar.length >= SIMILAR_LIMIT) break
    if (entry.pri && priorityCount >= MAX_PRIORITY_IN_SIMILAR) continue
    if (entry.pri) priorityCount++
    similar.push(entry)
  }
  const rest = scored.filter((entry) => !similar.includes(entry))

  return [...similar, ...rest].slice(0, SIMILAR_LIMIT + SIDEBAR_LIMIT).map((entry) => entry.item)
}
