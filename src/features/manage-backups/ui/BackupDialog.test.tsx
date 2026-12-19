import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { BACKUP_PARTS, type BackupsDto } from '@/shared/api/contracts'
import { backupsApi } from '@/shared/api/endpoints'
import { BackupDialog } from './BackupDialog'

vi.mock('@/shared/api/endpoints', () => ({
  backupsApi: { startBackup: vi.fn() },
}))

const STATUS: BackupsDto = {
  parts: BACKUP_PARTS.map((part, index) => ({
    part,
    tables: part === 'files' ? 0 : 3,
    rows: part === 'files' ? 0 : 1_000 * (index + 1),
    files: part === 'files' ? 12 : 0,
    dataBytes: 4_000_000,
    estimatedBytes: 1_048_576,
    estimatedSeconds: 6,
  })),
  basis: {
    source: 'default',
    since: null,
    rowsPerSecond: 15_000,
    restoreRowsPerSecond: 8_000,
    bytesPerDataByte: 0.25,
  },
  freeBytes: 20 * 1_048_576,
  running: null,
  backups: [],
  restores: [],
}

function renderDialog(status: BackupsDto = STATUS) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const onClose = vi.fn()
  render(
    <QueryClientProvider client={queryClient}>
      <BackupDialog status={status} onClose={onClose} />
    </QueryClientProvider>,
  )
  return { user: userEvent.setup(), onClose }
}

afterEach(() => vi.clearAllMocks())

describe('BackupDialog (ROADMAP step 109)', () => {
  it('ticks every part, gives each its estimate and the total, and backs up the parts kept', async () => {
    vi.mocked(backupsApi.startBackup).mockResolvedValue(STATUS)
    const { user, onClose } = renderDialog()
    const parts = screen.getByRole('group', { name: 'Parts to back up' })
    expect(within(parts).getByRole('checkbox', { name: 'Every part (14)' })).toBeChecked()
    expect(within(parts).getAllByRole('listitem')).toHaveLength(14)
    expect(within(parts).getAllByRole('listitem')[0]).toHaveTextContent(
      '1,000 rows in 3 tables1.0 MBabout 10 seconds',
    )
    expect(within(parts).getAllByRole('listitem')[13]).toHaveTextContent('12 files')
    // 14 parts of 1 MB and 6 s each.
    expect(screen.getByRole('status')).toHaveTextContent(
      'Estimate: a file of about 14.0 MB, made in about 1 minute.',
    )
    expect(screen.getByRole('status')).toHaveTextContent('Space left on the server: 20.0 MB.')

    await user.click(within(parts).getByRole('checkbox', { name: 'Every part (14)' }))
    expect(screen.getByRole('status')).toHaveTextContent('Choose at least one part.')
    expect(screen.getByRole('button', { name: 'Back up' })).toBeDisabled()
    await user.click(within(parts).getByRole('checkbox', { name: 'Prices and market data' }))
    await user.click(within(parts).getByRole('checkbox', { name: 'Accounts and organisations' }))
    expect(screen.getByRole('status')).toHaveTextContent(
      'Estimate: a file of about 2.0 MB, made in about 15 seconds.',
    )
    await user.type(screen.getByRole('textbox', { name: 'Note' }), 'Before the new plans')
    await user.click(screen.getByRole('button', { name: 'Back up' }))

    expect(backupsApi.startBackup).toHaveBeenCalledWith({
      parts: ['accounts', 'market'],
      note: 'Before the new plans',
    })
    expect(onClose).toHaveBeenCalled()
  })

  it('refuses a backup larger than the space left on the server', () => {
    renderDialog({ ...STATUS, freeBytes: 5 * 1_048_576 })
    expect(screen.getByRole('status')).toHaveTextContent(
      'The server has 5.0 MB left, less than this backup needs',
    )
    expect(screen.getByRole('button', { name: 'Back up' })).toBeDisabled()
  })
})
