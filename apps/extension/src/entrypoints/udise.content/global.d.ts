import { Step1 } from '~/features/udise/profile-update/profile.step-1'
import { Step2 } from '~/features/udise/profile-update/profile.step-2'
import { Step3 } from '~/features/udise/profile-update/profile.step-3'
import { UdiseStudent } from '~/features/udise/types'

declare global {
  interface Window {
    __sd_profiles_cache?: Map<string, Record<Step1 | Step2 | Step3 | 'studentName', string>>
    __udise_student_cache?: Map<string, UdiseStudent>
  }
}
