import type { UdiseStudent } from './types'
import { udiseGet } from './utils/request'

export function getSchoolId(): string | null {
  const raw = sessionStorage.getItem('userDetails')
  return raw && JSON.parse(raw)?.userRegionId
}

export function getSessionStartDate() {
  const raw = sessionStorage.getItem('commonDetails')
  const sessionStartDate = raw && JSON.parse(raw)?.sessionStartDate
  if (typeof sessionStartDate === 'string') return sessionStartDate
  throw new Error('SessionStartDate not found')
}

export function getPrePrimaryClassIdByName(className: string) {
  const raw = sessionStorage.getItem('commonDetails')
  const prePrimaryClasses = raw && JSON.parse(raw)?.prePrimaryClasses
  if (typeof prePrimaryClasses !== 'object') throw new Error('prePrimaryClasses not found')
  return Object.entries(prePrimaryClasses).find(([, value]) => value === className)?.[0]
}

export function convertSectionNameToId(sectionName: string) {
  return sectionName.charCodeAt(0) - 'A'.charCodeAt(0) + 1
}

export async function getAllActiveStudents() {
  const result = await udiseGet<UdiseStudent[]>(
    `https://sdms.udiseplus.gov.in/p2/api/cy/students/all/${getSchoolId()}`,
  )
  if (result.status) return result.data
  throw new Error(`Failed to get all active students!`)
}

export async function getClassStudents(cls: number | string) {
  const result = await udiseGet<UdiseStudent[]>(
    `https://sdms.udiseplus.gov.in/p2/api/cy/students/${getSchoolId()}/${cls}`,
  )
  if (result.status) return result.data
  throw new Error(`Failed to get class students!`)
}

export async function getStudentByPen(pen: string) {
  const cacheSize = window.__udise_student_cache?.size ?? 0
  if (cacheSize === 0) await cacheAllActiveStudents()

  const student = window.__udise_student_cache?.get(pen)
  if (student) return student

  throw new Error(`Failed to get student by pen ${pen}`)
}

async function cacheAllActiveStudents() {
  const activeStudents = await getAllActiveStudents()
  window.__udise_student_cache = new Map()
  for (const student of activeStudents) {
    window.__udise_student_cache.set(student.studentCodeNat, student)
  }
}
