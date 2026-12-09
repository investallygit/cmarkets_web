import type {
  BankAccountDto,
  MobileMoneyOperator,
  PaymentInformationDto,
  PaymentInformationInput,
} from '@/shared/api/contracts'
import { isMobileMoneyNumber } from '@/shared/lib/phone'

/** CMarket.Api's bounds (ReceivingNumber, BankAccount; ROADMAP step 82). */
export const MAX_NUMBERS = 5
export const NAME_MAX = 100
const ACCOUNT_MIN = 8
const ACCOUNT_MAX = 34

/** A number as the form edits it. */
export interface NumberRow {
  key: string
  operator: MobileMoneyOperator
  number: string
  holderName: string
}

/** The bank account as the form edits it; null while none is entered. */
export interface BankForm {
  bankName: string
  holderName: string
  accountNumber: string
  bic: string
}

export type NumberError = 'number' | 'duplicate' | 'holder' | null
export type BankErrors = Partial<Record<'bankName' | 'holderName' | 'accountNumber' | 'bic', true>>

/** The IBAN or account number in capitals without spaces; null when it is not one. */
export function accountNumberOf(value: string): string | null {
  const compact = value.replace(/\s+/g, '').toUpperCase()
  return compact.length >= ACCOUNT_MIN &&
    compact.length <= ACCOUNT_MAX &&
    /^[A-Z0-9]+$/.test(compact)
    ? compact
    : null
}

/** The BIC in capitals: four letters for the bank, two for its country, two or five more. */
export function bicOf(value: string): string | null {
  const bic = value.trim().toUpperCase()
  return /^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(bic) ? bic : null
}

/** "CM2110005000010123456789012" → "CM21 1000 5000 0101 2345 6789 012", as a payer copies it. */
export function groupAccountNumber(value: string): string {
  return value.replace(/\s+/g, '').replace(/(.{4})(?=.)/g, '$1 ')
}

/** The national digits of a CEMAC number, which two rows may not share: "+237 6 99…" → "699…". */
function nationalOf(value: string): string {
  const digits = value.replace(/\D/g, '').replace(/^00/, '')
  return digits.slice(3)
}

const named = (value: string) => value.trim().length > 0 && value.trim().length <= NAME_MAX

/** What is wrong with each number row, in the order of the rows. */
export function numberErrors(rows: readonly NumberRow[]): NumberError[] {
  const seen = new Set<string>()
  return rows.map((row) => {
    if (!isMobileMoneyNumber(row.number)) return 'number'
    const national = nationalOf(row.number)
    if (seen.has(national)) return 'duplicate'
    seen.add(national)
    return named(row.holderName) ? null : 'holder'
  })
}

/** What is wrong with the bank account entered; empty when it is fine or none is entered. */
export function bankErrors(bank: BankForm | null): BankErrors {
  if (!bank) return {}
  const errors: BankErrors = {}
  if (!named(bank.bankName)) errors.bankName = true
  if (!named(bank.holderName)) errors.holderName = true
  if (!accountNumberOf(bank.accountNumber)) errors.accountNumber = true
  if (bank.bic.trim() && !bicOf(bank.bic)) errors.bic = true
  return errors
}

export function bankFormOf(bank: BankAccountDto | null): BankForm | null {
  return bank
    ? {
        bankName: bank.bankName,
        holderName: bank.holderName ?? '',
        accountNumber: groupAccountNumber(bank.accountNumber),
        bic: bank.bic ?? '',
      }
    : null
}

export function numberRowsOf(information: PaymentInformationDto): NumberRow[] {
  return information.numbers.map((number) => ({
    key: number.number,
    operator: number.operator,
    number: number.number,
    holderName: number.holderName,
  }))
}

/** What PUT /payments/information takes from the form. */
export function paymentInformationInput(
  rows: readonly NumberRow[],
  bank: BankForm | null,
): PaymentInformationInput {
  return {
    numbers: rows.map(({ operator, number, holderName }) => ({
      operator,
      number: number.trim(),
      holderName: holderName.trim(),
    })),
    bank: bank
      ? {
          bankName: bank.bankName.trim(),
          holderName: bank.holderName.trim(),
          accountNumber: accountNumberOf(bank.accountNumber) ?? bank.accountNumber.trim(),
          bic: bank.bic.trim() ? (bicOf(bank.bic) ?? bank.bic.trim()) : null,
        }
      : null,
  }
}
