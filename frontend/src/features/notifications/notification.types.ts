export type NotificationType =
  | 'PROJECT_INVITATION'
  | 'INVITATION_ACCEPTED'
  | 'INVITATION_REJECTED'
  | 'JOIN_REQUEST_CREATED'
  | 'JOIN_REQUEST_APPROVED'
  | 'JOIN_REQUEST_REJECTED'
  | string

export type Notification = {
  id: string
  userId: string
  type: NotificationType
  message: string
  relatedProjectId: string | null
  relatedEntityId: string | null
  isRead: boolean
  createdAt: string
  relatedProject?: {
    id: string
    name: string
  } | null
}

export type NotificationsResponse = {
  notifications: Notification[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export type UnreadCountResponse = {
  unreadCount: number
}

export type PendingInvitation = {
  id: string
  projectId: string
  projectName: string
  projectCode: string
  invitedBy: {
    id: string
    name: string
    email: string
  }
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED'
  createdAt: string
}

export type MyInvitationsResponse = {
  invitations: PendingInvitation[]
}

export type InvitationActionResponse = {
  message: string
  invitation: {
    invitationId: string
    projectId: string
    status: 'ACCEPTED' | 'REJECTED'
  }
}
