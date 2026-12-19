import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import type { BackupDto } from '@/shared/api/contracts'
import { backupsApi } from '@/shared/api/endpoints'
import { backupKeys } from './queries'

/** How far an upload is: the bytes the server holds of the file's size. */
export interface UploadProgress {
  sent: number
  size: number
}

/** The calls an upload makes, as backupsApi gives them (the tests pass their own). */
export type UploadCalls = Pick<typeof backupsApi, 'startUpload' | 'appendUpload' | 'finishUpload'>

/**
 * Uploads a backup file in parts (ROADMAP step 109): the server says how large a part may be, each
 * part goes at the offset the server holds, a part refused is never sent twice by itself, and the
 * file received whole is read and listed by the server as an uploaded backup.
 */
export async function uploadBackupFile(
  file: Blob & { name: string },
  onProgress: (progress: UploadProgress) => void,
  calls: UploadCalls = backupsApi,
  signal?: AbortSignal,
): Promise<BackupDto> {
  const upload = await calls.startUpload(file.name, file.size)
  let offset = upload.received
  onProgress({ sent: offset, size: file.size })
  while (offset < file.size) {
    signal?.throwIfAborted()
    const part = file.slice(offset, Math.min(offset + upload.chunkBytes, file.size))
    const answer = await calls.appendUpload(upload.id, offset, part, signal)
    offset = answer.received
    onProgress({ sent: offset, size: file.size })
  }
  return calls.finishUpload(upload.id)
}

/** The upload of a backup file, its progress while it runs; the list is read again once it ends. */
export function useUploadBackup() {
  const queryClient = useQueryClient()
  const [progress, setProgress] = useState<UploadProgress | null>(null)
  const mutation = useMutation({
    mutationFn: (file: File) => uploadBackupFile(file, setProgress),
    onSettled: () => {
      setProgress(null)
      void queryClient.invalidateQueries({ queryKey: backupKeys.all })
    },
  })
  return { ...mutation, progress }
}
