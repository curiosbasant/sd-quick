import { randomBetween } from '../../../lib/utils/general'
import { completeStudentGeneralProfile } from '../profile-update/profile.step-1'
import { UdiseStudent } from '../types'
import { udiseGet, udisePost } from '../utils/request'

// udisePost('apaar/generate', {
//   studentId: 1109142393,
//   uuid: 'nkVH6NwtLos/xxdd+XLT9Q==',
//   uuidUpdateYN: 1,
//   nameAsUuid: 'BHAWNA', // Student Name
//   consenterRelation: 1, // Guardian Relation
//   consenterName: 'Pukhraj', // Guardian Name
//   idType: 1, // Doc Aadhar
//   idNo: '263538203587', // Guardian Aadhaar number
//   place: 'GSSS Hopardi',
//   date: randomDateBetween(),
//   additionalConsent: null,
//   consentStatus: 1,
// })

fetch('https://sdms.udiseplus.gov.in/p2/api/v2/students/uuid-validate/1112231125/1', {
  headers: {
    accept: 'application/json, text/plain, */*',
    'accept-language': 'en-IN,en;q=0.9,hi;q=0.8',
  },
  referrer: 'https://sdms.udiseplus.gov.in/g2/',
  body: null,
  method: 'GET',
  mode: 'cors',
  credentials: 'include',
})

async function validateAadhar(studentId: string | number) {
  const response = await udiseGet(`v2/students/uuid-validate/${studentId}/1`)
  return response.status
  // if(!response.status) throw new Error(response.error.message)
}

async function generateApaar(
  profile: UdiseStudent,
  payload: { studentAadharNumber: string; guardianName: string; guardianAadharNumber: string },
) {
  let studentNameInAadhar = profile.nameAsUuid
  if (profile.uuidStatus === 0) {
    // Aadhar Verification Pending
    const isVerified = await validateAadhar(profile.studentId)
    if (!isVerified) {
      // process updating GP Aadhar Details
      await completeStudentGeneralProfile(profile, {
        studentAadharNumber: payload.studentAadharNumber,
        studentNameInAadhar: profile.studentName,
      })
      studentNameInAadhar = profile.studentName
    }
  }
  if (profile.uuidStatus === 2) {
    // process updating GP Aadhar Details
  }
  return udisePost('apaar/generate', {
    studentId: profile.studentId,
    uuid: profile.uuid,
    uuidUpdateYN: 1,
    nameAsUuid: studentNameInAadhar,
    consenterRelation: 1, // Guardian Relation
    consenterName: payload.guardianName,
    idType: 1, // Doc Aadhar
    idNo: payload.guardianAadharNumber,
    place: 'GSSS Hopardi',
    date: randomDateSinceLast30Days(),
    additionalConsent: null,
    consentStatus: 1,
  })
}

function randomDateSinceLast30Days() {
  const date = new Date(randomBetween(Date.now() - 30 * 24 * 60 * 60 * 1000, Date.now()))
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' })
}
console.log(randomDateSinceLast30Days())
