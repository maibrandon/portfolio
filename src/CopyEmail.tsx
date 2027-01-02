import envelope from './assets/social/email.svg?inline'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

const email = 'bmai6734@gmail.com'

export function CopyEmail() {
  const [notice, setNotice] = useState<{ copied: boolean } | null>(null)
  useEffect(() => {
    if (!notice?.copied) return
    const timer = window.setTimeout(() => setNotice(null), 3200)
    return () => window.clearTimeout(timer)
  }, [notice])

  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setNotice({ copied: true })
    } catch {
      setNotice({ copied: false })
    }
  }

  return (
    <>
      <button
        type="button"
        className="copy-email"
        aria-label="Copy email address"
        title="Copy email address"
        onClick={copy}
      >
        <img src={envelope} width="19" height="19" alt="" />
      </button>
      {createPortal(
        <div role="status" className="email-notice" aria-atomic="true">
          {notice &&
            (notice.copied ? (
              'Email has been copied to your clipboard!'
            ) : (
              <>
                <span>
                  Copy manually
                  <br />
                  <strong>{email}</strong>
                </span>
                <button type="button" onClick={() => setNotice(null)}>
                  Close
                </button>
              </>
            ))}
        </div>,
        document.body,
      )}
    </>
  )
}
