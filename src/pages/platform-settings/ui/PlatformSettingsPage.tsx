import { ScreenWorkspace, type ScreenPanel } from '@/features/workspace-layout'
import {
  BackupsPanel,
  DemoDataPanel,
  DirectorySettingsPanel,
  LegalDocumentsPanel,
  MacroSettingsPanel,
  PaymentInformationPanel,
  PermissionsPanel,
  PlatformSettingsPanel,
  RfqSettingsPanel,
  SpecialtiesPanel,
  SvtComplianceSettingsPanel,
} from '@/widgets/platform-settings-panels'
import { ExportSettingsPanel } from '@/widgets/export-admin-panels'

/**
 * ADMCFG has no mockup: the settings on the left, the permission matrix on the right, and below
 * it the directory and the messaging, then the specialties; under them all, FX's currencies
 * (step 39), which ECO's countries and tiles join with step 40; beside them the RFQ (step 43).
 */
const LAYOUT: readonly ScreenPanel[] = [
  { i: 'settings', name: 'platformSettings', x: 0, y: 0, w: 4, h: 26, minW: 4, minH: 10 },
  { i: 'permissions', name: 'permissions', x: 4, y: 0, w: 8, h: 14, minW: 5, minH: 8 },
  { i: 'directory', name: 'directorySettings', x: 4, y: 14, w: 4, h: 12, minW: 3, minH: 8 },
  { i: 'specialties', name: 'specialties', x: 8, y: 14, w: 4, h: 12, minW: 3, minH: 8 },
  // The backups of the data and their restores (ROADMAP step 109), under the first panels.
  { i: 'backups', name: 'backups', x: 0, y: 26, w: 12, h: 24, minW: 6, minH: 10 },
  { i: 'macro', name: 'macroSettings', x: 0, y: 50, w: 6, h: 16, minW: 3, minH: 8 },
  { i: 'rfq', name: 'rfqSettings', x: 6, y: 50, w: 6, h: 16, minW: 3, minH: 8 },
  // DL's sources and limits (screen 30, fifth version; ROADMAP decision 41).
  { i: 'exports', name: 'exportAdmin', x: 0, y: 66, w: 8, h: 16, minW: 5, minH: 8 },
  // The demo data in one click (client's question of 28 November 2026).
  { i: 'demoData', name: 'demoData', x: 8, y: 66, w: 4, h: 16, minW: 3, minH: 8 },
  // What the clients pay to (ROADMAP step 82): the mobile money numbers and the bank account.
  {
    i: 'paymentInformation',
    name: 'paymentInformation',
    x: 0,
    y: 82,
    w: 8,
    h: 18,
    minW: 5,
    minH: 8,
  },
  // The SVTs' compliance (screen 47, ROADMAP step 97): the criteria and report addresses by
  // State, the code of conduct.
  {
    i: 'svtCompliance',
    name: 'svtComplianceSettings',
    x: 0,
    y: 100,
    w: 12,
    h: 20,
    minW: 6,
    minH: 8,
  },
  // The terms of use and the privacy policy (ROADMAP step 100): HTML, in French and in English.
  { i: 'legal', name: 'legalDocuments', x: 0, y: 120, w: 12, h: 30, minW: 6, minH: 12 },
]

/**
 * ADMCFG (spec sections 12 to 15): quotas by account type, the price range, commission and
 * moderation mode of research, the risk-free rate, the permissions of each account type, the
 * defaults and limits of the directory and the messaging, the list of specialties, and the
 * currencies FX shows (spec section 10, /admin/macro/settings), the RFQ's switch and licensed SVTs
 * (/admin/rfq/svt), the terms of use and the privacy policy (ROADMAP step 100), and the backups of
 * the data with their restores (ROADMAP step 109).
 */
export function PlatformSettingsPage() {
  const panels = {
    settings: <PlatformSettingsPanel />,
    permissions: <PermissionsPanel />,
    backups: <BackupsPanel />,
    directory: <DirectorySettingsPanel />,
    specialties: <SpecialtiesPanel />,
    macro: <MacroSettingsPanel />,
    rfq: <RfqSettingsPanel />,
    exports: <ExportSettingsPanel />,
    demoData: <DemoDataPanel />,
    paymentInformation: <PaymentInformationPanel />,
    svtCompliance: <SvtComplianceSettingsPanel />,
    legal: <LegalDocumentsPanel />,
  }
  return <ScreenWorkspace screenId="ADMCFG" defaultLayout={LAYOUT} panels={panels} />
}
