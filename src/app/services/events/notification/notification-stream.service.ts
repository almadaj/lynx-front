
import { Injectable, inject } from '@angular/core';
import { ToastService } from '../../../shared/toaster/toast.service';
import { environment } from '../../../environments/environment';
import { ESSAY_CORRECTION_FAILED, NotificationResponse } from '../../../models/notification.model';
import { AuthService } from '../../api-services/auth.service';
import { NotificationService } from '../../api-services/notification.service';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable, Subject, Subscription, catchError, switchMap, throwError } from 'rxjs';
import { getRetryAfterSeconds, isRateLimitError } from '../../../shared/common-functions/rate-limit';

const RECONNECT_DELAY_MS = 5000
const SESSION_INVALID_STATUSES = [401, 403]
const UNAUTHORIZED_STATUS = 401

interface ClassCreatedEvent {
    classId: string;
    name: string;
    companyId: string;
}

@Injectable({
    providedIn: 'root',
})
export class NotificationStreamService {
    private readonly toastService = inject(ToastService);
    private readonly authService = inject(AuthService);
    private readonly notificationService = inject(NotificationService)
    private eventSource: EventSource | null = null;
    private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    private recoverySubscription: Subscription | null = null;
    private hasConnectedBefore = false;
    private readonly notificationReceived = new Subject<NotificationResponse>();

    // Notificações recebidas em tempo real, para telas que precisam reagir (ex.: correção da redação)
    readonly notifications$ = this.notificationReceived.asObservable();

    private apiUrl = `${environment.apiUrl}/api/notifications/stream`;
    start(): void {
        if (this.eventSource || environment.mockApi) {
            return
        }

        this.eventSource = new EventSource(
            this.apiUrl,
            { withCredentials: true },
        )

        this.eventSource.addEventListener('connected', () => {
            if (this.hasConnectedBefore) {
                this.reloadNotifications()
            }
            this.hasConnectedBefore = true
        })

        this.eventSource.addEventListener('notification', (event) => {
            const messageEvent = event as MessageEvent<string>
            try {
                const data: NotificationResponse = JSON.parse(messageEvent.data)
                this.notificationService.addNotification(data)
                const toastMessage = `${data.title}: ${data.message}`
                if (data.type === ESSAY_CORRECTION_FAILED) {
                    this.toastService.error(toastMessage)
                } else {
                    this.toastService.success(toastMessage)
                }
                this.notificationReceived.next(data)
            } catch {
                console.error(
                    'Não foi possível interpretar a notificação recebida.',
                )
            }
        })

        this.eventSource.onerror = () => {
            this.recoverConnection()
        }
    }

    stop(): void {
        this.clearReconnectTimer()
        this.recoverySubscription?.unsubscribe()
        this.recoverySubscription = null
        this.hasConnectedBefore = false
        this.closeEventSource()
    }

    private recoverConnection(): void {
        if (this.recoverySubscription || this.reconnectTimer) return

        this.closeEventSource()

        this.recoverySubscription = this.validateSession().subscribe({
            next: () => {
                this.recoverySubscription = null
                this.start()
            },
            error: (error: unknown) => {
                this.recoverySubscription = null

                if (this.isSessionInvalid(error)) {
                    this.stop()
                    return
                }

                this.scheduleReconnect(this.getReconnectDelay(error))
            },
        })
    }

    private validateSession(): Observable<unknown> {
        return this.authService.me().pipe(
            catchError((error: unknown) => {
                if (!this.isUnauthorized(error)) {
                    return throwError(() => error)
                }

                return this.authService.refresh().pipe(
                    switchMap(() => this.authService.me()),
                )
            }),
        )
    }

    private reloadNotifications(): void {
        this.notificationService.refresh().subscribe({
            error: () => console.error('Não foi possível atualizar as notificações após reconectar.'),
        })
    }

    private scheduleReconnect(delayMs: number): void {
        this.clearReconnectTimer()
        this.reconnectTimer = setTimeout(() => {
            this.reconnectTimer = null
            this.recoverConnection()
        }, delayMs)
    }

    private getReconnectDelay(error: unknown): number {
        if (isRateLimitError(error)) {
            const seconds = getRetryAfterSeconds(error)
            if (seconds !== null) return seconds * 1000
        }

        return RECONNECT_DELAY_MS
    }

    private isUnauthorized(error: unknown): boolean {
        return error instanceof HttpErrorResponse
            && error.status === UNAUTHORIZED_STATUS
    }

    private isSessionInvalid(error: unknown): boolean {
        return error instanceof HttpErrorResponse
            && SESSION_INVALID_STATUSES.includes(error.status)
    }

    private closeEventSource(): void {
        this.eventSource?.close();
        this.eventSource = null;
    }

    private clearReconnectTimer(): void {
        if (this.reconnectTimer === null) return

        clearTimeout(this.reconnectTimer)
        this.reconnectTimer = null
    }
}
