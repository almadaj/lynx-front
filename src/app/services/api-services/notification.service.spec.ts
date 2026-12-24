import { TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { NOTIFICATION_PAGE_SIZE, NotificationService } from './notification.service'
import { NotificationResponse } from '../../models/notification.model'
import { Page } from '../../models/question.model'
import { environment } from '../../environments/environment'

const apiUrl = `${environment.apiUrl}/api/notifications`

function notification(id: string, readAt: string | null = null): NotificationResponse {
    return { id, title: `t-${id}`, message: 'm', type: 'CLASS_CREATED', createdAt: null, readAt }
}

function page(content: NotificationResponse[], last: boolean): Page<NotificationResponse> {
    return {
        content,
        last,
        first: true,
        empty: content.length === 0,
        number: 0,
        size: NOTIFICATION_PAGE_SIZE,
        totalElements: content.length,
        totalPages: 1,
    }
}

describe('NotificationService', () => {
    let service: NotificationService
    let http: HttpTestingController

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [provideHttpClient(), provideHttpClientTesting()],
        })
        service = TestBed.inject(NotificationService)
        http = TestBed.inject(HttpTestingController)
    })

    afterEach(() => http.verify())

    function expectPage(pageNumber: number, unread: boolean) {
        return http.expectOne(req =>
            req.url === apiUrl
            && req.params.get('page') === String(pageNumber)
            && req.params.get('size') === String(NOTIFICATION_PAGE_SIZE)
            && req.params.get('unread') === String(unread),
        )
    }

    it('carrega a primeira página com o filtro escolhido', () => {
        service.loadFirstPage('unread').subscribe()
        expectPage(0, true).flush(page([notification('1')], false))

        expect(service.filter()).toBe('unread')
        expect(service.notifications().map(n => n.id)).toEqual(['1'])
        expect(service.hasMore()).toBe(true)
    })

    it('carrega a próxima página sem duplicar itens que chegaram pelo SSE', () => {
        service.loadFirstPage('all').subscribe()
        expectPage(0, false).flush(page([notification('2'), notification('1')], false))

        service.loadNextPage().subscribe()
        expectPage(1, false).flush(page([notification('1'), notification('0')], true))

        expect(service.notifications().map(n => n.id)).toEqual(['2', '1', '0'])
        expect(service.hasMore()).toBe(false)
    })

    it('carrega os contadores', () => {
        service.loadCounts().subscribe()
        http.expectOne(`${apiUrl}/counts`).flush({ total: 12, unread: 4 })

        expect(service.totalCount()).toBe(12)
        expect(service.unreadCount()).toBe(4)
    })

    it('incrementa os contadores ao receber notificação nova', () => {
        service.loadCounts().subscribe()
        http.expectOne(`${apiUrl}/counts`).flush({ total: 2, unread: 1 })

        service.addNotification(notification('novo'))

        expect(service.notifications()[0].id).toBe('novo')
        expect(service.totalCount()).toBe(3)
        expect(service.unreadCount()).toBe(2)
    })

    it('decrementa não lidas e mantém o item na aba "Todas" ao marcar como lida', () => {
        service.loadCounts().subscribe()
        http.expectOne(`${apiUrl}/counts`).flush({ total: 1, unread: 1 })
        service.loadFirstPage('all').subscribe()
        expectPage(0, false).flush(page([notification('1')], true))

        service.markAsRead('1')

        expect(service.unreadCount()).toBe(0)
        expect(service.notifications()[0].readAt).not.toBeNull()
    })

    it('remove o item da aba "Não lidas" ao marcar como lida', () => {
        service.loadFirstPage('unread').subscribe()
        expectPage(0, true).flush(page([notification('1'), notification('2')], true))

        service.markAsRead('1')

        expect(service.notifications().map(n => n.id)).toEqual(['2'])
    })

    it('não decrementa duas vezes a mesma notificação', () => {
        service.loadCounts().subscribe()
        http.expectOne(`${apiUrl}/counts`).flush({ total: 1, unread: 1 })
        service.loadFirstPage('all').subscribe()
        expectPage(0, false).flush(page([notification('1')], true))

        service.markAsRead('1')
        service.markAsRead('1')

        expect(service.unreadCount()).toBe(0)
    })

    it('refresh recarrega contadores e a primeira página do filtro atual', () => {
        service.loadFirstPage('unread').subscribe()
        expectPage(0, true).flush(page([], true))

        service.refresh().subscribe()
        http.expectOne(`${apiUrl}/counts`).flush({ total: 5, unread: 1 })
        expectPage(0, true).flush(page([notification('9')], true))

        expect(service.unreadCount()).toBe(1)
        expect(service.notifications().map(n => n.id)).toEqual(['9'])
    })
})
