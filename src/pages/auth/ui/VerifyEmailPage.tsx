import { CircleCheck, CircleX } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router'
import { useVerifyEmail } from '@/entities/session'
import { isApiError } from '@/shared/api'
import { routes } from '@/shared/routes/paths'
import { ButtonLink } from '@/shared/ui/form/Button'
import { PanelLoading } from '@/shared/ui/StatusViews'
import { AuthLayout } from './AuthLayout'

/**
 * /verify-email?id=…&token=…, the link of the sign-up's e-mail (ROADMAP decision 128): the address
 * is verified once, then the user logs in with it. The token leaves the address bar as soon as it
 * is read. The link opens no session: it only verifies.
 */
export function VerifyEmailPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [link] = useState(() => ({
    id: searchParams.get('id') ?? '',
    token: searchParams.get('token') ?? '',
  }))
  const verify = useVerifyEmail()
  const started = useRef(false)

  useEffect(() => {
    // Once, even when React runs the effect twice in development: the link works once.
    if (started.current) return
    started.current = true
    navigate({ search: '' }, { replace: true })
    if (link.id && link.token) verify.mutate(link)
  }, [link, navigate, verify])

  const missing = !link.id || !link.token
  const failed = missing || verify.isError
  const loginTo = verify.data
    ? `${routes.login}?email=${encodeURIComponent(verify.data.email)}`
    : routes.login

  return (
    <AuthLayout title={t('auth.verifyEmail.title')}>
      {!failed && !verify.isSuccess && <PanelLoading />}
      {verify.isSuccess && (
        <p role="status" className="flex items-start gap-2 font-sans text-label">
          <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-up" />
          {t('auth.verifyEmail.verified')}
        </p>
      )}
      {failed && (
        <p role="alert" className="flex items-start gap-2 font-sans text-label">
          <CircleX aria-hidden className="mt-0.5 size-4 shrink-0 text-down" />
          {missing ||
          isApiError(verify.error, 410) ||
          isApiError(verify.error, 400) ||
          isApiError(verify.error, 429)
            ? t('auth.verifyEmail.invalid')
            : verify.error?.message}
        </p>
      )}
      {(verify.isSuccess || failed) && (
        <ButtonLink to={loginTo} variant="brand" size="lg">
          {t('auth.login.submit')}
        </ButtonLink>
      )}
    </AuthLayout>
  )
}
