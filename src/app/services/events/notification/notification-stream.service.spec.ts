import { TestBed } from '@angular/core/testing'
import { HttpErrorResponse } from '@angular/common/http'
import { of, throwError } from 'rxjs'
import { NotificationStreamService } from './notification-stream.service'
import { AuthService } from '../../api-services/auth.service'
import { NotificationService } from '../../api-services/notification.service'
import { ToastService } from '../../../shared/toaster/toast.service'

class FakeEventSource {
    static instances: FakeEventSource[] = []
    onerror: (() => void) | null = null
    closed = false
    private listeners = new Map<string, (event: Event) => void>()

    constructor(public url: string, public options?: EventSourceInit) {
        FakeEventSource.instances.push(this)
    }

    addEventListener(type: string, listener: (event: Event) => void): void {
        this.listeners.set(type, listener)
    }

    emit(type: string, data = ''): void {
        this.listeners.get(type)?.(new MessageEvent(type, { data }))
    }

    close(): void {
        this.closed = true
    }

    static latest(): FakeEventSource {
        return FakeEventSource.instances[FakeEventSource.instances.length - 1]
    }
}

describe('NotificationStreamService', () => {
    let service: NotificationStreamService
    let authService: { me: ReturnType<typeof vi.fn>, refresh: ReturnType<typeof vi.fn> }
    let notificationService: {
        getMyNotifications: ReturnType<typeof vi.fn>,
        setNotifications: ReturnType<typeof vi.fn>,
        addNotification: ReturnType<typeof vi.fn>,
    }

    const unauthorized = () => new HttpErrorResponse({ status: 401 })

    beforeEach(() => {
        FakeEventSource.instances = []
        vi.stubGlobal('EventSource', FakeEventSource)

        authService = { me: vi.fn(), refresh: vi.fn() }
        notificationService = {
            getMyNotifications: vi.fn().mockReturnValue(of([])),
            setNotifications: vi.fn(),
            addNotification: vi.fn(),
        }

        TestBed.configureTestingModule({
            providers: [
                { provide: AuthService, useValue: authService },
                { provide: NotificationService, useValue: notificationService },
                { provide: ToastService, useValue: { success: vi.fn() } },
            ],
        })
        service = TestBed.inject(NotificationStreamService)
    })

    afterEach(() => {
        service.stop()
        vi.unstubAllGlobals()
    })

    it('renova o token e reconecta quando a sessão expirou', () => {
        authService.me
            .mockReturnValueOnce(throwError(unauthorized))
            .mockReturnValueOnce(of({}))
        authService.refresh.mockReturnValue(of(undefined))

        service.start()
        FakeEventSource.latest().onerror?.()

        expect(authService.refresh).toHaveBeenCalledTimes(1)
        expect(FakeEventSource.instances.length).toBe(2)
        expect(FakeEventSource.instances[0].closed).toBe(true)
    })

    it('para de reconectar quando o refresh também falha', () => {
        authService.me.mockReturnValue(throwError(unauthorized))
        authService.refresh.mockReturnValue(throwError(unauthorized))

        service.start()
        FakeEventSource.latest().onerror?.()

        expect(FakeEventSource.instances.length).toBe(1)
        expect(FakeEventSource.latest().closed).toBe(true)
    })

    it('não tenta refresh em erro que não é 401', () => {
        vi.useFakeTimers()
        authService.me.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 500 })))

        service.start()
        FakeEventSource.latest().onerror?.()

        expect(authService.refresh).not.toHaveBeenCalled()
        vi.useRealTimers()
    })

    it('não recarrega as notificações na primeira conexão', () => {
        service.start()
        FakeEventSource.latest().emit('connected')

        expect(notificationService.getMyNotifications).not.toHaveBeenCalled()
    })

    it('recarrega as notificações ao reconectar', () => {
        const notifications = [{ id: '1' }]
        notificationService.getMyNotifications.mockReturnValue(of(notifications))
        authService.me.mockReturnValue(of({}))

        service.start()
        FakeEventSource.latest().emit('connected')
        FakeEventSource.latest().onerror?.()
        FakeEventSource.latest().emit('connected')

        expect(notificationService.getMyNotifications).toHaveBeenCalledTimes(1)
        expect(notificationService.setNotifications).toHaveBeenCalledWith(notifications)
    })

    it('trata como primeira conexão depois de um stop', () => {
        service.start()
        FakeEventSource.latest().emit('connected')
        service.stop()

        service.start()
        FakeEventSource.latest().emit('connected')

        expect(notificationService.getMyNotifications).not.toHaveBeenCalled()
    })
})
