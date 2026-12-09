import { describe, expect, it } from 'vitest'
import {
  accountNumberOf,
  bankErrors,
  bicOf,
  groupAccountNumber,
  numberErrors,
  paymentInformationInput,
  type NumberRow,
} from './paymentInformation'

const row = (number: string, holderName = 'CMarkets SA'): NumberRow => ({
  key: number,
  operator: 'orange',
  number,
  holderName,
})

describe('payment information (ROADMAP step 82)', () => {
  it('keeps an IBAN or an account number in capitals without spaces', () => {
    expect(accountNumberOf(' cm21 1000 5000 0101 2345 6789 012 ')).toBe(
      'CM2110005000010123456789012',
    )
    expect(accountNumberOf('10005000010123456789012')).toBe('10005000010123456789012')
    expect(accountNumberOf('12 34')).toBeNull()
    expect(accountNumberOf('CM21-1000-5000')).toBeNull()
    expect(groupAccountNumber('CM2110005000010123456789012')).toBe(
      'CM21 1000 5000 0101 2345 6789 012',
    )
  })

  it('reads a BIC of 8 or 11 characters', () => {
    expect(bicOf(' ccbacmcx ')).toBe('CCBACMCX')
    expect(bicOf('CCBACMCXXXX')).toBe('CCBACMCXXXX')
    expect(bicOf('CCBA')).toBeNull()
    expect(bicOf('1CBACMCX')).toBeNull()
  })

  it('says what is wrong with each number, a number given twice included', () => {
    expect(
      numberErrors([
        row('+237 6 99 00 00 00'),
        row('237699000000'),
        row('+33 6 12 34 56 78'),
        row('+241 06 12 34 56', ' '),
      ]),
    ).toEqual([null, 'duplicate', 'number', 'holder'])
  })

  it('checks a bank account only once one is entered, its BIC optional', () => {
    expect(bankErrors(null)).toEqual({})
    expect(
      bankErrors({
        bankName: 'Afriland',
        holderName: 'CMarkets SA',
        accountNumber: '10005000010123456789012',
        bic: '',
      }),
    ).toEqual({})
    expect(bankErrors({ bankName: ' ', holderName: '', accountNumber: '12', bic: 'XX' })).toEqual({
      bankName: true,
      holderName: true,
      accountNumber: true,
      bic: true,
    })
  })

  it('sends the numbers and the account as the API takes them', () => {
    expect(
      paymentInformationInput([row(' +237 6 99 00 00 00 ', ' CMarkets SA ')], {
        bankName: ' Afriland ',
        holderName: 'CMarkets SA',
        accountNumber: 'cm21 1000 5000 0101 2345 6789 012',
        bic: 'ccbacmcx',
      }),
    ).toEqual({
      numbers: [{ operator: 'orange', number: '+237 6 99 00 00 00', holderName: 'CMarkets SA' }],
      bank: {
        bankName: 'Afriland',
        holderName: 'CMarkets SA',
        accountNumber: 'CM2110005000010123456789012',
        bic: 'CCBACMCX',
      },
    })
    expect(paymentInformationInput([], null)).toEqual({ numbers: [], bank: null })
  })
})
