// Application-wide constants
// Import from here instead of defining inline magic strings

export const SITE_NAME = 'Hoàng Nam Phát'
// Domain chính thức -- dùng cho canonical, og:image, JSON-LD khi env không đặt NUXT_PUBLIC_SITE_URL.
export const SITE_URL = 'https://hoangnamphat.vn'
export const SITE_DESCRIPTION = 'Hoàng Nam Phát cung cấp router, switch, WiFi, camera, tổng đài IP và thiết bị mạng chính hãng.'
export const DEFAULT_HOTLINE = '0937.813.788'
// Logo -- dùng cho JSON-LD (Organization/LocalBusiness logo).
export const DEFAULT_LOGO = '/hnp.png'
// Banner 1200x630 khi chia sẻ link (Facebook/Zalo) -- og:image / twitter:image mặc định.
export const DEFAULT_OG_IMAGE = '/images/og-banner.jpg'
// Structured address for the LocalBusiness JSON-LD -- the CMS only holds it as one free-text line.
export const BUSINESS_POSTAL_ADDRESS = {
  '@type': 'PostalAddress',
  streetAddress: '745/62/2 Quang Trung, P. An Hội Tây',
  addressLocality: 'TP. Hồ Chí Minh',
  addressCountry: 'VN',
} as const
// Shown wherever a product has no photo yet -- stands in for the missing thumbnail.
export const PRODUCT_IMAGE_PLACEHOLDER = '/hnp_1.png'
export const DEFAULT_TWITTER_CARD = 'summary_large_image' as const
export const DEFAULT_ROBOTS = 'index, follow, max-image-preview:large'
export const CURRENCY = 'VND'
export const CURRENCY_LOCALE = 'vi-VN'
export const ITEMS_PER_PAGE = 20
export const MAX_SITEMAP_URLS = 50000
// The sitemap routes run as plain Nitro handlers, outside any Nuxt app context, where
// `useRuntimeConfig()` resolved an empty `erpApiBaseUrl` on the deployed server -- axios
// then built a relative URL and threw `TypeError: Invalid URL`, leaving every sitemap
// empty. They call the ERP through this fixed base instead of the runtime config.
export const ERP_API_BASE_URL_FALLBACK = 'https://hoangnamphat-be.captain2.thanhtoan24on7.xyz'

export const ROUTES = {
  HOME: '/',
  PRODUCTS: '/products',
  PRODUCT: (slug: string) => `/products/${slug}`,
  CATEGORIES: '/categories',
  CATEGORY: (slug: string) => `/categories/${slug}`,
  SEARCH: '/search',
  CART: '/cart',
  CHECKOUT: '/checkout',
  ACCOUNT: '/account',
  ADMIN: '/admin',
} as const

export const API_ROUTES = {
  PRODUCTS: '/api/products',
  PRODUCT: (slug: string) => `/api/products/${slug}`,
  CATEGORIES: '/api/categories',
} as const
