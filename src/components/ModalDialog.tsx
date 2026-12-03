import { useEffect, useId, useRef, type MouseEvent, type ReactNode } from 'react'

type ModalDialogProps = {
  className: string
  title: string
  children: ReactNode
  onClose: () => void
}

function isBackdropEvent(event: MouseEvent<HTMLDialogElement>): boolean {
  if (event.target !== event.currentTarget) return false
  const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect()
  return event.clientX < left || event.clientX >= right ||
    event.clientY < top || event.clientY >= bottom
}

export function ModalDialog({ className, title, children, onClose }: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const startedOnBackdrop = useRef(false)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    return () => {
      if (dialog.open) dialog.close()
    }
  }, [])

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    const shouldClose = startedOnBackdrop.current && isBackdropEvent(event)
    startedOnBackdrop.current = false
    if (shouldClose) onClose()
  }

  return (
    <dialog
      className={className}
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onPointerDown={(event) => {
        if (event.isPrimary) startedOnBackdrop.current = isBackdropEvent(event)
      }}
      onPointerCancel={(event) => {
        if (event.isPrimary) startedOnBackdrop.current = false
      }}
      onClick={handleBackdropClick}
    >
      <div className="modal-dialog-content">
        <header className="modal-dialog-header">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="dialog-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
