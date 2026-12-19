import { describe, expect, it } from 'vitest'
import { allState, offeredParts, partsToRetry, togglePart } from './selection'

describe('the parts chosen', () => {
  it('keeps the API order whatever the order of the clicks', () => {
    expect(togglePart(['market'], 'accounts', true)).toEqual(['accounts', 'market'])
    expect(togglePart(['accounts', 'market'], 'accounts', false)).toEqual(['market'])
    expect(togglePart(['market'], 'market', true)).toEqual(['market'])
  })

  it('says whether every part offered is chosen', () => {
    expect(allState([], ['accounts', 'settings'])).toBe('none')
    expect(allState(['settings'], ['accounts', 'settings'])).toBe('some')
    expect(allState(['settings', 'accounts', 'files'], ['accounts', 'settings'])).toBe('all')
  })

  it('asks again for a refused restore with the parts its references need', () => {
    expect(
      partsToRetry({
        parts: ['accounts'],
        problems: [
          { table: 'net.Profiles', references: 'usr.Users', rows: 1, part: 'directory' },
          { table: 'pf.Watchlists', references: 'usr.Users', rows: 3, part: 'workspace' },
          { table: 'pf.Alerts', references: 'usr.Users', rows: 2, part: 'workspace' },
        ],
      }),
    ).toEqual(['accounts', 'workspace', 'directory'])
  })

  it('offers only the parts a backup holds', () => {
    expect(offeredParts(['accounts', 'files', 'market'], ['market', 'accounts'])).toEqual([
      'accounts',
      'market',
    ])
  })
})
