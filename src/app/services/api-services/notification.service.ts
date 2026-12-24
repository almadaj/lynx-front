import { computed, Injectable, signal } from "@angular/core";
import { environment } from "../../environments/environment";
import { HttpClient, HttpParams } from "@angular/common/http";
import { forkJoin, map, Observable, tap } from "rxjs";
import {
    NotificationCountResponse,
    NotificationFilter,
    NotificationResponse,
} from "../../models/notification.model";
import { Page } from "../../models/question.model";

export const NOTIFICATION_PAGE_SIZE = 20

@Injectable({
    providedIn: 'root'
})
export class NotificationService {
    private apiUrl = `${environment.apiUrl}/api/notifications`;
    private readonly _notifications = signal<NotificationResponse[]>([])
    private readonly _counts = signal<NotificationCountResponse>({ total: 0, unread: 0 })
    private readonly _hasMore = signal(false)
    private readonly _filter = signal<NotificationFilter>('all')
    private nextPage = 0

    readonly notifications = this._notifications.asReadonly()
    readonly hasMore = this._hasMore.asReadonly()
    readonly filter = this._filter.asReadonly()
    readonly totalCount = computed(() => this._counts().total)
    readonly unreadCount = computed(() => this._counts().unread)

    constructor(
        private http: HttpClient,
    ) { }

    getMyNotifications(page: number, unreadOnly: boolean): Observable<Page<NotificationResponse>> {
        const params = new HttpParams()
            .set('page', page)
            .set('size', NOTIFICATION_PAGE_SIZE)
            .set('unread', unreadOnly)

        return this.http.get<Page<NotificationResponse>>(`${this.apiUrl}`, { params })
    }

    getCounts(): Observable<NotificationCountResponse> {
        return this.http.get<NotificationCountResponse>(`${this.apiUrl}/counts`)
    }

    markNotificationAsRead(id: string): Observable<void> {
        return this.http.post<void>(`${this.apiUrl}/${id}/read`, {});
    }

    loadCounts(): Observable<void> {
        return this.getCounts().pipe(
            tap(counts => this._counts.set(counts)),
            map(() => undefined),
        )
    }

    loadFirstPage(filter: NotificationFilter = this._filter()): Observable<void> {
        this._filter.set(filter)

        return this.getMyNotifications(0, filter === 'unread').pipe(
            tap(page => {
                this._notifications.set(page.content)
                this._hasMore.set(!page.last)
                this.nextPage = 1
            }),
            map(() => undefined),
        )
    }

    loadNextPage(): Observable<void> {
        return this.getMyNotifications(this.nextPage, this._filter() === 'unread').pipe(
            tap(page => {
                this._notifications.update(current => {
                    const loadedIds = new Set(current.map(notification => notification.id))
                    return [
                        ...current,
                        ...page.content.filter(notification => !loadedIds.has(notification.id)),
                    ]
                })
                this._hasMore.set(!page.last)
                this.nextPage++
            }),
            map(() => undefined),
        )
    }

    refresh(): Observable<void> {
        return forkJoin([this.loadCounts(), this.loadFirstPage()]).pipe(
            map(() => undefined),
        )
    }

    addNotification(notification: NotificationResponse): void {
        this._notifications.update(notifications => [
            notification,
            ...notifications,
        ])
        this._counts.update(counts => ({
            total: counts.total + 1,
            unread: counts.unread + (notification.readAt === null ? 1 : 0),
        }))
    }

    markAsRead(id: string): void {
        const notification = this._notifications().find(item => item.id === id)
        if (!notification || notification.readAt !== null) return

        this._notifications.update(notifications =>
            this._filter() === 'unread'
                ? notifications.filter(item => item.id !== id)
                : notifications.map(item =>
                    item.id === id
                        ? { ...item, readAt: new Date().toISOString() }
                        : item,
                ),
        )
        this._counts.update(counts => ({
            ...counts,
            unread: Math.max(0, counts.unread - 1),
        }))
    }
}
