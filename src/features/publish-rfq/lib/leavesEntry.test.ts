import { describe, expect, it } from 'vitest'
import { leavesEntry } from './leavesEntry'

const rfq = { pathname: '/rfq', search: '' }

describe('leavesEntry', () => {
  it('leaves for another screen, RFQ ORG and the agreements included', () => {
    expect(leavesEntry(rfq, { pathname: '/screener', search: '' })).toBe(true)
    expect(leavesEntry(rfq, { pathname: '/rfq/agreements', search: '' })).toBe(true)
  })

  it('leaves for another request on the same screen', () => {
    expect(leavesEntry(rfq, { pathname: '/rfq', search: '?draft=d-2' })).toBe(true)
    expect(
      leavesEntry(
        { pathname: '/rfq', search: '?draft=d-1' },
        { pathname: '/rfq', search: '?draft=d-2' },
      ),
    ).toBe(true)
    expect(leavesEntry(rfq, { pathname: '/rfq', search: '?security=OTA-CM-3Y' })).toBe(true)
  })

  it('stays for the same request, or a parameter taken away', () => {
    expect(leavesEntry(rfq, rfq)).toBe(false)
    expect(leavesEntry({ pathname: '/rfq', search: '?draft=d-1' }, rfq)).toBe(false)
    expect(leavesEntry(rfq, { pathname: '/rfq', search: '?panel=board' })).toBe(false)
  })
})
