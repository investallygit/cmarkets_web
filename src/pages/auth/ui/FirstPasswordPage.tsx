import { useTranslation } from 'react-i18next'
import { FirstPasswordForm } from '@/features/change-password'
import { AuthLayout } from './AuthLayout'

/**
 * Instead of the app, at the first login of an account an Admin opened (ROADMAP decision 128): the
 * temporary password e-mailed to the user gives way to one of their own, at whatever address the
 * login led to, which opens once it is saved.
 */
export function FirstPasswordPage() {
  const { t } = useTranslation()
  return (
    <AuthLayout title={t('auth.firstPassword.title')} subtitle={t('auth.firstPassword.subtitle')}>
      <FirstPasswordForm />
    </AuthLayout>
  )
}
