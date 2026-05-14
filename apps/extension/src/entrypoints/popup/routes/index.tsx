import { createFileRoute } from '@tanstack/react-router'

import { sendMessage } from '~/utils/messaging'

export const Route = createFileRoute('/')({ component: HomePage })

function HomePage() {
  return (
    <main className='p-2'>
      <ul>
        <li>
          <button
            className='w-full rounded-md px-2 py-1 text-start text-sm hover:bg-orange-100'
            onClick={async () => {
              const [tab] = await browser.tabs.query({ active: true, currentWindow: true })
              await sendMessage('allPeeoEnrollment', undefined, tab.id)
            }}
            type='button'>
            Download All PEEO Students Enrollment
          </button>
        </li>
      </ul>
    </main>
  )
}
