const sdStudentRecordsStore = storage.defineItem<string[], { lastModified: number }>(
  'local:sd-student-records',
  { fallback: [] },
)

export async function saveStudentRecords(studentRecordsRaw: string) {
  const shouldBePen = studentRecordsRaw.split('\t', 1)[0]?.trim()
  if (
    !/^\d{11}$/.test(shouldBePen)
    && !shouldBePen.startsWith('NA')
    && !shouldBePen.startsWith('#N/A')
  )
    throw new Error(`Invalid student records format.\n\n${studentRecordsRaw.slice(0, 50)}...`)

  const records = studentRecordsRaw.split('\n')
  await Promise.all([
    sdStudentRecordsStore.setValue(records),
    sdStudentRecordsStore.setMeta({ lastModified: Date.now() }),
  ])
}

export async function getSavedStudentsDetail() {
  const records = await getSdData()
  return records.map(parseStudentRecord)
}

export async function getStudentDetailByPen(pen: string) {
  const records = await getSdData()

  const rawRow = records.find((r) => r.includes(pen))
  if (!rawRow) throw new Error(`ShalaDarpan details for pen ${pen} not found!`)

  return parseStudentRecord(rawRow)
}

async function getSdData() {
  const [rows, meta] = await Promise.all([
    sdStudentRecordsStore.getValue(),
    sdStudentRecordsStore.getMeta(),
  ])

  if (!rows.length) {
    alert('No SD Data Found')
  } else if (meta.lastModified && Date.now() - meta.lastModified > 12 * 60 * 60 * 1000) {
    // 12hrs
    const verified = confirm(
      'You are working with stale data, please confirm if the data is still valid!',
    )
    if (!verified) return []
    sdStudentRecordsStore.setMeta({ lastModified: Date.now() })
  }
  return rows
}

function parseStudentRecord(rawRow: string) {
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
    religion,
    mobileNumber,
    address,
    age,
    schoolDistance,
    vocational,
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
    religion,
    mobileNumber,
    address,
    age,
    schoolDistance,
    vocational,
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
