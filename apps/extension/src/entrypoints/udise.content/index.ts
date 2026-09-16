import type { ContentScriptDefinition } from 'wxt'

import { handleAddStudent } from './add-student'
import { handleProfileUpdate } from './profile-update'
import { refreshShalaDarpanDetails } from './utils'

export default {
  matches: ['https://sdms.udiseplus.gov.in/*'],
  main(ctx) {
    let cleanup = checkUrlHash(location.hash)

    ctx.addEventListener(window, 'wxt:locationchange', ({ newUrl }) => {
      cleanup()
      cleanup = checkUrlHash(newUrl.hash)
    })
  },
} satisfies ContentScriptDefinition

function checkUrlHash(hash: string) {
  const abortController = new AbortController()
  setTimeout(() => registerGlobalListeners(abortController.signal), 1000)

  if (/#\/school\/(\d+)\/viewStudentDetails\/cy\/(\d+)/.test(hash)) {
    handleProfileUpdate()
  } else if (/#\/school\/(\d+)\/schoolDashboard\/cy/.test(hash)) {
    handleAddStudent()
  }

  return () => abortController.abort('Page Navigated')
}

function registerGlobalListeners(signal: AbortSignal) {
  // refresh shaladarpan cache details
  const schoolHead = document.querySelector<HTMLUListElement>(
    'app-welcome-user-details1 ul.WelcomeSchool',
  )
  if (schoolHead) {
    schoolHead.addEventListener(
      'click',
      async (ev) => {
        if (ev.altKey) await refreshShalaDarpanDetails()
      },
      { signal },
    )
    console.info('Registered refreshShalaDarpanDetails() on school head!')
  }
}
