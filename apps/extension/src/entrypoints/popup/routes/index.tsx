import { createFileRoute } from '@tanstack/react-router'

import { sdRpc } from '~/features/shaladarpan/user-actions'

export const Route = createFileRoute('/')({ component: HomePage })

function HomePage() {
  return (
    <main className='p-2'>
      <ul>
        <li>
          <button
            className='w-full rounded-md px-2 py-1 text-start text-sm hover:bg-orange-100'
            onClick={async () => {
              await sdRpc.downloadPeeoStudentEnrollment()
            }}
            type='button'>
            Download All PEEO Students Enrollment
          </button>
        </li>
      </ul>
    </main>
  )
}
