import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { DemoNote, useResendEmailVerification } from '@/entities/session'
import type { EmailVerificationDto } from '@/shared/api/contracts'
import { useNow } from '@/shared/lib/useNow'
import { routes } from '@/shared/routes/paths'
import { Button } from '@/shared/ui/form/Button'

interface CheckInboxProps {
  /** The address typed in the form, to which a new link goes. */
  email: string
  sent: EmailVerificationDto
}

/**
 * After the sign-up (ROADMAP decision 128): a link went to the address, which the user opens to
 * verify it before logging in; a new link after a minute. Where no e-mail leaves the server, the
 * link shows here.
 */
export function CheckInbox({ email, sent }: CheckInboxProps) {
  const { t } = useTranslation()
  const resend = useResendEmailVerification()
  const [resendAt, setResendAt] = useState(sent.resendAt)
  const now = useNow(1000)
  const resendIn = Math.max(0, Math.ceil((Date.parse(resendAt) - now) / 1000))

  return (
    <div className="flex flex-col gap-4">
      <p role="status" className="font-sans text-label">
        {t('auth.verifyEmail.sentTo', { destination: sent.destination })}
      </p>
      <p className="font-sans text-data text-secondary">{t('auth.verifyEmail.openIt')}</p>
      {sent.demoLink && (
        <DemoNote>
          <span>{t('auth.verifyEmail.demo')}</span>
          <a href={sent.demoLink} className="text-info underline underline-offset-2">
            {t('auth.verifyEmail.openLink')}
          </a>
        </DemoNote>
      )}
      {resend.isSuccess && (
        <p role="status" className="font-sans text-data text-up">
          {t('auth.verifyEmail.sentAgain')}
        </p>
      )}
      {resend.error && (
        <p role="alert" className="font-sans text-data text-down">
          {resend.error.message}
        </p>
      )}
      <div className="flex items-center justify-between gap-3">
        <Link to={routes.login} className="font-sans text-data text-info hover:underline">
          {t('auth.reset.toLogin')}
        </Link>
        <Button
          variant="link"
          disabled={resendIn > 0 || resend.isPending}
          onClick={() =>
            resend.mutate(
              { email },
              // The server sends none within the minute: the wait starts again either way.
              { onSuccess: () => setResendAt(new Date(Date.now() + 60_000).toISOString()) },
            )
          }
        >
          {resendIn > 0
            ? t('auth.verifyEmail.resendIn', { seconds: resendIn })
            : t('auth.verifyEmail.resend')}
        </Button>
      </div>
    </div>
  )
}
