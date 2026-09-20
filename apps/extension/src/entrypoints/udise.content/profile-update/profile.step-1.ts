import type { UdiseStudent } from '~/features/udise/types'
import { handleResult, udisePost } from '~/features/udise/utils/request'
import { sleep } from '~/utils'

export type Step1 = 'fName' | 'mName' | 'dob' | 'gender' | 'mobileNumber' | 'address' | 'category'

export async function completeStudentGeneralProfile(
  profile: UdiseStudent,
  payload: Record<Step1, string>,
) {
  const result = await abc(profile, payload)
  return handleResult(result, '☑️ General Profile Completed!')
}

async function abc(profile: UdiseStudent, payload: Record<Step1, string>) {
  const options = {
    classId: profile.classId,
    sectionId: profile.sectionId,
    studentId: profile.studentId,
    schoolId: profile.schoolId,
    gender: getMatchingPosition(['M', 'F', 'T'], profile.gender, payload.gender),
    dob: payload.dob || profile.dob,
    motherName: payload.mName || profile.motherName,
    fatherName: payload.fName || profile.fatherName,
    guardianName: profile.guardianName,
    address: payload.address || profile.address,
    pincode: profile.pincode,
    primaryMobile: payload.mobileNumber || profile.primaryMobile,
    secondaryMobile:
      payload.mobileNumber && payload.mobileNumber === profile.primaryMobile ?
        profile.secondaryMobile
      : profile.primaryMobile === '9999999999' ? ''
      : profile.primaryMobile,
    email: profile.email,
    motherTongue: profile.motherTongue || 56, // marwari
    socCatId: getMatchingPosition(['GEN', 'SC', 'ST', 'OBC'], profile.socCatId, payload.category),
    minorityId: profile.minorityId,
    isBplYN: profile.isBplYN,
    aayBplYN: profile.aayBplYN,
    ewsYN: profile.ewsYN,
    cwsnYN: profile.cwsnYN,
    natIndYN: 1, // treat all students as indian national
    natOtherCountry: null,
    impairmentType: profile.impairmentType,
    impairmentPercent: profile.impairmentPercent,
    disabilityCerti: profile.disabilityCerti,
    ooscMainstreamedYN: profile.ooscMainstreamedYN,
    ooscYN: profile.ooscYN,
    studentCodeState: profile.studentCodeState,
    bloodGroup: profile.bloodGroup || 9, // under investigation
    ageCheckSkipped: profile.ageCheckSkipped,
    uuid: '',
    nameAsUuid: '',
    uuidUpdateYN: 2, //
    certifiedCheckCount: 0, //
  }

  const makeRequest = (overrides?: Partial<typeof options>) =>
    udisePost(
      `https://sdms.udiseplus.gov.in/p2/api/cy/students/${profile.studentId}`,
      overrides ? { ...options, ...overrides } : options,
    )

  let result = await makeRequest()
  if (result.status) return result

  switch (result.error.type) {
    // AADHAAR number cannot be modified as the APAAR ID has already been generated or a request for its generation has been submitted (ER1043)
    case 'apaar_gen_error': {
      await sleep(2000)
      result = await makeRequest({ dob: profile.dob })
      if (result.status) return result
      throw new Error(result.error.message)
    }

    // Mobile/alternate number is already registered with 5 students. Please use correct parent/student mobile number to proceed (ER1065)
    case 'error_duplicate_student_mobile_maximum_use': {
      for (const retryOption of [
        { secondaryMobile: '' }, // try clearing secondary mobile
        {
          // try not to change the mobile numbers
          primaryMobile: profile.primaryMobile,
          secondaryMobile: profile.secondaryMobile,
        },
        { primaryMobile: '9999999999', secondaryMobile: '' }, // try with dummy number
      ]) {
        await sleep(2000)
        result = await makeRequest(retryOption)
        if (result.status) return result
      }
      throw new Error(result.error.message)
    }

    default:
      throw new Error(result.error.message)
  }
}

function getMatchingPosition<T>(list: T[], defaultValue: number, value?: T) {
  if (!value) return defaultValue
  const idx = list.indexOf(value)
  return idx === -1 ? defaultValue : idx + 1
}
