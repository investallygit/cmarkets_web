import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ImportType, ImportTypeDto } from '@/shared/api/contracts'
import { dataAdminApi } from '@/shared/api/endpoints'
import { ImportTemplateList } from './ImportTemplateList'

const file = (type: ImportType): ImportTypeDto => ({
  type,
  frequency: 'onDemand',
  columns: [{ name: 'code', kind: 'code', required: true }],
  checks: [],
  changeThreshold: null,
})

function renderList() {
  vi.spyOn(dataAdminApi, 'importTypes').mockResolvedValue(
    (['securities', 'bond-master', 'index-list', 'index-constituents'] as const).map(file),
  )
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ImportTemplateList />
    </QueryClientProvider>,
  )
  return userEvent.setup()
}

describe('ImportTemplateList (ROADMAP decisions 121 to 123)', () => {
  afterEach(() => vi.restoreAllMocks())

  it('goes to a file named in "Upload after", its name in bold and focused', async () => {
    const user = renderList()
    const constituents = (
      await screen.findByRole('heading', { name: 'Index constituents' })
    ).closest('li') as HTMLElement
    expect(constituents).toHaveTextContent('Upload after: Index list; Securities or Bond list')
    const list = screen.getByRole('heading', { name: 'Index list', level: 4 })
    expect(list).not.toHaveClass('font-bold')

    await user.click(within(constituents).getByRole('button', { name: 'Index list' }))
    expect(list).toHaveClass('font-bold')
    expect(list).toHaveFocus()

    // Another file moves the bold to it.
    await user.click(within(constituents).getByRole('button', { name: 'Bond list' }))
    const bonds = screen.getByRole('heading', { name: 'Bond list', level: 4 })
    expect(bonds).toHaveClass('font-bold')
    expect(bonds).toHaveFocus()
    expect(list).not.toHaveClass('font-bold')
  })

  it('downloads a file of the example set and the whole set', async () => {
    const user = renderList()
    const example = vi.spyOn(dataAdminApi, 'example').mockResolvedValue(new Blob(['code']))
    const all = vi.spyOn(dataAdminApi, 'examples').mockResolvedValue(new Blob(['zip']))
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:example')
    vi.spyOn(URL, 'revokeObjectURL').mockReturnValue(undefined)

    await user.click(await screen.findByRole('button', { name: 'Securities example, CSV' }))
    expect(example).toHaveBeenCalledWith('securities', 'csv')
    await user.click(screen.getByRole('button', { name: 'Download all the example files (zip)' }))
    expect(all).toHaveBeenCalled()
  })

  it("shows a column's meaning on hover and on focus", async () => {
    const user = renderList()
    const securities = (
      await screen.findByRole('heading', { name: 'Securities', level: 4 })
    ).closest('li') as HTMLElement
    await user.hover(within(securities).getByText('code'))
    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      "The share's code, which every other file uses",
    )
    await user.unhover(within(securities).getByText('code'))
    // The card closes a moment after the pointer leaves (WCAG 1.4.13: time to move onto it).
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull())
    const constituents = screen
      .getByRole('heading', { name: 'Index constituents', level: 4 })
      .closest('li') as HTMLElement
    within(constituents).getByText('code').focus()
    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      "A member: a share's code or a bond's ticker, already listed.",
    )
  })
})
