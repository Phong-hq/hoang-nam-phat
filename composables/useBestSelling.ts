// Best selling composable
// Thin layer that calls the service -- pages never call API directly
// The BE now returns the brand inside each record (product.brand), so no extra call.
// Fallback: an older BE without that key -> look the brand up in the product catalog,
// only for those records. Catalog is keyed by PRODUCT id, so use product.product_id --
// product.id is the VARIANT id and matches an unrelated product.
// The fallback can be removed once the BE change is live everywhere.

import type { BestSellingApiRecord, BestSellingRecordWithPricing } from '~/types'
import { bestSellingService } from '~/services/bestSelling.service'
import { productCatalogService } from '~/services/productCatalog.service'

async function fetchCatalogBrands(records: BestSellingApiRecord[]): Promise<Map<number, string>> {
  const missing = records.filter((record) => record.product && record.product.brand === undefined)
  if (!missing.length) return new Map()

  const ids = [...new Set(missing.map((record) => record.product.product_id))].join(',')
  const products = await productCatalogService.getList({ ids })
  return new Map(products.map((product) => [product.id, product.brand?.name ?? '']))
}

export function useBestSelling() {
  async function fetchBestSellingProducts(): Promise<BestSellingRecordWithPricing[]> {
    const records = await bestSellingService.getList()
    if (!records.length) return []

    const catalogBrands = await fetchCatalogBrands(records)

    return records.map((record) => ({
      ...record,
      brand: record.product?.brand?.name ?? catalogBrands.get(record.product?.product_id) ?? '',
    }))
  }

  return { fetchBestSellingProducts }
}
