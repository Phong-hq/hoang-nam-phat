// Best selling product domain types
// Defines the data structure returned by the CMS "best_selling_product" record API

export interface BestSellingProductDetail {
  id: number
  name: string
  // `slug` là slug của BIẾN THỂ; trang /products/[slug] tìm theo slug SẢN PHẨM → dùng product_slug cho link
  slug: string
  // id SẢN PHẨM (product2.id ở trên là id BIẾN THỂ) -- dùng để tra brand trong catalog khi BE chưa trả brand
  product_id: number
  product_slug: string | null
  // Hãng của sản phẩm cha -- BE trả kèm từ 12/2026; bản BE cũ không có key này
  brand?: { id: number; name: string; slug: string } | null
  unit_price: number
  compare_price: number | null
  meta_field: unknown[]
  images: string[]
}

// Raw shape returned by the API -- the product is keyed as `product2`, not `product`
export interface BestSellingApiRecordRaw {
  id: number
  product2: BestSellingProductDetail
  created_at: string
  updated_at: string
}

export interface BestSellingApiRecord {
  id: number
  product: BestSellingProductDetail
  created_at: string
  updated_at: string
}

// Best selling record with the brand name flattened out for the UI
export interface BestSellingRecordWithPricing extends BestSellingApiRecord {
  brand: string
}
