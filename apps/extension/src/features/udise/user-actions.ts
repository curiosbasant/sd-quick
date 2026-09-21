import {
  getStudentsFromClipboard,
  resetStudentDetailsFromClipboard,
} from '~/features/shaladarpan/query'
import { sleep } from '~/utils'
import { createRemoteActions, type RemoteActions } from '~/utils/lib/create-message-listener'
import { completeStudentGeneralProfile } from './profile-update/profile.step-1'
import { getStudentByPen } from './query'

const actions = {
  async completeActiveStudentsGeneralProfile() {
    const students = await getStudentsFromClipboard()

    for (const s of students) {
      if (!/^\d/.test(s.udisePen)) continue

      const udiseStudent = await getStudentByPen(s.udisePen)
      if (udiseStudent.formStatus > 0) continue

      await completeStudentGeneralProfile(udiseStudent, s)
      console.log(`☑️ Updated General Profile for ${s.standard}, ${udiseStudent.studentName}`)
      await sleep(2000)
    }
    console.log('☑️☑️ All done!')
  },
  resetStudentDetailsFromClipboard,
} satisfies RemoteActions

export const { listen: udiseRpcListener, call: udiseRpc } = createRemoteActions('udise', actions, {
  onError(error, actionName) {
    alert(`Failed to call "${actionName}", ${error}`)
  },
})
