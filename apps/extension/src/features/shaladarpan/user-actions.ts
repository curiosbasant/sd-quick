import { downloadFile, resolveDocument } from '~/utils'
import { createRemoteActions, type RemoteActions } from '~/utils/lib/create-message-listener'
import { getNavbarItemList, toggleNavbarItemById } from './navbar-item-toggle'
import { makeRequest } from './utils/request'

const actions = {
  getNavbarItemList,
  toggleNavbarItemById,
  async downloadPeeoStudentEnrollment() {
    const peeoOptions = document.querySelector<HTMLSelectElement>('#ddlworkas')?.options
    if (!peeoOptions) return

    let csvStr = 'School Name,Total Boys,Total Girls,Total Students\n'
    for (const opt of peeoOptions) {
      const peeoCode = opt.value
      if (peeoCode === '-1' || peeoCode.startsWith('PEEO')) continue

      const schoolName = opt.textContent.trim()
      const [totalBoys, totalGirls, totalStudents] = await getPeeoEnrollment(peeoCode)
      csvStr += `${schoolName},${totalBoys},${totalGirls},${totalStudents}\n`
    }
    downloadFile(csvStr, 'all-peeo-enrollment.csv')
  },
} satisfies RemoteActions

async function getPeeoEnrollment(peeoCode: string): Promise<[string, string, string]> {
  await makeRequest({ ctl00$ddlworkas: peeoCode })
  const doc = await fetch('GenderWiseSchoolStudentReport.aspx').then(resolveDocument)
  const totalBoys = doc.querySelector('#ContentPlaceHolder1_lbltotal_Boys')?.textContent || '0',
    totalGirls = doc.querySelector('#ContentPlaceHolder1_lbltotal_Girls')?.textContent || '0',
    totalStudents = doc.querySelector('#ContentPlaceHolder1_lbltotal_Stu')?.textContent || '0'
  return [totalBoys, totalGirls, totalStudents]
}

export const { listen: sdRpcListener, call: sdRpc } = createRemoteActions('shaladarpan', actions, {
  onError(error, actionName) {
    alert(`Failed to call "${actionName}", ${error}`)
  },
})
