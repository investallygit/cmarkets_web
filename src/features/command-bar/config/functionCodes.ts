import { canAccessScreen } from '@/entities/session'
import type { IndexFunction, MeDto, SecurityType } from '@/shared/api/contracts'
import type { TranslationKey } from '@/shared/i18n'
import {
  bondPricingPath,
  debtPath,
  ecoPath,
  indexPath,
  routes,
  securityPath,
  type SecurityFunction,
} from '@/shared/routes/paths'
import { securityFunctionTypes } from '@/shared/routes/profiles'
import { SCREENS, screenById, type ScreenDefinition } from '@/shared/routes/screens'

/** none: "EQS"; security: "SEMC DES"; optional-security: "N" or "SIAT N"; argument: "ECO" or "ECO CMR". */
export type FunctionTarget = 'none' | 'security' | 'optional-security' | 'argument'

export interface FunctionCode {
  code: string
  labelKey: TranslationKey
  target: FunctionTarget
  /** Screen opened, used for the access check. */
  screen: ScreenDefinition
  /** Security types the function makes sense for; all types when absent. */
  appliesTo?: readonly SecurityType[]
  /** The address: of the security for a security's code, of the word that follows for an argument's. */
  resolve: (securityIdOrArgument?: string) => string
}

interface SecurityTab {
  code: string
  fn: SecurityFunction
  labelKey: TranslationKey
}

/**
 * Tabs of the security profiles; each one matches a command bar code (spec section 9, screens 2,
 * 19, 20 and 21), offered on the types whose profile has it. BP stays screen 16's code.
 */
const SECURITY_TABS: readonly SecurityTab[] = [
  { code: 'DES', fn: 'des', labelKey: 'functions.DES' },
  { code: 'GP', fn: 'gp', labelKey: 'functions.GP' },
  { code: 'FA', fn: 'fa', labelKey: 'functions.FA' },
  { code: 'DVD', fn: 'dvd', labelKey: 'functions.DVD' },
  { code: 'DOC', fn: 'doc', labelKey: 'functions.DOC' },
  { code: 'HDS', fn: 'hds', labelKey: 'functions.HDS' },
  { code: 'ANA', fn: 'ana', labelKey: 'functions.ANA' },
  { code: 'CF', fn: 'cf', labelKey: 'functions.CF' },
  { code: 'RAT', fn: 'rat', labelKey: 'functions.RAT' },
  { code: 'HLD', fn: 'hld', labelKey: 'functions.HLD' },
  { code: 'PERF', fn: 'perf', labelKey: 'functions.PERF' },
  { code: 'DIST', fn: 'dist', labelKey: 'functions.DIST' },
  { code: 'CMP', fn: 'cmp', labelKey: 'functions.CMP' },
]

/** The screens whose code reads a security or a word beside it, listed apart below. */
const SECURITY_SCREENS = new Set(['DES', 'IDX', 'BP', 'N', 'ECO', 'DEBT', 'LIQ'])

/** Every function code of the command bar (spec section 8). */
export const FUNCTION_CODES: readonly FunctionCode[] = [
  ...SECURITY_TABS.map(({ code, fn, labelKey }): FunctionCode => ({
    code,
    labelKey,
    target: 'security',
    screen: screenById('DES'),
    appliesTo: securityFunctionTypes(fn),
    resolve: (securityId) => securityPath(securityId ?? '', fn),
  })),
  // MEMB, an index's constituents (screen 31, fifth version): "BVMAC-A MEMB"; no security has it.
  {
    code: 'MEMB',
    labelKey: 'functions.MEMB',
    target: 'security',
    screen: screenById('IDX'),
    appliesTo: [],
    resolve: (code) => indexPath(code ?? '', 'memb'),
  },
  // BP, bond pricing, with or without a bond ("ECMR 6.25 2029 BP"); YAS opens it too (spec section 8).
  ...(['BP', 'YAS'] as const).map((code): FunctionCode => ({
    code,
    labelKey: code === 'BP' ? 'screens.BP.title' : 'functions.YAS',
    target: 'optional-security',
    screen: screenById('BP'),
    appliesTo: ['bond'],
    resolve: (securityId) => bondPricingPath(securityId),
  })),
  // LIQ, the securities' liquidity (screen 38): alone the screen, "SEMC LIQ" a share's or a bond's tab.
  {
    code: 'LIQ',
    labelKey: 'screens.LIQ.title',
    target: 'optional-security',
    screen: screenById('LIQ'),
    appliesTo: securityFunctionTypes('liq'),
    resolve: (securityId) => (securityId ? securityPath(securityId, 'liq') : routes.liquidity),
  },
  {
    code: 'N',
    labelKey: 'functions.N',
    target: 'optional-security',
    screen: screenById('N'),
    resolve: (securityId) => (securityId ? securityPath(securityId, 'n') : routes.news),
  },
  // ECO, the macroeconomic dashboard, on an economy: "ECO CMR" opens Cameroon (spec section 9).
  {
    code: 'ECO',
    labelKey: 'screens.ECO.title',
    target: 'argument',
    screen: screenById('ECO'),
    resolve: (country) => ecoPath(country),
  },
  // DEBT, the sovereign debt, on a state or the zone: "DEBT CMR" opens Cameroon (screen 35).
  {
    code: 'DEBT',
    labelKey: 'screens.DEBT.title',
    target: 'argument',
    screen: screenById('DEBT'),
    resolve: (country) => debtPath(country),
  },
  ...SCREENS.filter((screen) => !SECURITY_SCREENS.has(screen.id)).map((screen): FunctionCode => ({
    code: screen.code,
    labelKey: screen.titleKey,
    target: 'none',
    screen,
    resolve: () => screen.path,
  })),
]

export function appliesToSecurity(fn: FunctionCode, type: SecurityType): boolean {
  return !fn.appliesTo || fn.appliesTo.includes(type)
}

/** The index profile's tab of a command code: "BVMAC-A DES", "BVMAC-A PERF" (screen 31). */
export const INDEX_CODES: Readonly<Record<string, IndexFunction>> = {
  DES: 'des',
  GP: 'gp',
  MEMB: 'memb',
  PERF: 'perf',
  DOC: 'doc',
}

/** Codes the user may run. Shared codes such as CFG resolve to the screen of the user's audience. */
export function availableFunctions(
  user: Pick<MeDto, 'accountType' | 'permissions'>,
): FunctionCode[] {
  return FUNCTION_CODES.filter((fn) => canAccessScreen(user, fn.screen))
}
