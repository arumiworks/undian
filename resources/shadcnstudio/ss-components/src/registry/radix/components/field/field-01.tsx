// Component Imports
import { Field, FieldDescription, FieldLabel } from '@/registry/radix/ui/field'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/registry/radix/ui/input-group'

const FieldInsetLabelDemo = () => {
  return (
    <Field className='w-full max-w-xs'>
      <InputGroup className='h-auto'>
        <InputGroupAddon align='block-start' className='pb-0'>
          <FieldLabel htmlFor='inset-full-name' className='text-muted-foreground text-xs'>
            Full name
          </FieldLabel>
        </InputGroupAddon>
        <InputGroupInput id='inset-full-name' defaultValue='Priya Raman' autoComplete='name' className='pt-0' />
      </InputGroup>
      <FieldDescription>As it appears on your ID.</FieldDescription>
    </Field>
  )
}

export default FieldInsetLabelDemo
