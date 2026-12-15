const sdStudentRecordsStore = storage.defineItem<string[], { lastModified: number }>(
  'local:sd-student-records',
  { fallback: [] },
)

export async function saveStudentRecords(studentRecordsRaw: string) {
  let records = studentRecordsRaw.split('\n').filter((row) => row.length > 10)

  // remove header if exists
  if (records[0].includes('SRNO')) records.splice(0, 1)

  let shouldBePen = records[0].split('\t', 1)[0]?.trim()
  if (shouldBePen === 'TRUE' || shouldBePen === 'FALSE') {
    records = records.map((row) => row.slice(row[0] === 'T' ? 5 : 6))
    shouldBePen = records[0].split('\t', 1)[0]?.trim()
  }

  if (
    !/^\d{11}$/.test(shouldBePen)
    && !shouldBePen.startsWith('NA')
    && !shouldBePen.startsWith('#N/A')
  )
    throw new Error(`Invalid student records format.\n\n${studentRecordsRaw.slice(0, 50)}...`)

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
    address: address.replace(/[^a-zA-Z0-9\s\-_/(),]/g, ''), // remove special characters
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
