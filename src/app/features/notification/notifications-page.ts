import { Component, inject, OnInit, signal } from '@angular/core'
import { DatePipe } from '@angular/common'
import { MatIconModule } from '@angular/material/icon'
import { forkJoin } from 'rxjs'
import { NotificationService } from '../../services/api-services/notification.service'
import { NotificationFilter } from '../../models/notification.model'

@Component({
    selector: 'app-notifications-page',
    standalone: true,
    imports: [DatePipe, MatIconModule],
    templateUrl: './notifications-page.html',
    styleUrl: './notifications-page.scss',
})
export class NotificationsPage implements OnInit {
    protected readonly notificationService = inject(NotificationService)

    readonly loading = signal(true)
    readonly loadingMore = signal(false)
    readonly error = signal(false)

    ngOnInit(): void {
        this.loadNotifications()
    }

    changeFilter(filter: NotificationFilter): void {
        if (filter === this.notificationService.filter()) return
        this.loadNotifications(filter)
    }

    loadNotifications(filter: NotificationFilter = this.notificationService.filter()): void {
        this.loading.set(true)
        this.error.set(false)

        forkJoin([
            this.notificationService.loadFirstPage(filter),
            this.notificationService.loadCounts(),
        ]).subscribe({
            next: () => this.loading.set(false),
            error: () => {
                this.error.set(true)
                this.loading.set(false)
            },
        })
    }

    loadMore(): void {
        if (this.loadingMore()) return

        this.loadingMore.set(true)
        this.notificationService.loadNextPage().subscribe({
            next: () => this.loadingMore.set(false),
            error: error => {
                console.error('Erro ao carregar mais notificações:', error)
                this.loadingMore.set(false)
            },
        })
    }

    markAsRead(id: string): void {
        const notification = this.notificationService
            .notifications()
            .find(item => item.id === id)

        if (!notification || notification.readAt !== null) {
            return
        }

        this.notificationService.markNotificationAsRead(id).subscribe({
            next: () => {
                this.notificationService.markAsRead(id)
            },
            error: error => {
                console.error('Erro ao marcar como lida:', error)
            },
        })
    }
}
