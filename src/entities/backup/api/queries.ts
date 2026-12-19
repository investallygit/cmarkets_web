import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ADMIN_QUERY_ROOT } from '@/shared/api'
import type { BackupDto, StartBackupInput, StartRestoreInput } from '@/shared/api/contracts'
import { backupsApi } from '@/shared/api/endpoints'
import { saveBlob } from '@/shared/lib/download'

export const backupKeys = {
  all: [...ADMIN_QUERY_ROOT, 'backups'] as const,
}

/** While a backup or a restore runs, its progress is read again this often. */
const RUNNING_POLL_MS = 2_000

/** GET /admin/backups: the parts with their estimates, the operation running, backups, restores. */
export function useBackups() {
  return useQuery({
    queryKey: backupKeys.all,
    queryFn: ({ signal }) => backupsApi.backups(signal),
    refetchInterval: (query) => (query.state.data?.running ? RUNNING_POLL_MS : false),
    // In another tab too: the backup made downloads by itself when it ends (ROADMAP step 111).
    refetchIntervalInBackground: true,
  })
}

/** POST /admin/backups: the backup starts on the server (202); the status follows it. */
export function useStartBackup() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: StartBackupInput) => backupsApi.startBackup(input),
    onSuccess: (status) => queryClient.setQueryData(backupKeys.all, status),
  })
}

/** POST /admin/backups/{id}/restore: the restore starts on the server (202). */
export function useStartRestore() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: StartRestoreInput }) =>
      backupsApi.restore(id, input),
    onSuccess: (status) => queryClient.setQueryData(backupKeys.all, status),
  })
}

/** DELETE /admin/backups/{id}: the archive leaves the server, the backup stays listed. */
export function useDeleteBackup() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => backupsApi.deleteBackup(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: backupKeys.all }),
  })
}

/**
 * GET /admin/backups/{id}/file: the archive saved under its name (audited by the server); once the
 * browser holds it whole, POST /admin/backups/{id}/downloaded deletes the server's copy (ROADMAP
 * step 111, decision 126).
 */
export function useDownloadBackup() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (backup: Pick<BackupDto, 'id' | 'fileName'>) => {
      saveBlob(await backupsApi.file(backup.id), backup.fileName)
      await backupsApi.downloaded(backup.id)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: backupKeys.all }),
  })
}
