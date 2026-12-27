'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { Checkbox } from '@/registry/radix/ui/checkbox'
import { FileTree, FileTreeFile, FileTreeFolder } from '@/registry/radix/ui/file-tree'

// Util Imports
import { cn } from '@/registry/radix/lib/utils'

type IconNames = { lucide: string; tabler: string; hugeicons: string; phosphor: string; remixicon: string }

type Permission = { id: string; name: string; sensitive?: boolean }

type PermissionGroup = { id: string; name: string; icon: IconNames; permissions: Permission[] }

const groups: PermissionGroup[] = [
  {
    id: 'members',
    name: 'Members',
    icon: {
      lucide: 'UsersIcon',
      tabler: 'IconUsers',
      hugeicons: 'UserMultiple03Icon',
      phosphor: 'UsersIcon',
      remixicon: 'RiGroupLine'
    },
    permissions: [
      { id: 'members.view', name: 'View members' },
      { id: 'members.invite', name: 'Invite members' },
      { id: 'members.roles', name: 'Change roles', sensitive: true },
      { id: 'members.remove', name: 'Remove members', sensitive: true }
    ]
  },
  {
    id: 'projects',
    name: 'Projects',
    icon: {
      lucide: 'LayersIcon',
      tabler: 'IconStack2',
      hugeicons: 'Layers01Icon',
      phosphor: 'StackIcon',
      remixicon: 'RiStackLine'
    },
    permissions: [
      { id: 'projects.view', name: 'View projects' },
      { id: 'projects.create', name: 'Create projects' },
      { id: 'projects.edit', name: 'Edit settings' },
      { id: 'projects.archive', name: 'Archive projects', sensitive: true }
    ]
  },
  {
    id: 'billing',
    name: 'Billing',
    icon: {
      lucide: 'CreditCardIcon',
      tabler: 'IconCreditCard',
      hugeicons: 'CreditCardIcon',
      phosphor: 'CreditCardIcon',
      remixicon: 'RiBankCardLine'
    },
    permissions: [
      { id: 'billing.invoices', name: 'View invoices' },
      { id: 'billing.plan', name: 'Change plan', sensitive: true }
    ]
  },
  {
    id: 'api',
    name: 'API keys',
    icon: {
      lucide: 'KeyRoundIcon',
      tabler: 'IconKey',
      hugeicons: 'Key01Icon',
      phosphor: 'KeyIcon',
      remixicon: 'RiKey2Line'
    },
    permissions: [
      { id: 'api.read', name: 'Read keys' },
      { id: 'api.create', name: 'Create keys' },
      { id: 'api.revoke', name: 'Revoke keys', sensitive: true }
    ]
  }
]

const allPermissions = groups.flatMap(group => group.permissions.map(permission => permission.id))

const viewer = ['members.view', 'projects.view', 'billing.invoices', 'api.read']
const editor = [...viewer, 'members.invite', 'projects.create', 'projects.edit', 'api.create']

const presets = [
  { name: 'Viewer', permissions: viewer },
  { name: 'Editor', permissions: editor },
  { name: 'Admin', permissions: allPermissions }
]

const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every(item => b.includes(item))

const FileTreePermissionsDemo = () => {
  const [saved, setSaved] = useState(editor)
  const [granted, setGranted] = useState(editor)
  const [expanded, setExpanded] = useState(['members', 'projects'])

  const activePreset = presets.find(preset => sameSet(preset.permissions, granted))
  const isDirty = !sameSet(saved, granted)

  const toggle = (ids: string[], on: boolean) =>
    setGranted(current =>
      on ? [...current, ...ids.filter(id => !current.includes(id))] : current.filter(id => !ids.includes(id))
    )

  return (
    <div className='bg-card flex w-full max-w-sm flex-col overflow-hidden rounded-xl border shadow-xs'>
      <div className='flex flex-col gap-2.5 border-b p-3'>
        <div className='flex items-center justify-between'>
          <span className='text-sm font-medium'>Role permissions</span>
          <span className='text-muted-foreground text-xs'>{activePreset ? activePreset.name : 'Custom'}</span>
        </div>
        <div className='bg-muted grid grid-cols-3 gap-1 rounded-lg p-1'>
          {presets.map(preset => (
            <button
              key={preset.name}
              type='button'
              aria-pressed={activePreset === preset}
              onClick={() => setGranted(preset.permissions)}
              className='text-muted-foreground hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground focus-visible:ring-ring/50 rounded-md py-1 text-xs font-medium outline-none focus-visible:ring-2 aria-pressed:shadow-xs'
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>
      <FileTree
        aria-label='Permissions'
        aria-multiselectable='true'
        expanded={expanded}
        onExpandedChange={setExpanded}
        selected={null}
        indent={20}
        className='p-2'
      >
        {groups.map(group => {
          const ids = group.permissions.map(permission => permission.id)
          const count = ids.filter(id => granted.includes(id)).length
          const allOn = count === ids.length

          return (
            <FileTreeFolder
              key={group.id}
              id={group.id}
              name={group.name}
              icon={
                <IconPlaceholder {...group.icon} aria-hidden='true' className='text-muted-foreground size-4 shrink-0' />
              }
              suffix={
                <>
                  <Button
                    variant='ghost'
                    size='xs'
                    tabIndex={-1}
                    aria-label={`${allOn ? 'Revoke' : 'Grant'} all ${group.name.toLowerCase()} permissions`}
                    onClick={event => {
                      event.stopPropagation()
                      toggle(ids, !allOn)
                    }}
                    className='text-muted-foreground hidden h-6 px-1.5 group-hover/file-tree-row:flex group-focus-visible/file-tree-row:flex'
                  >
                    {allOn ? 'None' : 'All'}
                  </Button>
                  <span
                    className={cn(
                      'text-xs tabular-nums',
                      count ? 'text-foreground font-medium' : 'text-muted-foreground'
                    )}
                  >
                    {count}/{ids.length}
                  </span>
                </>
              }
            >
              {group.permissions.map(permission => {
                const isOn = granted.includes(permission.id)

                return (
                  <FileTreeFile
                    key={permission.id}
                    id={permission.id}
                    name={permission.name}
                    aria-checked={isOn}
                    onClick={() => toggle([permission.id], !isOn)}
                    icon={<Checkbox checked={isOn} tabIndex={-1} aria-hidden='true' className='pointer-events-none' />}
                    suffix={
                      permission.sensitive && (
                        <span className='text-xs text-amber-600 dark:text-amber-400'>Sensitive</span>
                      )
                    }
                    className={cn(!isOn && 'text-muted-foreground')}
                  />
                )
              })}
            </FileTreeFolder>
          )
        })}
      </FileTree>
      <div className='flex items-center justify-between gap-2 border-t px-3 py-2.5'>
        <span className='text-muted-foreground text-xs' aria-live='polite'>
          {granted.length} of {allPermissions.length} enabled
        </span>
        <div className='flex gap-1.5'>
          <Button variant='ghost' size='sm' disabled={!isDirty} onClick={() => setGranted(saved)}>
            Reset
          </Button>
          <Button size='sm' disabled={!isDirty} onClick={() => setSaved(granted)}>
            Save
          </Button>
        </div>
      </div>
    </div>
  )
}

export default FileTreePermissionsDemo
