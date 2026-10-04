import { useActionState } from 'react'
import { Button } from '@sd-quick/ui/button'
import { Textarea } from '@sd-quick/ui/textarea'
import { createFileRoute } from '@tanstack/react-router'

import { saveStudentRecords } from '~/features/udise/sd-student-record'

export const Route = createFileRoute('/udise/student-details')({
  component: RouteComponent,
})

async function saveAction(_: any, fd: FormData) {
  const content = fd.get('content') as string

  try {
    await saveStudentRecords(content)
    return { success: true, message: 'Successful' }
  } catch (error) {
    return { success: false, message: String(error) }
  }
}

function RouteComponent() {
  const [state, dispatchAction] = useActionState(saveAction, null)

  return (
    <form className='flex flex-col gap-3' action={dispatchAction}>
      <Textarea name='content' placeholder='Paste your data here...' />
      <Button className='self-end' size='lg' type='submit'>
        Save
      </Button>
      {state && (
        <p className={`text-sm ${state.success ? 'text-green-500' : 'text-destructive'}`}>
          {state.message}
        </p>
      )}
    </form>
  )
}
