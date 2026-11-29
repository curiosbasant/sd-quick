import type { UdiseStudent } from '~/features/udise/types'
import { handleResult, udisePost } from '~/features/udise/utils/request'

type Step4 = 'vocational'

// Only for class 9 and 10 class
export async function completeStudentVocationalProfile(
  profile: UdiseStudent,
  payload: Record<Step4, string>,
) {
  if (profile.classId !== 9 && profile.classId !== 10) return

  const result = await udisePost(`v2/students/vocational/${profile.studentId}`, {
    schoolId: profile.schoolId,
    vocExposureYn: payload.vocational ? 1 : 2,
    sector: payload.vocational ? 63 : 0,
    jobRole: payload.vocational ? 14 : 0,
    appVocPy: profile.classId === 9 ? 0 : 3, // Not Applicable
    marksObtained: 999, // disabled
  })
  return handleResult(result, '☑️ Vocational Profile Completed!')
}

export async function completeStudentProfilePreview(profile: UdiseStudent) {
  const result = await udisePost(`v2/students/submit/${profile.studentId}`, profile.studentId)
  return handleResult(result, '🎉 Profile completed!')
}
