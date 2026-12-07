import { describe, expect, it } from 'vitest'
import { mayAskForSvt, tradingClosedNote } from './tradingClosed'

describe('tradingClosedNote', () => {
  it('says why the user may not trade, nothing when it may', () => {
    expect(tradingClosedNote('off')).toBe('rfqTrading.closed.off')
    expect(tradingClosedNote('noOrganization')).toBe('rfqTrading.closed.noOrganization')
    expect(tradingClosedNote('noSvt')).toBe('rfqTrading.closed.noSvt')
    expect(tradingClosedNote(null)).toBeNull()
    expect(tradingClosedNote(undefined)).toBeNull()
  })
})

describe('mayAskForSvt', () => {
  it('asks an SVT for a link only while the RFQ is on, from an organisation', () => {
    expect(mayAskForSvt(null)).toBe(true)
    expect(mayAskForSvt('noSvt')).toBe(true)
    expect(mayAskForSvt('off')).toBe(false)
    expect(mayAskForSvt('noOrganization')).toBe(false)
  })
})
