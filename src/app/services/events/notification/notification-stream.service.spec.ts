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
        refresh: ReturnType<typeof vi.fn>,
        addNotification: ReturnType<typeof vi.fn>,
    }
    let toast: { success: ReturnType<typeof vi.fn>, error: ReturnType<typeof vi.fn> }

    const unauthorized = () => new HttpErrorResponse({ status: 401 })

    beforeEach(() => {
        FakeEventSource.instances = []
        vi.stubGlobal('EventSource', FakeEventSource)

        authService = { me: vi.fn(), refresh: vi.fn() }
        notificationService = {
            refresh: vi.fn().mockReturnValue(of(undefined)),
            addNotification: vi.fn(),
        }

        toast = { success: vi.fn(), error: vi.fn() }

        TestBed.configureTestingModule({
            providers: [
                { provide: AuthService, useValue: authService },
                { provide: NotificationService, useValue: notificationService },
                { provide: ToastService, useValue: toast },
            ],
        })
        service = TestBed.inject(NotificationStreamService)
    })

    afterEach(() => {
        service.stop()
        vi.unstubAllGlobals()
    })

    it('repassa a notificação recebida e avisa a falha da correção com toast de erro', () => {
        const received: string[] = []
        service.notifications$.subscribe(notification => received.push(notification.referenceId ?? ''))

        service.start()
        FakeEventSource.latest().emit('notification', JSON.stringify({
            id: 'n-1', title: 'Não foi possível corrigir sua redação', message: 'Abra a tentativa.',
            type: 'ESSAY_CORRECTION_FAILED', createdAt: null, readAt: null, referenceId: 'c-1'
        }))

        expect(notificationService.addNotification).toHaveBeenCalled()
        expect(toast.error).toHaveBeenCalled()
        expect(toast.success).not.toHaveBeenCalled()
        expect(received).toEqual(['c-1'])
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

        expect(notificationService.refresh).not.toHaveBeenCalled()
    })

    it('recarrega as notificações ao reconectar', () => {
        authService.me.mockReturnValue(of({}))

        service.start()
        FakeEventSource.latest().emit('connected')
        FakeEventSource.latest().onerror?.()
        FakeEventSource.latest().emit('connected')

        expect(notificationService.refresh).toHaveBeenCalledTimes(1)
    })

    it('trata como primeira conexão depois de um stop', () => {
        service.start()
        FakeEventSource.latest().emit('connected')
        service.stop()

        service.start()
        FakeEventSource.latest().emit('connected')

        expect(notificationService.refresh).not.toHaveBeenCalled()
    })
})
