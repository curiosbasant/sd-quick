import { getStudentsFromClipboard } from '~/features/shaladarpan/query'
import { getClassStudents, getSchoolId } from '~/features/udise/query'
import { udisePost } from '~/features/udise/utils/request'
import { sleep } from '~/utils/general'

export async function handleAddStudent() {
  const firstClassLabel = document.querySelector<HTMLTableCellElement>(
    '#collapse0 > div > div > table > tbody > tr > td:nth-child(1)',
  )
  if (!firstClassLabel) console.error('school head not found!')
  firstClassLabel?.addEventListener('click', async (ev) => {
    if (ev.altKey) await addStudents()
  })
}

async function addStudents() {
  const udiseStudents = await getClassStudents(1)
  const sdStudents = await getStudentsFromClipboard()

  const studentsAdded = new Set(
    udiseStudents.map((s) => (s.studentName + s.fatherName + s.motherName + s.dob).toLowerCase()),
  )

  for (const s of sdStudents) {
    if (s.standard !== '1') continue

    const key = (s.studentName + s.fName + s.mName + s.dob.replace(/-/g, '/')).toLowerCase()
    if (studentsAdded.has(key)) {
      console.log(`⏭️ Student ${s.studentName} already exists in UDISE+!\n Skipping...`)
      continue
    }

    const result = await udisePost(`https://sdms.udiseplus.gov.in/p2/api/new-admission/AY`, {
      classId: '1',
      schoolId: getSchoolId(),
      sectionId: '1',
      studentName: s.studentName,
      gender: s.gender === 'M' ? '1' : '2',
      dob: s.dob,
      motherName: s.mName,
      fatherName: s.fName,
      guardianName: '',
      uuid: 'dYTFqG+E/ynQ/+xBjkpmJA==', // AADHAR ID 999999999999
      nameAsUuid: '',
      admnStartDate: s.doa,
      studentCodeState: '',
      primaryMobile: s.mobileNumber,
      secondaryMobile: '',
      cwsnYN: 2,
      ageCheckSkipped: 1,
      skipDuplicate: 1,
    })
    if (result.status) {
      console.log(`✅ Added student ${s.studentName} with SRNo ${s.srn}!`)
    } else {
      console.error(
        `❌ Failed to add student ${s.studentName} with SRNo ${s.srn}!\n Terminating...`,
        result,
      )
    }

    await sleep()
  }

  console.log('Adding students:', { sdStudents, s: udiseStudents })
}
