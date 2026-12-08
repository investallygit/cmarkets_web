import { describe, expect, it } from 'vitest'
import { menuParentOf } from './screenAtPath'
import { SCREENS } from './screens'

/** The codes of the left menu, in order, before the account's permissions hide some. */
const menu = (audience: 'client' | 'backoffice') =>
  SCREENS.filter((screen) => screen.inMenu && screen.audience === audience).map(
    (screen) => screen.menuCode ?? screen.code,
  )

describe('the left menu (spec section 9)', () => {
  it('gives ETFS, BP, BS, CMDTY, ECO, FX, RFQ and OPT entries of their own, after the screens their mockups light', () => {
    // CMDTY (screen 21), ECO (screen 25) and FX (screen 26) after MKT, RFQ (screen 22) after BS,
    // OPT (screens 28 and 29) after PORT, ROADMAP decision 15; TRD, the SVT's trader links, and AGR,
    // the agreements that name its bank, in the SVT's own menu (decisions 16 and 26).
    expect(menu('client')).toEqual([
      'MKT',
      'CMDTY',
      'ECO',
      'FX',
      'EQS',
      'ETFS',
      'YCRV',
      'BP',
      'BS',
      'RFQ',
      'SVT',
      'TRD',
      'AGR',
      'PORT',
      'OPT',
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
    // RFQ ORG and RFQ AGR under RFQ's tabs, which RFQ's entry lights (ROADMAP steps 72 and 46); RFQ REP under the
    // Admin's, beside every agreement (step 47).
    // IMP FIN, the audited accounts, from IMP, whose entry it lights (step 75).
    // ME, an employee's settings, from the user menu (B72 of ROADMAP step 50). AUC, AUC NEXT and
    // APE from YCRV, ECO and the bond profile, which light YCRV (decision 61). LIQ under EQS, as
    // its mockup, and a tab of a share's or a bond's profile (step 77). BT from PORT, OPT RES and
    // the command bar, lighting PORT (step 78).
    expect(outside).toEqual([
      'LIQ',
      'AUC',
      'AUCNEXT',
      'APE',
      'BEAC',
      'DEBT',
      'RFQORG',
      'RFQAGR',
      'DES',
      'IDX',
      'DL',
      'PUBNEW',
      'CAL',
      'NETME',
      'OPTRES',
      'BT',
      'IMPFIN',
      'RFQREP',
      'RFQCPL',
      'MYCFG',
      'ADMDL',
    ])
  })
})

describe('the entry a screen outside the menu lights', () => {
  it("is its mockup's: YCRV for AUC, EQS for LIQ, PORT for BT", () => {
    expect(menuParentOf('/auc')).toBe('YCRV')
    expect(menuParentOf('/liquidity')).toBe('EQS')
    expect(menuParentOf('/backtest')).toBe('PORT')
    expect(menuParentOf('/opt/result')).toBe('OPT')
    expect(menuParentOf('/port')).toBeNull()
    expect(menuParentOf('/nowhere')).toBeNull()
  })
})
