import type { ContentScriptDefinition } from 'wxt'

import { registerAltClickHandler, sleep } from '~/utils'
import { handleAddStudent } from './add-student'
import { handleProfileUpdate } from './profile-update'
import { completeStudentGeneralProfile } from './profile-update/profile.step-1'
import { getSdClipboardStudents, getUdiseStudent, refreshShalaDarpanDetails } from './utils'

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
  } else if (/#\/school\/(\d+)\/listAllStudentCy/.test(hash)) {
    completeActiveStudentsGeneralProfile(abortController.signal)
  }

  return () => abortController.abort('Page Navigated')
}

function registerGlobalListeners(signal: AbortSignal) {
  // refresh shaladarpan cache details
  const schoolHead = registerAltClickHandler(
    'app-welcome-user-details1 ul.WelcomeSchool',
    refreshShalaDarpanDetails,
    signal,
  )
  if (schoolHead) {
    console.info('Registered refreshShalaDarpanDetails() on school head!')
  }
}

function completeActiveStudentsGeneralProfile(signal: AbortSignal) {
  const listH4 = registerAltClickHandler(
    'app-listallstudent-cy .card-header h4',
    async () => {
      const students = await getSdClipboardStudents()

      for (const s of students) {
        if (!/^\d/.test(s.udisePen)) continue

        const udiseStudent = await getUdiseStudent(s.udisePen)
        if (udiseStudent.formStatus > 0) continue

        await completeStudentGeneralProfile(udiseStudent, s)
        console.log(
          `${udiseStudent.classDesc + udiseStudent.sectionDesc}, ${udiseStudent.studentName}`,
        )
        await sleep(2000)
      }
      console.log('All done!')
    },
    signal,
  )
  if (listH4) {
    console.info('Registered completeActiveStudentsGeneralProfile')
  }
}
