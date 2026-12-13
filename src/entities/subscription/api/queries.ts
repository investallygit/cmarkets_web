import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { isApiError } from '@/shared/api'
import type { BillingCycle, PaymentDto } from '@/shared/api/contracts'
import { subscriptionsApi } from '@/shared/api/endpoints'

export const subscriptionKeys = {
  all: ['subscription'] as const,
  current: () => [...subscriptionKeys.all, 'current'] as const,
  plans: () => [...subscriptionKeys.all, 'plans'] as const,
  publicPlans: () => [...subscriptionKeys.all, 'plans', 'public'] as const,
  payment: (id: string) => [...subscriptionKeys.all, 'payment', id] as const,
  paymentOptions: ['payments', 'options'] as const,
  proration: (planId: string, billingCycle: BillingCycle) =>
    [...subscriptionKeys.all, 'proration', planId, billingCycle] as const,
  invoices: ['invoices'] as const,
}

/** A pending payment is asked for its status this often until the provider answers. */
const PAYMENT_POLL_MS = 1500

/** GET /subscription: the plan that covers the user; null when none does (a 404). */
export function useSubscription() {
  return useQuery({
    queryKey: subscriptionKeys.current(),
    queryFn: async ({ signal }) => {
      try {
        return await subscriptionsApi.current(signal)
      } catch (error) {
        if (isApiError(error, 404)) return null
        throw error
      }
    },
  })
}

/** GET /subscription/plans: the plans the user may choose. */
export function usePlans() {
  return useQuery({
    queryKey: subscriptionKeys.plans(),
    queryFn: ({ signal }) => subscriptionsApi.plans(signal),
    staleTime: Infinity,
  })
}

/**
 * GET /subscription/plans before login, for the home page: every plan, whoever asks. The call
 * goes without the session, so a logged-in visitor sees the same plans.
 */
export function usePublicPlans() {
  return useQuery({
    queryKey: subscriptionKeys.publicPlans(),
    queryFn: ({ signal }) => subscriptionsApi.publicPlans(signal),
    staleTime: Infinity,
  })
}

/**
 * GET /subscription/proration: what the checkout of the plan does today, read again each time the
 * dialog opens (B99 and B73 of ROADMAP step 50).
 */
export function useCheckoutProration(planId: string, billingCycle: BillingCycle) {
  return useQuery({
    queryKey: subscriptionKeys.proration(planId, billingCycle),
    queryFn: ({ signal }) => subscriptionsApi.proration(planId, billingCycle, signal),
    staleTime: 0,
  })
}

/**
 * POST /subscription/checkout. A bank transfer changes the plan at once and issues the invoice;
 * a card or mobile money payment is followed with useSubscriptionPayment.
 */
export function useCheckout() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: subscriptionsApi.checkout,
    onSuccess: (checkout) => {
      queryClient.setQueryData(subscriptionKeys.current(), checkout.subscription)
      if (checkout.invoice)
        void queryClient.invalidateQueries({ queryKey: subscriptionKeys.invoices })
    },
  })
}

/** GET /payments/{id}, asked again while pending; once confirmed, the new plan and its invoice. */
export function useSubscriptionPayment(payment: PaymentDto | null) {
  const queryClient = useQueryClient()
  return useQuery({
    queryKey: subscriptionKeys.payment(payment?.id ?? ''),
    queryFn: async ({ signal }) => {
      const current = await subscriptionsApi.payment(payment?.id ?? '', signal)
      if (current.status === 'confirmed') {
        void queryClient.invalidateQueries({ queryKey: subscriptionKeys.current() })
        void queryClient.invalidateQueries({ queryKey: subscriptionKeys.invoices })
      }
      return current
    },
    enabled: Boolean(payment),
    initialData: payment ?? undefined,
    refetchInterval: (current) =>
      current.state.data?.status === 'pending' ? PAYMENT_POLL_MS : false,
    staleTime: 0,
  })
}

/**
 * GET /payments/{id} by its id alone, asked again while pending (ROADMAP step 88): a card's payment
 * its payer comes back to from Stripe's page; once confirmed, the plan and the invoices read again.
 */
export function usePaymentById(id: string | null) {
  const queryClient = useQueryClient()
  return useQuery({
    queryKey: subscriptionKeys.payment(id ?? ''),
    queryFn: async ({ signal }) => {
      const current = await subscriptionsApi.payment(id ?? '', signal)
      if (current.status === 'confirmed') {
        void queryClient.invalidateQueries({ queryKey: subscriptionKeys.current() })
        void queryClient.invalidateQueries({ queryKey: subscriptionKeys.invoices })
      }
      return current
    },
    enabled: id !== null,
    refetchInterval: (current) =>
      current.state.data?.status === 'pending' ? PAYMENT_POLL_MS : false,
    staleTime: 0,
  })
}

/**
 * GET /payments/options: the methods offered and how mobile money is paid (ROADMAP step 81). The
 * Payment admin changes CMarket's numbers rarely: read again every five minutes at most.
 */
export function usePaymentOptions() {
  return useQuery({
    queryKey: subscriptionKeys.paymentOptions,
    queryFn: ({ signal }) => subscriptionsApi.paymentOptions(signal),
    staleTime: 5 * 60_000,
  })
}

/**
 * A payment cancelled when CMarkets' mobile money moved to the Payment Hub (ROADMAP step 86): the
 * methods offered changed, the balance and the bank transfer without mobile money (step 87), so
 * they are read again at once rather than in five minutes, and the screen that showed the payment
 * offers them.
 */
export function useOptionsAfterMove(payment: PaymentDto | null | undefined) {
  const queryClient = useQueryClient()
  const moved = payment?.status === 'failed' && payment.transfer?.ended === 'moved'
  useEffect(() => {
    if (moved) void queryClient.invalidateQueries({ queryKey: subscriptionKeys.paymentOptions })
  }, [moved, queryClient])
}

/**
 * POST /payments/{id}/cancel: the payer gives up a payment that waits for its transfer, or a
 * card's payment as they come back from Stripe's page without paying (ROADMAP step 88).
 */
export function useCancelPayment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: subscriptionsApi.cancelPayment,
    onSuccess: (payment) => queryClient.setQueryData(subscriptionKeys.payment(payment.id), payment),
  })
}

/** GET /invoices: newest first. */
export function useInvoices() {
  return useQuery({
    queryKey: subscriptionKeys.invoices,
    queryFn: ({ signal }) => subscriptionsApi.invoices(signal),
  })
}

/** GET /invoices/{id}/pdf */
export function useInvoicePdf() {
  return useMutation({
    mutationFn: subscriptionsApi.invoicePdf,
  })
}
