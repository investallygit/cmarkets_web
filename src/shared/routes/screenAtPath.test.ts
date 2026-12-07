import { describe, expect, it } from 'vitest'
import { routes } from './paths'
import { screenAtPath } from './screenAtPath'

describe('screenAtPath', () => {
  it('names the screen a path opens, its routes below it too', () => {
    expect(screenAtPath(routes.screener)?.code).toBe('EQS')
    expect(screenAtPath(routes.rfq)?.code).toBe('RFQ')
    expect(screenAtPath(routes.rfqAgreements)?.code).toBe('RFQ AGR')
  })

  it('names none for a path no screen has', () => {
    expect(screenAtPath('/nowhere')).toBeNull()
  })
})
