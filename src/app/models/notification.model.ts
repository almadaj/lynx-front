export interface NotificationResponse {
    id: string
    title: string
    message: string
    type: string
    createdAt: string | null
    readAt: string | null
}

export interface NotificationCountResponse {
    total: number
    unread: number
}

export type NotificationFilter = 'all' | 'unread'
