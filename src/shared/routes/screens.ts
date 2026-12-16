import {
  ArrowRightLeft,
  ListOrdered,
  BadgeCheck,
  Banknote,
  Bell,
  BookOpen,
  BookUser,
  Briefcase,
  Calculator,
  CalendarDays,
  ChartLine,
  ChartScatter,
  ChartSpline,
  ClipboardList,
  ClipboardCheck,
  Droplets,
  FileCheck,
  CreditCard,
  Database,
  Download,
  FileCheck2,
  FileText,
  FlaskConical,
  Gauge,
  Globe,
  Gavel,
  HandCoins,
  Landmark,
  Handshake,
  History,
  IdCard,
  Layers,
  LayoutDashboard,
  Link2,
  MessagesSquare,
  Newspaper,
  PenLine,
  Rss,
  ScanLine,
  ScanSearch,
  Scale,
  ScrollText,
  Server,
  SquarePen,
  Stamp,
  Settings,
  ShieldCheck,
  Upload,
  UserCheck,
  Users,
  Wallet,
  Wheat,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import type { ModuleCode, Permission } from '@/shared/api/contracts'
import type { ScreenTextKey, TranslationKey } from '@/shared/i18n'
import { routes } from './paths'

/** Clients use the terminal; Data admin and Admin only the back-office (spec section 12). */
export type Audience = 'client' | 'backoffice'

export interface ScreenDefinition {
  /** Unique key; also the layout key of /me/layouts/{screen}. */
  id: ScreenTextKey
  /** Function code shown in the left menu and typed in the command bar (spec section 8). */
  code: string
  /** Link to the screen, used by the menu and the command bar. */
  path: string
  /** Route pattern when the screen has routes of its own below `path`, e.g. tabs. */
  routePattern?: string
  audience: Audience
  permission?: Permission
  /** Subscription module the screen belongs to (spec section 6); none for research and settings. */
  module?: ModuleCode
  /** Listed in the left menu (spec section 9). */
  inMenu: boolean
  /** The code the left menu shows when it is not the screen's own: NEWS for NEWS NEW (decision 2). */
  menuCode?: string
  icon: LucideIcon
  titleKey: TranslationKey
  menuKey: TranslationKey
}

/** Props every page receives from the router. */
export interface ScreenProps {
  /** Screen key, e.g. "MKT": also the layout key of /me/layouts/{screen}. */
  screenId: string
}

interface ScreenOptions {
  permission?: Permission
  module?: ModuleCode
  inMenu?: boolean
  routePattern?: string
  menuCode?: string
}

function screen(
  id: ScreenTextKey,
  code: string,
  path: string,
  audience: Audience,
  icon: LucideIcon,
  { permission, module, inMenu = false, routePattern, menuCode }: ScreenOptions = {},
): ScreenDefinition {
  return {
    id,
    code,
    path,
    routePattern,
    menuCode,
    audience,
    permission,
    module,
    inMenu,
    icon,
    titleKey: `screens.${id}.title`,
    menuKey: `screens.${id}.menu`,
  }
}

/**
 * Every screen of the app, read by the router, the left menu, the command bar and the access
 * checks. The page that renders each screen is chosen in app/routes.
 */
// prettier-ignore
export const SCREENS: readonly ScreenDefinition[] = [
  // Client menu, in the order of screens 10 to 12: MKT, EQS, YCRV, PORT, PUB, NET, MSG, N, ALRT,
  // CFG; a News provider's studio after N (spec section 9), NEWS in the menu (ROADMAP decision 2).
  // ETFS (screen 15) after EQS, BP (16) and BS (17) after YCRV, the entries their mockups light:
  // each has its own since the spec author's answer of 12 November 2026; CMDTY (21), ECO (25) and FX (26) after MKT.
  screen('MKT', 'MKT', routes.market, 'client', LayoutDashboard, { permission: 'market:read', module: 'monitoring', inMenu: true }),
  // CMDTY (screen 21), ECO (screen 25) and FX (screen 26) after MKT, which their mockups light: entries of their own (ROADMAP decision 15).
  screen('CMDTY', 'CMDTY', routes.commodities, 'client', Wheat, { permission: 'market:read', module: 'monitoring', inMenu: true }),
  screen('ECO', 'ECO', routes.eco, 'client', Globe, { permission: 'market:read', module: 'monitoring', inMenu: true }),
  screen('FX', 'FX', routes.fx, 'client', ArrowRightLeft, { permission: 'market:read', module: 'monitoring', inMenu: true }),
  // CAL (screen 32), LIQ (screen 38) and BT (screen 39): entries of their own since the client's request of 8 December
  // (ROADMAP decision 78), CAL after FX, LIQ after EQS, BT after OPT.
  screen('CAL', 'CAL', routes.calendar, 'client', CalendarDays, { permission: 'market:read', module: 'monitoring', inMenu: true }),
  screen('EQS', 'EQS', routes.screener, 'client', ScanSearch, { permission: 'analysis:read', module: 'analysis', inMenu: true }),
  // LIQ (screen 38, ROADMAP step 77): also the LIQ tab of a profile.
  screen('LIQ', 'LIQ', routes.liquidity, 'client', Droplets, { permission: 'analysis:read', module: 'analysis', inMenu: true }),
  screen('ETFS', 'FS', routes.etfScreener, 'client', Layers, { permission: 'analysis:read', module: 'analysis', inMenu: true }),
  screen('YCRV', 'YCRV', routes.yieldCurves, 'client', ChartSpline, { permission: 'analysis:read', module: 'analysis', inMenu: true, routePattern: routes.yieldCurvesBond }),
  screen('BP', 'BP', routes.bondPricing, 'client', Calculator, { permission: 'analysis:read', module: 'analysis', inMenu: true, routePattern: routes.bondPricingBond }),
  screen('BS', 'BS', routes.bondScreener, 'client', ScanLine, { permission: 'analysis:read', module: 'analysis', inMenu: true }),
  // AUC, AUC NEXT and APE (screen 33, sixth version): ECO's audience; not in the menu, they light YCRV as their mockup (decision 61).
  screen('AUC', 'AUC', routes.auctions, 'client', Gavel, { permission: 'market:read', module: 'monitoring', menuCode: 'YCRV' }),
  screen('AUCNEXT', 'AUC NEXT', routes.auctionsNext, 'client', Gavel, { permission: 'market:read', module: 'monitoring', menuCode: 'YCRV' }),
  screen('APE', 'APE', routes.publicOffers, 'client', Landmark, { permission: 'market:read', module: 'monitoring', menuCode: 'YCRV' }),
  // BEAC (screen 34): the same audience, lighting YCRV as its mockup (decision 61).
  screen('BEAC', 'BEAC', routes.beac, 'client', Banknote, { permission: 'market:read', module: 'monitoring', menuCode: 'YCRV' }),
  // DEBT (screen 35): the same audience, lighting YCRV as its mockup (decision 61); `DEBT CMR` opens a state.
  screen('DEBT', 'DEBT', routes.debt, 'client', Scale, { permission: 'market:read', module: 'monitoring', menuCode: 'YCRV' }),
  // RFQ (screen 22) after BS (ROADMAP decision 15), for the Traders, Managers and CEO of an organisation while the RFQ is
  // on (its CEO reads the organisation's requests, ROADMAP step 44); SVT (screen 27, step 45), the approvals, and TRD, an
  // SVT's trader links, in the SVT's menu (decision 16).
  screen('RFQ', 'RFQ', routes.rfq, 'client', Handshake, { permission: 'rfq:read', inMenu: true }),
  screen('SVT', 'SVT', routes.svt, 'client', BadgeCheck, { permission: 'svt:approve', inMenu: true }),
  screen('TRD', 'TRD', routes.svtTraders, 'client', Link2, { permission: 'svt:approve', inMenu: true }),
  // RFQ ORG (screen 22c, ROADMAP step 72): the organisation's requests under RFQ's tabs, between Trading and Agreements, for
  // every reader of the RFQ (decision 76); RFQ's entry lights it.
  screen('RFQORG', 'RFQ ORG', routes.rfqOrg, 'client', ClipboardList, { permission: 'rfq:read', menuCode: 'RFQ' }),
  // RFQ QTE (screen 45, eighth version, ROADMAP step 94): the SVTs' quotes under RFQ's tabs, between
  // RFQ ORG and Agreements as the mockup orders them, for every reader of the RFQ.
  screen('RFQQTE', 'RFQ QTE', routes.rfqQuotes, 'client', ListOrdered, { permission: 'rfq:read', menuCode: 'RFQ' }),
  // RFQ AGR (screen 23, ROADMAP step 46): the organisation's agreements under RFQ's tabs, which RFQ's entry lights; AGR in
  // the SVT's menu, the agreements that name its bank (decision 16); the Admin's under its RFQ entry (decision 17).
  screen('RFQAGR', 'RFQ AGR', routes.rfqAgreements, 'client', FileCheck2, { permission: 'rfq:read', menuCode: 'RFQ' }),
  // RFQ PTM (screen 46, eighth version, ROADMAP step 95): the post-trade under RFQ's tabs after Agreements, for the
  // organisation's members, its Back Office and Middle Office acting (posttrade:write), its CEO and traders reading.
  screen('RFQPTM', 'RFQ PTM', routes.rfqPostTrade, 'client', Stamp, { permission: 'rfq:read', menuCode: 'RFQ' }),
  // RFQ LIM (eighth version, ROADMAP step 92, decision 103): the Middle Office's limits and their breaches under RFQ's tabs.
  screen('RFQLIM', 'RFQ LIM', routes.rfqLimits, 'client', Gauge, { permission: 'limits:write', menuCode: 'RFQ' }),
  screen('AGR', 'RFQ AGR', routes.svtAgreements, 'client', FileCheck2, { permission: 'svt:approve', inMenu: true, menuCode: 'AGR' }),
  // SVT REP (screen 47, eighth version, ROADMAP step 97): the SVT's compliance, REP in its menu after AGR as the mockup.
  screen('SVTREP', 'SVT REP', routes.svtCompliance, 'client', ClipboardCheck, { permission: 'svt:approve', inMenu: true, menuCode: 'REP' }),
  screen('PORT', 'PORT', routes.portfolio, 'client', Briefcase, { permission: 'portfolios:read', module: 'portfolio', inMenu: true, routePattern: routes.portfolioTabs }),
  // OPT (screens 28 and 29) after PORT, which its mockups light: an entry of its own (ROADMAP decision 15).
  screen('OPT', 'OPT', routes.optimizer, 'client', ChartScatter, { permission: 'portfolios:optimize', module: 'portfolio', inMenu: true }),
  // BT (screen 39, ROADMAP step 78): also from PORT and OPT RES; who runs portfolios runs backtests, a CEO who only reads
  // them none (decision 76).
  screen('BT', 'BT', routes.backtest, 'client', FlaskConical, { permission: 'portfolios:write', module: 'portfolio', inMenu: true }),
  screen('PUB', 'PUB', routes.library, 'client', BookOpen, { permission: 'research:read', inMenu: true }),
  screen('NET', 'NET', routes.directory, 'client', BookUser, { permission: 'directory:list', inMenu: true }),
  screen('MSG', 'MSG', routes.messages, 'client', MessagesSquare, { permission: 'messages:write', inMenu: true }),
  screen('N', 'N', routes.news, 'client', Newspaper, { permission: 'market:read', module: 'monitoring', inMenu: true, routePattern: routes.newsTabs }),
  screen('NEWSNEW', 'NEWS NEW', routes.newsStudio, 'client', SquarePen, { permission: 'news:write', inMenu: true, menuCode: 'NEWS' }),
  screen('ALRT', 'ALRT', routes.alerts, 'client', Bell, { permission: 'alerts:write', module: 'monitoring', inMenu: true }),
  screen('CFG', 'CFG', routes.settings, 'client', Settings, { inMenu: true }),

  // Client screens opened from the command bar or from another screen.
  screen('DES', 'DES', routes.security, 'client', FileText, { permission: 'market:read', module: 'monitoring' }),
  // Screen 31, the index profile (fifth version): "BVMAC-A DES"; it lights MKT's entry (ROADMAP decision 44).
  screen('IDX', 'IDX', routes.indexProfile, 'client', ChartLine, { permission: 'market:read', module: 'monitoring' }),
  // Screen 30, DL (fifth version): every account type, from the command bar and the user menu, not the left menu (ROADMAP decision 43).
  screen('DL', 'DL', routes.dataDownload, 'client', Download),
  screen('PUBNEW', 'PUB NEW', routes.publishingStudio, 'client', PenLine, { permission: 'publications:write' }),
  screen('NETME', 'NET ME', routes.networkProfile, 'client', IdCard, { permission: 'directory:profile' }),
  screen('OPTRES', 'OPT RES', routes.optimizerResult, 'client', ChartScatter, { permission: 'portfolios:optimize', module: 'portfolio', menuCode: 'OPT' }),

  // Back-office, Data admin (screen 6).
  screen('DATA', 'DATA', routes.dataSession, 'backoffice', Database, { permission: 'data:import', inMenu: true }),
  screen('IMP', 'IMP', routes.dataImport, 'backoffice', Upload, { permission: 'data:import', inMenu: true }),
  // IMP FIN, the audited accounts (seventh version, screen 36; ROADMAP decision 72): from IMP, whose entry it lights.
  screen('IMPFIN', 'IMP FIN', routes.dataFinancials, 'backoffice', FileCheck, { permission: 'data:import', menuCode: 'IMP' }),
  screen('CORR', 'CORR', routes.dataCorrections, 'backoffice', Wrench, { permission: 'data:import', inMenu: true }),
  screen('NEWS', 'NEWS', routes.dataContent, 'backoffice', Newspaper, { permission: 'content:publish', inMenu: true }),
  screen('EODH', 'EODH', routes.dataEodhd, 'backoffice', Server, { permission: 'data:import', inMenu: true }),
  screen('HIST', 'HIST', routes.dataHistory, 'backoffice', History, { permission: 'data:import', inMenu: true }),

  // Back-office, Admin (screen 9).
  screen('USER', 'USER', routes.adminUsers, 'backoffice', Users, { permission: 'users:manage', inMenu: true }),
  // SUBS, the subscriptions (screen 14), then MPAY, the media payments (screen 18), as the spec's menu orders them; the
  // news sources (ROADMAP decision 6), which have no place there, after MPAY.
  screen('SUBS', 'SUBS', routes.adminSubscriptions, 'backoffice', CreditCard, { permission: 'subscriptions:manage', inMenu: true }),
  screen('MPAY', 'MPAY', routes.adminMediaPayments, 'backoffice', HandCoins, { permission: 'news:payments', inMenu: true }),
  screen('SRC', 'SRC', routes.adminSources, 'backoffice', Rss, { permission: 'news:payments', inMenu: true }),
  screen('ANLY', 'ANLY', routes.adminAnalysts, 'backoffice', UserCheck, { permission: 'moderation:manage', inMenu: true }),
  screen('MOD', 'MOD', routes.adminModeration, 'backoffice', ShieldCheck, { permission: 'moderation:manage', inMenu: true }),
  screen('PAY', 'PAY', routes.adminPayouts, 'backoffice', Wallet, { permission: 'payouts:manage', inMenu: true }),
  // The RFQ's back-office (ROADMAP decisions 17 and 26), one entry before CFG: every agreement (screen 23, step 46) at
  // /admin/rfq; the BEAC's daily reporting (screen 24, step 47) at /admin/rfq/reports beside it under the RFQ's tabs, the
  // entry lit on both.
  screen('ADMAGR', 'RFQ AGR', routes.adminRfq, 'backoffice', Handshake, { permission: 'rfq:report', inMenu: true, menuCode: 'RFQ' }),
  screen('RFQREP', 'RFQ REP', routes.adminRfqReports, 'backoffice', Handshake, { permission: 'rfq:report', menuCode: 'RFQ' }),
  // RFQ CPL (sixth version, ROADMAP step 62): the completion's disputes and every participant's ratios, beside RFQ REP.
  screen('RFQCPL', 'RFQ CPL', routes.adminRfqCompletion, 'backoffice', Handshake, { permission: 'rfq:report', menuCode: 'RFQ' }),
  screen('ADMCFG', 'CFG', routes.adminSettings, 'backoffice', Settings, { permission: 'settings:manage', inMenu: true }),
  // An employee's own profile and security, CFG's two panels (B72 of ROADMAP step 50: the Data admin and the Admin had none):
  // from the user menu and the command bar, as NET ME.
  screen('MYCFG', 'ME', routes.account, 'backoffice', IdCard),
  screen('ADMDL', 'DL', routes.adminDataDownload, 'backoffice', Download),
  screen('AUDT', 'AUDT', routes.adminAudit, 'backoffice', ScrollText, { permission: 'audit:read', inMenu: true }),
]

export function screenById(id: ScreenTextKey): ScreenDefinition {
  const found = SCREENS.find((candidate) => candidate.id === id)
  if (!found) throw new Error(`Unknown screen ${id}`)
  return found
}
