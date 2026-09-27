import { readClipboardText } from '~/lib/utils'

export async function getStudentsFromClipboard() {
  const studentProfileRaw =
    localStorage.getItem('sd_student_profiles') || (await resetStudentDetailsFromClipboard())

  const lines = studentProfileRaw.split(navigator.userAgent.includes('Windows') ? '\r\n' : '\n')
  return lines.map(processRow)
}

export async function getStudentDetailByPen(pen: string) {
  let studentData = window.__sd_profiles_cache?.get(pen)
  if (studentData) return studentData

  const studentProfileRaw =
    localStorage.getItem('sd_student_profiles') || (await resetStudentDetailsFromClipboard())
  window.__sd_profiles_cache ??= new Map()

  const lines = studentProfileRaw.split(navigator.userAgent.includes('Windows') ? '\r\n' : '\n')
  const rawRow = lines.find((r) => r.includes(pen))
  if (!rawRow) throw new Error(`ShalaDarpan details for pen ${pen} not found!`)

  studentData = processRow(rawRow)
  window.__sd_profiles_cache.set(pen, studentData)
  return studentData
}

function processRow(rawRow: string) {
  const [
    pen,
    srn,
    doa,
    standard,
    section,
    studentName,
    fName,
    mName,
    gender,
    dob,
    rollNumber,
    category,
    mobileNumber,
    address,
    age,
    schoolDistance,
  ] = rawRow.split('\t')
  if (typeof schoolDistance === 'undefined') throw new Error('Insufficient Row Data')

  return {
    udisePen: pen,
    srn,
    doa: refineDateForUdise(doa),
    standard,
    section,
    studentName,
    fName,
    mName,
    gender,
    dob: refineDateForUdise(dob),
    rollNumber,
    category,
    mobileNumber,
    address,
    age,
    schoolDistance,
  }
}
function refineDateForUdise(date: string) {
  try {
    const [day, month, year] = date.split('-')
    return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year.length === 2 ? '20' + year : year}`
  } catch {
    return ''
  }
}

export async function resetStudentDetailsFromClipboard() {
  const studentProfileRaw = (await readClipboardText()).trim()
  if (!studentProfileRaw) throw new Error('Clipboard is empty!')

  const [shouldBeSr] = studentProfileRaw.split('\t', 1)
  if (
    !/^\d{11}$/.test(shouldBeSr)
    && +!shouldBeSr.startsWith('NA')
    && +!shouldBeSr.startsWith('#N/A')
  )
    throw new Error(`Invalid clipboard data.\n\n${studentProfileRaw.slice(0, 50)}...`)

  localStorage.setItem('sd_student_profiles', studentProfileRaw)
  console.log('ShalaDarpan cache refreshed!')

  window.__sd_profiles_cache = new Map()
  return studentProfileRaw
}
