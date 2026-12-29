export interface NotificationResponse {
    id: string
    title: string
    message: string
    type: string
    createdAt: string | null
    readAt: string | null
    // Id do que gerou a notificação (ex.: a tentativa de redação)
    referenceId?: string | null
}

export const ESSAY_CORRECTION_COMPLETED = 'ESSAY_CORRECTION_COMPLETED'
export const ESSAY_CORRECTION_FAILED = 'ESSAY_CORRECTION_FAILED'

export interface NotificationCountResponse {
    total: number
    unread: number
}

export type NotificationFilter = 'all' | 'unread'
