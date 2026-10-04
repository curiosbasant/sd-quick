import { createFileRoute, Link } from '@tanstack/react-router'

import { udiseRpc } from '~/features/udise/user-actions'

export const Route = createFileRoute('/udise/')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <ul>
      <li>
        <Link
          to='/udise/student-details'
          className='block rounded-md px-2 py-1 text-start text-sm hover:bg-orange-100'>
          Update Students Details
        </Link>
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
  )
}
