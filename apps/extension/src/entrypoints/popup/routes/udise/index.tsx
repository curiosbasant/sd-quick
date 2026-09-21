import { createFileRoute } from '@tanstack/react-router'

import { udiseRpc } from '~/features/udise/user-actions'

export const Route = createFileRoute('/udise/')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <main className='p-2'>
      <ul>
        <li>
          <button
            className='w-full rounded-md px-2 py-1 text-start text-sm hover:bg-orange-100'
            onClick={async () => {
              await udiseRpc.resetStudentDetailsFromClipboard()
            }}
            type='button'>
            Reset ShalaDarpan Details
          </button>
        </li>
        <li>
          <button
            className='w-full rounded-md px-2 py-1 text-start text-sm hover:bg-orange-100'
            onClick={async () => {
              await udiseRpc.completeActiveStudentsGeneralProfile()
            }}
            type='button'>
            Complete All General Profile
          </button>
        </li>
      </ul>
    </main>
  )
}
