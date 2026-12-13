import type { CurrencyCode, IsoDate, IsoDateTime } from './common'
import type { ClientAccountType, ModuleCode } from './me'
import type { CardOfferDto } from './wallet'
import type {
  MobileMoneyOperator,
  PaymentDto,
  ReceivingNumberDto,
  TransferDetailsDto,
} from './research'

export type BillingCycle = 'monthly' | 'yearly'

/** GET /subscription/plans: prices per user, excluding VAT. */
export interface PlanDto {
  id: string
  name: string
  modules: ModuleCode[]
  monthlyPrice: number
  yearlyPrice: number
  currency: CurrencyCode
  taxRatePct: number
  /** Account types that may choose it, such as the student plan. */
  accountTypes: ClientAccountType[]
}

/**
 * A failed renewal is tried again for 7 days, the plan in force meanwhile; an Admin's suspension
 * cuts the modules at once (ROADMAP decision 7).
 */
export type SubscriptionStatus = 'trial' | 'active' | 'paymentFailed' | 'suspended' | 'expired'

/** GET /subscription: the plan that covers the user, their own or their organisation's; 404 for none. */
export interface SubscriptionDto {
  planId: string
  status: SubscriptionStatus
  modules: ModuleCode[]
  /** null during the free trial. */
  billingCycle: BillingCycle | null
  /** First day after the trial or the period paid: the plan renews, or the trial ends, then. */
  periodEnd: IsoDate
  /** Users covered: the user, or the organisation's members. */
  seats: number
  payer: 'user' | 'organization'
  /** The user's own plan, or the organisation's for its administrators. */
  canManage: boolean
  /** An invoice still to pay by bank transfer. */
  dueInvoiceId: string | null
  /** The plan's name, the one given by agreement included, which the plans of the account omit. */
  planName: string
}

export type CheckoutMethod = 'balance' | 'card' | 'mobileMoney' | 'transfer'

/**
 * GET /payments/options (ROADMAP step 81): the methods a checkout and a purchase offer, and how
 * mobile money is paid: approved on the phone ('prompt'), or sent by the payer to one of CMarket's
 * `numbers` ('transfer'), which a payment waits for `transferWindowHours` at most.
 */
export interface PaymentOptionsDto {
  methods: CheckoutMethod[]
  mobileMoney: 'prompt' | 'transfer'
  numbers: ReceivingNumberDto[]
  transferWindowHours: number
  /** Mobile money confirms by itself, as on the demo site (ROADMAP step 82): no money is sent. */
  simulated: boolean
  /** How long a payment by bank transfer waits for the payments team to see it (ROADMAP step 83). */
  bankTransferWindowHours: number
  /**
   * The card through the Payment Hub, on Stripe's page (ROADMAP step 88): the least and the most
   * it pays; null when the card is not offered so.
   */
  card: CardOfferDto | null
}

/** CMarkets' bank account for the invoices due by transfer, as an Admin entered it. */
export interface BankAccountDto {
  bankName: string
  holderName: string | null
  /** The IBAN or the account number, in capitals and without spaces. */
  accountNumber: string
  bic: string | null
}

/**
 * GET /payments/information (ADMCFG's "Payment information", ROADMAP step 82): what the clients pay
 * to, CMarkets' mobile money numbers and bank account; the settings' account until one is entered.
 */
export interface PaymentInformationDto {
  numbers: ReceivingNumberDto[]
  bank: BankAccountDto | null
  settingsBank: BankAccountDto
  bankUpdatedAt: IsoDateTime | null
}

export interface ReceivingNumberInput {
  operator: MobileMoneyOperator
  number: string
  holderName: string
}

export interface BankAccountInput {
  bankName: string
  holderName: string
  accountNumber: string
  bic: string | null
}

/** PUT /payments/information: the numbers and the bank account as a whole, null for the settings'. */
export interface PaymentInformationInput {
  numbers: ReceivingNumberInput[]
  bank: BankAccountInput | null
}

/** A plan's method: the checkout's, or an agreement (a media's free plan, given by an Admin). */
export type PlanPaymentMethod = CheckoutMethod | 'agreement'

/** POST /subscription/checkout */
export interface CheckoutRequestDto {
  planId: string
  billingCycle: BillingCycle
  method: CheckoutMethod
  /** The mobile money number to charge. */
  phone: string | null
  /** By card (ROADMAP step 88): the page of the site Stripe sends the payer back to, "/cfg". */
  returnPath?: string
}

/**
 * Answer of the checkout: a card or mobile money payment to follow at GET /payments/{id}, the
 * plan changing once it is confirmed; or, for a bank transfer, the invoice to pay, the plan
 * changing at once.
 */
export interface CheckoutDto {
  payment: PaymentDto | null
  /** Null since a bank transfer is a payment too (ROADMAP step 83): kept for the API's contract. */
  invoice: InvoiceDto | null
  /** The plan as it stands: the new one after a transfer, the current one until a payment. */
  subscription: SubscriptionDto | null
}

export type InvoiceStatus = 'paid' | 'due' | 'void'

/** GET /invoices: the subscription and the research the user paid, newest first. */
export interface InvoiceDto {
  id: string
  number: string
  kind: 'subscription' | 'publication'
  /** The plan's name or the publication's title. */
  label: string
  billingCycle: BillingCycle | null
  periodStart: IsoDate | null
  periodEnd: IsoDate | null
  issuedAt: IsoDateTime
  /** A bank transfer is due by then. */
  dueOn: IsoDate | null
  paidAt: IsoDateTime | null
  /** Excluding VAT. */
  amount: number
  taxRatePct: number
  taxAmount: number
  total: number
  currency: CurrencyCode
  method: PlanPaymentMethod | null
  status: InvoiceStatus
  transfer: TransferDetailsDto | null
}
