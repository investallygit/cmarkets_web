import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ImportColumnDto, ImportDto, ImportRowDto } from '@/shared/api/contracts'
import { dataAdminApi } from '@/shared/api/endpoints'
import { ImportRowDialog } from './ImportRowDialog'

// A Securities file of step 101: a share with a new sector, a share described again, and an ISIN
// another security holds.
const upload: ImportDto = {
  id: 'securities-1',
  type: 'securities',
  fileName: 'titres_20261215.csv',
  sessionDate: '2026-12-15',
  columns: ['code', 'isin', 'name', 'sector', 'country', 'shares'],
  status: 'ready',
  counts: { read: 3, new: 1, changed: 1, unchanged: 0, alerts: 1, alertsChecked: 0, errors: 1 },
  uploadedAt: '2026-12-16T17:51:00Z',
  uploadedBy: 'D. Kiyindou',
  publishedAt: null,
  publishedBy: null,
  rollback: null,
  replacesId: null,
}

const columns: ImportColumnDto[] = [
  { name: 'code', kind: 'code', required: true },
  { name: 'isin', kind: 'code', required: true },
  { name: 'name', kind: 'text', required: true },
  { name: 'sector', kind: 'text', required: false },
  { name: 'country', kind: 'text', required: false },
  { name: 'shares', kind: 'integer', required: false },
]

const row = (
  line: number,
  values: ImportRowDto['values'],
  rest: Partial<ImportRowDto>,
): ImportRowDto => ({
  id: `row-${line}`,
  line,
  values,
  stored: null,
  status: 'new',
  issues: [],
  checked: false,
  edited: false,
  ...rest,
})

const rows: ImportRowDto[] = [
  row(
    2,
    {
      code: 'E2E-SHARE',
      isin: 'CM0000099991',
      name: 'Société Camerounaise de Réassurance et de Participations',
      sector: 'Réassurance',
      country: 'CM',
      shares: 1_000_000,
    },
    {
      status: 'alert',
      issues: [
        {
          code: 'newSector',
          severity: 'alert',
          column: 'sector',
          params: { text: 'Réassurance' },
          message: '',
        },
      ],
    },
  ),
  row(
    3,
    {
      code: 'SEMC',
      isin: 'CM0000010009',
      name: 'SEMC SA',
      sector: '',
      country: 'CM',
      shares: 1_200_000,
    },
    {
      status: 'changed',
      stored: { name: 'SEMC', isin: 'CM0000010009', shares: 1_000_000, country: 'CM' },
      edited: true,
    },
  ),
  row(
    4,
    { code: 'XYZ', isin: 'CM0000010009', name: 'XYZ SA', sector: null, country: 'GA', shares: 5 },
    {
      status: 'error',
      issues: [{ code: 'codeTaken', severity: 'error', column: 'isin', params: {}, message: '' }],
    },
  ),
]

function Shown({ first, editable = true }: { first: number; editable?: boolean }) {
  const [shown, setShown] = useState<ImportRowDto | null>(rows[first])
  return (
    <QueryClientProvider client={new QueryClient()}>
      <ImportRowDialog
        upload={upload}
        rows={rows}
        row={shown}
        columns={columns}
        editable={editable}
        onShow={setShown}
        onFix={onFix}
        onClose={() => setShown(null)}
      />
    </QueryClientProvider>
  )
}

const onFix = vi.fn()
const value = (label: string) => {
  const term = screen.getByText(label, { selector: 'dt' })
  return term.nextElementSibling as HTMLElement
}

afterEach(() => vi.restoreAllMocks())

describe('ImportRowDialog', () => {
  it('shows each value whole, the stored one under a value the row changes', () => {
    render(<Shown first={1} />)
    const dialog = screen.getByRole('dialog', { name: 'Row 2' })
    expect(dialog).toHaveTextContent('Changed · line 3 of the file · fixed on screen')
    expect(dialog).toHaveTextContent(
      'Changes what is stored: the stored value shows under each value that changes.',
    )
    expect(value('Name')).toHaveTextContent('SEMC SAStored: SEMC')
    expect(value('Shares')).toHaveTextContent('1,200,000Stored: 1,000,000')
    // The same as stored: no former value.
    expect(value('ISIN')).toHaveTextContent(/^CM0000010009$/)
    expect(value('Country')).toHaveTextContent(/^Cameroon$/)
    expect(value('Sector')).toHaveTextContent('empty')
  })

  it('names the sector a new sector asks to check, and ticks "Alert checked" from there', async () => {
    const user = userEvent.setup()
    const patch = vi
      .spyOn(dataAdminApi, 'patchRow')
      .mockResolvedValue({ ...rows[0], checked: true })
    render(<Shown first={0} />)
    const dialog = screen.getByRole('dialog', { name: 'Row 1' })
    // The name the table cuts, whole.
    expect(value('Name')).toHaveTextContent(
      'Société Camerounaise de Réassurance et de Participations',
    )
    expect(dialog).toHaveTextContent(
      "Check the sector against the issuer's records, fix the row if needed, then tick “Alert checked”.",
    )
    expect(within(dialog).getByRole('listitem')).toHaveTextContent(
      'New sector “Réassurance”: added on publication',
    )
    await user.click(within(dialog).getByRole('checkbox', { name: 'Alert checked' }))
    expect(patch).toHaveBeenCalledWith('securities-1', 'row-2', { checked: true })
  })

  it('goes from row to row, Fix row giving the row shown', async () => {
    const user = userEvent.setup()
    render(<Shown first={0} />)
    const previous = screen.getByRole('button', { name: 'Previous row' })
    const next = screen.getByRole('button', { name: 'Next row' })
    expect(previous).toBeDisabled()
    expect(screen.getByText('1 of 3')).toBeInTheDocument()
    await user.click(next)
    await user.click(next)
    expect(screen.getByRole('dialog', { name: 'Row 3' })).toHaveTextContent(
      'Error · line 4 of the file',
    )
    expect(screen.getByRole('listitem')).toHaveTextContent('ISIN: the ISIN of another security')
    expect(value('ISIN')).toHaveClass('text-down')
    // The last row: Next is disabled, the focus goes to Previous.
    expect(next).toBeDisabled()
    expect(previous).toHaveFocus()
    await user.click(screen.getByRole('button', { name: 'Fix row' }))
    expect(onFix).toHaveBeenCalledWith(rows[2])
  })

  it('leaves Fix row and the hints out once the file is published', () => {
    render(<Shown first={2} editable={false} />)
    const dialog = screen.getByRole('dialog', { name: 'Row 3' })
    expect(within(dialog).queryByRole('button', { name: 'Fix row' })).not.toBeInTheDocument()
    expect(dialog).not.toHaveTextContent('Publish waits')
    // The corner's X and the footer's button both close it.
    expect(within(dialog).getAllByRole('button', { name: 'Close' })).toHaveLength(2)
  })
})
