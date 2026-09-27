import { createFileRoute, Link, redirect } from '@tanstack/react-router'

import { sdRpc } from '~/features/shaladarpan/user-actions'
import { getActiveTab } from '~/lib/utils/extension'

export const Route = createFileRoute('/')({
  async beforeLoad({}) {
    const { url: tabUrl } = await getActiveTab()
    if (tabUrl?.includes('udise')) throw redirect({ to: '/udise' })
  },
  component: HomePage,
})

function HomePage() {
  return (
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
      <li>
        <Link
          to='/config-header-navbar'
          className='block rounded-md px-2 py-1 text-start text-sm hover:bg-orange-100'>
          Configure Header Navbar
        </Link>
      </li>
    </ul>
  )
}
