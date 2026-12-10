import { create } from 'zustand'

/** What the top-up form shows: the amount a payment lacks, when one opened it. */
export interface TopUpDialogRequest {
  missing?: number
}

interface TopUpDialogState {
  request: TopUpDialogRequest | null
  close: () => void
}

/**
 * The top-up form opened from anywhere (ROADMAP step 84): CFG's balance, a checkout or a purchase
 * the balance does not cover. The app shell shows the form; this store only says what to show.
 */
export const useTopUpDialog = create<TopUpDialogState>()((set) => ({
  request: null,
  close: () => set({ request: null }),
}))

export function openTopUpDialog(request: TopUpDialogRequest = {}): void {
  useTopUpDialog.setState({ request })
}
