import type { ContentScriptDefinition } from 'wxt'
import type { ContentScriptContext } from '#imports'

import { verifySession } from '~/features/udise/query'
import { udiseRpcListener } from '~/features/udise/user-actions'
import { detectTabTitle } from '~/features/udise/utils/tab-title'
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
    keepAuthSession(ctx)
  },
} satisfies ContentScriptDefinition

function checkUrlHash(hash: string) {
  document.title = detectTabTitle()

  if (/#\/school\/(\d+)\/viewStudentDetails\/cy\/(\d+)/.test(hash)) {
    return handleProfileUpdate()
  } else if (/#\/school\/(\d+)\/schoolDashboard\/cy/.test(hash)) {
    return schoolDashboardPage()
  }
}

function keepAuthSession(ctx: ContentScriptContext) {
  const handler = () => {
    document.body.click() // makes the page active, resets timer
    verifySession()
  }
  ctx.setInterval(handler, 10 * 60 * 1000) // 10mins
}
