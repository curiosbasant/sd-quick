import type { UdiseStudent } from '~/features/udise/types'
import { handleResult, requestWithFallbacks, udiseGet } from '~/features/udise/utils/request'
import { getSessionStartDate } from '../query'

type Step2 = 'srn' | 'doa' | 'rollNumber'

export async function completeStudentEnrolmentProfile(
  profile: UdiseStudent,
  payload: Record<Step2, string>,
) {
  if (!payload.rollNumber) throw new Error('No roll number assigned!')
  const result = await abc(profile, payload)
  return handleResult(result, '☑️ Enrolment Profile Completed!')
}

async function abc(profile: UdiseStudent, payload: Record<Step2, string>) {
  const result = await udiseGet<any>(`v2/students/enrolment/${profile.studentId}`)
  if (!result.status) return result

  const { attendancePy, classPY, enrStatusPY, examMarksPy, examResultPy } = result.data
  return requestWithFallbacks(
    `v2/students/enrolment/${profile.studentId}`,
    {
      academicStream: profile.classId > 10 ? 1 : 0, // arts
      admnNumber: payload.srn,
      admnStartDate: payload.doa || getSessionStartDate(),
      rollNumber: payload.rollNumber,
      // previous year study status
      ...(enrStatusPY === 0 && profile.classId === 1 ?
        { enrStatusPY: 4 } // Not Studying,
      : {
          attendancePy,
          classPY, // class of previous year
          enrStatusPY,
          examMarksPy,
          examResultPy,
        }),
      schoolId: profile.schoolId,
      studentId: profile.studentId,
      moiId: 4, // medium of instruction, hindi
      academicCourse: 0,
      ...getSubjects(profile.classId),
      certifiedCheckCount: 0,
    },
    {
      // Student belongs to your school in previous academic year
      form_validation_error: [{ enrStatusPY: 1 }],
    },
  ).then((results) => results.at(-1)!)
}

const getSubjects = (classNum: number) => {
  switch (classNum) {
    case 1:
    case 2:
      return {
        languageGroup: 1001, // hindi_english
        optionalSubject: [],
        foreignSubject: [],
        mandatorySubject: [401], // maths
        languageSubGroup: [],
        coCurricularSubject: [],
      }
    case 3:
    case 4:
    case 5:
      return {
        languageGroup: 1001, // hindi_english
        optionalSubject: [],
        foreignSubject: [],
        mandatorySubject: [401, 403], // maths, evs
        languageSubGroup: [],
        coCurricularSubject: [418, 423],
      }
    case 6:
    case 7:
    case 8:
      return {
        languageGroup: 1006, // hindi_english_sanskrit
        optionalSubject: [],
        foreignSubject: [],
        mandatorySubject: [401, 402, 404], // maths, sci, sst
        languageSubGroup: [],
        coCurricularSubject: [418, 420, 423], // art, work edu, phy
      }
    case 9:
    case 10:
      return {
        subject1: 629,
        subject2: 612,
        subject3: 637,
        subject4: 402,
        subject5: 404,
        subject6: 401,
        subject7: '',
      }
    case 11:
    case 12:
      return {
        subject1: 629,
        subject2: 612,
        subject3: 603,
        subject4: 601,
        subject5: 1753,
        subject6: '',
      }
  }
}
