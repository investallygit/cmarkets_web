import { FlaskConical } from 'lucide-react'
import type { ReactNode } from 'react'

/**
 * Where no e-mail leaves the server (development, the demo site), the secret an e-mail would have
 * carried, shown so that testers go on without a mailbox (ROADMAP decision 128): a sign-up's link,
 * a temporary password. The server sends it only then.
 */
export function DemoNote({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-2 border border-dashed border-warning/50 px-2 py-1.5 font-sans text-data text-secondary">
      <FlaskConical aria-hidden className="mt-0.5 size-3.5 shrink-0 text-warning" />
      <div className="flex min-w-0 flex-col gap-1">{children}</div>
    </div>
  )
}
