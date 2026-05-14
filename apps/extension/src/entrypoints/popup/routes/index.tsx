import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({ component: HomePage })

function HomePage() {
  return (
    <main className='p-2'>
      <h1>Home Page</h1>
    </main>
  )
}
