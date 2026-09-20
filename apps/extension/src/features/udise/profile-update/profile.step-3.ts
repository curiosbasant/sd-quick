import type { UdiseStudent } from '~/features/udise/types'
import { handleResult, udisePost } from '~/features/udise/utils/request'

export type Step3 = 'schoolDistance' | 'age' | 'gender'

export async function completeStudentFacilityProfile(
  profile: UdiseStudent,
  payload: Record<Step3, string>,
) {
  const { heightCm, weightKg } = getRandomHeightWeight(+payload.age, payload.gender as 'M')

  const result = await udisePost(
    `https://sdms.udiseplus.gov.in/p2/api/v2/AY/students/facility/${profile.studentId}`,
    {
      schoolId: profile.schoolId,
      facilityYn: '1',
      facProvided: calculateFacilitiesProvided(
        profile.classId,
        +payload.schoolDistance,
        payload.gender === 'F',
      ),
      facProvidedCwsnYn: 9, // disabled
      facProvidedCwsn: null,
      screenedForSld: 2,
      sldType: 9,
      screenedForAsd: 2,
      screenedForAdhd: 2,
      giftedChildrenYn: '2',
      olympdsNlc: 2,
      nccNssYn: 2,
      digitalCapableYn: +payload.age > 12 ? 1 : 2,
      weightInKg: weightKg,
      heightInCm: heightCm,
      distanceFrmSchool: sdToUdiseDistance(+payload.schoolDistance),
      parentEducation: getRandomParentEducation(),
      motherUuid: '',
      guardianUuid: '',
      stateSpecificUuidType: 2,
      motherUuidUpdateYN: 9,
      guardianUuidUpdateYN: 9,
      fatherUuid: '',
      fatherUuidUpdateYN: 9,
    },
  )
  return handleResult(result, '☑️ Facility Profile Completed!')
}

function calculateFacilitiesProvided(cls: number, schoolDistance: number, isGirl: boolean) {
  // Free Textbooks for all classes
  const facilities = [1]

  // Free Uniform
  if (cls <= 8) facilities.push(2)

  // Free Transport Facility
  if (
    (cls <= 5 && schoolDistance > 1)
    || (6 <= cls && cls <= 8 && schoolDistance > 2)
    || (9 <= cls && cls <= 10 && schoolDistance > 5 && isGirl)
  )
    facilities.push(3)

  // Free Bi-Cycle
  if (cls === 9 && schoolDistance <= 5 && isGirl) facilities.push(4)

  return facilities
}

function sdToUdiseDistance(distance: number) {
  if (distance < 1) return 1
  if (distance < 3) return 2
  if (distance < 5) return 3
  return 4
}

function getRandomParentEducation() {
  const random = Math.random()

  // Cumulative probability thresholds
  if (random < 0.3) return 1 // 0.00 - 0.30 (30%) Primary
  if (random < 0.5) return 2 // 0.30 - 0.50 (20%) Upper Primary
  if (random < 0.65) return 3 // 0.65 - 0.65 (15%) Secondary
  if (random < 0.75) return 4 // 0.65 - 0.75 (10%) Higher Secondary
  if (random < 0.8) return 5 // 0.75 - 0.80 (5%) More than Higher Secondary
  return 6 // 0.80 - 1.00 (20%) No Schooling
}

// Growth data by age and gender (cm and kg)
const GROWTH_MATRIX: [
  mhMin: number,
  mhMax: number,
  mwMin: number,
  mwMax: number,
  fhMin: number,
  fhMax: number,
  fwMin: number,
  fwMax: number,
][] = [
  [102, 115, 14, 21, 100, 112, 13, 20],
  [107, 121, 16, 23, 105, 118, 15, 22],
  [112, 127, 18, 26, 110, 124, 17, 25],
  [117, 132, 20, 30, 115, 130, 19, 29],
  [122, 138, 23, 34, 120, 136, 22, 33],
  [127, 145, 25, 39, 125, 143, 24, 38],
  [133, 152, 28, 44, 130, 150, 28, 44],
  [138, 158, 32, 50, 136, 157, 32, 49],
  [144, 165, 36, 56, 142, 163, 36, 55],
  [150, 171, 41, 62, 147, 165, 41, 58],
  [157, 175, 47, 68, 150, 167, 44, 60],
  [163, 178, 52, 73, 151, 168, 46, 62],
  [166, 180, 55, 75, 152, 169, 47, 63],
  [168, 182, 58, 78, 153, 170, 48, 65],
  [169, 183, 59, 80, 153, 170, 49, 66],
  [170, 184, 60, 82, 153, 171, 50, 67],
  [170, 185, 61, 83, 153, 171, 50, 68],
  [171, 186, 61, 84, 153, 171, 50, 68],
  [171, 187, 62, 85, 153, 172, 50, 69],
  [171, 188, 62, 86, 153, 172, 51, 69],
  [171, 188, 63, 87, 153, 172, 51, 70],
]

function getRandomHeightWeight(age: number, gender?: 'M' | 'F') {
  if (5 > age || age > 25) throw new RangeError('Age must be between 5 and 25 years.')

  const [mhMin, mhMax, mwMin, mwMax, fhMin, fhMax, fwMin, fwMax] = GROWTH_MATRIX[age - 5]
  // Helper to generate a random number within a range
  const random = (min: number, max: number) => Math.round(Math.random() * (max - min) + min)

  switch (gender) {
    case 'M':
      return { heightCm: random(mhMin, mhMax), weightKg: random(mwMin, mwMax) }
    case 'F':
      return { heightCm: random(fhMin, fhMax), weightKg: random(fwMin, fwMax) }
  }
  // Unisex fallback: lower bound of female, upper bound of male
  return { heightCm: random(fhMin, mhMax), weightKg: random(fwMin, mwMax) }
}
