import { describe, expect, it } from 'vitest'
import { menuParentOf } from './screenAtPath'
import { SCREENS } from './screens'

/** The codes of the left menu, in order, before the account's permissions hide some. */
const menu = (audience: 'client' | 'backoffice') =>
  SCREENS.filter((screen) => screen.inMenu && screen.audience === audience).map(
    (screen) => screen.menuCode ?? screen.code,
  )

describe('the left menu (spec section 9)', () => {
  it('gives FS, BP, BS, CMDTY, ECO, FX, RFQ, OPT, CAL, LIQ and BT entries of their own', () => {
    // CMDTY (screen 21), ECO (screen 25) and FX (screen 26) after MKT, RFQ (screen 22) after BS,
    // OPT (screens 28 and 29) after PORT, ROADMAP decision 15; TRD, the SVT's trader links, and AGR,
    // the agreements that name its bank, in the SVT's own menu (decisions 16 and 26); CAL after FX,
    // LIQ after EQS and BT after OPT at the client's request of 8 December (decision 78); REP, the
    // SVT's compliance (screen 47, ROADMAP step 97), after AGR as its mockup.
    expect(menu('client')).toEqual([
      'MKT',
      'CMDTY',
      'ECO',
      'FX',
      'CAL',
      'EQS',
      'LIQ',
      'FS',
      'YCRV',
      'BP',
      'BS',
      'RFQ',
      'SVT',
      'TRD',
      'AGR',
      'REP',
      'PORT',
      'OPT',
      'BT',
      'PUB',
      'NET',
      'MSG',
      'N',
      'NEWS',
      'ALRT',
      'CFG',
    ])
  })

  it('gives the Admin one RFQ entry before its settings: every agreement, RFQ REP beside (ROADMAP decisions 17, 26)', () => {
    expect(menu('backoffice')).toEqual([
      'DATA',
      'IMP',
      'CORR',
      'NEWS',
      'EODH',
      'HIST',
      'USER',
      'SUBS',
      'MPAY',
      'SRC',
      'ANLY',
      'MOD',
      'PAY',
      'RFQ',
      'CFG',
      'AUDT',
    ])
  })

  it('keeps the screens opened from another one out of it', () => {
    const outside = SCREENS.filter((screen) => !screen.inMenu).map((screen) => screen.id)
    // RFQ ORG, RFQ QTE, RFQ AGR, RFQ PTM and RFQ LIM under RFQ's tabs, which RFQ's entry lights
    // (ROADMAP steps 72, 94, 46, 95 and 92); RFQ REP under the Admin's, beside every agreement (step 47).
    // IMP FIN, the audited accounts, from IMP, whose entry it lights (step 75).
    // ME, an employee's settings, from the user menu (B72 of ROADMAP step 50). AUC, AUC NEXT and
    // APE from YCRV, ECO and the bond profile, which light YCRV (decision 61).
    expect(outside).toEqual([
      'AUC',
      'AUCNEXT',
      'APE',
      'BEAC',
      'DEBT',
      'RFQORG',
      'RFQQTE',
      'RFQAGR',
      'RFQPTM',
      'RFQLIM',
      'DES',
      'IDX',
      'DL',
      'PUBNEW',
      'NETME',
      'OPTRES',
      'IMPFIN',
      'RFQREP',
      'RFQCPL',
      'MYCFG',
      'ADMDL',
    ])
  })
})

describe('the entry a screen outside the menu lights', () => {
  it("is its mockup's: YCRV for AUC, OPT for OPT RES; none for a screen with its own entry", () => {
    expect(menuParentOf('/auc')).toBe('YCRV')
    expect(menuParentOf('/liquidity')).toBeNull()
    expect(menuParentOf('/backtest')).toBeNull()
    expect(menuParentOf('/cal')).toBeNull()
    expect(menuParentOf('/opt/result')).toBe('OPT')
    expect(menuParentOf('/port')).toBeNull()
    expect(menuParentOf('/nowhere')).toBeNull()
  })
})
