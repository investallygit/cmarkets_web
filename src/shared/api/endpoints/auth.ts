import type {
  AccessTokenDto,
  EmailVerificationDto,
  EmailVerificationRequestDto,
  EmailVerifiedDto,
  EmailVerifyRequestDto,
  LoginRequestDto,
  OtpChallengeDto,
  OtpVerifyRequestDto,
  PasswordResetConfirmDto,
  PasswordResetRequestDto,
} from '../contracts'
import { answer, route, send, sendForm } from './define'

/** CMarket.Api/Controllers/Auth: login, one-time code, sign-up, password reset, logout. */
export const authRoutes = {
  login: route('POST', '/auth/login', answer<OtpChallengeDto>()),
  verifyOtp: route('POST', '/auth/otp/verify', answer<AccessTokenDto>()),
  /** Sent by session.ts itself, beneath the client, which renews the token through it. */
  refresh: route('POST', '/auth/refresh', answer<AccessTokenDto>()),
  logout: route('POST', '/auth/logout'),
  resetPassword: route('POST', '/auth/password/reset'),
  register: route('POST', '/auth/register', answer<EmailVerificationDto>()),
  verifyEmail: route('POST', '/auth/email/verify', answer<EmailVerifiedDto>()),
  resendEmailVerification: route('POST', '/auth/email/verification'),
}

/** The login pages call the API without a session; the refresh cookie goes both ways. */
const anonymous = true

export const authApi = {
  login: (request: LoginRequestDto) => send(authRoutes.login, { body: request, anonymous }),
  verifyOtp: (request: OtpVerifyRequestDto) =>
    send(authRoutes.verifyOtp, { body: request, anonymous }),
  logout: () => send(authRoutes.logout, { anonymous }),
  /** First step: a code goes to the address. */
  requestPasswordReset: (request: PasswordResetRequestDto) =>
    send(authRoutes.resetPassword, { body: request, anonymous }),
  /** Second step: the code and the new password. */
  confirmPasswordReset: (request: PasswordResetConfirmDto) =>
    send(authRoutes.resetPassword, { body: request, anonymous }),
  /** A multipart form with the documents; a link then verifies the address (ROADMAP decision 128). */
  register: (form: FormData) => sendForm(authRoutes.register, form, { anonymous }),
  /** The link's id and token: the address is verified, the user may log in. */
  verifyEmail: (request: EmailVerifyRequestDto) =>
    send(authRoutes.verifyEmail, { body: request, anonymous }),
  /** A new link, if a sign-up at the address waits for one: the same answer either way. */
  resendEmailVerification: (request: EmailVerificationRequestDto) =>
    send(authRoutes.resendEmailVerification, { body: request, anonymous }),
}
