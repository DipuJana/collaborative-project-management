import { apiRequest } from '../../services/apiClient'
import type {
  InviteMemberInput,
  InviteMemberResponse,
  JoinRequestActionResponse,
  ProjectJoinRequest,
  ProjectJoinRequestsResponse,
  ProjectMember,
  ProjectMembersResponse,
} from './member.types'

export async function getProjectMembers(
  projectId: string,
): Promise<ProjectMember[]> {
  const response = await apiRequest<ProjectMembersResponse>(
    `/projects/${projectId}/members`,
    {
      requiresAuth: true,
    },
  )
  return response.members
}

export async function inviteMember(
  projectId: string,
  input: InviteMemberInput,
): Promise<InviteMemberResponse> {
  return apiRequest<InviteMemberResponse>(`/projects/${projectId}/invitations`, {
    method: 'POST',
    body: input,
    requiresAuth: true,
  })
}

export async function getProjectJoinRequests(
  projectId: string,
): Promise<ProjectJoinRequest[]> {
  const response = await apiRequest<ProjectJoinRequestsResponse>(
    `/projects/${projectId}/join-requests`,
    {
      requiresAuth: true,
    },
  )
  return response.requests
}

export async function approveProjectJoinRequest(
  projectId: string,
  requestId: string,
): Promise<JoinRequestActionResponse> {
  return apiRequest<JoinRequestActionResponse>(
    `/projects/${projectId}/join-requests/${requestId}/approve`,
    {
      method: 'POST',
      requiresAuth: true,
    },
  )
}

export async function rejectProjectJoinRequest(
  projectId: string,
  requestId: string,
): Promise<JoinRequestActionResponse> {
  return apiRequest<JoinRequestActionResponse>(
    `/projects/${projectId}/join-requests/${requestId}/reject`,
    {
      method: 'POST',
      requiresAuth: true,
    },
  )
}
