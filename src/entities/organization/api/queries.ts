import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isApiError } from '@/shared/api'
import type { DeskRolesInput, MemberUpdateDto } from '@/shared/api/contracts'
import { organizationApi } from '@/shared/api/endpoints'

export const organizationKeys = {
  all: ['organization'] as const,
  current: () => [...organizationKeys.all, 'current'] as const,
  members: () => [...organizationKeys.all, 'members'] as const,
  limits: () => [...organizationKeys.all, 'limits'] as const,
}

/** GET /organization: null for an individual account (a 404), not asked when /me says so. */
export function useOrganization(enabled = true) {
  return useQuery({
    queryKey: organizationKeys.current(),
    queryFn: async ({ signal }) => {
      try {
        return await organizationApi.current(signal)
      } catch (error) {
        if (isApiError(error, 404)) return null
        throw error
      }
    },
    enabled,
  })
}

/** GET /organization/members: the members, then the invitations not yet accepted. */
export function useMembers(enabled: boolean) {
  return useQuery({
    queryKey: organizationKeys.members(),
    queryFn: ({ signal }) => organizationApi.members(signal),
    enabled,
  })
}

/** After a change of the members: the list, and the count of the organisation. */
function useRefresh() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: organizationKeys.all })
}

/** POST /organization/members: an invitation by e-mail. */
export function useInviteMember() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: organizationApi.invite,
    onSuccess: refresh,
  })
}

/** PUT /organization/members/{userId}: administrator or member. */
export function useUpdateMember() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: ({ id, update }: { id: string; update: MemberUpdateDto }) =>
      organizationApi.updateMember(id, update),
    onSuccess: refresh,
  })
}

/** DELETE /organization/members/{userId}: a member leaves, or an invitation is withdrawn. */
export function useRemoveMember() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: organizationApi.removeMember,
    onSuccess: refresh,
  })
}

/**
 * PUT /organization/members/{id}/desk-roles (ROADMAP decision 102): the administrator gives a
 * member the Back Office, the Middle Office or the signature. The limits' traders change with it.
 */
export function useSetDeskRoles() {
  const refresh = useRefresh()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: DeskRolesInput }) =>
      organizationApi.setDeskRoles(id, input),
    onSuccess: refresh,
  })
}

/**
 * GET /organization/limits (ROADMAP decision 103): the RFQ's limits of the organisation and its
 * traders, the breaches of 30 days; for its Middle Office alone.
 */
export function useRfqLimits(enabled: boolean) {
  return useQuery({
    queryKey: organizationKeys.limits(),
    queryFn: ({ signal }) => organizationApi.limits(signal),
    enabled,
  })
}

/** PUT /organization/limits: the Middle Office sets them, the whole list at once. */
export function useUpdateRfqLimits() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: organizationApi.updateLimits,
    onSuccess: (limits) => queryClient.setQueryData(organizationKeys.limits(), limits),
  })
}
