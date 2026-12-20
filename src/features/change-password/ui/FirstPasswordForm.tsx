import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { passwordIssues, useChangePassword, useLogout } from '@/entities/session'
import { isApiError } from '@/shared/api'
import { Button } from '@/shared/ui/form/Button'
import { Field } from '@/shared/ui/form/Field'
import { PasswordInput } from '@/shared/ui/form/PasswordInput'

const EMPTY = { current: '', next: '', confirmation: '' }

/**
 * The first login of an account an Admin opened (ROADMAP decision 128): the temporary password of
 * the e-mail, then the user's own twice (PUT /me/password). Once it is saved, /me is read again and
 * the app opens; or the user logs out.
 */
export function FirstPasswordForm() {
  const { t } = useTranslation()
  const change = useChangePassword()
  const logout = useLogout()
  const [form, setForm] = useState(EMPTY)
  const [submitted, setSubmitted] = useState(false)
  const set = (patch: Partial<typeof EMPTY>) => {
    change.reset()
    setForm((current) => ({ ...current, ...patch }))
  }

  const serverErrors = isApiError(change.error, 400) ? (change.error.problem.errors ?? {}) : {}
  const weak = submitted && passwordIssues(form.next).length > 0
  const mismatch = submitted && form.confirmation !== form.next
  const same = submitted && !weak && form.next === form.current

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(true)
        if (passwordIssues(form.next).length > 0 || form.confirmation !== form.next) return
        if (form.next === form.current) return
        change.mutate({ currentPassword: form.current, newPassword: form.next })
      }}
    >
      <Field
        label={t('auth.firstPassword.temporary')}
        error={serverErrors.currentPassword?.[0] && t('settings.security.wrongPassword')}
      >
        <PasswordInput
          value={form.current}
          onChange={(current) => set({ current })}
          autoComplete="current-password"
          autoFocus
        />
      </Field>
      <Field
        label={t('auth.reset.newPassword')}
        hint={t('auth.passwordRule')}
        error={
          weak
            ? t('auth.signUp.errors.password')
            : same
              ? t('auth.firstPassword.same')
              : serverErrors.newPassword?.[0]
        }
      >
        <PasswordInput
          value={form.next}
          onChange={(next) => set({ next })}
          autoComplete="new-password"
        />
      </Field>
      <Field
        label={t('auth.confirmPassword')}
        error={mismatch ? t('auth.signUp.errors.mismatch') : null}
      >
        <PasswordInput
          value={form.confirmation}
          onChange={(confirmation) => set({ confirmation })}
          autoComplete="new-password"
        />
      </Field>
      {change.error && !isApiError(change.error, 400) && (
        <p role="alert" className="font-sans text-label text-down">
          {change.error.message}
        </p>
      )}
      <Button
        type="submit"
        variant="brand"
        size="lg"
        busy={change.isPending}
        disabled={!form.current || !form.next}
      >
        {t('auth.firstPassword.submit')}
      </Button>
      <Button
        variant="link"
        className="self-center"
        busy={logout.isPending}
        onClick={() => logout.mutate('logout')}
      >
        {t('auth.firstPassword.logOut')}
      </Button>
    </form>
  )
}
