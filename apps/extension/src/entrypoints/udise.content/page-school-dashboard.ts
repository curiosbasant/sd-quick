import {
  convertSectionNameToId,
  getClassStudents,
  getPrePrimaryClassIdByName,
  getSchoolId,
  getSessionStartDate,
} from '~/features/udise/query'
import { getSavedStudentsDetail } from '~/features/udise/sd-student-record'
import { requestWithFallbacks } from '~/features/udise/utils/request'
import { sleep } from '~/lib/utils'

export function schoolDashboardPage() {
  // View Section Wise
  document.querySelector<HTMLElement>('#v-pills-messages-tab')?.click()

  const addStudentButtons = document.querySelectorAll<HTMLElement>(
    'app-school-dashboard-cy a.ng-star-inserted',
  )
  // Override "Add Student" Button
  addStudentButtons.forEach((elem) => {
    elem.addEventListener('click', handleAddStudent, { capture: true })
  })

  return () => {
    addStudentButtons.forEach((elem) => {
      elem.removeEventListener('click', handleAddStudent, { capture: true })
    })
  }
}

function handleAddStudent(ev: PointerEvent) {
  if (!ev.altKey) return
  ev.preventDefault()
  ev.stopImmediatePropagation()
  const currentRow = (ev.currentTarget as HTMLElement)?.closest('tr')
  const className = currentRow?.firstElementChild?.textContent.trim()
  const classId = className && (className === 'I' ? '1' : getPrePrimaryClassIdByName(className))
  if (!classId) throw new Error('Class name not detected')

  const sectionName = currentRow?.firstElementChild?.nextElementSibling?.textContent.trim()[0]
  return addAllStudentsInClass(classId, sectionName || 'A')
}

async function addAllStudentsInClass(classId: string | number, section: string) {
  const sdStudents = await getSavedStudentsDetail()
  const udiseStudents = await getClassStudents(classId)

  const studentsAdded = new Set(
    udiseStudents.map((s) => (s.studentName + s.fatherName + s.motherName + s.dob).toLowerCase()),
  )

  console.log('Adding students:', { sdStudents, s: udiseStudents })

  for (const s of sdStudents) {
    if (s.udisePen || (s.standard !== classId && s.section !== section)) continue

    const key = (s.studentName + s.fName + s.mName + s.dob.replace(/-/g, '/')).toLowerCase()
    if (studentsAdded.has(key)) {
      console.log(`⏭️ Student ${s.studentName} already exists in UDISE+!\n Skipping...`)
      continue
    }

    await sleep(1500)
    const results = await requestWithFallbacks(
      'https://sdms.udiseplus.gov.in/p2/api/new-admission/AY',
      {
        classId,
        schoolId: getSchoolId(),
        sectionId: convertSectionNameToId(section),
        studentName: s.studentName,
        gender: s.gender === 'M' ? '1' : '2',
        dob: s.dob,
        motherName: s.mName,
        fatherName: s.fName,
        guardianName: '',
        uuid: 'dYTFqG+E/ynQ/+xBjkpmJA==', // AADHAR ID 999999999999
        nameAsUuid: '',
        admnStartDate: s.doa || getSessionStartDate(),
        studentCodeState: '',
        primaryMobile: s.mobileNumber,
        secondaryMobile: '',
        cwsnYN: 2,
        ageCheckSkipped: 1,
        skipDuplicate: 1,
      },
      {
        error_duplicate_student_mobile_maximum_use: [{ primaryMobile: '9999999999' }],
      },
    )
    const result = results.at(-1)
    if (result?.status) {
      console.log(`✅ Added student ${s.studentName} with SRNo ${s.srn}!`)
    } else {
      console.error(
        `❌ Failed to add student ${s.studentName} with SRNo ${s.srn}!\n Terminating...\nReason: `,
        result?.error.message,
      )
    }
  }
}
