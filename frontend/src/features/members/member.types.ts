import type { ProjectMemberRole } from '../projects/project.types'

export type ProjectMember = {
  userId: string
  name: string
  email: string
  role: ProjectMemberRole
  joinedAt: string
}

export type ProjectMembersResponse = {
  members: ProjectMember[]
}

export type InviteMemberInput = {
  email: string
}

export type InviteMemberResponse = {
  message?: string
  invitation: {
    id: string
    projectId: string
    invitedUserId: string
    invitedBy: string
    status: string
    createdAt: string
  }
}

export type JoinRequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

export type ProjectJoinRequest = {
  id: string
  projectId: string
  user: {
    id: string
    name: string
    email: string
  }
  status: JoinRequestStatus
  createdAt: string
}

export type ProjectJoinRequestsResponse = {
  requests: ProjectJoinRequest[]
}

export type JoinRequestActionResponse = {
  message: string
  request: {
    id: string
    projectId: string
    userId: string
    status: JoinRequestStatus
    respondedAt: string | null
    respondedBy: string | null
  }
}
