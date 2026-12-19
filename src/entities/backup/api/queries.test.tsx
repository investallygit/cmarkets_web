import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { backupsApi } from '@/shared/api/endpoints'
import { saveBlob } from '@/shared/lib/download'
import { useDownloadBackup } from './queries'

vi.mock('@/shared/api/endpoints', () => ({
  backupsApi: { file: vi.fn(), downloaded: vi.fn() },
}))
vi.mock('@/shared/lib/download', () => ({ saveBlob: vi.fn() }))

function renderDownload() {
  const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return renderHook(() => useDownloadBackup(), { wrapper })
}

const BACKUP = { id: 'b1', fileName: 'cmarkets-backup-2026-12-19-2010.zip' }

describe('useDownloadBackup (ROADMAP step 111)', () => {
  beforeEach(() => {
    vi.mocked(backupsApi.file).mockReset()
    vi.mocked(backupsApi.downloaded).mockReset().mockResolvedValue(undefined)
    vi.mocked(saveBlob).mockReset()
  })

  it('saves the archive under its name, then has the server delete its copy', async () => {
    const archive = new Blob(['PK'])
    vi.mocked(backupsApi.file).mockResolvedValue(archive)
    const { result } = renderDownload()

    await act(() => result.current.mutateAsync(BACKUP))

    expect(saveBlob).toHaveBeenCalledWith(archive, BACKUP.fileName)
    expect(backupsApi.downloaded).toHaveBeenCalledWith('b1')
    expect(vi.mocked(saveBlob).mock.invocationCallOrder[0]).toBeLessThan(
      vi.mocked(backupsApi.downloaded).mock.invocationCallOrder[0],
    )
  })

  it('leaves the server its copy when the download fails', async () => {
    vi.mocked(backupsApi.file).mockRejectedValue(new Error('Network error'))
    const { result } = renderDownload()

    act(() => result.current.mutate(BACKUP))

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(saveBlob).not.toHaveBeenCalled()
    expect(backupsApi.downloaded).not.toHaveBeenCalled()
  })
})
