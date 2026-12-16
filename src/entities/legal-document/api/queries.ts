import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ADMIN_QUERY_ROOT, useRefreshAdminData } from '@/shared/api'
import type { AdminLegalDocumentDto, LegalDocumentKind } from '@/shared/api/contracts'
import { legalApi } from '@/shared/api/endpoints'

export const legalKeys = {
  all: ['legal'] as const,
  document: (kind: LegalDocumentKind) => [...legalKeys.all, kind] as const,
  admin: () => [...ADMIN_QUERY_ROOT, 'legal-documents'] as const,
}

/** GET /legal/{kind}, open to visitors: the terms of use or the privacy policy, both languages. */
export function useLegalDocument(kind: LegalDocumentKind) {
  return useQuery({
    queryKey: legalKeys.document(kind),
    queryFn: ({ signal }) => legalApi.document(kind, signal),
  })
}

/** GET /admin/legal-documents (ADMCFG): both documents, who saved each last. */
export function useAdminLegalDocuments() {
  return useQuery({
    queryKey: legalKeys.admin(),
    queryFn: ({ signal }) => legalApi.adminDocuments(signal),
  })
}

/**
 * PUT /admin/legal-documents/{kind}: the document as the API cleaned and kept it replaces the
 * Admin's list at once (the form starts again from it), and the public pages read it again.
 */
export function useSaveLegalDocument() {
  const queryClient = useQueryClient()
  const refresh = useRefreshAdminData()
  return useMutation({
    mutationFn: legalApi.save,
    onSuccess: (saved) => {
      queryClient.setQueryData<AdminLegalDocumentDto[]>(legalKeys.admin(), (documents) =>
        documents?.map((document) => (document.kind === saved.kind ? saved : document)),
      )
      void queryClient.invalidateQueries({ queryKey: legalKeys.all })
      refresh()
    },
  })
}
