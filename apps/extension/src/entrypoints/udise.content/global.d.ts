import { UdiseStudent } from '~/features/udise/types'

declare global {
  interface Window {
    __udise_student_cache?: Map<string, UdiseStudent>
  }
}
