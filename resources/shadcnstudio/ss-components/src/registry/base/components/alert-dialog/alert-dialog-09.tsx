'use client'

// React Imports
import { useEffect, useState } from 'react'

// Component Imports
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from '@/registry/base/ui/alert-dialog'
import { Button } from '@/registry/base/ui/button'
import { Progress } from '@/registry/base/ui/progress'

const initialUploads = [
  { name: 'launch-video.mp4', progress: 42, step: 4 },
  { name: 'press-kit.zip', progress: 71, step: 6 }
]

const AlertDialogUploadsRunningDemo = () => {
  const [open, setOpen] = useState(false)
  const [uploads, setUploads] = useState(initialUploads)

  const remaining = uploads.filter(upload => upload.progress < 100).length

  useEffect(() => {
    if (!open || remaining === 0) return

    const timer = setInterval(() => {
      setUploads(previous =>
        previous.map(upload => ({ ...upload, progress: Math.min(upload.progress + upload.step, 100) }))
      )
    }, 500)

    return () => clearInterval(timer)
  }, [open, remaining])

  const handleOpenChange = (next: boolean) => {
    if (next) setUploads(initialUploads)
    setOpen(next)
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger render={<Button className='cursor-pointer' variant='outline' />}>
        Close window
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{remaining ? 'Uploads still running' : 'Uploads finished'}</AlertDialogTitle>
          <AlertDialogDescription aria-live='polite'>
            {remaining
              ? `Leaving now cancels ${remaining} ${remaining === 1 ? 'upload' : 'uploads'}.`
              : 'Everything is uploaded. You can close safely.'}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className='flex flex-col gap-3'>
          {uploads.map(upload => (
            <div key={upload.name} className='flex flex-col gap-1.5'>
              <div className='flex items-center justify-between text-xs'>
                <span className='truncate font-medium'>{upload.name}</span>
                <span className='text-muted-foreground tabular-nums'>{upload.progress}%</span>
              </div>
              <Progress value={upload.progress} aria-label={`${upload.name} upload progress`} />
            </div>
          ))}
        </div>
        <AlertDialogFooter>
          <AlertDialogAction
            className='cursor-pointer'
            variant={remaining ? 'destructive' : 'default'}
            onClick={() => setOpen(false)}
          >
            {remaining ? 'Leave anyway' : 'Close'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export default AlertDialogUploadsRunningDemo
