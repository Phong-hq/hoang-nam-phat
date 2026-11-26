// "Nhận báo giá" for products without a published price.
// The button sits inside a product card that is itself a link, so it cannot be a nested
// <a href="zalo..."> -- the global contact_click listener (plugins/analytics.client.ts) only
// sees real links. Track the contact by hand, then open Zalo (or call when Zalo isn't set).

import { storeToRefs } from 'pinia'
import { useSocialStore } from '~/stores/social.store'
import { useBusinessStore } from '~/stores/business.store'

export function useQuoteRequest() {
  const { socialLinks } = storeToRefs(useSocialStore())
  const { businessInfo } = storeToRefs(useBusinessStore())
  const tracking = useTracking()

  function requestQuote() {
    const zalo = socialLinks.value?.zalo
    if (zalo) {
      tracking.contact('zalo')
      window.open(zalo, '_blank', 'noopener')
      return
    }
    const phone = (businessInfo.value?.phone?.[0] ?? '0937813788').replace(/\D/g, '')
    tracking.contact('phone')
    window.location.href = `tel:${phone}`
  }

  return { requestQuote }
}
