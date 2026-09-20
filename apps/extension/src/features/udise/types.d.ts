export type UdiseStudent = {
  studentId: number
  studentCodeNat: string
  studentCodeState: string
  schoolId: number
  studentName: string
  gender: number
  genderDesc: string | null
  socCatId: number
  socialCategoryList: unknown | null
  socialCategoryDesc: string | null
  minorityId: number
  minorityDesc: string | null
  uuid: string
  uuidMasked: string | null
  isUuidAvailable: number
  isValidUuid: number
  nameAsUuid: string
  uuidStatus: number
  uuidStatusDesc: string
  uuidValidateRemarks: string
  uuidValidateDate: string
  dob: string
  guardianName: string
  fatherName: string
  motherName: string
  address: string
  pincode: number
  primaryMobile: string
  secondaryMobile: string
  isBplYN: number
  aayBplYN: number
  ewsYN: number
  cwsnYN: number
  natIndYN: number
  motherTongue: number
  motherTongueDesc: string
  email: string
  acYearId: number
  lastYearId: number | null
  lastYearIdDesc: string | null
  classId: number
  classDesc: string
  classPyId: number | null
  classPyDesc: string | null
  sectionDesc: string
  sectionPyDesc: string | null
  sectionId: number
  impairmentType: unknown | null
  disabilityCerti: number
  impairmentPercent: number
  ooscYN: number
  ooscMainstreamedYN: number
  profileStatus: unknown | null
  formStatus: number
  ageCheckSkipped: number
  academicStreamDesc: string | null
  admnNumber: string | null
  isRepeater: number
  inactiveDate: string
  statusId: number
  statusDesc: string
  statusL1Id: number
  statusL1Desc: string | null
  statusL2Id: number
  statusL2Desc: string | null
  isNew: number
  bloodGroup: number
  bloodGroupDesc: string | null
  deleteReason: string | null
  deleteReasonDesc: string | null
  schUdiseCode: string | null
  schoolName: string | null
  yearId: number | null
  studentMovType: number
  lastModifiedOn: string
  lastModifiedBy: string
  apaarIdStatus: string | null
  apaarId: string | null
  apaarIdStatusDesc: string | null
  schoolPY: unknown | null
  mbuStatusDesc: string
  examFormStatus: number
}
