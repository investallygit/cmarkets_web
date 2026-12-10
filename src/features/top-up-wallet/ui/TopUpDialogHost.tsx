import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import { useTopUpDialog } from '@/entities/wallet'
import { TopUpDialog } from './TopUpDialog'

/**
 * The top-up form, mounted once by the app shell (ROADMAP step 84) and opened through the wallet's
 * store: CFG's balance, or a checkout or a purchase the balance does not cover, whose own dialog
 * stays open beneath it. It closes when the screen changes.
 */
export function TopUpDialogHost() {
  const request = useTopUpDialog((state) => state.request)
  const close = useTopUpDialog((state) => state.close)
  const { pathname } = useLocation()
  const shown = useRef(pathname)
  useEffect(() => {
    if (pathname === shown.current) return
    shown.current = pathname
    close()
  }, [pathname, close])
  return <TopUpDialog request={request} onClose={close} />
}
