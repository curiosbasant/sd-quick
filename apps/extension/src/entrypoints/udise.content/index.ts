import type { ContentScriptDefinition } from 'wxt'

import { udiseRpcListener } from '~/features/udise/user-actions'
import { schoolDashboardPage } from './page-school-dashboard'
import { handleProfileUpdate } from './profile-update'

export default {
  matches: ['https://sdms.udiseplus.gov.in/*'],
  main(ctx) {
    let cleanup = checkUrlHash(location.hash)

    ctx.addEventListener(window, 'wxt:locationchange', ({ newUrl }) => {
      cleanup?.()
      ctx.setTimeout(() => {
        cleanup = checkUrlHash(newUrl.hash)
      }, 500) // Wait for page load fully
    })
    ctx.onInvalidated(() => cleanup?.())

    ctx.onInvalidated(udiseRpcListener())
  },
} satisfies ContentScriptDefinition

function checkUrlHash(hash: string) {
  if (/#\/school\/(\d+)\/viewStudentDetails\/cy\/(\d+)/.test(hash)) {
    return handleProfileUpdate()
  } else if (/#\/school\/(\d+)\/schoolDashboard\/cy/.test(hash)) {
    return schoolDashboardPage()
  }
}
