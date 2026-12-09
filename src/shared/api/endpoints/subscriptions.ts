import type {
  BillingCycle,
  CheckoutDto,
  CheckoutRequestDto,
  InvoiceDto,
  PaymentDto,
  PaymentInformationDto,
  PaymentInformationInput,
  PaymentOptionsDto,
  PlanChangeProrationDto,
  PlanDto,
  SubscriptionDto,
} from '../contracts'
import { answer, route, send, sendBlob } from './define'

/** CMarket.Api/Controllers/Subscriptions: the plan, the checkout, payments and invoices. */
export const subscriptionsRoutes = {
  current: route('GET', '/subscription', answer<SubscriptionDto>()),
  plans: route('GET', '/subscription/plans', answer<PlanDto[]>()),
  proration: route('GET', '/subscription/proration', answer<PlanChangeProrationDto>()),
  checkout: route('POST', '/subscription/checkout', answer<CheckoutDto>()),
  payment: route('GET', '/payments/{id}', answer<PaymentDto>()),
  paymentOptions: route('GET', '/payments/options', answer<PaymentOptionsDto>()),
  cancelPayment: route('POST', '/payments/{id}/cancel', answer<PaymentDto>()),
  paymentInformation: route('GET', '/payments/information', answer<PaymentInformationDto>()),
  savePaymentInformation: route('PUT', '/payments/information', answer<PaymentInformationDto>()),
  invoices: route('GET', '/invoices', answer<InvoiceDto[]>()),
  invoicePdf: route('GET', '/invoices/{id}/pdf', answer<Blob>()),
}

export const subscriptionsApi = {
  /** The plan that covers the user; 404 when none does. */
  current: (signal?: AbortSignal) => send(subscriptionsRoutes.current, { signal }),
  /** The plans the user may choose. */
  plans: (signal?: AbortSignal) => send(subscriptionsRoutes.plans, { signal }),
  /** Every plan, without the session: the home page shows the same to everyone. */
  publicPlans: (signal?: AbortSignal) =>
    send(subscriptionsRoutes.plans, { signal, anonymous: true }),
  /**
   * What choosing the plan does today (ROADMAP decision 7): the days left of the plan in force buy
   * days of it, or a full period is paid at once.
   */
  proration: (planId: string, billingCycle: BillingCycle, signal?: AbortSignal) =>
    send(subscriptionsRoutes.proration, { query: { planId, billingCycle }, signal }),
  /**
   * The days left of the plan in force pay for the new one, which applies at once; otherwise a
   * bank transfer changes the plan at once, a card or mobile money payment is followed.
   */
  checkout: (request: CheckoutRequestDto) => send(subscriptionsRoutes.checkout, { body: request }),
  /** A payment's status, asked again while pending (a plan's, a publication's). */
  payment: (id: string, signal?: AbortSignal) =>
    send(subscriptionsRoutes.payment, { params: { id }, signal }),
  /**
   * The methods a checkout and a purchase offer, and how mobile money is paid: approved on the
   * phone, or sent to one of CMarket's numbers (ROADMAP step 81).
   */
  paymentOptions: (signal?: AbortSignal) => send(subscriptionsRoutes.paymentOptions, { signal }),
  /** Gives up a payment by mobile money transfer still waiting, before the money is sent. */
  cancelPayment: (id: string) => send(subscriptionsRoutes.cancelPayment, { params: { id } }),
  /** What the clients pay to (ADMCFG, ROADMAP step 82): the Payment admin's and the Admin's. */
  paymentInformation: (signal?: AbortSignal) =>
    send(subscriptionsRoutes.paymentInformation, { signal }),
  /** The numbers and the bank account as a whole, each change in the audit log. */
  savePaymentInformation: (input: PaymentInformationInput) =>
    send(subscriptionsRoutes.savePaymentInformation, { body: input }),
  /** Newest first. */
  invoices: (signal?: AbortSignal) => send(subscriptionsRoutes.invoices, { signal }),
  invoicePdf: (id: string) => sendBlob(subscriptionsRoutes.invoicePdf, { params: { id } }),
}
