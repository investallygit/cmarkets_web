import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ScreenPanel } from '@/features/workspace-layout'
import { SettingsPage } from './SettingsPage'

let accountType = 'analyst'
let options: { isPending: boolean; isError: boolean; data?: { methods: string[] } }

vi.mock('@/entities/session', () => ({
  hasPlan: (type: string) => type !== 'svt',
  useCurrentUser: () => ({ accountType }),
}))
vi.mock('@/entities/subscription', () => ({ usePaymentOptions: () => options }))
vi.mock('@/features/workspace-layout', () => ({
  ScreenWorkspace: ({
    defaultLayout,
    panels,
  }: {
    defaultLayout: readonly ScreenPanel[]
    panels: Record<string, ReactNode>
  }) => (
    <ul>
      {defaultLayout.map((panel) => (
        <li key={panel.i}>{panels[panel.i] ? panel.i : `${panel.i} without its panel`}</li>
      ))}
    </ul>
  ),
}))
vi.mock('@/widgets/account-security-panel', () => ({ AccountSecurityPanel: () => null }))
vi.mock('@/widgets/invoices-panel', () => ({ InvoicesPanel: () => null }))
vi.mock('@/widgets/organization-panel', () => ({ OrganizationPanel: () => null }))
vi.mock('@/widgets/profile-panel', () => ({ ProfilePanel: () => null }))
vi.mock('@/widgets/subscription-panel', () => ({ SubscriptionPanel: () => null }))
vi.mock('@/widgets/wallet-panel', () => ({ WalletPanel: () => null }))

const shown = () => screen.getAllByRole('listitem').map((item) => item.textContent)

describe('SettingsPage', () => {
  beforeEach(() => {
    accountType = 'analyst'
    options = { isPending: false, isError: false, data: { methods: ['balance', 'transfer'] } }
  })

  it('shows the balance where the settings offer it', () => {
    render(<SettingsPage />)
    expect(shown()).toEqual([
      'profile',
      'security',
      'subscription',
      'wallet',
      'invoices',
      'organization',
    ])
  })

  it('leaves the balance out where it is not offered, as on the pre-production', () => {
    options = { isPending: false, isError: false, data: { methods: ['mobileMoney', 'transfer'] } }
    render(<SettingsPage />)
    expect(shown()).toEqual(['profile', 'security', 'subscription', 'invoices', 'organization'])
  })

  it('waits for the methods before it lays the panels out', () => {
    options = { isPending: true, isError: false }
    render(<SettingsPage />)
    expect(screen.queryByRole('listitem')).toBeNull()
  })

  it('keeps an account without a plan to its profile and organisation', () => {
    accountType = 'svt'
    options = { isPending: true, isError: false }
    render(<SettingsPage />)
    expect(shown()).toEqual(['profile', 'security', 'organization'])
  })
})
