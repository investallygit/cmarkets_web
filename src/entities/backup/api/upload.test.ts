import { describe, expect, it, vi } from 'vitest'
import type { BackupDto, BackupUploadDto } from '@/shared/api/contracts'
import { uploadBackupFile, type UploadCalls, type UploadProgress } from './upload'

describe('uploadBackupFile (ROADMAP step 109)', () => {
  it('sends the file in parts at the offsets the server holds, then finishes it', async () => {
    const bytes = new Uint8Array(10).map((_, index) => index)
    const file = Object.assign(new Blob([bytes]), { name: 'backup.zip' })
    const upload: BackupUploadDto = {
      id: 'u1',
      fileName: 'backup.zip',
      size: 10,
      received: 0,
      chunkBytes: 4,
    }
    const parts: { offset: number; size: number }[] = []
    let received = 0
    const calls: UploadCalls = {
      startUpload: vi.fn().mockResolvedValue(upload),
      appendUpload: vi.fn(async (_id: string, offset: number, part: Blob) => {
        parts.push({ offset, size: part.size })
        received = offset + part.size
        return { ...upload, received }
      }),
      finishUpload: vi.fn().mockResolvedValue({ id: 'u1', fileName: 'backup.zip' } as BackupDto),
    }
    const progress: UploadProgress[] = []

    const backup = await uploadBackupFile(file, (step) => progress.push(step), calls)

    expect(calls.startUpload).toHaveBeenCalledWith('backup.zip', 10)
    expect(parts).toEqual([
      { offset: 0, size: 4 },
      { offset: 4, size: 4 },
      { offset: 8, size: 2 },
    ])
    expect(progress.map((step) => step.sent)).toEqual([0, 4, 8, 10])
    expect(calls.finishUpload).toHaveBeenCalledWith('u1')
    expect(backup.id).toBe('u1')
  })
})
