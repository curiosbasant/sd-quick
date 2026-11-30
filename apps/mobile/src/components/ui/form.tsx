import { createContext, PropsWithChildren, use } from 'react'
import { TextInputProps, TextInput } from 'react-native'
import { Button, ButtonProps } from './button'

export const FormContext = createContext<{ onSubmit: () => void }>({ onSubmit: () => {} })

export function Form(props: PropsWithChildren<{ onSubmit: () => void }>) {
  return <FormContext value={{ onSubmit: props.onSubmit }}>{props.children}</FormContext>
}

Form.Input = (props: TextInputProps & { name: string; type: 'text' | 'email' | 'password' }) => {
  const { onSubmit } = use(FormContext)
  return <TextInput {...props} />
}

Form.Button = (props: ButtonProps & { name: string }) => {
  const { onSubmit } = use(FormContext)
  return <Button onPress={onSubmit} {...props} />
}
