import { describe, expect, it } from 'vitest'
import {
  hasProfileTab,
  profileTabLabelKey,
  SECURITY_PROFILES,
  securityFunctionTypes,
} from './profiles'

describe('the profile of each security type (spec section 9)', () => {
  it("gives a bond screen 20's tabs, then the news and research every profile has", () => {
    expect(SECURITY_PROFILES.bond.tabs).toEqual([
      'des',
      'gp',
      'bp',
      'cf',
      'rat',
      'liq',
      'doc',
      'n',
      'ana',
    ])
    expect(SECURITY_PROFILES.equity.tabs).toEqual([
      'des',
      'gp',
      'fa',
      'liq',
      'dvd',
      'n',
      'doc',
      'hds',
      'ana',
    ])
  })

  it('offers a tab on the types whose profile has it', () => {
    expect(securityFunctionTypes('des')).toEqual(['equity', 'bond', 'etf', 'commodity'])
    expect(securityFunctionTypes('fa')).toEqual(['equity'])
    expect(securityFunctionTypes('cf')).toEqual(['bond'])
    // LIQ, a share's or a bond's liquidity (screen 38, ROADMAP step 77).
    expect(securityFunctionTypes('liq')).toEqual(['equity', 'bond'])
    expect(hasProfileTab('bond', 'dvd')).toBe(false)
    expect(hasProfileTab('equity', 'rat')).toBe(false)
    // An ETF has no accounts, dividends nor shareholders of its own.
    expect(hasProfileTab('etf', 'fa')).toBe(false)
    expect(hasProfileTab('etf', 'gp')).toBe(true)
  })

  it("names a bond's GP tab Price and yield, and lights BS, which lists the bonds", () => {
    expect(profileTabLabelKey('bond', 'gp')).toBe('security.tabs.priceYield')
    expect(profileTabLabelKey('equity', 'gp')).toBe('security.tabs.gp')
    expect(SECURITY_PROFILES.bond.menuParent).toBe('BS')
    expect(SECURITY_PROFILES.equity.menuParent).toBeUndefined()
  })

  it("gives an ETF screen 19's six tabs, then the news and research, and lights ETFS", () => {
    expect(SECURITY_PROFILES.etf.tabs).toEqual([
      'des',
      'gp',
      'hld',
      'perf',
      'dist',
      'doc',
      'n',
      'ana',
    ])
    expect(SECURITY_PROFILES.etf.menuParent).toBe('ETFS')
    expect(profileTabLabelKey('etf', 'gp')).toBe('security.tabs.gp')
    expect(securityFunctionTypes('hld')).toEqual(['etf'])
    expect(hasProfileTab('equity', 'dist')).toBe(false)
  })

  it("gives a commodity screen 21's four tabs, GP its history, and lights CMDTY", () => {
    expect(SECURITY_PROFILES.commodity.tabs).toEqual(['des', 'gp', 'cmp', 'n'])
    expect(SECURITY_PROFILES.commodity.menuParent).toBe('CMDTY')
    expect(profileTabLabelKey('commodity', 'gp')).toBe('security.tabs.history')
    expect(securityFunctionTypes('cmp')).toEqual(['commodity'])
    expect(hasProfileTab('commodity', 'doc')).toBe(false)
  })
})
