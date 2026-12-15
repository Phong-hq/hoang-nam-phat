// Business SEO composable
// Applies CMS business_info (name, logo, address, phone, email) as global site meta + LocalBusiness JSON-LD
// Call once, synchronously, in app.vue setup -- reacts to the business store once fetchBusinessInfo() resolves

import { SITE_NAME, SITE_URL, DEFAULT_OG_IMAGE, DEFAULT_LOGO, BUSINESS_POSTAL_ADDRESS } from '~/constants'

// Profile URL for schema.org sameAs: http(s) only, without query string or hash
// (the CMS Facebook link carries "?ref=embed_page#"). A zalo.me/<phone> link is a
// personal chat link, not a profile of the business, so it is left out; a Zalo OA
// link (zalo.me/<18-19 digit OA id>) is kept.
function toProfileUrl(raw: string | null | undefined): string | null {
  if (!raw) return null
  try {
    const url = new URL(raw.trim())
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
    if (url.hostname.endsWith('zalo.me') && /^\/(0|84)\d{8,10}\/?$/.test(url.pathname)) return null
    return `${url.origin}${url.pathname}`
  } catch {
    return null
  }
}

export function useBusinessSeo() {
  const businessStore = useBusinessStore()
  const socialStore = useSocialStore()
  const runtimeConfig = useRuntimeConfig()
  const siteUrl = runtimeConfig.public.siteUrl || SITE_URL

  const siteName = computed(() => businessStore.businessInfo?.name || SITE_NAME)
  const defaultOgImage = `${siteUrl}${DEFAULT_OG_IMAGE}`
  const defaultLogo = `${siteUrl}${DEFAULT_LOGO}`
  const logo = computed(() => {
    const raw = businessStore.businessInfo?.logo
    if (!raw) return null
    return raw.startsWith('http') ? raw : `${siteUrl}${raw}`
  })
  const description = computed(() => {
    const info = businessStore.businessInfo
    return info ? `${info.name} - ${info.address}` : undefined
  })

  useSeoMeta({
    ogSiteName: () => siteName.value,
    ogImage: defaultOgImage,
    twitterImage: defaultOgImage,
    description: () => description.value,
  })

  useHead({
    // Single place the site name is appended to page titles. A page with no title
    // shows just the site name; a title that already names the site is kept as is.
    titleTemplate: (title?: string) => {
      if (!title) return siteName.value
      return title.includes(siteName.value) ? title : `${title} | ${siteName.value}`
    },
  })

  // Registered once with a computed body (not from a watch callback, which never re-runs
  // during SSR) so the schema is in the server HTML as soon as business_info has loaded.
  const businessJsonLd = computed(() => {
    const info = businessStore.businessInfo
    const social = socialStore.socialLinks
    const sameAs = [
      ...new Set(
        [social?.facebook, social?.youtube, social?.tiktok, social?.instagram, social?.zalo]
          .map(toProfileUrl)
          .filter((url): url is string => !!url),
      ),
    ]
    return JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: siteName.value,
      url: siteUrl,
      logo: logo.value ?? defaultLogo,
      image: defaultOgImage,
      email: info?.email,
      telephone: info?.phone[0],
      address: BUSINESS_POSTAL_ADDRESS,
      sameAs: sameAs.length ? sameAs : undefined,
    })
  })

  useHead({
    script: [{ key: 'jsonld-business', type: 'application/ld+json', innerHTML: businessJsonLd }],
  })
}
